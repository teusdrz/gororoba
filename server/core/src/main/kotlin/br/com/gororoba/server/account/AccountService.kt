package br.com.gororoba.server.account

import br.com.gororoba.server.*
import br.com.gororoba.server.security.AccessTokens
import br.com.gororoba.server.security.PasswordHasher
import br.com.gororoba.server.security.RateLimiter
import java.security.MessageDigest
import java.security.SecureRandom
import java.time.Clock
import java.time.Duration
import java.time.LocalDate
import java.time.Period
import java.util.Base64
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap

data class Registration(
    val username: String, val email: String, val password: String, val birthDate: LocalDate? = null, val guardianEmail: String? = null,
    val acceptTerms: Boolean, val acceptPrivacy: Boolean, val termsVersion: String,
)
data class Session(val accessToken: String, val refreshToken: String, val expiresIn: Long, val account: Account)

class AccountService(
    private val accounts: AccountRepository, private val keys: RefreshKeyRepository, private val hasher: PasswordHasher,
    private val tokens: AccessTokens, private val mailer: Mailer, private val events: EventPublisher, private val clock: Clock,
    private val refreshTtl: Duration = Duration.ofDays(30),
) {
    private val random = SecureRandom()
    // Operadoras colocam muitos celulares atrás do mesmo IP (CGNAT): o limite por IP é folgado
    // e quem segura o chute de senha é o limite por conta.
    private val perIp = RateLimiter(300, 300, clock)
    private val signups = RateLimiter(30, 10, clock)
    private val perLogin = RateLimiter(8, 1, clock)
    private val mails = RateLimiter(3, 1, clock)
    private val mailsPerIp = RateLimiter(30, 10, clock)
    private class Reset(val playerId: String, val hash: String, val until: Long, var tries: Int = 0)
    private val resets = ConcurrentHashMap<String, Reset>()

    fun register(r: Registration, ip: String): Session {
        if (!signups.allow(ip)) fail(429, "Muitos cadastros seguidos. Espere um pouco.")
        val name = r.username.trim(); val email = r.email.trim().lowercase()
        // Confere tudo de uma vez: quem está se cadastrando vê todos os problemas juntos, e não um por tentativa.
        val wrong = LinkedHashMap<String, String>()
        if (!NAME.matches(name)) wrong["username"] = "O nome precisa ter de 3 a 16 letras, números ou _." else if (NameFilter.offensive(name)) wrong["username"] = "Escolha outro nome."
        if (!emailOk(email)) wrong["email"] = "Confira o e-mail."
        passwordProblem(r.password, name, email)?.let { wrong["password"] = it }
        if (!r.acceptTerms || !r.acceptPrivacy) wrong["terms"] = "Para criar a conta, aceite os Termos e a Política de Privacidade."
        if (wrong.isNotEmpty()) refuse(400, wrong + taken(name, email).filterKeys { it !in wrong })
        if (r.termsVersion != TERMS_VERSION) fail(409, "Os Termos mudaram. Atualize o jogo e tente de novo.")
        val today = LocalDate.now(clock)
        val age = if (r.birthDate != null) {
            if (r.birthDate.isAfter(today) || r.birthDate.year < 1900) fail(400, "Confira a data de nascimento.")
            Period.between(r.birthDate, today).years
        } else null
        if (age != null && age < 12) fail(403, "Contas são para maiores de 12 anos.")
        val guardian = r.guardianEmail?.trim()?.lowercase()
        if (age != null && age < 18 && (guardian == null || !emailOk(guardian) || guardian == email)) fail(400, "Precisamos do e-mail do seu responsável, diferente do seu.")
        val band = if (age != null && age < 18) AgeBand.TEEN else AgeBand.ADULT
        returning(name, email, r.password)?.let { return it }
        taken(name, email).let { if (it.isNotEmpty()) refuse(409, it) }
        val now = clock.instant(); val hash = hasher.hash(r.password.toCharArray())
        repeat(6) {
            val a = Account(UUID.randomUUID().toString(), name, email, hash, code(7), band, if (band == AgeBand.TEEN) guardian else null, now, TERMS_VERSION, now)
            when (accounts.create(a)) {
                null -> {
                    // Sem sessão não há cadastro: desfaz a conta para o nome e o e-mail não ficarem presos.
                    val session = try { open(a, UUID.randomUUID().toString()) } catch (e: Exception) { try { accounts.delete(a.id) } catch (x: Exception) { e.addSuppressed(x) }; throw e }
                    if (a.guardianEmail != null) mailer.guardianNotice(a.guardianEmail, a.username)
                    events.publish(DomainEvent("account_created", a.id, a.ageBand.name.lowercase(), now))
                    return session
                }
                // Outro pedido passou na frente entre a conferência e a gravação (pode ser o mesmo aparelho repetindo).
                "username", "email" -> { returning(name, email, r.password)?.let { return it }; taken(name, email).let { if (it.isNotEmpty()) refuse(409, it) } }
            }
        }
        fail(503, "Não deu para criar a conta agora. Tente de novo.")
    }

    /**
     * Cadastro repetido: a conta foi criada, mas a resposta se perdeu no caminho (internet caiu, servidor acordando).
     * Com o mesmo nome, e-mail e senha é a mesma pessoa, então ela entra em vez de ouvir que o próprio nome já tem dono.
     * Conta como tentativa de senha, para não virar atalho de quem quer adivinhar.
     */
    private fun returning(name: String, email: String, password: String): Session? {
        val a = accounts.byLogin(email) ?: return null
        if (!a.username.equals(name, true)) return null
        if (!perLogin.allow(email)) fail(429, "Muitas tentativas. Espere um minuto e tente de novo.")
        return if (hasher.matches(password.toCharArray(), a.passwordHash)) open(a, UUID.randomUUID().toString()) else null
    }

    private fun taken(name: String, email: String): Map<String, String> = buildMap {
        if (NAME.matches(name) && accounts.byLogin(name) != null) put("username", "Esse nome já tem dono.")
        if (emailOk(email) && accounts.byLogin(email) != null) put("email", "Esse e-mail já tem conta. Tente entrar.")
    }

    private fun refuse(status: Int, fields: Map<String, String>): Nothing = throw Problem(status, fields.values.joinToString(" "), fields)

    fun login(login: String, password: String, ip: String): Session {
        val who = login.trim().lowercase()
        if (who.length > 120 || password.length > 128) fail(400, "Confira os dados.")
        if (!perIp.allow(ip) || !perLogin.allow(who)) fail(429, "Muitas tentativas. Espere um minuto e tente de novo.")
        val a = accounts.byLogin(who)
        val ok = if (a == null) { hasher.burn(password.toCharArray()); false } else hasher.matches(password.toCharArray(), a.passwordHash)
        if (a == null || !ok) fail(401, "Nome ou senha não conferem.")
        if (hasher.outdated(a.passwordHash)) accounts.updatePassword(a.id, hasher.hash(password.toCharArray()))
        return open(a, UUID.randomUUID().toString())
    }

    /** Troca a chave a cada uso. Se uma chave velha reaparecer, alguém a copiou: derruba o aparelho inteiro. */
    fun refresh(raw: String, ip: String): Session {
        if (!perIp.allow("r$ip")) fail(429, "Muitas tentativas. Espere um pouco.")
        if (raw.length !in 20..128) fail(401, "Entre de novo.")
        val h = sha(raw); val k = keys.find(h) ?: fail(401, "Entre de novo.")
        if (k.expiresAt.isBefore(clock.instant())) fail(401, "Entre de novo.")
        if (k.used || !keys.use(h)) { keys.revokeFamily(k.family); fail(401, "Entre de novo.") }
        return open(accounts.byId(k.playerId) ?: fail(401, "Entre de novo."), k.family)
    }

    fun logout(raw: String) { keys.find(sha(raw))?.let { keys.revokeFamily(it.family) } }

    fun forgot(email: String, ip: String) {
        val e = email.trim().lowercase()
        if (!emailOk(e)) fail(400, "Confira o e-mail.")
        if (!mailsPerIp.allow(ip) || !mails.allow(e)) fail(429, "Já mandamos códigos demais. Espere alguns minutos.")
        // A resposta é a mesma com ou sem conta.
        val a = accounts.byLogin(e) ?: return
        val code = (1..6).joinToString("") { random.nextInt(10).toString() }
        resets.entries.removeIf { it.value.until < clock.millis() }
        resets[e] = Reset(a.id, sha(code + a.id), clock.millis() + 15 * 60_000)
        mailer.resetCode(a.email, a.username, code)
    }

    fun reset(email: String, code: String, password: String, ip: String) {
        if (!perIp.allow("x$ip")) fail(429, "Muitas tentativas. Espere um pouco.")
        val e = email.trim().lowercase(); val r = resets[e]
        if (r == null || r.until < clock.millis()) fail(400, "Código inválido ou vencido.")
        val right = synchronized(r) { r.tries++; r.tries <= 5 && MessageDigest.isEqual(sha(code.trim() + r.playerId).toByteArray(), r.hash.toByteArray()) }
        if (!right) { if (r.tries >= 5) resets.remove(e); fail(400, "Código inválido ou vencido.") }
        val a = accounts.byId(r.playerId) ?: fail(400, "Código inválido ou vencido.")
        passwordProblem(password, a.username, a.email)?.let { fail(400, it) }
        resets.remove(e)
        accounts.updatePassword(a.id, hasher.hash(password.toCharArray())); keys.revokeAll(a.id)
    }

    fun playerOf(accessToken: String): String? = tokens.verify(accessToken).orElse(null)
    fun account(id: String): Account = accounts.byId(id) ?: fail(401, "Entre de novo.")

    fun delete(id: String, password: String) {
        val a = account(id)
        if (!perLogin.allow("del$id")) fail(429, "Muitas tentativas. Espere um minuto.")
        if (!hasher.matches(password.toCharArray(), a.passwordHash)) fail(403, "Senha incorreta.")
        keys.revokeAll(id); accounts.delete(id)
        events.publish(DomainEvent("account_deleted", id, "", clock.instant()))
    }

    private fun open(a: Account, family: String): Session {
        val raw = ByteArray(32).also(random::nextBytes).let { Base64.getUrlEncoder().withoutPadding().encodeToString(it) }
        keys.save(RefreshKey(sha(raw), a.id, family, clock.instant().plus(refreshTtl), false))
        return Session(tokens.issue(a.id), raw, tokens.ttlSeconds(), a)
    }

    /** O que falta na senha, tudo em uma frase, ou null se ela serve. */
    private fun passwordProblem(p: String, name: String, email: String): String? {
        val missing = listOfNotNull("$MIN_PASSWORD caracteres".takeIf { p.length < MIN_PASSWORD }, "uma letra maiúscula".takeIf { p.none { c -> c.isUpperCase() } }, "um número".takeIf { p.none { c -> c.isDigit() } })
        if (missing.isNotEmpty()) return "A senha precisa ter pelo menos " + (if (missing.size > 1) missing.dropLast(1).joinToString(", ") + " e " + missing.last() else missing[0]) + "."
        if (p.length > 128) return "A senha pode ter no máximo 128 caracteres."
        val low = p.lowercase(); val local = email.substringBefore('@')
        // Pedaço de 1 ou 2 letras aparece em qualquer senha: só vale comparar nome e e-mail a partir de 3.
        if ((name.length >= 3 && low.contains(name.lowercase())) || (local.length >= 3 && low.contains(local))) return "A senha não pode ter seu nome de jogador nem seu e-mail."
        if (low in COMMON || p.toSet().size < 4) return "Essa senha é fácil de adivinhar. Escolha outra."
        return null
    }

    fun code(n: Int) = (1..n).map { ALPHABET[random.nextInt(ALPHABET.length)] }.joinToString("")

    companion object {
        const val TERMS_VERSION = "2026-12-24"
        const val MIN_PASSWORD = 6
        private const val ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
        private val NAME = Regex("^[A-Za-z0-9_]{3,16}$")
        private val EMAIL = Regex("^[^\\s@]{1,64}@[^\\s@]{1,190}\\.[^\\s@]{2,24}$")
        private val COMMON = setOf("abc123", "abcd1234", "senha1", "senha123", "qwerty1", "qwerty123", "brasil1", "flamengo1", "1234567890", "0123456789", "senha12345", "password12", "password123", "qwertyuiop", "qwerty12345", "123456789a", "abcdefghij", "gororoba123", "brasil2026", "flamengo10", "corinthians")
        fun emailOk(e: String) = e.length <= 120 && EMAIL.matches(e)
        fun sha(s: String): String = MessageDigest.getInstance("SHA-256").digest(s.toByteArray()).joinToString("") { "%02x".format(it) }
    }
}

/** Filtro simples de nomes, que desfaz trocas do tipo 4=a e letras repetidas. Amplie a lista pela variável de ambiente. */
object NameFilter {
    private val swap = mapOf('0' to 'o', '1' to 'i', '3' to 'e', '4' to 'a', '5' to 's', '7' to 't', '8' to 'b', '_' to null)
    private val words = (listOf("caralho", "buceta", "putaria", "viado", "nazi", "hitler", "estupr", "pedofil", "foder", "fodase", "admin", "moderador", "gororoba") +
        (System.getenv("GOROROBA_NOMES_PROIBIDOS") ?: "").split(',').map { it.trim().lowercase() }.filter { it.length > 2 })
    private val whole = setOf("puta", "puto", "cu", "pinto", "penis", "xota")
    fun offensive(name: String): Boolean {
        val s = StringBuilder(); for (c in name.lowercase()) { val k = if (c in swap) swap[c] else c; if (k != null && (s.isEmpty() || s.last() != k)) s.append(k) }
        if (name.lowercase().split('_').any { it in whole } || s.toString() in whole) return true
        return words.any { w -> s.contains(w) || name.lowercase().contains(w) }
    }
}
