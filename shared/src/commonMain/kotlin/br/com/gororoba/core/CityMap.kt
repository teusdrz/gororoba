package br.com.gororoba.core

import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.random.Random

const val CELL = 50
private const val CORE_MAP_W = 24000
private const val CORE_MAP_H = 20000
const val MAP_W = 34000
const val MAP_H = 27000

/** Chão: 0 mato, 1 estrada, 2 água, 3 plantação, 4 praça, 5 areia, 6 ponte. */
object Ground { const val GRASS = 0; const val ROAD = 1; const val WATER = 2; const val FIELD = 3; const val PLAZA = 4; const val SAND = 5; const val BRIDGE = 6 }

class District(val id: Int, val name: String, val x: Double, val y: Double, val delta: Int, val houses: Int, val floors: IntRange, val trees: Double, val styles: List<String>, val flora: List<String>, val props: List<String>)
/** Retângulo no chão: x..x+w por y-d..y (y é a frente, virada para a câmera). h é a altura do telhado. */
class Building(val id: Int, val district: Int, val x: Double, val y: Double, val w: Double, val d: Double, val h: Double, val style: String, val ladderX: Double, val variant: Int)
class Thing(val kind: String, val x: Double, val y: Double, val variant: Int, val scale: Double)
class Chest(val id: Int, val x: Double, val y: Double, val z: Double, val kind: String, val level: Int)
class Base(val id: Int, val x: Double, val y: Double, val name: String, val npc: String)
class Field(val x: Double, val y: Double, val w: Double, val h: Double)

enum class Move { WALK, LADDER, DROP }
class Waypoint(val x: Double, val y: Double, val z: Double, val move: Move, val level: Int)

/**
 * Mundo aberto visto de cima, sempre igual para todo mundo (semente fixa).
 * x cresce para a direita, y para baixo (perto da câmera) e z é a altura.
 * Nível 0 é o chão; nível n+1 é o telhado do prédio n.
 */
class CityMap(seed: Int = 2026) {
    val width = MAP_W.toDouble(); val height = MAP_H.toDouble()
    private val cols = MAP_W / CELL; private val rows = MAP_H / CELL
    val districts = ArrayList(listOf(
        District(0, "Vila Panela", 9000.0, 14600.0, 0, 16, 1..2, 0.34, listOf("casa", "casa", "celeiro"), listOf("redonda", "cipreste", "redonda", "arbusto"), listOf("poste", "placa", "banco", "barril", "carroca")),
        District(1, "Feira Livre", 15000.0, 14600.0, 0, 14, 1..2, 0.24, listOf("barraca", "casa", "loja"), listOf("redonda", "arbusto", "cipreste"), listOf("caixote", "barril", "carroca", "poste", "placa")),
        District(2, "Centro Frito", 9000.0, 5200.0, 2, 30, 2..3, 0.12, listOf("predio", "predio", "loja"), listOf("redonda", "seca", "arbusto"), listOf("carro", "poste", "hidrante", "banco", "placa")),
        District(3, "Praia do Caldo", 3000.0, 14300.0, 2, 9, 1..2, 0.16, listOf("quiosque", "casa"), listOf("coqueiro", "coqueiro", "arbusto"), listOf("guardasol", "prancha", "barril", "placa")),
        District(4, "Parque Abacaxi", 21000.0, 14600.0, 3, 10, 1..2, 0.28, listOf("tenda", "loja"), listOf("cerejeira", "redonda", "arbusto"), listOf("poste", "banco", "caixote", "placa")),
        District(5, "Morro do Queijo", 3000.0, 5000.0, 4, 11, 1..2, 0.56, listOf("casa", "celeiro"), listOf("redonda", "pinheiro", "cipreste", "pinheiro"), listOf("barril", "tora", "carroca", "placa")),
        District(6, "Shopping Mofo", 15000.0, 5200.0, 5, 16, 1..3, 0.42, listOf("loja", "predio"), listOf("salgueiro", "cogumelao", "arbusto", "seca"), listOf("carro", "caixote", "hidrante", "tambor")),
        District(7, "Fábrica Gororoba", 21000.0, 5200.0, 6, 20, 1..3, 0.14, listOf("fabrica", "fabrica", "predio"), listOf("seca", "seca", "arbusto"), listOf("tambor", "cano", "caixote", "poste")),
    ))
    private val ground = ByteArray(cols * rows)
    private val blocked = BooleanArray(cols * rows)
    val buildings = ArrayList<Building>(); val things = ArrayList<Thing>(); val chests = ArrayList<Chest>(); val bases = ArrayList<Base>()
    val roads = ArrayList<List<DoubleArray>>(); val fields = ArrayList<Field>(); val river: List<DoubleArray>; val shore: List<DoubleArray>
    val landmarks = ArrayList<Thing>()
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
        val wx = x + (noise(x, y, 1500.0, 5) - 0.5) * 1700; val wy = y + (noise(x, y, 1500.0, 6) - 0.5) * 1700; var best = 0; var bd = Double.MAX_VALUE
        val count = if (x < CORE_MAP_W && y < CORE_MAP_H) 8 else districts.size
        for (i in 0 until count) { val d = districts[i]; val q = hypot(wx - d.x, (wy - d.y) * 0.72); if (q < bd) { bd = q; best = d.id } }; return best
    }
    fun nearestBase(x: Double, y: Double) = bases.minByOrNull { hypot(it.x - x, it.y - y) }!!

    private fun stamp(x: Double, y: Double, r: Double, f: (Int) -> Unit) { val n = (r / CELL).toInt() + 1; val c0 = (x / CELL).toInt(); val r0 = (y / CELL).toInt(); for (r1 in r0 - n..r0 + n) for (c1 in c0 - n..c0 + n) if (r1 in 0 until rows && c1 in 0 until cols && hypot((c1 + 0.5) * CELL - x, (r1 + 0.5) * CELL - y) <= r) f(r1 * cols + c1) }
    private fun rect(x1: Double, y1: Double, x2: Double, y2: Double, f: (Int) -> Unit) { for (r in max(0, (y1 / CELL).toInt())..min(rows - 1, ((y2 - 0.01) / CELL).toInt())) for (c in max(0, (x1 / CELL).toInt())..min(cols - 1, ((x2 - 0.01) / CELL).toInt())) f(r * cols + c) }
    private fun line(x1: Double, y1: Double, x2: Double, y2: Double, wob: Double, s: Int): List<DoubleArray> { val len = hypot(x2 - x1, y2 - y1); val n = max(3, (len / 150).toInt()); val nx = -(y2 - y1) / len; val ny = (x2 - x1) / len; return (0..n).map { i -> val t = i.toDouble() / n; val fade = min(1.0, min(t, 1 - t) * 5); val o = ((noise(t * len, s * 77.0, 900.0, s) - 0.5) * 2 + (noise(t * len, s * 31.0, 330.0, s + 9) - 0.5) * 0.5) * wob * fade; doubleArrayOf(x1 + (x2 - x1) * t + nx * o, y1 + (y2 - y1) * t + ny * o) } }

    init {
        val r = Random(seed)
        val npcs = listOf("marmita", "linha", "bipe", "parafuso", "marmita", "linha", "bipe", "parafuso")
        for (d in districts) bases += Base(d.id, d.x, d.y, "Base ${d.name}", npcs[d.id])

        // Água: um rio que desce do norte e o mar no canto sudoeste.
        river = line(12300.0, -200.0, 6300.0, 19000.0, 1300.0, 3)
        shore = (0..40).map { i -> val x = i * 180.0; doubleArrayOf(x, 17700 + (noise(x, 1.0, 1400.0, 8) - 0.5) * 900 + max(0.0, x - 4300) * max(0.0, x - 4300) * 0.0005) }
        for (k in 0 until river.size - 1) { val a = river[k]; val b = river[k + 1]; for (q in 0..4) stamp(a[0] + (b[0] - a[0]) * q / 5, a[1] + (b[1] - a[1]) * q / 5, 150.0) { ground[it] = Ground.WATER.toByte() } }
        for (c in 0 until cols) { val x = (c + 0.5) * CELL; if (x > 7100) break; val k = min(39, (x / 180).toInt()); val sy = shore[k][1] + (shore[k + 1][1] - shore[k][1]) * (x / 180 - k); for (q in 0 until rows) { val y = (q + 0.5) * CELL; if (y > sy) ground[q * cols + c] = Ground.WATER.toByte() else if (y > sy - 650 && ground[q * cols + c].toInt() == 0) ground[q * cols + c] = Ground.SAND.toByte() } }

        // Estradas entre as bases e trilhas que levam a cantos escondidos.
        val links = listOf(0 to 1, 1 to 4, 0 to 2, 0 to 3, 2 to 6, 1 to 6, 5 to 2, 6 to 7, 3 to 5, 4 to 7)
        links.forEachIndexed { i, (a, b) -> roads += line(districts[a].x, districts[a].y, districts[b].x, districts[b].y, 900.0, 20 + i) }
        for (d in districts) for (k in 0 until 4) { val ang = (k * 90 + r.nextInt(20, 70)); val rad = ang * 0.0174533; val len = r.nextInt(1500, 2500); val x2 = (d.x + kotlin.math.cos(rad) * len).coerceIn(500.0, width - 500); val y2 = (d.y + kotlin.math.sin(rad) * len * 1.15).coerceIn(500.0, height - 700); if (groundAt(x2, y2) == Ground.WATER) continue; roads += line(d.x, d.y, x2, y2, 380.0, 60 + d.id * 5 + k); spots += doubleArrayOf(x2, y2) }
        for (p in roads) for (k in 0 until p.size - 1) { val a = p[k]; val b = p[k + 1]; for (q in 0..3) { val x = a[0] + (b[0] - a[0]) * q / 4; val y = a[1] + (b[1] - a[1]) * q / 4; stamp(x, y, 92.0) { ground[it] = (if (ground[it].toInt() == Ground.WATER || ground[it].toInt() == Ground.BRIDGE) Ground.BRIDGE else Ground.ROAD).toByte() } } }
        for (b in bases) stamp(b.x, b.y, 430.0) { ground[it] = Ground.PLAZA.toByte() }

        // Marcos: dá para saber onde você está só de olhar.
        val marks = listOf("arvorona" to (520 to -620), "tendona" to (-560 to -560), "fonte" to (0 to -720), "farol" to (-900 to 2100), "rodagigante" to (700 to -760), "moinho" to (620 to -640), "portal" to (-640 to -640), "caldeirao" to (640 to -800))
        marks.forEachIndexed { i, (k, o) -> val x = districts[i].x + o.first; val y = districts[i].y + o.second; val rr = if (k == "fonte") 150.0 else 190.0; stamp(x, y, 330.0) { if (ground[it].toInt() != Ground.WATER) ground[it] = Ground.PLAZA.toByte() }; stamp(x, y - rr * 0.35, rr) { blocked[it] = true }; landmarks += Thing(k, x, y, i, 1.0) }
        // Additional landmarks for core districts: bridges, gazebos, statues, wells
        val extraMarks = listOf(
            Triple("ponte", districts[0].x + 2200, districts[0].y - 1200), // bridge near Vila Panela
            Triple("coreto", districts[1].x - 400, districts[1].y + 600),  // gazebo at Feira Livre
            Triple("estatua", districts[2].x + 300, districts[2].y + 500), // statue in Centro Frito
            Triple("pocoartesiano", districts[5].x - 300, districts[5].y + 400), // well at Morro do Queijo
            Triple("mirante", districts[4].x + 600, districts[4].y - 1000), // viewpoint at Parque Abacaxi
            Triple("tanque", districts[7].x - 500, districts[7].y + 400), // tank at Fabrica Gororoba
            Triple("torre", districts[6].x + 800, districts[6].y - 500), // tower at Shopping Mofo
        )
        for ((kind, mx, my) in extraMarks) {
            val i = ci(mx, my); if (i < 0 || ground[i].toInt() == Ground.WATER) continue
            stamp(mx, my, 180.0) { if (ground[it].toInt() != Ground.WATER) ground[it] = Ground.PLAZA.toByte() }
            stamp(mx, my - 50, 100.0) { blocked[it] = true }
            landmarks += Thing(kind, mx, my, landmarks.size, 0.85)
            spots += doubleArrayOf(mx + 80, my + 80)
        }

        // Plantações cercadas, com aberturas.
        for ((d, fx, fy) in listOf(Triple(0, 1700, 900), Triple(0, -2100, -1500), Triple(1, 1500, -1500), Triple(1, -1300, 1700), Triple(5, 1500, 1500), Triple(5, -700, -1900), Triple(4, -1500, 1400), Triple(0, 600, 2300))) {
            val w = r.nextInt(18, 27) * 50.0; val h = r.nextInt(13, 19) * 50.0; val x = ((districts[d].x + fx) / 50).toInt() * 50.0; val y = ((districts[d].y + fy) / 50).toInt() * 50.0
            var ok = true; rect(x - 100, y - 100, x + w + 100, y + h + 100) { if (ground[it].toInt() != 0) ok = false }; if (!ok) continue
            fields += Field(x, y, w, h); rect(x, y, x + w, y + h) { ground[it] = Ground.FIELD.toByte() }
            fun post(px: Double, py: Double, v: Int) { if (r.nextInt(100) < 16) return; things += Thing("cerca", px, py, v, 1.0); rect(px + 1, py - 40, px + (if (v == 0) 99 else 49), py + (if (v == 0) 1 else 59)) { blocked[it] = true } }
            var q = 0.0; while (q < w) { post(x + q, y - 4, 0); post(x + q, y + h + 46, 0); q += 100 }; q = 0.0; while (q < h) { post(x - 50, y + q + 50, 1); post(x + w, y + q + 50, 1); q += 100 }
        }

        for (d in districts) { var made = 0; var tries = 0
            while (made < d.houses && tries++ < 900) {
                val style = d.styles[r.nextInt(d.styles.size)]; val fl = if (style in listOf("barraca", "quiosque", "tenda", "celeiro")) 1 else r.nextInt(d.floors.first, d.floors.last + 1)
                val w = r.nextInt(6, 11) * 50.0; val dep = r.nextInt(5, 8) * 50.0; val spread = 700 + 1900 * r.nextDouble(); val a = r.nextDouble() * 6.2832; val x = ((d.x + kotlin.math.cos(a) * spread) / 50).toInt() * 50.0; val y = ((d.y + kotlin.math.sin(a) * spread * 1.1) / 50).toInt() * 50.0
                if (x < 400 || y < 900 || x + w > width - 400 || y > height - 500) continue
                var ok = true; var road = false; rect(x - 50, y - dep - 100, x + w + 50, y + 150) { if (ground[it].toInt() != 0 && ground[it].toInt() != Ground.SAND || blocked[it]) ok = false }
                if (!ok || buildings.any { x < it.x + it.w + 130 && x + w + 130 > it.x && y - dep - 330 < it.y && y + 330 > it.y - it.d }) continue
                rect(x - 250, y, x + w + 250, y + 420) { if (ground[it].toInt() == Ground.ROAD || ground[it].toInt() == Ground.PLAZA) road = true }; if (!road && tries < 650) continue
                val lx = x + (if (r.nextBoolean()) 65.0 else w - 65.0); val b = Building(buildings.size, d.id, x, y, w, dep, 60.0 + fl * 115, style, lx, r.nextInt(1000)); buildings += b; made++
                rect(x, y - dep, x + w, y) { blocked[it] = true }
                if (r.nextInt(100) < 62) chest(x + w / 2 + r.nextInt(-60, 60), y - dep * 0.55, b.h, "bau", b.id + 1)
                if (r.nextInt(100) < 70) { val cx = if (lx < x + w / 2) x + w - 50 else x + 50; chest(cx, y + 45, 0.0, if (r.nextBoolean()) "lixeira" else "caixa", 0) }
            }
        }
        // Ruínas sem telhado: um cômodo com porta, geladeira e armário esquecidos.
        for (d in districts) { var made = 0; var tries = 0
            while (made < 5 && tries++ < 300) {
                val w = r.nextInt(7, 11) * 50.0; val h = r.nextInt(6, 9) * 50.0; val a = r.nextDouble() * 6.2832; val s = 1200 + r.nextDouble() * 2300; val x = ((d.x + kotlin.math.cos(a) * s) / 50).toInt() * 50.0; val y = ((d.y + kotlin.math.sin(a) * s) / 50).toInt() * 50.0; if (x < 400 || y < 500 || x + w > width - 400 || y + h > height - 500) continue
                var ok = true; rect(x - 100, y - 150, x + w + 100, y + h + 150) { if (ground[it].toInt() != 0 || blocked[it]) ok = false }; if (!ok) continue
                made++; rect(x, y, x + w, y + h) { ground[it] = Ground.PLAZA.toByte() }; val door = x + (r.nextInt(1, (w / 50).toInt() - 3)) * 50.0
                things += Thing("muro", x, y + 50, 0, w); things += Thing("muro", x, y + h, 1, h); things += Thing("muro", x + w - 50, y + h, 1, h)
                if (door > x) things += Thing("muro", x, y + h, 0, door - x); if (door + 150 < x + w) things += Thing("muro", door + 150, y + h, 0, x + w - door - 150)
                rect(x, y, x + w, y + 50) { blocked[it] = true }; rect(x, y, x + 50, y + h) { blocked[it] = true }; rect(x + w - 50, y, x + w, y + h) { blocked[it] = true }; if (door > x) rect(x, y + h - 50, door, y + h) { blocked[it] = true }; if (door + 150 < x + w) rect(door + 150, y + h - 50, x + w, y + h) { blocked[it] = true }
                chest(x + 95, y + 105, 0.0, "geladeira", 0); chest(x + w - 105, y + 105, 0.0, if (r.nextBoolean()) "armario" else "bau", 0); spots += doubleArrayOf(x + w / 2, y + h / 2)
            }
        }

        // Objetos ao longo das estradas.
        for (p in roads) for (k in 2 until p.size - 2) { if (r.nextInt(100) > 34) continue; val a = p[k]; val b = p[k + 1]; val l = hypot(b[0] - a[0], b[1] - a[1]); val side = if (r.nextBoolean()) 1 else -1; val x = a[0] - (b[1] - a[1]) / l * 165 * side; val y = a[1] + (b[0] - a[0]) / l * 165 * side; val i = ci(x, y); if (i < 0 || blocked[i] || (ground[i].toInt() != 0 && ground[i].toInt() != Ground.SAND)) continue; val d = districts[districtAt(x, y)]
            things += Thing(d.props[r.nextInt(d.props.size)], x, y, r.nextInt(6), 1.0); stamp(x, y - 10, 34.0) { blocked[it] = true }; if (r.nextInt(100) < 26) { val cx = x + 95; if (!isBlocked(cx, y) && groundAt(cx, y) != Ground.WATER) chest(cx, y, 0.0, if (r.nextBoolean()) "lixeira" else "caixa", 0) } }
        // Vegetação: mais fechada longe das estradas, com clareiras.
        var gy = 90.0; while (gy < CORE_MAP_H) { var gx = 90.0; while (gx < CORE_MAP_W) {
            val x = gx + r.nextInt(-72, 72); val y = gy + r.nextInt(-72, 72); gx += 156; val i = ci(x, y); if (i < 0 || blocked[i]) continue; val g = ground[i].toInt(); if (g != 0 && g != Ground.SAND) continue
            val d = districts[districtAt(x, y)]; val dens = d.trees * (0.25 + 1.5 * noise(x, y, 1100.0, 11)) * (if (g == Ground.SAND) 0.35 else 1.0); val q = r.nextDouble()
            if (q > dens) { if (q > 0.955) { things += Thing("pedra", x, y, r.nextInt(6), 0.7 + r.nextDouble() * 0.7); stamp(x, y - 8, 32.0) { blocked[it] = true } }; continue }
            var near = false; for (o in intArrayOf(-1, 0, 1)) for (o2 in intArrayOf(-1, 0, 1)) { val n = groundAt(x + o * 60, y + o2 * 60); if (n == Ground.ROAD || n == Ground.PLAZA || n == Ground.WATER || n == Ground.BRIDGE) near = true }
            val kind = if (near) "arbusto" else if (g == Ground.SAND) "coqueiro" else d.flora[r.nextInt(d.flora.size)]
            things += Thing(kind, x, y, r.nextInt(9), 0.8 + r.nextDouble() * 0.42); if (kind != "arbusto") stamp(x, y - 6, 27.0) { blocked[it] = true }
            if (kind != "arbusto" && r.nextInt(100) < 2 && !isBlocked(x + 80, y + 20)) chest(x + 80, y + 20, 0.0, "bau", 0)
        }; gy += 156 }
        for (i in ground.indices) if (ground[i].toInt() == Ground.WATER) blocked[i] = true
        // Nada nasce preso: praça livre em volta de cada base.
        for (b in bases) stamp(b.x, b.y, 300.0) { blocked[it] = false }
        for (b in bases) { rect(b.x - 210, b.y - 190, b.x - 60, b.y - 90) { blocked[it] = true }; stamp(b.x + 170, b.y - 60, 40.0) { blocked[it] = true } }
        expandWorld(seed)
    }
    private fun expandWorld(seed: Int) {
        val extras = listOf(
            District(8, "Castelo do Caldeirão", 28400.0, 6500.0, 7, 18, 2..3, 0.08, listOf("castelo", "castelo", "predio"), listOf("arbusto", "cerejeira"), listOf("poste", "barril", "caixote")),
            District(9, "Montanhas Geladas", 28600.0, 20500.0, 8, 14, 1..2, 0.14, listOf("celeiro", "casa"), listOf("pinheiro", "pinheiro", "seca"), listOf("tora", "caixote", "poste")),
        )
        districts.addAll(extras)
        val npcs = listOf("parafuso", "marmita")
        for (d in extras) {
            bases += Base(d.id, d.x, d.y, "Base ${d.name}", npcs[d.id - 8])
            stamp(d.x, d.y, 500.0) { ground[it] = Ground.PLAZA.toByte(); blocked[it] = false }
        }
        val links = listOf(7 to 8, 8 to 9, 9 to 4)
        for ((i, pair) in links.withIndex()) {
            val p = line(districts[pair.first].x, districts[pair.first].y, districts[pair.second].x, districts[pair.second].y, 620.0, 150 + i)
            roads += p
            for (k in 0 until p.size - 1) {
                val a = p[k]; val b = p[k + 1]
                for (q in 0..4) stamp(a[0] + (b[0] - a[0]) * q / 5, a[1] + (b[1] - a[1]) * q / 5, 96.0) {
                    if (ground[it].toInt() != Ground.PLAZA) ground[it] = Ground.ROAD.toByte()
                    blocked[it] = false
                }
            }
        }
        // Castle district landmarks: main castle, watchtowers, garden fountain, drawbridge
        landmarks += Thing("castelo", extras[0].x + 250, extras[0].y - 520, 8, 1.0)
        landmarks += Thing("torre", extras[0].x - 1200, extras[0].y - 300, 8, 0.8)
        landmarks += Thing("torre", extras[0].x + 1700, extras[0].y - 300, 8, 0.8)
        landmarks += Thing("fonte", extras[0].x + 250, extras[0].y + 600, 8, 0.9)
        landmarks += Thing("portcullis", extras[0].x + 250, extras[0].y + 1200, 8, 1.0)
        // Mountain district landmarks: peak, cave entrance, frozen lake, campfire
        landmarks += Thing("pico", extras[1].x + 250, extras[1].y - 620, 9, 1.0)
        landmarks += Thing("caverna", extras[1].x - 900, extras[1].y + 300, 9, 1.0)
        landmarks += Thing("lagogelado", extras[1].x + 1200, extras[1].y + 400, 9, 1.0)
        landmarks += Thing("fogueira", extras[1].x - 400, extras[1].y + 900, 9, 0.8)
        // Stamp plaza under new landmarks
        for (lm in landmarks.filter { it.variant >= 8 }) {
            stamp(lm.x, lm.y, if (lm.kind in listOf("torre", "fogueira")) 120.0 else 200.0) { if (ground[it].toInt() != Ground.WATER) ground[it] = Ground.PLAZA.toByte() }
            stamp(lm.x, lm.y - 60, if (lm.kind in listOf("torre", "fogueira")) 80.0 else 140.0) { blocked[it] = true }
        }
        // Extra castle walls and ramparts between towers and castle
        val cw = extras[0]
        for (wy in listOf(cw.y - 1600, cw.y + 1600)) {
            val wx1 = cw.x - 1600; val wx2 = cw.x + 2200
            val wallRoad = line(wx1, wy, wx2, wy, 80.0, 200)
            for (k in 0 until wallRoad.size - 1) { val a = wallRoad[k]; val b = wallRoad[k + 1]; for (q in 0..3) stamp(a[0] + (b[0] - a[0]) * q / 4, a[1] + (b[1] - a[1]) * q / 4, 44.0) { blocked[it] = true } }
            things += Thing("muralha", wx1, wy, 0, (wx2 - wx1))
        }
        // Extra chests in castle corners and mountain caves
        chest(cw.x - 1100, cw.y - 200, 0.0, "bau", 0)
        chest(cw.x + 1600, cw.y - 200, 0.0, "bau", 0)
        chest(extras[1].x - 850, extras[1].y + 350, 0.0, "bau", 0)
        // Extra ruins and exploration spots in expanded world
        val rexp = Random(seed xor 0x5E5E)
        for (d in extras) for (ri in 0..3) {
            val ang = rexp.nextDouble() * 6.2832; val dist = 1800 + rexp.nextDouble() * 1500
            val rx = ((d.x + kotlin.math.cos(ang) * dist) / 50).toInt() * 50.0
            val ry = ((d.y + kotlin.math.sin(ang) * dist) / 50).toInt() * 50.0
            if (rx < CORE_MAP_W || rx > MAP_W - 400 || ry < 1000 || ry > MAP_H - 400) continue
            if (isBlocked(rx, ry)) continue
            val rw = rexp.nextInt(6, 10) * 50.0; val rh = rexp.nextInt(5, 8) * 50.0
            rect(rx, ry, rx + rw, ry + rh) { ground[it] = Ground.PLAZA.toByte() }
            things += Thing("muro", rx, ry + 50, 0, rw); things += Thing("muro", rx, ry + rh, 1, rh); things += Thing("muro", rx + rw - 50, ry + rh, 1, rh)
            rect(rx, ry, rx + rw, ry + 50) { blocked[it] = true }; rect(rx, ry, rx + 50, ry + rh) { blocked[it] = true }; rect(rx + rw - 50, ry, rx + rw, ry + rh) { blocked[it] = true }
            chest(rx + 95, ry + 105, 0.0, if (d.id == 8) "bau" else "armario", 0)
            spots += doubleArrayOf(rx + rw / 2, ry + rh / 2)
        }
        for (d in extras) {
            val r = Random(seed xor (d.id * 7919))
            var made = 0; var tries = 0
            while (made < d.houses && tries++ < d.houses * 20) {
                val a = r.nextDouble() * 6.2832; val spread = r.nextInt(850, 2300).toDouble()
                val w = if (d.id == 8 && made == 0) 800.0 else r.nextInt(6, 11) * 50.0
                val dep = if (d.id == 8 && made == 0) 600.0 else r.nextInt(5, 8) * 50.0
                val x = ((d.x + kotlin.math.cos(a) * spread) / 50).toInt() * 50.0
                val y = ((d.y + kotlin.math.sin(a) * spread) / 50).toInt() * 50.0
                if (x < CORE_MAP_W || y < 900 || x + w > MAP_W - 300 || y > MAP_H - 300) continue
                if (buildings.any { x < it.x + it.w + 100 && x + w + 100 > it.x && y - dep - 120 < it.y && y + 120 > it.y - it.d }) continue
                val style = if (d.id == 8 && made == 0) "castelo" else d.styles[r.nextInt(d.styles.size)]
                val b = Building(buildings.size, d.id, x, y, w, dep, 60.0 + r.nextInt(d.floors.first, d.floors.last + 1) * 115, style, x + w * 0.75, r.nextInt(1000))
                buildings += b; made++
                rect(x, y - dep, x + w, y) { blocked[it] = true }
                chest(x + w * 0.5, y - dep * 0.55, b.h, "bau", b.id + 1)
                chest(x + w + 50, y + 50, 0.0, if (d.id == 8) "bau" else "armario", 0)
            }
            for (gy in (d.y - 3600).toInt()..(d.y + 3600).toInt() step 200) for (gx in (d.x - 3600).toInt()..(d.x + 3600).toInt() step 200) {
                val x = gx + r.nextInt(-80, 80); val y = gy + r.nextInt(-80, 80)
                if (x < CORE_MAP_W || x > MAP_W - 300 || y < 900 || y > MAP_H - 300 || hypot(x.toDouble() - d.x, y.toDouble() - d.y) < 650) continue
                if ((roads.any { path -> path.any { hypot(it[0] - x, it[1] - y) < 250 } }) || isBlocked(x.toDouble(), y.toDouble())) continue
                val kind = if (d.id == 9 && r.nextInt(100) < 34) "pedra" else d.flora[r.nextInt(d.flora.size)]
                things += Thing(kind, x.toDouble(), y.toDouble(), r.nextInt(9), 0.9 + r.nextDouble() * 0.5)
                stamp(x.toDouble(), y.toDouble(), 28.0) { blocked[it] = true }
            }
        }
        for (i in 0..5) {
            chest(extras[0].x + 900 + i * 120.0, extras[0].y + 650, 0.0, "bau", 0)
            chest(extras[1].x + 850 + i * 130.0, extras[1].y + 700, 0.0, "bau", 0)
        }

        // ---- Novos distritos: Cratera Viva, Jardim Proibido, Cemitério dos Temperos ----
        val extras2 = listOf(
            District(10, "Cratera Viva", 28400.0, 13500.0, 9, 12, 1..2, 0.06, listOf("fabrica", "casa"), listOf("seca", "seca", "arbusto"), listOf("tambor", "cano", "barril")),
            District(11, "Jardim Proibido", 10000.0, 23500.0, 7, 14, 1..2, 0.52, listOf("tenda", "casa", "loja"), listOf("cerejeira", "cogumelao", "salgueiro", "arbusto"), listOf("banco", "caixote", "barril")),
            District(12, "Cemitério dos Temperos", 20000.0, 23500.0, 10, 10, 1..2, 0.38, listOf("casa", "celeiro"), listOf("cipreste", "seca", "cipreste", "arbusto"), listOf("tambor", "barril", "caixote", "poste")),
        )
        districts.addAll(extras2)
        val npcs2 = listOf("linha", "bipe", "parafuso")
        for (d in extras2) {
            bases += Base(d.id, d.x, d.y, "Base ${d.name}", npcs2[d.id - 10])
            stamp(d.x, d.y, 500.0) { ground[it] = Ground.PLAZA.toByte(); blocked[it] = false }
        }
        val links2 = listOf(8 to 10, 10 to 9, 0 to 11, 1 to 12, 11 to 12, 4 to 12)
        for ((i, pair) in links2.withIndex()) {
            val p = line(districts[pair.first].x, districts[pair.first].y, districts[pair.second].x, districts[pair.second].y, 620.0, 170 + i)
            roads += p
            for (k in 0 until p.size - 1) {
                val a = p[k]; val b = p[k + 1]
                for (q in 0..4) stamp(a[0] + (b[0] - a[0]) * q / 5, a[1] + (b[1] - a[1]) * q / 5, 96.0) {
                    if (ground[it].toInt() != Ground.PLAZA) ground[it] = Ground.ROAD.toByte()
                    blocked[it] = false
                }
            }
        }
        // Cratera Viva: vulcão, poça de lava, forja antiga, pilares de obsidiana
        landmarks += Thing("vulcao", extras2[0].x + 300, extras2[0].y - 600, 10, 1.0)
        landmarks += Thing("fogueira", extras2[0].x - 800, extras2[0].y + 200, 10, 1.2)
        landmarks += Thing("caldeirao", extras2[0].x + 1200, extras2[0].y + 300, 10, 1.0)
        landmarks += Thing("torre", extras2[0].x - 1400, extras2[0].y - 400, 10, 0.9)
        // Jardim Proibido: cristal, árvore encantada, portal místico, fonte
        landmarks += Thing("cristal", extras2[1].x + 400, extras2[1].y - 500, 11, 1.0)
        landmarks += Thing("arvorona", extras2[1].x - 900, extras2[1].y - 300, 11, 1.1)
        landmarks += Thing("portal", extras2[1].x + 1300, extras2[1].y + 400, 11, 1.0)
        landmarks += Thing("fonte", extras2[1].x - 400, extras2[1].y + 700, 11, 0.9)
        // Cemitério dos Temperos: altar, capela, estátuas, cripta
        landmarks += Thing("altar", extras2[2].x + 300, extras2[2].y - 500, 12, 1.0)
        landmarks += Thing("capelavelha", extras2[2].x - 800, extras2[2].y - 200, 12, 1.0)
        landmarks += Thing("estatua", extras2[2].x + 1100, extras2[2].y + 300, 12, 0.9)
        landmarks += Thing("estatua", extras2[2].x - 1200, extras2[2].y + 400, 12, 0.85)
        landmarks += Thing("portcullis", extras2[2].x + 300, extras2[2].y + 800, 12, 1.0)
        for (lm in landmarks.filter { it.variant >= 10 }) {
            stamp(lm.x, lm.y, if (lm.kind in listOf("torre", "fogueira", "estatua")) 120.0 else 200.0) { if (ground[it].toInt() != Ground.WATER) ground[it] = Ground.PLAZA.toByte() }
            stamp(lm.x, lm.y - 60, if (lm.kind in listOf("torre", "fogueira", "estatua")) 80.0 else 140.0) { blocked[it] = true }
        }
        // Muralhas do cemitério
        val cem = extras2[2]
        for (wy in listOf(cem.y - 1400, cem.y + 1400)) {
            val wx1 = cem.x - 1500; val wx2 = cem.x + 1500
            val wallRoad = line(wx1, wy, wx2, wy, 60.0, 220)
            for (k in 0 until wallRoad.size - 1) { val a = wallRoad[k]; val b = wallRoad[k + 1]; for (q in 0..3) stamp(a[0] + (b[0] - a[0]) * q / 4, a[1] + (b[1] - a[1]) * q / 4, 44.0) { blocked[it] = true } }
            things += Thing("muralha", wx1, wy, 0, (wx2 - wx1))
        }
        // Prédios, ruínas, vegetação e baús dos novos distritos
        val rexp2 = Random(seed xor 0xBEEF)
        for (d in extras2) {
            for (ri in 0..4) {
                val ang = rexp2.nextDouble() * 6.2832; val dist = 1600 + rexp2.nextDouble() * 1800
                val rx = ((d.x + kotlin.math.cos(ang) * dist) / 50).toInt() * 50.0
                val ry = ((d.y + kotlin.math.sin(ang) * dist) / 50).toInt() * 50.0
                if (rx < 400 || rx > MAP_W - 400 || ry < 1000 || ry > MAP_H - 400) continue
                if (isBlocked(rx, ry)) continue
                val rw = rexp2.nextInt(6, 10) * 50.0; val rh = rexp2.nextInt(5, 8) * 50.0
                rect(rx, ry, rx + rw, ry + rh) { ground[it] = Ground.PLAZA.toByte() }
                things += Thing("muro", rx, ry + 50, 0, rw); things += Thing("muro", rx, ry + rh, 1, rh); things += Thing("muro", rx + rw - 50, ry + rh, 1, rh)
                rect(rx, ry, rx + rw, ry + 50) { blocked[it] = true }; rect(rx, ry, rx + 50, ry + rh) { blocked[it] = true }; rect(rx + rw - 50, ry, rx + rw, ry + rh) { blocked[it] = true }
                chest(rx + 95, ry + 105, 0.0, if (d.id == 12) "armario" else "bau", 0)
                spots += doubleArrayOf(rx + rw / 2, ry + rh / 2)
            }
            var made = 0; var tries = 0
            while (made < d.houses && tries++ < d.houses * 20) {
                val a = rexp2.nextDouble() * 6.2832; val spread = rexp2.nextInt(850, 2300).toDouble()
                val w = rexp2.nextInt(6, 11) * 50.0; val dep = rexp2.nextInt(5, 8) * 50.0
                val x = ((d.x + kotlin.math.cos(a) * spread) / 50).toInt() * 50.0
                val y = ((d.y + kotlin.math.sin(a) * spread) / 50).toInt() * 50.0
                if (x < 400 || y < 900 || x + w > MAP_W - 300 || y > MAP_H - 300) continue
                if (buildings.any { x < it.x + it.w + 100 && x + w + 100 > it.x && y - dep - 120 < it.y && y + 120 > it.y - it.d }) continue
                val style = d.styles[rexp2.nextInt(d.styles.size)]
                val b = Building(buildings.size, d.id, x, y, w, dep, 60.0 + rexp2.nextInt(d.floors.first, d.floors.last + 1) * 115, style, x + w * 0.75, rexp2.nextInt(1000))
                buildings += b; made++
                rect(x, y - dep, x + w, y) { blocked[it] = true }
                chest(x + w * 0.5, y - dep * 0.55, b.h, "bau", b.id + 1)
                chest(x + w + 50, y + 50, 0.0, if (rexp2.nextBoolean()) "lixeira" else "caixa", 0)
            }
            for (gy in (d.y - 3200).toInt()..(d.y + 3200).toInt() step 200) for (gx in (d.x - 3200).toInt()..(d.x + 3200).toInt() step 200) {
                val x = gx + rexp2.nextInt(-80, 80); val y = gy + rexp2.nextInt(-80, 80)
                if (x < 400 || x > MAP_W - 300 || y < 900 || y > MAP_H - 300 || hypot(x.toDouble() - d.x, y.toDouble() - d.y) < 650) continue
                if ((roads.any { path -> path.any { hypot(it[0] - x, it[1] - y) < 250 } }) || isBlocked(x.toDouble(), y.toDouble())) continue
                val kind = if (d.id == 10 && rexp2.nextInt(100) < 40) "pedra" else d.flora[rexp2.nextInt(d.flora.size)]
                things += Thing(kind, x.toDouble(), y.toDouble(), rexp2.nextInt(9), 0.9 + rexp2.nextDouble() * 0.5)
                stamp(x.toDouble(), y.toDouble(), 28.0) { blocked[it] = true }
            }
            for (i in 0..4) chest(d.x + 800 + i * 120.0, d.y + 650, 0.0, "bau", 0)
        }
        // Trilhas secretas dos novos distritos
        for (d in extras2) for (k in 0 until 3) {
            val ang = (k * 120 + rexp2.nextInt(20, 80)); val rad = ang * 0.0174533; val len = rexp2.nextInt(1800, 3000)
            val x2 = (d.x + kotlin.math.cos(rad) * len).coerceIn(500.0, width - 500)
            val y2 = (d.y + kotlin.math.sin(rad) * len * 1.15).coerceIn(500.0, height - 700)
            if (groundAt(x2, y2) == Ground.WATER) continue
            roads += line(d.x, d.y, x2, y2, 380.0, 200 + d.id * 5 + k)
            spots += doubleArrayOf(x2, y2)
        }
        for (p in roads.takeLast(9)) for (k in 0 until p.size - 1) { val a = p[k]; val b = p[k + 1]; for (q in 0..3) { val x = a[0] + (b[0] - a[0]) * q / 4; val y = a[1] + (b[1] - a[1]) * q / 4; stamp(x, y, 92.0) { if (ground[it].toInt() != Ground.WATER && ground[it].toInt() != Ground.PLAZA) ground[it] = Ground.ROAD.toByte() } } }
        for (b in bases.filter { it.id >= 10 }) stamp(b.x, b.y, 300.0) { blocked[it] = false }
        for (b in bases.filter { it.id >= 10 }) { rect(b.x - 210, b.y - 190, b.x - 60, b.y - 90) { blocked[it] = true }; stamp(b.x + 170, b.y - 60, 40.0) { blocked[it] = true } }
    }
    private fun chest(x: Double, y: Double, z: Double, kind: String, level: Int) { chests += Chest(chests.size, x, y, z, kind, level) }

    // ---------- alturas e telhados ----------
    fun roof(level: Int) = buildings[level - 1]
    fun heightOf(level: Int) = if (level == 0) 0.0 else roof(level).h
    fun clampRoof(level: Int, x: Double, y: Double): DoubleArray { val b = roof(level); return doubleArrayOf(x.coerceIn(b.x + 26, b.x + b.w - 26), y.coerceIn(b.y - b.d + 34, b.y - 26)) }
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
    /** A* no chão. Se o destino estiver longe demais, vai até onde der. */
    fun walk(x1: Double, y1: Double, x2: Double, y2: Double, limit: Int = 14000): List<DoubleArray> {
        val goal = free(x2, y2); if (clear(x1, y1, goal[0], goal[1])) return listOf(goal)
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
        if (fl > 0) { val b = roof(fl); val ex = tx.coerceIn(b.x + 40, b.x + b.w - 40); out += Waypoint(ex, b.y - 14, b.h, Move.WALK, fl); val land = free(ex, b.y + 40); out += Waypoint(land[0], land[1], 0.0, Move.DROP, 0); gx = land[0]; gy = land[1] }
        if (tl == 0) { walk(gx, gy, tx, ty, limit).forEach { out += Waypoint(it[0], it[1], 0.0, Move.WALK, 0) }; return out }
        val b = roof(tl); val ft = ladderFoot(b); val w = walk(gx, gy, ft[0], ft[1], limit); if (w.isEmpty() || hypot(w.last()[0] - ft[0], w.last()[1] - ft[1]) > 60) return out + w.map { Waypoint(it[0], it[1], 0.0, Move.WALK, 0) }
        w.forEach { out += Waypoint(it[0], it[1], 0.0, Move.WALK, 0) }; val p = clampRoof(tl, tx, ty); out += Waypoint(b.ladderX, b.y - 30, b.h, Move.LADDER, tl); out += Waypoint(p[0], p[1], b.h, Move.WALK, tl); return out
    }

    fun toJson(): String = json {
        n("w", MAP_W); n("h", MAP_H); n("cell", CELL)
        arr("districts", districts) { obj { n("id", it.id); s("name", it.name); n("x", it.x); n("y", it.y) } }
        val sb = StringBuilder(); for (q in 0 until MAP_H / 200) for (c in 0 until MAP_W / 200) sb.append(districtAt(c * 200.0 + 100, q * 200.0 + 100)); s("regions", sb.toString())
        val gs = StringBuilder(); for (q in 0 until rows step 2) for (c in 0 until cols step 2) gs.append(ground[q * cols + c].toInt()); s("ground", gs.toString())
        arr("roads", roads) { p -> list { p.forEach { v(it[0].toInt()); v(it[1].toInt()) } } }
        key("river"); list { river.forEach { v(it[0].toInt()); v(it[1].toInt()) } }; key("shore"); list { shore.forEach { v(it[0].toInt()); v(it[1].toInt()) } }
        arr("fields", fields) { list { v(it.x); v(it.y); v(it.w); v(it.h) } }
        arr("buildings", buildings) { b -> obj { n("id", b.id); n("d", b.district); n("x", b.x); n("y", b.y); n("w", b.w); n("dep", b.d); n("h", b.h); s("st", b.style); n("lx", b.ladderX); n("v", b.variant) } }
        val kinds = things.map { it.kind }.distinct(); arr("kinds", kinds) { v(it) }; val ix = kinds.withIndex().associate { it.value to it.index }
        arr("things", things) { list { v(ix.getValue(it.kind)); v(it.x.toInt()); v(it.y.toInt()); v(it.variant); v(it.scale) } }
        arr("landmarks", landmarks) { list { v(it.kind); v(it.x); v(it.y) } }
        arr("chests", chests) { list { v(it.x.toInt()); v(it.y.toInt()); v(it.z.toInt()); v(it.kind) } }
        arr("bases", bases) { obj { n("id", it.id); n("x", it.x); n("y", it.y); s("name", it.name); s("npc", it.npc) } }
    }
}
