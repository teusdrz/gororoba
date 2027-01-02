package br.com.gororoba.server.play

import br.com.gororoba.core.*
import br.com.gororoba.server.*
import java.security.SecureRandom
import java.time.Clock
import java.util.Base64
import java.util.concurrent.*
import java.util.concurrent.atomic.AtomicInteger

/** Cano de saída para um jogador conectado. Quem implementa cuida da rede. */
interface Pipe {
    fun send(text: String)
    fun close(code: Int, reason: String)
    /** Pedaço de voz. Quem está com a internet lenta perde o pedaço: melhor falhar do que atrasar a conversa. */
    fun voice(data: ByteArray) {}
}

/** Um pedaço de voz tem 60 ms e 484 bytes. Acima disto não é voz do jogo. */
const val MAX_VOICE = 600
/** Falando sem parar são 17 pedaços por segundo. A folga cobre a rede que entrega tudo junto. */
const val VOICE_PER_SECOND = 25

/** `sala`: a dinâmica da sala, ou vazio no mundo aberto. A tela muda antes mesmo da primeira foto do mundo. */
data class TicketView(val code: String, val ticket: String, val sala: String = "")
/** Uma dinâmica no menu: quanta gente está jogando agora. */
data class HallView(val type: String, val name: String, val players: Int)
data class PublicRoomView(val code: String, val name: String, val owner: String, val ownerId: String, val players: Int, val capacity: Int)

/**
 * Cada mundo roda em uma única thread por vez: comandos entram em fila e são aplicados
 * no passo seguinte. Isso elimina corrida de dados sem travas espalhadas.
 */
class Room internal constructor(val code: String, val public: Boolean, val owner: String, val name: String, private val hub: RoomHub, seed: Int, val dinamica: String = "") {
    internal val world = World(hub.clock.millis(), seed, online = true, dinamica = dinamica)
    private val inbox = ConcurrentLinkedQueue<() -> Unit>()
    internal val pipes = ConcurrentHashMap<String, Pipe>()
    internal val seats = ConcurrentHashMap<String, Long>()
    /** Quem caiu ou fechou a página: o lugar fica guardado um tempo, mas a pessoa não está jogando. */
    internal val away: MutableSet<String> = ConcurrentHashMap.newKeySet()
    private val gone = HashMap<String, Long>()
    private val spam = ConcurrentHashMap<String, AtomicInteger>()
    private val talk = ConcurrentHashMap<String, AtomicInteger>()
    /** Quem está com uma versão do jogo que entende recados fora da foto do mundo, e qual versão. */
    internal val aware = ConcurrentHashMap<String, Int>()
    /** Resposta decorada de "a voz passa entre estes dois?". Esvazia quando amizade, bloqueio ou privacidade muda. */
    private val voices = ConcurrentHashMap<String, Boolean>()
    private var last = System.nanoTime(); private var n = 0L
    @Volatile var closed = false; private set
    @Volatile internal var emptySince = hub.clock.millis()
    internal val busy = java.util.concurrent.atomic.AtomicBoolean()
    val size get() = seats.size

    internal fun later(f: () -> Unit) { inbox.add(f) }
    fun command(id: String, cmd: String) {
        // No máximo 40 comandos por segundo por pessoa: o resto é jogado fora.
        if (spam.computeIfAbsent(id) { AtomicInteger() }.incrementAndGet() > 40) return
        // Saiu pelo menu: libera a vaga na hora, sem esperar a tolerância de queda.
        if (cmd == "bye") return later { dropNow(id) }
        if (cmd.startsWith("social:")) { val v = cmd.substring(7).toIntOrNull()?.coerceIn(1, 99) ?: return; aware[id] = v; hub.onAware(id, v); return }
        later { world.command(id, cmd) }
    }
    /**
     * Voz ao vivo: repassa na hora para os outros do mesmo mundo, com o nome de quem falou na frente.
     * Não grava, não guarda e não espera a fila do jogo.
     */
    internal fun voice(id: String, from: Pipe, data: ByteArray) {
        if (closed || data.size !in 5..MAX_VOICE || pipes[id] !== from) return
        if (talk.computeIfAbsent(id) { AtomicInteger() }.incrementAndGet() > VOICE_PER_SECOND) return
        val who = id.toByteArray(Charsets.US_ASCII); val out = ByteArray(1 + who.size + data.size)
        out[0] = who.size.toByte(); who.copyInto(out, 1); data.copyInto(out, 1 + who.size)
        for ((other, pipe) in pipes) if (other != id && hears(id, other)) pipe.voice(out)
    }
    /** Na dúvida, não passa: se a regra falhar, a voz fica calada e tenta de novo no próximo pedaço. */
    private fun hears(a: String, b: String): Boolean = try { voices.computeIfAbsent(if (a < b) "$a|$b" else "$b|$a") { hub.voiceRule(a, b) } } catch (e: Exception) { hub.onError(e); false }
    internal fun forgetVoice(id: String) { voices.keys.removeIf { id in it } }
    /** Recado só para uma pessoa. Devolve false se ela não está aqui ou está com uma versão antiga do jogo. */
    internal fun push(id: String, text: String, min: Int = 1): Boolean { if ((aware[id] ?: 0) < min) return false; (pipes[id] ?: return false).send(text); return true }
    /** Roda algo no perfil vivo, dentro da thread do mundo. */
    fun <T> onProfile(id: String, f: (Profile) -> T): CompletableFuture<T?> { val r = CompletableFuture<T?>(); later { try { r.complete(world.players[id]?.p?.let(f)) } catch (e: Throwable) { r.completeExceptionally(e) } }; return r }

    internal fun step() {
        if (closed) return
        val t = System.nanoTime(); val dt = ((t - last) / 1e9).coerceIn(0.0, 0.25); last = t; n++
        while (true) { val f = inbox.poll() ?: break; try { f() } catch (e: Exception) { hub.onError(e) } }
        val now = hub.clock.millis()
        if (world.players.isNotEmpty()) world.tick(dt, now)
        while (world.outbox.isNotEmpty()) { val (type, who, detail) = world.outbox.removeAt(0); hub.events.publish(DomainEvent(type, who, detail, hub.clock.instant())) }
        if (n % 2 == 0L && world.players.isNotEmpty()) for ((id, text) in world.snapshots(0.1)) pipes[id]?.send(text)
        if (n % 20 == 0L) { spam.values.forEach { it.set(0) }; talk.values.forEach { it.set(0) } }
        if (n % 300 == 0L) world.players.values.forEach { hub.persist(it.p) }
        // Quem caiu da internet tem 40 segundos para voltar ao mesmo lugar.
        for (id in seats.keys) if (!pipes.containsKey(id)) { val since = gone.getOrPut(id) { now }; if (now - since > hub.graceMs) { gone.remove(id); drop(id) } } else gone.remove(id)
        if (seats.isEmpty()) { if (now - emptySince > 5_000) { closed = true; hub.forget(this) } } else emptySince = now
    }
    private fun drop(id: String) { seats.remove(id); away.remove(id); spam.remove(id); talk.remove(id); world.leave(id)?.let { hub.persist(it) }; hub.left(id, this) }
    internal fun dropNow(id: String) { pipes.remove(id); gone.remove(id); aware.remove(id); forgetVoice(id); drop(id) }
    internal fun saveAll() { world.players.values.forEach { hub.persist(it.p) } }
}

class RoomHub(
    private val progress: ProgressRepository, private val friends: FriendRepository, private val accounts: AccountRepository,
    internal val events: EventPublisher, internal val clock: Clock, threads: Int = Runtime.getRuntime().availableProcessors(),
    private val maxRooms: Int = 500, internal val graceMs: Long = 40_000, internal val onError: (Throwable) -> Unit = { it.printStackTrace() },
    private val gifts: List<Gift> = Gift.all,
) : AutoCloseable {
    private val rooms = ConcurrentHashMap<String, Room>()
    private val where = ConcurrentHashMap<String, Room>()
    private class Ticket(val playerId: String, val room: Room, val until: Long, val near: String)
    private val tickets = ConcurrentHashMap<String, Ticket>()
    private val random = SecureRandom()
    private val saver = Executors.newSingleThreadExecutor { Thread(it, "salvar") }
    private val workers = Executors.newFixedThreadPool(threads) { r -> Thread(r, "mundo").apply { isDaemon = true } }
    private val timer = Executors.newSingleThreadScheduledExecutor { Thread(it, "relogio").apply { isDaemon = true } }
    /** Conta aos mundos quem é amigo de quem. Uma thread só: a última leitura do banco é sempre a última a chegar ao mundo. */
    private val ties = Executors.newSingleThreadExecutor { Thread(it, "lacos").apply { isDaemon = true } }
    private val profileLocks = Array(64) { Any() }
    /** O que o banco recusou, à espera da próxima tentativa. Mexido só pela thread "salvar". */
    private val unsaved = ConcurrentHashMap<String, ProgressChange>()

    init {
        timer.scheduleAtFixedRate({
            for (r in rooms.values) if (r.busy.compareAndSet(false, true)) workers.execute { try { r.step() } catch (e: Throwable) { onError(e) } finally { r.busy.set(false) } }
        }, 50, 50, TimeUnit.MILLISECONDS)
        timer.scheduleAtFixedRate({ val now = clock.millis(); tickets.entries.removeIf { it.value.until < now } }, 10, 10, TimeUnit.SECONDS)
    }

    /** Regras de convivência, ligadas pelo SocialService: se a voz passa entre dois jogadores e se o dono da casa recebe visita direta. */
    @Volatile internal var voiceRule: (String, String) -> Boolean = { _, _ -> true }
    @Volatile internal var visitRule: (host: String, guest: String) -> Boolean = { _, _ -> true }
    /** Do mesmo bonde: um entra no mundo do outro mesmo sem serem amigos. */
    @Volatile internal var mateRule: (String, String) -> Boolean = { _, _ -> false }
    /** Ligados pelo bonde: alguém chegou a um mundo, e o aparelho de alguém contou qual versão entende. */
    @Volatile internal var onArrive: (String, Room) -> Unit = { _, _ -> }
    @Volatile internal var onAware: (String, Int) -> Unit = { _, _ -> }
    /** Diz ao mundo em que bonde a pessoa está. Vazio: em nenhum. */
    internal fun tellGroup(id: String, group: String, color: Int) { val r = roomOf(id) ?: return; r.later { r.world.bonde(id, group, color) } }
    internal fun aware(id: String) = roomOf(id)?.aware?.get(id) ?: 0
    internal fun forgetVoice(id: String) { roomOf(id)?.forgetVoice(id) }
    /** A amizade de [id] pode ter mudado, ou a pessoa acabou de entrar: relê do banco e avisa o mundo, que protege os amigos. */
    internal fun tellTies(id: String) {
        if (roomOf(id) == null) return
        try { ties.execute {
            val r = roomOf(id) ?: return@execute; var list: Set<String>? = null
            // Sem resposta do banco ninguém machuca esta pessoa: na dúvida, protege.
            if (retry { val back = friends.to(id); list = friends.from(id).filter { (o, t) -> t == Tie.FRIEND && back[o] == Tie.FRIEND }.keys }) list?.let { l -> r.later { r.world.amigosDe(id, l) } }
        } } catch (_: RejectedExecutionException) { /* fechando */ }
    }
    internal fun push(id: String, text: String, min: Int = 1) = roomOf(id)?.push(id, text, min) ?: false
    /** Ninguém deste mundo bloqueou a pessoa, nem ela bloqueou alguém daqui. */
    internal fun welcomes(id: String, r: Room) = nobodyBlocked(id, r)

    fun roomCount() = rooms.size
    fun playerCount() = where.size
    fun roomOf(id: String): Room? = where[id]?.takeIf { !it.closed }
    /** O mundo em que a pessoa está jogando agora. Lugar guardado de quem caiu não conta. */
    fun playing(id: String): Room? = roomOf(id)?.takeIf { it.pipes.containsKey(id) || id !in it.away }

    fun create(id: String, public: Boolean, name: String = ""): TicketView {
        val roomName = normalizeRoomName(name, public)
        leaveOld(id, null)
        return seat(id, open(id, public, roomName))
    }

    fun publicRooms(): List<PublicRoomView> = rooms.values.asSequence()
        .filter { it.public && it.dinamica.isEmpty() && !it.closed && it.size < MAX_PLAYERS }
        .sortedWith(compareByDescending<Room> { it.size }.thenBy { it.name.lowercase() })
        .take(100)
        .map { room -> PublicRoomView(room.code, room.name, accounts.byId(room.owner)?.username ?: "Jogador", room.owner, room.size, MAX_PLAYERS) }
        .toList()

    fun quick(id: String): TicketView = encaixa(id, "", "Mundo aberto")
    /** Gente jogando cada dinâmica agora, contando as salas só de amigos. */
    fun halls(): List<HallView> { val gente = rooms.values.filter { !it.closed && it.dinamica.isNotEmpty() }.groupBy { it.dinamica }.mapValues { (_, l) -> l.sumOf { it.size } }; return DINAMICAS.map { (tipo, nome) -> HallView(tipo, nome, gente[tipo] ?: 0) } }
    /** Entra numa sala de dinâmica: [private] abre uma só para quem tiver o código ou for chamado; senão junta com quem já está jogando. */
    fun hall(id: String, type: String, private: Boolean): TicketView {
        val nome = DINAMICAS[type] ?: fail(404, "Essa dinâmica ainda não abriu.")
        if (!private) return encaixa(id, type, nome)
        leaveOld(id, null); return seat(id, open(id, false, nome, type))
    }
    /** A sala pública mais cheia do mesmo tipo em que ainda cabe a pessoa; se não houver, abre uma. */
    private fun encaixa(id: String, tipo: String, nome: String): TicketView {
        roomOf(id)?.takeIf { it.public && it.dinamica == tipo }?.let { return seat(id, it) }
        leaveOld(id, null)
        // Antes de abrir uma nova, olha de novo com a porta trancada: dois pedidos no mesmo instante caem na mesma sala.
        return cabe(id, tipo) ?: synchronized(porta) { cabe(id, tipo) ?: seat(id, open(id, true, nome, tipo)) }
    }
    private val porta = Any()
    private fun cabe(id: String, tipo: String): TicketView? {
        val r = rooms.values.filter { it.public && it.dinamica == tipo && !it.closed && it.size in 1 until MAX_PLAYERS && nobodyBlocked(id, it) }.maxByOrNull { it.size } ?: return null
        return try { seat(id, r) } catch (_: Problem) { null /* encheu agora */ }
    }
    /** [near]: quem chamou. A pessoa desce de paraquedas do lado dela. */
    fun join(id: String, code: String, near: String = ""): TicketView {
        val r = rooms[code.uppercase()]?.takeIf { !it.closed } ?: fail(404, "Não achei esse mundo. Confira o código.")
        if (!nobodyBlocked(id, r)) fail(404, "Não achei esse mundo. Confira o código.")
        leaveOld(id, r); return seat(id, r, near)
    }
    fun joinFriend(id: String, friend: String): TicketView {
        val mate = mateRule(id, friend); if (!mate && friends.get(id, friend) != Tie.FRIEND) fail(403, "Vocês ainda não são amigos.")
        val r = roomOf(friend) ?: fail(404, if (mate) "Essa pessoa não está jogando agora." else "Seu amigo não está jogando agora.")
        if (!mate && r !== roomOf(id) && !visitRule(friend, id)) fail(403, "Seu amigo não está recebendo visitas agora.")
        return join(id, r.code, friend)
    }

    private fun nobodyBlocked(id: String, r: Room) = r.seats.keys.none { it != id && (friends.get(it, id) == Tie.BLOCKED || friends.get(id, it) == Tie.BLOCKED) }
    private fun leaveOld(id: String, except: Room?) { val old = where[id]; if (old != null && old !== except && !old.closed) runIn(old) { old.dropNow(id) } }
    private fun runIn(r: Room, f: () -> Unit) { val d = CompletableFuture<Unit>(); r.later { try { f() } finally { d.complete(Unit) } }; try { d.get(3, TimeUnit.SECONDS) } catch (_: TimeoutException) { fail(503, "O mundo anterior ainda está fechando. Tente de novo.") } }

    private fun normalizeRoomName(name: String, public: Boolean): String {
        val clean = name.trim()
        if (clean.any(Char::isISOControl) || clean.length > 32) fail(400, "O nome da sala pode ter até 32 caracteres.")
        if (public && clean.length < 3) fail(400, "Dê um nome com pelo menos 3 letras para a sala pública.")
        return clean.ifEmpty { "Mundo privado" }
    }

    @Synchronized private fun open(owner: String, public: Boolean, name: String, dinamica: String = ""): Room {
        if (rooms.size >= maxRooms) fail(503, "Todos os mundos estão cheios. Tente em instantes.")
        while (true) { val code = (1..5).map { "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[random.nextInt(31)] }.joinToString(""); if (rooms.containsKey(code)) continue; val r = Room(code, public, owner, name, this, random.nextInt(), dinamica); rooms[code] = r; return r }
    }

    /** Reserva a cadeira e entrega um bilhete de uso único, que vale 30 segundos. */
    private fun seat(id: String, r: Room, near: String = ""): TicketView {
        synchronized(r) {
            if (r.closed) fail(404, "Esse mundo acabou de fechar.")
            if (!r.seats.containsKey(id) && r.seats.size >= MAX_PLAYERS) fail(409, "Esse mundo já tem 12 pessoas.")
            r.seats[id] = clock.millis(); r.emptySince = clock.millis()
        }
        where[id] = r
        val t = ByteArray(24).also(random::nextBytes).let { Base64.getUrlEncoder().withoutPadding().encodeToString(it) }
        tickets[t] = Ticket(id, r, clock.millis() + 30_000, near)
        return TicketView(r.code, t, r.dinamica)
    }

    class Connection(val playerId: String, private val room: Room, private val pipe: Pipe) {
        fun receive(text: String) = room.command(playerId, text)
        fun voice(data: ByteArray) = room.voice(playerId, pipe, data)
        fun lost() { if (room.pipes.remove(playerId, pipe)) room.away.add(playerId) }
    }

    /** Troca o bilhete pela conexão. Null se o bilhete não vale. */
    fun connect(ticket: String, pipe: Pipe): Connection? {
        val t = tickets.remove(ticket) ?: return null
        if (t.until < clock.millis() || t.room.closed || !t.room.seats.containsKey(t.playerId)) return null
        t.room.aware.remove(t.playerId); t.room.pipes.put(t.playerId, pipe)?.close(4001, "outro aparelho"); t.room.away.remove(t.playerId)
        t.room.later { val w = t.room.world; val pl = w.players[t.playerId]; if (pl != null) { pl.sentVersion = -1; pl.roda = false } else try { if (w.join(load(t.playerId), t.near)) w.confereAmigos(t.playerId) } catch (e: Exception) { onError(e); pipe.close(4000, "perfil") } }
        tellTies(t.playerId); try { onArrive(t.playerId, t.room) } catch (e: Exception) { onError(e) }
        return Connection(t.playerId, t.room, pipe)
    }

    // ---------- perfil ----------
    fun load(id: String): Profile = synchronized(profileLocks[(id.hashCode() and 63)]) {
        flush()
        // Nunca devolve um perfil velho: se ainda há progresso fora do banco, tenta gravar antes.
        if (unsaved.containsKey(id)) { saver.submit { store(ProgressChange(id, emptyMap(), emptyMap(), emptyMap(), clock.instant())) }.get(5, TimeUnit.SECONDS); if (unsaved.containsKey(id)) fail(503, "Ainda estou salvando seu progresso. Tente de novo em instantes.") }
        val a = accounts.byId(id) ?: fail(401, "Entre de novo.")
        val d = progress.load(id)
        (if (d.nums.isEmpty()) Profile.fresh(id, a.username).also { persist(it); flush() } else Profile(id, a.username, HashMap(d.nums), HashMap(d.texts))).also { deliver(it) }
    }
    /** Entrega os presentes que faltam. Moedas, nível, itens e marca vão juntos para o banco: ou entra tudo, ou tenta de novo na próxima. */
    private fun deliver(p: Profile) {
        if (roomOf(p.id) != null) return // dentro do mundo o saldo que vale é o de lá
        val due = gifts.filter { p[it.mark] == 0L && it.isFor(p.name) }; if (due.isEmpty()) return
        val nums = HashMap<String, Long>(); due.forEach { g -> g.give(nums) { nums[it] ?: p[it] } }
        val c = ProgressChange(p.id, nums, emptyMap(), mapOf("presente" to due.sumOf { it.coins }), clock.instant())
        if (retry { progress.save(c) }) p.nums.putAll(c.nums)
    }
    private fun flush() { try { saver.submit {}.get(5, TimeUnit.SECONDS) } catch (_: RejectedExecutionException) {} }

    private fun changesOf(p: Profile): ProgressChange? {
        if (p.dirtyNums.isEmpty() && p.dirtyTexts.isEmpty()) return null
        return ProgressChange(p.id, p.dirtyNums.associateWith { p[it] }, p.dirtyTexts.associateWith { p.texts.getValue(it) }, HashMap(p.ledger), clock.instant()).also { p.markSaved() }
    }
    internal fun persist(p: Profile) {
        val c = changesOf(p) ?: return
        try { saver.execute { store(c) } } catch (_: RejectedExecutionException) { store(c) }
    }
    /** Grava junto com o que ficou pendente. Se o banco falhar, guarda tudo para a próxima vez em vez de perder. */
    private fun store(c: ProgressChange) {
        val old = unsaved[c.playerId]
        val all = if (old == null) c else c.copy(nums = old.nums + c.nums, texts = old.texts + c.texts, ledger = (old.ledger.keys + c.ledger.keys).associateWith { (old.ledger[it] ?: 0) + (c.ledger[it] ?: 0) })
        if (retry { progress.save(all) }) unsaved.remove(c.playerId) else unsaved[c.playerId] = all
    }
    private fun retry(f: () -> Unit): Boolean { var wait = 100L; repeat(4) { try { f(); return true } catch (e: Exception) { if (it == 3) { onError(e); return false }; Thread.sleep(wait); wait *= 3 } }; return false }

    /** Ação do ateliê, da oficina etc. Se a pessoa está em um mundo, roda dentro dele; se não, direto no banco. */
    fun act(id: String, action: String, arg: String, arg2: String): Pair<Rules.Result, String> {
        val live = roomOf(id)?.onProfile(id) { p -> val r = Rules.act(p, action, arg, arg2); if (r.ok) persist(p); r to p.toJson() }?.let { try { it.get(3, TimeUnit.SECONDS) } catch (_: TimeoutException) { fail(503, "O mundo demorou para responder. Confira se a ação valeu antes de tentar de novo.") } }
        if (live != null) return live
        synchronized(profileLocks[(id.hashCode() and 63)]) { val p = load(id); val r = Rules.act(p, action, arg, arg2)
            // Só confirma depois de gravado: compra que não foi para o banco não pode aparecer como feita.
            val c = changesOf(p); if (c != null && !retry { progress.save(c) }) fail(503, NOT_SAVED)
            return r to p.toJson() }
    }
    fun profileJson(id: String): String = roomOf(id)?.onProfile(id) { it.toJson() }?.let { try { it.get(2, TimeUnit.SECONDS) } catch (_: TimeoutException) { null } } ?: load(id).toJson()

    internal fun left(id: String, r: Room) { where.remove(id, r) }
    internal fun forget(r: Room) { rooms.remove(r.code, r) }
    fun kick(id: String) { val r = where[id] ?: return; r.pipes[id]?.close(4001, "conta encerrada"); runIn(r) { r.dropNow(id) }; flush(); unsaved.remove(id) }
    private companion object { const val NOT_SAVED = "Não consegui salvar agora. Nada foi gasto. Tente de novo." }

    override fun close() { ties.shutdown(); timer.shutdown(); timer.awaitTermination(2, TimeUnit.SECONDS); workers.shutdown(); workers.awaitTermination(3, TimeUnit.SECONDS); rooms.values.forEach { it.saveAll() }; saver.shutdown(); saver.awaitTermination(20, TimeUnit.SECONDS) }
}
