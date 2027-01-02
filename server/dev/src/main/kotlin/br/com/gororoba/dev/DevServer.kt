package br.com.gororoba.dev

import br.com.gororoba.server.*
import br.com.gororoba.server.account.*
import br.com.gororoba.server.play.*
import br.com.gororoba.server.security.*
import br.com.gororoba.server.social.*
import java.io.BufferedInputStream
import java.io.InputStream
import java.io.OutputStream
import java.net.ServerSocket
import java.net.Socket
import java.security.MessageDigest
import java.security.SecureRandom
import java.time.*
import java.util.Base64
import java.util.concurrent.Executors
import java.util.concurrent.LinkedBlockingQueue

/**
 * Servidor leve SÓ PARA DESENVOLVIMENTO: mesmas regras, mesma API e mesmo WebSocket do
 * servidor Spring Boot, mas sem banco ou Docker. Os dados somem ao fechar.
 * Nunca coloque este na internet: use server/app.
 */
class DevServer(private val port: Int, mailLog: (String) -> Unit = ::println, hashCost: Int = 20_000) : AutoCloseable {
    private val clock = Clock.systemUTC()
    val progress: InMemoryProgress = InMemoryProgress { id -> accountsRepo.byId(id)?.username }
    val friendsRepo = InMemoryFriends()
    val accountsRepo: InMemoryAccounts = InMemoryAccounts { id -> progress.wipe(id); friendsRepo.wipe(id); reports.wipe(id) }
    val reports: InMemoryReports = InMemoryReports { id -> accountsRepo.byId(id)?.username }
    val events = java.util.concurrent.CopyOnWriteArrayList<DomainEvent>()
    private val mailer = object : Mailer { override fun resetCode(email: String, username: String, code: String) = mailLog("[e-mail] $email código $code"); override fun guardianNotice(email: String, username: String) = mailLog("[e-mail] aviso ao responsável $email sobre $username"); override fun guardianCode(email: String, username: String, code: String) = mailLog("[e-mail] $email código do responsável $code"); override fun reports(title: String, text: String): Boolean { mailLog("[e-mail] $title\n$text"); return true } }
    val accounts = AccountService(accountsRepo, InMemoryKeys(), PasswordHasher(hashCost), AccessTokens(ByteArray(32).also { SecureRandom().nextBytes(it) }, Duration.ofMinutes(15), clock), mailer, { events.add(it) }, clock)
    val hub = RoomHub(progress, friendsRepo, accountsRepo, { events.add(it) }, clock)
    val social = SocialService(accountsRepo, friendsRepo, progress, hub, reports, mailer, clock)
    val friends = FriendService(accountsRepo, friendsRepo, progress, hub, clock, social)
    val bondes = BondeService(accountsRepo, progress, hub, social, clock)
    val invites = InviteService(accountsRepo, friendsRepo, progress, hub, social, bondes, clock)
    private val server = ServerSocket(port); private val pool = Executors.newVirtualThreadPerTaskExecutor()

    fun start() = apply { pool.execute { while (!server.isClosed) try { val s = server.accept(); pool.execute { s.use { try { serve(it) } catch (_: java.io.IOException) {} } } } catch (_: java.net.SocketException) {} } }
    override fun close() { server.close(); invites.close(); bondes.close(); social.close(); hub.close(); pool.shutdownNow() }

    private class Req(val method: String, val path: String, val query: String, val headers: Map<String, String>, val body: String) {
        fun s(k: String): String = Regex("\"$k\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"").find(body)?.groupValues?.get(1)?.replace(Regex("\\\\u([0-9a-fA-F]{4})")) { it.groupValues[1].toInt(16).toChar().toString() }?.replace("\\\"", "\"")?.replace("\\\\", "\\") ?: ""
        fun n(k: String) = Regex("\"$k\"\\s*:\\s*(-?\\d+)").find(body)?.groupValues?.get(1)?.toLong() ?: 0
        fun b(k: String) = Regex("\"$k\"\\s*:\\s*true").containsMatchIn(body)
    }
    private fun line(i: InputStream): String? { val s = StringBuilder(); while (true) { val c = i.read(); if (c < 0) return if (s.isEmpty()) null else s.toString(); if (c == '\n'.code) return s.toString().trimEnd('\r'); s.append(c.toChar()); if (s.length > 8192) throw java.io.IOException("linha longa") } }

    private fun serve(sock: Socket) {
        sock.tcpNoDelay = true; val i = BufferedInputStream(sock.getInputStream()); val o = sock.getOutputStream()
        while (true) {
            val first = line(i)?.split(' ') ?: return; if (first.size < 2) return
            val h = HashMap<String, String>(); while (true) { val l = line(i) ?: return; if (l.isEmpty()) break; h[l.substringBefore(':').lowercase()] = l.substringAfter(':').trim() }
            val len = (h["content-length"] ?: "0").toInt().coerceIn(0, 65536); val r = Req(first[0], first[1].substringBefore('?'), first[1].substringAfter('?', ""), h, String(i.readNBytes(len)))
            if (h["upgrade"]?.lowercase() == "websocket") return socket(r, sock, i, o)
            val (code, body) = if (r.method == "OPTIONS") 204 to "" else try { 200 to route(r, sock.inetAddress.hostAddress) } catch (e: Problem) { e.status to Views.problem(e) } catch (e: Exception) { e.printStackTrace(); 500 to Views.message("Algo deu errado.") }
            val b = body.toByteArray()
            o.write(("HTTP/1.1 $code X\r\nContent-Type: application/json; charset=utf-8\r\nContent-Length: ${b.size}\r\nAccess-Control-Allow-Origin: *\r\nAccess-Control-Allow-Headers: Authorization, Content-Type\r\nAccess-Control-Allow-Methods: GET, POST, DELETE\r\n\r\n").toByteArray()); o.write(b); o.flush()
        }
    }

    private fun route(r: Req, ip: String): String {
        val p = r.path.removePrefix("/api/").split('/')
        if (p[0] == "auth") return when (p[1]) {
            "register" -> { val bd = r.s("birthDate"); Views.session(accounts.register(Registration(r.s("username"), r.s("email"), r.s("password"), if (bd.isNotBlank()) try { LocalDate.parse(bd) } catch (_: Exception) { null } else null, r.s("guardianEmail").ifEmpty { null }, r.b("acceptTerms"), r.b("acceptPrivacy"), r.s("termsVersion")), ip)) }
            "login" -> Views.session(accounts.login(r.s("login"), r.s("password"), ip))
            "refresh" -> Views.session(accounts.refresh(r.s("refreshToken"), ip))
            "logout" -> { accounts.logout(r.s("refreshToken")); "" }
            "forgot" -> { accounts.forgot(r.s("email"), ip); "" }
            "reset" -> { accounts.reset(r.s("email"), r.s("code"), r.s("password"), ip); "" }
            else -> fail(404, "Não existe.")
        }
        val me = accounts.playerOf(r.headers["authorization"]?.removePrefix("Bearer ") ?: "") ?: fail(401, "Entre de novo.")
        return when {
            r.path == "/api/me" && r.method == "DELETE" -> { accounts.account(me); hub.kick(me); accounts.delete(me, r.s("password")); "" }
            r.path == "/api/me/export" -> Views.export(me, accounts, progress, friends.list(me), hub, reports)
            r.path == "/api/profile" -> hub.profileJson(me)
            r.path == "/api/profile/actions" -> hub.act(me, r.s("action"), r.s("arg"), r.s("arg2")).let { Views.acted(it.first.ok, it.first.message, it.second) }
            r.path == "/api/ranking" -> Views.ranking(progress.top(50), me)
            p[0] == "friends" && p.size == 1 -> if (r.method == "GET") Views.friends(friends.list(me)) else Views.message(friends.add(me, r.s("who")))
            p[0] == "friends" && r.method == "DELETE" -> { friends.remove(me, p[1]); "" }
            p[0] == "friends" -> when (p[2]) { "accept" -> { friends.accept(me, p[1]); "" }; "block" -> { friends.block(me, p[1]); "" }; "join" -> Views.ticket(hub.joinFriend(me, p[1])); else -> fail(404, "Não existe.") }
            r.path == "/api/social/ping" -> Views.ping(social.ping(me, r.n("since"), r.n("version").toInt().coerceAtLeast(1)), invites.pending(me, r.n("version").toInt().coerceAtLeast(1)))
            r.path == "/api/social/prefs" -> { val m = if (r.method == "POST") social.choose(me, r.s("key"), r.s("value")) else ""; Views.prefs(social.prefsOf(me), m) }
            r.path == "/api/social/guardian" -> { social.confirmGuardian(me, r.s("code")); Views.prefs(social.prefsOf(me)) }
            r.path == "/api/social/blocked" -> Views.people(social.blocked(me))
            p[0] == "players" && p.size == 2 -> Views.card(social.card(me, p[1]), invites.state(me, p[1]))
            r.path == "/api/bonde" && r.method == "DELETE" -> { bondes.leave(me); "" }
            p[0] == "invites" -> Views.called(invites.answer(me, p[1].toLongOrNull() ?: 0, r.s("answer") == "sim"))
            p[0] == "players" -> when (p[2]) { "friend" -> Views.message(friends.addPlayer(me, p[1])); "call" -> Views.called(invites.call(me, p[1], r.s("world") == "novo")); "ask" -> Views.called(invites.ask(me, p[1])); "bonde" -> if (r.method == "DELETE") { bondes.remove(me, p[1]); "" } else Views.called(invites.squad(me, p[1])); "block" -> { social.unblock(me, p[1]); "" }; "report" -> Views.message(social.report(me, p[1], r.s("reason"))); else -> fail(404, "Não existe.") }
            r.path == "/api/rooms" -> Views.ticket(hub.create(me, r.s("mode") == "public"))
            r.path == "/api/rooms/quick" -> Views.ticket(hub.quick(me))
            r.path == "/api/halls" -> Views.halls(hub.halls())
            p[0] == "halls" -> Views.ticket(hub.hall(me, p[1], r.s("mode") == "private"))
            p[0] == "rooms" -> Views.ticket(hub.join(me, p[1]))
            else -> fail(404, "Não existe.")
        }
    }

    private fun socket(r: Req, sock: Socket, i: InputStream, o: OutputStream) {
        val accept = Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-1").digest((r.headers["sec-websocket-key"] + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").toByteArray()))
        o.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: $accept\r\n\r\n".toByteArray()); o.flush()
        val out = LinkedBlockingQueue<ByteArray>(64)
        fun frame(op: Int, b: ByteArray): ByteArray { val hd = when { b.size < 126 -> byteArrayOf((0x80 or op).toByte(), b.size.toByte()); b.size < 65536 -> byteArrayOf((0x80 or op).toByte(), 126, (b.size shr 8).toByte(), b.size.toByte()); else -> byteArrayOf((0x80 or op).toByte(), 127, 0, 0, 0, 0, (b.size shr 24).toByte(), (b.size shr 16).toByte(), (b.size shr 8).toByte(), b.size.toByte()) }; return hd + b }
        val pipe = object : Pipe { override fun send(text: String) { if (!out.offer(frame(1, text.toByteArray()))) sock.close() }; override fun voice(data: ByteArray) { if (out.size < 32) out.offer(frame(2, data)) }; override fun close(code: Int, reason: String) { out.clear(); out.offer(frame(8, byteArrayOf((code shr 8).toByte(), code.toByte()) + reason.toByteArray())) } }
        val writer = pool.submit { try { while (true) { val b = out.take(); o.write(b); o.flush(); if (b[0].toInt() and 15 == 8) { sock.close(); break } } } catch (_: Exception) {} }
        val conn = hub.connect(java.net.URLDecoder.decode(r.query.substringAfter("ticket=", "").substringBefore('&'), "UTF-8"), pipe)
        if (conn == null) { pipe.close(4003, "bilhete"); Thread.sleep(200); return }
        try { while (true) {
            val b0 = i.read(); if (b0 < 0) break; val b1 = i.read(); var n = b1 and 127; if (n == 126) n = (i.read() shl 8) or i.read() else if (n == 127) break
            if (n > 4096) break; val mask = i.readNBytes(4); val d = i.readNBytes(n); for (k in d.indices) d[k] = (d[k].toInt() xor mask[k and 3].toInt()).toByte()
            when (b0 and 15) { 1 -> conn.receive(String(d)); 2 -> conn.voice(d); 8 -> break; 9 -> out.offer(frame(10, d)) }
        } } catch (_: java.io.IOException) {} finally { conn.lost(); writer.cancel(true) }
    }
}

fun main(args: Array<String>) {
    val port = args.firstOrNull()?.toInt() ?: 8080; val s = DevServer(port).start(); Runtime.getRuntime().addShutdownHook(Thread { s.close() })
    println("Servidor de desenvolvimento do Gororoba em http://localhost:$port (dados só na memória)"); Thread.currentThread().join()
}
