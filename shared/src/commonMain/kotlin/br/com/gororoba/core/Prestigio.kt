package br.com.gororoba.core

/** Um emblema de prestígio. `id` é o nome do desenho no app. */
class Emblema(val id: String, val name: String, val desc: String)

/** Rastro que a pessoa deixa ao andar. `desde` é o prestígio mínimo para levar. */
class Rastro(val id: String, val name: String, val desc: String, val desde: Int)

/**
 * Prestígio: quem chega ao nível 50 volta a contar do 1, com um emblema novo. São dez prestígios e depois o Mestre,
 * que segue do 50 até o 1000.
 *
 * O número guardado no banco continua sendo o nível TOTAL, que nunca diminui: vida, força e armas liberadas saem dele.
 * O prestígio é só um jeito de contar esse total, então quem já jogava ganha os seus na hora e ninguém perde nada.
 */
object Prestigio {
    /** Do nível 1 ao 50 são 49 subidas; ao chegar no 50, vira. */
    const val VOLTA = 49
    const val MAXIMO = 10
    const val MESTRE = 11
    /** Nível total de quem está no Mestre 1000. Dali não passa. */
    const val TETO = MESTRE * VOLTA + 951

    fun de(total: Int) = ((total - 1) / VOLTA).coerceIn(0, MESTRE)
    /** O nível que aparece na tela: 1 a 49 em cada volta, 50 a 1000 no Mestre. */
    fun nivel(total: Int) = if (de(total) == MESTRE) total - MESTRE * VOLTA + 49 else total - de(total) * VOLTA

    val emblemas = listOf(
        Emblema("pimenta", "Pimenta Invocada", "Pequena, ardida e já respeitada na vila."),
        Emblema("coxinha", "Coxinha de Ferro", "Casca grossa. Aguentou a primeira fritura."),
        Emblema("caveira", "Caveira do Chef", "Quem comeu e não gostou não está aqui para contar."),
        Emblema("boi", "Boi da Brasa", "Sai fumaça do nariz e ninguém segura."),
        Emblema("onca", "Onça da Feira", "Chega sem barulho e leva tudo."),
        Emblema("boitata", "Boitatá de Dendê", "A cobra de fogo que guarda o fogão."),
        Emblema("carcara", "Carcará de Prata", "Pega, mata e come. De garfo e faca."),
        Emblema("polvo", "Polvo da Moqueca", "Oito braços, oito colheres."),
        Emblema("dragao", "Dragão do Forno", "O forno nunca mais apagou."),
        Emblema("leao", "Rei da Panela", "Juba de talher e coroa de ouro."),
        Emblema("mestre", "Mestre Gororoba", "Daqui para cima só existe a lenda."),
    )
    fun emblema(p: Int) = emblemas.getOrNull(p - 1)

    /** Fichas ganhas até agora: uma por prestígio, três ao virar Mestre e mais uma a cada cem níveis de Mestre. */
    fun fichasGanhas(total: Int): Int { val p = de(total); return minOf(p, MAXIMO) + if (p == MESTRE) 3 + nivel(total) / 100 else 0 }
    fun fichas(p: Profile) = (fichasGanhas(p.level) - p["prest:gasta"]).coerceAtLeast(0).toInt()

    val rastros = listOf(
        Rastro("estrelas", "Rastro de Estrelas", "Cada passo solta uma estrela.", 1),
        Rastro("fogo", "Rastro de Pimenta", "O chão pega fogo atrás de você.", 2),
        Rastro("flores", "Rastro de Flores", "Nasce flor onde você pisa.", 3),
        Rastro("confete", "Rastro de Festa", "Confete e serpentina o tempo todo.", 5),
        Rastro("raio", "Rastro de Trovão", "Faíscas correm pelo chão.", 7),
        Rastro("ouro", "Rastro do Mestre", "Moedas de luz e poeira de ouro.", MESTRE),
    )
    val rastroPorId = rastros.associateBy { it.id }
}
