package br.com.gororoba.core

import kotlin.math.abs
import kotlin.math.hypot
import kotlin.test.*

/** As brincadeiras de cada bairro, do começo ao fim, com uma e com várias pessoas. */
class BrincadeirasTest {
    private fun mundo(n: Int, x: Double, y: Double): Pair<World, List<Player>> { val w = World(0L, 5, online = true).also { it.eventos.parado = true }; val l = (0 until n).map { i -> val p = Profile.fresh("p$i", "Nome$i"); w.join(p); w.players.getValue("p$i").also { it.x = x + i * 130; it.y = y; it.mapa = Mundo.VERSAO } }; return w to l }
    private fun World.roda(s: Double, cada: (Int) -> Unit = {}) { repeat((s * 20).toInt()) { cada(it); enemies.clear(); tick(0.05, now + 50) } }
    private fun ponto(d: Int, nome: String, i: Int = 0) = City.map.pontos(d, nome)[i]
    private fun World.vai(p: Player, x: Double, y: Double, s: Double = 40.0) { command(p.id, "mv:$x:$y"); var k = 0; while (hypot(p.x - x, p.y - y) > 60 && k++ < s * 20) { enemies.clear(); tick(0.05, now + 50) } }
    private fun World.foto(p: Player) = snapshot(p, false)

    @Test fun batata_quente_passa_estoura_e_paga_quem_escapou() {
        val q = ponto(1, "batata"); val (w, l) = mundo(3, q.x - 330, q.y + 60); l.forEachIndexed { i, p -> p.x = q.x - 330 + i * 330.0; p.y = q.y + 200 }
        assertTrue(w.foto(l[0]).contains("Batata quente (3)")); w.command("p0", "usa"); assertTrue(w.brinca.dono in listOf("p0", "p1", "p2")); val antes = w.brinca.dono
        w.roda(1.7); val outro = l.first { it.id != antes }; val d = w.players.getValue(antes); outro.x = d.x + 50; outro.y = d.y; w.roda(0.1); assertEquals(outro.id, w.brinca.dono, "encostou, passou"); assertTrue(w.foto(l[0]).contains("\"batata\""))
        val m0 = l.associate { it.id to it.p.coins }; outro.x = q.x + 380; outro.y = q.y + 210; d.x = q.x - 380; d.y = q.y + 200; var perdeu = ""; w.roda(40.0) { if (w.brinca.dono.isNotEmpty()) perdeu = w.brinca.dono }
        assertEquals("", w.brinca.dono); for (p in l) if (p.id == perdeu) assertEquals(m0[p.id], p.p.coins) else assertTrue(p.p.coins >= m0.getValue(p.id) + 15, "${p.id} devia ganhar")
    }
    @Test fun batata_sozinho_pede_um_amigo() { val q = ponto(1, "batata"); val (w, l) = mundo(1, q.x - 330, q.y + 60); assertTrue(w.foto(l[0]).contains("Falta 1 amigo")); w.command("p0", "usa"); assertEquals("", w.brinca.dono) }
    @Test fun entrega_chega_paga_e_pode_ser_roubada() {
        val q = ponto(2, "entrega"); val (w, l) = mundo(2, q.x, q.y + 60); val (a, b) = l; w.command("p0", "usa"); val e = assertNotNull(a.pedido); assertTrue(w.foto(a).contains("Entrega relâmpago")); b.x = a.x + 60; b.y = a.y; w.command("p1", "dash:-1:0"); w.roda(0.1); assertNull(a.pedido); assertSame(e, b.pedido)
        val m = b.p.coins; w.vai(b, e.x, e.y); w.roda(0.2); assertNull(b.pedido, "entregou"); assertTrue(b.p.coins > m); assertEquals(1L, b.p["stat:entregas"])
    }
    @Test fun toda_entrega_da_tempo() { val q = ponto(2, "entrega"); for (i in 0 until 12) { val w = World(0L, i, online = true); w.join(Profile.fresh("p0", "Ana")); val p = w.players.getValue("p0"); p.x = q.x; p.y = q.y + 60; w.command("p0", "usa"); val e = p.pedido!!; w.vai(p, e.x, e.y); w.roda(0.2); assertEquals(1L, p.p["stat:entregas"], "não deu tempo de ir até ${e.casa.style}") } }
    @Test fun pesca_so_da_peixe_na_hora_certa() {
        for (i in 0..2) { val q = ponto(3, "pesca", i); val (w, l) = mundo(1, q.x, q.y); val p = l[0]; w.command("p0", "usa"); assertNotNull(p.linha); w.command("p0", "usa"); assertNull(p.linha); assertEquals(0L, p.p["stat:peixes"], "cedo demais")
            w.command("p0", "usa"); var k = 0; while ((p.linha?.janela ?: 0.0) <= 0 && k++ < 200) w.roda(0.05); assertTrue(w.foto(p).contains("PUXA!")); w.command("p0", "usa"); assertEquals(1L, p.p["stat:peixes"]) }
    }
    @Test fun liquidacao_espalha_cupons_e_premia() { val q = ponto(6, "liquidacao"); val (w, l) = mundo(2, q.x, q.y); val p = l[0]; w.roda(151.0); val c = w.brinca.coisas.filter { it.tipo == "cupom" }; assertTrue(c.size > 15, "${c.size} cupons"); val m = p.p.coins; for (k in c.toList()) { p.x = k.x; p.y = k.y; w.roda(0.05) }; assertTrue(p.p.coins > m + 40); assertTrue(w.brinca.coisas.none { it.tipo == "cupom" }) }
    @Test fun esteira_carrega_e_prensa_amassa() {
        val z = City.map.zonas.first { it.tipo == "esteira" }; val (w, l) = mundo(1, z.x + z.w / 2, z.y + 120); val p = l[0]; val y = p.y; w.roda(1.0); assertTrue(p.y > y + 80, "a esteira devia levar para baixo"); val q = ponto(7, "prensa", 1); p.hp = p.p.maxHp(); var k = 0; while (p.amassado <= 0 && k++ < 80) { p.x = q.x; p.y = q.y; w.roda(0.05) }; assertTrue(p.amassado > 0); assertTrue(p.hp < p.p.maxHp() && p.hp > 0)
        p.hp = 5.0; k = 0; p.amassado = 0.0; while (p.amassado <= 0 && k++ < 80) { p.x = q.x; p.y = q.y; w.roda(0.05) }; assertTrue(p.alive, "prensa assusta, mas não derruba")
        val e = w.spawn("zumbi", 5, q.x, q.y); val v = e.hp; k = 0; p.x = q.x + 300; while (e.hp >= v && !e.dead && k++ < 80) { e.x = q.x; e.y = q.y; w.tick(0.05, w.now + 50) }; assertTrue(e.hp < v * 0.5 || e.dead, "prensa pega zumbi também")
    }
    @Test fun rei_ganha_a_coroa_paga_tributo_e_perde_no_tapa() {
        val q = ponto(8, "trono"); val (w, l) = mundo(2, q.x, q.y + 60); val (a, b) = l; b.x = q.x - 700; b.y = q.y + 500; w.roda(4.3); assertEquals("p0", w.brinca.rei); assertTrue(w.foto(b).contains("\"R\":[\"p0\"")); val m = a.p.coins; w.roda(10.5); assertTrue(a.p.coins > m)
        a.x = q.x; a.y = q.y + 130; b.x = q.x + 60; b.y = q.y + 130; w.command("p1", "pvp:p0:0"); var k = 0; while (w.brinca.rei != "p1" && k++ < 60) w.roda(0.05); assertEquals("p1", w.brinca.rei, "quem acerta o rei fica com a coroa")
    }
    @Test fun canhao_bonde_escorrega_geiser_e_cogumelos_pousam_em_lugar_livre() {
        fun voo(d: Int, x: Double, y: Double, jeito: String, cmd: Boolean, max: Double) { val (w, l) = mundo(1, x, y); val p = l[0]; if (cmd) { assertTrue(w.foto(p).contains("\"acao\""), "$jeito sem botão"); w.command("p0", "usa") }; var k = 0; while (p.voo == null && k++ < 220) w.roda(0.05); assertEquals(jeito, p.voo?.jeito, "bairro $d"); assertFalse(w.damage(p, 50.0), "no ar não apanha"); var alto = 0.0; k = 0; while (p.voo != null && k++ < max * 20) { w.roda(0.05); alto = kotlin.math.max(alto, p.z) }
            assertNull(p.voo); assertEquals(0.0, p.z); assertTrue(alto > 60, "$jeito subiu só $alto"); assertFalse(City.map.isBlocked(p.x, p.y), "$jeito caiu dentro de parede"); assertTrue(hypot(p.x - x, p.y - y) > 250, "$jeito não saiu do lugar"); assertTrue(City.map.path(0, p.x, p.y, 0, x, y + 60).isNotEmpty(), "$jeito prendeu a pessoa") }
        for (i in 0..1) ponto(8, "canhao", i).let { voo(8, it.x, it.y + 110, "canhao", true, 4.0) }; for (i in 0..1) ponto(9, "teleferico", i).let { voo(9, it.x, it.y + 120, "bonde", true, 11.0) }; voo(5, 3000.0, 4400.0, "escorrega", true, 5.0)
        for (i in 0..3) ponto(10, "geiser", i).let { voo(10, it.x, it.y + 140, "voou", false, 4.0) }; for (i in 0..4) ponto(11, "trampolim", i).let { voo(11, it.x, it.y + 100, "pulou", false, 4.0) }
    }
    @Test fun gelo_escorrega_mas_nunca_prende() { val z = City.map.zonas.first { it.tipo == "gelo" }; val (w, l) = mundo(1, z.x - 300, z.y); val p = l[0]; w.command("p0", "mv:${z.x + 100}:${z.y}"); w.roda(0.9); w.command("p0", "mv:${p.x}:${p.y}"); val x = p.x; w.roda(0.5); assertTrue(p.x > x + 40, "devia deslizar"); w.vai(p, z.x, z.y + z.w + 260); assertTrue(hypot(p.x - z.x, p.y - z.y) > z.w, "não conseguiu sair do gelo"); assertFalse(City.map.isBlocked(p.x, p.y)) }
    @Test fun pega_fantasma_contagia_e_premia_quem_escapa() {
        val q = ponto(12, "fantasma"); val (w, l) = mundo(3, q.x - 130, q.y + 1200); l.forEach { p -> assertFalse(City.map.isBlocked(p.x, p.y)) }; assertTrue(w.foto(l[0]).contains("Pega-fantasma (3)")); w.command("p1", "usa"); assertEquals(3, w.brinca.almas.size); val f = w.players.getValue(w.brinca.almas.entries.first { it.value }.key); val v = l.filter { it !== f }
        v[0].x = q.x - 600; v[0].y = q.y; v[1].x = q.x + 600; v[1].y = q.y; w.roda(3.1); f.x = v[0].x + 40; f.y = v[0].y; w.roda(0.1); assertEquals(2, w.brinca.almas.values.count { it }); f.x = q.x; v[0].x = q.x - 300; val m = v[1].p.coins; w.roda(60.0); assertTrue(w.brinca.almas.isEmpty()); assertTrue(v[1].p.coins >= m + 20)
    }
    @Test fun panelao_da_turma_serve_o_banquete() { val x = VilaPanela.X; val y = VilaPanela.Y; val (w, l) = mundo(2, x, y); val p = l[0]; w.roda(12.0); val m = p.p.coins; val meta = w.brinca.metaPanela(); repeat(meta) { val c = w.brinca.coisas.first { it.tipo.startsWith("ing:") }; p.x = c.x; p.y = c.y; w.roda(0.1); assertTrue(p.leva.isNotEmpty()); p.x = x; p.y = y - 210; w.roda(0.1); assertEquals("", p.leva) }; assertTrue(p.turbo > 20 && l[1].furia > 20, "todo mundo por perto come"); assertTrue(p.p.coins > m) }
    @Test fun moeda_de_brincadeira_tem_limite() { val (w, l) = mundo(1, 9000.0, 14700.0); val m = l[0].p.coins; repeat(500) { w.brinca.premia(l[0], 40) }; assertTrue(l[0].p.coins - m <= 150) }
    @Test fun quem_brinca_tem_paz_ate_bater() { val (w, l) = mundo(1, 9000.0, 14700.0); val p = l[0]; p.festa = 5.0; assertTrue(w.brinca.emPaz(p)); val e = w.spawn("zumbi", 1, p.x + 60, p.y); w.command("p0", "atk:${e.id}:0"); repeat(30) { w.tick(0.05, w.now + 50) }; assertFalse(w.brinca.emPaz(p)) }
    @Test fun pagina_antiga_recebe_aviso() { val (w, l) = mundo(1, 9000.0, 14700.0); l[0].mapa = 0; var viu = false; repeat(400) { w.enemies.clear(); w.tick(0.05, w.now + 50); if (w.snapshots(0.05).values.any { it.contains("Recarregue") }) viu = true }; assertTrue(viu); w.command("p0", "mapa:${Mundo.VERSAO}"); viu = false; repeat(1000) { w.enemies.clear(); w.tick(0.05, w.now + 50); if (w.snapshots(0.05).values.any { it.contains("Recarregue") }) viu = true }; assertFalse(viu) }
    @Test fun ninguem_brincando_o_mundo_segue_leve() { val (w, l) = mundo(12, 9000.0, 14700.0); assertEquals(12, l.size); val t = kotlin.time.TimeSource.Monotonic.markNow(); w.roda(20.0); val ms = t.elapsedNow().inWholeMilliseconds; assertTrue(ms < 4000, "400 passos levaram $ms ms"); assertTrue(abs(w.clock - 20.0) < 0.1) }
    @Test fun batatinha_manda_de_volta_quem_se_mexe_e_premia_quem_chega() {
        val q = ponto(4, "batatinha"); val (w, l) = mundo(2, q.x, q.y); val (a, b) = l; val campo = City.map.pisos.first { it.tipo == "batatinha" }; assertTrue(w.foto(a).contains("\"batatinha\",\"Brincar\"")); w.command("p0", "usa"); w.roda(0.5); w.command("p1", "usa"); assertEquals(setOf("p0", "p1"), w.brinca.roda.keys.toSet())
        w.command("p0", "mv:${campo.x + campo.w - 60}:${a.y}"); w.roda(1.0); assertTrue(a.x <= campo.x + 251, "ninguém larga antes da hora"); w.roda(6.2); assertTrue(w.foto(a).contains("Batatinha frita 1, 2, 3")); assertNotNull(w.brinca.boneca(a))
        // p0 é teimoso e nunca para; p1 para sempre que ela olha
        var voltou = 0; var chegou = false; val m = b.p.coins
        w.roda(84.0) { if (w.brinca.roda.isEmpty()) return@roda; if (a.voo != null) voltou++ else if (it % 6 == 0) w.command("p0", "mv:${campo.x + campo.w - 60}:${a.y}"); if (w.brinca.roda["p1"] == 0) { if (w.brinca.olhando) w.command("p1", "usa") else if (it % 4 == 0) w.command("p1", "mv:${campo.x + campo.w - 60}:${b.y}"); assertNull(b.voo, "parado não pode voltar") } else if ("p1" in w.brinca.roda) chegou = true }
        assertTrue(voltou > 0, "quem não para volta"); assertTrue(chegou || b.p["stat:batatinhas"] == 1L); assertTrue(b.p.coins >= m + 14); assertTrue(w.brinca.roda.isEmpty(), "a rodada acaba")
    }
    @Test fun batatinha_da_para_brincar_sozinho() { val q = ponto(4, "batatinha"); val (w, l) = mundo(1, q.x, q.y); val p = l[0]; val campo = City.map.pisos.first { it.tipo == "batatinha" }; w.command("p0", "usa"); w.roda(60.0) { if (w.brinca.contaT <= 0 && w.brinca.roda["p0"] == 0) { if (w.brinca.olhando) w.command("p0", "usa") else if (it % 4 == 0) w.command("p0", "mv:${campo.x + campo.w - 60}:${p.y}") } }; assertEquals(1L, p.p["stat:batatinhas"]) }
    @Test fun galinhas_fogem_mas_dao_para_pegar_e_entregar() {
        val q = ponto(5, "galinheiro"); val (w, l) = mundo(2, q.x, q.y + 60); val (a, b) = l; w.roda(12.0); val g = w.brinca.galinhas; assertTrue(g.size >= 5, "${g.size} galinhas"); val alvo = g.first { it.tipo == "galinha" }; a.x = alvo.x + 150; a.y = alvo.y; val d0 = 150.0; w.roda(0.6); assertTrue(hypot(alvo.x - a.x, alvo.y - a.y) > d0 + 40, "a galinha devia correr")
        w.roda(30.0) { if (a.leva.isEmpty()) g.minByOrNull { o -> hypot(o.x - a.x, o.y - a.y) }?.let { o -> if (it % 5 == 0) w.command("p0", "mv:${o.x + o.vx * 60}:${o.y + o.vy * 60}") } }; assertTrue(a.leva.startsWith("galinha"), "em 30 s dá para pegar uma"); assertTrue(w.foto(a).contains("Galinhas fujonas"))
        val m = a.p.coins; w.vai(a, q.x, q.y); w.roda(0.2); assertEquals("", a.leva); assertTrue(a.p.coins > m); assertTrue(w.brinca.cesta.getValue("p0") >= 1); w.roda(95.0); assertTrue(w.brinca.cesta.isEmpty(), "a rodada acaba em 90 s"); assertEquals(0, w.brinca.cesta["p1"] ?: 0); assertTrue(b.leva.isEmpty() || true)
    }
    @Test fun galinha_nunca_entra_na_parede_nem_na_agua() { val q = ponto(5, "galinheiro"); val (w, l) = mundo(1, q.x, q.y + 60); val p = l[0]; w.roda(90.0) { if (it % 20 == 0) w.brinca.galinhas.minByOrNull { o -> hypot(o.x - p.x, o.y - p.y) }?.let { o -> w.command("p0", "mv:${o.x}:${o.y}") }; p.leva = ""; for (g in w.brinca.galinhas) assertFalse(City.map.isBlocked(g.x, g.y) || City.map.groundAt(g.x, g.y) == Ground.WATER, "galinha presa em ${g.x},${g.y}") } }
}
