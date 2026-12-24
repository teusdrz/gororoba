package br.com.gororoba.server

import br.com.gororoba.server.account.AccountService
import br.com.gororoba.server.datomic.*
import br.com.gororoba.server.events.*
import br.com.gororoba.server.play.RoomHub
import br.com.gororoba.server.security.*
import br.com.gororoba.server.social.FriendService
import io.micrometer.core.instrument.MeterRegistry
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.ObjectProvider
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.boot.runApplication
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.core.env.Environment
import org.apache.kafka.clients.admin.NewTopic
import org.springframework.kafka.config.TopicBuilder
import org.springframework.kafka.core.KafkaTemplate
import org.springframework.mail.javamail.JavaMailSender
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
    @Bean fun datomic(@Value("\${gororoba.datomic-uri}") uri: String): Datomic {
        if (uri.startsWith("datomic:mem:")) { check(!production) { "Em produção, defina DATOMIC_URI: o banco em memória perde tudo ao reiniciar." }; log.warn("Datomic em memória: os dados somem quando o servidor fecha") }
        return Datomic(uri)
    }
    @Bean fun accountRepository(d: Datomic): AccountRepository = DatomicAccounts(d)
    @Bean fun keyRepository(d: Datomic): RefreshKeyRepository = DatomicKeys(d)
    @Bean fun progressRepository(d: Datomic): ProgressRepository = DatomicProgress(d)
    @Bean fun friendRepository(d: Datomic): FriendRepository = DatomicFriends(d)

    @Bean fun tokens(@Value("\${gororoba.jwt-secret}") secret: String, clock: Clock): AccessTokens {
        val key = if (secret.isNotBlank()) Base64.getDecoder().decode(secret.trim()) else { check(!production) { "Em produção, defina JWT_SECRET (gere com: openssl rand -base64 48)." }; ByteArray(48).also { SecureRandom().nextBytes(it) } }
        return AccessTokens(key, Duration.ofMinutes(15), clock)
    }
    @Bean fun events(@Value("\${gororoba.kafka}") on: Boolean, kafka: ObjectProvider<KafkaTemplate<String, String>>): EventPublisher = if (on) KafkaEvents(kafka.getObject()) else EventPublisher { log.debug("evento {}", it.type) }
    @Bean @ConditionalOnProperty("gororoba.kafka", havingValue = "true") fun topic(): NewTopic = TopicBuilder.name(TOPIC).partitions(6).build()
    @Bean fun mailer(@Value("\${spring.mail.host:}") host: String, @Value("\${gororoba.mail-from}") from: String, sender: ObjectProvider<JavaMailSender>): Mailer =
        if (host.isNotBlank()) SmtpMailer(sender.getObject(), from) else { check(!production) { "Em produção, configure SMTP_HOST para enviar os códigos de senha." }; LogMailer() }
    @Bean fun accountService(a: AccountRepository, k: RefreshKeyRepository, t: AccessTokens, m: Mailer, e: EventPublisher, c: Clock, @Value("\${gororoba.hash-cost}") cost: Int) = AccountService(a, k, PasswordHasher(cost), t, m, e, c)
    @Bean(destroyMethod = "close") fun roomHub(p: ProgressRepository, f: FriendRepository, a: AccountRepository, e: EventPublisher, c: Clock, meters: MeterRegistry): RoomHub {
        val hub = RoomHub(p, f, a, e, c, onError = { log.error("erro em um mundo", it) })
        meters.gauge("gororoba.mundos", hub) { it.roomCount().toDouble() }; meters.gauge("gororoba.jogadores", hub) { it.playerCount().toDouble() }
        return hub
    }
    @Bean fun friendService(a: AccountRepository, f: FriendRepository, p: ProgressRepository, h: RoomHub, c: Clock) = FriendService(a, f, p, h, c)
}
