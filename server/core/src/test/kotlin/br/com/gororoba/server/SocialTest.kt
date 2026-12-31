package br.com.gororoba.server

import br.com.gororoba.server.play.*
import br.com.gororoba.server.social.*
import java.time.*
import java.util.concurrent.ConcurrentLinkedQueue
import kotlin.test.*

/** Cartão do jogador, presença, privacidade, bloqueio e denúncia. */
class SocialTest {
    private val clock = FakeClock(); private lateinit var repo: InMemoryAccounts; private val ties = InMemoryFriends(); private val progress = InMemoryProgress { repo.byId(it)?.username }
    private val reports = InMemoryReports { repo.byId(it)?.username }; private val mails = ConcurrentLinkedQueue<Pair<String, String>>(); @Volatile private var mailUp = true
    private lateinit var hub: RoomHub; private lateinit var social: SocialService; private lateinit var friends: FriendService
    private val mailer = object : Mailer {
        override fun resetCode(email: String, username: String, code: String) {}; override fun guardianNotice(email: String, username: String) {}
        override fun guardianCode(email: String, username: String, code: String) { mails += email to code }; override fun reports(title: String, text: String): Boolean { if (mailUp) mails += title to text; return mailUp }
    }
    @BeforeTest fun up() { repo = InMemoryAccounts(); hub = RoomHub(progress, ties, repo, { }, Clock.systemUTC(), 2, graceMs = 200); social = SocialService(repo, ties, progress, hub, reports, mailer, clock); friends = FriendService(repo, ties, progress, hub, clock, social) }
    @AfterTest fun down() { social.close(); hub.close() }

    private fun new(n: String, band: AgeBand = AgeBand.ADULT, played: Boolean = true): String {
        repo.create(Account(n, n, "$n@ex.com", "x", "C$n", band, if (band == AgeBand.TEEN) "mae.$n@ex.com" else null, clock.instant(), "1", clock.instant())); if (played) hub.load(n); return n
    }
    private fun status(f: () -> Unit) = assertFailsWith<Problem> { f() }
    private fun until(ms: Long = 4000, f: () -> Boolean) { val t = System.currentTimeMillis(); while (!f()) { check(System.currentTimeMillis() - t < ms) { "demorou demais" }; Thread.sleep(15) } }
    private class Box : Pipe { val got = ConcurrentLinkedQueue<String>(); val heard = ConcurrentLinkedQueue<ByteArray>(); override fun send(text: String) { got += text }; override fun close(code: Int, reason: String) {}; override fun voice(data: ByteArray) { heard += data } }
    private fun befriend(a: String, b: String) { friends.addPlayer(a, b); friends.accept(b, a) }
    private fun later(s: Long) { clock.now = clock.now.plusSeconds(s) }

    @Test fun cartao_muda_conforme_a_relacao() {
        val a = new("ana"); val b = new("bia"); fun tie(x: String, y: String) = social.card(x, y).tie
        assertEquals("eu", tie(a, a)); assertEquals("", tie(a, b)); friends.addPlayer(a, b); assertEquals("enviado", tie(a, b)); assertEquals("recebido", tie(b, a))
        friends.accept(b, a); assertEquals("amigo", tie(a, b)); assertEquals("amigo", tie(b, a)); friends.remove(a, b); assertEquals("", tie(a, b)); assertEquals("", tie(b, a))
        assertEquals(404, status { social.card(a, "ninguem") }.status)
    }
    @Test fun cartao_mostra_numeros_do_jogo_e_nunca_dado_pessoal() {
        val a = new("ana"); val b = new("bia"); progress.save(ProgressChange(b, mapOf("level" to 57L, "wpn:furia_estrelas" to 97L, "stat:zumbis" to 8000L, "stat:monstros" to 671L, "coins" to 12345L), mapOf("weapon" to "furia_estrelas"), emptyMap(), Instant.now()))
        val c = social.card(a, b); assertEquals(57L, c.level); assertEquals("furia_estrelas", c.weapon); assertEquals(97, c.weaponLevel); assertEquals(8671L, c.kills)
        assertTrue("{\"id\":\"bia\",\"username\":\"bia\"" in Views.ranking(progress.top(5), a), "o ranking diz de quem é cada linha"); val j = Views.card(c); for (segredo in listOf("ex.com", "email", "12345", "coins", "Cbia", "ADULT")) assertFalse(segredo in j, segredo)
    }
    @Test fun desconhecido_nao_sabe_onde_a_pessoa_esta_a_nao_ser_no_mesmo_mundo() {
        val a = new("ana"); val b = new("bia"); social.ping(b, 0); assertEquals("", social.card(a, b).place)
        val t = hub.create(b, true, "sala da bia"); assertEquals("", social.card(a, b).place); assertEquals(0, social.card(a, b).players)
        hub.join(a, t.code); assertEquals("aqui", social.card(a, b).place)
    }
    @Test fun amigo_ve_menu_mundo_e_fora_e_quem_se_esconde_some() {
        val a = new("ana"); val b = new("bia"); befriend(a, b); fun place() = friends.list(a).single().place
        assertEquals("fora", place()); social.ping(b, 0); assertEquals("menu", place()); later(31); assertEquals("fora", place()); assertTrue(friends.list(a).single().seen > 0)
        val t = hub.create(b, false); friends.list(a).single().let { assertEquals("mundo", it.place); assertEquals(1, it.players); assertTrue(it.visit); assertEquals(t.code, it.room) }
        social.choose(b, "online", "nao"); friends.list(a).single().let { assertEquals("", it.place); assertFalse(it.visit); assertNull(it.room); assertFalse(it.online); assertEquals(0L, it.seen) }
        hub.join(a, t.code); assertEquals("aqui", friends.list(a).single().place, "no mesmo mundo não tem o que esconder")
    }
    @Test fun lugar_guardado_de_quem_saiu_nao_conta_como_estar_jogando() {
        val a = new("ana"); val b = new("bia"); befriend(a, b); val t = hub.create(b, false); val cb = hub.connect(t.ticket, Box())!!; val ca = hub.connect(hub.join(a, t.code).ticket, Box())!!
        social.ping(a, 0); social.ping(b, 0); assertEquals("aqui", social.card(a, b).place); ca.lost()
        friends.list(a).single().let { assertEquals("mundo", it.place, "quem recarregou a página está no menu e precisa poder voltar"); assertTrue(it.visit); assertEquals(t.code, it.room) }
        assertEquals("menu", social.card(b, a).place); hub.connect(hub.joinFriend(a, b).ticket, Box()); assertEquals("aqui", social.card(b, a).place); cb.lost(); assertEquals("menu", social.card(a, b).place)
    }
    @Test fun novidade_chega_uma_vez_e_o_contador_acompanha() {
        val a = new("ana"); val b = new("bia"); val zero = social.ping(b, 0); assertEquals(0, zero.waiting); assertTrue(zero.news.isEmpty())
        friends.addPlayer(a, b); val um = social.ping(b, zero.n); assertEquals(1, um.waiting); assertEquals(listOf("pedido" to "ana"), um.news.map { it.kind to it.name }); assertTrue(social.ping(b, um.n).news.isEmpty())
        val antes = social.ping(a, 0); friends.accept(b, a); assertEquals(listOf("amigo" to "bia"), social.ping(a, antes.n).news.map { it.kind to it.name }); assertEquals(0, social.ping(b, um.n).waiting)
        assertTrue(social.ping(b, 0).news.isEmpty(), "quem acabou de abrir não recebe aviso velho")
    }
    @Test fun novidade_entra_na_partida_so_para_quem_tem_a_versao_nova() {
        val a = new("ana"); val b = new("bia"); val t = hub.create(b, false); val box = Box(); val c = hub.connect(t.ticket, box)!!; until { box.got.isNotEmpty() }
        friends.addPlayer(a, b); Thread.sleep(150); assertTrue(box.got.none { "\"social\"" in it }, "a versão antiga acharia que é uma foto do mundo")
        c.receive("social:1"); friends.remove(a, b); friends.addPlayer(a, b); until { box.got.any { it.startsWith("{\"social\":{") && "\"pedido\"" in it && "\"ana\"" in it } }
    }
    @Test fun conta_nova_que_avisa_antes_de_abrir_o_jogo_comeca_com_tudo() {
        val a = new("ana", played = false); val b = new("bia"); social.ping(a, 0); val p = hub.load(a); val normal = hub.load(b)
        assertEquals(1, p.level); assertEquals(1L, p["base:0"]); assertEquals(normal.nums.keys - "soc:visto", p.nums.keys - "soc:visto"); assertEquals(normal.texts.keys, p.texts.keys)
        val c = new("caio", played = false); social.choose(c, "online", "nao"); assertEquals(1L, hub.load(c)["base:0"])
    }
    @Test fun escolhas_nao_mexem_no_progresso_nem_com_a_pessoa_jogando() {
        val a = new("ana"); progress.save(ProgressChange(a, mapOf("coins" to 777L, "level" to 33L, "wpn:tacao" to 9L), emptyMap(), emptyMap(), Instant.now())); val t = hub.create(a, false); hub.connect(t.ticket, Box()); until { hub.roomOf(a)!!.onProfile(a) { it.coins }.get() == 777L }
        val antes = progress.load(a); social.ping(a, 0); social.choose(a, "voz", "ninguem"); social.choose(a, "entrar", "ninguem"); social.choose(a, "online", "nao"); hub.roomOf(a)!!.onProfile(a) { it.earn(5, "teste") }.get(); hub.kick(a)
        val p = progress.load(a); assertEquals(antes.nums.filterKeys { it != "coins" && !it.startsWith("stat:") }, p.nums.filterKeys { !it.startsWith("soc:") && it != "coins" && !it.startsWith("stat:") && it in antes.nums }); assertTrue(p.nums.getValue("coins") >= 782L); assertEquals(antes.texts, p.texts)
        assertEquals(Prefs(Who.NOBODY, Who.NOBODY, Who.FRIENDS, false, false), social.prefsOf(a))
    }
    @Test fun voz_de_adulto_segue_aberta_e_de_adolescente_comeca_com_amigos() {
        val a = new("ana"); val b = new("bia"); val t = new("tina", AgeBand.TEEN)
        assertTrue(social.hears(a, b)); assertEquals(Who.FRIENDS, social.prefsOf(t).voice); assertFalse(social.hears(a, t)); assertFalse(social.hears(t, a)); befriend(a, t); assertTrue(social.hears(a, t)); assertTrue(social.hears(t, a))
        friends.block(t, a); assertFalse(social.hears(a, t)); assertFalse(social.hears(t, a))
    }
    @Test fun adolescente_so_abre_a_voz_com_o_codigo_do_responsavel() {
        val t = new("tina", AgeBand.TEEN); val m = social.choose(t, "voz", "todos"); assertTrue("m***@ex.com" in m, m); assertEquals(Who.FRIENDS, social.prefsOf(t).voice); val (para, codigo) = mails.single(); assertEquals("mae.tina@ex.com", para)
        assertEquals(400, status { social.confirmGuardian(t, "000000x") }.status); assertEquals(400, status { social.confirmGuardian(new("ana"), codigo) }.status); social.confirmGuardian(t, codigo); assertEquals(Prefs(Who.ALL, Who.FRIENDS, Who.FRIENDS, true, false), social.prefsOf(t)); assertEquals(400, status { social.confirmGuardian(t, codigo) }.status)
        progress.save(ProgressChange(new("theo", AgeBand.TEEN), mapOf("soc:voz" to 1L), emptyMap(), emptyMap(), Instant.now())); assertEquals(Who.FRIENDS, social.prefsOf("theo").voice, "sem o responsável, nem o banco abre")
        val u = new("ugo", AgeBand.TEEN); social.choose(u, "voz", "todos"); repeat(5) { status { social.confirmGuardian(u, "999999x") } }; assertEquals(400, status { social.confirmGuardian(u, mails.last().second) }.status, "cinco erros queimam o código")
        val s = new("sem", AgeBand.TEEN).also { }; repo.delete(s); repo.create(Account(s, s, "s@ex.com", "x", "Cs", AgeBand.TEEN, null, clock.instant(), "1", clock.instant())); assertEquals(409, status { social.choose(s, "voz", "todos") }.status)
    }
    @Test fun voz_no_mundo_respeita_a_escolha_na_hora() {
        val (a, b, c) = listOf("ana", "bia", "caio").map { new(it) }; val t = hub.create(a, false); val (ba, bb, bc) = List(3) { Box() }; val ca = hub.connect(t.ticket, ba)!!; val cb = hub.connect(hub.join(b, t.code).ticket, bb)!!; hub.connect(hub.join(c, t.code).ticket, bc); val som = ByteArray(100) { 1 }
        ca.voice(som); assertEquals(1, bb.heard.size); assertEquals(1, bc.heard.size); social.choose(b, "voz", "amigos"); ca.voice(som); assertEquals(1, bb.heard.size, "bia só ouve amigos"); assertEquals(2, bc.heard.size); cb.voice(som); assertEquals(0, ba.heard.size, "e só amigos ouvem bia")
        befriend(a, b); ca.voice(som); assertEquals(2, bb.heard.size); cb.voice(som); assertEquals(1, ba.heard.size); friends.block(a, b); ca.voice(som); cb.voice(som); assertEquals(2, bb.heard.size, "bloqueou, calou na hora"); assertEquals(1, ba.heard.size); assertEquals(4, bc.heard.size)
        social.choose(c, "voz", "ninguem"); ca.voice(som); assertEquals(4, bc.heard.size)
    }
    @Test fun visita_direta_pode_ser_fechada_mas_o_codigo_continua_valendo() {
        val a = new("ana"); val b = new("bia"); befriend(a, b); val t = hub.create(b, false); social.choose(b, "entrar", "ninguem"); assertEquals(403, status { hub.joinFriend(a, b) }.status); assertNull(friends.list(a).single().room)
        assertEquals(400, status { social.choose(b, "entrar", "todos") }.status); assertEquals(t.code, hub.join(a, t.code).code); assertEquals(t.code, hub.joinFriend(a, b).code, "já estando junto não é visita"); social.choose(b, "entrar", "amigos"); assertEquals(t.code, hub.joinFriend(a, b).code)
    }
    @Test fun os_dois_pedem_ao_mesmo_tempo_e_viram_amigos() { val a = new("ana"); val b = new("bia"); friends.addPlayer(a, b); assertEquals("Amizade feita!", friends.addPlayer(b, a)); assertEquals("amigo", social.card(a, b).tie); assertEquals("Vocês já são amigos", friends.addPlayer(a, b)) }
    @Test fun bloqueio_nao_se_entrega_e_pode_ser_desfeito() {
        val a = new("ana"); val b = new("bia"); befriend(a, b); friends.block(b, a); val c = social.card(a, b); assertEquals("", c.tie); assertEquals("", c.place); val r = status { friends.addPlayer(a, b) }; assertEquals(409, r.status); assertFalse("bloque" in r.message.lowercase())
        assertEquals("bloqueado", social.card(b, a).tie); assertEquals(listOf("ana"), social.blocked(b).map { it.username }); assertTrue(social.blocked(a).isEmpty()); assertEquals(409, status { friends.addPlayer(b, a) }.status, "pedir amizade não pode desfazer o bloqueio sem querer")
        social.unblock(a, b); assertEquals(1, social.blocked(b).size, "só quem bloqueou desbloqueia"); social.unblock(b, a); assertTrue(social.blocked(b).isEmpty()); assertEquals("Convite enviado para bia", friends.addPlayer(a, b)); assertEquals(400, status { friends.block(a, a) }.status); assertEquals(400, status { friends.addPlayer(a, a) }.status)
    }
    @Test fun denuncia_vira_um_resumo_por_dia_e_o_grave_sai_na_hora() {
        val (a, b, c) = listOf("ana", "bia", "caio").map { new(it) }; val t = hub.create(a, false); hub.join(b, t.code)
        assertEquals(400, status { social.report(a, b, "inventado") }.status); assertEquals(400, status { social.report(a, a, "voz") }.status); assertEquals(404, status { social.report(a, "x", "voz") }.status)
        social.report(a, b, "voz"); until { mails.size == 1 }; assertTrue(mails.last().second.let { "bia (1 denúncia)" in it && "Ofendeu na voz. De ana" in it && "mundo ${t.code}" in it }, mails.last().second)
        assertTrue("Já recebemos" in social.report(a, b, "voz")); social.report(c, b, "nome"); Thread.sleep(80); assertEquals(1, mails.size, "o resto espera o dia seguinte"); assertFalse(social.digest())
        later(86_401); assertTrue(social.digest()); assertTrue("Nome ofensivo. De caio" in mails.last().second); assertFalse(social.digest(), "não repete")
        social.report(c, a, "perigo"); until { mails.size == 3 }; assertEquals("Gororoba: denúncia grave", mails.last().first)
        later(86_401); mailUp = false; social.report(b, c, "trapaca"); Thread.sleep(80); assertEquals(1, reports.unsent(9).size, "e-mail fora do ar não perde a denúncia"); mailUp = true; assertTrue(social.digest())
        assertEquals(listOf("bia", "bia", "ana", "caio"), listOf(a, c, b).flatMap { reports.by(it) }.sortedBy { it.id }.map { it.toName }); later(366 * 86_400L); social.digest(); assertTrue(reports.by(a).isEmpty(), "um ano depois some")
    }
    @Test fun quem_abusa_e_segurado() {
        val a = new("ana"); val b = new("bia"); assertEquals(429, status { repeat(200) { social.card(a, b) } }.status); assertEquals(429, status { repeat(200) { social.ping(a, 0) } }.status); repeat(8) { new("alvo$it") }; assertEquals(429, status { repeat(8) { social.report(a, "alvo$it", "voz") } }.status)
    }
}
