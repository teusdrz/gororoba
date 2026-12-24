package br.com.gororoba.server

import br.com.gororoba.server.datomic.*
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.web.server.LocalServerPort
import java.net.URI
import java.net.http.*
import java.time.Instant
import java.util.UUID
import java.util.concurrent.*
import kotlin.test.*

/** Sobe o servidor inteiro (Spring Boot + Datomic em memória) e conversa com ele como o app conversa. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = ["gororoba.hash-cost=1000", "gororoba.datomic-uri=datomic:mem://servidor", "management.server.port="])
class ServerTest {
    @LocalServerPort var port = 0
    @Autowired lateinit var datomic: Datomic
    private val http = HttpClient.newHttpClient()
    private fun call(method: String, path: String, body: String? = null, token: String? = null): HttpResponse<String> {
        val b = HttpRequest.newBuilder(URI("http://localhost:$port$path")).method(method, body?.let { HttpRequest.BodyPublishers.ofString(it) } ?: HttpRequest.BodyPublishers.noBody()).header("Content-Type", "application/json"); if (token != null) b.header("Authorization", "Bearer $token")
        return http.send(b.build(), HttpResponse.BodyHandlers.ofString())
    }
    private fun field(json: String, k: String) = Regex("\"$k\":\"([^\"]*)\"").find(json)!!.groupValues[1]
    private fun signup(n: String) = call("POST", "/api/auth/register", """{"username":"$n","email":"$n@ex.com","password":"Macarrao!2026","birthDate":"2000-01-01","acceptTerms":true,"acceptPrivacy":true,"termsVersion":"2026-12-24"}""").also { assertEquals(200, it.statusCode(), it.body()) }.body()

    @Test fun sem_token_nao_entra() { for (p in listOf("/api/profile", "/api/friends", "/api/me/export")) assertEquals(401, call("GET", p).statusCode(), p); assertEquals(401, call("GET", "/api/profile", token = "a.b.c").statusCode()) }
    @Test fun paginas_legais_sao_publicas() { for (p in listOf("termos", "privacidade", "excluir-conta")) assertEquals(200, call("GET", "/legal/$p.html").statusCode(), p) }
    @Test fun corpo_gigante_e_recusado() = assertEquals(413, call("POST", "/api/auth/login", "x".repeat(20_000)).statusCode())
    @Test fun corpo_torto_da_erro_amigavel() { val r = call("POST", "/api/auth/login", "{oi"); assertEquals(400, r.statusCode()); assertFalse(r.body().contains("Exception")) }

    @Test fun do_cadastro_ate_a_partida() {
        val s = signup("spring1"); val t = field(s, "accessToken"); assertTrue(call("GET", "/api/profile", token = t).body().contains("\"level\":1")); assertTrue(call("POST", "/api/profile/actions", """{"action":"wear","arg":"corpo.gota"}""", t).body().contains("\"ok\":true"))
        val room = call("POST", "/api/rooms", """{"mode":"private"}""", t).body(); val got = LinkedBlockingQueue<String>()
        val ws = http.newWebSocketBuilder().header("Origin", "http://localhost:5173").buildAsync(URI("ws://localhost:$port/ws/game?ticket=${field(room, "ticket")}"), object : WebSocket.Listener { private val sb = StringBuilder(); override fun onText(w: WebSocket, d: CharSequence, last: Boolean): CompletionStage<*>? { sb.append(d); if (last) { got += sb.toString(); sb.clear() }; w.request(1); return null } }).get(5, TimeUnit.SECONDS)
        assertTrue(got.poll(5, TimeUnit.SECONDS)!!.contains("spring1")); ws.sendText("mv:900:0", true); ws.sendClose(1000, "tchau")
        val r1 = call("POST", "/api/auth/refresh", """{"refreshToken":"${field(s, "refreshToken")}"}"""); assertEquals(200, r1.statusCode()); assertEquals(401, call("POST", "/api/auth/refresh", """{"refreshToken":"${field(s, "refreshToken")}"}""").statusCode())
    }

    @Test fun datomic_cumpre_o_contrato_das_portas() {
        val a = DatomicAccounts(datomic); val now = Instant.parse("2026-12-24T12:00:00Z"); fun acc(n: String, code: String) = Account(UUID.randomUUID().toString(), n, "${n.lowercase()}@d.com", "h", code, AgeBand.ADULT, null, now, "v", now)
        val x = acc("Zeca", "ZZZZZZ1"); assertNull(a.create(x)); assertEquals("username", a.create(acc("ZECA", "ZZZZZZ2").copy(email = "outro@d.com"))); assertEquals("email", a.create(acc("Zeca2", "ZZZZZZ3").copy(email = x.email))); assertEquals(x, a.byId(x.id)); assertEquals(x, a.byLogin("zEcA")); assertEquals(x, a.byFriendCode("ZZZZZZ1")); a.updatePassword(x.id, "h2"); assertEquals("h2", a.byId(x.id)!!.passwordHash)
        val k = DatomicKeys(datomic); k.save(RefreshKey("r1", x.id, "f1", now, false)); assertTrue(k.use("r1")); assertFalse(k.use("r1")); k.revokeFamily("f1"); assertNull(k.find("r1"))
        val p = DatomicProgress(datomic); p.save(ProgressChange(x.id, mapOf("level" to 3L, "coins" to 10L), mapOf("weapon" to "vassoura"), mapOf("teste" to 10L), now)); p.save(ProgressChange(x.id, mapOf("coins" to 7L), emptyMap(), mapOf("teste" to -3L), now.plusSeconds(1))); assertEquals(ProgressData(mapOf("level" to 3L, "coins" to 7L), mapOf("weapon" to "vassoura")), p.load(x.id)); assertEquals(listOf(-3L, 10L), p.ledger(x.id, 5).map { it.amount })
        val f = DatomicFriends(datomic); f.put(x.id, "outro", Tie.SENT); f.put(x.id, "outro", Tie.FRIEND); assertEquals(Tie.FRIEND, f.get(x.id, "outro")); assertEquals(mapOf("outro" to Tie.FRIEND), f.from(x.id)); f.remove(x.id, "outro"); assertNull(f.get(x.id, "outro"))
        a.delete(x.id); assertNull(a.byId(x.id)); assertTrue(p.load(x.id).nums.isEmpty()); assertTrue(p.ledger(x.id, 5).isEmpty())
    }
}
