package br.com.gororoba.server.play

import java.security.MessageDigest

/**
 * Moedas dadas de presente por quem administra o jogo. Entram uma vez só, quando a conta abre o jogo fora de um mundo.
 * Este código é público: a conta aparece apenas pelo resumo SHA-256 do nome em minúsculas.
 */
class Gift(val id: String, private val account: String, val coins: Long) {
    val mark get() = "gift:$id"
    fun isFor(username: String) = account == key(username)
    companion object {
        fun key(username: String) = MessageDigest.getInstance("SHA-256").digest(username.lowercase().toByteArray()).joinToString("") { "%02x".format(it) }
        val all = listOf(Gift("2026-12-30", "7bfef9fd2c7b3f7b5bea3c6f82cd82882bd23e254496b19ad4fc092170a0e207", 45_000))
    }
}
