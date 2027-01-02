package br.com.gororoba.core

import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.random.Random

const val CELL = 50
const val MAP_W = 34000
const val MAP_H = 27000
/** Embaixo da cidade ficam os mapas das salas de dinâmica. Ninguém vai de um para o outro a pé. */
const val MAP_TOTAL = 32400

/** Chão: 0 mato, 1 estrada, 2 água, 3 plantação, 4 praça, 5 areia, 6 ponte. */
object Ground { const val GRASS = 0; const val ROAD = 1; const val WATER = 2; const val FIELD = 3; const val PLAZA = 4; const val SAND = 5; const val BRIDGE = 6 }

/** `delta` é o quanto os inimigos do bairro passam do nível de quem chega. */
class District(val id: Int, val name: String, val x: Double, val y: Double, val delta: Int)
/** Retângulo no chão: x..x+w por y-d..y (y é a frente, virada para a câmera). h é a altura do telhado. */
class Building(val id: Int, val district: Int, val x: Double, val y: Double, val w: Double, val d: Double, val h: Double, val style: String, val ladderX: Double, val variant: Int)
class Thing(val kind: String, val x: Double, val y: Double, val variant: Int, val scale: Double)
class Chest(val id: Int, val x: Double, val y: Double, val z: Double, val kind: String, val level: Int)
class Base(val id: Int, val x: Double, val y: Double, val name: String, val npc: String)

enum class Move { WALK, LADDER, DROP }
class Waypoint(val x: Double, val y: Double, val z: Double, val move: Move, val level: Int)

/**
 * Mundo aberto visto de cima, sempre igual para todo mundo (semente fixa).
 * x cresce para a direita, y para baixo (perto da câmera) e z é a altura.
 * Nível 0 é o chão; nível n+1 é o telhado do prédio n.
 * As plantas são feitas à mão (VilaPanela, Bairros e Mundo); só a mata entre elas é sorteada.
 */
class CityMap(seed: Int = 2026) {
    val width = MAP_W.toDouble(); val height = MAP_H.toDouble()
    private val cols = MAP_W / CELL; private val rows = MAP_TOTAL / CELL; private val daCidade = MAP_H / CELL
    val districts = listOf("Vila Panela" to 0, "Feira Livre" to 0, "Centro Frito" to 2, "Praia do Caldo" to 2, "Parque Abacaxi" to 3, "Morro do Queijo" to 4, "Shopping Mofo" to 5, "Fábrica Gororoba" to 6, "Castelo do Caldeirão" to 7, "Montanhas Geladas" to 8, "Cratera Viva" to 9, "Jardim Proibido" to 7, "Cemitério dos Temperos" to 10)
        .mapIndexed { i, (nome, delta) -> val p = if (i == 0) null else Bairros.plantas[i - 1]; District(i, nome, p?.x ?: VilaPanela.X, p?.y ?: VilaPanela.Y, delta) }
    private val ground = ByteArray(cols * rows)
    private val blocked = BooleanArray(cols * rows)
    val buildings = ArrayList<Building>(); val things = ArrayList<Thing>(); val chests = ArrayList<Chest>()
    val bases = districts.zip(listOf("marmita", "linha", "bipe", "parafuso", "marmita", "linha", "bipe", "parafuso", "parafuso", "marmita", "linha", "bipe", "parafuso")) { d, npc -> Base(d.id, d.x, d.y, "Base ${d.name}", npc) }
    val roads = ArrayList<List<DoubleArray>>(); val shore = Mundo.costa; val river = Mundo.rio
    private val plantas = Bairros.plantas + Mundo.cantinhos
    internal val pisos = ArrayList<VilaPanela.Piso>()
    /** Lagoas e valetas já com a curva pronta, e os chãos que agem em quem pisa. */
    internal val aguas = ArrayList<Planta.Agua>(); internal val zonas = Bairros.plantas.flatMap { it.zonas }
    /** Lugares das brincadeiras de um bairro, na ordem da planta. */
    internal fun pontos(bairro: Int, nome: String) = if (bairro == 0) emptyList() else Bairros.plantas[bairro - 1].pontos.filter { it.nome == nome }
    /** Peças que têm só dois pés: dá para passar pelo meio. */
    private val vaoDoArco = mapOf("g_portal" to 200.0, "_largada" to 150.0, "g_prensa" to 130.0, "g_garra" to 190.0)
    /** Lugares abertos onde sobreviventes e tesouros podem aparecer. */
    val spots = ArrayList<DoubleArray>()

    private fun ci(x: Double, y: Double): Int { val c = (x / CELL).toInt(); val r = (y / CELL).toInt(); return if (x < 0 || y < 0 || c >= cols || r >= rows) -1 else r * cols + c }
    fun groundAt(x: Double, y: Double): Int { val i = ci(x, y); return if (i < 0) Ground.WATER else ground[i].toInt() }
    fun isBlocked(x: Double, y: Double): Boolean { val i = ci(x, y); return i < 0 || blocked[i] }

    private fun hash(x: Int, y: Int, s: Int): Double { var h = x * 374761393 + y * 668265263 + s * 1274126177; h = (h xor (h ushr 13)) * 1274126177; return ((h xor (h ushr 16)) and 0x7fffffff) / 2147483647.0 }
    /** Ruído suave de 0 a 1. */
    fun noise(x: Double, y: Double, size: Double, s: Int): Double {
        val fx = x / size; val fy = y / size; val ix = kotlin.math.floor(fx).toInt(); val iy = kotlin.math.floor(fy).toInt(); var u = fx - ix; var v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
        val a = hash(ix, iy, s); val b = hash(ix + 1, iy, s); val c = hash(ix, iy + 1, s); val d = hash(ix + 1, iy + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
    }
    fun districtAt(x: Double, y: Double): Int {
        if (VilaPanela.dentro(x, y, 0.97)) return 0
        for (p in Bairros.plantas) if (abs(x - p.x) < p.rx && abs(y - p.y) < p.ry && p.dentro(x, y, 0.97)) return p.id
        val wx = x + (noise(x, y, 1500.0, 5) - 0.5) * 1700; val wy = y + (noise(x, y, 1500.0, 6) - 0.5) * 1700; var best = 0; var bd = Double.MAX_VALUE
        for (d in districts) { val q = hypot(wx - d.x, (wy - d.y) * 0.72); if (q < bd) { bd = q; best = d.id } }; return best
    }
    fun nearestBase(x: Double, y: Double) = bases.minByOrNull { hypot(it.x - x, it.y - y) }!!

    private fun stamp(x: Double, y: Double, r: Double, f: (Int) -> Unit) { val n = (r / CELL).toInt() + 1; val c0 = (x / CELL).toInt(); val r0 = (y / CELL).toInt(); for (r1 in r0 - n..r0 + n) for (c1 in c0 - n..c0 + n) if (r1 in 0 until rows && c1 in 0 until cols && hypot((c1 + 0.5) * CELL - x, (r1 + 0.5) * CELL - y) <= r) f(r1 * cols + c1) }
    private fun rect(x1: Double, y1: Double, x2: Double, y2: Double, f: (Int) -> Unit) { for (r in max(0, (y1 / CELL).toInt())..min(rows - 1, ((y2 - 0.01) / CELL).toInt())) for (c in max(0, (x1 / CELL).toInt())..min(cols - 1, ((x2 - 0.01) / CELL).toInt())) f(r * cols + c) }

    init {
        for (i in daCidade * cols until ground.size) ground[i] = Ground.WATER.toByte()
        // mar e rio
        for (q in 0 until daCidade) for (c in 0 until min(cols, 8200 / CELL)) { val d = daCosta((c + 0.5) * CELL, (q + 0.5) * CELL); val i = q * cols + c; if (d < 0) ground[i] = Ground.WATER.toByte() else if (d < 330 || (d < 700 && c * CELL < 5600 && q * CELL < 18000)) ground[i] = Ground.SAND.toByte() }
        curva(river).let { p -> for (k in 0 until p.size - 1) for (q in 0..2) stamp(p[k][0] + (p[k + 1][0] - p[k][0]) * q / 3, p[k][1] + (p[k + 1][1] - p[k][1]) * q / 3, 140.0) { ground[it] = Ground.WATER.toByte() } }
        for (i in ground.indices) if (ground[i].toInt() == Ground.WATER) blocked[i] = true
        vila(seed)
        for (p in plantas) terreno(p)
        for (p in Mundo.estradas) roads += suave(p)
        for (p in roads) asfalta(p)
        for (p in plantas) constroi(p)
        for (p in roads.drop(VilaPanela.portoes.size + VilaPanela.ruas.size) + Mundo.saidas) postes(p)
        for (b in bases.drop(1)) { stamp(b.x, b.y, 300.0) { blocked[it] = false }; rect(b.x - 430, b.y - 190, b.x - 150, b.y - 100) { blocked[it] = true }; stamp(b.x + 170, b.y - 60, 40.0) { blocked[it] = true } }
        for (b in buildings) stamp(b.ladderX, b.y + 46, 30.0) { if (ground[it].toInt() != Ground.WATER) blocked[it] = false }
        mata(Random(seed xor 0x3A7)); tudoAlcancavel()
        for (s in Salas.todas) sala(s)
    }

    /** Distância até a beira do mar: negativa dentro da água. */
    private fun daCosta(x: Double, y: Double): Double { val p = shore; var m = 1e18; var dentro = x < 0; var k = 0
        while (k < p.size - 1) { val a = p[k]; val b = p[k + 1]; val dx = b[0] - a[0]; val dy = b[1] - a[1]; val t = (((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)).coerceIn(0.0, 1.0); val ex = a[0] + dx * t - x; val ey = a[1] + dy * t - y; m = min(m, ex * ex + ey * ey); if ((a[0] > x) != (b[0] > x) && y > a[1] + (x - a[0]) / dx * dy) dentro = !dentro; k++ }
        return if (dentro) -sqrt(m) else sqrt(m) }

    /** Rua por cima da água vira ponte. */
    private fun asfalta(p: List<DoubleArray>) { for (k in 0 until p.size - 1) { val a = p[k]; val b = p[k + 1]; for (q in 0..3) stamp(a[0] + (b[0] - a[0]) * q / 4, a[1] + (b[1] - a[1]) * q / 4, 92.0) { if (VilaPanela.dentro((it % cols + 0.5) * CELL, (it / cols + 0.5) * CELL)) return@stamp; val g = ground[it].toInt(); ground[it] = (if (g == Ground.WATER || g == Ground.BRIDGE) Ground.BRIDGE else Ground.ROAD).toByte(); blocked[it] = false } } }
    private fun oval(x: Double, y: Double, rx: Double, ry: Double) = rect(x - rx, y - ry, x + rx, y + ry) { val dx = (it % cols + 0.5) * CELL - x; val dy = (it / cols + 0.5) * CELL - y; if ((dx / rx) * (dx / rx) + (dy / ry) * (dy / ry) <= 1) blocked[it] = true }

    /** Primeiro passe de uma planta: o que é pintado no chão. */
    private fun terreno(p: Planta) {
        for (q in p.pisos) { pisos += VilaPanela.Piso(q.tipo, q.x, q.y, q.w, q.h); val f = { i: Int -> if (ground[i].toInt() != Ground.WATER) ground[i] = Ground.PLAZA.toByte() }; if (q.h == 0.0) stamp(q.x, q.y, q.w, f) else rect(q.x, q.y, q.x + q.w, q.y + q.h, f) }
        for (q in p.zonas) { val f = { i: Int -> ground[i] = Ground.PLAZA.toByte() }; if (q.h == 0.0) stamp(q.x, q.y, q.w, f) else rect(q.x, q.y, q.x + q.w, q.y + q.h, f) }
        val molha = { i: Int -> ground[i] = Ground.WATER.toByte(); blocked[i] = true }
        for (q in p.aguas) if (q.larg < 0) { aguas += q; rect(p.x - Sala.LARGO, p.y - Sala.ALTO, p.x + Sala.LARGO, p.y + Sala.ALTO) { if (!naIlha(q, (it % cols + 0.5) * CELL, (it / cols + 0.5) * CELL)) molha(it) } } else if (q.pontos.size == 1) { val c = q.pontos[0]; aguas += q; rect(c[0] - q.rx, c[1] - q.ry, c[0] + q.rx, c[1] + q.ry) { val dx = ((it % cols + 0.5) * CELL - c[0]) / q.rx; val dy = ((it / cols + 0.5) * CELL - c[1]) / q.ry; if (dx * dx + dy * dy < 1) molha(it) } }
            else { val l = suave(q.pontos); aguas += Planta.Agua(q.tipo, q.larg, l); for (k in 0 until l.size - 1) for (t in 0..3) stamp(l[k][0] + (l[k + 1][0] - l[k][0]) * t / 4, l[k][1] + (l[k + 1][1] - l[k][1]) * t / 4, q.larg / 2 - 8, molha) }
        for (r in p.ruas) roads += suave(r)
    }

    /** Contorno torto das ilhas: a mesma conta está no desenho (app/src/art/chao-salas.ts). */
    private fun naIlha(q: Planta.Agua, x: Double, y: Double): Boolean { for (k in 0 until q.pontos.size - 1 step 2) { val c = q.pontos[k]; val r = q.pontos[k + 1]; val dx = (x - c[0]) / r[0]; val dy = (y - c[1]) / r[1]; val d = hypot(dx, dy); if (d < 0.001 || d < 1 + (noise(dx / d * 300 + c[0], dy / d * 300 + c[1], 200.0, 9) - 0.5) * 0.3) return true }; return false }

    /** Mapa de uma sala de dinâmica: nada daqui encosta na cidade. */
    private fun sala(s: Sala) {
        val p = s.planta; val m = Salas.mato.getValue(p.id); val r = Random(p.id * 977)
        rect(s.x1, s.y1, s.x2, s.y2) { val x = (it % cols + 0.5) * CELL; val y = (it / cols + 0.5) * CELL; ground[it] = Ground.GRASS.toByte(); blocked[it] = !s.ilha && !p.dentro(x, y, 0.97 + (noise(x, y, 340.0, 9) - 0.5) * 0.14) }
        val fechado = BooleanArray(blocked.size); if (!s.ilha) rect(s.x1, s.y1, s.x2, s.y2) { fechado[it] = blocked[it] }
        val antes = roads.size; val coisas = things.size; val casas = buildings.size; val chaos = pisos.size
        terreno(p); val ruas = roads.drop(antes); for (l in ruas) asfalta(l)
        for (q in p.pisos) if (q.tipo == "deque") stamp(q.x, q.y, q.w - 20) { ground[it] = Ground.BRIDGE.toByte(); blocked[it] = false }
        constroi(p); val feito = things.drop(coisas); val predios = buildings.drop(casas); val meus = pisos.drop(chaos)
        for (b in predios) stamp(b.ladderX, b.y + 46, 30.0) { blocked[it] = false }
        val novos = ArrayList<Thing>()
        fun rua(x: Double, y: Double, d: Double) = ruas.any { l -> (0 until l.size - 1).any { k -> val a = l[k]; val b = l[k + 1]; val dx = b[0] - a[0]; val dy = b[1] - a[1]; val t = (((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)).coerceIn(0.0, 1.0); hypot(a[0] + dx * t - x, a[1] + dy * t - y) < d } }
        fun piso(x: Double, y: Double, d: Double) = meus.any { hypot(x - it.x, y - it.y) < it.w + d }
        fun predio(x: Double, y: Double, d: Double) = predios.any { x > it.x - d && x < it.x + it.w + d && y > it.y - it.d - d && y < it.y + d + 90 }
        // postes dos dois lados das ruas
        for (l in ruas) { var lado = 1; for (k in 1 until l.size - 1 step 3) { val a = l[k]; val b = l[k + 1]; val n = hypot(b[0] - a[0], b[1] - a[1]); val x = a[0] - (b[1] - a[1]) / n * 132 * lado; val y = a[1] + (b[0] - a[0]) / n * 132 * lado; lado = -lado
            if (isBlocked(x, y) || groundAt(x, y) != Ground.GRASS || rua(x, y, 112.0) || piso(x, y, 20.0) || predio(x, y, 20.0) || feito.any { hypot(it.x - x, it.y - y) < 130 } || novos.any { hypot(it.x - x, it.y - y) < 330 }) continue
            novos += Thing(if (s.ilha) "${p.id}_tocha" else "${p.id}_poste", x, y, 0, 1.0); blocked[ci(x, y)] = true } }
        // mata fechada em volta, e moita, flor e pedra espalhadas por dentro
        var gy = s.y1 + 20; while (gy < s.y2 + 260) { var gx = s.x1 - 60; while (gx < s.x2 + 100) {
            val x = gx + r.nextInt(-46, 46); val y = gy + r.nextInt(-40, 40); gx += 148; val q = r.nextDouble(); val t = r.nextInt(1000); val e = 0.88 + r.nextDouble() * 0.28; val i = ci(x, y); if (i < 0) continue
            val fora = !s.tem(x, y) || fechado[i]
            if (!fora && (blocked[i] || ground[i].toInt() != Ground.GRASS) || ground[i].toInt() == Ground.WATER && s.tem(x, y) || s.ilha && !s.tem(x, y)) continue
            if (listOf(-70.0, 70.0).any { groundAt(x + it, y) == Ground.WATER && s.tem(x + it, y) || groundAt(x, y + it) == Ground.WATER && s.tem(x, y + it) } || rua(x, y, 124.0) || piso(x, y, 40.0) || predio(x, y, 34.0)) continue
            // de longe já se vê o salão: a fileira da frente da mata é baixa, e no lado de baixo nada tapa quem joga
            val tapa = (1..4).any { k -> val c = ci(x, y - k * 75.0); c >= 0 && s.tem(x, y - k * 75.0) && !fechado[c] }; val perto = feito.any { abs(it.x - x) < 120 && it.y - y in -150.0..60.0 }
            // a entrada aparece inteira: na frente dela só planta baixa
            val entrada = feito.any { it.kind.endsWith("g_portal") && abs(it.x - x) < 380 && y - it.y in -90.0..480.0 }
            val nome = if (fora && !tapa && !entrada && q < 0.9) m.arvores[t % m.arvores.size] else if (fora && q < 0.82) m.moitas[t % m.moitas.size] else if (!fora && !perto && q < 0.17) m.moitas[t % m.moitas.size] else if (!fora && !perto && q > 0.965) m.pedras[t % m.pedras.size]
                else if (s.ilha && !perto && q in 0.2..0.30 && feito.none { it.x > x - 240 && it.x < x + 240 && it.y > y - 420 && it.y < y + 60 } && predios.none { x > it.x - 130 && x < it.x + it.w + 130 && y > it.y && y < it.y + 440 }) m.arvores[t % m.arvores.size] else continue
            novos += Thing(nome, x, y, t % 9, e); if (!fora && (nome in m.arvores || nome in m.pedras)) stamp(x, y - 6, 29.0) { blocked[it] = true }
        }; gy += 128 }
        things += novos
    }
    /** Bairro de um pedaço do chão, contando as salas: o número da sala é o das peças dela. */
    private fun regiao(x: Double, y: Double) = if (y < height) districtAt(x, y) else Salas.todas.minByOrNull { abs(it.cx - x) }!!.planta.id

    /** Segundo passe: casas, salas, enfeites e baús. Cada desenho segura a passagem só onde encosta no chão. */
    private fun constroi(p: Planta) {
        for (q in p.casas) { val m = Moldes.casas.getValue(q.nome); val b = Building(buildings.size, p.id, q.x - m.w / 2, q.y, m.w, m.d, m.h, q.nome, q.x + m.escada, 0); buildings += b
            if (m.teto.reto) rect(b.x, b.y - b.d, b.x + b.w, b.y) { blocked[it] = true } else oval(q.x, q.y - m.d / 2, m.w / 2 + 12, m.d / 2 + 12)
            if (p.id > 12) continue; val c = clampRoof(b.id + 1, q.x - 46, q.y - m.d / 2 + 4); chest(c[0], c[1], b.h, "bau", b.id + 1) }
        for (q in p.salas) { val m = Moldes.salas.getValue(q.nome); val x1 = q.x - m.w / 2; val x2 = q.x + m.w / 2; val y1 = q.y - m.d / 2; val y2 = q.y + m.d / 2; rect(x1, y1, x2, y2) { ground[it] = Ground.PLAZA.toByte() }
            for (w in listOf(doubleArrayOf(x1, y1, x2, y1 + 50), doubleArrayOf(x1, y2 - 50, x2, y2), doubleArrayOf(x1, y1, x1 + 50, y2), doubleArrayOf(x2 - 50, y1, x2, y2))) rect(w[0], w[1], w[2], w[3]) { blocked[it] = true }; rect(q.x + m.vao1, y2 - 50, q.x + m.vao2, y2) { blocked[it] = false }
            for (z in listOf("_c", "_t", "_f")) things += Thing(q.nome + z, q.x, q.y, 0, 1.0); spots += doubleArrayOf(q.x, q.y + 10) }
        for (q in p.pecas) { things += Thing(q.nome, q.x, q.y, 0, q.s); val arco = vaoDoArco[q.nome.dropWhile { it.isDigit() }]; val pe = Moldes.pes[q.nome] ?: error("sem medida: ${q.nome}")
            when { arco != null -> for (s in listOf(-arco, arco)) stamp(q.x + s, q.y, 40.0) { blocked[it] = true }
                q.nome.endsWith("_sebe") -> rect(q.x - 75, q.y - 25, q.x + 75, q.y + 25) { blocked[it] = true }; q.nome.endsWith("_sebev") -> rect(q.x - 25, q.y - 75, q.x + 25, q.y + 75) { blocked[it] = true }
                q.nome == "3g_pier" -> rect(q.x - 100, q.y - 350, q.x + 100, q.y + 300) { ground[it] = Ground.BRIDGE.toByte(); blocked[it] = false }
                else -> { oval(q.x, q.y, max(28.0, pe[0] * q.s), max(28.0, pe[1] * q.s)); val i = ci(q.x, q.y); if (i >= 0) blocked[i] = true } } }
        for (q in p.soltas) { things += Thing(q.nome, q.x, q.y, 0, q.s); }
        for (q in p.baus) { val l = free(q.x, q.y); chest(l[0], l[1], 0.0, q.nome, 0) }
    }

    /** Postes de luz nos dois lados da rua, um de cada vez. */
    private fun postes(p: List<DoubleArray>) { var lado = 1; for (k in 2 until p.size - 2 step 3) { val a = p[k]; val b = p[k + 1]; val l = hypot(b[0] - a[0], b[1] - a[1]); val x = a[0] - (b[1] - a[1]) / l * 128 * lado; val y = a[1] + (b[0] - a[0]) / l * 128 * lado; lado = -lado
        if (VilaPanela.dentro(x, y) || isBlocked(x, y) || groundAt(x, y) != Ground.GRASS && groundAt(x, y) != Ground.SAND || ocupado(x, y, 30.0) || naRua(x, y, 105.0) || things.any { hypot(it.x - x, it.y - y) < (if (it.kind.endsWith("_poste") || it.kind == "lumi") 330.0 else 125.0) }) continue
        val d = districtAt(x, y); things += Thing(if (d == 0) "lumi" else "${d}_poste", x, y, 0, 1.0); val i = ci(x, y); if (i >= 0) blocked[i] = true } }
    private fun ocupado(x: Double, y: Double, m: Double) = buildings.any { x > it.x - m && x < it.x + it.w + m && y > it.y - it.d - m && y < it.y + m + 90 } || pisos.any { if (it.h == 0.0) hypot(x - it.x, y - it.y) < it.w + m else x > it.x - m && x < it.x + it.w + m && y > it.y - m && y < it.y + it.h + m }
    private fun naRua(x: Double, y: Double, m: Double) = roads.any { p -> (0 until p.size - 1).any { k -> val a = p[k]; val b = p[k + 1]; if (abs(a[0] - x) > m + 160 || abs(a[1] - y) > m + 160) return@any false; val l = (b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]); val t = (((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l).coerceIn(0.0, 1.0); hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y) < m } }

    /** Mata, moitas e pedras de cada bairro. Frente de casa, baú, placa e rua ficam sempre à vista. */
    private fun mata(r: Random) {
        val alto = BooleanArray(cols * rows); val baixo = BooleanArray(cols * rows); val nada: (Int) -> Unit = { alto[it] = true; baixo[it] = true }; val sol: (Int) -> Unit = { alto[it] = true }
        for (p in roads) for (k in 0 until p.size - 1) for (t in 0..2) { val x = p[k][0] + (p[k + 1][0] - p[k][0]) * t / 3; val y = p[k][1] + (p[k + 1][1] - p[k][1]) * t / 3; stamp(x, y, 150.0, sol); stamp(x, y, 112.0) { baixo[it] = true } }
        for (b in buildings) { rect(b.x - 115, b.y - b.d - 20, b.x + b.w + 115, b.y + 430, sol); rect(b.x - 30, b.y - b.d - 30, b.x + b.w + 30, b.y + 90) { baixo[it] = true } }
        for (p in plantas) { for (s in p.salas) { val m = Moldes.salas.getValue(s.nome); rect(s.x - m.w / 2 - 60, s.y - m.d / 2 - 20, s.x + m.w / 2 + 60, s.y + m.d / 2 + 470, sol); rect(s.x - m.w / 2 - 20, s.y - m.d / 2 - 20, s.x + m.w / 2 + 20, s.y + m.d / 2 + 120) { baixo[it] = true } }
            for (q in p.pecas + p.soltas) { val pe = Moldes.pes[q.nome]; val a = max(60, pe?.get(0) ?: 60) + 30.0; val b = max(40, pe?.get(1) ?: 40) + 20.0; val grande = "g_" in q.nome || q.nome == "4_placar"; val lado = max(a, 130.0) + (if (grande) 95 else 0); rect(q.x - lado, q.y - b - 20, q.x + lado, q.y + b + (if (grande) 330 else 230), sol); rect(q.x - a, q.y - b, q.x + a, q.y + b + 40) { baixo[it] = true } }
            for (q in p.pontos) stamp(q.x, q.y, max(q.r.coerceAtMost(450.0), 150.0), if (q.r > 1000) { _ -> } else nada) }
        for (q in pisos) if (q.h == 0.0) { stamp(q.x, q.y, q.w + 50, sol); stamp(q.x, q.y, q.w + 24) { baixo[it] = true } } else { rect(q.x - 50, q.y - 50, q.x + q.w + 50, q.y + q.h + 280, sol); rect(q.x - 24, q.y - 24, q.x + q.w + 24, q.y + q.h + 24) { baixo[it] = true } }
        for (q in chests) if (q.level == 0) { rect(q.x - 90, q.y - 30, q.x + 90, q.y + 260, sol); stamp(q.x, q.y, 60.0) { baixo[it] = true } }
        for (d in districts) { stamp(d.x - 300, d.y + 1150, 210.0, nada); stamp(d.x, d.y, 480.0, nada) }
        for (i in 0 until daCidade * cols) if (ground[i].toInt() == Ground.WATER) { val x = (i % cols + 0.5) * CELL; val y = (i / cols + 0.5) * CELL; stamp(x, y, 75.0, sol); baixo[i] = true }
        val passo = 172; var gy = 60.0
        while (gy < height - 40) { var gx = 60.0; while (gx < width - 40) {
            val x = gx + r.nextInt(-76, 76); val y = gy + r.nextInt(-76, 76); gx += passo; val q = r.nextDouble(); val t = r.nextInt(1000); val s = 0.88 + r.nextDouble() * 0.3; val i = ci(x, y); if (i < 0 || y >= height || VilaPanela.dentro(x, y)) continue
            if (ground[i].toInt() == Ground.WATER) { if (x < 8000 && y > 15000 && q < 0.05 && daCosta(x, y) < -260) things += Thing(Mundo.mar[t % Mundo.mar.size], x, y, 0, s); continue }
            if (blocked[i]) continue; val d = districtAt(x, y); val m = Bairros.mato[d]; val areia = ground[i].toInt() == Ground.SAND
            val centro = districts[d]; val beira = ((hypot(x - centro.x, y - centro.y) - 1500) / 1500).coerceIn(0.0, 1.0); val mata = (m?.denso ?: 0.34) * (0.25 + 0.75 * beira) * (0.35 + 1.3 * noise(x, y, 760.0, 71)) * (if (areia) 0.4 else 1.0)
            val arvore = q < mata; val moita = !arvore && q < mata + 0.13; val pedra = !arvore && !moita && q > 0.955
            if (arvore && !alto[i]) { things += Thing(if (areia && d != 3 && d != 11) "3_coqueiro" else m?.arvores?.let { it[t % it.size] } ?: VilaPanela.arvores[t % VilaPanela.arvores.size], x, y, t % 9, s); stamp(x, y - 6, 27.0) { blocked[it] = true }
                if (t < 45 && !isBlocked(x + 85, y + 25) && groundAt(x + 85, y + 25) == Ground.GRASS) chest(x + 85, y + 25, 0.0, listOf("bau", "caixa", "bau", "lixeira", "armario", "caixa", "bau", "geladeira")[t % 8], 0) }
            else if (moita && !baixo[i]) things += Thing(m?.moitas?.let { it[t % it.size] } ?: VilaPanela.moitas[t % VilaPanela.moitas.size], x, y, t % 9, s)
            else if (pedra && !baixo[i]) { things += Thing(m?.pedras?.let { it[t % it.size] } ?: VilaPanela.pedras[t % VilaPanela.pedras.size], x, y, t % 9, s); stamp(x, y - 6, 30.0) { blocked[it] = true } }
        }; gy += passo }
        for (p in roads) for (k in 9 until p.size - 4 step 14) spots += doubleArrayOf(p[k][0], p[k][1])
    }

    /** Curva suave passando por todos os pontos, com um ponto a cada 140 mais ou menos. */
    private fun suave(p: List<DoubleArray>): List<DoubleArray> { val out = ArrayList<DoubleArray>(); for (i in 0 until p.size - 1) { val a = p[max(0, i - 1)]; val b = p[i]; val c = p[i + 1]; val d = p[min(p.size - 1, i + 2)]; val n = max(1, (hypot(c[0] - b[0], c[1] - b[1]) / 140).toInt()); for (q in 0 until n) { val t = q.toDouble() / n; val t2 = t * t; val t3 = t2 * t; out += DoubleArray(2) { k -> 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3) } } }; out += p.last(); return out }

    /** A mesma curva que o desenho usa para rios e ruas. */
    private fun curva(p: List<DoubleArray>): List<DoubleArray> { val out = arrayListOf(p[0]); var a = p[0]; for (i in 1 until p.size - 1) { val b = doubleArrayOf((p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); for (k in 1..4) { val t = k / 4.0; val u = 1 - t; out += doubleArrayOf(u * u * a[0] + 2 * u * t * p[i][0] + t * t * b[0], u * u * a[1] + 2 * u * t * p[i][1] + t * t * b[1]) }; a = b }; out += p.last(); return out }

    /** Baú do chão a que ninguém chega andando e ponto preso dentro de parede vão para o lugar livre mais perto. */
    private fun tudoAlcancavel() { val ok = BooleanArray(cols * rows); val fila = IntArray(cols * rows); var a = 0; var b = 1; fila[0] = ci(VilaPanela.X, VilaPanela.Y + 60); ok[fila[0]] = true
        while (a < b) { val q = fila[a++]; val x = q % cols; for (n in intArrayOf(if (x > 0) q - 1 else -1, if (x < cols - 1) q + 1 else -1, q - cols, q + cols)) if (n >= 0 && n < ok.size && !ok[n] && !blocked[n]) { ok[n] = true; fila[b++] = n } }
        fun perto(x: Double, y: Double, folga: Int): DoubleArray? { var best: DoubleArray? = null; var bd = 1e9; val cx = (x / CELL).toInt(); val cy = (y / CELL).toInt(); for (dy in -folga..folga) for (dx in -folga..folga) { val px = cx + dx; val py = cy + dy; if (px < 0 || py < 0 || px >= cols || py >= rows || !ok[py * cols + px]) continue; val d = hypot((px + 0.5) * CELL - x, (py + 0.5) * CELL - y); if (d < bd) { bd = d; best = doubleArrayOf((px + 0.5) * CELL, (py + 0.5) * CELL) } }; return best }
        for (i in chests.indices) { val q = chests[i]; if (q.level != 0 || perto(q.x, q.y, 1) != null) continue; perto(q.x, q.y, 30)?.let { chests[i] = Chest(q.id, it[0], it[1], 0.0, q.kind, 0) } }
        for (i in spots.indices) { val q = spots[i]; val n = ci(q[0], q[1]); if (n < 0 || !ok[n]) perto(q[0], q[1], 30)?.let { spots[i] = it } } }

    /** Vila Panela, onde todo mundo começa. */
    private fun vila(seed: Int) {
        val v = VilaPanela; fun fora(x: Double, y: Double) = !v.dentro(x, y)
        // ruas: as dos portões seguem pela estrada que sai da vila
        v.portoes.forEachIndexed { i, rua -> roads += suave(rua + Mundo.saidas[i].take(2)) + suave(Mundo.saidas[i].drop(1)).drop(1) }; for (rua in v.ruas) roads += suave(rua)
        for (p in roads) for (k in 0 until p.size - 1) { val a = p[k]; val b = p[k + 1]; for (q in 0..3) stamp(a[0] + (b[0] - a[0]) * q / 4, a[1] + (b[1] - a[1]) * q / 4, 92.0) { if (!fora((it % cols + 0.5) * CELL, (it / cols + 0.5) * CELL) && ground[it].toInt() != Ground.WATER && ground[it].toInt() != Ground.BRIDGE) { ground[it] = Ground.ROAD.toByte(); blocked[it] = false } } }
        // pisos e pontes
        for (q in v.pisos) { pisos += q; val f = { i: Int -> if (ground[i].toInt() != Ground.WATER) ground[i] = Ground.PLAZA.toByte() }; if (q.h == 0.0) stamp(q.x, q.y, q.w, f) else rect(q.x, q.y, q.x + q.w, q.y + q.h, f) }
        for (q in v.pontes) { rect(q.x - q.w / 2, q.y - q.h / 2, q.x + q.w / 2, q.y + q.h / 2) { ground[it] = Ground.BRIDGE.toByte(); blocked[it] = false }; things += Thing(q.tipo, q.x, q.y, 0, 1.0); if (q.w > q.h) things += Thing(q.tipo + "_f", q.x, q.y, 0, 1.0) }
        // casas
        for (q in v.casas) { val b = Building(buildings.size, 0, q.x, q.y, q.w, q.d, q.h, q.estilo, q.x + q.w / 2 + q.escada, 0); buildings += b; val t = v.tetos.getValue(q.estilo); if (t.reto) rect(q.x, q.y - q.d, q.x + q.w, q.y) { blocked[it] = true } else oval(q.x + q.w / 2, q.y - q.d / 2, q.w / 2 + 12, q.d / 2 + 12); val c = clampRoof(b.id + 1, q.x + q.w / 2 - 46, q.y - q.d / 2 + 4); chest(c[0], c[1], b.h, "bau", b.id + 1) }
        // potes abertos
        for (q in v.salas) { rect(q.x - q.w / 2, q.y - q.d / 2, q.x + q.w / 2, q.y + q.d / 2) { ground[it] = Ground.PLAZA.toByte() }; val x1 = q.x - q.w / 2; val x2 = q.x + q.w / 2; val y1 = q.y - q.d / 2; val y2 = q.y + q.d / 2; for (w in listOf(doubleArrayOf(x1, y1, x2, y1 + 50), doubleArrayOf(x1, y2 - 50, x2, y2), doubleArrayOf(x1, y1, x1 + 50, y2), doubleArrayOf(x2 - 50, y1, x2, y2))) rect(w[0], w[1], w[2], w[3]) { blocked[it] = true }; for (w in q.vaos) rect(q.x + w[0], q.y + w[1], q.x + w[2], q.y + w[3]) { blocked[it] = false }
            for (z in listOf("_c", "_t", "_f")) things += Thing(q.tipo + z, q.x, q.y, 0, 1.0); for (z in q.baus) chest(q.x + z[0], q.y + z[1], 0.0, if (q.tipo == "r_geladeira") "geladeira" else "bau", 0); spots += doubleArrayOf(q.x, q.y + 10) }
        rect(6700.0, 12450.0, 6750.0, 12700.0) { blocked[it] = true }
        // arena: borda alta com quatro entradas
        for (i in v.borda.indices) { val q = v.naBorda(i); things += Thing("arena_b$i", q[0], q[1], 0, 1.0); stamp(q[0], q[1], 62.0) { blocked[it] = true } }
        for (q in listOf(0.0 to 1.0, 0.0 to -1.0, 1.0 to 0.0, -1.0 to 0.0)) stamp(v.ARENA_X + q.first * v.ARENA_R, v.ARENA_Y + q.second * v.ARENA_R, 72.0) { blocked[it] = false }
        rect(v.ARENA_X + 480, v.ARENA_Y - 60, v.ARENA_X + 1000, v.ARENA_Y + 60) { if (ground[it].toInt() != Ground.WATER) ground[it] = Ground.PLAZA.toByte() }; spots += doubleArrayOf(v.ARENA_X - 220, v.ARENA_Y + 60)
        // objetos
        for (q in v.pecas) { things += Thing(q.tipo, q.x, q.y, q.v, q.s); if (q.r > 0) stamp(q.x, q.y - 4, q.r) { blocked[it] = true }; if (q.tipo == "linguica") rect(q.x - 100, q.y - 25, q.x + 100, q.y + 25) { blocked[it] = true } }
        oval(v.X, 14010.0, 262.0, 222.0); oval(9720.0, 14280.0, 110.0, 100.0); oval(9720.0, 14320.0, 185.0, 140.0); oval(8570.0, 11950.0, 150.0, 90.0)
        for (k in 0 until 6) { val a = k * 1.0472 + 0.5236; stamp(7090 + kotlin.math.sin(a) * 212, 13080 + kotlin.math.cos(a) * 170, 30.0) { blocked[it] = true } }
        for ((x, y) in listOf(8950.0 to 13620.0, 8330.0 to 15840.0)) for (s in listOf(-104, 104)) stamp(x + s, y, 30.0) { blocked[it] = true }
        for (q in v.cercas) for (k in 0 until q[2]) { if (q[3] == 0) { val x = q[0] + k * 100.0; things += Thing("cercah", x, q[1].toDouble(), 0, 1.0); rect(x, q[1] - 24.0, x + 99, q[1] + 1.0) { blocked[it] = true } } else { val y = q[1] - k * 100.0; things += Thing("cercav", q[0].toDouble(), y, 0, 1.0); rect(q[0] - 10.0, y - 99, q[0] + 10.0, y) { blocked[it] = true } } }
        // portões do norte e do sul: arco por cima da rua
        for ((x, y) in listOf(portao(true), portao(false))) { things.removeAll { hypot(it.x - x, it.y - y) < 330 }; things += Thing("portal", x, y, 0, 1.0); for (s in listOf(-200, 200)) stamp(x + s, y, 40.0) { blocked[it] = true } }
        // baús no chão, para compensar os que saíram
        for (q in listOf(10530 to 12330, 6290 to 16170, 10480 to 16150, 8120 to 16930, 7800 to 16350, 9180 to 13520, 10960 to 13500, 11760 to 13650, 8240 to 14920, 6560 to 14240, 8860 to 12000, 10060 to 14900, 11640 to 15300, 9300 to 16150, 7300 to 15880, 6960 to 12960)) { val p = free(q.first.toDouble(), q.second.toDouble()); chest(p[0], p[1], 0.0, listOf("bau", "caixa", "bau", "lixeira")[chests.size % 4], 0) }
        for (q in listOf(9900 to 13560, 7700 to 14300, 11600 to 16100, 8000 to 13000)) spots += free(q.first.toDouble(), q.second.toDouble())
        // lampiões ao longo das ruas
        fun ocupado(x: Double, y: Double, m: Double) = buildings.any { x > it.x - m && x < it.x + it.w + m && y > it.y - it.d - m && y < it.y + m + 90 } || pisos.any { if (it.h == 0.0) hypot(x - it.x, y - it.y) < it.w + m else x > it.x - m && x < it.x + it.w + m && y > it.y - m && y < it.y + it.h + m }
        fun rua(x: Double, y: Double, m: Double) = roads.any { p -> p.any { hypot(it[0] - x, it[1] - y) < m + 60 } && (0 until p.size - 1).any { k -> val a = p[k]; val b = p[k + 1]; val l = (b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]); val t = (((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l).coerceIn(0.0, 1.0); hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y) < m } }
        for (p in roads) { var lado = 1; for (k in 3 until p.size - 2 step 3) { val a = p[k]; val b = p[k + 1]; val l = hypot(b[0] - a[0], b[1] - a[1]); val x = a[0] - (b[1] - a[1]) / l * 128 * lado; val y = a[1] + (b[0] - a[0]) / l * 128 * lado; lado = -lado; if (fora(x, y) || isBlocked(x, y) || groundAt(x, y) != Ground.GRASS || ocupado(x, y, 30.0) || rua(x, y, 105.0) || things.any { hypot(it.x - x, it.y - y) < (if (it.kind == "lumi") 330.0 else if (it.kind.startsWith("ponte")) 300.0 else 125.0) }) continue; things += Thing("lumi", x, y, 0, 1.0); stamp(x, y - 4, 22.0) { blocked[it] = true } } }
        // verduras: bosque nas bordas e do outro lado do rio, praça aberta no meio
        val r = Random(seed xor 0x50A)
        var gy = 11500.0; while (gy < 17700) { var gx = 6000.0; while (gx < 12000) {
            val x = gx + r.nextInt(-64, 64); val y = gy + r.nextInt(-64, 64); gx += 138; val q = r.nextDouble(); val t = r.nextInt(1000); val s = 0.86 + r.nextDouble() * 0.3; if (fora(x, y) || isBlocked(x, y) || groundAt(x, y) != Ground.GRASS) continue
            val beira = (hypot(x - v.X, (y - v.Y) * 0.96) - 1700) / 1300; val mata = (if (x < 7600 && y < 14600) 0.34 else if (x < 6700) 0.42 else 0.05 + 0.36 * beira.coerceIn(0.0, 1.0)) * (0.45 + 1.1 * noise(x, y, 520.0, 71))
            val alto = q < mata; val moita = !alto && q < mata + 0.17; val pedra = !alto && !moita && q > 0.945; if (!alto && !moita && !pedra) continue
            val m = if (alto) 40.0 else 14.0; if (ocupado(x, y, m) || rua(x, y, if (alto) 150.0 else 112.0)) continue
            // nada alto na frente de casa, placa ou baú: a vista fica livre
            if (alto && (buildings.any { x > it.x - 115 && x < it.x + it.w + 100 && y > it.y && y < it.y + 430 } || pisos.any { it.h > 0 && x > it.x - 40 && x < it.x + it.w + 40 && y > it.y && y < it.y + it.h + 300 } || v.salas.any { abs(it.x - x) < it.w / 2 + 60 && y > it.y && y < it.y + it.d / 2 + 470 } || chests.any { it.level == 0 && abs(it.x - x) < 90 && y > it.y - 30 && y < it.y + 260 } || things.any { it.kind != "lumi" && it.kind !in v.arvores && it.kind !in v.moitas && it.kind !in v.pedras && abs(it.x - x) < 130 && y > it.y - 60 && y < it.y + 280 })) continue
            if (listOf(-50.0, 50.0).any { groundAt(x + it, y) == Ground.WATER || groundAt(x, y + it) == Ground.WATER } && alto) continue
            things += Thing(if (alto) v.arvores[t % v.arvores.size] else if (moita) v.moitas[t % v.moitas.size] else v.pedras[t % v.pedras.size], x, y, t % 9, s); if (!moita) stamp(x, y - 6, if (alto) 27.0 else 30.0) { blocked[it] = true }
        }; gy += 138 }
        stamp(v.X, v.Y, 300.0) { blocked[it] = false }; rect(v.X - 430, v.Y - 190, v.X - 150, v.Y - 100) { blocked[it] = true }; stamp(v.X + 170, v.Y - 60, 40.0) { blocked[it] = true }
        for (q in v.casas) stamp(q.x + q.w / 2 + q.escada, q.y + 46, 30.0) { blocked[it] = false }
    }
    /** Onde a rua principal cruza a entrada da vila, em cima (norte) ou embaixo (sul). */
    private fun portao(norte: Boolean): Pair<Double, Double> { val y = if (norte) 11780.0 else 17420.0; val p = roads.flatten().filter { abs(it[0] - 9400) < 900 }.minByOrNull { abs(it[1] - y) }!!; return p[0] to p[1] }
    private fun chest(x: Double, y: Double, z: Double, kind: String, level: Int) { chests += Chest(chests.size, x, y, z, kind, level) }

    // ---------- alturas e telhados ----------
    private fun teto(estilo: String) = VilaPanela.tetos[estilo] ?: Moldes.casas[estilo]?.teto
    fun roof(level: Int) = buildings[level - 1]
    fun heightOf(level: Int) = if (level == 0) 0.0 else roof(level).h
    fun clampRoof(level: Int, x: Double, y: Double): DoubleArray { val b = roof(level); val t = teto(b.style)
        if (t != null) { val cx = b.x + b.w / 2; val cy = b.y - b.d / 2; var dx = x - cx; var dy = (y - cy).coerceIn(-min(t.cima, t.ry), min(t.baixo, t.ry)); if (t.reto) dx = dx.coerceIn(-t.rx, t.rx) else { val lim = t.rx * kotlin.math.sqrt(max(0.0, 1 - (dy / t.ry) * (dy / t.ry))); if (abs(dy) >= t.ry * 0.97) dy *= 0.97; dx = dx.coerceIn(-max(lim, t.rx * 0.2), max(lim, t.rx * 0.2)) }; return doubleArrayOf(cx + dx, cy + dy) }
        return doubleArrayOf(x.coerceIn(b.x + 26, b.x + b.w - 26), y.coerceIn(b.y - b.d + 34, b.y - 26)) }
    /** Toque na tela: prefere o telhado se o dedo caiu em cima dele. */
    fun levelAt(x: Double, y: Double, z: Double): Int = if (z <= 1) 0 else (buildings.firstOrNull { abs(it.h - z) < 2 && x in it.x..it.x + it.w && y in it.y - it.d..it.y }?.id ?: -1) + 1

    // ---------- caminhos ----------
    private val open = IntArray(cols * rows + 1); private val f = FloatArray(cols * rows); private val g = FloatArray(cols * rows); private val from = IntArray(cols * rows); private val seen = IntArray(cols * rows); private val shut = IntArray(cols * rows); private var turn = 0; private var size = 0
    private fun push(i: Int) { var c = size++; open[c] = i; while (c > 0) { val p = (c - 1) / 2; if (f[open[p]] <= f[open[c]]) break; val t = open[p]; open[p] = open[c]; open[c] = t; c = p } }
    private fun pop(): Int { val top = open[0]; open[0] = open[--size]; var c = 0; while (true) { var m = c; val l = 2 * c + 1; if (l < size && f[open[l]] < f[open[m]]) m = l; if (l + 1 < size && f[open[l + 1]] < f[open[m]]) m = l + 1; if (m == c) break; val t = open[m]; open[m] = open[c]; open[c] = t; c = m }; return top }

    fun clear(x1: Double, y1: Double, x2: Double, y2: Double): Boolean { val d = hypot(x2 - x1, y2 - y1); val n = (d / 18).toInt() + 1; for (k in 0..n) if (isBlocked(x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n)) return false; return true }
    fun free(x: Double, y: Double): DoubleArray {
        if (!isBlocked(x, y)) return doubleArrayOf(x, y)
        for (q in 1..40) { var best: DoubleArray? = null; var bd = Double.MAX_VALUE; for (dx in -q..q) for (dy in -q..q) { if (max(abs(dx), abs(dy)) != q) continue; val nx = ((x / CELL).toInt() + dx + 0.5) * CELL; val ny = ((y / CELL).toInt() + dy + 0.5) * CELL; if (!isBlocked(nx, ny)) { val d = hypot(nx - x, ny - y); if (d < bd) { bd = d; best = doubleArrayOf(nx, ny) } } }; if (best != null) return best }
        return doubleArrayOf(x, y)
    }
    /**
     * A* no chão. Se o destino estiver longe demais, vai até onde der. O rascunho da conta (g, f, from...) é um só para o
     * mapa inteiro, e várias salas usam o mesmo mapa ao mesmo tempo: por isso é uma busca por vez.
     */
    fun walk(x1: Double, y1: Double, x2: Double, y2: Double, limit: Int = 14000): List<DoubleArray> { val goal = free(x2, y2); return if (clear(x1, y1, goal[0], goal[1])) listOf(goal) else umPorVez(this) { busca(x1, y1, goal, limit) } }
    private fun busca(x1: Double, y1: Double, goal: DoubleArray, limit: Int): List<DoubleArray> {
        val st = free(x1, y1); val s = ci(st[0], st[1]); val e = ci(goal[0], goal[1]); if (s < 0 || e < 0) return emptyList()
        turn++; size = 0; g[s] = 0f; f[s] = 0f; from[s] = -1; seen[s] = turn; push(s); val ex = e % cols; val ey = e / cols; var best = s; var bh = Float.MAX_VALUE; var n = 0
        while (size > 0 && n < limit) { val c = pop(); if (shut[c] == turn) continue; shut[c] = turn; n++; val cx = c % cols; val cy = c / cols
            val hh = hypot((cx - ex).toFloat(), (cy - ey).toFloat()); if (hh < bh) { bh = hh; best = c }; if (c == e) break
            for (dy in -1..1) for (dx in -1..1) { if (dx == 0 && dy == 0) continue; val nx = cx + dx; val ny = cy + dy; if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue; val i = ny * cols + nx; if (blocked[i] || shut[i] == turn) continue; if (dx != 0 && dy != 0 && (blocked[cy * cols + nx] || blocked[ny * cols + cx])) continue
                val k = g[c] + (if (dx != 0 && dy != 0) 1.4142f else 1f) * (if (ground[i].toInt() == Ground.ROAD) 0.9f else 1f); if (seen[i] != turn || k < g[i]) { seen[i] = turn; g[i] = k; from[i] = c; f[i] = k + hypot((nx - ex).toFloat(), (ny - ey).toFloat()) * 0.98f; push(i) } } }
        val raw = ArrayList<DoubleArray>(); var c = best; while (c >= 0) { raw += doubleArrayOf((c % cols + 0.5) * CELL, (c / cols + 0.5) * CELL); c = from[c] }; raw.reverse(); if (best == e) raw += goal
        val out = ArrayList<DoubleArray>(); var px = st[0]; var py = st[1]; var i = 0
        while (i < raw.size) { var j = i; while (j + 1 < raw.size && j - i < 24 && clear(px, py, raw[j + 1][0], raw[j + 1][1])) j++; out += raw[j]; px = raw[j][0]; py = raw[j][1]; i = j + 1 }
        return out
    }
    fun ladderFoot(b: Building) = free(b.ladderX, b.y + 30)

    fun path(fl: Int, x: Double, y: Double, tl: Int, tx: Double, ty: Double, limit: Int = 14000): List<Waypoint> {
        val out = ArrayList<Waypoint>()
        if (fl == tl && fl > 0) { val p = clampRoof(fl, tx, ty); return listOf(Waypoint(p[0], p[1], roof(fl).h, Move.WALK, fl)) }
        var gx = x; var gy = y
        if (fl > 0) { val b = roof(fl); val ex = tx.coerceIn(b.x + 40, b.x + b.w - 40); val beira = if (teto(b.style) != null) clampRoof(fl, ex, b.y) else doubleArrayOf(ex, b.y - 14); out += Waypoint(beira[0], beira[1], b.h, Move.WALK, fl); val land = free(ex, b.y + 40); out += Waypoint(land[0], land[1], 0.0, Move.DROP, 0); gx = land[0]; gy = land[1] }
        if (tl == 0) { walk(gx, gy, tx, ty, limit).forEach { out += Waypoint(it[0], it[1], 0.0, Move.WALK, 0) }; return out }
        val b = roof(tl); val ft = ladderFoot(b); val w = walk(gx, gy, ft[0], ft[1], limit); if (w.isEmpty() || hypot(w.last()[0] - ft[0], w.last()[1] - ft[1]) > 60) return out + w.map { Waypoint(it[0], it[1], 0.0, Move.WALK, 0) }
        w.forEach { out += Waypoint(it[0], it[1], 0.0, Move.WALK, 0) }; val p = clampRoof(tl, tx, ty); val topo = if (teto(b.style) != null) clampRoof(tl, b.ladderX, b.y) else doubleArrayOf(b.ladderX, b.y - 30); out += Waypoint(topo[0], topo[1], b.h, Move.LADDER, tl); out += Waypoint(p[0], p[1], b.h, Move.WALK, tl); return out
    }

    fun toJson(): String = json {
        n("versao", Mundo.VERSAO); n("w", MAP_W); n("h", MAP_H); n("total", MAP_TOTAL); n("cell", CELL)
        arr("districts", districts) { obj { n("id", it.id); s("name", it.name); n("x", it.x); n("y", it.y) } }
        val sb = StringBuilder(); for (q in 0 until MAP_TOTAL / 200) for (c in 0 until MAP_W / 200) sb.append(regiao(c * 200.0 + 100, q * 200.0 + 100).toString(36)); s("regions", sb.toString())
        val gs = StringBuilder(); for (q in 0 until rows step 2) for (c in 0 until cols step 2) gs.append(ground[q * cols + c].toInt()); s("ground", gs.toString())
        arr("roads", roads) { p -> list { p.forEach { v(it[0].toInt()); v(it[1].toInt()) } } }
        key("river"); list { river.forEach { v(it[0].toInt()); v(it[1].toInt()) } }; key("shore"); list { shore.forEach { v(it[0].toInt()); v(it[1].toInt()) } }
        arr("buildings", buildings) { b -> obj { n("id", b.id); n("d", b.district); n("x", b.x); n("y", b.y); n("w", b.w); n("dep", b.d); n("h", b.h); s("st", b.style); n("lx", b.ladderX); n("v", b.variant) } }
        val kinds = things.map { it.kind }.distinct(); arr("kinds", kinds) { v(it) }; val ix = kinds.withIndex().associate { it.value to it.index }
        arr("things", things) { list { v(ix.getValue(it.kind)); v(it.x.toInt()); v(it.y.toInt()); v(it.variant); v(it.scale) } }
        arr("aguas", aguas) { q -> list { v(q.tipo); v(q.larg); v(q.rx); v(q.ry); q.pontos.forEach { v(it[0].toInt()); v(it[1].toInt()) } } }
        arr("zonas", zonas) { list { v(it.tipo); v(it.x); v(it.y); v(it.w); v(it.h); v(it.dx); v(it.dy) } }
        arr("pontos", Bairros.plantas.flatMap { p -> p.pontos.map { p.id to it } }) { (d, q) -> list { v(q.nome); v(d); v(q.x); v(q.y); v(q.r) } }
        arr("pisos", pisos) { list { v(it.tipo); v(it.x); v(it.y); v(it.w); v(it.h) } }
        arr("chests", chests) { list { v(it.x.toInt()); v(it.y.toInt()); v(it.z.toInt()); v(it.kind) } }
        arr("salas", Salas.todas) { q -> obj { s("tipo", q.tipo); s("nome", q.nome); n("id", q.planta.id); n("x1", q.x1); n("y1", q.y1); n("x2", q.x2); n("y2", q.y2) } }
        arr("bases", bases) { obj { n("id", it.id); n("x", it.x); n("y", it.y); s("name", it.name); s("npc", it.npc) } }
    }
}
