package br.com.gororoba.core

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.random.Random

/** Viagem pelo ar: canhão, gêiser, cogumelo, escorregador, bondinho e paraquedas. Quem voa não apanha e não é empurrado. */
class Voo(val jeito: String, val x0: Double, val y0: Double, val x1: Double, val y1: Double, val alto: Double, val dura: Double) { var t = 0.0 }
/** Coisa solta no chão que faz parte de uma brincadeira. */
class Coisa(val id: Int, val tipo: String, var x: Double, var y: Double, var z: Double = 0.0, var vida: Double = 1e9) { var vx = 0.0; var vy = 0.0; var vz = 0.0 }
/** Caixa de comida para levar até uma casa antes do tempo acabar. */
class Pedido(val casa: Building, var falta: Double, val total: Double, val longe: Double) { val x get() = casa.x + casa.w / 2; val y get() = casa.y + 70 }
/** Linha na água: primeiro espera, depois tem um instante para puxar. */
class Linha(val x: Double, val y: Double, var espera: Double) { var janela = 0.0 }
/** Botão que aparece na tela quando dá para fazer alguma coisa ali. */
class Convite(val id: String, val texto: String, val pronto: Boolean = true)

/**
 * As brincadeiras de cada bairro. Tudo é decidido aqui, no servidor: o aparelho só mostra.
 * 0 Panelão da turma, 1 Batata quente, 2 Entrega relâmpago, 3 Pesca, 4 Batatinha frita 1 2 3, 5 Galinhas fujonas e escorregador, 6 Liquidação,
 * 7 Esteiras e prensas, 8 Coroa do rei e canhões, 9 Gelo e bondinho, 10 Gêiseres, 11 Cogumelos que pulam, 12 Pega-fantasma.
 */
internal class Brincadeiras(private val w: World, private val r: Random) {
    private val m = w.map
    val coisas = ArrayList<Coisa>()
    private fun turma(x: Double, y: Double, raio: Double) = w.players.values.filter { it.alive && it.voo == null && it.level == 0 && hypot(it.x - x, it.y - y) < raio }
    private fun longe(p: Player, q: Planta.Ponto) = hypot(p.x - q.x, p.y - q.y)
    private fun festa(tipo: String, x: Double, y: Double, z: Double = 0.0, quem: String = "", n: Int = 0) = w.ev(x, y) { v("festa"); v(tipo); v(x); v(y); v(z); v(quem); v(n) }
    private fun diz(p: Player, texto: String, icone: String = "") = w.toast(p.id, "festa", texto, icone)
    private fun dizTodos(texto: String, icone: String) = w.players.values.forEach { diz(it, texto, icone) }
    /** Moedas de brincadeira saem de uma bolsa que enche devagar: divertido, mas não vira máquina de dinheiro. */
    fun premia(p: Player, n: Int) { val g = min(n, p.bolsa.toInt()); if (g <= 0) return; p.bolsa -= g; p.p.earn(g.toLong(), "festa"); w.ev(p.x, p.y, p.id) { v("coin"); v(g); v(p.x); v(p.y); v(p.z + 120) } }

    // ---------- voar ----------

    /** Chegada de quem aceitou um convite: desce de paraquedas em chão firme, a poucos passos de quem chamou. */
    fun desce(p: Player, x: Double, y: Double) {
        val a = r.nextDouble() * 2 * PI; var q = m.free(x, y)
        for (k in 0 until 16) { val c = m.free(x + cos(a + k * 0.4) * (170 + k * 10), y + sin(a + k * 0.4) * (150 + k * 10)); if (m.groundAt(c[0], c[1]) != Ground.WATER && m.path(0, c[0], c[1], 0, x, y).isNotEmpty()) { q = c; break } }
        p.x = q[0] - 150; p.y = q[1]; p.trail.clear(); lanca(p, "paraquedas", q[0], q[1], 1150.0, 3.0, false)
    }
    fun lanca(p: Player, jeito: String, x: Double, y: Double, alto: Double, dura: Double, conta: Boolean = true) {
        val q = m.free(x, y); p.voo = Voo(jeito, p.x, p.y, q[0], q[1], alto, dura); p.path = emptyList(); p.moving = false; p.climbing = false; p.falling = true; p.dashT = 0.0; p.target = 0; p.pvpTarget = ""; p.level = 0; p.chest = -1
        p.ang = atan2(q[1] - p.y, q[0] - p.x); if (conta) p.p.add("stat:voos", 1); festa(jeito, p.x, p.y, 0.0, p.id)
    }
    /** Verdade enquanto a pessoa está no ar: aí as pernas não mandam nada. */
    fun voa(p: Player, dt: Double): Boolean {
        val v = p.voo ?: return false; v.t += dt; val q = (v.t / v.dura).coerceAtMost(1.0); val u = 1 - q
        when (v.jeito) {
            "bonde" -> { p.x = v.x0 + (v.x1 - v.x0) * q; p.y = v.y0 + (v.y1 - v.y0) * q; p.z = (201 - 260 * u * q) * min(1.0, min(q, u) * 16) }
            // sobe num pulo até a ponta do morro e desce sentado pelo tobogã
            "escorrega" -> if (q < 0.34) { val k = q / 0.34; p.x = v.x0 + (MORRO_X - v.x0) * k; p.y = v.y0 + (MORRO_Y - v.y0) * k; p.z = MORRO_Z * k + sin(k * PI) * 170 } else { val k = (q - 0.34) / 0.66; val d = min(1.0, k / 0.62); p.x = MORRO_X + (v.x1 - MORRO_X) * max(0.0, (k - 0.62) / 0.38); p.y = if (k < 0.62) MORRO_Y + (MORRO_PE - MORRO_Y) * d else MORRO_PE + (v.y1 - MORRO_PE) * ((k - 0.62) / 0.38); p.z = MORRO_Z * (1 - d) }
            "paraquedas" -> { p.x = v.x0 + (v.x1 - v.x0) * q + sin(v.t * 2.6) * 46 * u; p.y = v.y0 + (v.y1 - v.y0) * q; p.z = v.alto * u }
            else -> { p.x = v.x0 + (v.x1 - v.x0) * q; p.y = v.y0 + (v.y1 - v.y0) * q; p.z = 4 * v.alto * q * u }
        }
        if (q >= 1) { p.voo = null; p.x = v.x1; p.y = v.y1; p.z = 0.0; p.falling = false; p.pula = 1.3; p.bubble = max(p.bubble, 0.7); festa("pouso", p.x, p.y, 0.0, p.id) }
        return true
    }

    // ---------- chão que age em quem pisa ----------

    private fun dentro(z: Planta.Zona, x: Double, y: Double) = if (z.h == 0.0) hypot(x - z.x, y - z.y) < z.w else x > z.x && x < z.x + z.w && y > z.y && y < z.y + z.h
    /** Depois de andar: esteira leva junto e gelo faz escorregar. `bx`,`by` é onde a pessoa estava antes do passo. */
    fun chao(p: Player, bx: Double, by: Double, dt: Double) {
        p.passo = if (dt > 0) hypot(p.x - bx, p.y - by) / dt else 0.0
        if (p.level != 0 || p.climbing || p.voo != null) { p.mole.fill(0.0); return }
        val zona = m.zonas.firstOrNull { dentro(it, p.x, p.y) }
        if (zona?.tipo == "esteira") { w.shove(p, zona.dx * ESTEIRA * dt, zona.dy * ESTEIRA * dt); val a = p.path.getOrNull(p.step); if (p.moving && a != null && !m.clear(p.x, p.y, a.x, a.y)) p.path.lastOrNull()?.let { w.goTo(p, it.x, it.y, it.z) } }
        if (zona?.tipo != "gelo") { if (p.mole[0] != 0.0 || p.mole[1] != 0.0) p.mole.fill(0.0); return }
        if (p.dashT > 0) { p.mole[0] = cos(p.dashA) * 760; p.mole[1] = sin(p.dashA) * 760; return }
        val k = min(1.0, dt * (if (p.moving) 2.1 else 1.0)); p.mole[0] += ((p.x - bx) / dt * 1.25 - p.mole[0]) * k; p.mole[1] += ((p.y - by) / dt * 1.25 - p.mole[1]) * k
        p.x = bx; p.y = by; w.shove(p, p.mole[0] * dt, 0.0); if (abs(p.x - bx) < 0.01) p.mole[0] *= -0.5; val y0 = p.y; w.shove(p, 0.0, p.mole[1] * dt); if (abs(p.y - y0) < 0.01) p.mole[1] *= -0.5
        val a = p.path.getOrNull(p.step); if (p.moving && a != null && hypot(a.x - p.x, a.y - p.y) < 90) { p.step++; if (p.step >= p.path.size) p.moving = false }
    }

    // ---------- 0 Panelão da turma ----------

    private val panela = m.things.first { it.kind == "panelao" }; private val lista = listOf("cebola", "alho", "cenoura", "abobora", "limao", "queijo", "batata1", "repolho")
    var naPanela = 0; private var panelaT = 0.0; private var ingredienteT = 0.0
    fun metaPanela() = 3 + min(4, turma(panela.x, panela.y, 2600.0).size - 1).coerceAtLeast(0)
    private fun panelao(dt: Double) {
        panelaT -= dt; ingredienteT -= dt; val perto = w.players.values.any { hypot(it.x - panela.x, it.y - panela.y) < 3300 }
        if (!perto) { coisas.removeAll { it.tipo.startsWith("ing:") }; return }
        if (panelaT <= 0 && ingredienteT <= 0 && coisas.count { it.tipo.startsWith("ing:") } < 9) { ingredienteT = 0.5
            val a = r.nextDouble() * 2 * PI; val d = 620 + r.nextDouble() * 900; val q = m.free(panela.x + cos(a) * d, panela.y + sin(a) * d); if (m.path(0, q[0], q[1], 0, panela.x, panela.y + 400).isNotEmpty()) coisas += Coisa(w.next(), "ing:${lista[r.nextInt(lista.size)]}", q[0], q[1]) }
        for (p in w.players.values) {
            if (!p.alive || p.voo != null || p.level != 0) continue
            if (p.leva.isEmpty()) { val c = coisas.firstOrNull { it.tipo.startsWith("ing:") && hypot(it.x - p.x, it.y - p.y) < 70 } ?: continue; coisas -= c; p.leva = c.tipo; festa("pegou", p.x, p.y, 0.0, p.id); if (p.dicas.add("panelao")) diz(p, "Leve até o Panelão da praça!", "panelao") }
            else if (p.leva.startsWith("ing:") && hypot(p.x - panela.x, p.y - panela.y) < 430) {
                p.leva = ""; naPanela++; premia(p, 3); festa("panela", panela.x, panela.y, 330.0, p.id, naPanela)
                if (naPanela >= metaPanela()) { naPanela = 0; panelaT = 40.0; coisas.removeAll { it.tipo.startsWith("ing:") }; festa("banquete", panela.x, panela.y, 330.0)
                    for (o in turma(panela.x, panela.y, 1700.0)) { o.hp = o.p.maxHp(); o.turbo = 25.0; o.furia = 25.0; premia(o, 12); o.p.add("stat:banquetes", 1); diz(o, "Tá na mesa! Vida cheia, velocidade e força por 25 segundos", "panelao") } }
            }
        }
    }

    // ---------- 1 Batata quente ----------

    private val pBatata = m.pontos(1, "batata").first(); private val nela = LinkedHashSet<String>(); var dono = ""; private var batataT = 0.0; private var travaB = 0.0
    private fun batata(dt: Double) {
        if (dono.isEmpty()) return; batataT -= dt; travaB -= dt
        nela.removeAll { val p = w.players[it]; p == null || !p.alive || p.voo != null || longe(p, pBatata) > 1350 }
        if (nela.size < 2) { nela.firstOrNull()?.let { w.players[it] }?.let { premia(it, 8); diz(it, "Só sobrou você. Ganhou!", "batata") }; dono = ""; nela.clear(); return }
        if (dono !in nela) { dono = nela.random(r); travaB = 1.0 }
        val d = w.players.getValue(dono); d.turbo = max(d.turbo, 0.2); nela.forEach { w.players.getValue(it).festa = 1.0 }
        if (travaB <= 0) nela.mapNotNull { w.players[it] }.filter { it !== d && it.level == d.level && hypot(it.x - d.x, it.y - d.y) < 82 }.randomOrNull(r)?.let { dono = it.id; travaB = 0.9; festa("passou", it.x, it.y, 100.0, it.id) }
        if (batataT > 0) return
        val q = w.players.getValue(dono); festa("estouro", q.x, q.y, 60.0, q.id); q.tostado = 5.0
        for (id in nela) { val o = w.players.getValue(id); if (o === q) { diz(o, "BUM! A batata estourou em você", "batata") } else { premia(o, 15); o.p.add("stat:batatas", 1); diz(o, "${q.p.name} ficou com a batata. Você ganhou!", "batata") } }
        dono = ""; nela.clear()
    }

    // ---------- 2 Entrega relâmpago ----------

    private val pEntrega = m.pontos(2, "entrega").first(); private val casas2 = m.buildings.filter { it.district == 2 }
    private fun entregas(dt: Double) {
        for (p in w.players.values) { val e = p.pedido ?: continue; e.falta -= dt
            if (!p.alive) { p.pedido = null; continue }
            if (hypot(p.x - e.x, p.y - e.y) < 125 && p.level == 0 && p.voo == null) { p.pedido = null; val rapido = e.falta > e.total * 0.3; premia(p, 6 + (e.longe / 260).toInt() + (if (rapido) 6 else 0)); p.p.add("stat:entregas", 1); festa("entregou", p.x, p.y, 0.0, p.id); diz(p, if (rapido) "Entrega voando! Gorjeta extra" else "Entregue quentinho!", "entrega"); continue }
            if (e.falta <= 0) { p.pedido = null; diz(p, "Esfriou... pegue outro pedido", "entrega"); continue }
            // quem passa na esquiva por cima rouba a caixa
            val ladrao = w.players.values.firstOrNull { it !== p && it.alive && it.dashT > 0 && it.pedido == null && it.voo == null && it.level == p.level && hypot(it.x - p.x, it.y - p.y) < 90 } ?: continue
            p.pedido = null; e.falta += 3; ladrao.pedido = e; festa("roubou", ladrao.x, ladrao.y, 90.0, ladrao.id); diz(ladrao, "Você roubou a entrega! Corre!", "entrega"); diz(p, "${ladrao.p.name} roubou sua entrega!", "entrega")
        }
    }

    // ---------- 3 Pesca ----------

    private class Peixe(val nome: String, val moedas: Int, val peso: Int)
    private val peixes = listOf(Peixe("uma bota velha", 1, 16), Peixe("uma alga", 1, 12), Peixe("uma sardinha", 4, 26), Peixe("um camarão", 6, 18), Peixe("uma lula", 8, 12), Peixe("um siri de lata", 10, 9), Peixe("um peixe-colher", 15, 5), Peixe("o PEIXE DOURADO", 40, 2))
    private val pPesca = m.pontos(3, "pesca")
    private fun pesca(dt: Double) {
        for (p in w.players.values) { val l = p.linha ?: continue
            if (!p.alive || p.voo != null || hypot(p.x - l.x, p.y - l.y) > 45) { p.linha = null; continue }
            if (l.janela > 0) { l.janela -= dt; if (l.janela <= 0) { p.linha = null; diz(p, "Escapou! Puxe assim que o anzol mexer", "pesca") } }
            else { l.espera -= dt; if (l.espera <= 0) { l.janela = 1.1; w.ev(p.x, p.y, p.id) { v("festa"); v("fisgou"); v(p.x); v(p.y); v(150.0); v(p.id); v(0) } } } }
    }
    /** No campeonato vale qualquer beira de água, em qualquer bairro. */
    private fun naBeira(p: Player): Boolean { for (i in 0 until 12) { val a = i * PI / 6; if (m.groundAt(p.x + cos(a) * 120, p.y + sin(a) * 120) == Ground.WATER && m.groundAt(p.x + cos(a) * 175, p.y + sin(a) * 175) == Ground.WATER) return true }; return false }
    private fun puxa(p: Player, l: Linha) { p.linha = null; if (l.janela <= 0) { diz(p, "Cedo demais, espantou o peixe", "pesca"); return }
        val c = w.eventos.cardumeDe(p); val lista = if (c == null) peixes else peixes.filter { it.moedas >= 4 }; var q = r.nextInt(lista.sumOf { it.peso }); val f = lista.first { q -= it.peso; q < 0 }; premia(p, f.moedas); p.p.add("stat:peixes", 1)
        // na sala, puxar no susto rende mais e o cardume dourado vale em dobro
        val noTempo = w.sala != null && l.janela > 0.7; val pontos = (f.moedas + (if (noTempo) 2 else 0)) * (if (c?.ouro == true) 2 else 1); w.eventos.pescou(p, pontos); festa("peixe", p.x, p.y, 60.0, p.id, if (w.sala != null) pontos else f.moedas); if (noTempo) w.ev(p.x, p.y, p.id) { v("festa"); v("notempo"); v(p.x); v(p.y); v(170.0); v(p.id); v(2) }; if (f.moedas >= 40) dizTodos("${p.p.name} pescou ${f.nome}!", "pesca") else if (w.sala == null) diz(p, "Você pescou ${f.nome}!", "pesca") }

    // ---------- 4 Batatinha frita 1, 2, 3 ----------

    private val quintal = m.pisos.first { it.tipo == "batatinha" }; private val largadaX = quintal.x + 250; private val chegadaX = quintal.x + quintal.w - 250
    /** Quem está jogando e em que lugar chegou (0 ainda correndo). */
    val roda = LinkedHashMap<String, Int>(); var olhando = false; var contaT = 0.0; var rodaT = 0.0; private var fase = 0.0; private var faseTotal = 1.0; private var folga = 0.0; private var chegaram = 0
    private fun noQuintal(p: Player, sobra: Double) = p.level == 0 && p.x > quintal.x - sobra && p.x < quintal.x + quintal.w + sobra && p.y > quintal.y - sobra && p.y < quintal.y + quintal.h + sobra
    private fun naLargada(p: Player) = noQuintal(p, 60.0) && p.x < largadaX + 130
    private fun vira() { olhando = !olhando; faseTotal = if (olhando) 1.5 + r.nextDouble() * 1.2 else 1.5 + r.nextDouble() * 2.3; fase = faseTotal; folga = 0.5; festa(if (olhando) "olhou" else "cantou", chegadaX + 130, quintal.y + quintal.h / 2, 300.0, "", (faseTotal * 10).toInt()) }
    private fun batatinha(dt: Double) {
        if (roda.isEmpty()) return; roda.keys.removeAll { val p = w.players[it]; p == null || !p.alive || (p.voo == null && !noQuintal(p, 260.0)) }
        if (roda.isEmpty()) { olhando = false; return }
        for (id in roda.keys) w.players.getValue(id).festa = 1.0
        // A Batatona não divide o quintal: zumbi que entra vira fumaça enquanto a turma brinca.
        for (i in w.enemies.filter { !it.dead && it.level == 0 && it.k.zombie && it.x > quintal.x - 60 && it.x < quintal.x + quintal.w + 60 && it.y > quintal.y - 60 && it.y < quintal.y + quintal.h + 60 }) { w.enemies.remove(i); w.ev(i.x, i.y) { v("puff"); v(i.x); v(i.y) } }
        if (contaT > 0) { val antes = ceil(contaT).toInt(); contaT -= dt; if (contaT > 0 && ceil(contaT).toInt() != antes && contaT < 3) festa("conta", quintal.x + 200, quintal.y + quintal.h / 2, 160.0, "", ceil(contaT).toInt())
            for (id in roda.keys) w.players.getValue(id).let { if (it.x > largadaX) { it.x = largadaX; it.path = emptyList(); it.moving = false } }
            if (contaT <= 0) { olhando = true; vira(); rodaT = 80.0; chegaram = 0; festa("largou", quintal.x + 200, quintal.y + quintal.h / 2, 160.0) }; return }
        rodaT -= dt; fase -= dt; folga -= dt; if (fase <= 0) vira()
        for ((id, lugar) in roda.toList()) { if (lugar > 0) continue; val p = w.players.getValue(id); if (p.voo != null) continue
            if (p.x >= chegadaX) { chegaram++; roda[id] = chegaram; premia(p, max(8, 26 - 6 * chegaram)); p.p.add("stat:batatinhas", 1); festa("chegou", p.x, p.y, 0.0, id, chegaram); diz(p, if (chegaram == 1) "Primeiro lugar! A Batatona nem viu" else "Você chegou em $chegaram° lugar!", "batatinha"); continue }
            if (olhando && folga <= 0 && (p.moving || p.dashT > 0)) { festa("flagra", p.x, p.y, 120.0, id); lanca(p, "voou", quintal.x + 90 + r.nextDouble() * 90, (p.y + quintal.y + quintal.h / 2) / 2, 420.0, 1.2) } }
        if (rodaT > 0 && roda.values.any { it == 0 }) return
        for ((id, lugar) in roda) if (lugar == 0) w.players[id]?.let { diz(it, "Acabou o tempo! Tente de novo", "batatinha") }
        roda.clear(); olhando = false
    }
    /** O que a Batatona faz agora: 0 cochila, 1 canta de costas, 2 olha, 3 espera a turma; e quanto da vez já passou. */
    fun boneca(p: Player): DoubleArray? = if (roda.isEmpty() || hypot(p.x - chegadaX, p.y - quintal.y) > 2700) null else doubleArrayOf(if (contaT > 0) 3.0 else if (olhando) 2.0 else 1.0, if (contaT > 0) 0.0 else (1 - fase / faseTotal).coerceIn(0.0, 1.0))

    // ---------- 5 Galinhas fujonas e escorregador ----------

    private val pMorro = m.pontos(5, "escorrega").first(); private val pGalo = m.pontos(5, "galinheiro").first(); val galinhas = ArrayList<Coisa>(); var galT = 0.0; val cesta = LinkedHashMap<String, Int>()
    private fun galinheiro(dt: Double) {
        if (w.players.values.none { longe(it, pGalo) < 3000 }) { galinhas.clear(); if (galT > 0) { galT = 0.0; cesta.clear() }; return }
        if (galinhas.size < 7 && r.nextDouble() < dt * 2) { val a = r.nextDouble() * 2 * PI; val d = 420 + r.nextDouble() * 800; val q = m.free(pGalo.x + cos(a) * d, pGalo.y + sin(a) * d); if (m.groundAt(q[0], q[1]) != Ground.WATER && m.path(0, q[0], q[1], 0, pGalo.x, pGalo.y).isNotEmpty()) galinhas += Coisa(w.next(), if (galinhas.none { it.tipo == "galinhaouro" } && r.nextInt(5) == 0) "galinhaouro" else "galinha", q[0], q[1]) }
        for (g in galinhas) { val ouro = g.tipo == "galinhaouro"; val medo = w.players.values.filter { it.alive && it.voo == null && it.level == 0 && it.leva.isEmpty() && hypot(it.x - g.x, it.y - g.y) < (if (ouro) 330 else 260) }.minByOrNull { hypot(it.x - g.x, it.y - g.y) }
            g.vida -= dt; var a = atan2(g.vy, g.vx); val v: Double
            if (medo != null) { a = atan2(g.y - medo.y, g.x - medo.x) + sin(w.clock * 5 + g.id) * 0.75; v = if (ouro) 282.0 else 236.0 } else { g.vz -= dt; if (g.vz <= 0) { g.vz = 1.0 + r.nextDouble() * 2.4; a = if (hypot(g.x - pGalo.x, g.y - pGalo.y) > 1250) atan2(pGalo.y - g.y, pGalo.x - g.x) else r.nextDouble() * 2 * PI; g.vx = cos(a); g.vy = sin(a); g.vida = if (r.nextInt(3) == 0) 0.0 else 1e9 }; v = if (g.vida > 1e6) 55.0 else 0.0 }
            if (v == 0.0) continue; for (k in 0 until 7) { val b = a + (if (k % 2 == 0) 1 else -1) * k * 0.42; val x = g.x + cos(b) * v * dt; val y = g.y + sin(b) * v * dt; if (m.isBlocked(x, y) || m.isBlocked(x + cos(b) * 26, y + sin(b) * 26) || m.groundAt(x, y) == Ground.WATER) continue; g.x = x; g.y = y; g.vx = cos(b); g.vy = sin(b); break } }
        if (galT > 0) { galT -= dt; if (galT <= 0) { val l = cesta.entries.sortedByDescending { it.value }; l.firstOrNull()?.let { (id, n) -> w.players[id]?.let { g -> premia(g, 12 + 2 * l.size); for (c in l) w.players[c.key]?.let { o -> diz(o, if (o === g) "Você é o rei do galinheiro: $n galinhas!" else "${g.p.name} pegou mais: $n galinhas", "galinha") } } }; cesta.clear() } }
        for (p in w.players.values) { if (!p.alive || p.voo != null || p.level != 0) continue
            if (p.leva.isEmpty()) { val g = galinhas.firstOrNull { hypot(it.x - p.x, it.y - p.y) < 68 } ?: continue; galinhas -= g; p.leva = g.tipo; if (galT <= 0) { galT = 90.0; cesta.clear() }; cesta.getOrPut(p.id) { 0 }; festa("agarrou", p.x, p.y, 0.0, p.id); if (p.dicas.add("galinha")) diz(p, "Leve a galinha para o galinheiro!", "galinha") }
            else if (p.leva.startsWith("galinha") && longe(p, pGalo) < pGalo.r) { val n = if (p.leva == "galinhaouro") 3 else 1; p.leva = ""; cesta[p.id] = (cesta[p.id] ?: 0) + n; premia(p, 5 * n); p.p.add("stat:galinhas", n.toLong()); festa("galinheiro", p.x, p.y, 0.0, p.id, cesta.getValue(p.id)) } }
    }

    // ---------- 6 Liquidação relâmpago ----------

    private val pLoja = m.pontos(6, "liquidacao").first(); var liquidaT = 150.0; var liquida = 0.0; private val pegou = HashMap<String, Int>()
    private fun liquidacao(dt: Double) {
        if (liquida <= 0) { liquidaT -= dt; if (liquidaT > 0) return; if (w.players.values.none { longe(it, pLoja) < 2600 }) { liquidaT = 20.0; return }
            liquida = 45.0; pegou.clear(); repeat(24) { val a = r.nextDouble() * 2 * PI; val d = 120 + r.nextDouble() * (pLoja.r + 250); val q = m.free(pLoja.x + cos(a) * d * 0.8, pLoja.y + sin(a) * d * 1.5); coisas += Coisa(w.next(), "cupom", q[0], q[1]) }; dizTodos("LIQUIDAÇÃO no Shopping! Pegue os cupons em 45 segundos", "cupom"); festa("sirene", pLoja.x, pLoja.y, 100.0); return }
        liquida -= dt
        for (p in w.players.values) { if (!p.alive || p.voo != null || p.level != 0) continue; val c = coisas.firstOrNull { it.tipo == "cupom" && hypot(it.x - p.x, it.y - p.y) < 80 } ?: continue; coisas -= c; pegou[p.id] = (pegou[p.id] ?: 0) + 1; p.festa = 4.0; premia(p, 2); festa("cupom", c.x, c.y, 40.0, p.id, pegou.getValue(p.id)) }
        if (liquida > 0 && coisas.any { it.tipo == "cupom" }) return
        liquida = 0.0; liquidaT = 330.0; coisas.removeAll { it.tipo == "cupom" }; val (id, n) = pegou.maxByOrNull { it.value } ?: return; val g = w.players[id] ?: return; premia(g, 10); for (o in w.players.values) if (o === g || o.id in pegou) diz(o, if (o === g) "Você foi o rei da liquidação: $n cupons!" else "${g.p.name} pegou mais: $n cupons", "cupom")
    }

    // ---------- 7 Esteiras e prensas ----------

    private val prensas = m.pontos(7, "prensa"); private val batida = DoubleArray(prensas.size)
    private fun fabrica(dt: Double) {
        for (e in w.enemies) if (e.level == 0 && !e.dead && e.k.raid == null) m.zonas.firstOrNull { it.tipo == "esteira" && dentro(it, e.x, e.y) }?.let { w.slide(e, it.dx * ESTEIRA * dt, it.dy * ESTEIRA * dt) }
        prensas.forEachIndexed { i, q -> val fase = (w.clock + fasePrensa(q.x, q.y)) / PRENSA % 1.0; val bateu = fase >= 0.1 && batida[i] < 0.1; batida[i] = fase; if (!bateu) return@forEachIndexed
            if (w.players.values.any { longe(it, q) < 1500 }) festa("prensa", q.x, q.y)
            for (p in w.players.values) if (p.alive && p.level == 0 && p.voo == null && abs(p.x - q.x) < 92 && abs(p.y - q.y) < 62 && p.dashT <= 0 && p.bubble <= 0) { p.amassado = 2.6; p.hp = max(p.p.maxHp() * 0.12, p.hp - p.p.maxHp() * 0.16); p.hurtT = 0.4; p.calm = 0.0; festa("ploft", p.x, p.y, 0.0, p.id) }
            for (e in w.enemies) if (!e.dead && e.level == 0 && abs(e.x - q.x) < 92 && abs(e.y - q.y) < 62) w.players.values.filter { longe(it, q) < 1300 && it.alive }.minByOrNull { longe(it, q) }?.let { p -> w.machuca(p, e, e.maxHp * (if (e.k.brain == Brain.BOSS || e.k.raid != null) 0.04 else 0.8)) } }
    }

    // ---------- 8 Coroa do rei e canhões ----------

    private val pTrono = m.pontos(8, "trono").first(); private val canhoes = m.pontos(8, "canhao"); private val pousos8 = m.pontos(8, "pouso")
    var rei = ""; var reinado = 0.0; private var tronoT = 0.0; private var pretendente = ""; private var tributo = 0.0; private var coroaVolta = 0.0
    private fun coroa(dt: Double) {
        val q = w.players[rei]
        if (rei.isNotEmpty()) { if (q == null) { rei = ""; return }; reinado += dt; tributo += dt; if (tributo >= 10) { tributo = 0.0; premia(q, 3); festa("tributo", q.x, q.y, 120.0, q.id) }
            if (reinado >= 180) { premia(q, 20); q.p.add("stat:reinados", 1); dizTodos("${q.p.name} reinou por 3 minutos! A coroa voltou ao trono", "coroa"); rei = ""; coroaVolta = 30.0 }; return }
        coroaVolta -= dt; if (coroaVolta > 0) return
        val aqui = turma(pTrono.x, pTrono.y, pTrono.r); if (aqui.size != 1) { if (aqui.isEmpty()) { tronoT = 0.0; pretendente = "" }; return }
        val p = aqui[0]; if (p.id != pretendente) { pretendente = p.id; tronoT = 0.0; if (p.dicas.add("trono")) diz(p, "Fique no trono para virar rei!", "coroa") }; tronoT += dt; if (tronoT >= 4) coroar(p, "")
    }
    fun noTrono(p: Player) = if (rei.isEmpty() && pretendente == p.id && tronoT > 0) tronoT / 4 else -1.0
    private fun coroar(p: Player, de: String) { rei = p.id; reinado = 0.0; tributo = 0.0; tronoT = 0.0; pretendente = ""; festa("coroa", p.x, p.y, 140.0, p.id); for (o in w.players.values) diz(o, if (o === p) "Você é o rei! Ninguém pode acertar você" else if (o.id == de) "${p.p.name} tomou sua coroa!" else "${p.p.name} é o rei! Acerte para tomar a coroa", "coroa") }
    /** Acertou o rei num duelo: a coroa troca de cabeça. */
    fun tomaCoroa(quem: Player, em: Player) { if (em.id == rei && quem.alive) coroar(quem, em.id) }
    fun bateu(quem: Player, em: Player) { tomaCoroa(quem, em); if (em.leva.isNotEmpty()) solta(em) }
    fun caiu(p: Player) { solta(p); p.voo = null; p.linha = null; if (p.id == rei) { rei = ""; dizTodos("O rei caiu! A coroa voltou ao trono do Castelo", "coroa") } }
    private fun solta(p: Player) { if (p.leva.startsWith("ing:")) coisas += Coisa(w.next(), p.leva, p.x, p.y) else if (p.leva.startsWith("galinha")) galinhas += Coisa(w.next(), p.leva, p.x, p.y); p.leva = "" }
    /** Larga o que estiver fazendo para ir a um acontecimento do mundo. */
    fun larga(p: Player) { solta(p); p.linha = null; p.pedido = null; p.cava = 0.0; roda.remove(p.id); nela.remove(p.id); almas.remove(p.id); if (dono == p.id) dono = nela.firstOrNull() ?: "" }

    // ---------- 9 Bondinho, 10 Gêiseres, 11 Cogumelos ----------

    private val bondes = m.pontos(9, "teleferico"); private val geiseres = m.pontos(10, "geiser"); private val jorro = DoubleArray(geiseres.size); private val pula = m.pontos(11, "trampolim"); private val pousos11 = m.pontos(11, "pouso")
    private fun saltos() {
        geiseres.forEachIndexed { i, g -> val fase = faseGeiser(w.clock, i); val foi = fase < jorro[i]; jorro[i] = fase; if (!foi) return@forEachIndexed
            if (w.players.values.any { longe(it, g) < 1500 }) festa("geiser", g.x, g.y)
            for (p in turma(g.x, g.y, g.r)) { p.ang = if (p.moving || longe(p, g) < 40) p.ang else atan2(p.y - g.y, p.x - g.x); val (x, y) = alcance(p, g.x, g.y); lanca(p, "voou", x, y, 640.0, 1.7) }
            for (e in w.enemies) if (!e.dead && e.level == 0 && hypot(e.x - g.x, e.y - g.y) < g.r) turma(g.x, g.y, 1300.0).firstOrNull()?.let { p -> w.machuca(p, e, e.maxHp * (if (e.k.brain == Brain.BOSS || e.k.raid != null) 0.03 else 0.5)) } }
        for (p in w.players.values) { if (!p.alive || p.voo != null || p.level != 0 || p.pula > 0) continue; val i = pula.indexOfFirst { longe(p, it) < 122 }; if (i < 0) continue; val q = pousos11[i]; lanca(p, "pulou", q.x, q.y, 470.0, 1.45) }
    }
    /** Lugar livre para cair, na direção em que a pessoa olha, a que dá para chegar andando. */
    private fun alcance(p: Player, x: Double, y: Double): Pair<Double, Double> { for (k in 0 until 10) { val a = p.ang + (if (k % 2 == 0) 1 else -1) * k * 0.35; val q = m.free(x + cos(a) * 880, y + sin(a) * 880); if (hypot(q[0] - x, q[1] - y) in 420.0..1250.0 && m.path(0, q[0], q[1], 0, p.x, p.y).isNotEmpty()) return q[0] to q[1] }; return p.x to p.y }

    // ---------- 12 Pega-fantasma ----------

    private val pAltar = m.pontos(12, "fantasma").first(); val almas = LinkedHashMap<String, Boolean>(); var pegaT = 0.0; private val presas = HashMap<String, Int>(); private val trava = HashMap<String, Double>()
    private fun fantasma(dt: Double) {
        if (almas.isEmpty()) return; pegaT -= dt; almas.keys.removeAll { val p = w.players[it]; p == null || !p.alive }
        for ((id, morto) in almas.toList()) { val p = w.players.getValue(id); p.festa = 1.0; trava[id] = (trava[id] ?: 0.0) - dt; if (!morto && longe(p, pAltar) > pAltar.r + 200) { vira(p, null) } }
        for (id in almas.filter { it.value }.keys) { val f = w.players.getValue(id); if ((trava[id] ?: 0.0) > 0) continue; for (o in almas.filter { !it.value }.keys) { val p = w.players.getValue(o); if (p.voo == null && f.voo == null && p.level == f.level && hypot(p.x - f.x, p.y - f.y) < 80) { vira(p, f); break } } }
        val vivos = almas.filter { !it.value }.keys; if (pegaT > 0 && vivos.isNotEmpty() && almas.size > 1) return
        for ((id, morto) in almas) { val p = w.players.getValue(id); if (!morto) { premia(p, 20); p.p.add("stat:escapou", 1); diz(p, "Você escapou dos fantasmas!", "fantasma") } else { premia(p, 3 * (presas[id] ?: 0) + (if (vivos.isEmpty()) 8 else 0)); diz(p, if (vivos.isEmpty()) "Os fantasmas pegaram todo mundo!" else "${vivos.size} escaparam. Você pegou ${presas[id] ?: 0}", "fantasma") } }
        almas.clear(); presas.clear(); trava.clear(); festa("acabou", pAltar.x, pAltar.y, 100.0)
    }
    private fun vira(p: Player, por: Player?) { almas[p.id] = true; trava[p.id] = 1.4; festa("virou", p.x, p.y, 60.0, p.id); if (por != null) { presas[por.id] = (presas[por.id] ?: 0) + 1; diz(p, "${por.p.name} pegou você! Agora pegue os outros", "fantasma") } else diz(p, "Saiu do cemitério e virou fantasma!", "fantasma") }

    // ---------- botão da vez ----------

    fun acao(p: Player): Convite? {
        if (!p.alive || p.voo != null || p.level != 0 || p.climbing || p.falling) return null
        p.linha?.let { return Convite("pesca", if (it.janela > 0) "PUXA!" else "Esperando...", true) }
        if (p.id in roda) return if (contaT > 0) Convite("batatinha", "Prepare-se...", false) else if (roda[p.id] == 0) Convite("batatinha", "PARAR!") else null
        if (w.eventos.podeCavar(p)) return if (p.cava > 0) Convite("tesouro", "Cavando...", false) else Convite("tesouro", "Cavar")
        if (p.pedido == null && longe(p, pEntrega) < pEntrega.r + 60) return Convite("entrega", "Pegar pedido")
        if (pPesca.any { longe(p, it) < it.r } || (w.eventos.pescaria || w.sala?.tipo == "pescaria") && naBeira(p)) return Convite("pesca", "Pescar")
        if (canhoes.any { longe(p, it) < it.r }) return Convite("canhao", "Entrar no canhão")
        if (bondes.any { longe(p, it) < it.r }) return Convite("bonde", "Subir no bondinho")
        if (longe(p, pMorro) < 210) return Convite("escorrega", "Escorregar")
        if (naLargada(p) && (roda.isEmpty() || contaT > 0)) return Convite("batatinha", if (contaT > 0) "Entrar na roda" else "Brincar")
        if (dono.isEmpty() && longe(p, pBatata) < pBatata.r) return turma(pBatata.x, pBatata.y, pBatata.r + 150).size.let { if (it > 1) Convite("batata", "Batata quente ($it)") else Convite("batata", "Falta 1 amigo", false) }
        if (almas.isEmpty() && hypot(p.x - pAltar.x, p.y - (pAltar.y + 980)) < 420) return turma(pAltar.x, pAltar.y, pAltar.r + 100).size.let { if (it > 1) Convite("fantasma", "Pega-fantasma ($it)") else Convite("fantasma", "Falta 1 amigo", false) }
        return null
    }
    fun usa(p: Player) { val a = acao(p) ?: return; if (!a.pronto) return
        when (a.id) {
            "tesouro" -> w.eventos.cava(p)
            "batatinha" -> if (p.id in roda) { p.path = emptyList(); p.moving = false } else { if (roda.isEmpty()) { contaT = if (w.players.size > 1) 7.0 else 3.4; if (w.players.size > 1) for (o in w.players.values) if (o !== p) diz(o, "${p.p.name} chamou para Batatinha frita 1, 2, 3!", "batatinha") }; roda[p.id] = 0; diz(p, "Corra quando ela cantar. Olhou? Fique parado!", "batatinha") }
            "pesca" -> p.linha?.let { puxa(p, it) } ?: run { p.linha = Linha(p.x, p.y, if (w.eventos.cardumeDe(p) != null) 1.0 + r.nextDouble() * 1.7 else 1.8 + r.nextDouble() * 3.6); p.moving = false; p.path = emptyList(); p.festa = 8.0; festa("lancou", p.x, p.y, 0.0, p.id); if (p.dicas.add("pesca")) diz(p, "Quando o anzol mexer, puxe rápido!", "pesca") }
            "entrega" -> { val c = casas2.map { it to hypot(it.x + it.w / 2 - p.x, it.y - p.y) }.filter { it.second > 900 }.random(r); val t = c.second * 1.45 / 300 + 5; p.pedido = Pedido(c.first, t, t, c.second); festa("pegou", p.x, p.y, 0.0, p.id); diz(p, "Siga a trilha até a porta antes de esfriar!", "entrega") }
            "canhao" -> { val i = canhoes.indices.minByOrNull { longe(p, canhoes[it]) }!!; val q = pousos8[i + (if (r.nextBoolean()) 2 else 0)]; lanca(p, "canhao", q.x, q.y, 1050.0, 2.3) }
            "bonde" -> { val i = bondes.indices.maxByOrNull { longe(p, bondes[it]) }!!; val q = bondes[i]; val aqui = bondes[1 - i]; p.x = aqui.x; p.y = aqui.y + 120; lanca(p, "bonde", q.x, q.y + 120, 0.0, 9.0) }
            "escorrega" -> lanca(p, "escorrega", MORRO_X, 4830.0, 0.0, 3.1)
            "batata" -> { nela.clear(); turma(pBatata.x, pBatata.y, pBatata.r + 150).forEach { nela += it.id; diz(it, "Batata quente! Não fique com ela quando estourar", "batata") }; dono = nela.random(r); batataT = 20 + r.nextDouble() * 14; travaB = 1.6; festa("passou", p.x, p.y, 100.0, dono) }
            "fantasma" -> { almas.clear(); turma(pAltar.x, pAltar.y, pAltar.r + 100).forEach { almas[it.id] = false }; pegaT = 60.0; presas.clear(); trava.clear(); val f = almas.keys.random(r); almas[f] = true; trava[f] = 3.0; for (id in almas.keys) w.players[id]?.let { diz(it, if (id == f) "Você é o fantasma! Encoste nos outros" else "Fuja do fantasma por 1 minuto!", "fantasma") }; festa("virou", w.players.getValue(f).x, w.players.getValue(f).y, 60.0, f) }
        }
    }

    // ---------- o que aparece na tela ----------

    /** Quadro da brincadeira em andamento: ícone, título, texto e segundos (-1 sem relógio). */
    fun quadro(p: Player): List<Any>? {
        p.pedido?.let { return listOf("entrega", "Entrega relâmpago", "Leve até a porta", it.falta) }
        roda[p.id]?.let { return listOf("batatinha", "Batatinha frita 1, 2, 3", if (contaT > 0) "Prepare-se!" else if (it > 0) "Você chegou! Espere a turma" else if (olhando) "PAROU! Não se mexa!" else "Corre, corre, corre!", if (contaT > 0) contaT else rodaT) }
        if (p.id in nela && dono.isNotEmpty()) return listOf("batata", "Batata quente", if (dono == p.id) "ESTÁ COM VOCÊ! Passe adiante" else "Está com ${w.players[dono]?.p?.name ?: ""}", -1.0)
        almas[p.id]?.let { return listOf("fantasma", "Pega-fantasma", if (it) "Pegue os outros!" else "Fuja! Restam ${almas.count { q -> !q.value }}", pegaT) }
        if (liquida > 0 && longe(p, pLoja) < 2600) return listOf("cupom", "Liquidação relâmpago", "${pegou[p.id] ?: 0} cupons", liquida)
        if (rei == p.id) return listOf("coroa", "Você é o rei", "Fuja de todo mundo!", 180 - reinado)
        noTrono(p).let { if (it >= 0) return listOf("coroa", "Trono do Castelo", "Fique aqui para virar rei", 4 - it * 4) }
        if (galT > 0 && p.id in cesta && longe(p, pGalo) < 2600) { val eu = cesta.getValue(p.id); val o = cesta.entries.filter { it.key != p.id }.maxByOrNull { it.value }; return listOf("galinha", "Galinhas fujonas", (if (p.leva.startsWith("galinha")) "Leve para o galinheiro! " else "") + "Você $eu" + (o?.let { ", ${w.players[it.key]?.p?.name ?: "?"} ${it.value}" } ?: ""), galT) }
        if (p.leva.startsWith("ing:")) return listOf("panelao", "Panelão da turma", "Jogue no Panelão: $naPanela de ${metaPanela()}", -1.0)
        return null
    }
    /** Para onde a trilha dourada aponta enquanto a brincadeira durar. */
    fun alvo(p: Player): DoubleArray? = p.pedido?.let { doubleArrayOf(it.x, it.y, 0.0) } ?: if (p.leva.startsWith("ing:")) doubleArrayOf(panela.x, panela.y + 330, 0.0) else if (p.leva.startsWith("galinha")) doubleArrayOf(pGalo.x, pGalo.y, 0.0) else null
    /** O que cada um carrega ou virou, para o desenho. */
    fun marca(p: Player): String = when { p.id == dono -> "batata"; almas[p.id] == true -> "fantasma"; p.pedido != null -> "caixa"; p.leva.isNotEmpty() -> p.leva; p.id == rei -> "rei"; p.voo?.jeito == "bonde" -> "bonde"; p.voo?.jeito == "canhao" -> "bala"; p.voo?.jeito == "escorrega" -> "sentado"; p.voo?.jeito == "paraquedas" -> "paraq"; p.cava > 0 -> "cava"; p.voo != null -> "voa"; p.linha != null -> if (p.linha!!.janela > 0) "fisgou" else "vara"; p.amassado > 0 -> "amassado"; p.tostado > 0 -> "tostado"; else -> "" }

    // ---------- relógio ----------

    fun jogador(p: Player, dt: Double) { p.festa -= dt; p.brabo -= dt; p.pula -= dt; p.amassado -= dt; p.tostado -= dt; p.bolsa = min(BOLSA, p.bolsa + dt * 0.2) }
    /** Quem está brincando não é caçado, a não ser que resolva bater em alguém. */
    fun emPaz(p: Player) = (p.festa > 0 && p.brabo <= 0) || p.voo != null
    fun tick(dt: Double) { if (w.sala != null) return pesca(dt); panelao(dt); batata(dt); entregas(dt); pesca(dt); batatinha(dt); galinheiro(dt); liquidacao(dt); fabrica(dt); coroa(dt); saltos(); fantasma(dt) }

    companion object {
        const val ESTEIRA = 118.0; const val PRENSA = 2.6; const val GEISER = 9.0; const val BOLSA = 150.0
        const val MORRO_X = 3000.0; const val MORRO_Y = 3990.0; const val MORRO_Z = 325.0; const val MORRO_PE = 4245.0
        /** As mesmas contas estão em app/src/art/vila.ts e app/src/game/vida.ts: o martelo que se vê é o que bate. */
        fun fasePrensa(x: Double, y: Double) = ((x + y + 0.5).toInt() / 10 % 4) * 0.65
        fun faseGeiser(t: Double, i: Int) = (t + i * 2.3) % GEISER
    }
}
