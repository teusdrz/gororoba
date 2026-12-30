package br.com.gororoba.core

import kotlin.math.abs
import kotlin.math.hypot
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** A Vila Panela tem que ser boa de andar: nada preso, nada invisível, tudo alcançável. */
class VilaTest {
    private val m = City.map; private val v = VilaPanela; private val c = CELL
    private val cols = (m.width / c).toInt(); private val rows = (m.height / c).toInt()
    /** Tudo a que se chega andando a partir da praça, sem subir em nada. */
    private val chao: BooleanArray by lazy { val ok = BooleanArray(cols * rows); val fila = ArrayDeque<Int>(); val s = ((v.Y + 60) / c).toInt() * cols + (v.X / c).toInt(); ok[s] = true; fila += s
        while (fila.isNotEmpty()) { val q = fila.removeFirst(); val x = q % cols; val y = q / cols; for ((dx, dy) in listOf(1 to 0, -1 to 0, 0 to 1, 0 to -1)) { val a = x + dx; val b = y + dy; if (a !in 0 until cols || b !in 0 until rows) continue; val n = b * cols + a; if (ok[n] || m.isBlocked((a + 0.5) * c, (b + 0.5) * c)) continue; ok[n] = true; fila += n } }; ok }
    private fun chega(x: Double, y: Double, raio: Double = 60.0): Boolean { for (dy in -1..1) for (dx in -1..1) { val px = x + dx * raio; val py = y + dy * raio; if (px > 0 && py > 0 && px < m.width && py < m.height && chao[(py / c).toInt() * cols + (px / c).toInt()]) return true }; return false }

    @Test fun bausDoChaoSaoAlcancaveis() { val presos = m.chests.filter { it.level == 0 && !chega(it.x, it.y) }; assertEquals(emptyList(), presos.map { "${it.x.toInt()},${it.y.toInt()}" }) }
    @Test fun todaCasaDaVilaTemEscadaEBauNoTelhado() { for (b in m.buildings.filter { it.style.startsWith("c_") }) { assertTrue(chega(b.ladderX, b.y + 46, 20.0), "escada presa: ${b.style}"); assertTrue(m.chests.any { it.level == b.id + 1 }, "sem baú: ${b.style}"); val w = m.walk(v.X, v.Y + 60, b.x + b.w / 2, b.y - b.d / 2, 400_000); assertTrue(w.isNotEmpty(), "sem caminho: ${b.style}") } }
    @Test fun ruasPontesESalasLivres() { val ruins = ArrayList<String>(); for (r in v.ruas + v.portoes) for (p in r) if (!chega(p[0], p[1], 30.0)) ruins += "rua ${p[0].toInt()},${p[1].toInt()}"; for (p in v.pontes) for (k in -4..4) { val t = k / 9.0; val x = p.x + (if (p.w > p.h) t * p.w else 0.0); val y = p.y + (if (p.w > p.h) 0.0 else t * p.h); if (m.isBlocked(x, y)) ruins += "ponte ${p.tipo} $k" }; for (s in v.salas) if (!chega(s.x, s.y + 20)) ruins += s.tipo; if (!chega(v.ARENA_X - 200, v.ARENA_Y + 60)) ruins += "arena"; assertEquals(emptyList<String>(), ruins) }
    @Test fun arenaTemQuatroEntradas() { for ((dx, dy) in listOf(1 to 0, -1 to 0, 0 to 1, 0 to -1)) for (k in 380..620 step 20) assertTrue(!m.isBlocked(v.ARENA_X + dx * k, v.ARENA_Y + dy * k), "entrada $dx,$dy fechada em $k") }
    @Test fun nadaNasceDentroDeParede() { for (q in m.spots) assertTrue(!m.isBlocked(q[0], q[1]), "ponto preso ${q[0]},${q[1]}"); for (b in m.bases) assertTrue(!m.isBlocked(b.x, b.y + 40), "base presa ${b.name}") }
    @Test fun semParedeInvisivelNemPecaSemLugar() { assertTrue(m.things.none { it.kind == "ponte" }); val vila = m.things.filter { v.dentro(it.x, it.y) }; assertTrue(vila.size > 300)
        val soltas = ArrayList<String>(); for (y in 0 until rows) for (x in 0 until cols) { val px = (x + 0.5) * c; val py = (y + 0.5) * c; if (!v.dentro(px, py) || !m.isBlocked(px, py) || m.groundAt(px, py) == Ground.WATER) continue
            val perto = m.buildings.any { px > it.x - 30 && px < it.x + it.w + 30 && py > it.y - it.d - 30 && py < it.y + 30 } || v.salas.any { abs(px - it.x) < it.w / 2 + 20 && abs(py - it.y) < it.d / 2 + 20 } || (px in v.X - 440..v.X - 140 && py in v.Y - 200..v.Y - 90) || hypot(px - v.X - 170, py - v.Y + 60) < 70 || vila.any { hypot(it.x - px, it.y - 8 - py) < when (it.kind) { "panelao" -> 290.0; "filtro" -> 230.0; "lataMolho" -> 330.0; "coreto" -> 250.0; "portal" -> 260.0; "varal", "linguica", "moinho" -> 140.0; "cercah", "cercav", "lata_sardinha" -> 115.0; else -> 92.0 } }
            if (!perto) soltas += "${px.toInt()},${py.toInt()}" }; assertEquals(emptyList<String>(), soltas) }
    @Test fun bairrosComUmaLetraCada() { val j = m.toJson(); val r = j.substringAfter("\"regions\":\"").substringBefore('"'); assertEquals((m.width / 200).toInt() * (m.height / 200).toInt(), r.length) }
    @Test fun telhadoRedondoSegura() { for (b in m.buildings.filter { it.style.startsWith("c_") }) for (dx in listOf(-900.0, 0.0, 900.0)) for (dy in listOf(-900.0, 0.0, 900.0)) { val p = m.clampRoof(b.id + 1, b.x + b.w / 2 + dx, b.y - b.d / 2 + dy); assertTrue(p[0] > b.x && p[0] < b.x + b.w && p[1] < b.y && p[1] > b.y - b.d, b.style) } }
}
