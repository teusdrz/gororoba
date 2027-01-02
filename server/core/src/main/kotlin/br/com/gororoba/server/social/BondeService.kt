package br.com.gororoba.server.social

import br.com.gororoba.server.*
import br.com.gororoba.server.play.Room
import br.com.gororoba.server.play.RoomHub
import java.time.Clock
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/** Uma pessoa do bonde. [state]: "aqui" (no mesmo mundo de quem olha), "mundo" (em outro), "caiu" (perdeu a conexão) ou "fora" (saiu do mundo; o lugar fica guardado). */
data class MateView(val id: String, val name: String, val look: String, val color: Int, val leader: Boolean, val state: String)

/**
 * O bonde: até 4 pessoas que jogam juntas, amigas ou não. Vive só na memória do servidor.
 * Quem chama primeiro é o líder; se ele sai, assume quem está há mais tempo; quando sobra um, o bonde acaba.
 */
class BondeService(
    private val accounts: AccountRepository, private val progress: ProgressRepository, private val hub: RoomHub, social: SocialService, private val clock: Clock,
    private val onError: (Throwable) -> Unit = { it.printStackTrace() },
) : AutoCloseable {
    private class Mate(val id: String, val name: String, val look: String, val color: Int, var seen: Long)
    private class Bonde(val key: String, var leader: String) { val mates = ArrayList<Mate>(MAX); var room: Room? = null; /** O que cada um já sabe, para só mandar o que mudou. */ val told = HashMap<String, String>() }
    private val of = HashMap<String, Bonde>(); private var keys = 0L
    private val desk = Executors.newSingleThreadScheduledExecutor { Thread(it, "bondes").apply { isDaemon = true } }
    /** Ligado pelos convites: o líder chegou a outro mundo, pergunta aos outros "Ir junto?". */
    @Volatile internal var onTravel: (leader: String, others: List<String>, room: Room) -> Unit = { _, _, _ -> }

    init {
        hub.mateRule = ::together; hub.onArrive = ::arrived; hub.onAware = { id, v -> if (v >= VERSION) synchronized(this) { of[id]?.told?.remove(id); say(id, "") } }
        val before = social.onBlock; social.onBlock = { a, b -> before(a, b); blocked(a, b) }
        desk.scheduleWithFixedDelay({ try { sweep() } catch (e: Throwable) { onError(e) } }, 1, 1, TimeUnit.SECONDS)
    }
    override fun close() { desk.shutdown(); desk.awaitTermination(3, TimeUnit.SECONDS) }

    // ---------- perguntas ----------
    @Synchronized fun together(a: String, b: String) = a != b && of[a] != null && of[a] === of[b]
    @Synchronized fun size(id: String) = of[id]?.mates?.size ?: 0
    @Synchronized fun leads(id: String) = of[id]?.leader == id
    /** O bonde de [id] do jeito que essa pessoa vê, com ela junto. Vazio: não está em nenhum. */
    @Synchronized fun view(id: String): List<MateView> {
        val b = of[id] ?: return emptyList(); val mine = hub.playing(id)
        return b.mates.map { m -> val r = hub.playing(m.id); MateView(m.id, m.name, m.look, m.color, m.id == b.leader, if (r != null) (if (r === mine || m.id == id) "aqui" else "mundo") else if (hub.roomOf(m.id) != null) "caiu" else "fora") }
    }

    // ---------- entrar e sair ----------
    /** [guest] aceitou o convite de [host]. Sem bonde ainda, nasce um e quem chamou é o líder. */
    fun enter(host: String, guest: String) {
        val people = listOf(host, guest).associateWith { id -> (accounts.byId(id) ?: fail(404, "Essa pessoa não existe mais.")) to FriendService.lookOf(progress.load(id).texts) }
        synchronized(this) {
            if (of[guest] != null) fail(409, if (together(host, guest)) "Vocês já estão no mesmo bonde." else "Saia do seu bonde antes de entrar em outro.")
            val b = of[host] ?: Bonde("${++keys}", host).also { it.room = hub.roomOf(host) }
            if (b.mates.size >= MAX) fail(409, "O bonde já tem $MAX pessoas.")
            for (id in listOf(host, guest)) if (b.mates.none { it.id == id }) { val (a, look) = people.getValue(id); b.mates += Mate(id, a.username, look, (0 until MAX).first { c -> b.mates.none { it.color == c } }, clock.millis()); of[id] = b }
            b.mates.forEach { hub.tellGroup(it.id, b.key, it.color) }; tell(b)
        }
    }
    fun leave(id: String) { synchronized(this) { out(id, "saiu") } }
    /** O líder tira alguém. */
    fun remove(leader: String, id: String) { synchronized(this) { if (!leads(leader) || !together(leader, id)) fail(403, "Só o líder tira alguém do bonde."); out(id, "tirado") } }
    /** Quem bloqueia não fica no mesmo bonde: o líder continua e o outro sai; quem não é líder sai sozinho. Ninguém fica sabendo o motivo. */
    private fun blocked(a: String, b: String) { synchronized(this) { if (together(a, b)) { if (leads(a)) out(b, "tirado") else out(a, "saiu") } } }

    private fun out(id: String, why: String) {
        val b = of.remove(id) ?: return; b.mates.removeAll { it.id == id }; b.told.remove(id); hub.tellGroup(id, "", 0); say(id, why)
        if (b.mates.size == 1) { val last = b.mates[0].id; of.remove(last); hub.tellGroup(last, "", 0); say(last, "acabou"); return }
        if (b.leader == id) { b.leader = b.mates[0].id; b.room = hub.roomOf(b.leader) }; tell(b)
    }

    // ---------- contar para cada um ----------
    private fun tell(b: Bonde) { b.mates.forEach { say(it.id, "") } }
    private fun say(id: String, why: String) {
        val b = of[id]; val text = Views.bonde(view(id), why); if (b != null && b.told[id] == text) return
        if (hub.push(id, text, VERSION)) b?.told?.put(id, text)
    }

    // ---------- vida do bonde ----------
    /** Alguém do bonde chegou a um mundo. O mundo protege na hora; se foi o líder e o mundo é outro, os demais recebem "Ir junto?". */
    private fun arrived(id: String, room: Room) {
        val others = synchronized(this) {
            val b = of[id] ?: return; val m = b.mates.first { it.id == id }; m.seen = clock.millis(); hub.tellGroup(id, b.key, m.color)
            if (b.leader != id || b.room === room) return; b.room = room; b.mates.filter { it.id != id && hub.playing(it.id) !== room }.map { it.id }
        }
        if (others.isNotEmpty()) desk.execute { try { onTravel(id, others, room) } catch (e: Throwable) { onError(e) } }
    }
    /** De segundo em segundo: quem caiu ou saiu do mundo tem 3 minutos para voltar ao bonde. */
    internal fun sweep() {
        synchronized(this) {
            val now = clock.millis(); for (b in of.values.toSet()) {
                for (m in b.mates) if (hub.playing(m.id) != null) m.seen = now
                b.mates.filter { now - it.seen > HOLD_MS }.forEach { if (of[it.id] === b) out(it.id, "tempo") }
                if (b.mates.size > 1) tell(b)
            }
        }
    }

    companion object { const val MAX = 4; const val HOLD_MS = 3 * 60_000L; /** A versão do jogo que mostra o bonde. */ const val VERSION = 3 }
}
