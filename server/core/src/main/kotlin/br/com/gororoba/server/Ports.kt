package br.com.gororoba.server

import java.time.Instant

/**
 * Portas da arquitetura hexagonal: o núcleo só conhece estas interfaces.
 * Persistência, mensageria e e-mail são adaptadores plugados por fora (módulo server/app).
 */
class Problem(val status: Int, override val message: String) : RuntimeException(message)
fun fail(status: Int, message: String): Nothing = throw Problem(status, message)

enum class AgeBand { TEEN, ADULT }

data class Account(
    val id: String, val username: String, val email: String, val passwordHash: String, val friendCode: String,
    val ageBand: AgeBand, val guardianEmail: String?, val createdAt: Instant,
    val termsVersion: String, val termsAt: Instant,
)

interface AccountRepository {
    /** Grava só se nome, e-mail e código estiverem livres. Devolve qual campo já existe, ou null. */
    fun create(a: Account): String?
    fun byId(id: String): Account?
    fun byLogin(usernameOrEmail: String): Account?
    fun byFriendCode(code: String): Account?
    fun updatePassword(id: String, hash: String)
    /** Apaga a conta e tudo ligado a ela (LGPD, art. 18). */
    fun delete(id: String)
}

/** Chave de renovação: no banco fica só o resumo SHA-256 dela. `family` liga as trocas de um mesmo aparelho. */
data class RefreshKey(val hash: String, val playerId: String, val family: String, val expiresAt: Instant, val used: Boolean)
interface RefreshKeyRepository {
    fun save(k: RefreshKey)
    fun find(hash: String): RefreshKey?
    /** Marca como usada de forma atômica. Devolve false se alguém usou antes. */
    fun use(hash: String): Boolean
    fun revokeFamily(family: String)
    fun revokeAll(playerId: String)
}

data class ProgressData(val nums: Map<String, Long>, val texts: Map<String, String>)
data class ProgressChange(val playerId: String, val nums: Map<String, Long>, val texts: Map<String, String>, val ledger: Map<String, Long>, val at: Instant)
data class LedgerEntry(val reason: String, val amount: Long, val at: Instant)
data class Rank(val playerId: String, val username: String, val level: Long, val look: String, val kills: Long)
interface ProgressRepository {
    fun load(playerId: String): ProgressData
    fun save(change: ProgressChange)
    fun ledger(playerId: String, limit: Int): List<LedgerEntry>
    fun top(limit: Int): List<Rank>
}

enum class Tie { SENT, FRIEND, BLOCKED }
/** Amizade é uma linha por direção: (de, para, estado). */
interface FriendRepository {
    fun get(from: String, to: String): Tie?
    fun put(from: String, to: String, tie: Tie)
    fun remove(from: String, to: String)
    fun from(id: String): Map<String, Tie>
    fun to(id: String): Map<String, Tie>
}

enum class PurchaseStatus { PENDING, APPROVED, REJECTED, CREDITED }
data class Purchase(
    val id: String, val playerId: String, val shopItemId: String, val centavos: Int,
    val status: PurchaseStatus, val mpPaymentId: Long?, val mpStatus: String?,
    val pixQr: String?, val pixCode: String?, val createdAt: Instant, val paidAt: Instant?, val credited: Boolean,
)
interface PurchaseRepository {
    fun save(p: Purchase)
    fun byId(id: String): Purchase?
    fun byMpPayment(mpId: Long): Purchase?
    fun updateStatus(id: String, status: PurchaseStatus, mpStatus: String?, paidAt: Instant?)
    fun markCredited(id: String)
    fun pendingByPlayer(playerId: String): List<Purchase>
}

data class DomainEvent(val type: String, val playerId: String, val detail: String, val at: Instant)
fun interface EventPublisher { fun publish(e: DomainEvent) }
interface Mailer { fun resetCode(email: String, username: String, code: String); fun guardianNotice(email: String, username: String) }
