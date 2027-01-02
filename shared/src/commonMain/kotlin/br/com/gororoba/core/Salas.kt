package br.com.gororoba.core

/**
 * Sala de dinâmica: um mapa só dela, fora da cidade, em que a mesma brincadeira acontece uma rodada atrás da outra.
 * O desenho fica na planta, como nos bairros. `ilha` é cercada de água; as outras são cercadas de mata fechada.
 */
internal class Sala(val tipo: String, val nome: String, val ilha: Boolean, val planta: Planta) {
    val cx get() = planta.x; val cy get() = planta.y
    val x1 = planta.x - LARGO; val x2 = planta.x + LARGO; val y1 = planta.y - ALTO; val y2 = planta.y + ALTO
    fun tem(x: Double, y: Double) = x >= x1 && x <= x2 && y >= y1 && y <= y2
    fun pontos(nome: String) = planta.pontos.filter { it.nome == nome }
    companion object { const val LARGO = 2700.0; const val ALTO = 2200.0 }
}

/** As salas ficam lado a lado embaixo da cidade. Os números 14, 15 e 16 são os das peças de cada uma. */
internal object Salas {
    private const val Y = 29800.0
    /** O que nasce na mata em volta. */
    val mato = mapOf(
        14 to Mato(14, "chorao chorao", "agriao junco florcaldo agriao", "seixo", 0.0),
        15 to Mato(15, "repolhao repolhao", "moita moita vasoflor", "moita", 0.0),
        16 to Mato(16, "palmeira cacau palmeira", "moita hibisco moita", "bolacha rocha", 0.0),
    )
    val todas: List<Sala> = listOf(
    // ---------- Pesqueiro: lago com trapiches, sopeira do peixe de ouro no meio e um riacho de cada lado ----------
    Sala("pescaria", "Pesqueiro", false, Planta(14, 13000.0, Y, 2330.0, 1780.0) {
        lago("lagoa", 0, -170, 1330, 900); canal("lagoa", 210, -2700, 640, -2250, 560, -1800, 500, -1100, 240); canal("lagoa", 210, 1080, -560, 1700, -700, 2200, -860, 2700, -900)
        // a volta do lago e os quatro trapiches
        rua(0, 1130, 760, 1060, 1380, 720, 1700, 240, 1730, -230, 1560, -700, 1180, -1080, 640, -1310, 0, -1390, -640, -1310, -1180, -1080, -1560, -700, -1730, -230, -1700, 240, -1380, 720, -760, 1060, 0, 1130)
        rua(0, 2160, 0, 1900, 0, 1500, 0, 1130, 0, 800, 0, 420); rua(0, -1390, 0, -1000, 0, -720); rua(-1730, -230, -1300, -210, -820, -190); rua(1730, -230, 1300, -210, 820, -190)
        piso("escama", 0, 1330, 330); piso("deque", 0, 360, 190); piso("deque", 0, -690, 170); piso("deque", -770, -190, 180); piso("deque", 770, -190, 180)
        marco("trofeu", 0, -60); marco("portal", 0, 1900); marco("balanca", 760, 1420); marco("painel", -700, 1330)
        casa("iscas", -1820, -960); casa("cesto", 1840, -1010); casa("bota", -1790, 1290)
        peca("gelo", -1480, -930); peca("varas", -1560, -1230); peca("baldes", -1400, -1160); peca("varal", 1480, -1290); peca("gelo", 2090, -820); peca("baldes", 1530, -900); peca("varas", -1480, 1180); peca("baldes", -2030, 1400)
        peca("varal", 1560, 1130); peca("gelo", 1310, 1260); peca("baldes", 1130, 1480); peca("guarda", 1900, 700); peca("guarda", -2080, 130); peca("guarda", 2080, 180); peca("guarda", -1180, 1400); peca("banco", -330, 1560); peca("banco", 330, 1560); peca("banco", -430, -1560); peca("banco", 430, -1560); peca("varas", 300, -1600); peca("banco", 2050, -120); peca("banco", -2050, -380)
        peca("placa", 190, 980); peca("placab", -210, -1180); peca("placa", -1540, 20); peca("placab", 1560, 60)
        // boiando no lago
        peca("canoa", -620, 340); peca("canoa", 640, -700); peca("sapo", -430, -560); peca("sapo", 980, 150); peca("folhao", 470, 330); peca("folhao", -1010, 110); peca("folhao", 300, -420); peca("folhinha", -560, -30); peca("folhinha", 580, 90); peca("folhinha", -880, -560); peca("folhinha", 1010, -430); peca("boiona", -260, 210); peca("boiona", 420, -230); peca("boiona", -700, -420)
        for (s in listOf(-1, 1)) { peca("estaca", s * 110, 560); peca("estaca", s * 110, -860); peca("estaca", -960, -190 + s * 110); peca("estaca", 960, -190 + s * 110) }
        fila("junco", -1230, 420, 90, 90, 3); fila("junco", 1200, 350, -80, 100, 3); fila("junco", -900, -860, -90, 70, 3); fila("junco", 860, -900, 90, 60, 3); peca("seixo", -1010, 640); peca("seixo", 980, 600); peca("seixo", 300, -1130); peca("seixo", -330, -1120)
        for ((x, y) in listOf(0 to 120, 330 to 40, -330 to 60, -560 to -330, 560 to -420, -300 to 560, 320 to 600, -960 to -400, 980 to -20, 0 to -960, 900 to 260, -820 to 380)) ponto("cardume", x, y, 260)
        ponto("chegada", 0, 1280, 180)
    }),
    // ---------- Beco do Cofre: quarteirões à noite, canal de café com quatro pontes, banco, delegacia e bueiros ----------
    Sala("ladrao", "Beco do Cofre", false, Planta(15, 19000.0, Y, 2330.0, 1780.0) {
        canal("cafe", 190, -2700, 560, -2100, 600, -1300, 540, -400, 610, 400, 560, 1300, 630, 2100, 570, 2700, 600)
        rua(-2000, -980, -1000, -980, 0, -980, 1000, -980, 2000, -980); rua(-2000, 110, -1000, 110, 0, 110, 1000, 110, 2000, 110); rua(-2000, 1230, -1000, 1230, 0, 1230, 1000, 1230, 2000, 1230)
        rua(-2000, -980, -2000, -400, -2000, 110, -2000, 600, -2000, 1230); rua(-690, -980, -690, -400, -690, 110, -690, 600, -690, 1230); rua(690, -980, 690, -400, 690, 110, 690, 600, 690, 1230); rua(2000, -980, 2000, -400, 2000, 110, 2000, 600, 2000, 1230); rua(0, 1230, 0, 1500, 0, 1900, 0, 2160)
        piso("cofre", 0, -400, 430); piso("patrulha", 0, 1230, 290); piso("cofre", 1330, -430, 250)
        marco("banco", 0, -420); marco("relogio", 1330, -430); marco("xadrez", 330, 940); marco("portal", 0, 1890)
        casa("lavalouca", -1340, -1120); casa("miojo", 0, -1130); casa("talher", 1350, -1130); casa("cofre", -1350, -60); casa("delegacia", 1340, 1070); casa("detetive", -1380, 1080)
        peca("viatura", 1010, 1440); peca("viatura", -1020, 1440); peca("vigia", 560, 1050); peca("cartaz", 960, 900); peca("cartaz", -430, -780); peca("cartaz", -960, 330); peca("holofote", 460, -140); peca("holofote", -460, -140); peca("sacos", -300, -160); peca("sacos", 300, -700); peca("barreira", -330, 940); peca("barreira", 1700, -620); peca("barreira", -1700, -600)
        peca("cacamba", -1020, -560); peca("latao", -1560, 330); peca("latao", 1000, 320); peca("latao", 420, 330); peca("cacamba", 1560, 340); peca("engradado", -420, 330); peca("engradado", 1680, -160); peca("engradado", -1000, 870); peca("varalr", -1280, 340); peca("varalr", 1260, 330); peca("gato", 90, 330); peca("gato", -1020, -210); peca("gato", 980, -250)
        peca("banco", 1160, -200); peca("banco", 1500, -200); peca("vasoflor", 980, -700); peca("vasoflor", 1660, -760); peca("vasoflor", -1640, -820); peca("vasoflor", -300, 1060); peca("placa", 230, -820); peca("placab", 190, 1060); peca("placa", -850, 260); peca("placab", 850, 1060); peca("latao", -1700, 1100); peca("latao", 1750, 880); peca("moita", -1720, -330); peca("moita", 1020, -620); peca("moita", -260, 330)
        for ((x, y) in listOf(-2000 to -430, 2000 to -430, -2000 to 880, 2000 to 880, -690 to -480, 690 to -480, 0 to 110, -360 to 1230)) { solta("bueiro", x, y); ponto("bueiro", x, y, 70) }
        ponto("cela", 330, 905, 90); ponto("fuga", 0, -130, 60); ponto("chegada", 0, 1200, 150)
    }),
    // ---------- Ilha do Biscoito Perdido: pedra da caveira, navio encalhado, três ilhotas e o mar de suco de uva ----------
    Sala("tesouro", "Ilha do Tesouro", true, Planta(16, 25000.0, Y, 1900.0, 1330.0) {
        mar("uva", 0, 70, 1880, 1300, -2040, -1420, 430, 350, 2050, -1380, 450, 360, 2010, 1430, 430, 330)
        rua(0, 1400, 0, 1230, -40, 900, 0, 560, 0, 180, -30, -180, 0, -480); rua(0, 180, -520, 120, -1050, 40, -1480, 130); rua(0, 180, 560, 230, 1080, 150, 1480, 60)
        rua(-1050, 40, -1230, -450, -1540, -900, -2030, -1350); rua(1080, 150, 1280, -400, 1560, -880, 2040, -1310); rua(-40, 900, 560, 950, 1120, 980, 1560, 1180, 2000, 1400)
        piso("mapa", 0, 820, 300); piso("farelo", 0, -560, 350); piso("farelo", -2040, -1380, 210); piso("farelo", 2050, -1340, 220); piso("farelo", 2010, 1430, 200); piso("deque", 0, 1400, 310)
        marco("caveira", 0, -770); marco("totem", 760, -240); marco("mapa", -560, 860); marco("portal", 0, 1330); marco("galeao", -2120, 820); marco("polvo", 2310, 330)
        casa("bau", -760, -330); casa("casco", 1010, 680); casa("tartaruga", -1080, 660)
        peca("canhao", -1560, 470); peca("canhao", 1560, 520); peca("barris", -480, -560); peca("barris", 1330, 470); peca("ancora", -1520, 760); peca("ossada", 620, 420); peca("ossada", -620, 320); peca("ossada", 1180, -620); peca("papagaio", 330, 640); peca("papagaio", -1420, -260); peca("espada", 400, -300); peca("espada", -1310, 330); peca("bau", 0, -500); peca("bau", -2120, -1480); peca("bau", 2130, -1450); peca("pegadinha", 1410, -180); peca("pegadinha", -380, 560); peca("pegadinha", 560, -640)
        peca("banco", -240, 1000); peca("banco", 260, 1000); peca("placa", 200, 420); peca("placab", -200, -240); peca("placa", -940, -120); peca("placab", 1180, -60); peca("placa", 980, 820); peca("barco", -1560, 1330); peca("barco", 560, 1560); peca("barco", -700, -1420); peca("barco", 1390, -1510); peca("rocha", -1250, -780); peca("rocha", 850, -840); peca("bolacha", -560, 700); peca("bolacha", 1480, -460); peca("barris", 2110, 1330); peca("ancora", 1900, 1520)
        for ((x, y) in listOf(-300 to 380, 300 to 30, 480 to 720, 900 to 460, 1450 to 300, 1620 to -120, 1000 to -420, 380 to -520, 620 to -860, -360 to -760, -380 to -130, -1060 to -680, -1300 to -560, -1560 to -60, -1560 to 620, -1180 to 250, -700 to 560, -860 to 900, -2180 to -1330, -1900 to -1490, 1900 to -1450, 2200 to -1300, 1850 to 1400, 2150 to 1480, 700 to 1120, 1430 to 780)) ponto("cova", x, y)
        ponto("chegada", 0, 770, 120)
    }))
    fun de(tipo: String) = todas.firstOrNull { it.tipo == tipo }
}

/** Dinâmicas que já têm sala, na ordem do menu: o tipo e o nome que aparece. */
val DINAMICAS: Map<String, String> = Salas.todas.associate { it.tipo to it.nome }
