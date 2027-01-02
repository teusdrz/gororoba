package br.com.gororoba.server

import br.com.gororoba.core.MAX_PLAYERS
import br.com.gororoba.server.play.*
import br.com.gororoba.server.social.*
import java.time.*
import java.util.concurrent.*
import kotlin.math.hypot
import kotlin.test.*

/** Chamar, aceitar, recusar, pedir para entrar e tudo que pode dar errado no meio. */
class InviteTest {
    private val clock = FakeClock(); private val repo = InMemoryAccounts(); private val ties = InMemoryFriends(); private val progress = InMemoryProgress { repo.byId(it)?.username }
    private val mailer = object : Mailer { override fun resetCode(email: String, username: String, code: String) {}; override fun guardianNotice(email: String, username: String) {}; override fun guardianCode(email: String, username: String, code: String) { codes += code } }
    private val codes = ConcurrentLinkedQueue<String>(); private val hub = RoomHub(progress, ties, repo, { }, Clock.systemUTC(), 2, graceMs = 200)
    private val social = SocialService(repo, ties, progress, hub, InMemoryReports { repo.byId(it)?.username }, mailer, clock); private val friends = FriendService(repo, ties, progress, hub, clock, social)
    private val bondes = BondeService(repo, progress, hub, social, clock); private val invites = InviteService(repo, ties, progress, hub, social, bondes, clock)
    @AfterTest fun down() { invites.close(); bondes.close(); social.close(); hub.close() }

    private fun new(n: String, band: AgeBand = AgeBand.ADULT): String { repo.create(Account(n, n, "$n@ex.com", "x", "C$n", band, if (band == AgeBand.TEEN) "mae.$n@ex.com" else null, clock.instant(), "1", clock.instant())); hub.load(n); social.ping(n, 0, 2); return n }
    private fun befriend(a: String, b: String) { friends.addPlayer(a, b); friends.accept(b, a) }
    private fun pals() = (new("ana") to new("bia")).also { befriend(it.first, it.second) }
    private class Box : Pipe { val got = ConcurrentLinkedQueue<String>(); override fun send(text: String) { got += text }; override fun close(code: Int, reason: String) {} }
    private fun play(id: String, t: TicketView = hub.create(id, false), v: Int = 2): Pair<Box, RoomHub.Connection> { val b = Box(); val c = hub.connect(t.ticket, b)!!; if (v > 0) c.receive("social:$v"); until { b.got.isNotEmpty() }; return b to c }
    private fun until(ms: Long = 4000, f: () -> Boolean) { val t = System.currentTimeMillis(); while (!f()) { check(System.currentTimeMillis() - t < ms) { "demorou demais" }; Thread.sleep(15) } }
    private fun later(s: Long) { clock.now = clock.now.plusSeconds(s); invites.sweep() }
    private fun denied(status: Int, f: () -> Unit) = assertFailsWith<Problem> { f() }.also { assertEquals(status, it.status, it.message) }.message
    private fun news(id: String, v: Int = 2) = social.ping(id, 1, v).news.map { it.kind }
    private fun alive(vararg ids: String) = ids.forEach { social.ping(it, 0, 2) }

    @Test fun chama_aceita_e_desce_de_paraquedas_do_lado() {
        val (a, b) = pals(); val (_, _) = play(a); assertNull(invites.call(a, b).ticket, "quem já está jogando não troca de mundo")
        val i = invites.pending(b)!!; assertEquals("chama", i.kind); assertEquals(a, i.id); assertEquals(1, i.players); assertEquals(60_000, i.left)
        val (box, _) = play(b, invites.answer(b, i.n, true).ticket!!); val room = hub.roomOf(a)!!; assertSame(room, hub.roomOf(b)); assertNull(invites.pending(b))
        val xy = { id: String -> Regex("\\[\"$id\",\"[^\"]*\",(-?[\\d.]+),(-?[\\d.]+),(-?[\\d.]+)").find(box.got.last())!!.groupValues.drop(1).map { it.toDouble() } }
        until { box.got.last().contains("\"$a\",") && xy(b)[2] > 200 }; until(6000) { xy(b)[2] == 0.0 }; assertTrue(hypot(xy(a)[0] - xy(b)[0], xy(a)[1] - xy(b)[1]) < 480, "pousou longe: ${xy(a)} ${xy(b)}")
        assertEquals(0, room.onProfile(b) { it["stat:voos"] }.get(2, TimeUnit.SECONDS), "chegar não conta como brincadeira de voar")
    }
    @Test fun sem_mundo_aberto_um_particular_abre_na_hora() {
        val (a, b) = pals(); val r = invites.call(a, b); assertNotNull(r.ticket); play(a, r.ticket!!); assertFalse(hub.roomOf(a)!!.public); assertEquals(r.ticket!!.code, invites.answer(b, invites.pending(b)!!.n, true).ticket!!.code)
    }
    @Test fun quem_esta_jogando_sai_do_mundo_antigo_com_tudo_salvo() {
        val (a, b) = pals(); play(a); play(b); val old = hub.roomOf(b)!!; val before = old.onProfile(b) { it.earn(777, "teste"); it.coins }.get(2, TimeUnit.SECONDS)!!; invites.call(a, b)
        invites.answer(b, invites.pending(b)!!.n, true); assertEquals(before, hub.load(b).coins); assertFalse(old.seats.containsKey(b)); assertSame(hub.roomOf(a), hub.roomOf(b))
    }
    @Test fun convite_chega_na_partida_so_para_a_versao_que_entende() {
        val (a, b) = pals(); val c = new("caio"); befriend(a, c); play(a); val (bb, _) = play(b); val (bc, _) = play(c, v = 1)
        invites.call(a, b); until { bb.got.any { it.startsWith("{\"invite\":{") } }; invites.call(a, c); Thread.sleep(150); assertTrue(bc.got.none { it.startsWith("{\"invite\"") })
        invites.answer(b, invites.pending(b)!!.n, false); assertEquals(listOf("nao"), news(a).filter { it == "nao" }); assertTrue("nao" !in news(a, 1), "a versão anterior mostraria como pedido de amizade")
    }
    @Test fun agora_nao_segura_por_dois_minutos_e_tres_seguidos_por_uma_hora() {
        val (a, b) = pals(); play(a); fun no() { invites.answer(b, invites.pending(b)!!.n, false) }
        invites.call(a, b); no(); assertTrue("2 min" in denied(429) { invites.call(a, b) }); assertEquals(120, invites.state(a, b).wait)
        later(121); alive(a, b); invites.call(a, b); no(); later(121); alive(a, b); invites.call(a, b); no(); assertTrue("60 min" in denied(429) { invites.call(a, b) })
        later(125); denied(429) { invites.call(a, b) }; later(3600); alive(a, b); invites.call(a, b); no(); assertEquals(120, invites.state(a, b).wait, "depois da hora, a conta recomeça")
        assertEquals(0, invites.state(b, a).wait, "a espera é só de quem chamou")
    }
    @Test fun sem_resposta_vence_em_um_minuto_e_nao_conta_como_nao() {
        val (a, b) = pals(); play(a); repeat(4) { invites.call(a, b); val n = invites.pending(b)!!.n; later(61); assertNull(invites.pending(b)); denied(404) { invites.answer(b, n, true) }; assertEquals(120, invites.state(a, b).wait); later(121); alive(a, b) }
        assertTrue(news(a).count { it == "nao" } >= 1)
    }
    @Test fun um_convite_por_vez_na_tela() {
        val (a, b) = pals(); val c = new("caio"); befriend(c, b); play(a); play(c); invites.call(a, b); denied(409) { invites.call(c, b) }; denied(409) { invites.call(a, b) }; assertEquals(a, invites.pending(b)!!.id)
    }
    @Test fun os_dois_se_chamam_e_vale_o_primeiro() {
        val (a, b) = pals(); play(a); play(b); invites.call(a, b); assertTrue("já te chamou" in denied(409) { invites.call(b, a) })
    }
    @Test fun dois_chamam_a_mesma_pessoa_no_mesmo_instante() {
        val b = new("bia"); val l = (1..8).map { new("p$it").also { p -> befriend(p, b); play(p) } }; val go = CountDownLatch(1); val pool = Executors.newFixedThreadPool(8)
        val ok = l.map { p -> pool.submit<Boolean> { go.await(); try { invites.call(p, b); true } catch (_: Problem) { false } } }.also { go.countDown() }.count { it.get() }; pool.shutdown(); assertEquals(1, ok)
    }
    @Test fun quem_chamou_foi_embora_e_o_convite_some() {
        val (a, b) = pals(); val (_, ca) = play(a); val (bb, _) = play(b); invites.call(a, b); val n = invites.pending(b)!!.n; ca.receive("bye"); until { hub.roomOf(a) == null }; denied(404) { invites.answer(b, n, true) }
        assertNotNull(hub.playing(b), "ninguém sai do mundo por um convite que não vale")
        val (_, c2) = play(a); invites.call(a, b); c2.receive("bye"); until { hub.roomOf(a) == null }; invites.sweep(); assertNull(invites.pending(b)); assertEquals("{\"invite\":null}", bb.got.last { it.startsWith("{\"invite\"") })
    }
    @Test fun mundo_enche_antes_de_aceitar_e_da_para_abrir_outro() {
        val (a, b) = pals(); play(a); val code = hub.roomOf(a)!!.code; invites.call(a, b); repeat(MAX_PLAYERS - 1) { hub.join(new("x$it"), code) }
        assertTrue("encheu" in denied(409) { invites.answer(b, invites.pending(b)!!.n, true) }); assertTrue("cheio" in news(a)); val r = invites.call(a, b); assertTrue(r.full); assertNull(r.ticket)
        val f = invites.call(a, b, fresh = true); assertNotNull(f.ticket); assertNotEquals(code, f.ticket!!.code); assertEquals(f.ticket!!.code, invites.answer(b, invites.pending(b)!!.n, true).ticket!!.code)
    }
    @Test fun resposta_perdida_na_rede_pode_ser_repetida() {
        val (a, b) = pals(); play(a); invites.call(a, b); val n = invites.pending(b)!!.n; val t = invites.answer(b, n, true).ticket!!; val again = invites.answer(b, n, true).ticket!!; assertEquals(t.code, again.code); assertNotEquals(t.ticket, again.ticket); play(b, again)
        later(61); denied(404) { invites.answer(b, n, true) }
    }
    @Test fun so_chama_quem_deixa_ser_chamado() {
        val a = new("ana"); val b = new("bia"); play(a); assertEquals(Who.FRIENDS, social.prefsOf(b).call, "começa só com amigos"); denied(409) { invites.call(a, b) }; assertFalse(invites.state(a, b).call)
        social.choose(b, "chamar", "todos"); assertTrue(invites.state(a, b).call); invites.call(a, b); invites.answer(b, invites.pending(b)!!.n, false); later(121); befriend(a, b); social.choose(b, "chamar", "ninguem"); denied(409) { invites.call(a, b) }
    }
    @Test fun conta_de_12_a_17_so_abre_convite_para_todos_com_o_responsavel() {
        val t = new("teo", AgeBand.TEEN); assertTrue(social.choose(t, "chamar", "todos").isNotEmpty()); assertEquals(Who.FRIENDS, social.prefsOf(t).call); social.confirmGuardian(t, codes.last())
        assertEquals(Who.ALL, social.prefsOf(t).call); assertEquals(Who.FRIENDS, social.prefsOf(t).voice, "o código abre só o que foi pedido")
    }
    @Test fun bloquear_derruba_o_convite_e_nao_se_entrega() {
        val (a, b) = pals(); play(a); invites.call(a, b); friends.block(b, a); assertNull(invites.pending(b)); val m = denied(409) { invites.call(a, b) }; assertFalse("bloque" in m); assertFalse(invites.state(a, b).call)
        val c = new("caio"); befriend(a, c); hub.join(b, hub.roomOf(a)!!.code.also { ties.remove(b, a) }); ties.put(b, c, Tie.BLOCKED); assertFalse("bloque" in denied(409) { invites.call(a, c) })
    }
    @Test fun estar_fora_do_jogo_so_aparece_para_quem_podia_ver() {
        val (a, b) = pals(); play(a); clock.now = clock.now.plusSeconds(40); assertTrue("aberto" in denied(409) { invites.call(a, b) }); assertFalse(invites.state(a, b).call)
        social.choose(b, "online", "nao"); assertTrue(invites.state(a, b).call); invites.call(a, b); assertEquals(60, invites.state(a, b).open); later(61); assertTrue("nao" in news(a), "quem se esconde parece só ocupado")
    }
    @Test fun pede_para_entrar_e_o_dono_da_casa_decide() {
        val (a, b) = pals(); play(b); social.choose(b, "entrar", "ninguem"); assertTrue(invites.state(a, b).ask); denied(403) { hub.joinFriend(a, b) }; invites.ask(a, b); val p = invites.pending(b)!!; assertEquals("pede", p.kind)
        assertNull(invites.answer(b, p.n, true).ticket, "quem abre a porta não viaja"); val o = invites.pending(a)!!; assertEquals("abre", o.kind); assertEquals(hub.roomOf(b)!!.code, invites.answer(a, o.n, true).ticket!!.code)
        val c = new("caio"); denied(409) { invites.ask(c, b) }; befriend(c, b); invites.ask(c, b); invites.answer(b, invites.pending(b)!!.n, false); assertTrue("nao" in news(c)); denied(429) { invites.ask(c, b) }
    }
    @Test fun chamar_cem_vezes_nao_adianta() {
        val (a, b) = pals(); play(a); val msgs = (1..100).map { try { invites.call(a, b); "ok" } catch (e: Problem) { "${e.status}" } }; assertEquals(1, msgs.count { it == "ok" }); assertTrue(msgs.count { it == "429" } > 80)
    }
    @Test fun lugar_guardado_de_quem_caiu_nao_vira_mundo_novo() {
        val (a, b) = pals(); val (_, ca) = play(a); val code = hub.roomOf(a)!!.code; ca.lost(); val r = invites.call(a, b); assertEquals(code, r.ticket!!.code)
    }
}
