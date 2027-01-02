package br.com.gororoba.server

import br.com.gororoba.server.account.*
import br.com.gororoba.server.play.*
import br.com.gororoba.server.security.*
import br.com.gororoba.server.social.*
import java.time.*
import java.util.concurrent.ConcurrentLinkedQueue
import kotlin.test.*

class FakeClock(var now: Instant = Instant.parse("2026-12-24T12:00:00Z")) : Clock() { override fun instant() = now; override fun getZone(): ZoneId = ZoneOffset.UTC; override fun withZone(z: ZoneId) = this }

class CoreTest {
    private val clock = FakeClock(); private val mails = ArrayList<Pair<String, String>>(); private val events = ConcurrentLinkedQueue<DomainEvent>()
    private lateinit var repo: InMemoryAccounts; private val ties = InMemoryFriends(); private val progress = InMemoryProgress { repo.byId(it)?.username }
    private val tokens = AccessTokens(ByteArray(32) { 7 }, Duration.ofMinutes(15), clock); private lateinit var acc: AccountService; private val opened = ArrayList<AutoCloseable>()
    @BeforeTest fun up() { repo = InMemoryAccounts { progress.wipe(it); ties.wipe(it) }
        acc = AccountService(repo, InMemoryKeys(), PasswordHasher(1000), tokens, object : Mailer { override fun resetCode(email: String, username: String, code: String) { mails += email to code }; override fun guardianNotice(email: String, username: String) { mails += email to "responsavel" } }, { events += it }, clock) }
    @AfterTest fun down() = opened.forEach { it.close() }
    private fun hub(grace: Long = 40_000) = RoomHub(progress, ties, repo, { events += it }, Clock.systemUTC(), 2, graceMs = grace).also { opened += it }
    private fun reg(n: String, birth: String = "2000-01-01", guard: String? = null, pw: String = "Macarrao!2026", terms: Boolean = true) = Registration(n, "$n@ex.com", pw, LocalDate.parse(birth), guard, terms, true, AccountService.TERMS_VERSION)
    private var ip = 0; private fun nextIp() = "10.0.0.${ip++}"
    private fun new(n: String) = acc.register(reg(n), nextIp()).account.id
    private fun status(f: () -> Unit) = assertFailsWith<Problem> { f() }.status
    private fun until(ms: Long = 4000, f: () -> Boolean) { val t = System.currentTimeMillis(); while (!f()) { check(System.currentTimeMillis() - t < ms) { "demorou demais" }; Thread.sleep(15) } }
    class Box : Pipe { val got = ConcurrentLinkedQueue<String>(); @Volatile var closed = 0; override fun send(text: String) { got += text }; override fun close(code: Int, reason: String) { closed = code }; val heard = ConcurrentLinkedQueue<ByteArray>(); override fun voice(data: ByteArray) { heard += data } }

    /** Banco que cai e volta quando o teste manda. */
    private inner class Unstable(@Volatile var down: Boolean = false) : ProgressRepository by progress { override fun save(change: ProgressChange) { check(!down) { "banco fora do ar" }; progress.save(change) } }
    private fun rich(id: String) = progress.save(ProgressChange(id, mapOf("level" to 40L, "coins" to 166_328L), emptyMap(), emptyMap(), Instant.now()))

    /** Entra de verdade: troca o bilhete e espera a foto do mundo. */
    private fun RoomHub.entra(id: String, t: TicketView): Box { val b = Box(); assertNotNull(connect(t.ticket, b)); until { b.got.any { "\"me\"" in it } }; assertEquals(t.code, roomOf(id)?.code); return b }
    @Test fun sala_de_dinamica_junta_quem_quer_jogar_a_mesma() {
        val h = hub(); val a = new("dinaa"); val b = new("dinab"); val c = new("dinac"); val d = new("dinad")
        assertEquals(listOf("pescaria", "ladrao", "tesouro"), h.halls().map { it.type }); assertTrue(h.halls().all { it.players == 0 })
        val ta = h.hall(a, "pescaria", false); val fa = h.entra(a, ta); assertTrue(fa.got.any { "\"sala\":\"pescaria\"" in it }, "a foto diz em que sala a pessoa está")
        val tb = h.hall(b, "pescaria", false); h.entra(b, tb); assertEquals(ta.code, tb.code, "os dois na mesma sala")
        assertTrue(h.hall(c, "ladrao", false).code != ta.code); assertEquals(listOf(2, 1, 0), h.halls().map { it.players })
        // mundo aberto e salas de dinâmica nunca se misturam
        val td = h.quick(d); assertTrue(td.code !in listOf(ta.code, h.roomOf(c)!!.code)); assertEquals(listOf(td.code), h.publicRooms().map { it.code }); assertTrue(h.entra(d, td).got.none { "\"sala\"" in it })
        // trocar de sala deixa a anterior, e pedir o mundo aberto sai da sala
        h.hall(b, "tesouro", false); assertEquals(listOf(1, 1, 1), h.halls().map { it.players }); assertEquals(td.code, h.quick(b).code); assertEquals(listOf(1, 1, 0), h.halls().map { it.players })
        assertEquals(404, status { h.hall(a, "corrida", false) }); assertEquals(404, status { h.hall(a, "", true) }); assertEquals(ta.code, h.roomOf(a)?.code, "pedido errado não tira ninguém do lugar")
    }
    @Test fun sala_de_dinamica_junta_quem_aperta_no_mesmo_instante() {
        repeat(12) { v ->
            val h = hub(); val gente = (0..7).map { new("junto${v}x$it") }; val larga = java.util.concurrent.CountDownLatch(1); val fila = java.util.concurrent.Executors.newFixedThreadPool(8)
            try { val codigos = gente.map { g -> fila.submit<String> { larga.await(); h.hall(g, "pescaria", false).code } }.also { larga.countDown() }.map { it.get(5, java.util.concurrent.TimeUnit.SECONDS) }; assertEquals(1, codigos.distinct().size, "volta $v: $codigos") } finally { fila.shutdownNow() }
        }
    }
    @Test fun sala_de_dinamica_privada_so_entra_com_codigo_ou_amigo() {
        val h = hub(); val a = new("priva"); val b = new("privb"); val c = new("privc"); val ta = h.hall(a, "ladrao", true); h.entra(a, ta)
        val tb = h.hall(b, "ladrao", false); assertTrue(tb.code != ta.code, "quem procura sala pública não cai na privada"); assertTrue(h.publicRooms().isEmpty())
        assertEquals(403, status { h.joinFriend(c, a) }); assertEquals(ta.code, h.join(c, ta.code).code); ties.put(a, b, Tie.FRIEND); ties.put(b, a, Tie.FRIEND)
        val t = h.joinFriend(b, a); assertEquals(ta.code, t.code); h.entra(b, t); assertEquals(3, h.halls().first { it.type == "ladrao" }.players)
    }
    @Test fun sala_de_dinamica_cheia_abre_outra_e_bloqueado_nao_cai_junto() {
        val h = hub(); val l = (0..12).map { new("cheia$it") }; val codes = l.map { h.hall(it, "tesouro", false).code }; assertEquals(2, codes.distinct().size); assertEquals(12, codes.count { it == codes[0] })
        val x = new("bloqx"); val y = new("bloqy"); ties.put(x, y, Tie.BLOCKED); val cx = h.hall(x, "pescaria", false).code; assertTrue(h.hall(y, "pescaria", false).code != cx)
    }

    @Test fun compra_que_nao_salvou_nao_e_confirmada() {
        val id = new("Semban"); val db = Unstable(); val hub = RoomHub(db, ties, repo, { events += it }, Clock.systemUTC(), 2, onError = {}).also { opened += it }
        hub.load(id); rich(id); db.down = true
        assertEquals(503, status { hub.act(id, "buypreset", "monarca", "") }); db.down = false
        assertEquals(166_328L, hub.load(id).coins)
        assertTrue(hub.act(id, "buypreset", "monarca", "").first.ok); assertEquals(66_328L, progress.load(id).nums["coins"])
    }
    @Test fun presente_entra_uma_vez_so_e_na_conta_certa() {
        val id = new("Sortuda"); val outra = new("Vizinha"); val db = Unstable(); val gifts = listOf(Gift("teste", Gift.key("sortuda"), 45_000))
        fun hub() = RoomHub(db, ties, repo, { events += it }, Clock.systemUTC(), 2, onError = {}, gifts = gifts).also { opened += it }
        val h = hub(); rich(id); rich(outra)
        db.down = true; assertEquals(166_328L, h.load(id).coins, "sem banco, o presente espera"); db.down = false
        assertEquals(211_328L, h.load(id).coins); assertEquals(211_328L, h.load(id).coins); assertEquals(211_328L, hub().load(id).coins, "servidor reiniciado não repete")
        assertEquals(211_328L, progress.load(id).nums["coins"]); assertEquals(listOf(45_000L), progress.ledger(id, 5).filter { it.reason == "presente" }.map { it.amount })
        assertEquals(166_328L, h.load(outra).coins)
        assertTrue(h.act(id, "buypreset", "princesagelo", "").first.ok); assertEquals(166_328L, h.load(id).coins)
    }
    @Test fun presente_com_nivel_sobe_a_conta_e_nunca_desce() {
        val novo = new("Novato"); val alto = new("Veterana"); val outra = new("Passante"); val falhas = ConcurrentLinkedQueue<Throwable>()
        val gifts = listOf(Gift("n", Gift.key("novato"), 1_000_000, 150), Gift("v", Gift.key("veterana"), 1_000_000, 150))
        fun hub() = RoomHub(progress, ties, repo, { events += it }, Clock.systemUTC(), 2, onError = { falhas += it }, gifts = gifts).also { opened += it }
        val h = hub(); rich(alto); progress.save(ProgressChange(alto, mapOf("level" to 180L, "wpn:tacao" to 3L), emptyMap(), emptyMap(), Instant.now()))
        h.load(novo).let { assertEquals(150, it.level); assertEquals(1_000_000L, it.coins) }
        h.load(alto).let { assertEquals(180, it.level); assertEquals(1_166_328L, it.coins); assertEquals(3L, it["wpn:tacao"]) }
        h.load(outra).let { assertEquals(1, it.level); assertEquals(0L, it.coins) }
        hub().load(novo).let { assertEquals(150, it.level); assertEquals(1_000_000L, it.coins, "servidor reiniciado não repete") }
        val box = Box(); h.connect(h.create(novo, false).ticket, box)!!; until { box.got.size > 20 }; assertTrue(falhas.isEmpty(), "o mundo roda com alguém no nível 150: ${falhas.firstOrNull()}")
    }
    @Test fun presente_com_itens_soma_pecas_e_so_melhora_o_que_a_conta_tem() {
        val id = new("Colecao"); val key = Gift.key("colecao"); val falhas = ConcurrentLinkedQueue<Throwable>(); val pecas = br.com.gororoba.core.Catalog.partIds
        val gifts = listOf(Gift("a", key, 1_000_000, 150), Gift("b", key, 10_000_000, 150, pecas.associate { "part:$it" to 500L }, mapOf("wpn:furia_estrelas" to 100L, "upg:vida" to 3469L, "wpn:tacao" to 2L)))
        fun hub() = RoomHub(progress, ties, repo, { events += it }, Clock.systemUTC(), 2, onError = { falhas += it }, gifts = gifts).also { opened += it }
        progress.save(ProgressChange(id, mapOf("level" to 12L, "coins" to 70L, "part:gema" to 8L, "wpn:tacao" to 9L, "wpn:furia_estrelas" to 4L, "stat:zumbis" to 33L), mapOf("weapon" to "furia_estrelas"), emptyMap(), Instant.now()))
        val h = hub()
        repeat(2) { h.load(id).let { p ->
            assertEquals(11_000_070L, p.coins, "os dois presentes juntos, uma vez só"); assertEquals(150, p.level); assertEquals("furia_estrelas", p.weapon().id); assertEquals(100, p.weaponLevel("furia_estrelas"))
            assertEquals(508L, p["part:gema"]); assertTrue(pecas.all { p["part:$it"] >= 500 }); assertEquals(9L, p["wpn:tacao"], "nunca diminui"); assertEquals(33L, p["stat:zumbis"]); assertTrue(p.maxHp() in 50_000.0..50_200.0, "vida ${p.maxHp()}")
        } }
        val box = Box(); h.connect(h.create(id, false).ticket, box)!!; until { box.got.size > 20 }; assertTrue(falhas.isEmpty(), "${falhas.firstOrNull()}")
    }
    @Test fun presente_so_de_vida_nao_mexe_no_resto() {
        val id = new("Fortona"); val key = Gift.key("fortona"); val falhas = ConcurrentLinkedQueue<Throwable>()
        val antes = Gift("a", key, 10_000_000, 150, atLeast = mapOf("wpn:furia_estrelas" to 100L, "upg:vida" to 3469L)); val vida = Gift("b", key, 0, 150, atLeast = mapOf("upg:vida" to 35_612L))
        fun hub(vararg g: Gift) = RoomHub(progress, ties, repo, { events += it }, Clock.systemUTC(), 2, onError = { falhas += it }, gifts = g.toList()).also { opened += it }
        progress.save(ProgressChange(id, mapOf("level" to 151L, "coins" to 70L, "part:gema" to 8L), mapOf("weapon" to "furia_estrelas"), emptyMap(), Instant.now()))
        assertEquals(10_000_070L, hub(antes).load(id).coins)
        val h = hub(antes, vida); repeat(2) { h.load(id).let { p ->
            assertEquals(500_018.0, p.maxHp()); assertEquals(151, p.level, "o nível não desce"); assertEquals(10_000_070L, p.coins, "sem moedas novas"); assertEquals(8L, p["part:gema"]); assertEquals(100, p.weaponLevel("furia_estrelas"))
        } }
        assertEquals(listOf(10_000_000L), progress.ledger(id, 5).filter { it.reason == "presente" }.map { it.amount })
        assertFalse(h.act(id, "upgrade", "vida", "").first.ok, "nessa altura cada compra custa mais que as moedas dela"); assertEquals(500_018.0, h.load(id).maxHp())
        val box = Box(); h.connect(h.create(id, false).ticket, box)!!; until { box.got.size > 20 }; assertTrue(falhas.isEmpty(), "${falhas.firstOrNull()}")
    }
    @Test fun ajuste_para_baixo_vale_uma_vez_e_so_mexe_no_que_foi_pedido() {
        val id = new("Voltou"); val outra = new("Intacta"); val key = Gift.key("voltou"); val falhas = ConcurrentLinkedQueue<Throwable>()
        val sobe = Gift("a", key, 10_000_000, 150, atLeast = mapOf("wpn:furia_estrelas" to 100L, "upg:vida" to 35_612L)); val desce = Gift("b", key, 0, atMost = mapOf("wpn:furia_estrelas" to 97L, "upg:vida" to 3469L))
        fun hub(vararg g: Gift) = RoomHub(progress, ties, repo, { events += it }, Clock.systemUTC(), 2, onError = { falhas += it }, gifts = g.toList()).also { opened += it }
        val tudo = mapOf("level" to 153L, "coins" to 70L, "part:gema" to 8L, "upg:forca" to 21L, "upg:vida" to 9_000L, "wpn:tacao" to 120L, "wpn:furia_estrelas" to 100L)
        for (q in listOf(id, outra)) progress.save(ProgressChange(q, tudo, mapOf("weapon" to "furia_estrelas"), emptyMap(), Instant.now()))
        assertTrue(hub(sobe).load(id).maxHp() > 500_000)
        val h = hub(sobe, desce); repeat(2) { h.load(id).let { p ->
            assertTrue(p.maxHp() in 50_000.0..50_100.0, "vida ${p.maxHp()}"); assertEquals(97, p.weaponLevel("furia_estrelas")); assertEquals("furia_estrelas", p.weapon().id)
            assertEquals(153, p.level); assertEquals(10_000_070L, p.coins); assertEquals(8L, p["part:gema"]); assertEquals(21L, p["upg:forca"]); assertEquals(120, p.weaponLevel("tacao"))
        } }
        h.load(outra).let { p -> for ((k, v) in tudo) assertEquals(v, p[k], "a conta dos outros não muda: $k") }
        assertTrue(h.act(id, "upgrade", "vida", "").first.ok, "depois do ajuste dá para comprar vida de novo"); val nova = h.load(id).maxHp(); assertTrue(nova > 50_100); assertEquals(nova, hub(sobe, desce).load(id).maxHp(), "o teto não volta a valer")
        assertTrue(falhas.isEmpty(), "${falhas.firstOrNull()}")
    }
    @Test fun compra_dentro_do_mundo_espera_o_banco_voltar() {
        val id = new("Nomundo"); val db = Unstable(); val hub = RoomHub(db, ties, repo, { events += it }, Clock.systemUTC(), 2, onError = {}).also { opened += it }
        hub.load(id); rich(id); val box = Box(); val c = hub.connect(hub.create(id, false).ticket, box)!!; until { box.got.isNotEmpty() }
        db.down = true; assertTrue(hub.act(id, "buypreset", "monarca", "").first.ok); Thread.sleep(1600); db.down = false
        c.receive("bye"); until { hub.roomOf(id) == null }
        assertEquals(1L, hub.load(id)["preset:monarca"]); assertEquals("chapeu.coroa", progress.load(id).texts["look:chapeu"])
    }

    @Test fun cadastro_login_e_nomes_repetidos() {
        val s = acc.register(reg("Ana_1"), nextIp()); assertEquals(s.account.id, acc.playerOf(s.accessToken))
        assertEquals(s.account.id, acc.login("ana_1", "Macarrao!2026", nextIp()).account.id); assertEquals(s.account.id, acc.login("ANA_1@ex.com", "Macarrao!2026", nextIp()).account.id)
        assertEquals(409, status { acc.register(reg("ANA_1", pw = "Lasanha!2026"), nextIp()) }); assertEquals(401, status { acc.login("Ana_1", "errada-errada", nextIp()) }); assertEquals(401, status { acc.login("ninguem", "errada-errada", nextIp()) })
        assertFalse(repo.byId(s.account.id)!!.passwordHash.contains("Macarrao"))
    }
    @Test fun cadastro_exige_termos_idade_e_senha_boa() {
        assertEquals(400, status { acc.register(reg("bob", terms = false), nextIp()) }); assertEquals(403, status { acc.register(reg("bob", "2016-01-01"), nextIp()) }); assertEquals(400, status { acc.register(reg("bob", "2012-01-01"), nextIp()) })
        assertEquals(AgeBand.TEEN, acc.register(reg("bob", "2012-01-01", "mae@ex.com"), nextIp()).account.ageBand); assertEquals("mae@ex.com" to "responsavel", mails.last())
        for (p in listOf("curta", "1234567890", "aaaaaaaaaaaa", "carlinhos99")) assertEquals(400, status { acc.register(reg("carlinhos", pw = p), nextIp()) }, p)
        for (n in listOf("ab", "nome com espaco", "<b>oi</b>", "c4r4lh0", "h1tl3r", "x".repeat(17), "nome'--")) assertEquals(400, status { acc.register(reg(n), nextIp()) }, n)
        assertFalse(NameFilter.offensive("computador")); assertFalse(NameFilter.offensive("Marcuria"))
    }
    private fun form(n: String, email: String, pw: String, terms: Boolean = true) = Registration(n, email, pw, acceptTerms = terms, acceptPrivacy = terms, termsVersion = AccountService.TERMS_VERSION)
    private fun problem(r: Registration) = assertFailsWith<Problem> { acc.register(r, nextIp()) }
    @Test fun cadastro_mostra_todos_os_problemas_de_uma_vez() {
        new("Zeca_1"); val p = problem(form("zeca_1", "ZECA_1@ex.com", "abc", terms = false))
        assertEquals(400, p.status); assertEquals(setOf("username", "email", "password", "terms"), p.fields.keys); assertEquals("A senha precisa ter pelo menos 6 caracteres, uma letra maiúscula e um número.", p.fields["password"])
        val both = problem(form("Zeca_1", "zeca_1@ex.com", "Outra99")); assertEquals(409, both.status); assertEquals(setOf("username", "email"), both.fields.keys)
        assertEquals(setOf("username"), problem(form("Zeca_1", "livre@ex.com", "Outra99")).fields.keys); assertNull(repo.byLogin("livre@ex.com"), "recusado não grava nada")
    }
    @Test fun senha_de_seis_caracteres_serve() {
        val s = acc.register(form("lia", "a@ex.com", "Banan7"), nextIp()); assertEquals(s.account.id, acc.login("a@ex.com", "Banan7", nextIp()).account.id)
        for (pw in listOf("Bana7", "banan7", "Bananx", "Abc123", "Teobaldo1")) assertEquals(setOf("password"), problem(form("teobaldo", "t@ex.com", pw)).fields.keys, pw)
    }
    @Test fun repetir_o_cadastro_depois_de_perder_a_resposta_entra_na_conta() {
        val first = acc.register(form("Rita", "rita@ex.com", "Pastel7"), nextIp()); val again = acc.register(form("rita", "RITA@ex.com", "Pastel7"), nextIp())
        assertEquals(first.account.id, again.account.id); assertEquals(first.account.id, acc.playerOf(again.accessToken)); assertEquals(1, events.count { it.type == "account_created" })
        assertEquals(409, problem(form("Rita", "rita@ex.com", "Errada7")).status); assertEquals(409, problem(form("Ritinha", "rita@ex.com", "Pastel7")).status)
    }
    @Test fun repetir_o_cadastro_nao_serve_para_chutar_senha() {
        new("vera"); val codes = (1..12).map { problem(form("vera", "vera@ex.com", "Chute$it")).status }; assertEquals(409, codes.first()); assertEquals(429, codes.last())
    }
    @Test fun dois_cadastros_iguais_ao_mesmo_tempo_viram_uma_conta() {
        val pool = java.util.concurrent.Executors.newFixedThreadPool(4)
        try { val ids = (1..4).map { pool.submit<String> { acc.register(form("Nina", "nina@ex.com", "Pastel7"), "8.8.8.$it").account.id } }.map { it.get() }; assertEquals(1, ids.toSet().size) } finally { pool.shutdown() }
    }
    @Test fun chave_de_renovacao_so_vale_uma_vez_e_roubo_derruba_tudo() {
        val a = acc.register(reg("dora"), nextIp()); val b = acc.refresh(a.refreshToken, nextIp()); assertNotEquals(a.refreshToken, b.refreshToken)
        assertEquals(401, status { acc.refresh(a.refreshToken, nextIp()) }); assertEquals(401, status { acc.refresh(b.refreshToken, nextIp()) }, "a família inteira cai")
        val c = acc.login("dora", "Macarrao!2026", nextIp()); clock.now = clock.now.plus(Duration.ofDays(31)); assertEquals(401, status { acc.refresh(c.refreshToken, nextIp()) })
    }
    @Test fun token_falso_ou_vencido_nao_entra() {
        val id = new("eva"); val t = tokens.issue(id); assertEquals(id, acc.playerOf(t)); val p = t.split(".")
        assertNull(acc.playerOf(p[0] + "." + p[1] + "." + p[2].reversed())); assertNull(acc.playerOf("")); assertNull(acc.playerOf("a.b.c")); assertNull(acc.playerOf("..")); assertNull(acc.playerOf("%%%.%%%.%%%"))
        val none = java.util.Base64.getUrlEncoder().withoutPadding().encodeToString("{\"alg\":\"none\",\"typ\":\"JWT\"}".toByteArray()); assertNull(acc.playerOf("$none.${p[1]}."))
        assertNull(AccessTokens(ByteArray(32) { 8 }, Duration.ofMinutes(15), clock).verify(t).orElse(null)); clock.now = clock.now.plusSeconds(901); assertNull(acc.playerOf(t))
    }
    @Test fun forca_bruta_e_barrada() {
        new("fabio"); val codes = (1..12).map { status { acc.login("fabio", "chute-numero-$it", "7.7.7.$it") } }; assertEquals(401, codes.first()); assertEquals(429, codes.last())
        clock.now = clock.now.plusSeconds(600); acc.login("fabio", "Macarrao!2026", "7.7.7.99")
    }
    @Test fun robo_de_cadastro_e_barrado() { val codes = (1..40).map { i -> try { acc.register(reg("robo$i"), "9.9.9.9"); 200 } catch (e: Problem) { e.status } }; assertEquals(30, codes.count { it == 200 }); assertEquals(429, codes.last()) }
    @Test fun recuperar_senha() {
        val s = acc.register(reg("gabi"), nextIp()); acc.forgot("gabi@ex.com", nextIp()); acc.forgot("naoexiste@ex.com", nextIp()); assertEquals(1, mails.size); val code = mails[0].second
        assertEquals(400, status { acc.reset("gabi@ex.com", "000000x", "Nova-senha-9", nextIp()) }); acc.reset("gabi@ex.com", code, "Nova-senha-9", nextIp())
        assertEquals(400, status { acc.reset("gabi@ex.com", code, "Outra-senha-9", nextIp()) }); acc.login("gabi", "Nova-senha-9", nextIp()); assertEquals(401, status { acc.refresh(s.refreshToken, nextIp()) })
        clock.now = clock.now.plusSeconds(900); acc.forgot("gabi@ex.com", nextIp()); val c2 = mails.last().second; repeat(5) { status { acc.reset("gabi@ex.com", "999999", "Nova-senha-9", nextIp()) } }; assertEquals(400, status { acc.reset("gabi@ex.com", c2, "Outra-senha-9", nextIp()) })
    }
    @Test fun apagar_conta_apaga_tudo() {
        val h = hub(); val id = new("hugo"); h.act(id, "wear", "corpo.gota", ""); assertTrue(progress.load(id).texts.isNotEmpty()); assertEquals(403, status { acc.delete(id, "errada") }); h.kick(id); acc.delete(id, "Macarrao!2026")
        assertNull(repo.byId(id)); assertTrue(progress.load(id).nums.isEmpty()); assertEquals(401, status { acc.login("hugo", "Macarrao!2026", nextIp()) })
    }
    @Test fun amizade_convite_aceite_bloqueio() {
        val h = hub(); val f = FriendService(repo, ties, progress, h, clock, SocialService(repo, ties, progress, h, InMemoryReports { null }, object : Mailer { override fun resetCode(email: String, username: String, code: String) {}; override fun guardianNotice(email: String, username: String) {} }, clock).also { opened += it }); val a = new("iris"); val b = new("joao"); f.add(a, repo.byId(b)!!.friendCode); assertEquals("sent", f.list(a).single().status); assertEquals("received", f.list(b).single().status)
        f.accept(b, a); assertEquals("friend", f.list(a).single().status); assertEquals(400, status { f.add(a, "iris") }); assertEquals(400, status { f.add(a, "joao@ex.com") }); f.block(b, a); assertTrue(f.list(a).isEmpty()); assertTrue(f.list(b).isEmpty()); assertEquals(404, status { f.add(a, "joao") })
        h.create(b, false); assertEquals(403, status { h.joinFriend(a, b) }); assertEquals(404, status { h.join(a, h.roomOf(b)!!.code) })
    }
    @Test fun mundo_tem_no_maximo_quatro_e_bilhete_vale_uma_vez() {
        val h = hub(); val ids = (1..5).map { new("kiko$it") }; val t = h.create(ids[0], false); val ts = ids.subList(1, 4).map { h.join(it, t.code) }; assertEquals(409, status { h.join(ids[4], t.code) }); assertEquals(404, status { h.join(ids[4], "XXXXX") })
        val box = Box(); assertNotNull(h.connect(t.ticket, box)); assertNull(h.connect(t.ticket, Box())); assertNull(h.connect("inventado", Box())); ts.forEach { assertNotNull(h.connect(it.ticket, Box())) }
        until { box.got.lastOrNull()?.let { s -> (1..4).all { "\"kiko$it\"" in s } } == true }
    }
    @Test fun salas_publicas_nomeadas_aparecem_ate_encher_e_privadas_nao() {
        val h = hub(); val ids = (1..5).map { new("sala$it") }
        val public = h.create(ids[0], true, "  Galera do bairro  ")
        h.create(ids[4], false)
        assertEquals(listOf(PublicRoomView(public.code, "Galera do bairro", "sala1", ids[0], 1, 4)), h.publicRooms())
        assertEquals(400, status { h.create(ids[0], true, "  ") })
        assertEquals(public.code, h.roomOf(ids[0])!!.code, "nome inválido não deve tirar o jogador da sala atual")
        h.join(ids[1], public.code); h.join(ids[2], public.code); assertEquals(3, h.publicRooms().single().players)
        h.join(ids[3], public.code); assertTrue(h.publicRooms().isEmpty(), "salas cheias não são listadas")
    }
    @Test fun progresso_do_mundo_vai_para_o_banco_e_volta() {
        val h = hub(grace = 200); val id = new("lia"); val t = h.create(id, false); val c = h.connect(t.ticket, Box())!!; until { h.roomOf(id)!!.onProfile(id) { true }.get() == true }
        h.roomOf(id)!!.onProfile(id) { it.earn(500, "teste") }.get(); assertTrue(h.act(id, "upgrade", "vida", "").first.ok); assertFalse(h.act(id, "craft", "varal", "").first.ok); c.lost(); until { h.roomOf(id) == null }
        val p = h.load(id); assertEquals(485, p.coins, "500 do teste, -20 da melhoria, +5 do bairro novo"); assertEquals(1, p["upg:vida"]); assertEquals(p.coins, progress.ledger(id, 10).sumOf { it.amount }, "o extrato tem que bater com o saldo")
    }
    @Test fun entrar_em_outro_aparelho_desliga_o_primeiro() { val h = hub(); val id = new("mia"); val t = h.create(id, false); val b1 = Box(); h.connect(t.ticket, b1); val b2 = Box(); h.connect(h.join(id, t.code).ticket, b2); until { b1.closed == 4001 }; until { b2.got.isNotEmpty() } }
    @Test fun voz_chega_so_nos_outros_do_mesmo_mundo_e_diz_quem_falou() {
        val h = hub(); val (ana, bia, caio, fora) = listOf("anavoz", "biavoz", "caiovoz", "foravoz").map { new(it) }; val t = h.create(ana, false)
        val (a, b, c, f) = List(4) { Box() }; val ana1 = h.connect(t.ticket, a)!!; h.connect(h.join(bia, t.code).ticket, b); h.connect(h.join(caio, t.code).ticket, c); h.connect(h.create(fora, false).ticket, f)
        val pedaco = ByteArray(484) { (it % 100).toByte() }; ana1.voice(pedaco)
        assertEquals(0, a.heard.size, "quem fala não se ouve"); assertEquals(0, f.heard.size, "não vaza para outro mundo")
        for (o in listOf(b, c)) { val d = o.heard.single(); val n = d[0].toInt(); assertEquals(ana, String(d, 1, n, Charsets.US_ASCII)); assertContentEquals(pedaco, d.copyOfRange(1 + n, d.size)) }
    }
    @Test fun voz_tem_limite_de_tamanho_e_de_quantidade() {
        val h = hub(); val a = new("tagarela"); val b = new("ouvinte"); val t = h.create(a, false); val ca = h.connect(t.ticket, Box())!!; val ob = Box(); h.connect(h.join(b, t.code).ticket, ob)
        ca.voice(ByteArray(3)); ca.voice(ByteArray(MAX_VOICE + 1)); assertEquals(0, ob.heard.size)
        repeat(400) { ca.voice(ByteArray(484)) }; assertTrue(ob.heard.size in 1..VOICE_PER_SECOND * 2, "passou ${ob.heard.size}")
        val antes = ob.heard.size; Thread.sleep(1200); ca.voice(ByteArray(484)); assertEquals(antes + 1, ob.heard.size, "um segundo depois volta a falar")
    }
    @Test fun aparelho_trocado_ou_quem_saiu_nao_fala_mais() {
        val h = hub(); val a = new("trocou"); val b = new("escuta"); val t = h.create(a, false); val velho = h.connect(t.ticket, Box())!!; val ob = Box(); h.connect(h.join(b, t.code).ticket, ob)
        val novo = h.connect(h.join(a, t.code).ticket, Box())!!; velho.voice(ByteArray(484)); assertEquals(0, ob.heard.size); novo.voice(ByteArray(484)); assertEquals(1, ob.heard.size)
        novo.receive("bye"); until { h.roomOf(a) == null }; novo.voice(ByteArray(484)); assertEquals(1, ob.heard.size)
    }
    @Test fun sair_pelo_menu_libera_a_vaga_na_hora() { val h = hub(); val id = new("otto"); val t = h.create(id, false); val c = h.connect(t.ticket, Box())!!; c.receive("bye"); until(1500) { h.roomOf(id) == null }; assertTrue(progress.load(id).nums.isNotEmpty()) }
    @Test fun gastar_ao_mesmo_tempo_nunca_deixa_saldo_negativo() {
        val h = hub(); val id = new("nina"); val t = h.create(id, false); h.connect(t.ticket, Box()); until { h.roomOf(id)!!.onProfile(id) { it.earn(100, "teste"); true }.get() == true }
        val ok = java.util.concurrent.atomic.AtomicInteger(); (1..20).map { Thread.ofVirtual().start { if (h.act(id, "upgrade", "vida", "").first.ok) ok.incrementAndGet() } }.forEach { it.join() }; val p = h.roomOf(id)!!.onProfile(id) { it.coins to it["upg:vida"] }.get()!!; assertTrue(p.first >= 0); assertEquals(ok.get().toLong(), p.second)
    }
}
