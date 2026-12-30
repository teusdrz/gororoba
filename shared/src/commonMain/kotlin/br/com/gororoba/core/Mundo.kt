package br.com.gororoba.core

/** Tudo o que fica entre os bairros: rio, mar, estradas e os cantinhos escondidos nas pontas do mapa. Coordenadas do mundo. */
internal object Mundo {
    /** Muda quando o desenho do mapa muda: quem está com a página velha aberta recarrega sozinho. */
    const val VERSAO = 2
    private fun pts(vararg p: Int) = p.toList().chunked(2).map { doubleArrayOf(it[0].toDouble(), it[1].toDouble()) }

    /** Nasce no norte como óleo de fritura, vira molho de tomate na Vila Panela e termina no mar de caldo. */
    val rio = pts(
        12300, -300, 12150, 300, 11820, 1000, 11500, 1750, 11180, 2450, 10880, 3200, 10680, 4000, 10590, 4800, 10590, 5600, 10660, 6300, 10560, 7000, 10150, 7600,
        9620, 8100, 9220, 8588, 9167, 8729, 9172, 8888, 9298, 9084, 9353, 9259, 9302, 9400, 9230, 9535, 9074, 9644, 8870, 9737, 8811, 9876, 8859, 10048,
        8844, 10201, 8894, 10374, 8848, 10516, 8745, 10642, 8655, 10771, 8402, 10849, 8147, 10927, 8187, 11096, 8299, 11289, 8276, 11439, 8247, 11587, 8167, 11719,
        7955, 11810, 7940, 11963, 8199, 12201, 8401, 12421, 8455, 12596, 8445, 12750, 8297, 12861, 8049, 12941, 7891, 13049, 7787, 13173, 7676, 13296, 7661, 13448,
        7715, 13623, 7814, 13811, 7940, 13985, 8045, 14165, 8085, 14345, 8035, 14520, 7910, 14640, 7740, 14705, 7550, 14728, 7350, 14728, 7171, 14711, 6743, 14734,
        6564, 14836, 6518, 14979, 6663, 15181, 6778, 15375, 6776, 15531, 6770, 15686, 6745, 15836, 6670, 15970, 6729, 16145, 6892, 16354, 7028, 16554, 7136, 16744,
        7181, 16916, 7089, 17044, 7000, 17174, 7011, 17334, 7014, 17493, 6927, 17623, 6820, 17747, 6786, 17893, 6740, 18080, 6650, 18300, 6560, 18520, 6460, 18780,
        6330, 19060,
    )
    /** Beira do mar, de cima para baixo. O mar fica à esquerda. */
    val costa = pts(-300, 15900, 300, 15930, 900, 16040, 1700, 16150, 2600, 16200, 3400, 16260, 4200, 16500, 4800, 16950, 5250, 17500, 5650, 18050, 6100, 18450, 6600, 18700, 7050, 19150, 7300, 19900, 7250, 20700, 7000, 21500, 7100, 22400, 7250, 23300, 7050, 24300, 6900, 25300, 7150, 26300, 7050, 27400)

    /** Estradas de um portão ao outro. As quatro primeiras continuam os portões da Vila Panela, na mesma ordem. */
    val saidas = listOf(
        pts(9326, 11717, 9373, 11546, 9470, 11250, 9640, 10850, 9720, 10400, 9740, 9900, 9650, 9400, 9250, 8950, 8880, 8600, 8740, 8050),
        pts(11600, 14850, 11821, 14921, 12080, 14930, 12300, 14850),
        pts(9586, 17505, 9643, 17633, 9700, 18100, 9560, 18700, 9640, 19400, 9820, 20000, 9750, 20650),
        pts(6258, 14237, 6116, 14338, 5900, 14400, 5700, 14420),
    )
    val estradas = listOf(
        pts(17700, 14500, 18000, 14600, 18300, 14700), pts(14800, 11750, 14700, 11200, 15050, 10600, 15350, 10000, 15100, 9300, 14900, 8700, 15000, 8050),
        pts(15300, 17450, 15600, 18100, 16400, 18700, 17500, 19000, 18700, 19300, 19600, 19900, 20000, 20650), pts(20900, 17450, 20750, 18100, 20300, 18800, 19750, 19400, 19600, 19900),
        pts(21100, 11750, 21300, 11100, 21000, 10400, 20700, 9700, 20900, 8900, 21000, 8050), pts(23700, 14800, 24300, 14900, 24900, 14400, 25300, 13850, 25700, 13600),
        pts(23700, 5300, 24300, 5450, 24800, 6000, 25200, 6450, 25650, 6600), pts(17700, 5350, 18000, 5250, 18300, 5300), pts(11700, 5620, 12000, 5520, 12300, 5350), pts(5700, 5200, 6000, 5400, 6300, 5620),
        pts(3000, 7850, 2800, 8500, 3100, 9200, 3350, 9900, 3050, 10700, 3000, 11450), pts(28400, 9450, 28520, 9900, 28350, 10300, 28400, 10650), pts(28500, 16350, 28620, 16800, 28380, 17200, 28400, 17600),
        pts(25900, 20700, 25300, 21000, 24700, 21700, 24000, 22600, 23300, 23200, 22700, 23450), pts(12600, 23600, 13500, 23800, 14400, 23400, 15400, 23500, 16400, 23850, 17300, 23600),
        // trilhas para os cantinhos
        pts(3350, 9900, 4300, 9750, 5300, 9600, 6050, 9720, 7000, 9100, 8000, 8600, 8880, 8600), pts(9720, 10400, 10600, 10100, 11500, 9950, 12300, 9950, 13300, 10100, 14300, 10650, 14700, 11200),
        pts(15350, 10000, 16400, 10250, 17300, 10150, 18000, 10150, 19000, 10300, 20000, 10600, 21000, 10400), pts(20900, 8900, 22000, 9500, 23300, 9900, 24700, 10050, 26000, 10100, 27200, 10000, 28520, 9900),
        pts(15600, 18100, 14900, 18900, 14200, 19700, 13800, 20250, 13300, 21200, 13050, 22400, 13500, 23800), pts(20750, 18100, 22000, 18350, 23300, 18300, 24700, 18250, 25500, 19200, 25450, 20200, 25300, 21000),
        pts(30540, 5800, 31400, 5300, 31900, 4200, 32200, 3200, 32300, 2550), pts(28520, 9900, 29700, 10050, 31000, 10250, 32400, 10250), pts(28500, 16350, 29700, 16700, 31200, 17200, 32500, 17150),
        pts(30500, 22550, 31300, 23400, 32000, 24500, 32500, 25550), pts(21700, 25820, 22800, 25950, 24000, 25700, 25200, 25850), pts(14400, 23400, 14500, 24300, 14900, 25100, 15000, 25950),
        pts(2000, 3100, 1500, 2500, 1100, 1900, 1000, 1350), pts(7100, 3240, 6500, 2600, 6100, 1900, 6000, 1550), pts(16500, 3220, 17200, 2500, 17700, 1900, 18000, 1550), pts(23400, 3700, 24000, 3100, 24500, 2500, 24700, 2050), pts(3100, 9200, 2200, 9500, 1400, 9900, 800, 9950),
    )

    /** Cantinhos: clareiras pequenas longe das bases, cada uma com a cara do bairro mais perto e bons baús. */
    val cantinhos: List<Planta> = listOf(
        Planta(5, 6050.0, 9500.0, 560.0, 520.0) { piso("queijo", 0, 40, 330); fila("queijao queijao", -300, -170, 600, 0, 2); peca("roda", 0, -330); peca("cabra", -330, 160); peca("cabra", 330, 130); peca("caixarato", 130, -200); peca("placa", -170, 330); bau("bau", 0, -120); bau("caixa", -190, -90); bau("bau", 230, 330) },
        Planta(2, 12300.0, 9700.0, 620.0, 540.0) { piso("lanchonete", 0, 0, 350); peca("carrodog", -330, -200); peca("carroburger", 340, -180); peca("mesa", -170, 30); peca("mesa", 190, 20); peca("telefone", 0, -330); peca("lixeira", 420, 90); peca("caixa", -430, 60); bau("geladeira", 60, -200); bau("lixeira", -320, 380); bau("bau", 420, 380) },
        Planta(6, 18000.0, 9900.0, 620.0, 540.0) { piso("mofo", 0, 0, 340); for (k in 0 until 7) { val a = k * 0.9; peca("carrinho", (kotlin.math.cos(a) * 270).toInt(), (kotlin.math.sin(a) * 190).toInt() - 30) }; peca("vaso", 0, -330); peca("caixaeletronico", 400, -170); bau("bau", 0, -30); bau("caixa", -430, 330); bau("bau", 430, 350) },
        Planta(7, 24700.0, 9800.0, 640.0, 560.0) { pisor("chapa", -330, -330, 660, 500); fila("sucata tubo sucata", -380, -300, 380, 0, 3); peca("empilhadeira", -200, 0); peca("tambor", 240, -20); peca("tambor", 330, 60); peca("cone", -370, 160); peca("cone", 370, 160); bau("armario", 0, -170); bau("bau", 60, 90); bau("caixa", -430, 420) },
        Planta(1, 13800.0, 20000.0, 620.0, 560.0) { piso("palha", 0, 0, 350); fila("banca1 banca3", -300, -210, 600, 0, 2); peca("galinha", -120, -250); peca("galinha", 30, -310); peca("galinha", 160, -230); peca("carrinho", -390, 90); peca("pilha", 400, 70); peca("som", 0, -120); bau("caixa", -200, 40); bau("bau", 210, 30); bau("lixeira", 430, 420) },
        Planta(4, 24700.0, 18000.0, 620.0, 560.0) { piso("kiwi", 0, 0, 340); peca("bilheteria", 0, -260); peca("balao", -270, -170); peca("balao", 270, -170); peca("algodao", -400, 60); peca("martelo", 400, 40); peca("balao", 170, 110); bau("bau", -140, -30); bau("caixa", 150, -40); bau("bau", -430, 420) },
        Planta(8, 32300.0, 2300.0, 680.0, 640.0) { piso("realeza", 0, 0, 390); fila("pirulitoz", -330, -270, 220, 0, 4); peca("guardabis", -380, 40); peca("guardabis", 380, 40); peca("presente", -170, -80); peca("presente", 0, -140); peca("presente", 170, -80); peca("barrilmel", 260, 120); bau("bau", -90, 10); bau("bau", 90, 10); bau("geladeira", 0, 330) },
        Planta(10, 32400.0, 10000.0, 640.0, 580.0) { piso("obsidiana", 0, 0, 360); for (k in 0 until 6) { val a = k * 1.05 + 0.5; peca("pedraolho", (kotlin.math.cos(a) * 300).toInt(), (kotlin.math.sin(a) * 230).toInt() - 20) }; peca("caldeirinho", 0, -40); bau("bau", -120, 60); bau("bau", 130, 50); bau("caixa", 0, -430) },
        Planta(9, 32500.0, 16900.0, 640.0, 580.0) { piso("neve", 0, 0, 370); for (k in 0 until 5) { val a = k * 0.8 - 3.1; peca("ursopicole", (kotlin.math.cos(a) * 290).toInt(), (kotlin.math.sin(a) * 220).toInt()) }; peca("treno", 0, -10); peca("barrilgelo", 330, 130); bau("geladeira", -170, 80); bau("bau", 170, 90); bau("bau", -430, 400) },
        Planta(9, 32500.0, 25300.0, 680.0, 600.0) { piso("lagogelo", 0, 0, 370); for (k in 0 until 7) { val a = k * 0.9 + 0.3; if (k != 1) peca("cristal", (kotlin.math.cos(a) * 340).toInt(), (kotlin.math.sin(a) * 270).toInt()) }; bau("bau", 0, -60); bau("bau", -120, 40); bau("bau", 120, 40) },
        Planta(12, 25200.0, 25600.0, 660.0, 580.0) { piso("ritual", 0, 0, 370); for (k in 0 until 5) { val a = k * 0.8 - 3.1; peca("fantasma", (kotlin.math.cos(a) * 310).toInt(), (kotlin.math.sin(a) * 230).toInt()) }; peca("caixaoaberto", 0, -30); peca("abobora", -260, 130); peca("abobora", 260, 130); bau("bau", 0, 110); bau("armario", -180, -60); bau("bau", 190, -60) },
        Planta(11, 15000.0, 25700.0, 660.0, 600.0) { piso("mandala", 0, 0, 370); for (k in 0 until 6) { val a = k * 1.05 + 0.5; peca("docinho", (kotlin.math.cos(a) * 310).toInt(), (kotlin.math.sin(a) * 240).toInt()) }; peca("gnomo", -110, -110); peca("gnomo", 110, -110); peca("xicarinha", 0, -190); solta("borboleta", 60, 20); bau("bau", 0, -40); bau("bau", -170, 50); bau("caixa", 180, 50) },
        Planta(5, 1000.0, 1100.0, 620.0, 560.0) { piso("queijo", 0, 0, 350); peca("queijao", 0, -270); peca("queijao", -290, -90); peca("queijao", 290, -90); peca("leite", -190, 130); peca("leite", 200, 130); peca("caixarato", 0, -60); bau("bau", -110, 0); bau("bau", 120, 0); bau("geladeira", -400, 330) },
        Planta(2, 6000.0, 1300.0, 620.0, 560.0) { piso("lanchonete", 0, 0, 350); peca("caixa", -90, -210); peca("caixa", 60, -230); peca("caixa", -20, -150); peca("carrodog", 330, -60); peca("hidrante", -330, -40); peca("mesa", -40, 60); peca("telefone", 230, -250); bau("bau", -200, 40); bau("lixeira", 180, 90); bau("bau", 420, 360) },
        Planta(6, 18000.0, 1300.0, 620.0, 560.0) { piso("mofo", 0, 0, 350); fila("manequim", -300, -170, 150, 0, 5); peca("vaso", -330, 60); peca("vaso", 330, 60); peca("cupom", 0, -40); bau("bau", -130, 60); bau("bau", 130, 60); bau("caixa", 420, 380) },
        Planta(7, 24700.0, 1800.0, 640.0, 560.0) { pisor("chapa", -340, -340, 680, 520); peca("sucata", -250, -230); peca("sucata", 250, -230); peca("tambor", 0, -270); peca("tambor", 100, -200); peca("empilhadeira", 180, 40); peca("tubo", -230, 30); bau("bau", 0, -60); bau("armario", -80, 80); bau("caixa", 430, 400) },
        Planta(3, 800.0, 9700.0, 600.0, 560.0) { piso("canga", 0, 0, 260); peca("guardasol", -150, -110); peca("cadeira", -20, 10); peca("cadeira", 140, 30); peca("bar", 250, -230); peca("boia", -300, 90); peca("balde", 80, 160); bau("bau", -330, -200); bau("bau", 330, 90); bau("geladeira", 60, -290) },
    )
    /** Boiando no mar, longe da areia. */
    val mar = listOf("3_boia")
}
