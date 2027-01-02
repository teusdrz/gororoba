package br.com.gororoba.server.social

import br.com.gororoba.core.MAX_PLAYERS
import br.com.gororoba.core.Profile
import br.com.gororoba.server.*
import br.com.gororoba.server.play.RoomHub
import br.com.gororoba.server.security.RateLimiter
import java.security.MessageDigest
import java.security.SecureRandom
import java.time.Clock
import java.time.Duration
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicLong

/** Até onde vai cada permissão. O número é o que fica guardado; 0 é "nunca escolheu". */
enum class Who(val code: Long, val key: String) { ALL(1, "todos"), FRIENDS(2, "amigos"), NOBODY(3, "ninguem"); companion object { fun of(n: Long?) = entries.firstOrNull { it.code == n }; fun of(k: String) = entries.firstOrNull { it.key == k } } }
/** [voice] quem fala comigo e me ouve; [visit] quem entra direto no meu mundo; [call] quem pode me chamar para jogar; [online] se os amigos me veem online. [guarded]: conta de 12 a 17 anos que ainda precisa do responsável para abrir a voz e os convites. */
data class Prefs(val voice: Who, val visit: Who, val call: Who, val online: Boolean, val guarded: Boolean)
/** [min]: a versão do jogo que entende o recado. Quem está com uma mais velha não recebe. */
data class News(val n: Long, val kind: String, val id: String, val name: String, val look: String, val at: Long, val min: Int = 1)
data class PingView(val n: Long, val waiting: Int, val news: List<News>)
/** [place]: aqui, mundo, menu, fora ou vazio (quando quem olha não pode saber). */
data class CardView(val id: String, val username: String, val level: Long, val look: String, val weapon: String, val weaponLevel: Int, val kills: Long, val tie: String, val place: String, val players: Int, val capacity: Int, val visit: Boolean, val seen: Long)
data class PersonView(val id: String, val username: String, val look: String)

/**
 * O que um jogador vê e pode fazer com outro: cartão, presença, novidades, privacidade, bloqueio e denúncia.
 * Presença e novidades ficam só na memória. Escolhas de privacidade são linhas próprias ("soc:") ao lado do progresso, que não é mexido.
 */
class SocialService(
    private val accounts: AccountRepository, private val friends: FriendRepository, private val progress: ProgressRepository, private val hub: RoomHub,
    private val reports: ReportRepository, private val mailer: Mailer, private val clock: Clock, private val onError: (Throwable) -> Unit = { it.printStackTrace() },
) : AutoCloseable {
    private val pings = RateLimiter(60, 60, clock); private val cards = RateLimiter(60, 60, clock); private val complaints = RateLimiter(6, 2, clock); private val mails = RateLimiter(3, 1, clock)
    private val alive = ConcurrentHashMap<String, Long>(); private val prefs = ConcurrentHashMap<String, Prefs>(); private val waiting = ConcurrentHashMap<String, Int>()
    private val boxes = ConcurrentHashMap<String, ArrayDeque<News>>()
    /** Começa pela hora: depois de um reinício os números continuam subindo, e ninguém perde novidade. */
    private val counter = AtomicLong(clock.millis())
    private class Pending(val hash: String, val until: Long, val opens: String, var tries: Int = 0)
    private val guardians = ConcurrentHashMap<String, Pending>(); private val random = SecureRandom()
    private val desk = Executors.newSingleThreadScheduledExecutor { Thread(it, "denuncias").apply { isDaemon = true } }

    init {
        hub.voiceRule = ::hears; hub.visitRule = { host, _ -> prefsOf(host).visit != Who.NOBODY }
        desk.scheduleWithFixedDelay({ try { digest(); sweep() } catch (e: Throwable) { onError(e) } }, 2, 60, TimeUnit.MINUTES)
    }
    override fun close() { desk.shutdown(); desk.awaitTermination(6, TimeUnit.SECONDS) }
    private fun sweep() { val old = clock.millis() - NEWS_MS; alive.values.removeIf { it < old }; boxes.entries.removeIf { (_, b) -> synchronized(b) { b.isEmpty() || b.last().at < old } }; guardians.values.removeIf { it.until < clock.millis() }; if (prefs.size > 20_000) prefs.clear(); if (waiting.size > 20_000) waiting.clear() }

    // ---------- presença e novidades ----------
    /** O jogo aberto avisa a cada poucos segundos. Devolve o que aconteceu desde [since]; 0 é "acabei de abrir". */
    fun ping(id: String, since: Long, version: Int = 1): PingView {
        if (!pings.allow(id)) fail(429, "Calma! Espere um pouquinho.")
        val now = clock.millis(); val last = alive.put(id, now) ?: 0
        if (now - last > SEEN_MS) try { keep(id, mapOf("soc:visto" to now / 1000)) } catch (e: Exception) { onError(e) }
        val box = boxes.computeIfAbsent(id) { ArrayDeque() }
        return synchronized(box) { PingView(counter.get(), waitingFor(id), if (since <= 0) emptyList() else box.filter { it.n > since && it.min <= version && now - it.at < NEWS_MS }) }
    }
    private fun waitingFor(id: String) = waiting.computeIfAbsent(id) { (friends.to(id).filterValues { it == Tie.SENT }.keys - friends.from(id).keys).size }

    internal fun tell(to: String, kind: String, from: Account, min: Int = 1) {
        val box = boxes.computeIfAbsent(to) { ArrayDeque() }
        val e = synchronized(box) { News(counter.incrementAndGet(), kind, from.id, from.username, FriendService.lookOf(progress.load(from.id).texts), clock.millis(), min).also { box.addLast(it); while (box.size > 20) box.removeFirst() } }
        hub.push(to, Views.news(e), min)
    }
    /** Avisa os convites quando alguém bloqueia alguém. */
    @Volatile internal var onBlock: (String, String) -> Unit = { _, _ -> }
    /** [id] aceita ser chamado para jogar por [by]? */
    fun takesCalls(id: String, by: String): Boolean {
        val ab = friends.get(id, by); val ba = friends.get(by, id); if (ab == Tie.BLOCKED || ba == Tie.BLOCKED) return false
        return when (prefsOf(id).call) { Who.ALL -> true; Who.FRIENDS -> ab == Tie.FRIEND && ba == Tie.FRIEND; Who.NOBODY -> false }
    }
    /** Amizade, bloqueio ou privacidade mudou: o que estava decorado sobre os dois deixa de valer. */
    internal fun changed(vararg ids: String) { for (id in ids) { waiting.remove(id); hub.forgetVoice(id); hub.tellTies(id) } }

    internal fun place(id: String): String = when { hub.playing(id) != null -> "mundo"; clock.millis() - (alive[id] ?: 0) < AWAY_MS -> "menu"; else -> "fora" }
    /** O que [viewer], que é amigo, pode saber de [id]: onde está, quantas pessoas há lá, se dá para entrar e quando abriu o jogo pela última vez (dias). */
    internal fun glimpse(viewer: String, id: String, nums: Map<String, Long>): Glimpse {
        val room = hub.playing(id); if (room != null && hub.playing(viewer) === room) return Glimpse("aqui", room.size, false, 0)
        val p = prefsOf(id); if (!p.online) return Glimpse("", 0, false, 0)
        val where = place(id); return Glimpse(where, room?.size ?: 0, room != null && p.visit != Who.NOBODY && room.size < MAX_PLAYERS, if (where == "fora") nums["soc:visto"] ?: 0 else 0)
    }
    internal data class Glimpse(val place: String, val players: Int, val visit: Boolean, val seen: Long)

    // ---------- cartão ----------
    fun card(me: String, id: String): CardView {
        if (!cards.allow(me)) fail(429, "Calma! Espere um pouquinho.")
        val a = accounts.byId(id) ?: fail(404, "Essa pessoa não existe mais."); val d = progress.load(id); val p = Profile(id, a.username, HashMap(d.nums), HashMap(d.texts))
        val mine = friends.get(me, id); val theirs = friends.get(id, me)
        // Quem me bloqueou aparece como qualquer desconhecido: o jogo não entrega que houve bloqueio.
        val tie = when { me == id -> "eu"; mine == Tie.BLOCKED -> "bloqueado"; mine == Tie.FRIEND && theirs == Tie.FRIEND -> "amigo"; mine == Tie.SENT -> "enviado"; theirs == Tie.SENT -> "recebido"; else -> "" }
        val here = me != id && hub.playing(id)?.let { it === hub.playing(me) } == true
        val g = if (tie == "amigo") glimpse(me, id, d.nums) else Glimpse(if (here) "aqui" else "", 0, false, 0)
        val w = p.weapon().id
        return CardView(id, a.username, p.level.toLong(), FriendService.lookOf(d.texts), w, p.weaponLevel(w), (d.nums["stat:zumbis"] ?: 0) + (d.nums["stat:monstros"] ?: 0), tie, g.place, g.players, MAX_PLAYERS, g.visit, g.seen)
    }

    // ---------- privacidade ----------
    fun prefsOf(id: String): Prefs = prefs[id] ?: run {
        val teen = accounts.byId(id)?.ageBand == AgeBand.TEEN; val n = progress.load(id).nums; val guarded = teen && n["soc:resp"] != 1L
        // A regra mais protetora vence: sem o responsável, a voz de quem tem de 12 a 17 anos não passa de "amigos".
        val voice = (Who.of(n["soc:voz"]) ?: if (teen) Who.FRIENDS else Who.ALL).let { if (guarded && it == Who.ALL) Who.FRIENDS else it }
        // Convite começa só com amigos para todo mundo: aproxima desconhecidos, e o cadastro não pergunta a idade.
        val call = (Who.of(n["soc:chamar"]) ?: Who.FRIENDS).let { if (guarded && it == Who.ALL) Who.FRIENDS else it }
        Prefs(voice, if (n["soc:entrar"] == Who.NOBODY.code) Who.NOBODY else Who.FRIENDS, call, n["soc:online"] != 2L, guarded).also { prefs[id] = it }
    }
    /** Muda uma escolha. Devolve a frase para a tela; quando depende do responsável, manda o código e nada muda ainda. */
    fun choose(id: String, key: String, value: String): String {
        val now = prefsOf(id)
        val (stat, number) = when (key) {
            "voz" -> { val w = Who.of(value) ?: fail(400, "Escolha uma das opções."); if (w == Who.ALL && now.guarded) return askGuardian(id, "soc:voz"); "soc:voz" to w.code }
            "chamar" -> { val w = Who.of(value) ?: fail(400, "Escolha uma das opções."); if (w == Who.ALL && now.guarded) return askGuardian(id, "soc:chamar"); "soc:chamar" to w.code }
            "entrar" -> { val w = Who.of(value)?.takeIf { it != Who.ALL } ?: fail(400, "Escolha uma das opções."); "soc:entrar" to w.code }
            "online" -> "soc:online" to if (value == "sim") 1L else 2L
            else -> fail(400, "Escolha uma das opções.")
        }
        keep(id, mapOf(stat to number)); return ""
    }
    private fun askGuardian(id: String, opens: String): String {
        val a = accounts.byId(id) ?: fail(401, "Entre de novo."); val to = a.guardianEmail ?: fail(409, "Esta conta não tem o e-mail do responsável. Continua só com amigos.")
        if (!mails.allow(id)) fail(429, "Já mandamos códigos demais. Espere alguns minutos.")
        val code = (1..6).joinToString("") { random.nextInt(10).toString() }; guardians[id] = Pending(sha(code + id), clock.millis() + 24 * 3600_000L, opens)
        mailer.guardianCode(to, a.username, code); return "Mandamos um código para ${mask(to)}. Peça ao seu responsável."
    }
    fun confirmGuardian(id: String, code: String) {
        val r = guardians[id]; if (r == null || r.until < clock.millis()) fail(400, "Código inválido ou vencido.")
        val right = synchronized(r) { r.tries++; r.tries <= 5 && MessageDigest.isEqual(sha(code.trim() + id).toByteArray(), r.hash.toByteArray()) }
        if (!right) { if (r.tries >= 5) guardians.remove(id); fail(400, "Código inválido ou vencido.") }
        guardians.remove(id); keep(id, mapOf("soc:resp" to 1L, r.opens to Who.ALL.code))
    }
    /** Conta que ainda não abriu o jogo não tem progresso. Ele nasce antes, senão estas linhas fariam a conta parecer antiga e ela começaria sem nada. */
    private fun keep(id: String, nums: Map<String, Long>) { if ("level" !in progress.load(id).nums) hub.load(id); progress.save(ProgressChange(id, nums, emptyMap(), emptyMap(), clock.instant())); prefs.remove(id); if (nums.keys != setOf("soc:visto")) changed(id) }

    /** A voz passa entre duas pessoas só quando as duas deixam. */
    fun hears(a: String, b: String): Boolean {
        val ab = friends.get(a, b); val ba = friends.get(b, a); if (ab == Tie.BLOCKED || ba == Tie.BLOCKED) return false
        val friend = ab == Tie.FRIEND && ba == Tie.FRIEND
        return listOf(a, b).all { when (prefsOf(it).voice) { Who.ALL -> true; Who.FRIENDS -> friend; Who.NOBODY -> false } }
    }

    // ---------- bloqueio e denúncia ----------
    fun blocked(id: String): List<PersonView> = friends.from(id).filterValues { it == Tie.BLOCKED }.keys.mapNotNull { o -> accounts.byId(o)?.let { PersonView(o, it.username, FriendService.lookOf(progress.load(o).texts)) } }.sortedBy { it.username.lowercase() }
    fun unblock(id: String, other: String) { if (friends.get(id, other) == Tie.BLOCKED) { friends.remove(id, other); changed(id, other) } }

    fun report(id: String, other: String, reason: String): String {
        if (id == other) fail(400, "Esse é você!"); if (reason !in REASONS) fail(400, "Escolha um motivo.")
        accounts.byId(other) ?: fail(404, "Essa pessoa não existe mais.")
        if (reports.exists(id, other, reason, clock.instant() - Duration.ofHours(24))) return "Já recebemos essa denúncia. Obrigado por avisar."
        if (!complaints.allow(id)) fail(429, "Você já mandou várias denúncias. Espere alguns minutos.")
        reports.add(id, other, reason, hub.roomOf(id)?.takeIf { it === hub.roomOf(other) }?.code ?: "", clock.instant())
        desk.execute { try { digest() } catch (e: Throwable) { onError(e) } }
        return "Denúncia enviada. Obrigado por avisar."
    }
    /** Um resumo por dia para o dono do jogo. Assunto grave não espera o resumo. Só marca como enviado o que o e-mail aceitou. */
    fun digest(): Boolean {
        val now = clock.instant(); reports.purge(now - KEEP_REPORTS); val l = reports.unsent(200); if (l.isEmpty()) return false
        val urgent = l.any { it.reason == GRAVE }; val last = reports.lastSent()
        if (!urgent && last != null && last.isAfter(now - Duration.ofHours(24))) return false
        val text = l.groupBy { it.toName }.entries.sortedByDescending { it.value.size }.joinToString("\n\n") { (who, q) -> "$who (${q.size} ${if (q.size == 1) "denúncia" else "denúncias"})\n" + q.joinToString("\n") { "  ${REASONS[it.reason] ?: it.reason}. De ${it.fromName}, em ${it.at.toString().take(16).replace('T', ' ')} UTC${if (it.room.isEmpty()) "" else ", mundo ${it.room}"}" } }
        if (!mailer.reports(if (urgent) "Gororoba: denúncia grave" else "Gororoba: denúncias do dia", text)) return false
        reports.markSent(l.map { it.id }, now); return true
    }

    companion object {
        const val AWAY_MS = 30_000L; const val SEEN_MS = 30 * 60_000L; const val NEWS_MS = 10 * 60_000L; const val GRAVE = "perigo"
        val KEEP_REPORTS: Duration = Duration.ofDays(365)
        val REASONS = mapOf("voz" to "Ofendeu na voz", "nome" to "Nome ofensivo", "perturba" to "Fica perturbando", "trapaca" to "Trapaça", GRAVE to "Algo perigoso ou pedido estranho")
        private fun sha(s: String) = MessageDigest.getInstance("SHA-256").digest(s.toByteArray()).joinToString("") { "%02x".format(it) }
        fun mask(e: String) = e.substringBefore('@').let { it.take(1) + "***" } + "@" + e.substringAfter('@')
    }
}
