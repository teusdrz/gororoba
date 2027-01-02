package br.com.gororoba.core

import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.max
import kotlin.test.*

/** Os outros doze bairros, as estradas e os cantos do mapa: tudo com desenho, tudo alcançável e nada repetido. */
class BairrosTest {
    private val m = City.map; private val c = CELL; private val cols = (m.width / c).toInt(); private val rows = (m.height / c).toInt()
    private val chao: BooleanArray by lazy { val ok = BooleanArray(cols * rows); val fila = IntArray(cols * rows); var a = 0; var b = 1; fila[0] = ((VilaPanela.Y + 60) / c).toInt() * cols + (VilaPanela.X / c).toInt(); ok[fila[0]] = true
        while (a < b) { val q = fila[a++]; val x = q % cols; for (n in intArrayOf(if (x > 0) q - 1 else -1, if (x < cols - 1) q + 1 else -1, q - cols, q + cols)) if (n >= 0 && n < ok.size && !ok[n] && !m.isBlocked((n % cols + 0.5) * c, (n / cols + 0.5) * c)) { ok[n] = true; fila[b++] = n } }; ok }
    private fun chega(x: Double, y: Double, raio: Double = 60.0): Boolean { for (dy in -1..1) for (dx in -1..1) { val px = x + dx * raio; val py = y + dy * raio; if (px > 0 && py > 0 && px < m.width && py < m.height && chao[(py / c).toInt() * cols + (px / c).toInt()]) return true }; return false }

    @Test fun toda_casa_e_unica_tem_escada_e_se_chega_nela() {
        assertEquals(m.buildings.size, m.buildings.map { it.style }.toSet().size, "casa repetida"); assertTrue(m.buildings.size >= 150)
        for (d in 1..12) assertTrue(m.buildings.count { it.district == d } >= 8, "bairro $d com poucas casas")
        val cidade = m.buildings.filter { it.y < m.height }; val presas = cidade.filter { !chega(it.ladderX, it.y + 46, 30.0) }.map { it.style }; assertEquals(emptyList(), presas)
        for (b in cidade) assertTrue(m.chests.any { it.level == b.id + 1 }, "sem baú no telhado: ${b.style}")
    }
    @Test fun todo_lugar_de_brincadeira_e_alcancavel() { for (p in Bairros.plantas) for (q in p.pontos) assertTrue(chega(q.x, q.y, max(60.0, q.r * 0.8)), "${q.nome} do bairro ${p.id} preso em ${q.x.toInt()},${q.y.toInt()}") }
    @Test fun estradas_livres_de_ponta_a_ponta() { val ruins = ArrayList<String>(); for (r in m.roads) for (p in r) if (p[0] in 0.0..m.width && p[1] in 0.0..m.height && !chega(p[0], p[1], 45.0)) ruins += "${p[0].toInt()},${p[1].toInt()}"; assertEquals(emptyList(), ruins) }
    @Test fun lugar_dos_chefoes_e_livre() { for (d in m.districts.drop(1)) assertTrue(chega(d.x - 300, d.y + 1150, 40.0), "chefão sem lugar em ${d.name}") }
    @Test fun nenhuma_parede_invisivel() {
        val grade = HashMap<Int, ArrayList<Thing>>(); for (t in m.things) for (gy in ((t.y - 420) / 500).toInt()..((t.y + 420) / 500).toInt()) for (gx in ((t.x - 420) / 500).toInt()..((t.x + 420) / 500).toInt()) grade.getOrPut(gy * 100 + gx) { ArrayList() } += t
        val salas = Bairros.plantas.flatMap { it.salas }; val soltas = ArrayList<String>()
        for (y in 0 until rows) for (x in 0 until cols) { val px = (x + 0.5) * c; val py = (y + 0.5) * c; if (!m.isBlocked(px, py) || m.groundAt(px, py) == Ground.WATER || VilaPanela.dentro(px, py)) continue
            val perto = grade[(py / 500).toInt() * 100 + (px / 500).toInt()]?.any { val p = Moldes.pes[it.kind]; val a = (p?.get(0) ?: 40) * it.scale + 45; val b = (p?.get(1) ?: 40) * it.scale + 45; abs(it.x - px) < a && abs(it.y - py) < b } == true ||
                m.buildings.any { px > it.x - 45 && px < it.x + it.w + 45 && py > it.y - it.d - 45 && py < it.y + 45 } || salas.any { val s = Moldes.salas.getValue(it.nome); abs(px - it.x) < s.w / 2 + 45 && abs(py - it.y) < s.d / 2 + 45 } ||
                m.bases.any { (px > it.x - 480 && px < it.x - 100 && py > it.y - 240 && py < it.y - 50) || hypot(px - it.x - 170, py - it.y + 60) < 110 }
            if (!perto) soltas += "${px.toInt()},${py.toInt()}" }
        assertEquals(emptyList(), soltas.take(20), "${soltas.size} pedaços bloqueados sem nada desenhado")
    }
    @Test fun rio_mar_e_fosso_tem_travessia() { for (d in m.districts) assertTrue(m.path(0, VilaPanela.X, VilaPanela.Y + 60, 0, d.x, d.y + 60, 400_000).isNotEmpty(), "não se chega andando em ${d.name}") }
}
