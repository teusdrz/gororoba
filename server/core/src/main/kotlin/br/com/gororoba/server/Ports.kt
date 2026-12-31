package br.com.gororoba.server

import java.time.Instant

/**
 * Portas da arquitetura hexagonal: o núcleo só conhece estas interfaces.
 * Persistência, mensageria e e-mail são adaptadores plugados por fora (módulo server/app).
 */
/** [fields] diz qual campo do formulário tem qual problema, para a tela mostrar todos de uma vez. */
class Problem(val status: Int, override val message: String, val fields: Map<String, String> = emptyMap()) : RuntimeException(message)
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

data class DomainEvent(val type: String, val playerId: String, val detail: String, val at: Instant)
fun interface EventPublisher { fun publish(e: DomainEvent) }
interface Mailer {
    fun resetCode(email: String, username: String, code: String)
    fun guardianNotice(email: String, username: String)
    /** Código que o responsável passa para o adolescente abrir a voz para todos. */
    fun guardianCode(email: String, username: String, code: String) {}
    /** Resumo de denúncias para o dono do jogo. Devolve se o e-mail foi aceito. */
    fun reports(title: String, text: String): Boolean = false
}

data class Report(val id: Long, val fromName: String, val toName: String, val reason: String, val room: String, val at: Instant)
interface ReportRepository {
    fun add(from: String, to: String, reason: String, room: String, at: Instant)
    fun exists(from: String, to: String, reason: String, since: Instant): Boolean
    fun unsent(limit: Int): List<Report>
    fun markSent(ids: List<Long>, at: Instant)
    fun lastSent(): Instant?
    fun purge(before: Instant)
    /** Denúncias feitas por esta pessoa, para a cópia dos dados dela. */
    fun by(id: String): List<Report>
}
