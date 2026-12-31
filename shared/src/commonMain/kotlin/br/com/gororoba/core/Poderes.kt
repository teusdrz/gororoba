package br.com.gororoba.core

import kotlin.math.pow
import kotlin.math.roundToInt

/** O que uma ação de poder faz no mundo. */
enum class Faz { AREA, LINHA, PUXA, CURA, ESCUDO, TURBO, FURIA, SUMIR, ISCA, AVANCA }

/** De onde a ação parte: do lugar em que o poder saiu, de quem soltou (anda junto), do alvo travado na hora, ou de um inimigo escolhido a cada golpe. */
enum class Onde { AQUI, COMIGO, ALVO, CACA }

/** Desenho que fica em cima do inimigo enquanto ele está preso por um poder. O app usa os mesmos números. */
object Selo { const val NADA = 0; const val SAPO = 1; const val GELO = 2; const val BOLHA = 3; const val LACO = 4; const val FLOR = 5; const val CREME = 6; const val REDE = 7 }

/**
 * Uma ação dentro do poder. `em` é o segundo em que ela acontece, contado do toque no botão: a animação do app
 * lê estes mesmos números do catálogo, então o desenho e o dano chegam sempre juntos.
 */
class Acao(
    val faz: Faz, val em: Double, val raio: Double = 0.0, val dano: Double = 0.0, val vezes: Int = 1, val cada: Double = 0.0, val onde: Onde = Onde.COMIGO,
    /** Segundos que dura o escudo, a pressa, a força, o sumiço, a isca ou a investida. */
    val tempo: Double = 0.0,
    /** Segundos que o inimigo fica preso, e com qual desenho. */
    val tonto: Double = 0.0, val selo: Int = Selo.NADA,
    val empurra: Double = 0.0, val fogo: Boolean = false,
    /** Só para LINHA: largura, se o golpe corre do começo ao fim, e se vem de volta. */
    val largo: Double = 0.0, val varre: Boolean = false, val volta: Boolean = false,
    /** Fração da vida que a cura devolve. */
    val cura: Double = 0.0,
    /** Ganha um golpe a mais em cada evolução. */
    val cresce: Boolean = false,
) {
    fun golpes(nivel: Int) = vezes + if (cresce) Poderes.estrelas(nivel) else 0
    /** Quando a ação termina, já com o nível do poder. */
    fun fim(nivel: Int) = em + (golpes(nivel) - 1) * cada + dura(nivel)
    /** A isca e a investida têm hora marcada com outro golpe, então não esticam com o nível. */
    fun dura(nivel: Int) = if (faz == Faz.AVANCA || faz == Faz.ISCA) tempo else tempo * Poderes.duracao(nivel)
}

/** `dono` é o personagem que tem este poder; vazio = poder de quem está começando. */
class Power(val id: String, val name: String, val desc: String, val dono: String, val cooldown: Double, val acoes: List<Acao>) {
    /** Quanto tempo a animação fica na tela. */
    fun dura(nivel: Int) = acoes.maxOf { it.fim(nivel) } + 0.8
    fun recarga(nivel: Int) = cooldown * Poderes.recarga(nivel)
}

/**
 * Poderes de cada personagem. Todo mundo tem dois: um rápido, para usar o tempo todo, e um grande, que demora mais para voltar.
 * Os dois sobem do nível 1 ao 10 com moedas e evoluem nos níveis 4, 7 e 10.
 */
object Poderes {
    const val MAXIMO = 10
    /** Segundos entre a marca aparecer no chão e o golpe cair, nos poderes que escolhem um inimigo por vez. */
    const val AVISO = 0.55

    fun estrelas(nivel: Int) = (nivel.coerceIn(1, MAXIMO) - 1) / 3
    /** Quanto o dano multiplica em cada nível. As evoluções (4, 7 e 10) dão um salto; o nível 10 bate cinco vezes o primeiro. */
    private val FORCA = doubleArrayOf(1.0, 1.18, 1.4, 1.8, 2.1, 2.45, 3.1, 3.6, 4.2, 5.2)
    fun forca(nivel: Int) = FORCA[nivel.coerceIn(1, MAXIMO) - 1]
    fun tamanho(nivel: Int) = 1 + 0.035 * (nivel.coerceIn(1, MAXIMO) - 1)
    fun duracao(nivel: Int) = 1 + 0.03 * (nivel - 1)
    fun recarga(nivel: Int) = 1 - 0.025 * (nivel - 1)
    fun cura(a: Acao, nivel: Int, poder: Long) = (a.cura * (1 + 0.05 * (nivel - 1)) + 0.01 * poder).coerceAtMost(1.0)
    /** Moedas para sair deste nível. -1 = já está no máximo. */
    fun custo(p: Power, nivel: Int): Long = if (nivel >= MAXIMO) -1 else ((if (p.dono == "") 50 else 120) * 1.55.pow(nivel - 1) / 5).roundToInt() * 5L

    /** Linhas da ficha: nome, valor agora e valor no próximo nível. */
    fun ficha(p: Power, nivel: Int, mul: Double, poder: Long): List<Triple<String, String, String>> {
        val out = ArrayList<Triple<String, String, String>>(); val n = nivel.coerceIn(1, MAXIMO); val q = minOf(n + 1, MAXIMO)
        fun linha(nome: String, f: (Int) -> String) { out += Triple(nome, f(n), f(q)) }
        fun um(v: Double): String { val d = (v * 10).roundToInt(); return if (d % 10 == 0) "${d / 10}" else "${d / 10},${d % 10}" }
        val bate = p.acoes.filter { it.dano > 0 }
        if (bate.isNotEmpty()) linha("Dano") { k -> "${(bate.sumOf { it.dano * (if (it.varre) 1 else it.golpes(k)) } * forca(k) * mul).roundToInt()}" }
        p.acoes.firstOrNull { it.faz == Faz.CURA }?.let { a -> linha("Cura") { k -> "${(cura(a, k, poder) * 100).roundToInt()}%" } }
        for ((faz, nome) in listOf(Faz.ESCUDO to "Escudo", Faz.TURBO to "Pressa", Faz.FURIA to "Força extra", Faz.SUMIR to "Invisível", Faz.ISCA to "Isca")) p.acoes.firstOrNull { it.faz == faz }?.let { a -> linha(nome) { k -> "${um(a.dura(k))} s" } }
        p.acoes.maxByOrNull { it.tonto }?.takeIf { it.tonto >= 1 }?.let { a -> linha("Prende") { k -> "${um(a.tonto * duracao(k))} s" } }
        p.acoes.firstOrNull { it.cresce }?.let { a -> linha("Golpes") { k -> "${a.golpes(k)}" } }
        p.acoes.maxOf { it.raio }.takeIf { it > 0 }?.let { r -> linha("Alcance") { k -> "${um(r * tamanho(k) / 100)} m" } }
        linha("Recarga") { k -> "${um(p.recarga(k))} s" }
        return out
    }

    private fun area(em: Double, raio: Double, dano: Double, onde: Onde = Onde.COMIGO, vezes: Int = 1, cada: Double = 0.0, tonto: Double = 0.0, selo: Int = 0, empurra: Double = 0.0, fogo: Boolean = false, cresce: Boolean = false) =
        Acao(Faz.AREA, em, raio, dano, vezes, cada, onde, tonto = tonto, selo = selo, empurra = empurra, fogo = fogo, cresce = cresce)
    private fun caca(em: Double, raio: Double, dano: Double, vezes: Int, cada: Double, tonto: Double = 0.0, selo: Int = 0, empurra: Double = 0.0, fogo: Boolean = false) = area(em, raio, dano, Onde.CACA, vezes, cada, tonto, selo, empurra, fogo, true)
    /** Golpe que corre pela rua: bola, boiada, onda. Cada inimigo apanha uma vez só. */
    private fun corre(em: Double, raio: Double, largo: Double, dano: Double, vezes: Int, cada: Double, empurra: Double = 0.0, tonto: Double = 0.0, selo: Int = 0, volta: Boolean = false) =
        Acao(Faz.LINHA, em, raio, dano, vezes, cada, Onde.AQUI, tonto = tonto, selo = selo, empurra = empurra, largo = largo, varre = true, volta = volta)
    private fun raio(em: Double, raio: Double, largo: Double, dano: Double, vezes: Int, cada: Double, onde: Onde = Onde.COMIGO, empurra: Double = 0.0, fogo: Boolean = false, cresce: Boolean = false) =
        Acao(Faz.LINHA, em, raio, dano, vezes, cada, onde, empurra = empurra, fogo = fogo, largo = largo, cresce = cresce)
    private fun puxa(em: Double, raio: Double, vezes: Int, cada: Double, onde: Onde) = Acao(Faz.PUXA, em, raio, 0.0, vezes, cada, onde)
    private fun cura(em: Double, raio: Double, quanto: Double) = Acao(Faz.CURA, em, raio, cura = quanto)
    private fun dom(faz: Faz, em: Double, tempo: Double, raio: Double = 0.0, onde: Onde = Onde.COMIGO) = Acao(faz, em, raio, tempo = tempo, onde = onde)
    private fun p(id: String, dono: String, name: String, desc: String, cd: Double, vararg acoes: Acao) = Power(id, name, desc, dono, cd, acoes.toList())

    val todos = listOf(
        // ---------- quem está começando ----------
        p("arroto", "", "Arroto Sônico", "Empurra e machuca todo mundo em volta.", 9.0, area(0.25, 280.0, 34.0, tonto = 0.5, empurra = 620.0)),
        p("turbo", "", "Turbo Cafeína", "Corre e bate muito mais rápido.", 18.0, dom(Faz.TURBO, 0.25, 6.0)),
        // ---------- da faixa de 5 mil a 45 mil ----------
        p("trivela", "craque", "Chute de Trivela", "A bola pega fogo, faz curva e atropela a fila inteira.", 10.0, corre(0.35, 900.0, 110.0, 95.0, 6, 0.08, empurra = 420.0)),
        p("golaco", "craque", "Golaço", "Um gol gigante engole todo mundo e a bola estufa a rede.", 22.0, puxa(0.35, 360.0, 4, 0.15, Onde.ALVO), area(0.9, 270.0, 0.0, Onde.ALVO, tonto = 1.2, selo = Selo.REDE), area(1.35, 270.0, 190.0, Onde.ALVO, empurra = 520.0)),
        p("pirueta", "bailarina", "Pirueta de Fita", "Gira tão rápido que a fita vira um furacão.", 11.0, area(0.2, 220.0, 20.0, vezes = 6, cada = 0.22, empurra = 120.0, cresce = true)),
        p("cisnes", "bailarina", "Lago dos Cisnes", "Nasce um lago, os cisnes dançam em volta e curam quem é amigo.", 24.0, cura(0.5, 380.0, 0.35), area(0.6, 360.0, 45.0, Onde.AQUI, 4, 0.5, tonto = 0.45, cresce = true)),
        p("laco", "vaqueiro", "Laço Certeiro", "Gira o laço, puxa todo mundo e deixa amarrado.", 11.0, puxa(0.45, 430.0, 4, 0.1, Onde.COMIGO), area(0.9, 260.0, 75.0, tonto = 1.6, selo = Selo.LACO)),
        p("boiada", "vaqueiro", "Estouro da Boiada", "Abre a porteira: a boiada passa por cima de tudo.", 23.0, corre(0.5, 1050.0, 230.0, 185.0, 8, 0.13, empurra = 640.0)),
        p("petalas", "fada", "Chuva de Pétalas", "Pétalas que curam os amigos e fazem os monstros espirrar.", 14.0, cura(0.4, 420.0, 0.38), area(0.5, 330.0, 28.0, vezes = 2, cada = 0.4, cresce = true)),
        p("jardim", "fada", "Jardim Encantado", "Flores gigantes brotam do chão e prendem quem pisar.", 23.0, area(0.5, 270.0, 38.0, Onde.ALVO, 6, 0.5, tonto = 0.55, selo = Selo.FLOR, cresce = true)),
        p("meialua", "capoeira", "Meia-Lua de Compasso", "Dois chutes giratórios que varrem a roda.", 10.0, area(0.25, 250.0, 50.0, vezes = 2, cada = 0.28, empurra = 480.0, cresce = true)),
        p("axe", "capoeira", "Roda de Axé", "O berimbau toca, a roda gira e você luta no ritmo.", 24.0, dom(Faz.TURBO, 0.3, 5.0), area(0.5, 260.0, 30.0, vezes = 6, cada = 0.75, empurra = 260.0, cresce = true)),
        p("caldeirao", "bruxinha", "Caldeirão Borbulhante", "O caldeirão vira e a poção ferve no pé de quem estiver perto.", 12.0, area(0.55, 230.0, 26.0, Onde.ALVO, 6, 0.4, cresce = true)),
        p("sapo", "bruxinha", "Feitiço do Sapo", "Abracadabra: todo mundo em volta vira sapo.", 24.0, area(0.6, 380.0, 70.0, tonto = 3.2, selo = Selo.SAPO)),
        p("soco", "robo", "Soco Foguete", "O punho decola e explode na cara do alvo.", 11.0, area(0.55, 210.0, 115.0, Onde.ALVO, tonto = 0.6, empurra = 520.0)),
        p("laser", "robo", "Laser do Visor", "Um feixe vermelho corta a rua de ponta a ponta.", 22.0, raio(0.4, 950.0, 110.0, 42.0, 6, 0.18, cresce = true)),
        p("canto", "sereia", "Canto da Sereia", "A música prende os monstros em bolhas e cura um pouquinho.", 13.0, cura(0.5, 360.0, 0.15), area(0.5, 360.0, 45.0, tonto = 2.4, selo = Selo.BOLHA)),
        p("onda", "sereia", "Onda Gigante", "O rio levanta e carrega a rua inteira.", 23.0, corre(0.4, 1000.0, 320.0, 200.0, 8, 0.13, empurra = 720.0)),
        p("empinada", "motoqueira", "Empinada de Fogo", "Acelera, atropela e deixa a rua pegando fogo atrás.", 11.0, dom(Faz.AVANCA, 0.1, 0.65), area(0.12, 130.0, 30.0, vezes = 5, cada = 0.13, empurra = 300.0, fogo = true), raio(0.85, 640.0, 120.0, 18.0, 4, 0.4, Onde.AQUI, fogo = true, cresce = true)),
        p("zerinho", "motoqueira", "Zerinho", "Gira a lambreta, queima pneu e ninguém chega perto.", 22.0, dom(Faz.ESCUDO, 0.2, 1.8), area(0.3, 270.0, 32.0, vezes = 7, cada = 0.22, empurra = 200.0, fogo = true, cresce = true)),
        p("espinhos", "princesagelo", "Espinhos de Gelo", "Cristais rasgam o chão e congelam quem estiver na frente.", 10.0, corre(0.3, 800.0, 160.0, 110.0, 7, 0.07, tonto = 1.7, selo = Selo.GELO)),
        p("palacio", "princesagelo", "Palácio de Neve", "Um castelo nasce em volta de você, congela tudo e depois estilhaça.", 24.0, dom(Faz.ESCUDO, 0.3, 3.0), area(0.8, 420.0, 50.0, Onde.AQUI, tonto = 2.0, selo = Selo.GELO), area(2.6, 420.0, 190.0, Onde.AQUI, empurra = 320.0)),
        // ---------- da faixa de 50 mil a 100 mil ----------
        p("flambado", "chef", "Flambado", "Vira a frigideira e o fogo sobe na frente.", 10.0, raio(0.3, 430.0, 240.0, 30.0, 5, 0.15, fogo = true, cresce = true)),
        p("banquete", "chef", "Banquete da Casa", "Mesa posta: cura a turma e todo mundo bate mais forte.", 25.0, cura(0.7, 460.0, 0.6), dom(Faz.FURIA, 0.7, 7.0, 460.0), area(0.45, 240.0, 60.0, Onde.AQUI, empurra = 460.0)),
        p("canhao", "pirata", "Fogo de Canhão", "Balas de caveira caem em cima de quem estiver por perto.", 11.0, caca(0.6, 170.0, 62.0, 3, 0.28, empurra = 300.0)),
        p("kraken", "pirata", "Abraço do Kraken", "Tentáculos saem do mangue e esmagam a volta toda.", 23.0, area(0.7, 370.0, 70.0, Onde.AQUI, 3, 0.5, tonto = 0.6, cresce = true)),
        p("shuriken", "ninja", "Tempestade de Shuriken", "Estrelas de aço para todos os lados.", 10.0, area(0.2, 400.0, 34.0, vezes = 4, cada = 0.18, cresce = true)),
        p("sombras", "ninja", "Mil Sombras", "Some na fumaça enquanto as sombras cortam um por um.", 23.0, dom(Faz.SUMIR, 0.15, 3.0), caca(0.6, 130.0, 60.0, 7, 0.28)),
        p("peixeira", "cangaceiro", "Peixeira Voadora", "Duas lâminas vão girando e voltam para a mão.", 10.0, corre(0.25, 720.0, 130.0, 70.0, 5, 0.08), corre(0.75, 720.0, 130.0, 70.0, 5, 0.08, volta = true)),
        p("saojoao", "cangaceiro", "Noite de São João", "Fogueira, balão e muito rojão na cabeça deles.", 23.0, caca(0.8, 170.0, 62.0, 7, 0.3, fogo = true)),
        p("torta", "palhaco", "Torta na Cara", "Tortas gigantes voando. Quem leva não enxerga nada.", 11.0, caca(0.6, 140.0, 52.0, 4, 0.2, tonto = 1.2, selo = Selo.CREME)),
        p("surpresa", "palhaco", "Caixa Surpresa", "Os monstros vão ver o que tem na caixa. Péssima ideia.", 24.0, dom(Faz.ISCA, 0.2, 3.2, onde = Onde.ALVO), area(3.4, 330.0, 230.0, Onde.ALVO, empurra = 660.0)),
        p("nota", "popstar", "Nota Perfeita", "O agudo sai em ondas de estrela e coração.", 11.0, area(0.35, 320.0, 34.0, vezes = 3, cada = 0.3, empurra = 240.0, cresce = true)),
        p("show", "popstar", "Show Particular", "Palco, globo e holofote: os amigos aceleram, os monstros derretem.", 25.0, dom(Faz.TURBO, 0.6, 6.0, 450.0), area(0.8, 380.0, 36.0, Onde.AQUI, 8, 0.5, cresce = true)),
        p("solo", "punk", "Solo Elétrico", "Cada nota da guitarra é um raio na cabeça de alguém.", 10.0, area(0.3, 350.0, 38.0, vezes = 3, cada = 0.22, tonto = 0.5, cresce = true)),
        p("parede", "punk", "Parede de Som", "Caixas gigantes empurram a rua no volume máximo.", 23.0, raio(0.6, 850.0, 420.0, 75.0, 3, 0.4, Onde.AQUI, empurra = 560.0, cresce = true)),
        p("torpedo", "mergulhador", "Torpedo Tubarão", "Tubarões de lata saem do chão atrás de cada um.", 11.0, caca(0.65, 160.0, 78.0, 3, 0.22, empurra = 260.0)),
        p("abismo", "mergulhador", "Mordida do Abismo", "O chão vira mar e um bicho enorme sobe para morder.", 23.0, puxa(0.4, 340.0, 4, 0.12, Onde.ALVO), area(1.1, 280.0, 250.0, Onde.ALVO, tonto = 0.8)),
        p("meteoros", "astronauta", "Chuva de Meteoros", "Pedras em chamas direto do espaço.", 12.0, caca(0.65, 170.0, 48.0, 5, 0.2, empurra = 200.0, fogo = true)),
        p("buraco", "astronauta", "Buraco Negro", "Suga tudo em volta, esmaga no meio e explode.", 24.0, puxa(0.4, 430.0, 10, 0.2, Onde.ALVO), area(0.6, 230.0, 26.0, Onde.ALVO, 8, 0.22), area(2.6, 320.0, 130.0, Onde.ALVO, empurra = 700.0)),
        p("bafo", "dragao", "Bafo de Dragão", "Um sopro de fogo que toma a rua.", 10.0, raio(0.3, 560.0, 250.0, 30.0, 6, 0.13, fogo = true, cresce = true)),
        p("furia", "dragao", "Fúria do Dragão", "O dragão de fogo dá voltas em você e mergulha no alvo.", 24.0, area(0.4, 300.0, 42.0, vezes = 3, cada = 0.35, fogo = true), area(1.75, 340.0, 190.0, Onde.ALVO, empurra = 620.0, fogo = true)),
        p("espada", "monarca", "Espada do Rei", "Uma espada de ouro do tamanho de um poste cai do céu.", 10.0, area(0.6, 250.0, 155.0, Onde.ALVO, tonto = 0.8, empurra = 420.0)),
        p("xeque", "monarca", "Xeque-Mate", "Peças de xadrez gigantes esmagam um por um. No fim, a coroa manda.", 25.0, dom(Faz.ESCUDO, 0.2, 4.0), caca(0.75, 200.0, 78.0, 5, 0.4, empurra = 300.0), area(3.2, 420.0, 130.0, empurra = 620.0)),
    )
    val porId = todos.associateBy { it.id }
    private val porDono = todos.groupBy { it.dono }
    /** Os dois poderes de um personagem. Os iniciais dividem o mesmo par. */
    fun de(personagem: String): List<Power> = porDono[personagem] ?: porDono.getValue("")
}
