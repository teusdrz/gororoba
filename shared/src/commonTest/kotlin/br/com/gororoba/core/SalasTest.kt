package br.com.gororoba.core

import kotlin.math.hypot
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

/** Salas de dinâmica: cada uma com o mapa dela, uma rodada atrás da outra, e nada disso no mundo aberto. */
class SalasTest {
    private val m = City.map
    private fun sala(tipo: String, n: Int = 1, seed: Int = 1): World { val w = World(0L, seed, online = true, dinamica = tipo); for (i in 0 until n) { w.join(Profile.fresh("p$i", "Nome$i")); w.players.getValue("p$i").mapa = Mundo.VERSAO }; return w }
    private fun World.roda(s: Double, cada: (Double) -> Unit = {}) { var t = 0.0; while (t < s) { cada(t); tick(0.05, now + 50); t += 0.05 } }
    private fun World.foto(id: String) = snapshots(0.05).getValue(id)
    private fun World.vale() { var k = 0; while (eventos.agora?.valendo != true && k++ < 2000) tick(0.05, now + 50); assertTrue(eventos.agora?.valendo == true, "a rodada não começou") }
    private fun perto(x: Double, y: Double, cx: Double, cy: Double) = hypot(x - cx, y - cy)
    /** Vai direto para um lugar livre: os testes de caminho são outros. */
    private fun Player.vai(x: Double, y: Double) { val q = m.free(x, y); this.x = q[0]; this.y = q[1]; path = emptyList(); moving = false }

    @Test fun mundo_aberto_ficou_sem_dinamica_nenhuma() {
        val w = World(0L, 3, online = true); w.join(Profile.fresh("a", "Ana")); val p = w.players.getValue("a")
        w.roda(700.0) { p.hp = p.p.maxHp(); p.downT = -1.0; if ((it * 20).toInt() % 400 == 0) { assertNull(w.eventos.agora); assertTrue("\"W\"" !in w.foto("a")); assertTrue(w.eventos.coisas.isEmpty()) } }
        assertTrue(w.enemies.none { it.k.brain == Brain.FUJAO }); assertEquals("", w.dinamica)
    }

    @Test fun da_para_chegar_em_tudo_dentro_da_sala() {
        val ruins = ArrayList<String>()
        for (s in Salas.todas) { val c = s.pontos("chegada").first()
            fun chega(x: Double, y: Double): Boolean { val q = m.free(x, y); val r = m.path(0, c.x, c.y, 0, q[0], q[1]); return r.isNotEmpty() && hypot(r.last().x - q[0], r.last().y - q[1]) < 60 }
            for (q in s.planta.pontos) { if (!s.tem(q.x, q.y)) ruins += "${s.tipo} ${q.nome} fora"; val f = m.free(q.x, q.y); val longe = hypot(f[0] - q.x, f[1] - q.y); if (q.nome != "cardume" && q.nome != "cela" && longe > 110) ruins += "${s.tipo} ${q.nome} ${q.x - s.cx},${q.y - s.cy} tapado ($longe)"; if (!chega(q.x, q.y)) ruins += "${s.tipo} ${q.nome} ${q.x - s.cx},${q.y - s.cy} sem caminho" }
            for (b in m.buildings.filter { it.district == s.planta.id }) { val f = m.ladderFoot(b); if (!chega(f[0], f[1])) ruins += "${s.tipo} escada ${b.style}"; if (!chega(b.x + b.w / 2, b.y + 60)) ruins += "${s.tipo} porta ${b.style}" }
            // cada cardume tem uma beira de onde a linha alcança
            for (q in s.pontos("cardume")) { var ok = false; for (k in 0 until 400) { val a = k * 0.157; val d = 60 + k * 0.9; val x = q.x + kotlin.math.cos(a) * d; val y = q.y + kotlin.math.sin(a) * d; if (d < Eventos.LINHA - 60 && !m.isBlocked(x, y) && (0 until 12).any { i -> m.groundAt(x + kotlin.math.cos(i * 0.5236) * 120, y + kotlin.math.sin(i * 0.5236) * 120) == Ground.WATER && m.groundAt(x + kotlin.math.cos(i * 0.5236) * 175, y + kotlin.math.sin(i * 0.5236) * 175) == Ground.WATER } && chega(x, y)) { ok = true; break } }; if (!ok) ruins += "cardume ${q.x - s.cx},${q.y - s.cy} longe da beira" }
            if (s.tipo == "tesouro") for (q in s.pontos("cova")) if (m.groundAt(m.free(q.x, q.y)[0], m.free(q.x, q.y)[1]) in listOf(Ground.WATER, Ground.BRIDGE)) ruins += "cova na ponte ${q.x - s.cx},${q.y - s.cy}"
        }
        assertTrue(ruins.isEmpty(), ruins.joinToString("\n"))
    }

    @Test fun ninguem_sai_da_sala_nem_entra_andando() {
        for (s in Salas.todas) { val w = sala(s.tipo, 2); val p = w.players.getValue("p0"); assertTrue(s.tem(p.x, p.y)); w.roda(3.0)
            for (d in listOf("mv:9000:14000", "mv:0:0", "mv:33990:32390", "mv:-50000:99999", "mv:${s.x1}:${s.y1}", "mv:${s.x2}:${s.y2}", "mv:${s.cx}:26900", "trip:0", "vem")) { w.command("p0", d); w.roda(9.0) { w.command("p0", "dash:${if (it.toInt() % 2 == 0) 1 else -1}:${if (it.toInt() % 3 == 0) 1 else -1}") }; assertTrue(s.tem(p.x, p.y) && !m.isBlocked(p.x, p.y), "$d saiu: ${p.x - s.cx},${p.y - s.cy}") } }
        // da cidade para a sala também não há caminho
        val w = World(0L, 1, online = true); w.join(Profile.fresh("a", "Ana")); w.command("a", "mv:13000:31000"); w.roda(5.0); assertTrue(w.players.getValue("a").y < MAP_H)
    }

    @Test fun na_sala_nao_tem_briga_nem_zumbi_nem_missao() {
        for (s in Salas.todas) { val w = sala(s.tipo, 3); val p = w.players.getValue("p0"); val o = w.players.getValue("p1"); p.p["paz"] = 1; w.vale()
            val antes = o.hp; w.roda(150.0) { if ((it * 20).toInt() % 20 == 0) for (c in listOf("pvp:p1", "duelo:p1", "pw:0", "pw:1", "paz:1")) w.command("p0", c); o.x = p.x + 30; o.y = p.y }
            assertEquals(antes, o.hp); assertEquals(0, w.magias.size); assertEquals(0, w.shots.size); assertNull(w.duelos.de("p0")); assertTrue(w.enemies.all { it.k.brain == Brain.FUJAO }); assertTrue(w.survivors.isEmpty()); assertEquals(0L, p.p["stat:poderes"]); assertEquals(0L, p.p["stat:baus"])
            val f = w.foto("p0"); assertTrue("\"sala\":\"${s.tipo}\"" in f, f.take(200)) }
    }

    @Test fun uma_rodada_vem_atras_da_outra_sozinha() {
        for (s in Salas.todas) for (n in listOf(1, 12)) { val w = sala(s.tipo, n); var rodadas = 0; var antes = false; var vazio = 0.0
            w.roda(460.0) { val v = w.eventos.agora?.valendo == true; if (v && !antes) rodadas++; antes = v; if (w.eventos.agora == null) vazio += 0.05 }
            assertTrue(rodadas >= 3, "${s.tipo} com $n: $rodadas rodadas"); assertTrue(vazio < 40, "tempo parado: $vazio") }
    }

    @Test fun pesqueiro_cardume_rende_mais_e_o_dourado_vale_em_dobro() {
        val w = sala("pescaria", 2); val p = w.players.getValue("p0"); w.vale(); w.roda(5.0); val e = w.eventos.agora!!; assertTrue(e.cardumes.size >= 2, "${e.cardumes.size}"); assertTrue("cardume" in w.foto("p0"))
        fun pesca(ate: Double): Int { val era = (e.pontos["p0"] ?: 0.0).toInt(); var n = 0; while (e.dura - e.t > ate) { if (p.linha == null) w.command("p0", "usa") else if (p.linha!!.janela > 0) { w.command("p0", "usa"); n++ }; w.tick(0.05, w.now + 50); if (w.eventos.agora !== e) break; val c = e.cardumes.maxByOrNull { if (it.ouro) 1 else 0 }; if (p.linha == null && c != null && w.eventos.cardumeDe(p) == null) for (k in 0 until 300) { val a = k * 0.21; val d = 60 + k * 1.1; val x = c.x + kotlin.math.cos(a) * d; val y = c.y + kotlin.math.sin(a) * d; if (!m.isBlocked(x, y)) { p.vai(x, y); if (w.brinca.acao(p)?.id == "pesca") break } } }; assertTrue(n > 4, "fisgou só $n"); return (e.pontos["p0"] ?: 0.0).toInt() - era }
        val a = pesca(Eventos.FINAL + 0.5); w.roda(1.0); assertTrue(e.fimPerto); assertEquals(1, e.cardumes.count { it.ouro }); assertEquals(1, e.cardumes.size); val b = pesca(0.5); assertTrue(a > 20 && b > 8, "normal $a, dourado $b")
        w.roda(2.0); assertNull(w.eventos.agora); assertTrue(p.p["coins"] > 0); assertTrue(w.eventos.coisas.isEmpty(), "cardume ficou depois da rodada"); assertEquals(1L, p.p["stat:vitorias"])
    }

    @Test fun larapio_apanha_so_de_perto_vai_para_a_cela_e_vem_outro_mais_rapido() {
        val w = sala("ladrao", 1); val p = w.players.getValue("p0"); p.p["level"] = 300; w.vale(); val e = w.eventos.agora!!; w.roda(0.2); assertEquals(1, e.bichos.size); val i = e.bichos[0]
        p.vai(i.x + 600, i.y); val v = i.hp; w.roda(0.3); assertEquals(v, i.hp, "apanhou de longe")
        var presos = 0; w.roda(60.0) { val b = e.bichos.firstOrNull(); if (b != null) { p.x = b.x + 40; p.y = b.y; p.path = emptyList() }; if (e.presos > presos) { assertEquals(presos + 1, e.presos); presos = e.presos } }
        assertTrue(presos in 4..12, "presos $presos"); assertEquals(minOf(5, presos), w.eventos.coisas.count { it.tipo == "preso" }); assertTrue("\"presos\":$presos" in w.foto("p0")); assertTrue((e.pontos["p0"] ?: 0.0) >= presos * 11)
    }

    @Test fun larapio_encurralado_foge_pelo_bueiro() {
        val s = Salas.de("ladrao")!!; val w = sala("ladrao", 1); val p = w.players.getValue("p0"); w.vale(); w.roda(0.1); val i = w.eventos.agora!!.bichos[0]; val b = s.pontos("bueiro")[0]
        i.cd = 0.0; i.x = b.x; i.y = b.y; p.vai(b.x + 200, b.y); w.tick(0.05, w.now + 50); assertTrue(perto(i.x, i.y, b.x, b.y) > 400, "não pulou"); assertTrue(s.pontos("bueiro").any { perto(i.x, i.y, it.x, it.y) < 60 }); assertTrue(perto(i.x, i.y, p.x, p.y) > 600)
        val x = i.x; i.cd = 0.0; val c = s.pontos("bueiro")[1]; i.x = c.x; i.y = c.y; p.vai(s.cx, s.cy + 1500); w.tick(0.05, w.now + 50); assertTrue(perto(i.x, i.y, c.x, c.y) < 200 || x == i.x, "pulou sem ninguém perto")
    }

    @Test fun com_mais_gente_sai_mais_larapio() { for ((n, q) in listOf(1 to 1, 3 to 1, 4 to 2, 8 to 3, 12 to 4)) { val w = sala("ladrao", n); w.vale(); w.roda(0.2); assertEquals(q, w.eventos.agora!!.bichos.size, "$n pessoas") } }

    @Test fun larapio_nunca_sai_da_sala_nem_fica_preso_no_lugar() {
        val s = Salas.de("ladrao")!!; var parado = 0.0; for (seed in 1..4) { val w = sala("ladrao", 4, seed); w.vale(); val l = w.players.values.toList(); var ux = 0.0; var uy = 0.0; var conta = 0.0
            w.roda(100.0) { t -> val b = w.eventos.agora?.bichos?.firstOrNull() ?: return@roda; assertTrue(s.tem(b.x, b.y) && !m.isBlocked(b.x, b.y), "semente $seed, $t s: ${b.x - s.cx},${b.y - s.cy} dentro=${s.tem(b.x, b.y)} empurrao=${b.kx},${b.ky} caminho=${b.path.size}"); if (((t * 20).toInt()) % 10 == 0) l.forEachIndexed { k, p -> w.command(p.id, "mv:${b.x + k * 40 - 60}:${b.y}") }; if (hypot(b.x - ux, b.y - uy) < 1) conta += 0.05 else conta = 0.0; parado = maxOf(parado, conta); ux = b.x; uy = b.y } }
        assertTrue(parado < 2.0, "parou $parado s")
    }

    @Test fun tesouro_quente_frio_papagaio_e_acaba_quando_acham_tudo() {
        val w = sala("tesouro", 3); val p = w.players.getValue("p0"); w.vale(); val e = w.eventos.agora!!; assertEquals(9, e.covas.size); assertNull(w.eventos.alvo(p)); assertTrue("\"faltam\":9" in w.foto("p0"))
        val c = e.covas[0]; p.vai(c[0], c[1]); assertTrue("FERVENDO" in w.foto("p0")); w.command("p0", "usa"); w.roda(1.3); assertEquals(8, e.covas.size); assertEquals(1, e.pontos["p0"]!!.toInt())
        w.roda(e.dura - e.t - Eventos.FINAL + 0.5); assertTrue(e.fimPerto); w.players.getValue("p1").vai(Salas.de("tesouro")!!.cx, Salas.de("tesouro")!!.cy + 860); assertNotNull(w.eventos.alvo(w.players.getValue("p1")))
        while (e.covas.isNotEmpty()) { val q = e.covas[0]; p.vai(q[0], q[1]); w.command("p0", "usa"); w.roda(1.2) }; assertEquals(17, e.pontos["p0"]!!.toInt()); w.roda(0.2); assertNull(w.eventos.agora, "acabou o tesouro e a rodada continuou")
        w.vale(); assertTrue(w.eventos.agora !== e)
    }

    @Test fun correr_na_sala_e_igual_para_todo_mundo() {
        val w = sala("ladrao", 2); val a = w.players.getValue("p0"); val b = w.players.getValue("p1"); b.p["upg:pernas"] = 40; val c = Salas.de("ladrao")!!; a.vai(c.cx - 600, c.cy + 1230); b.vai(c.cx - 600, c.cy + 1230)
        w.command("p0", "mv:${c.cx + 600}:${c.cy + 1230}"); w.command("p1", "mv:${c.cx + 600}:${c.cy + 1230}"); w.roda(2.0); assertTrue(kotlin.math.abs(a.x - b.x) < 2, "${a.x} ${b.x}")
    }

    @Test fun amigo_chega_do_lado_de_quem_chamou() { val w = sala("pescaria", 1); w.roda(1.0); val p = w.players.getValue("p0"); p.vai(Salas.de("pescaria")!!.cx + 1500, Salas.de("pescaria")!!.cy + 300); assertTrue(w.join(Profile.fresh("z", "Zeca"), "p0")); w.roda(4.0); val z = w.players.getValue("z"); assertTrue(perto(z.x, z.y, p.x, p.y) < 420 && !m.isBlocked(z.x, z.y)) }

    @Test fun sala_vazia_recomeca_do_zero_para_quem_chega() { val w = sala("tesouro", 1); w.vale(); w.leave("p0"); w.roda(2.0); assertNull(w.eventos.agora); w.join(Profile.fresh("b", "Bia")); w.vale(); assertEquals(7, w.eventos.agora!!.covas.size) }
}
