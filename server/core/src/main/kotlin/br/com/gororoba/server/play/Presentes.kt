package br.com.gororoba.server.play

import br.com.gororoba.core.Catalog
import java.security.MessageDigest

/**
 * Moedas, nível e itens dados de presente por quem administra o jogo. Entram uma vez só, quando a conta abre o jogo fora de um mundo.
 * `more` soma ao que a conta já tem. `level` e `atLeast` são mínimos: quem já passou deles continua onde está.
 * `atMost` é o contrário, um teto usado uma única vez, a pedido da própria pessoa: baixa o que passou dele e deixa o resto como está.
 * Este código é público: a conta aparece apenas pelo resumo SHA-256 do nome em minúsculas.
 */
class Gift(val id: String, private val account: String, val coins: Long, val level: Long = 0, private val more: Map<String, Long> = emptyMap(), private val atLeast: Map<String, Long> = emptyMap(), private val atMost: Map<String, Long> = emptyMap()) {
    val mark get() = "gift:$id"
    /** Escreve em `to` os valores novos da conta; `now` diz quanto ela tem neste momento. */
    fun give(to: MutableMap<String, Long>, now: (String) -> Long) {
        to[mark] = 1
        (more + ("coins" to coins)).forEach { (k, q) -> to[k] = now(k) + q }
        (atLeast + ("level" to level)).forEach { (k, q) -> to[k] = maxOf(now(k), q) }
        atMost.forEach { (k, q) -> to[k] = minOf(now(k), q) }
    }
    fun isFor(username: String) = account == key(username)
    companion object {
        fun key(username: String) = MessageDigest.getInstance("SHA-256").digest(username.lowercase().toByteArray()).joinToString("") { "%02x".format(it) }
        val all = listOf(
            Gift("2026-12-30", "7bfef9fd2c7b3f7b5bea3c6f82cd82882bd23e254496b19ad4fc092170a0e207", 45_000),
            Gift("2026-12-30-b", "5fa7da4cec67934e6ab745a7ce2c445bc7e2b7f20bcefadbf95f2fbbf87ffefb", 1_000_000, 150),
            // No nível 150, 3.469 pontos da melhoria "vida" dão 50 mil de vida.
            Gift(
                "2026-12-30-c", "5fa7da4cec67934e6ab745a7ce2c445bc7e2b7f20bcefadbf95f2fbbf87ffefb", 10_000_000, 150,
                more = Catalog.partIds.associate { "part:$it" to 500L }, atLeast = mapOf("wpn:furia_estrelas" to 100L, "upg:vida" to 3469L),
            ),
            // 35.612 pontos dão 500 mil de vida no nível 150.
            Gift("2026-12-30-d", "5fa7da4cec67934e6ab745a7ce2c445bc7e2b7f20bcefadbf95f2fbbf87ffefb", 0, 150, atLeast = mapOf("upg:vida" to 35_612L)),
            // A própria pessoa pediu para voltar: 50 mil de vida e a arma três níveis abaixo do 100.
            Gift("2026-12-31", "5fa7da4cec67934e6ab745a7ce2c445bc7e2b7f20bcefadbf95f2fbbf87ffefb", 0, atMost = mapOf("upg:vida" to 3469L, "wpn:furia_estrelas" to 97L)),
        )
    }
}
