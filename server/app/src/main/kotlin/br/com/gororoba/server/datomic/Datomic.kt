package br.com.gororoba.server.datomic

import br.com.gororoba.server.*
import br.com.gororoba.server.social.FriendService
import datomic.Connection
import datomic.Database
import datomic.Peer
import datomic.Util
import java.time.Instant
import java.util.Date
import java.util.concurrent.ExecutionException

/** Banco Datomic: cada mudança é um fato com data. É o mesmo tipo de banco que o Nubank usa. */
class Datomic(private val uri: String) {
    val conn: Connection
    init {
        Peer.createDatabase(uri)
        conn = Peer.connect(uri)
        val schema = Datomic::class.java.getResourceAsStream("/schema.edn")!!.bufferedReader().use { it.readText() }
        tx(Util.read(schema) as List<*>)
    }
    val db: Database get() = conn.db()
    fun tx(data: List<*>) { try { conn.transact(data).get() } catch (e: ExecutionException) { throw e.cause ?: e } }
    fun one(attr: String, value: Any): Map<String, Any>? = db.entid(Util.list(attr, value))?.let { read(it) }
    fun read(eid: Any): Map<String, Any>? { val e = db.entity(eid); val out = HashMap<String, Any>(); for (k in e.keySet()) out[k.toString()] = e.get(k) as Any; return out.ifEmpty { null } }
    fun rows(query: String, vararg args: Any): Collection<List<Any>> = Peer.query<Collection<List<Any>>>(query, db, *args)

    /**
     * Apagar de verdade. No Datomic, "retract" só esconde: a informação continua no histórico.
     * Para cumprir a LGPD usamos excisão, que remove também o passado. O banco em memória
     * (testes) não tem excisão, então ali basta o retract.
     */
    fun erase(eids: Collection<Any>) {
        eids.chunked(500).forEach { part ->
            tx(part.map { Util.list(":db/retractEntity", it) })
            if (!uri.startsWith("datomic:mem:")) tx(part.map { Util.map(":db/excise", it) })
        }
        if (!uri.startsWith("datomic:mem:")) conn.requestIndex()
    }
}
private fun Any?.instant(): Instant = (this as Date).toInstant()

class DatomicAccounts(private val d: Datomic) : AccountRepository {
    private fun conflict(a: Account) = when { d.one(":account/username-key", a.username.lowercase()) != null -> "username"; d.one(":account/email", a.email) != null -> "email"; d.one(":account/friend-code", a.friendCode) != null -> "code"; else -> null }
    override fun create(a: Account): String? {
        conflict(a)?.let { return it }
        val m = linkedMapOf<String, Any>(":account/id" to a.id, ":account/username" to a.username, ":account/username-key" to a.username.lowercase(), ":account/email" to a.email, ":account/password" to a.passwordHash, ":account/friend-code" to a.friendCode,
            ":account/age-band" to a.ageBand.name, ":account/created-at" to Date.from(a.createdAt), ":account/terms" to a.termsVersion, ":account/terms-at" to Date.from(a.termsAt))
        a.guardianEmail?.let { m[":account/guardian"] = it }
        // Se duas pessoas pedirem o mesmo nome juntas, a regra de unicidade do banco segura a segunda.
        return try { d.tx(listOf(m)); null } catch (e: RuntimeException) { conflict(a) ?: throw e }
    }
    private fun map(m: Map<String, Any>?) = m?.let { Account(it[":account/id"] as String, it[":account/username"] as String, it[":account/email"] as String, it[":account/password"] as String, it[":account/friend-code"] as String, AgeBand.valueOf(it[":account/age-band"] as String), it[":account/guardian"] as String?, it[":account/created-at"].instant(), it[":account/terms"] as String, it[":account/terms-at"].instant()) }
    override fun byId(id: String) = map(d.one(":account/id", id))
    override fun byLogin(usernameOrEmail: String) = usernameOrEmail.lowercase().let { map(d.one(if ('@' in it) ":account/email" else ":account/username-key", it)) }
    override fun byFriendCode(code: String) = map(d.one(":account/friend-code", code))
    override fun updatePassword(id: String, hash: String) = d.tx(listOf(Util.list(":db/add", Util.list(":account/id", id), ":account/password", hash)))
    override fun delete(id: String) {
        val eids = LinkedHashSet<Any>()
        for (attr in listOf(":account/id", ":key/player", ":stat/player", ":ledger/player", ":tie/from", ":tie/to")) d.rows("[:find ?e :in $ ?v :where [?e $attr ?v]]", id).forEach { eids += it[0] }
        d.erase(eids)
    }
}

class DatomicKeys(private val d: Datomic) : RefreshKeyRepository {
    override fun save(k: RefreshKey) = d.tx(listOf(Util.map(":key/hash", k.hash, ":key/player", k.playerId, ":key/family", k.family, ":key/expires", Date.from(k.expiresAt), ":key/used", k.used)))
    override fun find(hash: String) = d.one(":key/hash", hash)?.let { RefreshKey(hash, it[":key/player"] as String, it[":key/family"] as String, it[":key/expires"].instant(), it[":key/used"] as Boolean) }
    /** Compare-and-swap do próprio banco: só um pedido vence, mesmo com vários servidores. */
    override fun use(hash: String) = try { d.tx(listOf(Util.list(":db/cas", Util.list(":key/hash", hash), ":key/used", false, true))); true } catch (_: RuntimeException) { false }
    private fun drop(attr: String, v: String) { val e = d.rows("[:find ?e :in $ ?v :where [?e $attr ?v]]", v).map { Util.list(":db/retractEntity", it[0]) }; if (e.isNotEmpty()) d.tx(e) }
    override fun revokeFamily(family: String) = drop(":key/family", family)
    override fun revokeAll(playerId: String) = drop(":key/player", playerId)
}

class DatomicProgress(private val d: Datomic) : ProgressRepository {
    override fun load(playerId: String): ProgressData {
        val nums = HashMap<String, Long>(); val texts = HashMap<String, String>()
        d.rows("[:find ?k ?v :in $ ?p :where [?e :stat/player ?p] [?e :stat/key ?k] [?e :stat/num ?v]]", playerId).forEach { nums[it[0] as String] = (it[1] as Number).toLong() }
        d.rows("[:find ?k ?v :in $ ?p :where [?e :stat/player ?p] [?e :stat/key ?k] [?e :stat/text ?v]]", playerId).forEach { texts[it[0] as String] = it[1] as String }
        return ProgressData(nums, texts)
    }
    override fun save(change: ProgressChange) {
        val id = change.playerId; val data = ArrayList<Any>()
        change.nums.forEach { (k, v) -> data += Util.map(":stat/id", "$id|$k", ":stat/player", id, ":stat/key", k, ":stat/num", v) }
        // O mesmo id em dois mapas da mesma transação é aceito, mas número e texto nunca dividem chave.
        change.texts.forEach { (k, v) -> data += Util.map(":stat/id", "$id|$k", ":stat/player", id, ":stat/key", k, ":stat/text", v) }
        change.ledger.filterValues { it != 0L }.forEach { (k, v) -> data += Util.map(":ledger/player", id, ":ledger/reason", k, ":ledger/amount", v, ":ledger/at", Date.from(change.at)) }
        if (data.isNotEmpty()) d.tx(data)
    }
    override fun ledger(playerId: String, limit: Int) = d.rows("[:find ?e ?r ?a ?t :in $ ?p :where [?e :ledger/player ?p] [?e :ledger/reason ?r] [?e :ledger/amount ?a] [?e :ledger/at ?t]]", playerId)
        .map { LedgerEntry(it[1] as String, (it[2] as Number).toLong(), it[3].instant()) }.sortedByDescending { it.at }.take(limit)

    @Volatile private var cached: Pair<Long, List<Rank>> = 0L to emptyList()
    /** O ranking é recalculado no máximo uma vez por minuto. */
    override fun top(limit: Int): List<Rank> {
        if (System.currentTimeMillis() - cached.first > 60_000) {
            val best = d.rows("[:find ?id ?n ?v :where [?e :stat/key \"level\"] [?e :stat/num ?v] [?e :stat/player ?id] [?a :account/id ?id] [?a :account/username ?n]]").sortedByDescending { (it[2] as Number).toLong() }.take(100)
            cached = System.currentTimeMillis() to best.map { val s = load(it[0] as String); Rank(it[0] as String, it[1] as String, (it[2] as Number).toLong(), FriendService.lookOf(s.texts), (s.nums["stat:zumbis"] ?: 0) + (s.nums["stat:monstros"] ?: 0)) }.sortedWith(compareByDescending<Rank> { it.level }.thenByDescending { it.kills })
        }
        return cached.second.take(limit)
    }
}

class DatomicFriends(private val d: Datomic) : FriendRepository {
    override fun get(from: String, to: String) = d.one(":tie/id", "$from|$to")?.let { Tie.valueOf(it[":tie/state"] as String) }
    override fun put(from: String, to: String, tie: Tie) = d.tx(listOf(Util.map(":tie/id", "$from|$to", ":tie/from", from, ":tie/to", to, ":tie/state", tie.name)))
    override fun remove(from: String, to: String) { if (get(from, to) != null) d.tx(listOf(Util.list(":db/retractEntity", Util.list(":tie/id", "$from|$to")))) }
    override fun from(id: String) = d.rows("[:find ?o ?s :in $ ?me :where [?e :tie/from ?me] [?e :tie/to ?o] [?e :tie/state ?s]]", id).associate { it[0] as String to Tie.valueOf(it[1] as String) }
    override fun to(id: String) = d.rows("[:find ?o ?s :in $ ?me :where [?e :tie/to ?me] [?e :tie/from ?o] [?e :tie/state ?s]]", id).associate { it[0] as String to Tie.valueOf(it[1] as String) }
}
