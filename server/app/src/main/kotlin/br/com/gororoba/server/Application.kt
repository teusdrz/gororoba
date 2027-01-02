package br.com.gororoba.server

import br.com.gororoba.server.account.AccountService
import br.com.gororoba.server.events.*
import br.com.gororoba.server.play.RoomHub
import br.com.gororoba.server.postgres.*
import br.com.gororoba.server.security.*
import br.com.gororoba.server.social.FriendService
import br.com.gororoba.server.social.BondeService
import br.com.gororoba.server.social.InviteService
import br.com.gororoba.server.social.SocialService
import io.micrometer.core.instrument.MeterRegistry
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.ObjectProvider
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.core.env.Environment
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.mail.javamail.JavaMailSender
import org.springframework.transaction.PlatformTransactionManager
import org.springframework.transaction.support.TransactionTemplate
import java.security.SecureRandom
import java.time.Clock
import java.time.Duration
import java.util.Base64

@SpringBootApplication class Application
fun main(args: Array<String>) { runApplication<Application>(*args) }

/** Liga o núcleo (puro Kotlin/Java) aos adaptadores de verdade. */
@Configuration
class Wiring(private val env: Environment) {
    private val log = LoggerFactory.getLogger(javaClass)
    private val production get() = env.matchesProfiles("prod")

    @Bean fun clock(): Clock = Clock.systemUTC()
    @Bean fun accountRepository(jdbc: JdbcTemplate): AccountRepository = PostgresAccounts(jdbc)
    @Bean fun keyRepository(jdbc: JdbcTemplate): RefreshKeyRepository = PostgresKeys(jdbc)
    @Bean fun progressRepository(jdbc: JdbcTemplate, manager: PlatformTransactionManager): ProgressRepository =
        PostgresProgress(jdbc, TransactionTemplate(manager))
    @Bean fun friendRepository(jdbc: JdbcTemplate): FriendRepository = PostgresFriends(jdbc)
    @Bean fun reportRepository(jdbc: JdbcTemplate): ReportRepository = PostgresReports(jdbc)

    @Bean fun tokens(@Value("\${gororoba.jwt-secret}") secret: String, clock: Clock): AccessTokens {
        val key = if (secret.isNotBlank()) Base64.getDecoder().decode(secret.trim()) else { check(!production) { "Em produção, defina JWT_SECRET (gere com: openssl rand -base64 48)." }; ByteArray(48).also { SecureRandom().nextBytes(it) } }
        return AccessTokens(key, Duration.ofMinutes(15), clock)
    }
    @Bean fun events(): EventPublisher = EventPublisher { log.debug("evento {}", it.type) }
    @Bean fun mailer(@Value("\${spring.mail.host:}") host: String, @Value("\${gororoba.mail-from}") from: String, @Value("\${gororoba.reports-to}") owner: String, @Value("\${spring.mail.username:}") user: String, sender: ObjectProvider<JavaMailSender>): Mailer =
        if (host.isNotBlank()) SmtpMailer(sender.getObject(), from, listOf(owner, user).firstOrNull { '@' in it }) else { check(!production) { "Em produção, configure SMTP_HOST para enviar os códigos de senha." }; LogMailer() }
    @Bean fun accountService(a: AccountRepository, k: RefreshKeyRepository, t: AccessTokens, m: Mailer, e: EventPublisher, c: Clock, @Value("\${gororoba.hash-cost}") cost: Int) = AccountService(a, k, PasswordHasher(cost), t, m, e, c)
    @Bean(destroyMethod = "close") fun roomHub(p: ProgressRepository, f: FriendRepository, a: AccountRepository, e: EventPublisher, c: Clock, meters: MeterRegistry): RoomHub {
        val hub = RoomHub(p, f, a, e, c, onError = { log.error("erro em um mundo", it) })
        meters.gauge("gororoba.mundos", hub) { it.roomCount().toDouble() }; meters.gauge("gororoba.jogadores", hub) { it.playerCount().toDouble() }
        return hub
    }
    @Bean(destroyMethod = "close") fun socialService(a: AccountRepository, f: FriendRepository, p: ProgressRepository, h: RoomHub, r: ReportRepository, m: Mailer, c: Clock) = SocialService(a, f, p, h, r, m, c) { log.error("erro na parte social", it) }
    @Bean fun friendService(a: AccountRepository, f: FriendRepository, p: ProgressRepository, h: RoomHub, c: Clock, s: SocialService) = FriendService(a, f, p, h, c, s)
    @Bean(destroyMethod = "close") fun bondeService(a: AccountRepository, p: ProgressRepository, h: RoomHub, s: SocialService, c: Clock) = BondeService(a, p, h, s, c) { log.error("erro nos bondes", it) }
    @Bean(destroyMethod = "close") fun inviteService(a: AccountRepository, f: FriendRepository, p: ProgressRepository, h: RoomHub, s: SocialService, b: BondeService, c: Clock) = InviteService(a, f, p, h, s, b, c) { log.error("erro nos convites", it) }
}
