package br.com.gororoba.core

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

/**
 * Planta da Vila Panela, feita à mão: é onde todo mundo começa.
 * As medidas acompanham os desenhos de `app/src/art/vila.json`; mudou um, mude o outro.
 */
internal object VilaPanela {
    const val X = 9000.0; const val Y = 14600.0
    /** Quadrado de cantos bem redondos: tudo aqui dentro é refeito. */
    fun dentro(x: Double, y: Double, folga: Double = 1.0): Boolean { val a = abs(x - X) / 2950 / folga; val b = abs(y - Y) / 3050 / folga; return a * a * a * a + b * b * b * b < 1 }

    /** Telhado onde dá para andar, a partir do meio da casa. `cima` é até onde se vai para trás (alça, tampa, chaminé). */
    class Teto(val rx: Double, val ry: Double, val cima: Double = 999.0, val baixo: Double = 999.0, val reto: Boolean = false)
    val tetos = mapOf(
        "c_pressao" to Teto(160.0, 124.0, 62.0), "c_chaleira" to Teto(112.0, 88.0, 40.0), "c_cacarola" to Teto(172.0, 130.0, 80.0), "c_barro" to Teto(170.0, 128.0),
        "c_cuscuz" to Teto(152.0, 118.0), "c_moka" to Teto(158.0, 116.0, 64.0), "c_sopeira" to Teto(166.0, 126.0), "c_torradeira" to Teto(188.0, 132.0, reto = true),
        "c_pao" to Teto(160.0, 122.0, reto = true), "c_fogao" to Teto(170.0, 130.0, 14.0, reto = true), "c_lata" to Teto(156.0, 124.0, 88.0), "c_micro" to Teto(180.0, 122.0, 84.0, reto = true),
        "c_biscoito" to Teto(122.0, 104.0, 12.0), "c_caneca" to Teto(144.0, 108.0), "c_leiteira" to Teto(136.0, 106.0), "c_queijeira" to Teto(146.0, 112.0, 44.0, 66.0),
        "c_fondue" to Teto(162.0, 128.0, 38.0), "c_ralador" to Teto(92.0, 76.0, 44.0, reto = true),
    )

    /** Casa: x,y é o canto da frente à esquerda; `escada` conta a partir do meio. */
    class Casa(val estilo: String, val x: Double, val y: Double, val w: Double, val d: Double, val h: Double, val escada: Double)
    val casas = listOf(
        Casa("c_pressao", 9560.0, 14000.0, 380.0, 300.0, 226.0, 100.0), Casa("c_cuscuz", 8760.0, 13350.0, 380.0, 300.0, 258.0, 118.0),
        Casa("c_cacarola", 9520.0, 13400.0, 420.0, 320.0, 219.0, 150.0), Casa("c_chaleira", 8790.0, 12500.0, 370.0, 300.0, 204.0, 118.0),
        Casa("c_moka", 9500.0, 12450.0, 400.0, 300.0, 290.0, 134.0), Casa("c_torradeira", 10150.0, 13480.0, 440.0, 330.0, 199.0, 196.0),
        Casa("c_sopeira", 10120.0, 14180.0, 410.0, 310.0, 230.0, 146.0), Casa("c_biscoito", 10600.0, 14250.0, 350.0, 300.0, 241.0, 96.0),
        Casa("c_fogao", 11320.0, 13600.0, 380.0, 300.0, 268.0, 144.0), Casa("c_pao", 11330.0, 14350.0, 390.0, 300.0, 200.0, 152.0),
        Casa("c_ralador", 11060.0, 12750.0, 250.0, 210.0, 443.0, 72.0), Casa("c_micro", 9600.0, 15280.0, 420.0, 310.0, 226.0, 176.0),
        Casa("c_lata", 10650.0, 15320.0, 384.0, 308.0, 232.0, 150.0), Casa("c_barro", 8350.0, 15700.0, 420.0, 320.0, 213.0, 152.0),
        Casa("c_caneca", 7560.0, 15800.0, 360.0, 274.0, 200.0, 118.0), Casa("c_leiteira", 9560.0, 16650.0, 356.0, 282.0, 234.0, 118.0),
        Casa("c_queijeira", 6780.0, 14480.0, 372.0, 294.0, 188.0, 132.0), Casa("c_fondue", 6350.0, 13550.0, 400.0, 320.0, 219.0, 140.0),
    )

    private fun rua(vararg p: Int) = p.toList().chunked(2).map { doubleArrayOf(it[0].toDouble(), it[1].toDouble()) }
    /** Ruas que chegam aos portões; a ponta se liga à estrada que vem de fora. Ordem: norte, leste, sul, oeste. */
    val portoes = listOf(
        rua(9230, 14330, 9420, 14050, 9400, 13700, 9300, 13250, 9250, 12900, 9330, 12450, 9260, 12050), rua(9480, 14600, 9950, 14560, 10500, 14640, 11100, 14740, 11600, 14850),
        rua(9040, 15120, 9080, 15500, 8990, 16000, 9080, 16500, 9330, 16950), rua(7430, 13480, 7150, 13640, 6800, 13900, 6400, 14140),
    )
    val ruas = listOf(
        rua(8690, 14320, 8420, 13950, 8200, 13620, 7960, 13480), rua(7220, 13600, 7330, 13900, 7350, 14200, 7350, 14490), rua(7350, 14960, 7480, 15160, 7850, 15300, 8250, 15250, 8620, 14960),
        rua(7400, 15120, 7250, 15400, 7030, 15580), rua(6510, 15580, 6330, 15720, 6280, 15980), rua(9260, 12900, 9700, 12760, 10250, 12830, 10700, 13060, 11020, 13420, 11110, 13850, 11080, 14300, 11100, 14740),
        rua(11100, 14740, 11290, 15150, 11480, 15600, 11500, 15980), rua(10150, 14580, 10260, 15000, 10450, 15300, 10500, 15470), rua(9990, 16000, 9700, 15980, 9400, 15850, 9090, 15600),
        rua(10500, 16530, 10760, 16720, 10850, 16950, 10730, 17120), rua(9400, 17050, 9700, 17130, 9970, 17125), rua(10850, 16950, 10840, 17120, 10960, 17230, 11200, 17220, 11240, 17110),
        rua(8990, 16000, 8700, 16040, 8400, 16040, 8100, 16040, 7700, 16050), rua(7160, 13620, 7110, 13420, 7090, 13300), rua(7100, 12850, 7170, 12640, 7350, 12520, 7500, 12450), rua(7050, 12870, 6860, 12930, 6630, 12880),
    )

    /** Pisos pintados no chão. Redondo: `h` = 0 e `w` = raio, com x,y no meio. Retangular: x,y é o canto de cima. */
    class Piso(val tipo: String, val x: Double, val y: Double, val w: Double, val h: Double = 0.0)
    val pisos = listOf(
        Piso("ladrilho", X, Y, 560.0), Piso("toalha", X, 14010.0, 350.0), Piso("azulejo", 9720.0, 14330.0, 210.0), Piso("tostado", 10500.0, 16000.0, 575.0), Piso("terra", 7090.0, 13080.0, 330.0),
        Piso("ladrilho", 10740.0, 13660.0, 185.0), Piso("prateleira", 9975.0, 11930.0, 1100.0, 690.0), Piso("terra", 6280.0, 16160.0, 230.0),
        Piso("milho", 7560.0, 16150.0, 500.0, 420.0), Piso("abobora", 8180.0, 16150.0, 450.0, 420.0), Piso("cenoura", 7560.0, 16700.0, 500.0, 380.0), Piso("repolho", 8180.0, 16700.0, 450.0, 380.0),
        Piso("migalha", 10350.0, 17125.0, 460.0), Piso("migalha", 11200.0, 16825.0, 390.0), Piso("migalha", 7325.0, 12175.0, 410.0), Piso("gelo", 6625.0, 12625.0, 410.0),
    )

    /** Pontes: retângulo por onde se passa sobre o rio. */
    class Ponte(val tipo: String, val x: Double, val y: Double, val w: Double, val h: Double)
    val pontes = listOf(Ponte("ponte_tabua", 7690.0, 13480.0, 480.0, 170.0), Ponte("ponte_rolo", 7350.0, 14725.0, 200.0, 480.0), Ponte("ponte_picole", 6770.0, 15580.0, 480.0, 180.0))

    /** Potes abertos em que se entra: paredes em volta e vãos. x,y é o meio. */
    class Sala(val tipo: String, val x: Double, val y: Double, val w: Double, val d: Double, val vaos: List<DoubleArray>, val baus: List<DoubleArray>)
    val salas = listOf(
        Sala("r_marmita", 7325.0, 12175.0, 650.0, 450.0, listOf(doubleArrayOf(100.0, 175.0, 250.0, 225.0)), listOf(doubleArrayOf(-230.0, -110.0), doubleArrayOf(220.0, -120.0))),
        Sala("r_geladeira", 6625.0, 12625.0, 650.0, 450.0, listOf(doubleArrayOf(-75.0, 175.0, 75.0, 225.0)), listOf(doubleArrayOf(-220.0, -100.0), doubleArrayOf(215.0, -90.0))),
        Sala("r_assadeira", 10350.0, 17125.0, 700.0, 450.0, listOf(doubleArrayOf(-350.0, -75.0, -300.0, 75.0), doubleArrayOf(300.0, -75.0, 350.0, 75.0)), listOf(doubleArrayOf(0.0, -110.0), doubleArrayOf(-230.0, 110.0))),
        Sala("r_ovos", 11200.0, 16825.0, 600.0, 450.0, listOf(doubleArrayOf(-50.0, 175.0, 100.0, 225.0)), listOf(doubleArrayOf(-190.0, -100.0), doubleArrayOf(200.0, 90.0))),
    )

    const val ARENA_X = 10500.0; const val ARENA_Y = 16000.0; const val ARENA_R = 498.0
    /** Objetos postos à mão. `r` é o raio que bloqueia a passagem (0 = passa por cima ou por baixo). */
    class Peca(val tipo: String, val x: Double, val y: Double, val r: Double = 0.0, val s: Double = 1.0, val v: Int = 0)
    val pecas: List<Peca> = buildList {
        fun p(t: String, x: Int, y: Int, r: Int = 0, s: Double = 1.0) { add(Peca(t, x.toDouble(), y.toDouble(), r.toDouble(), s)) }
        // Praça do Panelão
        p("panelao", 9000, 14010); p("filtro", 9720, 14280)
        for ((x, y) in listOf(8720 to 14840, 9380 to 14900)) p("mesa", x, y, 62)
        p("banco", 9330, 14440, 38); p("banco", 8830, 15040, 38); p("banco", 9230, 15060, 38)
        p("placa_vila", 9300, 14760, 20); p("lumi", 8500, 14640, 20); p("lumi", 9500, 14760, 20); p("lumi", 8700, 15110, 20); p("saleiro", 8480, 14370, 40); p("pimenteiro", 9290, 14240, 36); p("vaso", 9560, 14830, 28); p("pipoca", 8480, 14950, 62)
        // Rua norte: casas e varais
        p("varal", 8950, 13620); p("caixote", 9190, 13420, 50); p("vaso", 8745, 13400, 28); p("sacof", 9170, 13360, 44); p("cesta", 9500, 14070, 44); p("melado", 9980, 13980, 56); p("azeite", 9975, 13420, 30); p("sacoa", 9480, 13450, 44)
        p("xicaras", 9470, 12500, 40); p("vaso", 9930, 12480, 28); p("fosforos", 8760, 12600, 60); p("saleiro", 9180, 12560, 40); p("lumi", 9150, 13050, 20); p("lumi", 9540, 12640, 20); p("lataMolho", 8420, 11960); p("banco", 9120, 12720, 38)
        // Largo do Cafezinho
        p("mesa", 10680, 13620, 62); p("mesa", 10800, 13760, 62); p("xicaras", 10880, 13580, 40); p("placa_potes", 10890, 13010, 20); p("vaso", 10610, 13530, 28); p("vaso", 10570, 13800, 28); p("cesta", 10110, 13530, 44); p("pimenteiro", 10100, 14240, 36); p("caixote", 10565, 14290, 50); p("lumi", 10880, 13880, 20)
        // Labirinto dos potes
        val potes = listOf("pote_picles", "pote_geleia", "pote_milho", "pote_azeitona", "pote_beterraba"); var n = 0
        fun pote(x: Int, y: Int) { p(potes[n++ % potes.size], x, y, 74) }
        for (x in listOf(10060, 10195, 10330, 10600, 10735, 10870, 11005)) pote(x, 12020)
        for (x in listOf(10060, 10195, 10330, 10735, 10870)) pote(x, 12280)
        for (x in listOf(10060, 10330, 10465, 10600, 10870, 11005)) pote(x, 12540)
        pote(11005, 12150); p("lata_sardinha", 10530, 12200, 78); p("melado", 10195, 12420, 56); p("azeite", 10750, 12420, 30); p("placa_potes", 10190, 12700, 20)
        // Leste: forno, pão e portão
        p("cesta", 11290, 14410, 44); p("sacof", 11760, 14330, 44); p("queijo", 11240, 14100, 52); p("fosforos", 11500, 13720, 60); p("sacoa", 11280, 13640, 44); p("lumi", 11230, 14560, 20); p("placa_arena", 11190, 14900, 20); p("banco", 11500, 14620, 38)
        // Sul: micro-ondas, lata, arena
        p("pipoca", 10080, 15230, 62); p("placa_arena", 10330, 14800, 20); p("caixote", 10620, 15390, 50); p("vaso", 11060, 15300, 28); p("azeite", 9560, 15320, 30); p("melado", 9950, 15380, 56)
        p("arena_c", ARENA_X.toInt(), ARENA_Y.toInt()); p("gemona", 10506, 15960, 80); p("linguica", 10250, 15790, 0); p("linguica", 10760, 16210, 0); p("linguica", 10260, 16230, 0); p("linguica", 10750, 15770, 0)
        p("lumi", 9960, 15560, 20); p("lumi", 11060, 15560, 20); p("lumi", 9960, 16480, 20); p("lumi", 11050, 16250, 20); p("saleiro", 10240, 15440, 40); p("pimenteiro", 10760, 15440, 36); p("banco", 10080, 16620, 38); p("banco", 9900, 15700, 38)
        // Casa da leiteira e assadeira
        p("xicaras", 9960, 16620, 40); p("sacof", 9520, 16700, 44); p("vaso", 9930, 16730, 28); for ((x, y) in listOf(10180 to 17030, 10350 to 17180, 10520 to 17050, 10480 to 17230, 10200 to 17220)) p("paoqueijo", x, y, 52)
        for ((t, x, y) in listOf(Triple("ovao", 10995, 16720), Triple("ovaoq", 11280, 16730), Triple("ovao", 11420, 16850), Triple("ovao", 11130, 16870), Triple("ovaoq", 11000, 16950))) p(t, x, y, 44)
        // Horta e moinho
        p("moinho", 8810, 16480, 108); p("espantalho", 8120, 16640, 24); p("placa_horta", 8650, 15900, 20); p("sacoa", 8690, 16580, 44); p("caixote", 7520, 16120, 50); p("varal", 8330, 15840); p("vaso", 8320, 15660, 28); p("cesta", 8800, 15740, 44); p("melado", 7960, 15760, 56); p("xicaras", 7520, 15860, 40); p("banco", 7760, 15960, 38); p("lumi", 8470, 15925, 20); p("lumi", 7480, 16000, 20)
        // Coreto e casas do oeste
        p("coreto_c", 7090, 13080); p("coreto", 7090, 13080); p("placa_coreto", 6950, 13490, 20); p("banco", 6760, 13250, 38); p("banco", 7420, 13230, 38); p("mesa", 7420, 12960, 62); p("lumi", 6740, 12960, 20); p("lumi", 7470, 13330, 20)
        p("queijo", 6720, 14540, 52); p("vaso", 7190, 14470, 28); p("saleiro", 6790, 13600, 40); p("cesta", 6320, 13620, 44); p("caixote", 7200, 14250, 50); p("placa_vila", 7480, 14480, 20)
        // Dentro da geladeira e da marmita
        p("azeite", 6690, 12500, 30); p("queijo", 6480, 12700, 52); p("pote_geleia", 6860, 12700, 60); p("linguica", 7180, 12270, 0)
        // Clareira dos cogumelos, do outro lado do rio
        p("cogu1", 6130, 16080, 46); p("cogu2", 6430, 16240, 46); p("cogu1", 6400, 16010, 46, 0.8); p("placa_vila", 6440, 15760, 20); p("peneira", 7130, 16850)
        // Garfão e facona marcam os portões por onde a rua passa de lado
        p("garfao", 11760, 14720, 40); p("facona", 11760, 15080, 40); p("garfao", 6240, 14060, 40); p("facona", 6240, 14420, 40)
    }
    /** Cercas de talheres em volta da horta: x, y, quantos pedaços de 100, deitada ou em pé. */
    val cercas = listOf(intArrayOf(7540, 17120, 5, 0), intArrayOf(8170, 17120, 5, 0), intArrayOf(7530, 16580, 4, 1), intArrayOf(7530, 17120, 4, 1), intArrayOf(8680, 17120, 4, 1))

    /** Ângulos dos 16 pedaços da borda da frigideira; os quatro vãos ficam livres. */
    val borda: List<Double> = (0 until 16).map { i -> val q = i / 4; q * PI / 2 + 0.2 + (i % 4 + 0.5) * (PI / 2 - 0.4) / 4 }
    fun naBorda(i: Int) = doubleArrayOf(ARENA_X + sin(borda[i]) * ARENA_R, ARENA_Y + cos(borda[i]) * ARENA_R)

    val arvores = listOf("brocolis1", "brocolis2", "brocolis3", "brocolis1", "brocolis2", "aspargo1", "aspargo2", "couveflor1", "brocolis3", "couveflor2", "mandioca", "cogu2")
    val moitas = listOf("salsa1", "salsa2", "salsa3", "pimenteira", "salsa2", "tomateiro")
    val pedras = listOf("batata1", "alho", "batata2", "cebola", "limao", "batata1")
}
