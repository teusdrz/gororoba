package br.com.gororoba.core

import kotlin.math.hypot
import kotlin.test.*

/** Toca aqui, Seguir e Modo paz. */
class ParceriaTest {
    private val lugar = City.map.pontos(1, "batata")[0]
    /** Ana (p0), Bia (p1), Caio (p2)... lado a lado. [amigos]: pares que o servidor contou. */
    private fun mundo(n: Int, vararg amigos: Pair<Int, Int>): Pair<World, List<Player>> {
        val w = World(0L, 5, online = true).also { it.eventos.parado = true }
        val l = (0 until n).map { i -> w.join(Profile.fresh("p$i", listOf("Ana", "Bia", "Caio", "Duda", "Eva")[i])); w.players.getValue("p$i").also { it.x = lugar.x - 300 + i * 60; it.y = lugar.y + 200; it.mapa = Mundo.VERSAO; w.command(it.id, "roda:1") } }
        for (i in 0 until n) w.amigosDe("p$i", amigos.filter { i in listOf(it.first, it.second) }.map { "p${if (it.first == i) it.second else it.first}" }.toSet()); w.snapshots(0.0); return w to l
    }
    private fun World.roda(s: Double, cada: () -> Unit = {}) { repeat((s * 20).toInt()) { cada(); enemies.clear(); tick(0.05, now + 50) } }
    private fun World.recados(p: Player) = Regex("\"ev\":\\[.*?\\]\\]").find(snapshot(p, false))?.value ?: ""
    private fun longe(a: Player, b: Player) = hypot(a.x - b.x, a.y - b.y)

    // ---------- Toca aqui ----------
    @Test fun os_dois_batem_as_maos_e_correm_mais_por_vinte_segundos() {
        val (w, l) = mundo(2, 0 to 1); l[1].x = l[0].x + 420; w.command("p0", "toca:p1"); w.roda(3.0); val r = w.recados(l[0]); assertTrue("[\"toca\",\"p0\",\"p1\"" in r, r); assertTrue("Toca aqui com Bia! 20 segundos" in r); assertTrue("Toca aqui com Ana! 20 segundos" in w.recados(l[1]))
        for (p in l) assertTrue(p.turbo > 16 && p.turbo <= 20, "${p.turbo}"); w.roda(20.5); for (p in l) assertTrue(p.turbo <= 0)
    }
    @Test fun quem_recebe_nao_e_levado_a_lugar_nenhum() { val (w, l) = mundo(2, 0 to 1); l[1].x = l[0].x + 420; val x = l[1].x; w.command("p0", "toca:p1"); w.roda(3.0); assertEquals(x, l[1].x); assertTrue(longe(l[0], l[1]) < Parceria.ENCOSTA) }
    @Test fun correr_mais_vale_a_cada_cinco_minutos_mas_bater_as_maos_pode() {
        val (w, l) = mundo(3, 0 to 1, 0 to 2); w.command("p0", "toca:p1"); w.roda(1.0); w.snapshots(0.0); w.command("p0", "toca:p1"); assertTrue("acabaram de bater" in w.recados(l[0])); w.roda(24.0); w.snapshots(0.0)
        w.command("p0", "toca:p2"); w.roda(1.5); val r = w.recados(l[0]); assertTrue("espere 5 min" in r, r); assertTrue(l[0].turbo <= 0); assertTrue(l[2].turbo > 15, "a Caio ainda não tinha corrido")
        w.roda(280.0); w.snapshots(0.0); w.command("p0", "toca:p1"); w.roda(1.5); assertTrue(l[0].turbo > 15 && l[1].turbo > 15)
    }
    @Test fun so_entre_amigos_ou_bonde_perto_de_pe_e_fora_de_duelo() {
        val (w, l) = mundo(4, 0 to 1, 2 to 3); w.command("p0", "toca:p2"); assertTrue("só entre amigos ou gente do bonde" in w.recados(l[0])); w.bonde("p0", "g", 0); w.bonde("p2", "g", 1); w.command("p0", "toca:p2"); w.roda(1.5); assertTrue(l[2].turbo > 15)
        l[1].x = l[0].x + 2200; w.snapshots(0.0); w.command("p0", "toca:p1"); assertTrue("Chegue mais perto de Bia" in w.recados(l[0])); l[1].x = l[0].x + 60; l[1].hp = 0.0; l[1].downT = 0.0; w.command("p0", "toca:p1"); assertTrue("Bia está no chão" in w.recados(l[0]))
        w.command("p2", "duelo:p3"); w.command("p3", "duelo:p2:1"); w.command("p0", "toca:p2"); w.roda(0.2); assertTrue("Caio está em duelo" in w.recados(l[0])); w.command("p2", "toca:p0"); assertTrue("Termine o seu duelo" in w.recados(l[2]))
        for (s in listOf("toca:", "toca", "toca:p0", "toca:nada", "segue:", "segue", "segue:p0", "paz", "paz:x")) w.command("p0", s); w.roda(0.2)
    }
    @Test fun andar_cancela_e_quem_foge_nao_e_alcancado_para_sempre() {
        val (w, l) = mundo(2, 0 to 1); l[1].x = l[0].x + 900; w.command("p0", "toca:p1"); w.roda(0.3); w.command("p0", "mv:${l[0].x}:${l[0].y + 50}"); w.roda(4.0); assertTrue(l[1].turbo <= 0 && longe(l[0], l[1]) > 600)
        w.command("p0", "toca:p1"); w.snapshots(0.0); w.roda(7.5) { l[1].x = l[0].x + 700; l[1].y = l[0].y }; assertTrue("Não deu para alcançar Bia" in w.recados(l[0])); w.roda(3.0); assertTrue(l[1].turbo <= 0)
    }

    @Test fun as_maos_se_encontram_com_um_de_cada_lado() {
        for ((dx, dy) in listOf(0.0 to -300.0, 0.0 to 300.0, 30.0 to 0.0, -260.0 to 90.0)) { val (w, l) = mundo(2, 0 to 1); l[1].x = l[0].x + dx; l[1].y = l[0].y + dy; w.command("p0", "toca:p1"); w.roda(2.5); assertTrue(l[1].turbo > 0, "$dx $dy"); assertTrue(kotlin.math.abs(l[0].y - l[1].y) < 17 && kotlin.math.abs(l[0].x - l[1].x) in 68.0..102.0, "$dx,$dy: ${l[0].x - l[1].x} ${l[0].y - l[1].y}") }
    }

    // ---------- Seguir ----------
    @Test fun anda_junto_ate_a_pessoa_andar() {
        val (w, l) = mundo(2, 0 to 1); w.command("p0", "segue:p1"); assertTrue("Seguindo Bia. Ande para parar" in w.recados(l[0])); assertTrue("\"segue\":\"p1\"" in w.snapshot(l[0], false)); val b = City.map.bases[0]
        w.command("p1", "mv:${b.x}:${b.y + 200}"); w.roda(6.0); val andou = hypot(l[1].x - (lugar.x - 240), l[1].y - lugar.y - 200); assertTrue(andou > 600, "$andou"); assertTrue(longe(l[0], l[1]) < 420, "${longe(l[0], l[1])}")
        w.roda(25.0); assertTrue(longe(l[0], l[1]) < 200, "parou do lado: ${longe(l[0], l[1])}"); assertFalse(l[0].moving); w.command("p0", "mv:${l[0].x + 300}:${l[0].y}"); w.command("p1", "mv:${lugar.x}:${lugar.y}"); w.roda(8.0); assertTrue(longe(l[0], l[1]) > 800); assertNull(w.parceria.segue("p0")); l[1].x = l[0].x + 200; l[1].y = l[0].y; w.command("p0", "segue:p1"); assertEquals("p1", w.parceria.segue("p0")); w.command("p0", "segue"); assertNull(w.parceria.segue("p0")); w.snapshots(0.0); assertFalse("\"segue\"" in w.snapshot(l[0], false))
    }
    @Test fun o_mais_lento_acompanha_quem_corre() { val (w, l) = mundo(2, 0 to 1); l[1].turbo = 99.0; w.command("p0", "segue:p1"); val b = City.map.bases[0]; w.command("p1", "mv:${b.x}:${b.y + 200}"); var pior = 0.0; w.roda(8.0) { pior = maxOf(pior, longe(l[0], l[1])) }; assertTrue(pior < 560, "$pior") }
    @Test fun varios_seguindo_a_mesma_pessoa_se_espalham() {
        val (w, l) = mundo(4, 0 to 1, 0 to 2, 0 to 3); for (i in 1..3) { l[i].x = l[0].x - 400; l[i].y = l[0].y; w.command("p$i", "segue:p0") }; val b = City.map.bases[0]; w.command("p0", "mv:${b.x}:${b.y + 200}"); w.roda(30.0)
        for (i in 1..3) { assertTrue(longe(l[0], l[i]) < 220, "p$i ${longe(l[0], l[i])}"); for (j in i + 1..3) assertTrue(longe(l[i], l[j]) > 30, "p$i e p$j juntos demais: ${longe(l[i], l[j])}") }
    }
    @Test fun seguir_um_ao_outro_nao_trava_nem_sai_andando() { val (w, l) = mundo(2, 0 to 1); w.command("p0", "segue:p1"); w.command("p1", "segue:p0"); val x = l[0].x; w.roda(10.0); assertTrue(longe(l[0], l[1]) < 200 && kotlin.math.abs(l[0].x - x) < 200) }
    @Test fun para_quando_a_pessoa_some_desfaz_a_amizade_ou_vai_longe_demais() {
        val (w, l) = mundo(3, 0 to 1, 2 to 1); w.command("p0", "segue:p1"); w.leave("p1"); w.roda(0.3); assertNull(w.parceria.segue("p0")); w.join(Profile.fresh("p1", "Bia")); val b = w.players.getValue("p1"); b.voo = null; b.x = l[0].x + 100; b.y = l[0].y; w.amigosDe("p1", setOf("p0", "p2"))
        w.command("p0", "segue:p1"); w.command("p2", "segue:p1"); w.amigosDe("p1", setOf("p2")); w.amigosDe("p0", emptySet()); w.snapshots(0.0); w.roda(0.2); assertNull(w.parceria.segue("p0")); assertEquals("p1", w.parceria.segue("p2"))
        b.x = l[2].x + 3600; w.roda(0.2); assertTrue("foi longe demais" in w.recados(l[2])); assertNull(w.parceria.segue("p2")); w.command("p0", "segue:p1"); assertNull(w.parceria.segue("p0"), "quem não é amigo não segue ninguém")
    }
    @Test fun seguindo_ainda_da_para_lutar_e_depois_continua() {
        val (w, l) = mundo(2, 0 to 1); w.command("p0", "segue:p1"); w.roda(0.5); val e = w.spawn("zumbi", 1, l[0].x + 260, l[0].y); w.command("p0", "atk:${e.id}:0"); w.tick(0.05, 0); assertEquals("p1", w.parceria.segue("p0")); e.hp = 0.1
        l[1].x += 900; repeat(200) { w.tick(0.05, w.now + 50) }; assertEquals("p1", w.parceria.segue("p0")); assertTrue(longe(l[0], l[1]) < 260, "${longe(l[0], l[1])}")
    }

    // ---------- Modo paz ----------
    @Test fun no_modo_paz_ninguem_machuca_ninguem() {
        val (w, l) = mundo(3); w.command("p0", "paz:1"); assertTrue("Modo paz ligado" in w.recados(l[0])); assertEquals(1L, l[0].p["paz"]); w.roda(4.0) { w.command("p1", "pvp:p0:0"); w.command("p0", "pvp:p2:0") }; for (p in l) assertEquals(p.p.maxHp(), p.hp)
        assertTrue("Ana está em Modo paz" in w.recados(l[1])); assertTrue("Você está em Modo paz" in w.recados(l[0])); w.command("p1", "pvp:p2:0"); w.roda(2.0); assertTrue(l[2].hp < l[2].p.maxHp(), "os outros continuam brigando entre eles")
    }
    @Test fun nao_serve_para_fugir_de_uma_briga() {
        val (w, l) = mundo(2); w.command("p0", "pvp:p1:0"); w.roda(1.0); w.command("p0", "mv:${l[0].x}:${l[0].y}"); l[1].x += 1500; w.roda(3.5); w.snapshots(0.0)
        for (p in l) { w.command(p.id, "paz:1"); assertFalse(p.paz); assertTrue("Você brigou agora há pouco. O Modo paz libera em 1:5" in w.recados(p)) }; assertTrue(Regex("\"paz\":\\[0,1[12][0-9],0\\]").containsMatchIn(w.snapshot(l[0], false)), w.snapshot(l[0], false).take(900)); w.roda(118.0); w.command("p1", "paz:1"); assertTrue(l[1].paz)
    }
    @Test fun ligar_no_meio_da_briga_de_outro_larga_o_alvo_e_desligar_avisa_dez_segundos_antes() {
        val (w, l) = mundo(2); l[0].x -= 700; w.command("p0", "pvp:p1:0"); w.command("p1", "paz:1"); assertTrue(l[1].paz, "ainda não tinha apanhado"); w.roda(4.0); assertEquals("", l[0].pvpTarget); assertEquals(l[1].p.maxHp(), l[1].hp)
        w.snapshots(0.0); w.command("p1", "paz:0"); assertTrue("A proteção acaba em 10 segundos" in w.recados(l[1])); l[0].x = l[1].x - 60; w.roda(9.0) { w.command("p0", "pvp:p1:0"); w.command("p1", "pvp:p0:0") }; for (p in l) assertEquals(p.p.maxHp(), p.hp); w.roda(3.0) { w.command("p0", "pvp:p1:0") }; assertTrue(l[1].hp < l[1].p.maxHp())
    }
    @Test fun duelo_combinado_vale_no_modo_paz_e_nao_conta_como_briga() {
        val (w, l) = mundo(2, 0 to 1); w.command("p0", "paz:1"); w.command("p0", "duelo:p1"); w.command("p1", "duelo:p0:1"); w.roda(3.1); w.snapshots(0.0); w.command("p1", "paz:1"); assertTrue("Termine o seu duelo" in w.recados(l[1])); w.command("p0", "pvp:p1:0"); w.roda(2.0); assertTrue(l[1].hp < l[1].p.maxHp())
        w.leave("p0"); w.roda(0.1); w.command("p1", "paz:1"); assertTrue(l[1].paz)
    }
    @Test fun rei_em_modo_paz_ainda_perde_a_coroa_sem_apanhar() { val (w, l) = mundo(2); w.command("p0", "paz:1"); w.brinca.rei = "p0"; w.command("p1", "pvp:p0:0"); w.roda(1.5); assertEquals("p1", w.brinca.rei); assertEquals(l[0].p.maxHp(), l[0].hp) }
    @Test fun a_escolha_fica_guardada_e_aparece_para_os_outros() {
        val (w, l) = mundo(2)
        fun sinal(f: String) = f.substringAfter("[\"p0\",\"").substringBefore("]").split(",").let { it[it.size - 7] }.toInt()
        w.command("p0", "paz:1"); assertEquals(128, sinal(w.snapshot(l[1], false)) and 128); val p = assertNotNull(w.leave("p0")); w.roda(0.1); w.join(p); val a = w.players.getValue("p0"); assertTrue(a.paz)
        w.command("p0", "paz:0"); w.roda(11.0); assertEquals(0, sinal(w.snapshot(l[1], false)) and 128); val so = World(0L, 5, online = false); so.join(Profile.fresh("p9", "Zed")); so.command("p9", "paz:1"); assertFalse(so.players.getValue("p9").paz); assertFalse("\"paz\"" in so.snapshot(so.players.getValue("p9"), false))
    }
}
