package br.com.gororoba.server

import java.util.concurrent.ConcurrentHashMap

/** Banco de mentirinha, para testes e para rodar sem instalar nada. Some quando o programa fecha. */
class InMemoryAccounts(private val onDelete: (String) -> Unit = {}) : AccountRepository {
    private val m = ConcurrentHashMap<String, Account>()
    @Synchronized override fun create(a: Account): String? { m.values.forEach { if (it.username.equals(a.username, true)) return "username"; if (it.email == a.email) return "email"; if (it.friendCode == a.friendCode) return "code" }; m[a.id] = a; return null }
    override fun byId(id: String) = m[id]
    override fun byLogin(usernameOrEmail: String) = m.values.firstOrNull { it.username.equals(usernameOrEmail, true) || it.email == usernameOrEmail.lowercase() }
    override fun byFriendCode(code: String) = m.values.firstOrNull { it.friendCode == code }
    override fun updatePassword(id: String, hash: String) { m.computeIfPresent(id) { _, a -> a.copy(passwordHash = hash) } }
    override fun delete(id: String) { m.remove(id); onDelete(id) }
}
class InMemoryKeys : RefreshKeyRepository {
    private val m = ConcurrentHashMap<String, RefreshKey>()
    override fun save(k: RefreshKey) { m[k.hash] = k }
    override fun find(hash: String) = m[hash]
    override fun use(hash: String): Boolean { var ok = false; m.computeIfPresent(hash) { _, k -> if (!k.used) { ok = true; k.copy(used = true) } else k }; return ok }
    override fun revokeFamily(family: String) { m.values.removeIf { it.family == family } }
    override fun revokeAll(playerId: String) { m.values.removeIf { it.playerId == playerId } }
}
class InMemoryProgress(private val nameOf: (String) -> String?) : ProgressRepository {
    private class Row { val n = ConcurrentHashMap<String, Long>(); val t = ConcurrentHashMap<String, String>(); val l = java.util.Collections.synchronizedList(ArrayList<LedgerEntry>()) }
    private val m = ConcurrentHashMap<String, Row>()
    override fun load(playerId: String) = m[playerId]?.let { ProgressData(HashMap(it.n), HashMap(it.t)) } ?: ProgressData(emptyMap(), emptyMap())
    override fun save(change: ProgressChange) { val r = m.computeIfAbsent(change.playerId) { Row() }; r.n.putAll(change.nums); r.t.putAll(change.texts); change.ledger.forEach { (k, v) -> if (v != 0L) r.l.add(LedgerEntry(k, v, change.at)) } }
    override fun ledger(playerId: String, limit: Int) = m[playerId]?.l?.toList()?.takeLast(limit)?.reversed() ?: emptyList()
    override fun top(limit: Int) = m.entries.mapNotNull { (id, r) -> nameOf(id)?.let { Rank(id, it, r.n["level"] ?: 1, br.com.gororoba.server.social.FriendService.lookOf(r.t), (r.n["stat:zumbis"] ?: 0) + (r.n["stat:monstros"] ?: 0)) } }.sortedWith(compareByDescending<Rank> { it.level }.thenByDescending { it.kills }).take(limit)
    fun wipe(id: String) { m.remove(id) }
}
class InMemoryFriends : FriendRepository {
    private val m = ConcurrentHashMap<Pair<String, String>, Tie>()
    override fun get(from: String, to: String) = m[from to to]
    override fun put(from: String, to: String, tie: Tie) { m[from to to] = tie }
    override fun remove(from: String, to: String) { m.remove(from to to) }
    override fun from(id: String) = m.entries.filter { it.key.first == id }.associate { it.key.second to it.value }
    override fun to(id: String) = m.entries.filter { it.key.second == id }.associate { it.key.first to it.value }
    fun wipe(id: String) { m.keys.removeIf { it.first == id || it.second == id } }
}
