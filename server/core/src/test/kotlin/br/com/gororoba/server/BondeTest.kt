package br.com.gororoba.server

import br.com.gororoba.core.MAX_PLAYERS
import br.com.gororoba.server.play.*
import br.com.gororoba.server.social.*
import java.time.*
import java.util.concurrent.*
import kotlin.test.*

/** O bonde visto de fora: chamar, entrar, sair, trocar de mundo junto, cair e voltar. */
class BondeTest {
    private val clock = FakeClock(); private val repo = InMemoryAccounts(); private val ties = InMemoryFriends(); private val progress = InMemoryProgress { repo.byId(it)?.username }; private val errors = ConcurrentLinkedQueue<Throwable>()
    private val mailer = object : Mailer { override fun resetCode(email: String, username: String, code: String) {}; override fun guardianNotice(email: String, username: String) {}; override fun guardianCode(email: String, username: String, code: String) {} }
    private val hub = RoomHub(progress, ties, repo, { }, Clock.systemUTC(), 2, graceMs = 300, onError = { errors += it })
    private val social = SocialService(repo, ties, progress, hub, InMemoryReports { repo.byId(it)?.username }, mailer, clock); private val friends = FriendService(repo, ties, progress, hub, clock, social)
    private val bondes = BondeService(repo, progress, hub, social, clock) { errors += it }; private val invites = InviteService(repo, ties, progress, hub, social, bondes, clock) { errors += it }
    @AfterTest fun down() { invites.close(); bondes.close(); social.close(); hub.close(); assertEquals(emptyList(), errors.toList()) }

    private fun new(n: String): String { repo.create(Account(n, n, "$n@ex.com", "x", "C$n", AgeBand.ADULT, null, clock.instant(), "1", clock.instant())); hub.load(n); social.ping(n, 0, 3); return n }
    private fun befriend(a: String, b: String) { friends.addPlayer(a, b); friends.accept(b, a) }
    private class Box : Pipe { val got = ConcurrentLinkedQueue<String>(); override fun send(text: String) { got += text }; override fun close(code: Int, reason: String) {} }
    private inner class Seat(val id: String, t: TicketView, v: Int = 3) { val box = Box(); val link = hub.connect(t.ticket, box)!!; init { link.receive("roda:1"); if (v > 0) link.receive("social:$v"); until { photos().isNotEmpty() } }
        fun photos() = box.got.filter { "\"P\":[" in it }; fun squads() = box.got.filter { it.startsWith("{\"bonde\"") }
        /** Protegido de mim e a cor no meu bonde. */
        fun row(o: String) = photos().last().substringAfter("[\"$o\",\"").substringBefore("]").split(",").takeLast(2); fun saw(t: String) = box.got.any { t in it } }
    private fun until(ms: Long = 5000, f: () -> Boolean) { val t = System.currentTimeMillis(); while (!f()) { check(System.currentTimeMillis() - t < ms) { "demorou demais" }; Thread.sleep(15) } }
    private fun denied(status: Int, f: () -> Unit) = assertFailsWith<Problem> { f() }.also { assertEquals(status, it.status, it.message) }.message
    private fun later(s: Long) { clock.now = clock.now.plusSeconds(s); invites.sweep(); bondes.sweep() }
    /** Todos amigos do primeiro, todos no mundo dele. */
    private fun world(vararg n: String, v: Int = 3): List<Seat> { n.forEach { new(it) }; n.drop(1).forEach { befriend(n[0], it) }; val first = Seat(n[0], hub.create(n[0], false)); return listOf(first) + n.drop(1).map { Seat(it, hub.join(it, hub.roomOf(n[0])!!.code), v) } }
    private fun yes(id: String) = invites.answer(id, invites.pending(id)!!.n, true)
    private fun join(host: String, vararg guests: String) = guests.forEach { invites.squad(host, it); yes(it) }
    private fun names(id: String) = bondes.view(id).map { it.id }
    private fun state(id: String, of: String) = bondes.view(id).first { it.id == of }.state

    @Test fun chama_aceita_e_os_dois_se_protegem_na_hora() {
        val (a, b) = world("ana", "bia"); friends.remove("ana", "bia"); social.choose("bia", "chamar", "todos"); until { a.row("bia") == listOf("0", "-1") }
        assertEquals("chama", invites.state("ana", "bia").squad); assertEquals("Convite pro bonde enviado para bia", invites.squad("ana", "bia").message); until { b.saw("\"kind\":\"bonde\"") }; val i = invites.pending("bia")!!; assertEquals(1, i.players); assertNull(invites.pending("bia", 2), "a versão anterior não sabe mostrar")
        assertNull(yes("bia").ticket, "ninguém troca de mundo"); until { a.row("bia") == listOf("1", "1") && b.row("ana") == listOf("1", "0") }; until { a.saw("{\"bonde\":[{\"id\":\"ana\"") && b.saw("\"leader\":true") }; assertTrue(bondes.leads("ana")); assertEquals("lider", invites.state("ana", "bia").squad); assertEquals("junto", invites.state("bia", "ana").squad)
    }
    @Test fun quem_abre_o_jogo_sabe_na_hora_que_o_servidor_tem_bonde() { val (a, b) = world("ana", "bia", v = 2); until { a.squads().isNotEmpty() }; assertEquals("{\"bonde\":null}", a.squads().first()); Thread.sleep(150); assertTrue(b.squads().isEmpty(), "a página antiga não recebe"); assertEquals("", invites.state("ana", "bia").squad); assertTrue("abrir o jogo de novo" in denied(409) { invites.squad("ana", "bia") }) }
    @Test fun cabem_quatro_e_cada_um_com_a_sua_cor() {
        val s = world("ana", "bia", "caio", "duda", "eva"); join("ana", "bia", "caio"); befriend("bia", "duda"); invites.squad("bia", "duda"); invites.squad("ana", "eva"); yes("duda"); assertEquals(listOf("ana", "bia", "caio", "duda"), names("ana")); assertEquals(listOf(0, 1, 2, 3), bondes.view("eva".let { "duda" }).map { it.color })
        assertTrue("já tem 4" in denied(409) { yes("eva") }, "encheu antes de responder"); later(61); assertTrue("já tem 4" in denied(409) { later(121); social.ping("eva", 0, 3); invites.squad("ana", "eva") }); assertEquals("", invites.state("ana", "eva").squad); until { s[4].row("ana") == listOf("1", "-1") }
        bondes.leave("bia"); invites.squad("ana", "eva"); yes("eva"); assertEquals(1, bondes.view("ana").first { it.id == "eva" }.color, "a cor livre volta a ser usada, as outras não mudam"); assertEquals(3, bondes.view("ana").first { it.id == "duda" }.color)
    }
    @Test fun so_no_mesmo_mundo_e_so_quem_deixa_ser_chamado() {
        world("ana", "bia"); new("caio"); befriend("ana", "caio"); Seat("caio", hub.create("caio", false)); assertTrue("não está no seu mundo" in denied(409) { invites.squad("ana", "caio") }); assertEquals("", invites.state("ana", "caio").squad)
        new("duda"); Seat("duda", hub.join("duda", hub.roomOf("ana")!!.code)); assertTrue("não está recebendo" in denied(409) { invites.squad("ana", "duda") }); assertEquals("", invites.state("ana", "duda").squad, "desconhecido que só aceita amigos")
        join("ana", "bia"); befriend("bia", "duda"); new("eva"); befriend("eva", "bia"); Seat("eva", hub.join("eva", hub.roomOf("ana")!!.code)); assertTrue("outro bonde" in denied(409) { invites.squad("eva", "bia") }); denied(409) { invites.squad("ana", "bia") }; denied(400) { invites.squad("ana", "ana") }
    }
    @Test fun agora_nao_espera_como_nos_outros_convites_e_vence_sozinho() {
        world("ana", "bia"); invites.squad("ana", "bia"); denied(409) { invites.squad("ana", "bia") }; assertTrue("já te chamou" in denied(409) { invites.squad("bia", "ana") }); invites.answer("bia", invites.pending("bia")!!.n, false); assertEquals(0, bondes.size("ana")); assertEquals(120, invites.state("ana", "bia").wait); denied(429) { invites.squad("ana", "bia") }
        later(121); listOf("ana", "bia").forEach { social.ping(it, 0, 3) }; invites.squad("ana", "bia"); val n = invites.pending("bia")!!.n; later(61); assertNull(invites.pending("bia")); denied(404) { invites.answer("bia", n, true) }
    }
    @Test fun convite_some_quando_um_dos_dois_sai_do_mundo() { val (_, b) = world("ana", "bia"); invites.squad("ana", "bia"); b.link.receive("bye"); until { hub.roomOf("bia") == null }; invites.sweep(); assertNull(invites.pending("bia")) }

    @Test fun lider_sai_e_o_mais_antigo_assume_e_quando_sobra_um_acaba() {
        val (a, b, c) = world("ana", "bia", "caio"); join("ana", "bia", "caio"); bondes.leave("ana"); assertTrue(bondes.leads("bia")); assertEquals(listOf("bia", "caio"), names("caio")); until { a.squads().last() == "{\"bonde\":null,\"why\":\"saiu\"}" && a.row("bia") == listOf("1", "-1") }
        bondes.leave("caio"); until { b.squads().last().endsWith("\"why\":\"acabou\"}") }; assertEquals(0, bondes.size("bia")); until { b.row("caio")[1] == "-1" && c.saw("\"why\":\"saiu\"") }; bondes.leave("caio")
    }
    @Test fun lider_tira_alguem_e_os_outros_nao() { val (_, b) = world("ana", "bia", "caio"); join("ana", "bia", "caio"); denied(403) { bondes.remove("bia", "caio") }; denied(403) { bondes.remove("ana", "duda") }; bondes.remove("ana", "bia"); until { b.squads().last().contains("tirado") }; assertEquals(listOf("ana", "caio"), names("ana")) }
    @Test fun bloquear_desfaz_sem_entregar_o_motivo() {
        val (_, b) = world("ana", "bia", "caio"); join("ana", "bia", "caio"); friends.block("caio", "ana"); assertEquals(listOf("ana", "bia"), names("ana"), "quem não é líder sai sozinho"); friends.block("ana", "bia"); assertEquals(0, bondes.size("bia")); until { b.saw("\"why\":") }; assertFalse(b.box.got.any { "bloque" in it.lowercase() })
    }

    @Test fun lider_troca_de_mundo_e_cada_um_escolhe_se_vai() {
        val (a, b, c) = world("ana", "bia", "caio"); join("ana", "bia", "caio"); friends.remove("ana", "caio"); social.choose("ana", "entrar", "ninguem"); val old = hub.roomOf("ana")!!; a.link.receive("bye"); until { hub.roomOf("ana") == null }; assertEquals("fora", state("bia", "ana")); assertEquals(3, bondes.size("bia"))
        Seat("ana", hub.create("ana", false)); until { b.saw("\"kind\":\"junto\"") && c.saw("\"kind\":\"junto\"") }; assertSame(old, hub.roomOf("bia"), "ninguém é arrastado"); assertEquals("mundo", state("bia", "ana")); assertEquals("aqui", state("bia", "caio"))
        val t = yes("bia").ticket!!; Seat("bia", t); assertSame(hub.roomOf("ana"), hub.roomOf("bia")); assertEquals("aqui", state("ana", "bia"))
        invites.answer("caio", invites.pending("caio")!!.n, false); assertEquals(3, bondes.size("caio"), "ficar não tira do bonde"); assertEquals(0, invites.state("ana", "caio").wait, "nem conta como recusa"); val k = invites.state("caio", "ana"); assertTrue(k.go && k.squad == "junto")
        Seat("caio", hub.joinFriend("caio", "ana")); assertSame(hub.roomOf("ana"), hub.roomOf("caio"), "muda de ideia e vai pelo cartão, mesmo sem amizade e sem visita direta"); bondes.leave("caio"); denied(403) { hub.joinFriend("caio", "ana") }
    }
    @Test fun quem_nao_e_lider_troca_de_mundo_sem_chamar_ninguem() { val (a, b) = world("ana", "bia"); join("ana", "bia"); b.link.receive("bye"); until { hub.roomOf("bia") == null }; Seat("bia", hub.create("bia", false)); Thread.sleep(200); assertFalse(a.saw("\"kind\":\"junto\"")); assertEquals("mundo", state("ana", "bia")) }
    @Test fun voltar_para_o_mesmo_mundo_nao_pergunta_de_novo() { val (a, b) = world("ana", "bia"); join("ana", "bia"); a.link.lost(); Seat("ana", hub.join("ana", hub.roomOf("bia")!!.code)); Thread.sleep(200); assertFalse(b.saw("\"kind\":\"junto\"")); assertEquals("aqui", state("bia", "ana")) }
    @Test fun mundo_novo_do_lider_cheio_avisa_e_ninguem_sai_do_lugar() {
        val (a, b) = world("ana", "bia"); join("ana", "bia"); a.link.receive("bye"); until { hub.roomOf("ana") == null }; Seat("ana", hub.create("ana", false)); until { b.saw("\"kind\":\"junto\"") }; val code = hub.roomOf("ana")!!.code; (1 until MAX_PLAYERS).forEach { hub.join(new("x$it"), code) }
        assertTrue("encheu" in denied(409) { yes("bia") }); assertNotSame(hub.roomOf("ana"), hub.roomOf("bia")); assertEquals(2, bondes.size("bia")); assertFalse(invites.state("bia", "ana").go)
    }

    @Test fun quem_cai_tem_tres_minutos_para_voltar() {
        val (a, b, c) = world("ana", "bia", "caio"); join("ana", "bia", "caio"); b.link.lost(); assertEquals("caiu", state("ana", "bia")); bondes.sweep(); until { a.squads().last().contains("\"caiu\"") }; until { hub.roomOf("bia") == null }; assertEquals("fora", state("ana", "bia")); later(170); assertEquals(3, bondes.size("ana"))
        val back = Seat("bia", hub.join("bia", hub.roomOf("ana")!!.code)); until { back.row("ana") == listOf("1", "0") && back.squads().last().contains("\"bia\"") }; later(170); assertEquals(3, bondes.size("ana"), "voltou: a conta recomeça")
        back.link.receive("bye"); until { hub.roomOf("bia") == null }; later(1); later(181); assertEquals(listOf("ana", "caio"), names("ana")); c.link.receive("bye"); until { hub.roomOf("caio") == null }; later(1); later(181); assertEquals(0, bondes.size("ana")); until { a.squads().last().contains("acabou") }
        val late = Seat("bia", hub.join("bia", hub.roomOf("ana")!!.code)); until { late.squads().isNotEmpty() }; assertEquals("{\"bonde\":null}", late.squads().last())
    }
    @Test fun lider_que_nao_volta_perde_o_lugar_e_o_mais_antigo_assume() { val (a, b) = world("ana", "bia", "caio"); join("ana", "bia", "caio"); a.link.receive("bye"); until { hub.roomOf("ana") == null }; later(1); later(181); assertTrue(bondes.leads("bia")); until { b.squads().last().let { "\"ana\"" !in it && "\"leader\":true" in it } } }
    @Test fun so_manda_quando_muda_alguma_coisa() { val (a) = world("ana", "bia"); join("ana", "bia"); Thread.sleep(100); val n = a.squads().size; repeat(20) { bondes.sweep() }; assertEquals(n, a.squads().size) }
    @Test fun varios_entram_e_saem_ao_mesmo_tempo_e_a_conta_fecha() {
        val ids = listOf("ana", "bia", "caio", "duda", "eva", "fabi"); world(*ids.toTypedArray()); val pool = Executors.newFixedThreadPool(6); val end = CountDownLatch(6)
        ids.forEach { me -> pool.execute { try { repeat(150) { k -> try { if (k % 3 == 2) bondes.leave(me) else bondes.enter(me, ids.random()) } catch (_: Problem) {} } } finally { end.countDown() } } }; assertTrue(end.await(20, TimeUnit.SECONDS)); pool.shutdown()
        for (i in ids) { val v = bondes.view(i); assertTrue(v.size in listOf(0, 2, 3, 4), "$v"); if (v.isNotEmpty()) { assertTrue(v.any { it.id == i }); assertEquals(1, v.count { it.leader }); assertEquals(v.size, v.map { it.color }.toSet().size); for (o in v) assertEquals(v.map { it.id }, names(o.id)) } }
    }
}
