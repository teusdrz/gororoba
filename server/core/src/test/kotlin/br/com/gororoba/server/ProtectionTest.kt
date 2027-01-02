package br.com.gororoba.server

import br.com.gororoba.server.play.*
import br.com.gororoba.server.social.*
import java.time.*
import java.util.concurrent.*
import kotlin.test.*

/** A proteção entre amigos vista de fora: quem decide é o servidor, com a amizade que está no banco. */
class ProtectionTest {
    private class Ties(private val real: InMemoryFriends = InMemoryFriends()) : FriendRepository by real { @Volatile var down = false; override fun from(id: String): Map<String, Tie> { if (down) error("banco fora do ar"); return real.from(id) } }
    private val clock = FakeClock(); private val repo = InMemoryAccounts(); private val ties = Ties(); private val progress = InMemoryProgress { repo.byId(it)?.username }; private val errors = ConcurrentLinkedQueue<Throwable>()
    private val mailer = object : Mailer { override fun resetCode(email: String, username: String, code: String) {}; override fun guardianNotice(email: String, username: String) {}; override fun guardianCode(email: String, username: String, code: String) {} }
    private val hub = RoomHub(progress, ties, repo, { }, Clock.systemUTC(), 2, graceMs = 200, onError = { errors += it }); private val social = SocialService(repo, ties, progress, hub, InMemoryReports { repo.byId(it)?.username }, mailer, clock); private val friends = FriendService(repo, ties, progress, hub, clock, social)
    @AfterTest fun down() { social.close(); hub.close() }

    private fun new(n: String): String { repo.create(Account(n, n, "$n@ex.com", "x", "C$n", AgeBand.ADULT, null, clock.instant(), "1", clock.instant())); hub.load(n); return n }
    private fun befriend(a: String, b: String) { friends.addPlayer(a, b); friends.accept(b, a) }
    private class Box : Pipe { val got = ConcurrentLinkedQueue<String>(); override fun send(text: String) { got += text }; override fun close(code: Int, reason: String) {} }
    private inner class Seat(val id: String, t: TicketView) { val box = Box(); val link = hub.connect(t.ticket, box)!!; init { link.receive("roda:1"); until { box.got.isNotEmpty() } }
        /** A linha desse jogador na última foto: id, nome, x, y... e no fim se ele está protegido de mim e a cor no meu bonde. */
        fun row(o: String) = box.got.last { "\"P\":[" in it }.substringAfter("[\"$o\",\"").substringBefore("]").split(",")
        fun shielded(o: String) = row(o).let { it[it.size - 2] } == "1"; fun life(o: String) = Regex("\"hp\":([\\d.]+)").find(box.got.last { "\"P\":[" in it })!!.groupValues[1].toDouble().let { if (o == id) it else row(o)[6].toDouble() }
        fun saw(t: String) = box.got.any { t in it } }
    private fun until(ms: Long = 5000, f: () -> Boolean) { val t = System.currentTimeMillis(); while (!f()) { check(System.currentTimeMillis() - t < ms) { "demorou demais" }; Thread.sleep(15) } }
    /** Os dois no mesmo mundo, lado a lado. */
    private fun together(a: String, b: String): Pair<Seat, Seat> { val x = Seat(a, hub.create(a, false)); val y = Seat(b, hub.join(b, hub.roomOf(a)!!.code)); until { x.box.got.last().contains("\"$b\",") }; return x to y }
    private fun Seat.beats(o: Seat, ms: Long): Boolean { val t = System.currentTimeMillis(); while (System.currentTimeMillis() - t < ms) { link.receive("pvp:${o.id}:0"); if (o.life(o.id) < 99.9) return true; Thread.sleep(60) }; return false }

    @Test fun amigo_esta_protegido_desde_a_entrada_e_desconhecido_nao() {
        val a = new("ana"); val b = new("bia"); val c = new("caio"); befriend(a, b); val (x, y) = together(a, b); val z = Seat(c, hub.join(c, hub.roomOf(a)!!.code)); until { x.shielded(b) && y.shielded(a) }; assertFalse(x.shielded(c)); assertFalse(z.shielded(a))
        assertFalse(x.beats(y, 1500), "amigo apanhou"); assertTrue(x.saw("Bia é seu amigo") || x.saw("bia é seu amigo")); assertTrue(z.beats(x, 6000), "desconhecido devia conseguir bater")
    }
    @Test fun virar_amigo_no_meio_da_partida_protege_na_hora_e_desfazer_avisa_os_dois() {
        val a = new("ana"); val b = new("bia"); val (x, y) = together(a, b); assertFalse(x.shielded(b)); befriend(a, b); until { x.shielded(b) && y.shielded(a) }
        friends.remove(a, b); until { !x.shielded(b) && x.saw("não são mais amigos") && y.saw("não são mais amigos") }; assertFalse(x.beats(y, 1200), "a proteção ainda vale por 10 segundos")
    }
    @Test fun bloquear_tira_a_protecao_com_o_mesmo_aviso_de_desfazer() { val a = new("ana"); val b = new("bia"); befriend(a, b); val (x, y) = together(a, b); until { x.shielded(b) }; friends.block(a, b); until { y.saw("não são mais amigos") }; assertFalse(y.box.got.any { "bloque" in it }) }
    @Test fun banco_fora_do_ar_na_duvida_ninguem_machuca() {
        val a = new("ana"); val b = new("bia"); val x = Seat(a, hub.create(a, false)); Thread.sleep(200); val t = hub.join(b, hub.roomOf(a)!!.code); ties.down = true; val y = Seat(b, t); assertFalse(y.beats(x, 900)); assertFalse(x.beats(y, 900)); until { errors.isNotEmpty() }
        ties.down = false; social.changed(b); assertTrue(x.beats(y, 6000), "o banco voltou e eles são desconhecidos")
    }
    @Test fun duelo_pela_conexao_so_com_o_sim_dos_dois() {
        val a = new("ana"); val b = new("bia"); befriend(a, b); val (x, y) = together(a, b); until { x.shielded(b) }; x.link.receive("duelo:$b"); until { y.saw("\"desafio\":[\"$a\"") }; assertFalse(x.saw("\"duelo\":["))
        y.link.receive("duelo:$a:1"); until { x.saw("\"duelo\":[\"$b\"") && y.saw("\"duelo\":[\"$a\"") }; assertTrue(x.beats(y, 8000), "no duelo aceito os golpes valem")
    }
    /** Bia recarrega numa página antiga, que não mostra desafio: Ana fica sabendo em vez de esperar à toa. */
    @Test fun quem_esta_com_a_pagina_antiga_nao_recebe_desafio() {
        val a = new("ana"); val b = new("bia"); befriend(a, b); val (x, y) = together(a, b); until { x.shielded(b) }; y.link.lost(); val old = Box(); hub.connect(hub.join(b, hub.roomOf(a)!!.code).ticket, old)!!; until { old.got.isNotEmpty() }
        x.link.receive("duelo:$b"); until { x.saw("abrir o jogo de novo") }; assertFalse(old.got.any { "\"desafio\"" in it }); assertTrue(x.shielded(b), "a proteção vale também para a página antiga")
    }
}
