package br.com.gororoba.server.social

import br.com.gororoba.core.MAX_PLAYERS
import br.com.gororoba.server.*
import br.com.gororoba.server.play.Room
import br.com.gororoba.server.play.RoomHub
import br.com.gororoba.server.play.TicketView
import br.com.gororoba.server.security.RateLimiter
import java.time.Clock
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicLong

/** Convite na tela de quem recebe. [kind]: "chama" (vem para o meu mundo), "pede" (deixa eu entrar no seu) ou "abre" (pode entrar, eu deixei), "bonde" (entra no meu bonde) ou "junto" (o líder foi para outro mundo: ir junto?). [players]: pessoas no mundo, ou no bonde quando é "bonde". [left] em milissegundos. */
data class InviteView(val n: Long, val kind: String, val id: String, val name: String, val look: String, val players: Int, val left: Long)
/** O que aconteceu com o toque em "Chamar". [ticket] vem quando quem chama precisa entrar num mundo; [full] é "o seu mundo está cheio, quer abrir outro?". */
data class CallView(val message: String, val ticket: TicketView?, val full: Boolean)
/** Para o cartão: dá para chamar, dá para pedir para entrar, segundos do convite em aberto e segundos até poder chamar de novo. [squad]: "chama" (dá para chamar pro bonde), "junto" (já é do meu bonde), "lider" (é do meu bonde e eu posso tirar) ou vazio. [go]: é do meu bonde, está em outro mundo e dá para ir até lá. */
data class CallState(val call: Boolean, val ask: Boolean, val open: Long, val wait: Long, val squad: String = "", val go: Boolean = false)

/**
 * Convites para jogar junto. Vivem só na memória porque duram 60 segundos.
 * Cada pessoa vê um por vez, e quem ouve "agora não" espera antes de chamar de novo.
 */
class InviteService(
    private val accounts: AccountRepository, private val friends: FriendRepository, private val progress: ProgressRepository, private val hub: RoomHub,
    private val social: SocialService, private val bondes: BondeService, private val clock: Clock, private val onError: (Throwable) -> Unit = { it.printStackTrace() },
) : AutoCloseable {
    private class Invite(val n: Long, val from: Account, val to: Account, val kind: String, val room: Room, val until: Long)
    private class No(val count: Int, val until: Long, val at: Long)
    private class Done(val n: Long, val room: Room, val near: String, val until: Long)
    private val calls = RateLimiter(10, 6, clock); private val counter = AtomicLong(clock.millis())
    private val open = ConcurrentHashMap<String, Invite>(); private val nos = ConcurrentHashMap<String, No>(); private val done = ConcurrentHashMap<String, Done>()
    private val desk = Executors.newSingleThreadScheduledExecutor { Thread(it, "convites").apply { isDaemon = true } }

    init {
        val before = social.onBlock; social.onBlock = { a, b -> before(a, b); synchronized(this) { listOfNotNull(open[pair(a, b)], open[pair(b, a)]).forEach(::gone) } }
        bondes.onTravel = ::follow
        desk.scheduleWithFixedDelay({ try { sweep() } catch (e: Throwable) { onError(e) } }, 1, 1, TimeUnit.SECONDS)
    }
    override fun close() { desk.shutdown(); desk.awaitTermination(3, TimeUnit.SECONDS) }
    private fun pair(from: String, to: String) = "$from>$to"
    /** O convite da vez para [id]. A resposta de um pedido que a própria pessoa fez passa na frente, e depois o bonde mudando de mundo. */
    private fun inbox(id: String) = open.values.filter { it.to.id == id }.maxByOrNull { if (it.kind == "abre") Long.MAX_VALUE else if (it.kind == "junto") it.n else -it.n }
    private fun friendly(a: String, b: String) = friends.get(a, b) == Tie.FRIEND && friends.get(b, a) == Tie.FRIEND
    /** Quanto falta para poder chamar de novo, em milissegundos. */
    private fun wait(from: String, to: String) = nos[pair(from, to)]?.let { it.until - clock.millis() }?.coerceAtLeast(0) ?: 0

    // ---------- chamar e pedir ----------
    /** [me] chama [id] para o mundo dele. Sem mundo, um particular abre na hora. [fresh]: o mundo encheu, abre outro para os dois. */
    fun call(me: String, id: String, fresh: Boolean = false): CallView {
        val (from, to) = check(me, id); val mine = hub.roomOf(me)
        if (mine != null && hub.playing(id) === mine) fail(409, "Vocês já estão no mesmo mundo.")
        if (!fresh && mine != null && mine.size >= MAX_PLAYERS) return CallView("", null, true)
        if (!fresh && mine != null && !hub.welcomes(id, mine)) fail(409, "${to.username} não pode entrar neste mundo agora.")
        val ticket = if (mine == null || fresh) hub.create(me, false) else if (hub.playing(me) == null) hub.join(me, mine.code) else null
        send(from, to, "chama", hub.roomOf(me) ?: fail(503, "O mundo não abriu. Tente de novo.")); return CallView("Convite enviado para ${to.username}", ticket, false)
    }
    /** [me] pede para entrar no mundo de um amigo que não recebe visita direta. */
    fun ask(me: String, id: String): CallView {
        val (from, to) = check(me, id); if (!friendly(me, id)) fail(403, "Vocês ainda não são amigos.")
        val room = hub.playing(id)?.takeIf { social.prefsOf(id).online } ?: fail(404, "${to.username} não está jogando agora.")
        if (room === hub.playing(me)) fail(409, "Vocês já estão no mesmo mundo.")
        if (room.size >= MAX_PLAYERS || !hub.welcomes(me, room)) fail(409, "O mundo está cheio agora.")
        send(from, to, "pede", room); return CallView("Pedido enviado para ${to.username}", null, false)
    }
    /** [me] chama [id], que está no mesmo mundo, para o bonde. */
    fun squad(me: String, id: String): CallView {
        if (bondes.together(me, id)) fail(409, "Vocês já estão no mesmo bonde.")
        val (from, to) = check(me, id); val room = hub.playing(me); if (room == null || hub.playing(id) !== room) fail(409, "${to.username} não está no seu mundo agora.")
        if (hub.aware(id) < BondeService.VERSION) fail(409, "${to.username} precisa abrir o jogo de novo para entrar no bonde.")
        if (bondes.size(id) > 0) fail(409, "${to.username} já está em outro bonde."); if (bondes.size(me) >= BondeService.MAX) fail(409, "O bonde já tem ${BondeService.MAX} pessoas.")
        send(from, to, "bonde", room); return CallView("Convite pro bonde enviado para ${to.username}", null, false)
    }
    /** O líder chegou a outro mundo: cada um do bonde escolhe se vai junto. Ninguém é arrastado. */
    private fun follow(leader: String, others: List<String>, room: Room) {
        val from = accounts.byId(leader) ?: return
        for (o in others) { val to = accounts.byId(o) ?: continue; val i = synchronized(this) { open[pair(leader, o)]?.let { open.remove(pair(leader, o), it) }; Invite(counter.incrementAndGet(), from, to, "junto", room, clock.millis() + LIFE_MS).also { open[pair(leader, o)] = it } }; show(o, i) }
    }
    private fun check(me: String, id: String): Pair<Account, Account> {
        if (me == id) fail(400, "Esse é você!"); if (!calls.allow(me)) fail(429, "Calma! Espere um pouco para chamar mais gente.")
        val from = accounts.byId(me) ?: fail(401, "Entre de novo."); val to = accounts.byId(id) ?: fail(404, "Essa pessoa não existe mais.")
        if (friends.get(me, id) == Tie.BLOCKED) fail(409, "Você bloqueou essa pessoa. Desbloqueie antes.")
        if (!social.takesCalls(id, me)) fail(409, CLOSED)
        synchronized(this) {
            val now = clock.millis(); if ((open[pair(id, me)]?.until ?: 0) > now) fail(409, "${to.username} já te chamou. É só responder.")
            if ((open[pair(me, id)]?.until ?: 0) > now) fail(409, "Você já chamou. Espere a resposta.")
            wait(me, id).let { if (it > 0) fail(429, "Espere ${human(it)} para chamar ${to.username} de novo.") }
            if ((inbox(id)?.until ?: 0) > now) fail(409, "Já tem gente chamando ${to.username}. Tente daqui a pouco.")
        }
        // Só diz que a pessoa está fora do jogo a quem já podia ver isso na lista de amigos. Para os outros o convite corre igual e vence sem resposta.
        if (social.place(id) == "fora" && friendly(me, id) && social.prefsOf(id).online) fail(409, "${to.username} não está com o jogo aberto agora.")
        return from to to
    }
    private fun send(from: Account, to: Account, kind: String, room: Room) {
        val i = synchronized(this) {
            // Dois chamaram a mesma pessoa no mesmo instante: vale o primeiro.
            if (kind != "abre" && inbox(to.id) != null) fail(409, "Já tem gente chamando ${to.username}. Tente daqui a pouco.")
            Invite(counter.incrementAndGet(), from, to, kind, room, clock.millis() + LIFE_MS).also { open[pair(from.id, to.id)] = it }
        }
        show(to.id, i)
    }
    private fun show(id: String, i: Invite?) { hub.push(id, Views.invite(i?.let(::view)), if (i == null) 2 else ages(i)) }
    /** A versão do jogo que sabe mostrar este convite. */
    private fun ages(i: Invite) = if (i.kind == "bonde" || i.kind == "junto") BondeService.VERSION else 2
    private fun view(i: Invite) = InviteView(i.n, i.kind, i.from.id, i.from.username, FriendService.lookOf(progress.load(i.from.id).texts), if (i.kind == "bonde") bondes.size(i.from.id).coerceAtLeast(1) else i.room.size, (i.until - clock.millis()).coerceAtLeast(0))
    /** O convite que está na tela de [id] agora. */
    fun pending(id: String, version: Int = BondeService.VERSION): InviteView? = synchronized(this) { inbox(id)?.takeIf { it.until > clock.millis() && ages(it) <= version } }?.let(::view)

    /** O que o cartão de [id] mostra para [me]. */
    fun state(me: String, id: String): CallState {
        if (me == id || friends.get(me, id) == Tie.BLOCKED) return CallState(false, false, 0, 0)
        val his = hub.playing(id); val together = his != null && his === hub.playing(me); val mate = bondes.together(me, id)
        val squad = if (mate) (if (bondes.leads(me)) "lider" else "junto") else ""; val go = mate && !together && his != null && his.size < MAX_PLAYERS
        if (!social.takesCalls(id, me)) return CallState(false, false, 0, 0, squad, go)
        val friend = friendly(me, id); val seen = friend && social.prefsOf(id).online
        val left = synchronized(this) { ((open[pair(me, id)]?.until ?: 0) - clock.millis()).coerceAtLeast(0) }
        return CallState(!together && !(seen && social.place(id) == "fora"), seen && !together && his != null && his.size < MAX_PLAYERS && social.prefsOf(id).visit == Who.NOBODY, up(left), up(wait(me, id)),
            squad.ifEmpty { if (together && hub.aware(id) >= BondeService.VERSION && bondes.size(id) == 0 && bondes.size(me) < BondeService.MAX) "chama" else "" }, go)
    }

    // ---------- responder ----------
    /** Resposta de [me] ao convite [n]. Devolve o bilhete quando é [me] quem viaja. */
    fun answer(me: String, n: Long, yes: Boolean): CallView {
        val i = synchronized(this) {
            val i = inbox(me)?.takeIf { it.n == n && it.until > clock.millis() }
            if (i != null) { if (!yes) refuse(i); open.remove(pair(i.from.id, me), i) }
            i
        }
        if (!yes) return CallView("", null, false)
        if (i == null) {
            // A resposta se perdeu no caminho e o aparelho tentou de novo: o lugar continua valendo.
            val d = done[me]?.takeIf { it.n == n && it.until > clock.millis() } ?: fail(404, "Esse convite não vale mais.")
            return CallView("", hub.join(me, d.room.code, d.near), false)
        }
        if (i.kind == "pede") {
            if (hub.playing(me) !== i.room) fail(404, "Você já saiu daquele mundo.")
            send(i.to, i.from, "abre", i.room); return CallView("${i.from.username} já pode entrar", null, false)
        }
        if (i.kind == "bonde") {
            if (hub.playing(me) !== i.room || hub.playing(i.from.id) !== i.room) fail(404, "Vocês não estão mais no mesmo mundo.")
            bondes.enter(i.from.id, me); nos.remove(pair(i.from.id, me)); return CallView("", null, false)
        }
        if (i.room.closed || hub.roomOf(i.from.id) !== i.room) fail(404, "${i.from.username} já saiu do mundo.")
        val t = try { hub.join(me, i.room.code, i.from.id) } catch (e: Problem) {
            if (e.status != 409) throw e
            social.tell(i.from.id, "cheio", i.to, 2); fail(409, "O mundo encheu antes de você entrar.")
        }
        nos.remove(pair(i.from.id, me)); done[me] = Done(n, i.room, i.from.id, clock.millis() + LIFE_MS); return CallView("", t, false)
    }
    private fun refuse(i: Invite) {
        if (i.kind == "abre" || i.kind == "junto") return
        val k = pair(i.from.id, i.to.id); val now = clock.millis(); val c = (nos[k]?.takeIf { now - it.at < HOUR_MS && it.count < LIMIT }?.count ?: 0) + 1
        nos[k] = No(c, now + if (c >= LIMIT) HOUR_MS else PAUSE_MS, now); social.tell(i.from.id, "nao", i.to, 2)
    }

    // ---------- faxina ----------
    /** De segundo em segundo: convite vencido, mundo que fechou, quem chamou foi embora ou os dois já se encontraram. */
    internal fun sweep() {
        val now = clock.millis(); if (nos.size + done.size > 0) { nos.values.removeIf { now - it.at > HOUR_MS && it.until < now }; done.values.removeIf { it.until < now } }
        if (open.isEmpty()) return
        synchronized(this) {
            for (i in open.values.toList()) {
                val host = if (i.kind == "pede") i.to.id else i.from.id; val guest = if (host == i.to.id) i.from.id else i.to.id
                if (i.until <= now) { gone(i); if (i.kind != "abre" && i.kind != "junto") { val k = pair(i.from.id, i.to.id); nos[k] = No(nos[k]?.count ?: 0, now + PAUSE_MS, now); social.tell(i.from.id, "nao", i.to, 2) } }
                else if (i.room.closed || hub.roomOf(host) !== i.room) gone(i)
                // No convite pro bonde os dois precisam continuar no mesmo mundo; nos outros, o encontro já aconteceu.
                else if (if (i.kind == "bonde") hub.playing(guest) !== i.room || bondes.size(guest) > 0 else hub.playing(guest) === i.room) gone(i)
                else if (i.kind == "junto" && !bondes.together(host, guest)) gone(i)
            }
        }
    }
    private fun gone(i: Invite) { if (open.remove(pair(i.from.id, i.to.id), i)) show(i.to.id, inbox(i.to.id)) }

    companion object {
        const val LIFE_MS = 60_000L; const val PAUSE_MS = 2 * 60_000L; const val HOUR_MS = 3_600_000L; const val LIMIT = 3
        private const val CLOSED = "Essa pessoa não está recebendo convites agora."
        private fun up(ms: Long) = (ms + 999) / 1000
        internal fun human(ms: Long) = if (ms <= 60_000) "${up(ms)} s" else "${(ms + 59_999) / 60_000} min"
    }
}
