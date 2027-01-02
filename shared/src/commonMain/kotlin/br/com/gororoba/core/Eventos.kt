package br.com.gororoba.core

import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.random.Random

/** Dinâmica em andamento. `t` negativo é o aviso antes de valer; depois conta para cima até `dura`. */
class Evento(val tipo: String, var x: Double, var y: Double, val dura: Double, val temLugar: Boolean) {
    var t = -Eventos.AVISO
    /** Pontos de cada pessoa e quando ela chegou neles: em empate, vale quem chegou primeiro. */
    val pontos = LinkedHashMap<String, Double>(); val quando = HashMap<String, Double>()
    /** Quem já usou o paraquedas para vir, e quem está por aqui. */
    val veio = HashSet<String>(); val aqui = HashSet<String>()
    var q = 0.0; var estado = 0; var onda = 3.0; var solta = 0.0
    // criança
    var rota: List<Waypoint> = emptyList(); var passo = 0; var casa: Building? = null; var anda = 0.0; var falta = 0.0; var total = 1.0
    // caixa do céu, ladrão e tesouro
    var z = 0.0; val bichos = ArrayList<Enemy>(); val covas = ArrayList<DoubleArray>(); var achados = 0
    // salas: ladrões presos e os que ainda vão sair, cardumes, último minuto
    var presos = 0; var volta = 0.0; val cardumes = ArrayList<Cardume>(); var fimPerto = false
    val valendo get() = t >= 0
}

/** Peixes pulando num canto do lago: perto deles fisga mais rápido e vem peixe melhor. */
class Cardume(val x: Double, val y: Double, val ouro: Boolean, var vida: Double, val coisa: Coisa)

/**
 * Dinâmicas: valem para todo mundo ao mesmo tempo, têm placar ao vivo e pagam em peças. Cada uma mora na sala dela
 * (ver [Salas]), onde uma rodada vem atrás da outra. No mundo aberto não começa nenhuma sozinha.
 * As que ainda não têm sala ficam guardadas aqui, com as regras e os testes delas.
 * crianca: levar o Pãozinho até a mãe. cacada: quem derrota mais. pescaria: quem pesca mais. caixa: caixote que cai do céu.
 * chuva: peças caindo de paraquedas. ladrao: o Larápio foge com o saco de peças. tesouro: cavar guiado pelo quente e frio.
 */
internal class Eventos(private val w: World, private val r: Random) {
    private val m = w.map
    private val sala = w.sala
    var agora: Evento? = null; var parado = sala == null
    private var falta = if (sala != null) ENTRADA else PRIMEIRO; private val saco = ArrayList<String>()
    /** Peças caindo, buracos, a criança e a mãe: vão junto com as coisas soltas das brincadeiras. */
    val coisas = ArrayList<Coisa>()
    private val menino = Coisa(w.next(), "crianca", 0.0, 0.0)

    private fun festa(tipo: String, x: Double, y: Double, z: Double = 0.0, quem: String = "", n: Int = 0) = w.ev(x, y) { v("festa"); v(tipo); v(x); v(y); v(z); v(quem); v(n) }
    private fun diz(p: Player, texto: String, icone: String) = w.toast(p.id, "festa", texto, icone)
    private fun longe(p: Player, x: Double, y: Double) = hypot(p.x - x, p.y - y)
    private fun perto(x: Double, y: Double, raio: Double) = w.players.values.filter { it.alive && it.voo == null && it.level == 0 && longe(it, x, y) < raio }
    private fun soma(p: Player, n: Double) { val e = agora ?: return; e.pontos[p.id] = (e.pontos[p.id] ?: 0.0) + n; e.quando[p.id] = w.clock }
    private fun vale(tipo: String) = agora?.takeIf { it.tipo == tipo && it.valendo }

    // ---------- agenda ----------

    fun tick(dt: Double) {
        val e = agora
        if (e == null) { if (parado || w.players.isEmpty()) return; falta -= dt; if (falta > 0) return
            // Não começa em cima da invasão dos chefões: cada coisa na sua hora.
            if (w.invasaoEm() in 0.0..18.0) { falta = 4.0; return }
            if (sala != null) { comeca(sala.tipo); return }
            if (saco.isEmpty()) { saco += TIPOS; saco.shuffle(r) }; if (!comeca(saco.removeAt(saco.size - 1))) falta = 6.0
            return }
        if (w.players.isEmpty()) { limpa(); return }
        val antes = e.t; e.t += dt; e.pontos.keys.removeAll { it !in w.players }
        if (antes < 0 && e.t < 0 && ceil(-antes).toInt() != ceil(-e.t).toInt() && -e.t < 3) for (p in w.players.values) w.ev(p.x, p.y, p.id) { v("evconta"); v(ceil(-e.t).toInt()) }
        if (antes < 0 && e.t >= 0) { for (p in w.players.values) w.ev(p.x, p.y, p.id) { v("evvale"); v(e.tipo) }; abre(e) }
        if (e.temLugar) for (p in w.players.values) if (p.alive && longe(p, e.x, e.y) < 1500) e.aqui += p.id
        when (e.tipo) { "crianca" -> crianca(e, dt); "cacada" -> cacada(e, dt); "caixa" -> caixa(e, dt); "chuva" -> chuva(e, dt); "ladrao" -> ladrao(e, dt); "tesouro" -> tesouro(e, dt); "pescaria" -> if (sala != null) cardumes(e, dt) }
        if (agora === e && e.t >= e.dura) fim(e, when (e.tipo) { "crianca" -> "Anoiteceu e a mamãe veio buscar o Pãozinho"; "ladrao" -> if (sala == null) "O Larápio fugiu pelo bueiro!" else if (e.presos == 0) "Os larápios escaparam!" else if (e.presos == 1) "1 larápio na cela!" else "${e.presos} larápios na cela!"; "caixa" -> "O caixote quebrou sozinho"; else -> "" }, e.tipo !in COLETIVO)
    }
    /** Começa um acontecimento. Falso quando não achou lugar bom por perto de ninguém. */
    fun comeca(tipo: String): Boolean {
        limpa(); var e: Evento? = null
        if (sala != null) { e = Evento(tipo, sala.cx, sala.cy, RODADA.getValue(tipo), false); e.t = -ESPERA }
        else when (tipo) {
            "cacada" -> e = Evento(tipo, 0.0, 0.0, 100.0, false)
            "pescaria" -> { val p = m.pontos(3, "pesca").first(); e = Evento(tipo, p.x, p.y, 120.0, true) }
            else -> { val q = lugar(if (tipo == "crianca") 260.0 else 330.0) ?: return false; e = Evento(tipo, q[0], q[1], when (tipo) { "crianca" -> 170.0; "caixa" -> 120.0; "chuva" -> 50.0; "ladrao" -> 80.0; else -> 110.0 }, true); if (tipo == "crianca" && !caminho(e)) return false }
        }
        agora = e
        for (p in w.players.values) w.ev(p.x, p.y, p.id) { v("evento"); v(e.tipo); v(sala?.nome ?: if (e.temLugar) m.districts[m.districtAt(e.x, e.y)].name else "No mundo todo") }
        return true
    }
    private fun limpa() { agora?.bichos?.forEach { it.hp = 0.0; w.enemies.remove(it) }; agora = null; coisas.clear(); falta = if (sala != null) ENTRADA else INTERVALO }
    /** Chão aberto e alcançável, fora das bases, a uma boa caminhada de alguém. */
    private fun lugar(aberto: Double): DoubleArray? {
        val gente = w.players.values.toList(); if (gente.isEmpty()) return null
        repeat(200) { k -> val p = gente[r.nextInt(gente.size)]; val a = r.nextDouble() * 2 * PI; val d = 1300 + r.nextDouble() * (1700 + k * 20)
            val q = m.free((p.x + cos(a) * d).coerceIn(1100.0, m.width - 1100), (p.y + sin(a) * d).coerceIn(1100.0, m.height - 1100)); if (bom(q[0], q[1], aberto, if (k < 110) 1.0 else 0.62)) return q }
        return null
    }
    private fun bom(x: Double, y: Double, aberto: Double, f: Double): Boolean {
        if (m.groundAt(x, y) == Ground.WATER) return false; val b = m.nearestBase(x, y); if (hypot(b.x - x, b.y - y) < 950) return false
        for (i in 0 until 12) { val a = i * PI / 6; for (k in listOf(0.5, 1.0)) if (m.isBlocked(x + cos(a) * aberto * k, y + sin(a) * aberto * k)) return false }
        if (!clareira(x, y, f)) return false
        return m.path(0, b.x, b.y + 130, 0, x, y).isNotEmpty()
    }

    /** Nada de árvore nem enfeite na frente: o que acontece precisa aparecer inteiro na tela. */
    fun clareira(x: Double, y: Double, f: Double = 1.0) = m.things.none { it.x > x - 230 * f && it.x < x + 230 * f && it.y > y - 170 * f && it.y < y + 400 * f }

    // ---------- vir de paraquedas ----------

    fun podeVir(p: Player): Boolean { val e = agora ?: return false; return e.temLugar && p.alive && p.voo == null && !p.climbing && p.id !in e.veio && p.duel <= 0 && w.players.values.none { it.pvpTarget == p.id } && e.dura - e.t > 9 && longe(p, e.x, e.y) > 1300 }
    /** Uma vez por acontecimento, qualquer um pode cair de pano de prato bem do lado. */
    fun vem(p: Player) {
        if (!podeVir(p)) return; val e = agora!!; e.veio += p.id; val a = r.nextDouble() * 2 * PI; var q = doubleArrayOf(e.x, e.y + 260)
        for (k in 0 until 16) { val c = m.free(e.x + cos(a + k * 0.4) * (330 + k * 12), e.y + sin(a + k * 0.4) * (300 + k * 12)); if (m.groundAt(c[0], c[1]) != Ground.WATER && m.path(0, c[0], c[1], 0, e.x, e.y).isNotEmpty()) { q = c; break } }
        w.brinca.larga(p); p.x = q[0] - 150; p.y = q[1]; p.trail.clear(); p.target = 0; p.pvpTarget = ""; for (s in w.survivors) if (s.leader == p.id) { s.x = q[0]; s.y = q[1]; s.z = 0.0 }
        w.ev(p.x, p.y) { v("trip"); v(p.id) }; w.brinca.lanca(p, "paraquedas", q[0], q[1], 1150.0, 3.0)
    }

    // ---------- começo de cada um ----------

    private fun abre(e: Evento) {
        when (e.tipo) {
            "ladrao" -> if (sala != null) repeat(quantos()) { solta(e) } else { val b = w.spawn("larapio", 1, e.x, e.y); b.maxHp = 10.0 + 5 * w.players.size.coerceAtMost(9); b.hp = b.maxHp; e.bichos += b }
            "tesouro" -> if (sala != null) { e.covas += sala.pontos("cova").shuffled(r).take((6 + w.players.size).coerceAtMost(14)).map { m.free(it.x, it.y) }; e.total = e.covas.size.toDouble() } else { var k = 0; while (e.covas.size < TESOUROS && k++ < 160) { val a = r.nextDouble() * 2 * PI; val d = 180 + r.nextDouble() * 760; val q = m.free(e.x + cos(a) * d, e.y + sin(a) * d); if (m.groundAt(q[0], q[1]) != Ground.WATER && e.covas.none { hypot(it[0] - q[0], it[1] - q[1]) < 260 } && m.path(0, q[0], q[1], 0, e.x, e.y).isNotEmpty()) e.covas += q } }
            "caixa" -> e.z = 1500.0
        }
    }

    // ---------- ajude a criança ----------

    private fun caminho(e: Evento): Boolean {
        for (b in m.buildings.filter { hypot(it.x + it.w / 2 - e.x, it.y - e.y) in 2300.0..4300.0 }.shuffled(r).take(14)) { val rota = m.path(0, e.x, e.y, 0, b.x + b.w / 2, b.y + 95); if (rota.isEmpty()) continue
            var x = e.x; var y = e.y; var d = 0.0; for (p in rota) { d += hypot(p.x - x, p.y - y); x = p.x; y = p.y }; if (d > 5600) continue
            e.rota = rota; e.casa = b; e.total = d; e.falta = d; menino.x = e.x; menino.y = e.y; coisas += menino; coisas += Coisa(w.next(), "mamae", b.x + b.w / 2 + 62, b.y + 78); return true }
        return false
    }
    private fun crianca(e: Evento, dt: Double) {
        val c = menino; if (!e.valendo) { menino.vx = 0.0; e.estado = 0; return }
        val turma = perto(c.x, c.y, 380.0); val medo = w.enemies.any { !it.dead && it.level == 0 && hypot(it.x - c.x, it.y - c.y) < 235 }
        e.estado = if (medo) 2 else if (turma.isEmpty()) 0 else 1
        for (p in turma) soma(p, dt)
        e.onda -= dt; if (e.onda <= 0 && turma.isNotEmpty()) { e.onda = 7.0; ataque(c.x, c.y, 1 + turma.size, 9) }
        if (e.estado == 1) { var v = min(185.0, 112.0 + 14 * turma.size) * dt
            while (v > 0 && e.passo < e.rota.size) { val q = e.rota[e.passo]; val d = hypot(q.x - c.x, q.y - c.y); if (d > 1) { c.vx = (q.x - c.x) / d; c.vy = (q.y - c.y) / d }; if (d <= v) { c.x = q.x; c.y = q.y; e.passo++; e.falta -= d; v -= d } else { c.x += c.vx * v; c.y += c.vy * v; e.falta -= v; v = 0.0 } }
            if (e.passo >= e.rota.size) { festa("abraco", c.x, c.y, 60.0); fim(e, "O Pãozinho chegou em casa!", true); return } }
        e.x = c.x; e.y = c.y; e.q = 1 - e.falta.coerceAtLeast(0.0) / e.total
    }
    /** Zumbis que chegam de fora da tela para atrapalhar. */
    private fun ataque(x: Double, y: Double, n: Int, teto: Int) {
        if (w.enemies.count { !it.dead && hypot(it.x - x, it.y - y) < 1000 } >= teto + w.players.size) return
        val a = r.nextDouble() * 2 * PI; repeat(min(n, 6)) { val b = a + (it - n / 2.0) * 0.35; val q = m.free(x + cos(b) * 760, y + sin(b) * 860); if (m.groundAt(q[0], q[1]) != Ground.WATER) w.spawn(if (r.nextInt(4) == 0) "apressado" else "zumbi", w.levelAt(x, y), q[0], q[1]) }
    }

    // ---------- caçada ----------

    private fun cacada(e: Evento, dt: Double) { if (!e.valendo) return; e.onda -= dt; if (e.onda > 0) return; e.onda = 2.6; for (p in w.players.values) if (p.alive && w.enemies.size < 110) ataque(p.x, p.y, 2, 9) }
    /** Alguém derrubou um inimigo. */
    fun derrubou(p: Player, i: Enemy) {
        val e = agora ?: return; if (!e.valendo) return
        when (e.tipo) {
            "cacada" -> soma(p, when { i.k.brain == Brain.BOSS -> 10.0; i.k.brain == Brain.MINIBOSS -> 5.0; i.mod != 0 || i.k.brain == Brain.TANK -> 2.0; else -> 1.0 })
            "crianca", "caixa" -> if (hypot(i.x - e.x, i.y - e.y) < 950) soma(p, 4.0)
            "ladrao" -> if (i in e.bichos && sala != null) prende(e, p, i) else if (i in e.bichos) { soma(p, 3.0); repeat(6 + 2 * e.pontos.size.coerceAtMost(6)) { w.solta("part:${comum()}", i.x, i.y) }; e.bichos.clear(); festa("pegaladrao", i.x, i.y, 80.0, p.id); fim(e, "${p.p.name} derrubou o Larápio!", true) }
        }
    }

    // ---------- campeonato de pesca ----------

    val pescaria get() = vale("pescaria") != null
    fun pescou(p: Player, valor: Int) { if (vale("pescaria") != null) soma(p, valor.toDouble()) }

    // ---------- caixa do céu ----------

    private fun caixa(e: Evento, dt: Double) {
        if (!e.valendo) return
        if (e.z > 0) { e.z -= 190 * dt; if (e.z <= 0) { e.z = 0.0; festa("caiu", e.x, e.y); for (p in perto(e.x, e.y, 90.0)) { val q = m.free(p.x + 130, p.y + 90); p.x = q[0]; p.y = q[1] } }; return }
        if (e.estado == 2) { e.solta -= dt; if (e.solta <= 0) fim(e, "O caixote abriu!", true); return }
        val turma = perto(e.x, e.y, RODA); val sujo = w.enemies.any { !it.dead && it.level == 0 && hypot(it.x - e.x, it.y - e.y) < RODA }
        e.onda -= dt; if (e.onda <= 0 && turma.isNotEmpty()) { e.onda = 6.0; ataque(e.x, e.y, 2 + turma.size, 10) }
        for (p in turma) soma(p, dt); e.estado = if (sujo && turma.isNotEmpty()) 1 else 0; if (turma.isEmpty() || sujo) return
        e.q += dt * (0.055 + 0.022 * min(6, turma.size)); if (e.q < 1) return
        e.q = 1.0; e.estado = 2; e.solta = 7.0; festa("abriu", e.x, e.y, 90.0); repeat(8 + 3 * turma.size.coerceAtMost(6)) { w.solta("part:${if (it % 5 == 0) BOAS[r.nextInt(BOAS.size)] else comum()}", e.x, e.y) }; repeat(6) { w.solta("coin:5", e.x, e.y) }
    }

    // ---------- chuva de peças ----------

    private fun chuva(e: Evento, dt: Double) {
        val i = coisas.iterator(); while (i.hasNext()) { val c = i.next(); if (c.z > 0) { c.z = max(0.0, c.z - 250 * dt); c.x += sin(w.clock * 1.8 + c.id) * 26 * dt } else c.vida -= dt
            if (c.vida <= 0) { i.remove(); continue }; if (c.z > 135) continue
            val p = w.players.values.filter { it.alive && it.voo == null && it.level == 0 && longe(it, c.x, c.y) < 86 }.minByOrNull { longe(it, c.x, c.y) } ?: continue
            i.remove(); val id = c.tipo.substringAfter(':'); val n = if (id in BOAS) 3 else 1; w.ganha(p, id, 1); soma(p, n.toDouble()); festa("pegapeca", c.x, c.y, c.z + 40, p.id, n) }
        if (!e.valendo || e.t > e.dura - 5) return
        e.solta -= dt; if (e.solta > 0 || coisas.size > 46) return; e.solta = max(0.16, 0.5 - 0.05 * perto(e.x, e.y, 1100.0).size)
        val a = r.nextDouble() * 2 * PI; val d = kotlin.math.sqrt(r.nextDouble()) * AREA; val q = m.free(e.x + cos(a) * d, e.y + sin(a) * d); if (m.groundAt(q[0], q[1]) == Ground.WATER) return
        coisas += Coisa(w.next(), "peca:${if (r.nextInt(9) == 0) BOAS[r.nextInt(BOAS.size)] else comum()}", q[0], q[1], 950.0, 8.0)
    }

    // ---------- pega ladrão ----------

    private fun ladrao(e: Evento, dt: Double) {
        if (sala != null) { if (!e.valendo) return; if (e.bichos.size < quantos()) { e.volta -= dt; if (e.volta <= 0) solta(e) }; return }
        val b = e.bichos.firstOrNull() ?: return; if (b.dead) { e.bichos.clear(); return }; e.x = b.x; e.y = b.y; e.q = b.hp / b.maxHp; e.solta -= dt
    }
    /** Quantos larápios correm ao mesmo tempo: um a cada três pessoas. */
    private fun quantos() = (1 + (w.players.size - 1) / 3).coerceIn(1, 4)
    /** Mais um larápio sai do banco. Cada um que é preso deixa o próximo mais ligeiro. */
    private fun solta(e: Evento) { val p = sala!!.pontos("fuga").first(); val b = w.spawn("larapio", 1, p.x + r.nextInt(-90, 90), p.y); b.maxHp = 5.0 + w.players.size.coerceAtMost(7); b.hp = b.maxHp; b.cd = 5.0; e.bichos += b; e.volta = 2.5; festa("saiu", b.x, b.y, 80.0) }
    private fun prende(e: Evento, p: Player, i: Enemy) {
        soma(p, 5.0); e.bichos.remove(i); e.presos++; e.volta = 2.5; repeat(4) { w.solta(if (it % 2 == 0) "coin:5" else "part:${comum()}", i.x, i.y) }; festa("pegaladrao", i.x, i.y, 80.0, p.id, e.presos)
        val c = sala!!.pontos("cela").first(); if (e.presos <= 5) coisas += Coisa(w.next(), "preso", c.x + listOf(0, -62, 62, -32, 34)[e.presos - 1], c.y + listOf(0, -22, -18, 26, 30)[e.presos - 1])
        for (o in w.players.values) if (o !== p) diz(o, "${p.p.name} prendeu um larápio!", "ladrao")
    }
    /** Encostou, pegou: na sala a arma e o nível não contam, só chegar perto. Verdade quando deu uma pegada. */
    fun pega(p: Player): Boolean {
        val e = vale("ladrao") ?: return false; val i = e.bichos.filter { !it.dead && it.frozen <= 0 }.minByOrNull { longe(p, it.x, it.y) } ?: return false
        if (longe(p, i.x, i.y) > BRACO || w.clock - (golpe[p.id] ?: -9.0) < 0.55) return false
        p.ang = atan2(i.y - p.y, i.x - p.x); acertou(p, i); return true
    }
    /** Verdade quando o golpe foi no Larápio: ele não perde vida pelo dano, e sim por pancada, para o nível não decidir. */
    fun acertou(p: Player, i: Enemy): Boolean {
        if (i.k.brain != Brain.FUJAO) return false; val e = agora; if (e == null || i !in e.bichos) { i.hp = 0.0; return true }
        val u = golpe[p.id] ?: -9.0; if (w.clock - u < 0.22) return true; golpe[p.id] = w.clock; i.hp -= 1; i.hurt = 0.16; i.flee = 0.6; i.lastHit = p.id; soma(p, 1.0); p.calm = 0.0
        if (sala != null) { i.kx = cos(p.ang) * 300; i.ky = sin(p.ang) * 300 }; if (r.nextInt(100) < (if (sala != null) 30 else 45)) w.solta(if (r.nextInt(12) == 0) "part:${BOAS[r.nextInt(BOAS.size)]}" else if (r.nextBoolean()) "part:${comum()}" else "coin:1", i.x, i.y)
        w.ev(i.x, i.y) { v("hit"); v(i.id); v(1); v(2); v(i.x); v(i.y); v(i.z + i.height); v(0) }; if (i.hp <= 0) w.derruba(p, i); return true
    }
    private val golpe = HashMap<String, Double>()
    /** O Larápio nunca ataca: corre de um canto para outro e dispara quando apanha. */
    fun corre(i: Enemy, dt: Double) {
        val e = agora; if (e == null || i !in e.bichos) { i.hp = 0.0; return }; if (sala != null) { bueiro(e, i, dt); i.path.getOrNull(i.step)?.let { if (!m.clear(i.x, i.y, it.x, it.y)) { i.path = emptyList(); i.pathT = 0.0 } } }; i.flee -= dt; i.walking = true; val perigo = w.players.values.filter { it.alive && longe(it, i.x, i.y) < 420 }
        if ((i.pathT <= 0 && (i.path.isEmpty() || i.flee > 0.5)) || (i.path.isNotEmpty() && i.step >= i.path.size)) { i.step = 0; i.path = emptyList(); var melhor = -1e9
            repeat(9) { val a = r.nextDouble() * 2 * PI; val d = 520 + r.nextDouble() * 620; val q = if (sala != null) m.free((i.x + cos(a) * d).coerceIn(sala.x1 + 420, sala.x2 - 420), (i.y + sin(a) * d).coerceIn(sala.y1 + 440, sala.y2 - 560)) else m.free((i.x + cos(a) * d).coerceIn(700.0, m.width - 700), (i.y + sin(a) * d).coerceIn(700.0, m.height - 700)); if (m.groundAt(q[0], q[1]) == Ground.WATER) return@repeat
                val nota = perigo.sumOf { (cos(a) * (i.x - it.x) + sin(a) * (i.y - it.y)) / (longe(it, i.x, i.y) + 30) } * 300 + r.nextDouble() * 260; if (nota <= melhor) return@repeat; val c = m.path(0, i.x, i.y, 0, q[0], q[1], 2600); if (c.isNotEmpty()) { melhor = nota; i.path = c } }; i.pathT = if (i.path.isEmpty()) 0.25 else 1.6 }
        var v = (if (i.flee > 0) 380.0 else if (perigo.isEmpty()) 170.0 else 244.0) * (if (sala != null) min(1.3, 1.06 + 0.04 * e.presos) else 1.0) * dt
        while (v > 0 && i.step < i.path.size) { val q = i.path[i.step]; val d = hypot(q.x - i.x, q.y - i.y); if (d > 1) i.ang = atan2(q.y - i.y, q.x - i.x); if (d <= v) { i.x = q.x; i.y = q.y; i.step++; v -= d } else { val dx = (q.x - i.x) / d * v; val dy = (q.y - i.y) / d * v; if (sala != null) w.slide(i, dx, dy) else { i.x += dx; i.y += dy }; v = 0.0 } }
    }

    /** Encurralado, o larápio pula num bueiro e sai em outro, longe de todo mundo. */
    private fun bueiro(e: Evento, i: Enemy, dt: Double) {
        i.cd -= dt; if (i.cd > 0) return; val l = sala!!.pontos("bueiro"); val b = l.firstOrNull { hypot(it.x - i.x, it.y - i.y) < it.r + 30 } ?: return; if (w.players.values.none { longe(it, i.x, i.y) < 520 }) return
        val s = l.filter { it !== b }.shuffled(r).maxByOrNull { q -> w.players.values.minOf { longe(it, q.x, q.y) }.coerceAtMost(1100.0) }!!
        festa("sumiu", b.x, b.y); i.x = s.x; i.y = s.y; i.path = emptyList(); i.pathT = 0.0; i.step = 0; i.flee = 0.0; i.kx = 0.0; i.ky = 0.0; i.cd = 8.0; festa("surgiu", s.x, s.y); for (p in w.players.values) if (p.dicas.add("bueiro")) diz(p, "Ele foge pelos bueiros! Olhe a seta", "ladrao")
    }

    // ---------- pesqueiro ----------

    /** Dois ou três cardumes de cada vez, mudando de lugar. No fim aparece um dourado, que vale em dobro. */
    private fun cardumes(e: Evento, dt: Double) {
        val i = e.cardumes.iterator(); while (i.hasNext()) { val c = i.next(); c.vida -= dt; if (c.vida <= 0) { i.remove(); coisas.remove(c.coisa) } }
        if (!e.valendo) return; val perto = e.dura - e.t < FINAL
        if (perto && !e.fimPerto) { e.fimPerto = true; e.cardumes.forEach { coisas.remove(it.coisa) }; e.cardumes.clear(); novo(e, true, FINAL + 1); for (p in w.players.values) diz(p, "CARDUME DOURADO! Lá vale em dobro", "pesca") }
        e.onda -= dt; if (!perto && e.onda <= 0 && e.cardumes.size < 2 + w.players.size / 5) { e.onda = 2.0; novo(e, false, 15 + r.nextDouble() * 8) }
    }
    private fun novo(e: Evento, ouro: Boolean, vida: Double) { val p = sala!!.pontos("cardume").filter { q -> e.cardumes.none { hypot(it.x - q.x, it.y - q.y) < 420 } }.randomOrNull(r) ?: return; val c = Coisa(w.next(), if (ouro) "cardumeouro" else "cardume", p.x, p.y); coisas += c; e.cardumes += Cardume(p.x, p.y, ouro, vida, c) }
    /** Cardume ao alcance da linha de quem está na beira. */
    fun cardumeDe(p: Player) = vale("pescaria")?.cardumes?.filter { longe(p, it.x, it.y) < LINHA }?.maxByOrNull { if (it.ouro) 1 else 0 }

    // ---------- caça ao tesouro ----------

    private fun tesouro(e: Evento, dt: Double) {
        for (p in w.players.values) { if (p.cava <= 0) continue; if (!p.alive || p.voo != null || p.moving || p.dashT > 0) { p.cava = 0.0; continue }; p.cava -= dt; if (p.cava > 0) continue
            p.cava = 0.0; val c = e.covas.minByOrNull { longe(p, it[0], it[1]) }; val achou = c != null && longe(p, c[0], c[1]) < 105; coisas += Coisa(w.next(), if (achou) "bauzinho" else "buraco", p.x, p.y + 14)
            if (!achou) { festa("minhoca", p.x, p.y + 14, 0.0, p.id); continue }
            e.covas.remove(c); e.achados++; soma(p, if (sala != null && e.fimPerto) 2.0 else 1.0); festa("achou", p.x, p.y + 14, 0.0, p.id, e.achados); w.solta("part:${BOAS[r.nextInt(BOAS.size)]}", p.x, p.y); repeat(3) { w.solta("part:${comum()}", p.x, p.y) }
            if (e.covas.isNotEmpty()) for (o in w.players.values) if ((sala != null || o.id in e.aqui) && o !== p) diz(o, "${p.p.name} achou um tesouro! Restam ${e.covas.size}", "tesouro") }
        if (sala != null && e.valendo && !e.fimPerto && e.dura - e.t < FINAL) { e.fimPerto = true; for (p in w.players.values) diz(p, "O papagaio contou! Siga a seta: agora vale em dobro", "tesouro") }
        if (e.valendo && e.covas.isEmpty()) fim(e, "Todos os tesouros foram achados!", true)
    }
    /** De 0 (congelado) a 4 (fervendo): o quanto falta para o tesouro mais perto. */
    private fun calor(p: Player, e: Evento): Int { val d = e.covas.minOfOrNull { longe(p, it[0], it[1]) } ?: 9e9; return when { d < 105 -> 4; d < 230 -> 3; d < 420 -> 2; d < 660 -> 1; else -> 0 } }
    fun podeCavar(p: Player): Boolean { val e = vale("tesouro") ?: return false; return if (sala != null) m.groundAt(p.x, p.y) != Ground.BRIDGE else longe(p, e.x, e.y) < 1150 }
    fun cava(p: Player) { if (podeCavar(p) && p.cava <= 0) { p.path = emptyList(); p.moving = false; p.cava = 1.0; festa("cavando", p.x, p.y, 0.0, p.id) } }

    // ---------- prêmios ----------

    private fun comum() = COMUNS[r.nextInt(COMUNS.size)]
    /** Peça boa que mais falta faz: a de uma arma que a pessoa ainda não montou e já pode ter. */
    private fun boa(p: Profile): String { val falta = Catalog.weapons.filter { !p.hasWeapon(it.id) && it.minLevel <= p.level + 12 }.flatMap { a -> a.recipe.filter { (k, n) -> k in BOAS && p["part:$k"] < n }.keys }; return if (falta.isEmpty()) BOAS[r.nextInt(BOAS.size)] else falta[r.nextInt(falta.size)] }
    fun placar(e: Evento) = e.pontos.entries.filter { it.value >= 1 }.sortedWith(compareByDescending<Map.Entry<String, Double>> { it.value.toInt() }.thenBy { e.quando[it.key] ?: 0.0 })
    private fun fim(e: Evento, texto: String, deuCerto: Boolean) {
        val l = placar(e); val junto = e.tipo in COLETIVO; agora = null; e.bichos.forEach { it.hp = 0.0; w.enemies.remove(it) }; if (e.tipo == "tesouro") coisas.clear() else coisas.removeAll { it.tipo != "crianca" && it.tipo != "mamae" }; if (e.tipo != "crianca") coisas.clear(); falta = if (sala != null) DESCANSO else INTERVALO; if (e.tipo == "crianca") despede = 6.0
        val topo = l.take(3).mapNotNull { q -> w.players[q.key]?.let { it to q.value.toInt() } }
        for (p in w.players.values.toList()) { val pos = l.indexOfFirst { it.key == p.id }; val pts = if (pos >= 0) l[pos].value.toInt() else 0; val ganhou = LinkedHashMap<String, Int>(); var moedas = 0
            if (pos >= 0) { val bom = pts >= (MINIMO[e.tipo] ?: 1); fun da(id: String) { ganhou[id] = (ganhou[id] ?: 0) + 1 }
                val boas = if (!bom) 0 else if (junto) (if (deuCerto) (if (pos == 0 && l.size > 1) 2 else 1) else 0) else when (pos) { 0 -> 2; 1, 2 -> 1; else -> 0 }; repeat(boas) { da(boa(p.p)) }; repeat(if (bom) 3 else 1) { da(comum()) }; moedas = if (!bom) 4 else if (junto) (if (deuCerto) 25 else 10) else when (pos) { 0 -> 40; 1 -> 25; 2 -> 15; else -> 8 }
                for ((id, n) in ganhou) w.ganha(p, id, n); p.p.earn(moedas.toLong(), "evento"); p.p.add("stat:eventos", 1); if (pos == 0 && !junto) p.p.add("stat:vitorias", 1); w.ganhaXp(p, 12L + 4 * p.p.level) }
            w.ev(p.x, p.y, p.id) { v("evfim"); v(e.tipo); v(texto); v(pos + 1); v(pts); v(moedas); list { for ((id, n) in ganhou) list { v(id); v(n) } }; list { for ((o, n) in topo) list { v(o.id); v(o.p.name); v(o.p.lookString()); v(n) } } } }
    }
    private var despede = 0.0
    /** Depois do abraço, mãe e filho acenam um pouco antes de entrar. */
    fun adeus(dt: Double) { if (despede > 0) { despede -= dt; if (despede <= 0 && agora?.tipo != "crianca") coisas.removeAll { it.tipo == "crianca" || it.tipo == "mamae" } } }

    // ---------- o que cada um vê ----------

    private fun texto(p: Player, e: Evento): String {
        if (sala != null) return naSala(p, e)
        if (!e.valendo) return AVISOS.getValue(e.tipo)
        return when (e.tipo) {
            "crianca" -> when (e.estado) { 2 -> "Zumbi perto! Proteja o Pãozinho"; 1 -> "Fique junto! Faltam ${ceil(e.falta / 50).toInt()} m"; else -> "Ele está chorando. Chegue perto" }
            "cacada" -> "Derrote o máximo que conseguir"
            "pescaria" -> if (p.linha != null) "Puxe quando mexer!" else "Vale pescar em qualquer água"
            "caixa" -> if (e.z > 0) "Está caindo do céu..." else if (e.estado == 2) "Abriu! Pegue as peças" else if (e.estado == 1) "Zumbi no círculo! Limpe a área" else "Fique no círculo para abrir"
            "chuva" -> "Pegue as peças antes que sumam"
            "ladrao" -> "Acerte o Larápio para ele soltar peças"
            else -> if (longe(p, e.x, e.y) > 1150) "Volte para a área do tesouro" else QUENTE[calor(p, e)]
        }
    }
    private fun naSala(p: Player, e: Evento): String {
        if (!e.valendo) return REGRA.getValue(e.tipo)
        return when (e.tipo) {
            "pescaria" -> { val c = cardumeDe(p); if (p.linha != null) (if (p.linha!!.janela > 0) "PUXE!" else if (c?.ouro == true) "Cardume dourado: vale em dobro" else if (c != null) "Boa! Tem cardume aqui" else "Espere o anzol mexer") else if (c != null) "Jogue a linha aqui!" else if (e.fimPerto) "Corra para o cardume dourado!" else "Ache os peixes pulando" }
            "ladrao" -> if (e.presos == 0) "Encoste no larápio para pegar" else "Boa! O próximo é mais rápido"
            else -> if (m.groundAt(p.x, p.y) == Ground.BRIDGE) "Ponte não tem tesouro" else if (e.fimPerto) "Siga a seta! Vale em dobro" else QUENTE[calor(p, e)]
        }
    }
    fun escreve(p: Player, j: JsonWriter) {
        val e = agora ?: return; val l = placar(e); val pos = l.indexOfFirst { it.key == p.id }; val q = when (e.tipo) { "crianca", "caixa" -> e.q; "ladrao" -> if (sala != null) -1.0 else e.q; "tesouro" -> if (e.valendo && (sala != null || longe(p, e.x, e.y) < 1150)) calor(p, e).toDouble() else -1.0; else -> -1.0 }
        with(j) { key("W"); obj { s("k", e.tipo); n("t", if (e.valendo) e.dura - e.t else e.t); n("x", e.x); n("y", e.y); n("z", e.z); n("lugar", if (e.temLugar) 1 else 0); n("est", e.estado); s("txt", texto(p, e)); n("meu", if (pos >= 0) l[pos].value.toInt() else 0); n("pos", pos + 1); n("ir", if (podeVir(p)) 1 else 0); n("q", q); if (sala != null) { n("dura", e.dura); if (e.tipo == "ladrao") n("presos", e.presos); if (e.tipo == "tesouro" && e.valendo) { n("faltam", e.covas.size); n("todos", e.total) } }; arr("top", l.take(3)) { list { v(it.key); v(w.players[it.key]?.p?.name ?: ""); v(it.value.toInt()) } } } }
    }
    /** A trilha aponta para o acontecimento de quem veio ou está por perto. */
    fun alvo(p: Player): DoubleArray? { val e = agora ?: return null
        if (sala != null) { if (!e.valendo || p.linha != null || p.cava > 0) return null
            val q = when (e.tipo) { "ladrao" -> e.bichos.map { it.x to it.y }; "pescaria" -> e.cardumes.filter { it.ouro || !e.fimPerto }.map { it.x to it.y }; else -> if (e.fimPerto) e.covas.map { it[0] to it[1] } else emptyList() }.minByOrNull { longe(p, it.first, it.second) } ?: return null
            if (longe(p, q.first, q.second) < (if (e.tipo == "pescaria") LINHA - 40 else if (e.tipo == "ladrao") 330.0 else 90.0)) return null; if (e.tipo != "pescaria") return doubleArrayOf(q.first, q.second, 0.0); val b = m.free(q.first, q.second); return doubleArrayOf(b[0], b[1], 0.0) }
        if (!e.temLugar || p.id !in e.veio && longe(p, e.x, e.y) > 2600) return null; if (longe(p, e.x, e.y) < (if (e.tipo == "chuva" || e.tipo == "tesouro") 700.0 else 160.0)) return null; if (e.tipo == "pescaria" && e.valendo && longe(p, e.x, e.y) < 900) return null; return doubleArrayOf(e.x, e.y, 0.0) }

    companion object {
        const val AVISO = 12.0; const val PRIMEIRO = 70.0; const val INTERVALO = 75.0; const val RODA = 240.0; const val AREA = 640.0; const val TESOUROS = 5
        /** Nas salas: primeira rodada, intervalo entre rodadas, contagem antes de valer, últimos segundos, alcance da mão e da linha. */
        const val ENTRADA = 2.0; const val DESCANSO = 9.0; const val ESPERA = 8.0; const val FINAL = 28.0; const val BRACO = 112.0; const val LINHA = 430.0
        val RODADA = mapOf("pescaria" to 120.0, "ladrao" to 120.0, "tesouro" to 140.0)
        val REGRA = mapOf("pescaria" to "Pesque perto dos peixes pulando!", "ladrao" to "Encoste nos larápios para prender!", "tesouro" to "Siga o quente e frio e cave!")
        val TIPOS = listOf("crianca", "cacada", "pescaria", "caixa", "chuva", "ladrao", "tesouro")
        /** Nestes todo mundo ganha junto; nos outros vale a colocação. */
        val COLETIVO = setOf("crianca", "caixa")
        val BOAS = listOf("engrenagem", "cristal", "gema"); val COMUNS = Catalog.partIds.filter { it !in BOAS && it != "retalho" }
        /** Pontos para o prêmio cheio: aparecer e ficar parado não rende peça boa. */
        val MINIMO = mapOf("crianca" to 8, "cacada" to 6, "pescaria" to 4, "caixa" to 5, "chuva" to 4, "ladrao" to 3, "tesouro" to 1)
        val AVISOS = mapOf("crianca" to "O Pãozinho se perdeu da mamãe!", "cacada" to "Prepare a arma!", "pescaria" to "Pegue sua vara e ache uma água", "caixa" to "Olhe para o céu!", "chuva" to "Vai chover peça!", "ladrao" to "O Larápio roubou um saco de peças!", "tesouro" to "Tem tesouro enterrado por aqui")
        val QUENTE = listOf("Congelado... ande mais", "Frio", "Morno", "Quente!", "FERVENDO! Cave aqui!")
    }
}
