package br.com.gororoba.core

import kotlin.math.hypot
import kotlin.test.*

/** O que estar no mesmo bonde muda dentro do mundo. */
class GruposTest {
    private val lugar = City.map.pontos(1, "batata")[0]
    /** Ana (p0), Bia (p1), Caio (p2)... lado a lado, desconhecidos. [bonde]: quem está no mesmo bonde, na ordem das cores. */
    private fun mundo(n: Int, vararg bonde: Int): Pair<World, List<Player>> {
        val w = World(0L, 5, online = true).also { it.eventos.parado = true }
        val l = (0 until n).map { i -> w.join(Profile.fresh("p$i", listOf("Ana", "Bia", "Caio", "Duda", "Eva")[i])); w.players.getValue("p$i").also { it.x = lugar.x - 300 + i * 60; it.y = lugar.y + 200; it.mapa = Mundo.VERSAO; w.command(it.id, "roda:1") } }
        bonde.forEachIndexed { c, i -> w.bonde("p$i", "g", c) }; w.snapshots(0.0); return w to l
    }
    private fun World.roda(s: Double, cada: () -> Unit = {}) { repeat((s * 20).toInt()) { cada(); enemies.clear(); tick(0.05, now + 50) } }
    private fun World.foto(p: Player) = snapshot(p, false)
    private fun World.recados(p: Player) = Regex("\"ev\":\\[.*?\\]\\]").find(foto(p))?.value ?: ""
    private fun World.fim(eu: Player, o: String) = foto(eu).substringAfter("[\"$o\",\"").substringBefore("]").split(",").takeLast(2)
    private fun World.derruba(p: Player) { p.bubble = 0.0; p.hurtT = 0.0; damage(p, 1e9); assertFalse(p.alive) }
    private fun Player.longe() { x = lugar.x - 300 + 4000; y = lugar.y + 200 }

    @Test fun bonde_protege_e_a_cor_de_cada_um_e_a_mesma_para_todos() {
        val (w, l) = mundo(4, 0, 1, 2); assertEquals(listOf("1", "1"), w.fim(l[0], "p1")); assertEquals(listOf("1", "2"), w.fim(l[0], "p2")); assertEquals(listOf("1", "2"), w.fim(l[1], "p2")); assertEquals(listOf("1", "0"), w.fim(l[2], "p0"))
        assertEquals(listOf("0", "-1"), w.fim(l[0], "p3")); assertEquals(listOf("0", "-1"), w.fim(l[3], "p0")); assertEquals(listOf("0", "-1"), w.fim(l[0], "p0"), "de mim mesmo não")
        w.command("p0", "pvp:p1:0"); assertTrue("Bia é do seu bonde" in w.recados(l[0])); w.roda(2.0) { w.command("p0", "pvp:p1:0"); w.command("p1", "pvp:p2:1") }; for (p in l) assertEquals(p.p.maxHp(), p.hp)
        w.roda(3.0) { if (l[0].pvpTarget.isEmpty()) w.command("p0", "pvp:p3:0") }; assertTrue(l[3].hp < l[3].p.maxHp(), "quem é de fora continua como sempre")
    }
    @Test fun entrar_no_bonde_para_a_briga() {
        val (w, l) = mundo(2); w.command("p0", "pvp:p1:0"); w.command("p1", "pvp:p0:0"); w.roda(1.0); assertTrue(l[1].hp < l[1].p.maxHp()); w.snapshots(0.0); w.bonde("p0", "g", 0); assertFalse("bonde" in w.recados(l[0])); w.bonde("p1", "g", 1)
        for (p in l) { assertEquals("", p.pvpTarget); assertTrue("no mesmo bonde. A briga acabou" in w.recados(p)) }
    }
    @Test fun sair_do_bonde_avisa_uma_vez_e_protege_mais_dez_segundos() {
        val (w, l) = mundo(3, 0, 1, 2); w.bonde("p0", "", 0); assertEquals(1, Regex("Você saiu do bonde").findAll(w.recados(l[0])).count(), "um aviso só, mesmo saindo de perto de dois"); for (i in 1..2) assertTrue("Ana saiu do bonde. A proteção entre vocês" in w.recados(l[i]))
        assertEquals(listOf("0", "-1"), w.fim(l[0], "p1")); assertEquals(listOf("1", "2"), w.fim(l[1], "p2"), "os outros continuam juntos")
        w.roda(9.5) { w.command("p0", "pvp:p1:0") }; assertEquals(l[1].p.maxHp(), l[1].hp); w.roda(3.0) { if (l[0].pvpTarget.isEmpty()) w.command("p0", "pvp:p1:0") }; assertTrue(l[1].hp < l[1].p.maxHp())
    }
    @Test fun amigos_saem_do_bonde_e_nada_muda_entre_eles() {
        val (w, l) = mundo(2, 0, 1); w.amigosDe("p0", setOf("p1")); w.amigosDe("p1", setOf("p0")); w.snapshots(0.0); w.bonde("p0", "", 0); for (p in l) assertFalse("proteção" in w.recados(p)); assertEquals(listOf("1", "-1"), w.fim(l[0], "p1"))
        w.bonde("p0", "g", 0); w.snapshots(0.0); w.amigosDe("p0", emptySet()); w.amigosDe("p1", emptySet()); for (p in l) assertFalse("proteção" in w.recados(p), "a amizade acabou, mas o bonde ainda protege"); assertEquals("1", w.fim(l[0], "p1")[0])
    }
    @Test fun trocar_de_bonde_vale_na_hora() { val (w, l) = mundo(3, 0, 1); w.bonde("p1", "outro", 0); w.bonde("p2", "outro", 1); assertEquals("0", w.fim(l[0], "p1")[0]); assertEquals(listOf("1", "1"), w.fim(l[1], "p2")) }
    @Test fun duelo_tambem_vale_para_o_bonde() {
        val (w, l) = mundo(3, 0, 1); w.command("p0", "duelo:p2"); assertTrue("só entre amigos ou gente do bonde" in w.recados(l[0])); w.command("p0", "duelo:p1"); w.command("p1", "duelo:p0:1"); assertNotNull(w.duelos.de("p0")); w.bonde("p1", "", 1); assertNull(w.duelos.de("p0"), "saiu do bonde no meio: o duelo acaba")
    }

    private fun levanta(w: World, l: List<Player>): Double { w.derruba(l[0]); val t = w.clock; while (!l[0].alive && w.clock - t < 5) w.roda(0.05); return w.clock - t }
    @Test fun quem_e_do_bonde_levanta_na_metade_do_tempo() {
        val (w, l) = mundo(2); val sem = levanta(w, l); val (w2, l2) = mundo(2, 0, 1); val com = levanta(w2, l2); assertTrue(sem in 1.5..1.75, "$sem"); assertTrue(com in 0.75..0.9, "$com")
        val (w3, l3) = mundo(3, 0, 2); l3[2].x = l3[0].x + 50; l3[1].x = l3[0].x + 40; assertTrue(levanta(w3, l3) < 0.9, "um desconhecido do lado não atrapalha"); assertEquals(1, l3[2].p["stat:levantadas"])
    }

    /** Experiência total: níveis completos mais o que sobrou. */
    private fun total(p: Profile): Long { var t = p["xp"]; for (n in 1 until p.level) t += Rules.xpFor(n); return t }
    @Test fun dez_por_cento_a_mais_so_com_alguem_do_bonde_por_perto() {
        fun ganho(perto: Boolean, vararg bonde: Int): Long { val (w, l) = mundo(2, *bonde); if (!perto) l[1].longe(); val a = total(l[0].p); repeat(1000) { w.ganhaXp(l[0], 3) }; return total(l[0].p) - a }
        assertEquals(3000, ganho(true)); assertEquals(3000, ganho(false, 0, 1), "longe não conta"); assertTrue(ganho(true, 0, 1) in 3299..3300, "${ganho(true, 0, 1)}: ganho pequeno também tem bônus")
    }
    @Test fun derrotar_inimigo_em_bonde_rende_mais_para_os_dois() {
        fun ganho(vararg bonde: Int): List<Long> { val (w, l) = mundo(2, *bonde); val antes = l.map { total(it.p) }; repeat(25) { w.enemies.clear(); val e = w.spawn("zumbi", 30, l[0].x + 40, l[0].y); e.hp = 0.1; l[0].cd = 0.0; var k = 0; while (!e.dead && k++ < 80) { w.command("p0", "atk:${e.id}:0"); w.tick(0.05, w.now); w.enemies.removeAll { it !== e } }; assertTrue(e.dead); w.snapshots(0.0) }; return l.mapIndexed { i, p -> total(p.p) - antes[i] } }
        val sem = ganho(); val com = ganho(0, 1); for (i in 0..1) assertTrue(com[i].toDouble() / sem[i] in 1.085..1.101, "$sem $com (a recompensa de missão que entra na conta não leva bônus)")
    }

    private fun World.ponto(p: Player) = Regex("\"ponto\":\\[([^\\]]*)\\]").find(foto(p))?.groupValues?.get(1)?.split(",")
    @Test fun ponto_no_mapa_aparece_para_o_bonde_inteiro_e_so_para_ele() {
        val (w, l) = mundo(4, 0, 1, 2); w.command("p1", "ponto:9000:9000"); for (i in 0..2) { val q = w.ponto(l[i])!!; assertTrue(hypot(q[0].toDouble() - 9000, q[1].toDouble() - 9000) < 900); assertEquals(listOf("1", "\"p1\"", "\"Bia\""), q.drop(2)) }; assertNull(w.ponto(l[3]))
        val q = w.ponto(l[0])!!; l[0].x = q[0].toDouble() + 100; l[0].y = q[1].toDouble(); w.roda(0.1); assertNull(w.ponto(l[0]), "chegou: some só para ela"); assertNotNull(w.ponto(l[2])); w.roda(121.0); assertNull(w.ponto(l[2]), "some em dois minutos")
    }
    @Test fun ponto_novo_troca_o_antigo_e_ninguem_enche_o_mapa() {
        val (w, l) = mundo(3, 0, 1); w.command("p0", "ponto:9000:9000"); val a = w.ponto(l[1]); w.command("p0", "ponto:3000:3000"); assertEquals(a, w.ponto(l[1]), "um por segundo"); w.roda(1.1); w.command("p1", "ponto:3000:3000"); assertNotEquals(a, w.ponto(l[0])); assertEquals("1", w.ponto(l[0])!![2])
        w.command("p2", "ponto:5000:5000"); assertNull(w.ponto(l[2]), "sem bonde não marca"); for (ruim in listOf("ponto", "ponto:x:y", "ponto:NaN:1", "ponto:1e99:-1e99")) w.command("p0", ruim); assertTrue(w.ponto(l[0])!![0].toDouble() in 0.0..City.map.width.toDouble())
    }
    @Test fun sair_do_mundo_leva_o_bonde_junto() { val (w, l) = mundo(2, 0, 1); w.command("p0", "ponto:9000:9000"); w.leave("p1"); w.leave("p0"); w.join(Profile.fresh("p0", "Ana")); w.join(Profile.fresh("p1", "Bia")); val a = w.players.getValue("p0"); assertEquals(listOf("0", "-1"), w.fim(a, "p1")); w.bonde("p0", "g", 0); w.bonde("p1", "g", 1); assertNull(w.ponto(a)); assertEquals(2, l.size) }
}
