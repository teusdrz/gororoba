package br.com.gororoba.server

import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.web.server.LocalServerPort
import org.springframework.jdbc.core.JdbcTemplate
import java.net.URI
import java.net.http.*
import java.time.Instant
import java.util.UUID
import java.util.concurrent.*
import kotlin.test.*

/** Sobe o servidor inteiro e conversa com ele como o app conversa. Usa H2; com TEST_DB_URL e TEST_DB_USER, um PostgreSQL de verdade e vazio. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = ["gororoba.hash-cost=1000", "spring.datasource.url=\${TEST_DB_URL:jdbc:h2:mem:gororoba;MODE=PostgreSQL;DB_CLOSE_DELAY=-1}", "spring.datasource.username=\${TEST_DB_USER:sa}", "spring.datasource.password=", "management.server.port="])
class ServerTest {
    @LocalServerPort var port = 0
    @Autowired lateinit var accounts: AccountRepository
    @Autowired lateinit var keys: RefreshKeyRepository
    @Autowired lateinit var progress: ProgressRepository
    @Autowired lateinit var friends: FriendRepository
    @Autowired lateinit var jdbc: JdbcTemplate
    private val http = HttpClient.newHttpClient()
    private fun call(method: String, path: String, body: String? = null, token: String? = null): HttpResponse<String> {
        val b = HttpRequest.newBuilder(URI("http://localhost:$port$path")).method(method, body?.let { HttpRequest.BodyPublishers.ofString(it) } ?: HttpRequest.BodyPublishers.noBody()).header("Content-Type", "application/json"); if (token != null) b.header("Authorization", "Bearer $token")
        return http.send(b.build(), HttpResponse.BodyHandlers.ofString())
    }
    private fun field(json: String, k: String) = Regex("\"$k\":\"([^\"]*)\"").find(json)!!.groupValues[1]
    private fun signup(n: String) = call("POST", "/api/auth/register", """{"username":"$n","email":"$n@ex.com","password":"Macarrao!2026","birthDate":"2000-01-01","acceptTerms":true,"acceptPrivacy":true,"termsVersion":"2026-12-24"}""").also { assertEquals(200, it.statusCode(), it.body()) }.body()

    @Test fun sem_token_nao_entra() { for (p in listOf("/api/profile", "/api/friends", "/api/me/export", "/api/rooms")) assertEquals(401, call("GET", p).statusCode(), p); assertEquals(401, call("GET", "/api/profile", token = "a.b.c").statusCode()) }
    @Test fun paginas_legais_sao_publicas() { for (p in listOf("termos", "privacidade", "excluir-conta")) assertEquals(200, call("GET", "/legal/$p.html").statusCode(), p) }
    @Test fun corpo_gigante_e_recusado() = assertEquals(413, call("POST", "/api/auth/login", "x".repeat(20_000)).statusCode())
    @Test fun corpo_torto_da_erro_amigavel() { val r = call("POST", "/api/auth/login", "{oi"); assertEquals(400, r.statusCode()); assertFalse(r.body().contains("Exception")) }

    @Test fun preflight_permite_o_frontend_publicado() {
        val request = HttpRequest.newBuilder(URI("http://localhost:$port/api/auth/register"))
            .header("Origin", "https://gororoba.vercel.app")
            .header("Access-Control-Request-Method", "POST")
            .header("Access-Control-Request-Headers", "content-type")
            .method("OPTIONS", HttpRequest.BodyPublishers.noBody()).build()
        val response = http.send(request, HttpResponse.BodyHandlers.ofString())
        assertEquals("https://gororoba.vercel.app", response.headers().firstValue("Access-Control-Allow-Origin").orElse(null), "${request.headers().map()} ${response.statusCode()} ${response.body()} ${response.headers().map()}")
    }

    /** Tudo pelo caminho real: pedido web, regras e banco. */
    @Test fun cartao_presenca_privacidade_e_denuncia_pelo_banco() {
        val sa = signup("socana"); val sb = signup("socbia"); val (ta, ia) = field(sa, "accessToken") to field(sa, "id"); val (tb, ib) = field(sb, "accessToken") to field(sb, "id")
        fun ok(m: String, p: String, b: String? = null, t: String = ta) = call(m, p, b, t).also { assertEquals(200, it.statusCode(), "$m $p ${it.body()}") }.body()
        val n = Regex("\"n\":(\\d+)").find(ok("POST", "/api/social/ping", """{"since":0}""", tb))!!.groupValues[1]
        assertTrue("\"base:0\":1" in ok("GET", "/api/profile", t = tb), "avisar que está online antes do primeiro jogo não estraga a conta")
        assertTrue("\"tie\":\"\"" in ok("GET", "/api/players/$ib")); assertTrue("Convite enviado" in ok("POST", "/api/players/$ib/friend"))
        ok("POST", "/api/social/ping", """{"since":$n}""", tb).let { assertTrue("\"kind\":\"pedido\"" in it && "\"waiting\":1" in it, it) }
        ok("POST", "/api/friends/$ia/accept", t = tb); ok("GET", "/api/friends").let { assertTrue("\"place\":\"menu\"" in it, it) }
        assertTrue("\"online\":false" in ok("POST", "/api/social/prefs", """{"key":"online","value":"nao"}""", tb)); assertTrue("\"voice\":\"amigos\"" in ok("POST", "/api/social/prefs", """{"key":"voz","value":"amigos"}""", tb)); assertTrue("\"online\":false" in ok("GET", "/api/social/prefs", t = tb))
        ok("GET", "/api/friends").let { assertTrue("\"place\":\"\"" in it, it) }; assertEquals(400, call("POST", "/api/social/prefs", """{"key":"coins","value":"999"}""", ta).statusCode())
        assertTrue("Denúncia enviada" in ok("POST", "/api/players/$ib/report", """{"reason":"voz"}""")); assertTrue("Já recebemos" in ok("POST", "/api/players/$ib/report", """{"reason":"voz"}"""))
        assertTrue("denunciasQueFez" in ok("GET", "/api/me/export") && "socbia" in ok("GET", "/api/me/export")); val esperando = System.currentTimeMillis(); while (jdbc.queryForObject("SELECT COUNT(*) FROM reports WHERE sent_at IS NOT NULL", Int::class.java) == 0) { check(System.currentTimeMillis() - esperando < 5000) { "o resumo não saiu" }; Thread.sleep(30) }
        ok("POST", "/api/friends/$ib/block"); assertTrue("socbia" in ok("GET", "/api/social/blocked")); assertEquals(409, call("POST", "/api/players/$ia/friend", null, tb).statusCode()); ok("DELETE", "/api/players/$ib/block"); assertEquals("[]", ok("GET", "/api/social/blocked"))
        for (p in listOf("/api/players/$ib", "/api/social/prefs", "/api/social/blocked")) assertEquals(401, call("GET", p).statusCode(), p)
    }

    /** Chamar, pedir para entrar e responder, com os dois conectados de verdade. */
    @Test fun convite_vai_e_volta_pelo_caminho_real() {
        val sa = signup("convana"); val sb = signup("convbia"); val (ta, ia) = field(sa, "accessToken") to field(sa, "id"); val (tb, ib) = field(sb, "accessToken") to field(sb, "id"); val abertos = mutableListOf<WebSocket>()
        fun ok(m: String, p: String, b: String? = null, t: String = ta) = call(m, p, b, t).also { assertEquals(200, it.statusCode(), "$m $p ${it.body()}") }.body()
        fun entra(resposta: String): BlockingQueue<String> {
            val chegou = LinkedBlockingQueue<String>(); val ws = http.newWebSocketBuilder().header("Origin", "http://localhost:5173").buildAsync(URI("ws://localhost:$port/ws/game?ticket=${field(resposta, "ticket")}"), object : WebSocket.Listener {
                private val texto = StringBuilder()
                override fun onText(w: WebSocket, d: CharSequence, last: Boolean): CompletionStage<*>? { texto.append(d); if (last) { chegou += texto.toString(); texto.clear() }; w.request(1); return null }
            }).get(5, TimeUnit.SECONDS); abertos += ws; checkNotNull(chegou.poll(5, TimeUnit.SECONDS)) { "o mundo não respondeu" }; ws.sendText("social:2", true).get(5, TimeUnit.SECONDS); return chegou
        }
        fun espera(q: BlockingQueue<String>, parte: String): String { val fim = System.nanoTime() + 8_000_000_000; while (System.nanoTime() < fim) { val m = q.poll(500, TimeUnit.MILLISECONDS) ?: continue; if (parte in m) return m }; fail("não chegou $parte") }
        fun numero(json: String) = Regex("\"n\":(\\d+),\"kind\":\"(?:chama|pede|abre)\"").find(json)!!.groupValues[1]
        fun ping(t: String) = ok("POST", "/api/social/ping", """{"since":0,"version":2}""", t)
        try {
            ping(ta); ping(tb); assertEquals(409, call("POST", "/api/players/$ib/call", """{"world":""}""", ta).statusCode(), "de começo só amigos chamam")
            assertTrue("\"call\":\"amigos\"" in ok("GET", "/api/social/prefs")); ok("POST", "/api/players/$ib/friend"); ok("POST", "/api/friends/$ia/accept", t = tb); ok("GET", "/api/players/$ib").let { assertTrue("\"call\":true" in it, it) }
            // Chama do menu: o mundo de quem chama abre na hora e o convite aparece no menu da outra pessoa.
            val meu = ok("POST", "/api/players/$ib/call", """{"world":""}"""); assertTrue("Convite enviado" in meu && "\"full\":false" in meu, meu); val a = entra(meu)
            val convite = ping(tb); assertTrue("\"kind\":\"chama\"" in convite && "convana" in convite, convite); assertEquals(409, call("POST", "/api/players/$ib/call", """{"world":""}""", ta).statusCode())
            val sim = ok("POST", "/api/invites/${numero(convite)}", """{"answer":"sim"}""", tb); entra(sim); assertEquals(field(meu, "code"), field(sim, "code"), "os dois no mesmo mundo"); assertTrue("\"place\":\"aqui\"" in ok("GET", "/api/players/$ib"))
            assertEquals(409, call("POST", "/api/players/$ib/call", """{"world":""}""", ta).statusCode(), "já estão juntos"); assertTrue("\"invite\":null" in ping(tb))
            // O mundo já sabe, pelo banco, que as duas são amigas: a linha de Bia na foto de Ana termina em 1 (protegida) e -1 (ainda sem bonde).
            val linha = Regex("\\[\"$ib\",\"convbia\"[^\\]]*,1,-1\\]"); val ate = System.nanoTime() + 8_000_000_000; while (true) { check(System.nanoTime() < ate) { "o mundo não protegeu a amiga" }; if (linha.containsMatchIn(a.poll(500, TimeUnit.MILLISECONDS) ?: continue)) break }
            // Bonde: Ana chama, Bia aceita, as duas recebem a lista; Bia sai e o bonde acaba.
            abertos.forEach { it.sendText("social:3", true).get(5, TimeUnit.SECONDS) }; espera(a, "{\"bonde\":null}"); assertEquals(401, call("POST", "/api/players/$ib/bonde").statusCode()); assertTrue("\"squad\":\"chama\"" in ok("GET", "/api/players/$ib")); ok("POST", "/api/players/$ib/bonde").let { assertTrue("Convite pro bonde" in it, it) }
            assertTrue("\"invite\":null" in ping(tb), "a versão anterior do site não recebe este convite"); val pro = ok("POST", "/api/social/ping", """{"since":0,"version":3}""", tb); ok("POST", "/api/invites/${Regex("\"n\":(\\d+),\"kind\":\"bonde\"").find(pro)!!.groupValues[1]}", """{"answer":"sim"}""", tb)
            espera(a, "\"bonde\":[").let { assertTrue("convbia" in it && "\"state\":\"aqui\"" in it, it) }; assertEquals(403, call("DELETE", "/api/players/$ia/bonde", null, tb).statusCode(), "só o líder tira"); ok("DELETE", "/api/bonde", t = tb); espera(a, "\"why\":\"acabou\"")
            // Bia vai para outro mundo e fecha a porta: Ana pede, e o pedido chega dentro da partida.
            val outro = ok("POST", "/api/rooms", """{"mode":"private","name":""}""", tb); abertos.last().sendClose(WebSocket.NORMAL_CLOSURE, "troca").get(5, TimeUnit.SECONDS); val b2 = entra(outro); ok("POST", "/api/social/prefs", """{"key":"entrar","value":"ninguem"}""", tb)
            ok("GET", "/api/players/$ib").let { assertTrue("\"ask\":true" in it, it) }; assertTrue("Pedido enviado" in ok("POST", "/api/players/$ib/ask")); val pedido = espera(b2, "\"kind\":\"pede\"")
            assertTrue("já pode entrar" in ok("POST", "/api/invites/${numero(pedido)}", """{"answer":"sim"}""", tb)); val porta = espera(a, "\"kind\":\"abre\""); assertEquals(field(outro, "code"), field(ok("POST", "/api/invites/${numero(porta)}", """{"answer":"sim"}"""), "code"))
            // Convite de outra pessoa, corpo torto e sem entrar na conta.
            assertEquals(404, call("POST", "/api/invites/1", """{"answer":"sim"}""", ta).statusCode()); assertEquals(400, call("POST", "/api/players/$ib/call", """{"world":"${"x".repeat(50)}"}""", ta).statusCode())
            for (p in listOf("/api/players/$ib/call", "/api/players/$ib/ask", "/api/invites/1")) assertEquals(401, call("POST", p, "{}").statusCode(), p)
        } finally { abertos.forEach { it.abort() } }
    }

    @Test fun salas_publicas_listam_nome_e_permitam_entrada() {
        val owner = field(signup("salaowner"), "accessToken")
        val opened = call("POST", "/api/rooms", """{"mode":"public","name":"Amigos do bairro"}""", owner)
        assertEquals(200, opened.statusCode(), opened.body())
        val code = field(opened.body(), "code")
        val stranger = field(signup("salavisitante"), "accessToken")
        val listed = call("GET", "/api/rooms", token = stranger)
        assertEquals(200, listed.statusCode(), listed.body())
        assertTrue(listed.body().contains("\"name\":\"Amigos do bairro\""))
        assertTrue(listed.body().contains("\"code\":\"$code\""))
        assertTrue(listed.body().contains("\"players\":1"))
        val joined = call("POST", "/api/rooms/$code/join", token = stranger)
        assertEquals(200, joined.statusCode(), joined.body())
        assertTrue(call("GET", "/api/rooms", token = owner).body().contains("\"players\":2"))
    }

    @Test fun salas_de_dinamica_pela_internet() {
        for ((m, p) in listOf("GET" to "/api/halls", "POST" to "/api/halls/pescaria")) assertEquals(401, call(m, p, if (m == "POST") """{"mode":"public"}""" else null).statusCode(), p)
        val a = field(signup("dinauma"), "accessToken"); val b = field(signup("dinaduas"), "accessToken"); val lista = call("GET", "/api/halls", token = a); assertEquals(200, lista.statusCode()); assertTrue("{\"type\":\"ladrao\",\"name\":\"Beco do Cofre\",\"players\":" in lista.body(), lista.body())
        val ta = call("POST", "/api/halls/ladrao", """{"mode":"public"}""", a); assertEquals(200, ta.statusCode(), ta.body()); val tb = call("POST", "/api/halls/ladrao", """{"mode":"public"}""", b); assertEquals(field(ta.body(), "code"), field(tb.body(), "code"))
        val so = call("POST", "/api/halls/tesouro", """{"mode":"private"}""", b); assertEquals(200, so.statusCode()); assertTrue(field(so.body(), "code") != field(ta.body(), "code")); assertEquals(404, call("POST", "/api/halls/nada", """{"mode":"public"}""", a).statusCode())
        assertTrue(field(ta.body(), "code") !in call("GET", "/api/rooms", token = a).body(), "sala de dinâmica não aparece nas salas do mundo aberto")
    }

    @Test fun dois_jogadores_autenticados_entram_na_mesma_partida_websocket() {
        val owner = field(signup("duoowner"), "accessToken")
        val guest = field(signup("duoguest"), "accessToken")
        val room = call("POST", "/api/rooms", """{"mode":"public","name":"Dupla de teste"}""", owner)
        assertEquals(200, room.statusCode(), room.body())
        val code = field(room.body(), "code")
        val joined = call("POST", "/api/rooms/$code/join", token = guest)
        assertEquals(200, joined.statusCode(), joined.body())

        fun connect(ticket: String): Pair<WebSocket, BlockingQueue<String>> {
            val messages = LinkedBlockingQueue<String>()
            val socket = http.newWebSocketBuilder().header("Origin", "http://localhost:5173")
                .buildAsync(URI("ws://localhost:$port/ws/game?ticket=$ticket"), object : WebSocket.Listener {
                    private val text = StringBuilder()
                    override fun onOpen(webSocket: WebSocket) { webSocket.request(1) }
                    override fun onText(webSocket: WebSocket, data: CharSequence, last: Boolean): CompletionStage<*>? {
                        text.append(data)
                        if (last) { messages.offer(text.toString()); text.clear() }
                        webSocket.request(1)
                        return null
                    }
                }).get(5, TimeUnit.SECONDS)
            return socket to messages
        }

        val (first, ownerMessages) = connect(field(room.body(), "ticket"))
        var second: WebSocket? = null
        try {
            val (secondSocket, guestMessages) = connect(field(joined.body(), "ticket"))
            second = secondSocket
            fun bothVisible(messages: BlockingQueue<String>) {
                val deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(8)
                var combined = ""
                while (System.nanoTime() < deadline) {
                    combined += messages.poll(250, TimeUnit.MILLISECONDS) ?: continue
                    if (combined.contains("duoowner") && combined.contains("duoguest")) return
                }
                fail("A mesma partida não mostrou os dois jogadores: $combined")
            }
            bothVisible(ownerMessages)
            bothVisible(guestMessages)
            first.sendText("mv:900:0", true).get(2, TimeUnit.SECONDS)
            secondSocket.sendText("mv:1000:0", true).get(2, TimeUnit.SECONDS)
        } finally {
            first.sendClose(WebSocket.NORMAL_CLOSURE, "fim do teste")
            second?.sendClose(WebSocket.NORMAL_CLOSURE, "fim do teste")
        }
    }

    @Test fun voz_passa_ao_vivo_pela_conexao_do_jogo() {
        val quemFala = signup("vozfala"); val falante = field(quemFala, "accessToken"); val ouvinte = field(signup("vozouve"), "accessToken")
        val sala = call("POST", "/api/rooms", """{"mode":"private"}""", falante); assertEquals(200, sala.statusCode(), sala.body())
        val entrada = call("POST", "/api/rooms/${field(sala.body(), "code")}/join", token = ouvinte); assertEquals(200, entrada.statusCode(), entrada.body())
        fun liga(bilhete: String): Pair<WebSocket, BlockingQueue<ByteArray>> {
            val vozes = LinkedBlockingQueue<ByteArray>()
            return http.newWebSocketBuilder().header("Origin", "http://localhost:5173").buildAsync(URI("ws://localhost:$port/ws/game?ticket=$bilhete"), object : WebSocket.Listener {
                override fun onOpen(webSocket: WebSocket) { webSocket.request(1) }
                override fun onText(webSocket: WebSocket, data: CharSequence, last: Boolean): CompletionStage<*>? { webSocket.request(1); return null }
                override fun onBinary(webSocket: WebSocket, data: java.nio.ByteBuffer, last: Boolean): CompletionStage<*>? { vozes += ByteArray(data.remaining()).also(data::get); webSocket.request(1); return null }
            }).get(5, TimeUnit.SECONDS) to vozes
        }
        val (a, ouvidoA) = liga(field(sala.body(), "ticket")); val (b, ouvidoB) = liga(field(entrada.body(), "ticket"))
        try {
            val pedaco = ByteArray(484) { (it % 111).toByte() }; repeat(5) { a.sendBinary(java.nio.ByteBuffer.wrap(pedaco), true).get(2, TimeUnit.SECONDS) }
            repeat(5) { val d = assertNotNull(ouvidoB.poll(4, TimeUnit.SECONDS), "a voz não chegou"); val n = d[0].toInt(); assertTrue(quemFala.contains(String(d, 1, n, Charsets.US_ASCII))); assertContentEquals(pedaco, d.copyOfRange(1 + n, d.size)) }
            assertNull(ouvidoA.poll(200, TimeUnit.MILLISECONDS), "quem fala não se ouve")
        } finally { a.sendClose(WebSocket.NORMAL_CLOSURE, "fim"); b.sendClose(WebSocket.NORMAL_CLOSURE, "fim") }
    }

    @Test fun cadastro_reverte_conta_se_a_sessao_nao_puder_ser_salva() {
        jdbc.update("DELETE FROM refresh_keys")
        jdbc.execute("ALTER TABLE refresh_keys ADD CONSTRAINT fail_refresh_key_insert CHECK (used = TRUE)")
        try {
            val response = call("POST", "/api/auth/register", """{"username":"rollback1","email":"rollback1@ex.com","password":"Macarrao!2026","birthDate":"2000-01-01","acceptTerms":true,"acceptPrivacy":true,"termsVersion":"2026-12-24"}""")
            assertEquals(500, response.statusCode())
            assertNull(accounts.byLogin("rollback1"), "falha ao criar a sessão não deve deixar conta órfã")
        } finally {
            jdbc.execute("ALTER TABLE refresh_keys DROP CONSTRAINT fail_refresh_key_insert")
        }
    }

    @Test fun cadastro_repetido_entra_e_erros_vem_por_campo() {
        fun register(n: String, email: String, pw: String) = call("POST", "/api/auth/register", "{\"username\":\"$n\",\"email\":\"$email\",\"password\":\"$pw\",\"acceptTerms\":true,\"acceptPrivacy\":true,\"termsVersion\":\"2026-12-24\"}")
        val first = register("repetida", "repetida@ex.com", "Pastel7"); assertEquals(200, first.statusCode(), first.body())
        val again = register("repetida", "repetida@ex.com", "Pastel7"); assertEquals(200, again.statusCode(), again.body()); assertEquals(field(first.body(), "id"), field(again.body(), "id"))
        val wrong = register("Repetida", "repetida@ex.com", "abc"); assertEquals(400, wrong.statusCode())
        for (k in listOf("username", "email", "password")) assertTrue(field(wrong.body().substringAfter("fields"), k).isNotEmpty(), wrong.body())
    }

    @Test fun do_cadastro_ate_a_partida() {
        val s = signup("spring1"); val t = field(s, "accessToken"); assertTrue(call("GET", "/api/profile", token = t).body().contains("\"level\":1")); assertTrue(call("POST", "/api/profile/actions", """{"action":"wear","arg":"corpo.gota"}""", t).body().contains("\"ok\":true"))
        val room = call("POST", "/api/rooms", """{"mode":"private"}""", t).body(); val got = LinkedBlockingQueue<String>()
        val ws = http.newWebSocketBuilder().header("Origin", "http://localhost:5173").buildAsync(URI("ws://localhost:$port/ws/game?ticket=${field(room, "ticket")}"), object : WebSocket.Listener { private val sb = StringBuilder(); override fun onText(w: WebSocket, d: CharSequence, last: Boolean): CompletionStage<*>? { sb.append(d); if (last) { got += sb.toString(); sb.clear() }; w.request(1); return null } }).get(5, TimeUnit.SECONDS)
        assertTrue(got.poll(5, TimeUnit.SECONDS)!!.contains("spring1")); ws.sendText("mv:900:0", true); ws.sendClose(1000, "tchau")
        val r1 = call("POST", "/api/auth/refresh", """{"refreshToken":"${field(s, "refreshToken")}"}"""); assertEquals(200, r1.statusCode()); assertEquals(401, call("POST", "/api/auth/refresh", """{"refreshToken":"${field(s, "refreshToken")}"}""").statusCode())
    }

    @Test fun compra_continua_salva_depois_de_recarregar() {
        val s = signup("comprador"); val t = field(s, "accessToken"); val id = accounts.byLogin("comprador")!!.id
        call("GET", "/api/profile", token = t)
        progress.save(ProgressChange(id, mapOf("level" to 40L, "coins" to 166_328L), emptyMap(), emptyMap(), Instant.now()))
        val bought = call("POST", "/api/profile/actions", """{"action":"buypreset","arg":"monarca"}""", t)
        assertTrue(bought.body().contains("\"ok\":true"), bought.body())
        val saved = progress.load(id)
        assertEquals(66_328L, saved.nums["coins"]); assertEquals(1L, saved.nums["preset:monarca"]); assertEquals("chapeu.coroa", saved.texts["look:chapeu"])
        val again = call("GET", "/api/profile", token = t).body()
        assertTrue(again.contains("\"coins\":66328") && again.contains("coroa"), again)
        accounts.delete(id) // não deixa um nível 40 no ranking dos outros testes
    }

    @Test fun postgres_cumpre_o_contrato_das_portas() {
        val now = Instant.parse("2026-12-24T12:00:00Z")
        fun acc(n: String, code: String) = Account(UUID.randomUUID().toString(), n, "${n.lowercase()}@d.com", "h", code, AgeBand.ADULT, null, now, "v", now)
        val x = acc("Zeca", "ZZZZZZ1")
        val other = acc("Outro", "OOOOOO2")
        assertNull(accounts.create(x)); assertNull(accounts.create(other))
        assertEquals("username", accounts.create(acc("ZECA", "ZZZZZZ2").copy(email = "outro@d.com")))
        assertEquals("email", accounts.create(acc("Zeca2", "ZZZZZZ3").copy(email = x.email)))
        assertEquals(x, accounts.byId(x.id)); assertEquals(x, accounts.byLogin("zEcA")); assertEquals(x, accounts.byFriendCode("ZZZZZZ1"))
        accounts.updatePassword(x.id, "h2"); assertEquals("h2", accounts.byId(x.id)!!.passwordHash)

        keys.save(RefreshKey("r1", x.id, "f1", now, false))
        assertEquals(RefreshKey("r1", x.id, "f1", now, false), keys.find("r1"))
        assertTrue(keys.use("r1")); assertFalse(keys.use("r1")); keys.revokeFamily("f1"); assertNull(keys.find("r1"))
        keys.save(RefreshKey("r2", x.id, "f2", now, false))

        progress.save(ProgressChange(x.id, mapOf("level" to 3L, "coins" to 10L), mapOf("weapon" to "vassoura"), mapOf("teste" to 10L), now))
        progress.save(ProgressChange(x.id, mapOf("coins" to 7L), emptyMap(), mapOf("teste" to -3L), now.plusSeconds(1)))
        assertEquals(ProgressData(mapOf("level" to 3L, "coins" to 7L), mapOf("weapon" to "vassoura")), progress.load(x.id))
        assertEquals(listOf(-3L, 10L), progress.ledger(x.id, 5).map { it.amount })
        assertEquals(x.id, progress.top(5).first().playerId)

        friends.put(x.id, other.id, Tie.SENT); friends.put(x.id, other.id, Tie.FRIEND)
        assertEquals(Tie.FRIEND, friends.get(x.id, other.id)); assertEquals(mapOf(other.id to Tie.FRIEND), friends.from(x.id))
        friends.remove(x.id, other.id); assertNull(friends.get(x.id, other.id))
        friends.put(other.id, x.id, Tie.BLOCKED)

        accounts.delete(x.id)
        assertNull(accounts.byId(x.id)); assertNull(keys.find("r2"))
        assertTrue(progress.load(x.id).nums.isEmpty()); assertTrue(progress.ledger(x.id, 5).isEmpty())
        assertTrue(friends.to(other.id).isEmpty())
    }
}
