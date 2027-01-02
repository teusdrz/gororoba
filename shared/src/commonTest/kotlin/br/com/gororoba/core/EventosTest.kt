package br.com.gororoba.core

import kotlin.math.hypot
import kotlin.random.Random
import kotlin.test.*

/** Os acontecimentos do mundo: aparecem para todos, têm placar e pagam em peças. */
class EventosTest {
    private val boas = Eventos.BOAS
    private fun mundo(n: Int, seed: Int = 5, tipo: String? = null): Pair<World, List<Player>> {
        val w = World(0L, seed, online = true); val l = (0 until n).map { i -> val p = Profile.fresh("p$i", "Nome$i"); w.join(p); w.players.getValue("p$i").also { it.mapa = Mundo.VERSAO } }; w.eventos.parado = false // no mundo aberto de verdade a agenda fica desligada
        if (tipo != null) { var k = 0; while (!w.eventos.comeca(tipo) && k++ < 20) Unit; assertEquals(tipo, w.eventos.agora?.tipo, "não achou lugar para $tipo"); w.eventos.parado = true }; return w to l
    }
    private fun World.roda(s: Double, limpa: Boolean = true, cada: (Int) -> Unit = {}) { repeat((s * 20).toInt()) { cada(it); if (limpa) enemies.removeAll { e -> e.k.brain != Brain.FUJAO }; players.values.forEach { p -> if (p.alive) p.hp = p.p.maxHp() }; tick(0.05, now + 50) } }
    private fun World.vale() = roda(Eventos.AVISO + 0.1)
    private fun World.foto(p: Player) = snapshot(p, false)
    private fun Player.boas() = boas.sumOf { p["part:$it"] }
    private fun Player.pecas() = p["stat:pecas"]

    @Test fun aparece_sozinho_para_todo_mundo_e_nao_repete() {
        val (w, l) = mundo(3); l[2].x = 30000.0; l[2].y = 23000.0; val vistos = ArrayList<String>(); var antes: Evento? = null; w.roda(68.0); assertNull(w.eventos.agora, "dá um tempo antes do primeiro")
        w.roda(1500.0) { val e = w.eventos.agora; if (e != null && e !== antes) { vistos += e.tipo; for (p in l) assertTrue(w.foto(p).contains("[\"evento\",\"${e.tipo}\""), "todo mundo recebe o aviso") }; antes = e }
        assertTrue(vistos.size >= 7, "$vistos"); assertEquals(Eventos.TIPOS.toSet(), vistos.take(7).toSet(), "os sete antes de repetir: $vistos")
    }
    @Test fun nao_comeca_junto_com_a_invasao() { for (s in 1..6) { val (w, _) = mundo(1, s); var antes: Evento? = null; w.roda(900.0) { val e = w.eventos.agora; if (e != null && e !== antes) assertTrue(w.invasaoEm() > 17 , "começou a ${w.invasaoEm()} s da invasão"); antes = e } } }
    @Test fun crianca_chega_em_casa_com_escolta_e_paga_todo_mundo() {
        for (s in 1..5) { val (w, l) = mundo(3, s, "crianca"); val (a, b, c) = l; w.vale(); val boasA = a.boas(); val boasB = b.boas(); val boasC = c.boas(); val m = b.p.coins; var andou = 0; var fim = -1.0
            w.roda(170.0) { val e = w.eventos.agora ?: return@roda; if (e.t < 0) return@roda; a.x = e.x + 80; a.y = e.y; b.x = e.x - 90; b.y = if (it % 3 != 0) e.y else e.y + 900; if (e.estado == 1) andou++; fim = e.t }
            assertNull(w.eventos.agora); assertTrue(andou > 40, "ela anda com a turma"); println("criança seed $s: $fim s"); assertTrue(fim in 14.0..120.0, "levou $fim s"); assertEquals(boasA + 2, a.boas(), "quem mais ajudou leva duas"); assertEquals(boasB + 1, b.boas()); assertEquals(boasC, c.boas(), "quem não foi não ganha"); assertTrue(b.p.coins >= m + 25); assertEquals(1L, a.p["stat:eventos"]) }
    }
    @Test fun crianca_para_com_zumbi_perto_e_sozinha() {
        val (w, l) = mundo(1, 3, "crianca"); val p = l[0]; w.vale(); val e = w.eventos.agora!!; w.roda(2.0); assertEquals(0, e.estado); val f = e.falta; assertTrue(w.foto(p).contains("chorando")); p.x = e.x + 90; p.y = e.y; w.roda(1.0); assertEquals(1, e.estado); assertTrue(e.falta < f)
        val z = w.spawn("zumbi", 1, e.x + 120, e.y); val g = e.falta; repeat(20) { z.x = e.x + 120; z.y = e.y; p.hp = p.p.maxHp(); w.tick(0.05, w.now + 50) }; assertEquals(2, e.estado); assertTrue(g - e.falta < 30, "com zumbi do lado ela se encolhe"); assertTrue(w.foto(p).contains("Proteja"))
    }
    @Test fun cacada_vence_quem_derrota_mais() {
        val (w, l) = mundo(3, 4, "cacada"); val (a, b, c) = l; w.vale(); val antes = l.map { it.boas() }; fun mata(p: Player, n: Int) { repeat(n) { w.derruba(p, w.spawn("zumbi", 1, p.x + 60, p.y)) } }
        mata(a, 8); mata(b, 12); mata(c, 2); val f = w.foto(a); assertTrue(f.contains("\"meu\":8,\"pos\":2"), f.substringAfter("\"W\"").take(300)); w.roda(101.0); assertNull(w.eventos.agora)
        assertEquals(antes[1] + 2, b.boas(), "campeão"); assertEquals(antes[0] + 1, a.boas(), "segundo"); assertEquals(antes[2], c.boas(), "dois zumbis não rendem peça boa"); assertTrue(c.pecas() > 0); assertEquals(1L, b.p["stat:vitorias"]); assertEquals(0L, a.p["stat:vitorias"])
    }
    @Test fun cacada_traz_zumbi_para_todo_mundo() { val (w, l) = mundo(2, 4, "cacada"); val p = l[0]; w.vale(); w.enemies.clear(); w.roda(9.0, limpa = false); assertTrue(w.enemies.count { hypot(it.x - p.x, it.y - p.y) < 1300 } >= 4) }
    @Test fun pescaria_vale_em_qualquer_agua() {
        val (w, l) = mundo(2, 6, "pescaria"); val (a, b) = l; w.vale(); val m = City.map; var beiras = 0
        // procura uma beira de água em outros bairros e pesca lá
        for (d in listOf(0, 4, 8, 9)) { val q = m.districts[d]; busca@ for (x in -40..40) for (y in -40..40) { val px = q.x + x * 60; val py = q.y + y * 60; if (m.groundAt(px, py) == Ground.WATER || m.isBlocked(px, py) || m.groundAt(px + 120, py) != Ground.WATER || m.groundAt(px + 175, py) != Ground.WATER) continue; a.x = px; a.y = py; assertTrue(w.foto(a).contains("\"pesca\",\"Pescar\""), "bairro $d"); beiras++; break@busca } }
        assertTrue(beiras >= 2, "$beiras beiras"); var k = 0; while ((w.eventos.agora?.pontos?.get("p0") ?: 0.0) < 1 && k++ < 4) { w.command("p0", "usa"); var n = 0; while ((a.linha?.janela ?: 0.0) <= 0 && a.linha != null && n++ < 200) w.roda(0.05); w.command("p0", "usa") }; assertTrue((w.eventos.agora?.pontos?.get("p0") ?: 0.0) >= 1); val c = b.boas(); w.roda(125.0); assertNull(w.eventos.agora); assertEquals(c, b.boas())
    }
    @Test fun caixa_cai_abre_com_gente_e_espalha_pecas() {
        val (w, l) = mundo(2, 7, "caixa"); val (a, _) = l; w.vale(); val e = w.eventos.agora!!; assertTrue(e.z > 1000); w.roda(9.0); assertEquals(0.0, e.z); w.roda(3.0); assertEquals(0.0, e.q, "ninguém por perto, não abre"); a.x = e.x + 130; a.y = e.y; w.roda(1.0); assertTrue(e.q > 0.04)
        val z = w.spawn("zumbi", 1, e.x - 100, e.y); val q = e.q; repeat(20) { z.x = e.x - 100; z.y = e.y; a.hp = a.p.maxHp(); w.tick(0.05, w.now + 50) }; assertTrue(e.q - q < 0.01, "com zumbi no círculo não abre"); val boasA = a.boas(); val soltas = w.pickups.size; w.roda(14.0); assertEquals(2, e.estado); assertTrue(w.pickups.size > soltas || a.pecas() > 5); w.roda(8.0); assertNull(w.eventos.agora); assertTrue(a.boas() > boasA)
    }
    @Test fun chuva_de_pecas_conta_quem_pega() {
        val (w, l) = mundo(2, 8, "chuva"); val (a, b) = l; w.vale(); val e = w.eventos.agora!!; var maior = 0.0; val n0 = a.pecas(); w.roda(51.0) { val c = w.eventos.coisas; maior = maxOf(maior, c.maxOfOrNull { it.z } ?: 0.0); c.filter { it.z < 100 }.firstOrNull()?.let { a.x = it.x; a.y = it.y }; b.x = e.x + 3000 }
        assertTrue(maior > 800, "cai do alto"); assertNull(w.eventos.agora); assertTrue(a.pecas() - n0 > 25, "pegou ${a.pecas() - n0}"); assertEquals(0L, b.p["stat:eventos"]); assertTrue(w.eventos.coisas.isEmpty())
    }
    @Test fun larapio_foge_solta_peca_e_nivel_nao_decide() {
        val (w, l) = mundo(2, 9, "ladrao"); val (a, b) = l; b.p["level"] = 80; w.vale(); val e = w.eventos.agora!!; val i = assertNotNull(e.bichos.firstOrNull()); val x0 = i.x; val y0 = i.y; w.roda(4.0); assertTrue(hypot(i.x - x0, i.y - y0) > 200, "ele corre"); val v = i.hp; w.machuca(b, i, 99999.0); assertEquals(v - 1, i.hp, "uma pancada vale um"); w.roda(0.3); w.machuca(a, i, 1.0); assertEquals(v - 2, i.hp)
        w.roda(20.0) { assertFalse(City.map.isBlocked(i.x, i.y), "preso em ${i.x},${i.y}"); assertTrue(City.map.groundAt(i.x, i.y) != Ground.WATER) }; assertTrue(a.alive); var k = 0; while (w.eventos.agora != null && k++ < 200) { a.x = i.x + 40; a.y = i.y; w.machuca(a, i, 5.0); w.roda(0.3) }; assertTrue(i.dead); assertNull(w.eventos.agora); assertTrue(a.boas() >= 2); assertTrue(w.enemies.none { it.k.brain == Brain.FUJAO })
    }
    @Test fun larapio_some_quando_o_tempo_acaba() { val (w, _) = mundo(1, 10, "ladrao"); w.vale(); assertTrue(w.enemies.any { it.k.id == "larapio" }); w.roda(81.0); assertNull(w.eventos.agora); w.roda(0.2); assertTrue(w.enemies.none { it.k.id == "larapio" }) }
    @Test fun tesouro_guia_por_quente_e_frio() {
        for (s in 11..14) { val (w, l) = mundo(2, s, "tesouro"); val (a, b) = l; w.vale(); val e = w.eventos.agora!!; assertEquals(Eventos.TESOUROS, e.covas.size); val longe = (0 until 36).map { doubleArrayOf(e.x + kotlin.math.cos(it / 5.7) * 1100, e.y + kotlin.math.sin(it / 5.7) * 1100) }.maxByOrNull { q -> e.covas.minOf { hypot(it[0] - q[0], it[1] - q[1]) } }!!; a.x = longe[0]; a.y = longe[1]; w.command("p0", "usa"); w.roda(1.2); assertEquals(0.0, e.pontos["p0"] ?: 0.0, "longe só acha minhoca"); assertTrue(w.eventos.coisas.any { it.tipo == "buraco" })
            val g = a.boas(); for (q in e.covas.toList()) { a.x = q[0] + 40; a.y = q[1]; a.moving = false; assertTrue(w.foto(a).contains("FERVENDO"), w.foto(a).substringAfter("\"W\"").take(200)); w.command("p0", "usa"); w.roda(1.2) }; assertNull(w.eventos.agora, "achou os cinco, acabou"); w.roda(4.0); assertTrue(a.boas() >= g + 2); assertEquals(0L, b.p["stat:eventos"]) }
    }
    @Test fun paraquedas_leva_uma_vez_so_e_cai_em_lugar_bom() {
        for (s in 1..12) for (tipo in listOf("crianca", "caixa", "chuva", "ladrao", "tesouro", "pescaria")) { val (w, l) = mundo(1, s, tipo); val p = l[0]; p.x = 30500.0; p.y = 25500.0; val e = w.eventos.agora!!; if (hypot(p.x - e.x, p.y - e.y) < 1400) { p.x = 9000.0; p.y = 14900.0 }; if (hypot(p.x - e.x, p.y - e.y) < 1400) continue; assertTrue(w.foto(p).contains("\"ir\":1"), tipo); w.command("p0", "vem"); assertEquals("paraquedas", p.voo?.jeito); assertTrue(w.foto(p).contains("\"paraq\"")); assertFalse(w.damage(p, 40.0)); w.roda(3.2); assertNull(p.voo); assertEquals(0.0, p.z)
            assertTrue(hypot(p.x - e.x, p.y - e.y) < 760, "$tipo caiu a ${hypot(p.x - e.x, p.y - e.y)}"); assertFalse(City.map.isBlocked(p.x, p.y)); assertTrue(City.map.groundAt(p.x, p.y) != Ground.WATER); assertTrue(City.map.path(0, p.x, p.y, 0, e.x, e.y).isNotEmpty(), "$tipo ilhado"); p.x = 30500.0; p.y = 25500.0; w.command("p0", "vem"); assertNull(p.voo, "só uma vez") }
    }
    @Test fun uma_hora_de_mundo_com_gente_aleatoria_nao_quebra() {
        val (w, l) = mundo(4, 21); val r = Random(3); var n = 0; var antes: Evento? = null
        repeat(2400 * 10) { k -> val e = w.eventos.agora; if (e != null && e !== antes) n++; antes = e; if (k % 12 == 0) for (p in l) { val perto = w.enemies.filter { !it.dead }.minByOrNull { hypot(it.x - p.x, it.y - p.y) }; when (r.nextInt(8)) { 0 -> w.command(p.id, "vem"); 1 -> w.command(p.id, "usa"); 2 -> w.command(p.id, "dash:${r.nextInt(-9, 9)}:${r.nextInt(-9, 9)}"); 3, 4 -> perto?.let { w.command(p.id, "atk:${it.id}:0") }; else -> { val q = if (e != null && e.temLugar && r.nextBoolean()) e.x to e.y else p.x to p.y; w.command(p.id, "mv:${q.first + r.nextInt(-500, 500)}:${q.second + r.nextInt(-500, 500)}") } }; if (!p.alive || p.hp < 20) { p.hp = p.p.maxHp(); p.downT = -1.0 } }
            w.tick(0.1, w.now + 100); if (k % 40 == 0) for (p in l) { val f = w.foto(p); assertFalse(f.contains("NaN") || f.contains("Infinity")) } }
        assertTrue(n >= 10, "$n acontecimentos em 40 minutos"); assertTrue(l.sumOf { it.p["stat:eventos"] } > 0)
    }

    @Test fun todo_acontecimento_comeca_em_lugar_aberto_perto_de_qualquer_bairro() {
        val falhou = ArrayList<String>()
        for (tipo in listOf("caixa", "chuva", "tesouro", "ladrao", "crianca")) {
            val (w, l) = mundo(1, 9); w.eventos.parado = true; val p = l[0]
            for (b in w.map.bases) {
                p.x = b.x; p.y = b.y + 200
                if (!w.eventos.comeca(tipo)) { falhou += "$tipo ${b.id}"; continue }
                val e = w.eventos.agora!!; assertTrue(w.eventos.clareira(e.x, e.y, 0.62), "$tipo perto da base ${b.id} caiu atrás de alguma coisa")
            }
        }
        assertTrue(falhou.size <= 6, "não achou lugar ${falhou.size} vezes em 65: $falhou")
    }
}
