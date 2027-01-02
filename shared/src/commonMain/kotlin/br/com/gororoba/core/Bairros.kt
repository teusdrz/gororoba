package br.com.gororoba.core

/**
 * Planta de um bairro, feita à mão. As medidas contam a partir da base, que fica no meio (0,0):
 * x cresce para a direita e y para baixo. Nomes de peça vão sem o número do bairro.
 */
internal class Planta(val id: Int, val x: Double, val y: Double, val rx: Double, val ry: Double, monta: Planta.() -> Unit) {
    class Item(val nome: String, val x: Double, val y: Double, val s: Double = 1.0)
    class Piso(val tipo: String, val x: Double, val y: Double, val w: Double, val h: Double)
    /** Lagoa ou valeta: ninguém passa, a não ser onde uma rua cruza (vira ponte). Lagoa tem um ponto só; `larg` -1 é mar em volta de ilhas (meio, raios, meio, raios...). */
    class Agua(val tipo: String, val larg: Double, val pontos: List<DoubleArray>, val rx: Double = 0.0, val ry: Double = 0.0)
    /** Chão que age em quem pisa: esteira empurra para (dx,dy), gelo escorrega. Com `h` = 0 é redonda, de raio `w`. */
    class Zona(val tipo: String, val x: Double, val y: Double, val w: Double, val h: Double, val dx: Double, val dy: Double)
    /** Lugar marcado de uma brincadeira. */
    class Ponto(val nome: String, val x: Double, val y: Double, val r: Double)
    val casas = ArrayList<Item>(); val salas = ArrayList<Item>(); val pecas = ArrayList<Item>(); val soltas = ArrayList<Item>()
    val pisos = ArrayList<Piso>(); val ruas = ArrayList<List<DoubleArray>>(); val aguas = ArrayList<Agua>(); val zonas = ArrayList<Zona>(); val pontos = ArrayList<Ponto>(); val baus = ArrayList<Item>()
    /** Quadrado de cantos redondos: tudo aqui dentro é da planta. */
    fun dentro(px: Double, py: Double, folga: Double = 1.0): Boolean { val a = (px - x) / rx / folga; val b = (py - y) / ry / folga; return a * a * a * a + b * b * b * b < 1 }
    private fun pares(p: IntArray) = p.toList().chunked(2).map { doubleArrayOf(x + it[0], y + it[1]) }
    fun rua(vararg p: Int) { ruas += pares(p) }
    fun casa(nome: String, cx: Int, frente: Int) { casas += Item("${id}c_$nome", x + cx, y + frente) }
    fun sala(nome: String, cx: Int, cy: Int) { salas += Item("${id}r_$nome", x + cx, y + cy) }
    fun marco(nome: String, cx: Int, cy: Int) { pecas += Item("${id}g_$nome", x + cx, y + cy) }
    fun peca(nome: String, cx: Int, cy: Int, s: Double = 1.0) { pecas += Item("${id}_$nome", x + cx, y + cy, s) }
    /** Enfeite que não segura ninguém. */
    fun solta(nome: String, cx: Int, cy: Int, s: Double = 1.0) { soltas += Item("${id}_$nome", x + cx, y + cy, s) }
    fun fila(nomes: String, cx: Int, cy: Int, dx: Int, dy: Int, n: Int) { val l = nomes.split(" "); for (k in 0 until n) peca(l[k % l.size], cx + dx * k, cy + dy * k) }
    fun piso(tipo: String, cx: Int, cy: Int, r: Int) { pisos += Piso(tipo, x + cx, y + cy, r.toDouble(), 0.0) }
    fun pisor(tipo: String, x1: Int, y1: Int, w: Int, h: Int) { pisos += Piso(tipo, x + x1, y + y1, w.toDouble(), h.toDouble()) }
    /** Paredes de cerca viva. Cada palavra é uma linha: deitadas e em pé, uma de cada vez; 1 tem parede, 0 é passagem. O quadrado mede 300. */
/** Cerca viva em quadros de 225: linhas pares são paredes deitadas, ímpares são paredes em pé. */
    fun labirinto(x1: Int, y1: Int, linhas: String) { val g = 225; linhas.split(" ").forEachIndexed { i, l -> l.forEachIndexed { k, q -> if (q == '1') for (m in 0..1) if (i % 2 == 0) peca("sebe", x1 + k * g + 57 + m * 111, y1 + i / 2 * g) else peca("sebev", x1 + k * g, y1 + i / 2 * g + 57 + m * 111) } } }
    fun lago(tipo: String, cx: Int, cy: Int, a: Int, b: Int) { aguas += Agua(tipo, 0.0, listOf(doubleArrayOf(x + cx, y + cy)), a.toDouble(), b.toDouble()) }
    /** Água por todo lado: o primeiro trio de meio e raios é a ilha grande; os outros são ilhotas. */
    fun mar(tipo: String, vararg p: Int) { aguas += Agua(tipo, -1.0, p.toList().chunked(4).flatMap { listOf(doubleArrayOf(x + it[0], y + it[1]), doubleArrayOf(it[2].toDouble(), it[3].toDouble())) }) }
    fun canal(tipo: String, larg: Int, vararg p: Int) { aguas += Agua(tipo, larg.toDouble(), pares(p)) }
    fun zona(tipo: String, x1: Int, y1: Int, w: Int, h: Int, dx: Int = 0, dy: Int = 0) { zonas += Zona(tipo, x + x1, y + y1, w.toDouble(), h.toDouble(), dx.toDouble(), dy.toDouble()) }
    fun ponto(nome: String, cx: Int, cy: Int, r: Int = 0) { pontos += Ponto(nome, x + cx, y + cy, r.toDouble()) }
    fun bau(tipo: String, cx: Int, cy: Int) { baus += Item(tipo, x + cx, y + cy) }
    init { monta() }
}

/** O que nasce no mato de cada bairro: árvores, moitas, pedras e o quanto a mata é fechada. */
internal class Mato(bairro: Int, arvores: String, moitas: String, pedras: String, val denso: Double) { val arvores = arvores.split(" ").map { "${bairro}_$it" }; val moitas = moitas.split(" ").map { "${bairro}_$it" }; val pedras = pedras.split(" ").map { "${bairro}_$it" } }

internal object Bairros {
    val mato = mapOf(
        1 to Mato(1, "bananeira mamoeiro pitanga bananeira mamoeiro", "alface cheiro", "coco moranga", 0.30),
        2 to Mato(2, "batateira cebolao alfacao batateira", "picles guardanapo tomate", "pedranugget tomate", 0.20),
        3 to Mato(3, "coqueiro cocobaixo macarrao coqueiro", "alga estrela", "pedra letra", 0.22),
        4 to Mato(4, "laranjeira macieira algodoeira jabuticaba", "moitafruta flor", "pedramelao pedrafruta", 0.32),
        5 to Mato(5, "pinho1 pinho2 queijeira pinho1", "capim moita", "pedraq pedraq2", 0.46),
        6 to Mato(6, "cogumelao arvmofo cogumelo2 arvmofo", "moitamofo brotos", "pedragelo tampinha", 0.36),
        7 to Mato(7, "arvcano pinhoporca arvcano", "mato mola", "pedraporca carvao", 0.20),
        8 to Mato(8, "arvpirulito arvalgodao pinhocreme arvalgodao", "moitagoma florcup", "pedracara pedrachoc", 0.26),
        9 to Mato(9, "pinhoneve1 pinhoneve2 arvpicole pinhoneve1", "moitaneve bolasneve", "pedragelo pedraneve", 0.40),
        10 to Mato(10, "arvpimenta arvbrasa cactopimentao arvbrasa", "capimfogo", "rochalava colunas", 0.20),
        11 to Mato(11, "arvlilas arvrosa chorao arvrosa", "samambaia floresbravas cogus", "pedramusgo docinho", 0.42),
        12 to Mato(12, "arvseca arvroxa pimentaz arvroxa", "moitaespinho cogufantasma", "pedracara montetempero", 0.32),
    )
    val plantas: List<Planta> = listOf(
    // ---------- 1 Feira Livre: barracas em corredor, chafariz de caldo e a Batata Quente ----------
    Planta(1, 15000.0, 14600.0, 2700.0, 2850.0) {
        piso("calcada", 0, 0, 540); pisor("lona", 400, -1610, 1640, 1320); piso("palha", -1180, 1000, 430); piso("calcada", -760, -1420, 300)
        rua(-2700, 250, -2000, 200, -1300, 110, -500, 40)
        rua(500, -20, 1200, -70, 1900, 20, 2700, -100)
        rua(0, -500, 60, -1100, -40, -1700, -200, -2300, -200, -2850)
        rua(20, 500, 110, 1000, 60, 1600, 200, 2200, 300, 2850)
        rua(-40, -1720, -700, -1880, -1450, -1800, -2100, -1450, -2350, -700, -2250, -200, -2000, 200)
        rua(-2000, 200, -2270, 800, -2150, 1500, -1500, 1860, -700, 1820, 60, 1600)
        rua(60, 1600, 700, 1780, 1400, 1800, 2100, 1600, 2380, 900, 2250, 300, 1900, 20)
        rua(-40, -1720, 600, -1960, 1400, -1980, 2100, -1800, 2380, -1100, 2250, -400, 1900, 20)
        rua(-1300, 110, -1250, 380, -1190, 620)
        marco("portal", 280, 2560); marco("portal", -200, -2560); marco("batata", -1180, 960); marco("balanca", -760, -1420)
        casa("pastel", -830, -80); casa("kombi", -1385, -40); casa("banana", -1840, -10); casa("barril", -1380, -720); casa("caldo", -1880, -720)
        casa("tacho", -1840, 860); casa("melancia", 760, 640); casa("caixotes", 1330, 560); casa("saco", 640, 1440); casa("cesto", -520, 2560)
        sala("carroceria", 1560, 1320); sala("lona", -1500, -2260)
        rua(-1450, -1800, -1480, -1920)
        fila("banca1 banca2 banca3 banca2", 600, -1330, 0, 330, 4); fila("banca3 banca1 banca2 banca1", 1040, -1330, 0, 330, 4); fila("banca2 banca3 banca1 banca3", 1480, -1330, 0, 330, 4)
        fila("pilha carrinho pilha", 1880, -1420, 0, 420, 3); peca("som", 440, -420); peca("carrinho", 330, 380)
        peca("galinha", -1560, 1400); peca("galinha", -1700, 1300); peca("galinha", -820, 1420); peca("pilha", -640, 700); peca("som", -1640, 1100); peca("som", -760, 1180)
        peca("banco", -420, 330); peca("banco", 420, 260); peca("banco", -980, -1200); peca("banco", 1080, 1000)
        peca("placa", 300, -760); peca("placab", -950, 260); peca("placa", -300, 1640); peca("marcoa", -2500, 60); peca("marcob", -2500, 420); peca("marcoa", 2500, -270); peca("marcob", 2500, 90)
        peca("pilha", 2060, 420); peca("carrinho", 980, 1560); peca("pilha", -2060, 1080); peca("coco", 1150, 760); peca("moranga", -1090, -160); peca("carrinho", -1100, -900); peca("banca2", -640, -700); peca("banca1", -330, -900); peca("pilha", -480, -560); peca("banca3", -560, 1300); peca("som", -330, -640); peca("carrinho", -700, 1560); peca("banca1", 1180, 1080); peca("pilha", -420, 700); peca("galinha", 400, 2250); peca("galinha", 560, 2350); peca("pilha", -220, 2420)
        bau("caixa", 820, -1500); bau("bau", 1700, -480); bau("lixeira", 1260, -900); bau("bau", -1500, -2300); bau("caixa", -1720, -2200); bau("bau", 1400, 1250); bau("caixa", 1720, 1380); bau("bau", -2450, 1500); bau("lixeira", -600, 180); bau("bau", 2350, -2000); bau("armario", 2300, 2100); bau("caixa", -1000, 2300); bau("lixeira", 1000, 220); bau("bau", -2380, -1700); bau("geladeira", 340, 1240)
        ponto("batata", -1180, 1000, 430)
    },
    // ---------- 2 Centro Frito: quarteirões, avenida de mostarda e rio de óleo ----------
    Planta(2, 9000.0, 5200.0, 2700.0, 2850.0) {
        piso("lanchonete", 0, 0, 540); piso("lanchonete", 0, -1960, 470); pisor("bandejao", 1850, 1180, 700, 700)
        rua(-2700, 420, -1450, 420, 0, 420, 900, 420, 1620, 420, 2250, 420, 2700, 420)
        rua(-2300, -880, -1450, -880, 0, -880, 900, -880, 1650, -880, 2250, -880)
        rua(-2300, 1760, -1450, 1760, -260, 1760, 900, 1760)
        rua(-1450, -880, -1450, 420, -1450, 1760, -1450, 2640, -2000, 2640)
        rua(900, -880, 900, 420, 900, 1760); rua(0, -500, 0, -880, 0, -1520); rua(2250, -1700, 2250, -880, 2250, 420, 2220, 1180)
        rua(-260, 420, -260, 1760, -260, 2850); rua(-260, 2560, 560, 2560)
        rua(-460, -1960, -1200, -1980, -1900, -1960); rua(460, -1960, 900, -1960, 900, -880)
        marco("portal", -260, 2740); marco("fonte", 0, -1990); marco("letreiro", -60, -2460)
        casa("batata", -2020, -1020); casa("burger", -1060, -1020); casa("refri", -480, -1020); casa("pizza", 450, -1020); casa("lata", 1230, -1020)
        casa("dog", -2060, 280); casa("ketchup", -1120, 280); casa("mostarda", 1210, 280)
        casa("sanduba", -2000, 1620); casa("nuggets", -960, 1620); casa("balde", 300, 1620); casa("shake", 1200, 1620)
        casa("cinema", -1500, -2100); casa("rosca", 2380, -1840)
        sala("bandeja", -2040, 2260); sala("ringue", 560, 2200)
        peca("entrega", 650, 180); peca("carrodog", -1200, 640); peca("carroburger", 1080, 650); peca("carrodog", -700, -700); peca("carroburger", 480, -660); peca("carrodog", 2000, -660); peca("carroburger", -1750, 1960)
        peca("mesa", 2010, 1380); peca("mesa", 2320, 1450); peca("mesa", 2060, 1700); peca("mesa", 2380, 1740); peca("mesa", -380, -1780); peca("mesa", 390, -1760)
        peca("hidrante", -1290, 600); peca("hidrante", 740, -1060); peca("hidrante", -430, 1600); peca("telefone", -1620, 250); peca("telefone", 720, 240); peca("telefone", -100, -1100); peca("lixeira", -860, 610); peca("lixeira", 300, -700); peca("lixeira", 1080, 1920); peca("caixa", 560, 340); peca("caixa", -1640, -1060); peca("caixa", 2080, 260); peca("lixeira", 2080, -1060)
        peca("banco", -420, 310); peca("banco", 420, -300); peca("banco", -330, -2230); peca("banco", 330, -2240); peca("placa", 1080, 240); peca("placab", -420, 1950); peca("placa", -1280, -700); peca("marcoa", -2560, 250); peca("marcob", -2560, 590); peca("marcoa", 2600, 250); peca("marcob", 2600, 590)
        peca("tomate", 2400, 2050); peca("picles", -2350, 900); peca("carroburger", -2300, -1500)
        bau("lixeira", -1700, -700); bau("caixa", 150, 1980); bau("bau", 620, 2150); bau("bau", -2250, 2200); bau("caixa", -1850, 2280); bau("lixeira", 1100, -700); bau("bau", 2500, -1500); bau("caixa", 2480, -500); bau("geladeira", -2500, 1500); bau("lixeira", -650, 600); bau("bau", 1150, 2250); bau("armario", -2450, -2150); bau("bau", 700, -2350); bau("lixeira", 2450, 900); bau("caixa", 400, 640)
        ponto("entrega", 650, 330, 150)
    },
    // ---------- 3 Praia do Caldo: calçadão de tábuas, píer, forte de areia e mar de sopa de letrinhas ----------
    Planta(3, 3000.0, 14300.0, 2650.0, 2850.0) {
        piso("conchas", 0, 0, 520); piso("canga", -760, 1330, 190); piso("canga", 1180, 1480, 180); piso("canga", 270, 1420, 170); piso("canga", -2380, 1230, 170); piso("canga", -1980, 1420, 150)
        rua(2700, 120, 1900, 60, 1200, 20, 480, 20)
        rua(0, -480, -60, -1100, 40, -1700, 0, -2300, 0, -2850)
        rua(-480, 20, -1200, -40, -1900, 60, -2300, 380, -2420, 760)
        rua(-2420, 760, -1700, 850, -900, 900, 0, 880, 800, 960, 1500, 1200, 2100, 1650)
        rua(0, 480, 0, 880); rua(1200, 20, 1420, 560, 1500, 1200)
        rua(-1900, 60, -2200, -600, -1950, -1250, -1250, -1500, -600, -1520, 40, -1700)
        rua(1900, 60, 2180, -600, 1950, -1350, 1250, -1600, 600, -1560, 40, -1700); rua(720, 950, 700, 1500, 700, 2120)
        marco("portal", 0, -2660); marco("pier", 700, 2400); marco("farol", -2790, 1330); marco("navio", -1250, 2650); marco("baleia", 1500, 3250)
        casa("concha", -860, -130); casa("coco", -1460, -140); casa("cumbuca", 830, -100); casa("barco", 1500, -90)
        casa("caranguejo", -1080, -860); casa("castelo", 760, -820); casa("garrafa", 1480, -840); casa("peixe", 780, -1760); casa("prancha", -2080, -1700)
        sala("piscina", -1100, -1980); sala("forte", -1330, 1420)
        peca("bar", 1900, 1230); peca("castelinho", -2190, 1300); peca("balde", -2060, 1390); peca("guardasol", -2400, 1200); peca("pesca", 1010, 1900); peca("pesca", 380, 1880); fila("guardasol guardasol", 130, 1320, 330, 90, 2); peca("cadeira", 320, 1500); peca("cadeira", 560, 1560); peca("guardasol", -900, 1300); peca("cadeira", -700, 1460); peca("guardasol", 1230, 1400); peca("cadeira", 1100, 1580); peca("guardasol", 2180, 1980); peca("cadeira", 2010, 1960)
        peca("boia", -560, 1720); peca("boia", 1500, 1750); peca("balde", -940, 1560); peca("balde", 60, 1560); peca("balde", -1750, 1560); peca("letra", -420, 1560); peca("letra", 1650, 1900); peca("estrela", -80, 1720); peca("estrela", 1330, 1900); peca("alga", -1900, 1700)
        peca("banco", -420, 320); peca("banco", 420, -280); peca("banco", -500, 760); peca("banco", 380, 780); peca("banco", 1180, 900); peca("placa", 860, 1100); peca("placab", 200, -980); peca("placa", -1720, 700); peca("placab", 2380, -90); peca("marcoa", 2530, -70); peca("marcob", 2530, 300)
        peca("boia", 1240, -1200); peca("balde", -500, -640); peca("bar", -1750, -520); peca("boia", -780, -1780); peca("cadeira", 1950, 420); peca("guardasol", 2080, 480)
        bau("bau", -1450, 1340); bau("caixa", -1180, 1480); bau("bau", 700, 2560); bau("bau", -1300, -2000); bau("caixa", -900, -1900); bau("lixeira", 260, 720); bau("bau", -2480, -350); bau("caixa", 2400, -1200); bau("bau", 1500, -2250); bau("lixeira", 1250, 1050); bau("armario", -2420, -2100); bau("geladeira", 2100, 1200); bau("bau", 2350, 900); bau("caixa", -2380, 1560)
        ponto("pesca", 700, 2560, 130); ponto("pesca", 1010, 2040, 120); ponto("pesca", 380, 2020, 120)
    },
    // ---------- 4 Parque Abacaxi: roda-gigante, montanha-russa de banana e o quintal da Batatona ----------
    Planta(4, 21000.0, 14600.0, 2700.0, 2850.0) {
        piso("melancia", 0, 0, 540); piso("laranja", 0, -960, 390); piso("kiwi", -960, -420, 300); pisor("batatinha", 560, 1700, 1500, 780)
        rua(1500, 0, 1390, 570, 1060, 1060, 570, 1390, 0, 1500, -570, 1390, -1060, 1060, -1390, 570, -1500, 0, -1390, -570, -1060, -1060, -570, -1390, 0, -1500, 570, -1390, 1060, -1060, 1390, -570, 1500, 0)
        rua(-2700, 100, -2100, 60, -1500, 0, -1000, 20, -500, 20); rua(500, 20, 1000, 20, 1500, 0, 2100, 100, 2700, 200)
        rua(0, -1500, 60, -2100, 100, -2850); rua(0, 500, 0, 1000, 0, 1500, -60, 2100, -100, 2850)
        rua(-60, 2300, -800, 2400, -1600, 2400, -2250, 2050, -2400, 1300, -2300, 600, -2100, 60)
        rua(1060, -1060, 1600, -1250, 2150, -1250, 2430, -600, 2100, 100); rua(-1060, -1060, -1650, -1230, -2200, -1000, -2350, -400, -2100, 60)
        marco("portal", 90, -2620); marco("portal", -90, 2640); marco("roda", 0, -960); marco("carrossel", -960, -420); marco("montanha", 960, -520)
        casa("morango", -1800, -420); casa("uva", -1350, -1560); casa("laranja", -760, -1760); casa("abacaxi", 480, -1800); casa("maca", 1020, -1560); casa("banana", 1950, -240)
        casa("limao", -760, 900); casa("caju", 620, 900); casa("kiwi", -1880, 760); casa("maracuja", 2020, 760)
        sala("piscinabola", -1480, 2010); sala("melancia", 1800, -1680)
        peca("placar", 1210, 1580); peca("arquibancada", 760, 2600); peca("arquibancada", 1210, 2600); peca("arquibancada", 1660, 2600); marco("batatona", 1990, 2070)
        peca("bilheteria", 420, -620); peca("bilheteria", -560, -720); peca("algodao", 470, 300); peca("algodao", -1200, -700); peca("balao", -430, -330); peca("balao", 640, -330); peca("balao", -250, 1750); peca("balao", 200, 1720); peca("martelo", 1180, 330); peca("martelo", -1180, 330); peca("balao", 1240, -240); peca("algodao", 1900, 1500)
        peca("banco", -420, 330); peca("banco", 380, -420); peca("banco", -300, -640); peca("banco", 300, 1650); peca("banco", -1700, 200); peca("placa", 330, 1980); peca("placab", -260, -1660); peca("placa", 1660, 200); peca("marcoa", -2540, -70); peca("marcob", -2540, 270); peca("marcoa", 2540, 30); peca("marcob", 2540, 370)
        peca("pedramelao", -2100, 1500); peca("pedrafruta", 2300, 1200); peca("bilheteria", 420, 2560); peca("algodao", -420, 2150); peca("balao", 2060, 2560); peca("balao", 560, 1560)
        bau("bau", -1650, 1950); bau("caixa", -1280, 2050); bau("bau", 1650, -1780); bau("lixeira", 700, 260); bau("caixa", 1950, -1650); bau("bau", 2300, 2350); bau("lixeira", -620, -1560); bau("bau", -2450, -1500); bau("caixa", 200, -1750); bau("bau", -950, 1750); bau("armario", -2500, 2300); bau("lixeira", 1700, 560); bau("bau", 2450, -1900); bau("geladeira", 1500, 1300); bau("caixa", -1250, 700)
        ponto("batatinha", 700, 2090, 250)
    },
    // ---------- 5 Morro do Queijo: trilha em volta do morro com escorregador e galinheiro ----------
    Planta(5, 3000.0, 5000.0, 2700.0, 2850.0) {
        piso("queijo", 0, 0, 530); piso("terra5", 0, -1040, 520); piso("queijo", -1080, -1060, 330); piso("terra5", -2330, 330, 250)
        rua(-1950, -250, -2050, -900, -1750, -1550, -1000, -1900, -300, -1780, 300, -1900, 1000, -1960, 1700, -1620, 1980, -950, 1720, -300, 1850, 350, 2100, 1000, 1700, 1650, 950, 1860, 250, 1620, -500, 1850, -1300, 1760, -1950, 1350, -2150, 700, -1900, 250, -1950, -250)
        rua(-1900, 60, -1100, 30, -480, 20); rua(480, 20, 1100, 40, 1760, 60, 2700, 200)
        rua(0, 500, 40, 1000, 80, 1620, 0, 2300, 0, 2850)
        marco("portal", 0, 2640); marco("morro", 0, -1060); marco("moinho", 1080, -1080); marco("fondue", -1080, -1080); peca("galinheiro", -2330, 250)
        casa("minas", -800, -90); casa("brie", -1360, -80); casa("suico", 800, -90); casa("provolone", 1340, -80)
        casa("romeu", -800, 660); casa("coalho", -1420, 760); casa("parmesao", 640, 700); casa("requeijao", 1200, 640); casa("paodequeijo", 420, -2260); casa("ratoeira", -1560, 2380)
        sala("tabua", -1080, 1290); sala("furo", 1080, 1310)
        peca("roda", -2380, -500); peca("roda", 2330, -700); peca("queijao", -2320, 1950); peca("queijao", 2380, 1700); peca("queijao", 2300, -1900); peca("queijao", -2300, -1950)
        peca("cabra", -1500, -1500); peca("cabra", 1500, -1450); peca("cabra", -700, -1500); peca("cabra", 2420, 800); peca("cabra", -500, 2300); peca("caixarato", 480, -640); peca("caixarato", -1650, 520); peca("caixarato", 1560, 900); peca("caixarato", 760, 2150); peca("leite", -1120, 250); peca("leite", 1500, 420); peca("leite", 420, 1000)
        peca("roda", 420, -400); peca("caixarato", -480, -560); peca("leite", 1420, -700); peca("roda", -620, 900); peca("queijao", 1900, 2350); peca("cabra", 1150, 2250)
        peca("banco", -420, 330); peca("banco", 420, 300); peca("banco", -1700, -120); peca("banco", 1500, -1250); peca("banco", -560, -760); peca("placa", -1720, 220); peca("placab", 260, 1180); peca("placa", 560, -760); peca("marcoa", 2540, 20); peca("marcob", 2540, 370)
        bau("bau", -1250, 1230); bau("caixa", -850, 1350); bau("bau", 1230, 1260); bau("bau", 0, -1480); bau("caixa", 700, -1400); bau("lixeira", 300, 700); bau("bau", -2480, -1300); bau("bau", 2480, -1350); bau("caixa", -600, 460); bau("armario", 1500, 2450); bau("bau", -900, 2500); bau("lixeira", 1550, 220); bau("geladeira", -350, -2350); bau("bau", 2350, 2250); bau("caixa", -1500, -520)
        ponto("escorrega", 0, -700, 80); ponto("galinheiro", -2330, 430, 185)
    },
    // ---------- 6 Shopping Mofo: corredor de mármore, lojas dos dois lados e escada rolante parada ----------
    Planta(6, 15000.0, 5200.0, 2700.0, 2850.0) {
        pisor("marmore", -520, -1960, 1040, 4080); piso("mofo", 0, 0, 420); piso("mofo", 0, -860, 320)
        rua(-2700, 150, -2050, 150, -1200, 150, -520, 150); rua(520, 150, 1200, 150, 2050, 150, 2700, 150)
        rua(-520, -840, -1200, -840, -2060, -840); rua(520, -840, 1200, -840, 2060, -840)
        rua(-520, 1090, -1200, 1090, -2120, 1090); rua(520, 1090, 1200, 1090, 2120, 1090)
        rua(-2050, 150, -2160, -400, -2060, -840, -2080, -1500, -1500, -1980, -520, -1900); rua(2050, 150, 2160, -400, 2060, -840, 2080, -1500, 1500, -1980, 520, -1900)
        rua(-2050, 150, -2180, 600, -2120, 1090, -2150, 1800, -1500, 2200, -520, 2080); rua(2050, 150, 2180, 600, 2120, 1090, 2150, 1800, 1500, 2200, 520, 2080)
        rua(0, 2100, 0, 2500, 0, 2850)
        marco("portal", 0, 2660); marco("escada", 0, -1800); marco("fonte", 0, -860); marco("telao", 0, -2230)
        casa("geladeira", -820, 10); casa("maquina", -1400, 10); casa("carrinho", 820, 10); casa("marmitex", 1420, 10)
        casa("iogurte", -800, -980); casa("leite", -1420, -980); casa("sacola", 800, -980); casa("pote", 1440, -980)
        casa("caixa", -860, 950); casa("congelado", -1480, 950); casa("conserva", 740, 950); casa("sorvetefeijao", 1200, 950); casa("paomofado", 1740, 960)
        sala("eletronicos", -1180, 1740); sala("praca", 1180, 1740)
        fila("vaso manequim vaso", -430, -1450, 0, 480, 3); fila("vaso manequim vaso", 430, -1450, 0, 480, 3); fila("vaso caixote", -465, 620, 0, 520, 3); fila("vaso caixote", 465, 620, 0, 520, 3)
        peca("caixaeletronico", -640, 20); peca("caixaeletronico", 610, 20); peca("carrinho", -330, 1350); peca("carrinho", 330, 1500); peca("carrinho", 1080, 330); peca("carrinho", -1150, 340); peca("carrinho", -1750, -660); peca("carrinho", 1760, -650); peca("carrinho", 700, 1300); peca("caixote", -1760, 0); peca("caixote", 1780, -40); peca("caixote", -1120, -1020); peca("manequim", 1110, -1030); peca("manequim", -1130, 940); peca("caixote", 1000, 2350)
        peca("banco", -260, 420); peca("banco", 260, 420); peca("banco", -250, 1750); peca("banco", 250, 1750); peca("banco", -260, -480); peca("banco", 260, -480); peca("placa", -640, 320); peca("placab", 640, 330); peca("placa", 640, -660); peca("placab", -640, 1290); peca("marcoa", -2540, -20); peca("marcob", -2540, 320); peca("marcoa", 2540, -20); peca("marcob", 2540, 320)
        bau("caixa", -200, -1450); bau("bau", 200, -1450); bau("bau", -1350, 1690); bau("caixa", -980, 1800); bau("geladeira", 1420, 1680); bau("bau", 1000, 1650); bau("lixeira", -700, 360); bau("lixeira", 720, -640); bau("bau", -2450, -1600); bau("bau", 2450, -1600); bau("armario", -2420, 2300); bau("caixa", 2430, 2300); bau("bau", -900, -2350); bau("bau", 950, -2350); bau("lixeira", 1700, 340); bau("caixa", -700, 2450)
        ponto("liquidacao", 0, 300, 700)
    },
    // ---------- 7 Fábrica Gororoba: esteiras em ziguezague, prensas e tanque de gororoba ----------
    Planta(7, 21000.0, 5200.0, 2700.0, 2850.0) {
        pisor("chapa", -520, -420, 1040, 940); pisor("chapa", 560, -2330, 1660, 1700); piso("alerta", -1230, -1150, 390); pisor("grade", -420, 1800, 840, 260)
        rua(-2700, 100, -2050, 130, -1200, 90, -500, 60); rua(500, 60, 1200, 90, 2050, 130, 2700, 100)
        rua(0, 520, 0, 1100, 0, 1900, 0, 2400, 0, 2850)
        rua(-2050, 130, -2300, -600, -2120, -1500, -1400, -1850, -600, -1800, 60, -1400, 0, -420)
        rua(-2050, 130, -2250, 900, -2150, 1650, -1500, 1960, -700, 1980, 0, 1930, 700, 1980, 1500, 1960, 2150, 1650, 2250, 900, 2050, 130)
        rua(2050, 130, 2420, -500, 2400, -1500, 2120, -2010)
        zona("esteira", 720, -2130, 160, 1240, 0, 1); zona("esteira", 720, -890, 580, 160, 1, 0); zona("esteira", 1300, -1970, 160, 1240, 0, -1); zona("esteira", 1300, -2130, 580, 160, 1, 0); zona("esteira", 1880, -2130, 160, 1500, 0, 1)
        marco("portal", 0, 2640); marco("tanque", -1230, -1150); marco("prensa", 800, -1420); marco("prensa", 1380, -1150); marco("prensa", 1380, -1650); marco("prensa", 1960, -1420); marco("garra", 1960, -960)
        solta("batente", 800, -1420); solta("batente", 1380, -1150); solta("batente", 1380, -1650); solta("batente", 1960, -1420)
        casa("forno", -820, -70); casa("batedeira", -1420, -30); casa("moedor", 800, -70); casa("caldeira", 1300, -40); casa("tonel", 1820, -30)
        casa("silo", -560, -1050); casa("torre", -1880, -640); casa("chamine", -840, 780); casa("engrenagem", -1500, 820); casa("enlatadora", 740, 800); casa("funil", 1420, 820); casa("torradeira", 640, 1680); casa("escritorio", -640, 1690); casa("liquidificador", -940, -2060)
        sala("laboratorio", 1450, 1560); sala("deposito", -1430, 1560)
        fila("tambor tambor tubo", -420, -340, 0, 330, 1); peca("tambor", 420, -300); peca("tambor", 420, 420); peca("tambor", -430, 430); peca("cone", 640, -800); peca("cone", 960, -700); peca("cone", 1180, -760); peca("cone", 2140, -760); peca("cone", 1620, -820); peca("cone", 640, -2220); peca("cone", 1120, -2230)
        peca("empilhadeira", 1100, 420); peca("empilhadeira", -1060, 400); peca("empilhadeira", -1880, 700); peca("tubo", 1600, -600); peca("tubo", -1000, 1250); peca("tubo", 1960, 460); peca("sucata", 2420, -2100); peca("sucata", -2430, -1400); peca("sucata", -2380, 2250); peca("sucata", 2350, 2200); peca("sucata", 1050, 1250); peca("tambor", -1740, -1560); peca("tambor", -1000, -720); peca("tambor", 1680, 420); peca("tambor", -500, 2320); peca("tubo", 550, 2300); peca("tubo", -1650, -200)
        peca("banco", -430, 250); peca("banco", 430, 230); peca("banco", -760, -820); peca("placa", 560, 300); peca("placab", -260, 1350); peca("placa", 2200, -640); peca("marcoa", -2540, -70); peca("marcob", -2540, 270); peca("marcoa", 2540, -70); peca("marcob", 2540, 270)
        bau("bau", 1100, -1500); bau("bau", 1660, -1400); bau("caixa", 1120, -1080); bau("bau", 1300, 1500); bau("geladeira", 1640, 1480); bau("bau", -1600, 1500); bau("caixa", -1200, 1620); bau("lixeira", 620, 360); bau("armario", -2450, -600); bau("bau", -1230, -2350); bau("caixa", 220, -900); bau("bau", 260, -2300); bau("lixeira", -1700, 330); bau("bau", 2480, 1900); bau("caixa", -2450, 1400); bau("bau", 900, 2420)
        ponto("prensa", 800, -1420, 0); ponto("prensa", 1380, -1150, 1); ponto("prensa", 1380, -1650, 2); ponto("prensa", 1960, -1420, 3)
    },
    // ---------- 8 Castelo do Caldeirão: ilha de doces cercada por fosso de chocolate ----------
    Planta(8, 28400.0, 6500.0, 2750.0, 2950.0) {
        piso("glace", 0, 0, 480); piso("realeza", 850, -560, 330); piso("glace", -850, -560, 300); pisor("realeza", -170, -900, 340, 420)
        canal("choc", 230, 1480, -330, 1367, 141, 1047, 540, 566, 806, 0, 900, -566, 806, -1047, 540, -1367, 141, -1480, -330, -1367, -801, -1047, -1200, -566, -1466, 0, -1560, 566, -1466, 1047, -1200, 1367, -801, 1480, -330)
        rua(-2700, 100, -2100, 60, -1440, -80, -900, -60, -460, 0); rua(460, 0, 900, -60, 1440, -80, 2100, 60); rua(0, 460, 0, 900, 0, 1480, 0, 2200, 0, 2950)
        rua(0, 1480, -1100, 1520, -1900, 1250, -2200, 700, -2100, 60, -2140, -700, -1980, -1500, -1250, -2030, 0, -2130, 1250, -2030, 1980, -1500, 2140, -700, 2100, 60, 2200, 700, 1900, 1250, 1100, 1520, 0, 1480)
        marco("portal", 0, 2740); marco("castelo", 0, -1040); marco("trono", 850, -560); marco("fonte", -850, -560); peca("canhao", -640, 330); peca("canhao", 640, 330)
        casa("gengibre", -1700, 2130); casa("cupcake", -1160, 2120); casa("macaron", -620, 2140); casa("pudim", 560, 2120); casa("torta", 1080, 2120); casa("rocambole", 1660, 2130)
        casa("wafer", -1530, 1010); casa("bombom", 1530, 1020); casa("quindim", -1520, -1150); casa("cookie", 1530, -1150); casa("bolo", -700, -2330); casa("sorvete", 640, -2330); casa("chocolate", -2360, 1850); casa("gelatina", 2380, 1850)
        sala("salao", 1800, -2420); sala("cozinha", -1680, -2300)
        fila("guardabis", -300, 560, 600, 0, 2); fila("guardabis", -200, 1340, 400, 0, 2); fila("pirulitoz", -300, -760, 600, 0, 2); fila("pirulitoz", 560, -300, 580, 0, 2); fila("pirulitoz", -1130, -290, 560, 0, 2); peca("guardabis", 540, -830); peca("guardabis", 1170, -820)
        peca("presente", -420, -420); peca("presente", 480, -430); peca("presente", -900, 1700); peca("presente", 1350, 1700); peca("presente", 2400, 300); peca("barrilmel", -1080, 240); peca("barrilmel", 1060, 260); peca("barrilmel", -2380, 420); peca("barrilmel", 860, 1720); peca("pirulitoz", -1850, 330); peca("pirulitoz", 1850, 330); peca("pirulitoz", -260, 1680); peca("pirulitoz", 260, 1680); peca("barrilmel", -420, -1350); peca("presente", 420, -1330); peca("pirulitoz", 2420, -900); peca("presente", -2420, -900)
        peca("banco", -380, 260); peca("banco", 380, 250); peca("banco", -850, -200); peca("banco", -1250, 1330); peca("banco", 1250, 1330); peca("placa", 520, -180); peca("placab", -1700, -200); peca("placa", 260, 1330); peca("marcoa", -2560, -70); peca("marcob", -2560, 270)
        bau("bau", 0, -1330); bau("bau", -1500, -2330); bau("geladeira", -1860, -2380); bau("bau", 1600, -2500); bau("bau", 2020, -2420); bau("caixa", -1100, -900); bau("caixa", 1150, -360); bau("bau", -2500, -1700); bau("bau", 2500, -1700); bau("lixeira", -300, 1720); bau("caixa", 830, 2450); bau("bau", -2450, 2400); bau("bau", 2480, 2380); bau("armario", 1750, 500); bau("lixeira", -1750, 560); bau("caixa", 280, -2480)
        ponto("trono", 850, -430, 190); ponto("canhao", -640, 330, 190); ponto("canhao", 640, 330, 190); ponto("pouso", -1900, 1700, 0); ponto("pouso", 1900, 1700, 0); ponto("pouso", -1900, -1900, 0); ponto("pouso", 1500, -1750, 0)
    },
    // ---------- 9 Montanhas Geladas: lagos de gelo que escorregam, pico com caverna e teleférico ----------
    Planta(9, 28600.0, 20500.0, 2750.0, 2900.0) {
        piso("neve", 0, 0, 500); piso("lagogelo", 950, 1260, 560); piso("lagogelo", -1480, -1080, 380); piso("neve", 250, -1330, 480); piso("neve", -820, -800, 270)
        rua(-2700, 200, -2000, 150, -1200, 60, -460, 20); rua(460, 20, 1200, -60, 1950, -20)
        rua(-200, -2900, -220, -2250, -470, -1750, -420, -1000, -40, -460)
        rua(1950, -20, 2260, -700, 2100, -1500, 1450, -2020, 600, -2180, -220, -2250)
        rua(1950, -20, 2260, 600, 2280, 1350, 1900, 2050, 1100, 2280, 250, 2160, -500, 2220, -1300, 2120, -2000, 1700, -2260, 900, -2000, 150)
        rua(0, 460, -80, 1000, -100, 1600, -120, 2180)
        zona("gelo", 950, 1260, 545, 0); zona("gelo", -1480, -1080, 365, 0)
        marco("portal", -210, -2620); marco("pico", 250, -1330); marco("boneco", -820, -780); marco("teleferico", -1760, 1180); marco("teleferico", 1690, -560)
        casa("iglu", 820, -170); casa("picole", 1320, -190); casa("casquinha", -840, -90); casa("raspadinha", -1220, -70); casa("isopor", -1660, -20)
        casa("freezer", -760, 760); casa("forminha", -1300, 720); casa("potinho", 500, 620); casa("tronco", 1980, -2130); casa("abominavel", -1000, -1700); casa("sacole", 760, -2420); casa("globo", -1640, -1720); casa("sundae", 1720, 420)
        sala("lagogelo", 1400, -1180); sala("camara", -960, 1470)
        peca("treno", 420, 300); peca("treno", -1900, 700); peca("treno", 2380, -300); peca("treno", -620, 2420); peca("ursopicole", 420, -330); peca("ursopicole", -430, -330); peca("ursopicole", 1560, 1700); peca("ursopicole", 340, 1700); peca("ursopicole", -2060, -1000); peca("barrilgelo", -560, 340); peca("barrilgelo", 1130, 180); peca("barrilgelo", -1560, 300); peca("barrilgelo", 1880, -900); peca("barrilgelo", 520, 2400)
        peca("cristal", -1100, -1420); peca("cristal", -1900, -1330); peca("cristal", 760, -1500); peca("cristal", 1650, 1180); peca("cristal", 320, 1000); peca("cristal", 2440, 1900); peca("cristal", -2440, 1500); peca("cristal", 2420, -1900); peca("cristal", -2400, -500); peca("treno", 1000, 1960)
        peca("banco", -400, 320); peca("banco", 380, 170); peca("banco", -1460, -620); peca("banco", 1720, 1500); peca("banco", 180, 1330); peca("placa", -640, 220); peca("placab", 620, 150); peca("placa", -620, -1900); peca("placa", -1580, 1560); peca("marcoa", -2560, 30); peca("marcob", -2560, 380)
        bau("bau", 950, 1260); bau("bau", -1480, -1080); bau("geladeira", 1200, -1250); bau("bau", 1600, -1240); bau("bau", -1130, 1420); bau("geladeira", -780, 1400); bau("caixa", 620, -1000); bau("bau", 250, -1720); bau("lixeira", 1130, -260); bau("caixa", -500, 900); bau("bau", 2500, 1200); bau("bau", -2450, -1900); bau("armario", 1500, 2550); bau("bau", -1750, 2350); bau("caixa", -2480, 700); bau("lixeira", 1900, 200)
        ponto("teleferico", -1760, 1180, 210); ponto("teleferico", 1690, -560, 210)
    },
    // ---------- 10 Cratera Viva: vulcão de molho de pimenta, rio de lava e gêiseres ----------
    Planta(10, 28400.0, 13500.0, 2700.0, 2850.0) {
        piso("brasa", 0, 0, 500); piso("obsidiana", 0, -1480, 560); piso("obsidiana", -640, 1500, 240)
        canal("lava", 190, 330, -1330, 700, -1130, 1010, -650, 1150, 0, 1020, 700, 1280, 1300, 1560, 1780); lago("lava", 1640, 1980, 400, 300)
        rua(0, -2850, -80, -2400, -700, -2050, -880, -1350, -520, -800, -40, -460)
        rua(-2700, 100, -2000, 60, -1200, 90, -460, 30); rua(460, 20, 1150, 10, 1950, 40)
        rua(0, 460, 60, 1100, 40, 1700, 60, 2250, 100, 2850)
        rua(-2000, 60, -2250, -700, -1950, -1500, -1400, -1950, -700, -2050); rua(-2000, 60, -2280, 800, -2080, 1600, -1300, 2050, -600, 2120, 50, 1950)
        rua(1950, 40, 2250, -600, 2080, -1400, 1400, -1950, 600, -2200, -80, -2400); rua(1950, 40, 2320, 700, 2400, 1500, 2280, 2280, 1500, 2580, 700, 2460, 60, 2280)
        marco("portal", 80, 2660); marco("portal", -10, -2660); marco("vulcao", 0, -1480); marco("porco", 740, -2420)
        marco("geiser", 560, 1500); marco("geiser", -1820, 1020); marco("geiser", -1400, -900); marco("geiser", 1560, -640)
        casa("churrasqueira", -830, -60); casa("pimenta", -1320, -50); casa("defumador", -1700, -50); casa("molho", 690, -110); casa("fornolenha", 1620, -90)
        casa("carvao", -780, 700); casa("chapa", -1330, 780); casa("braseiro", 660, 760); casa("pimentao", 1700, 740); casa("espeto", -880, -2340)
        sala("grelha", -1320, 1470); sala("termas", 1530, -1330)
        peca("churras", 420, 320); peca("churras", -640, 330); peca("churras", 2360, -1300); peca("churras", -1480, 1800); peca("saco", -1080, -40); peca("saco", 900, 260); peca("saco", 1900, 300); peca("saco", -2380, 400); peca("saco", 380, 1880); peca("linguica", -480, -640); peca("linguica", 1950, -200); peca("linguica", -950, 1840); peca("linguica", 420, 2300)
        peca("caldeirinho", 420, -330); peca("caldeirinho", -430, -330); peca("caldeirinho", -1020, 850); peca("caldeirinho", 2080, 1050); peca("caldeirinho", -1900, -400); peca("caldeirinho", 700, -900); peca("tora", 820, 1020); peca("tora", -1880, 300); peca("tora", 1320, 300); peca("tora", -700, -1700); peca("tora", 1980, 2380); peca("pedraolho", 620, -1680); peca("pedraolho", -620, -1200); peca("pedraolho", 1420, 1100); peca("pedraolho", 1080, 1650); peca("pedraolho", 2180, 1700); peca("pedraolho", -2450, -1300); peca("pedraolho", 860, -260); peca("pedraolho", 1300, -900)
        peca("banco", -420, 310); peca("banco", 420, 170); peca("banco", -1600, -620); peca("banco", 260, 1250); peca("banco", 1560, 260); peca("placa", -700, 240); peca("placab", 300, 860); peca("placa", 1330, -200); peca("marcoa", -2540, -80); peca("marcob", -2540, 280)
        bau("bau", -1500, 1400); bau("caixa", -1130, 1540); bau("bau", 1380, -1400); bau("bau", 1690, -1300); bau("bau", 0, -1930); bau("caixa", 480, 1000); bau("lixeira", -1080, 260); bau("bau", 1950, 1750); bau("bau", 2500, -2000); bau("armario", -2450, 2250); bau("caixa", 1300, -1650); bau("bau", -2430, -2100); bau("lixeira", 1780, 1000); bau("bau", 1000, 2700); bau("caixa", -350, 2450)
        ponto("geiser", 560, 1500, 210); ponto("geiser", -1820, 1020, 210); ponto("geiser", -1400, -900, 210); ponto("geiser", 1560, -640, 210)
    },
    // ---------- 11 Jardim Proibido: árvore encantada, labirinto de cerca viva e cogumelos que pulam ----------
    Planta(11, 10000.0, 23500.0, 2600.0, 2850.0) {
        piso("mandala", 0, 0, 500); piso("mandala", 0, -1640, 420); piso("pires", -920, -20, 230); pisor("relva", 320, 1235, 1860, 1175)
        rua(1350, 0, 1247, 402, 955, 742, 517, 970, 0, 1050, -517, 970, -955, 742, -1247, 402, -1350, 0, -1247, -402, -955, -742, -517, -970, 0, -1050, 517, -970, 955, -742, 1247, -402, 1350, 0)
        rua(-250, -2850, -330, -2400, -520, -2000, -560, -1500, -517, -970); rua(0, -1050, 0, -1300); rua(1350, 0, 2000, 80, 2600, 100)
        rua(955, -742, 1500, -1100, 1650, -1700, 1200, -2150, 500, -2250, -330, -2400); rua(2000, 80, 2250, -500, 2100, -1100, 1500, -1100)
        rua(-1350, 0, -1950, -60, -2250, -600, -2150, -1250, -1500, -1900, -520, -2000); rua(-1950, -60, -2200, 600, -2100, 1300, -2050, 2050, -1400, 2350, -700, 2230, -300, 1700, -100, 1050)
        rua(700, 900, 690, 1130)
        lago("cha", -1420, 1290, 330, 230)
        marco("portal", -290, -2620); marco("arvore", 0, -1640); marco("fontecha", -930, -20); marco("cristal", 930, -40)
        casa("bule", -620, -400); casa("xicara", 640, -400); casa("cogumelo", -640, 640); casa("noz", 640, 620)
        casa("alcachofra", -1740, -400); casa("beterraba", 1740, -280); casa("roma", 1700, 640); casa("abobora", -1750, 640); casa("berinjela", -1240, -1290); casa("girassol", 560, -1420); casa("livro", 1030, -1420); casa("cebola", 2060, -1500)
        sala("estufa", -1330, -2330); sala("cha", -960, 1800)
        labirinto(350, 1260, "10111111 110000101 01011001 110100101 00101110 110100001 01011100 100100101 11101001 100001001 11111101")
        peca("trampolim", -330, 1560); peca("trampolim", 1880, 1000); peca("trampolim", -1900, 1700); peca("trampolim", 260, -2000); peca("trampolim", 1950, -700)
        peca("gnomo", -430, -330); peca("gnomo", 420, 330); peca("gnomo", 530, 1150); peca("gnomo", 850, 1150); peca("gnomo", -1650, -1550); peca("gnomo", 2350, 350); peca("gnomo", -2350, 1000); peca("regador", 420, -330); peca("regador", -1500, 300); peca("regador", 1330, -1250); peca("regador", -900, -1080); peca("regador", 2280, 1000); peca("xicarinha", -1050, 1290); peca("xicarinha", -1800, 1330); peca("xicarinha", -420, 420); peca("xicarinha", 1400, 330); peca("xicarinha", -1700, -1950); peca("docinho", 330, 740); peca("docinho", -1250, 900)
        solta("borboleta", 330, -1500); solta("borboleta", -300, -1380); solta("borboleta", 1500, 260); solta("borboleta", -1700, 900); solta("borboleta", 950, -300); solta("borboleta", 1250, 1500); solta("borboleta", -650, 1150)
        peca("banco", 330, -430); peca("banco", -330, 440); peca("banco", 350, -1750); peca("banco", -350, -1800); peca("banco", 1080, 180); peca("banco", -1100, 170); peca("placa", 390, 1130); peca("placab", -590, 1160); peca("placa", 1540, -120); peca("marcoa", 2450, -90); peca("marcob", 2450, 270)
        bau("bau", 1137, 1822); bau("bau", 1812, 1822); bau("caixa", 462, 2272); bau("bau", 2037, 1597); bau("bau", -1450, -2380); bau("caixa", -1200, -2250); bau("bau", -1150, 1740); bau("geladeira", -780, 1720); bau("bau", 0, -2000); bau("caixa", 1300, -1750); bau("bau", 2350, -1900); bau("bau", -2400, -1700); bau("armario", -2400, 2300); bau("lixeira", 400, 860); bau("caixa", -1350, -250); bau("bau", 2380, 2200); bau("lixeira", 1500, -330)
        ponto("trampolim", -330, 1560, 150); ponto("pouso", 1362, 2047, 0); ponto("trampolim", 1880, 1000, 150); ponto("pouso", 1950, -480, 0); ponto("trampolim", -1900, 1700, 150); ponto("pouso", -700, 1330, 0); ponto("trampolim", 260, -2000, 150); ponto("pouso", -900, -1700, 0); ponto("trampolim", 1950, -700, 150); ponto("pouso", 1640, 1090, 0)
    },
    // ---------- 12 Cemitério dos Temperos: fileiras de lápides, mausoléu e altar do pilão ----------
    Planta(12, 20000.0, 23500.0, 2700.0, 2850.0) {
        piso("lajes", 0, 0, 500); piso("lajes", 0, -1240, 470); piso("ritual", 0, 1880, 380)
        pisor("cova", -1900, 420, 1240, 860); pisor("cova", 640, 420, 1240, 860)
        rua(-2700, 100, -2060, 80, -1200, 60, -460, 20); rua(460, 20, 1200, 40, 2060, 0, 2700, -50)
        rua(0, -2850, 0, -2300, -540, -1900, -620, -1200, -80, -460); rua(0, -2300, 540, -1900, 620, -1200, 80, -460)
        rua(0, 460, 0, 1000, 0, 1500)
        rua(-2060, 80, -2220, -700, -2050, -1500, -1450, -2050, -700, -2250, 0, -2300, 700, -2250, 1450, -2050, 2050, -1500, 2220, -700, 2060, 0)
        rua(-2060, 80, -2230, 900, -2150, 1700, -1700, 2320, -900, 2420, 0, 2400, 900, 2420, 1700, 2320, 2150, 1700, 2230, 900, 2060, 0)
        marco("portal", 0, -2620); marco("mausoleu", 0, -1240); marco("altar", 0, 1880); marco("bruxa", -1240, -1420)
        fila("lapide1 lapide2 lapide3 cruzcolher lapide2", -1780, 640, 250, 0, 5); fila("lapide3 cruzcolher lapide1 lapide2 lapide3", -1780, 900, 250, 0, 5); fila("lapide2 lapide1 cruzcolher lapide3 lapide1", -1780, 1160, 250, 0, 5)
        fila("lapide2 lapide3 lapide1 lapide2 cruzcolher", 770, 640, 250, 0, 5); fila("cruzcolher lapide1 lapide2 lapide3 lapide1", 770, 900, 250, 0, 5); fila("lapide3 lapide2 lapide1 cruzcolher lapide2", 770, 1160, 250, 0, 5)
        casa("caldo", -820, -90); casa("alho", -1270, -70); casa("saleiro", -1720, -60); casa("pilao", 800, -80); casa("moedor", 1180, -80); casa("canela", 1650, -90)
        casa("cripta", 1240, -1180); casa("louro", -1700, -1000); casa("paprica", -960, -1000); casa("caixao", 1760, -1080); casa("anis", 860, -1060); casa("acafrao", -700, 2230); casa("lata", 700, 2230)
        sala("cripta", -1500, 1830); sala("jazigo", 1500, 1830)
        peca("caixaoaberto", -500, 640); peca("caixaoaberto", 480, 900); peca("caixaoaberto", 1460, -1700); peca("fantasma", 460, -700); peca("fantasma", -460, -760); peca("fantasma", -420, 1500); peca("fantasma", 420, 1560); peca("fantasma", 2380, 700); peca("fantasma", -2400, -400); peca("coruja", -560, 1350); peca("coruja", 520, 1330); peca("coruja", -1000, -1750); peca("coruja", 1980, 450); peca("coruja", -1980, 430)
        peca("abobora", 420, 330); peca("abobora", -430, 420); peca("abobora", 300, -1560); peca("abobora", -300, -1560); peca("abobora", -1130, 1700); peca("abobora", 1130, 1700); peca("abobora", 2430, -1300); peca("abobora", -2420, 1600); peca("osso", -520, 1080); peca("osso", 560, 1100); peca("osso", -1500, -1750); peca("osso", 1000, -1650); peca("osso", 260, 2230); peca("montetempero", 420, -330); peca("montetempero", -1050, -1250); peca("montetempero", 1500, 330); peca("montetempero", -1480, 300); peca("montetempero", -300, 2230)
        peca("banco", -420, 300); peca("banco", 400, 200); peca("banco", 330, -950); peca("banco", -330, -950); peca("banco", 300, 1450); peca("placa", 560, 220); peca("placab", -240, 1330); peca("placa", -560, -1000); peca("marcoa", -2540, -70); peca("marcob", -2540, 280); peca("marcoa", 2540, -220); peca("marcob", 2540, 130)
        bau("bau", -1650, 1770); bau("caixa", -1300, 1880); bau("bau", 1350, 1760); bau("bau", 1680, 1880); bau("bau", 0, -1600); bau("caixa", -1330, 770); bau("caixa", 1200, 1030); bau("lixeira", 1000, 220); bau("bau", -2450, -1900); bau("bau", 2450, -1900); bau("armario", -2430, 2350); bau("bau", 2450, 2350); bau("geladeira", 1540, -1450); bau("lixeira", -1020, 240); bau("caixa", 0, 2620)
        ponto("fantasma", 0, 900, 1300)
    },
    )
}
