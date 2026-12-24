package br.com.gororoba.server.events

import br.com.gororoba.core.json
import br.com.gororoba.server.DomainEvent
import br.com.gororoba.server.EventPublisher
import br.com.gororoba.server.Mailer
import io.micrometer.core.instrument.MeterRegistry
import org.slf4j.LoggerFactory
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty
import org.springframework.kafka.annotation.KafkaListener
import org.springframework.kafka.core.KafkaTemplate
import org.springframework.mail.SimpleMailMessage
import org.springframework.mail.javamail.JavaMailSender
import org.springframework.stereotype.Component

const val TOPIC = "gororoba.jogador.v1"

/** Publica o que acontece no jogo (nível, missão, conta) para outros serviços ouvirem. Nunca trava a partida. */
class KafkaEvents(private val kafka: KafkaTemplate<String, String>) : EventPublisher {
    private val log = LoggerFactory.getLogger(javaClass)
    override fun publish(e: DomainEvent) {
        val body = json { s("type", e.type); s("playerId", e.playerId); s("detail", e.detail); s("at", e.at.toString()) }
        // A chave é o jogador: os eventos de uma pessoa chegam sempre em ordem.
        Thread.ofVirtual().start { try { kafka.send(TOPIC, e.playerId, body).whenComplete { _, err -> if (err != null) log.warn("evento {} não publicado", e.type, err) } } catch (x: Exception) { log.warn("Kafka fora do ar, evento {} perdido", e.type, x) } }
    }
}

/** Consumidor de exemplo: transforma os eventos em números para o Prometheus. */
@Component
@ConditionalOnProperty("gororoba.kafka", havingValue = "true")
class EventMetrics(private val meters: MeterRegistry) {
    @KafkaListener(topics = [TOPIC])
    fun on(message: String) { val type = Regex("\"type\":\"([a-z_]{1,40})\"").find(message)?.groupValues?.get(1) ?: return; meters.counter("gororoba.eventos", "tipo", type).increment() }
}

class SmtpMailer(private val sender: JavaMailSender, private val from: String) : Mailer {
    private val log = LoggerFactory.getLogger(javaClass)
    private fun send(to: String, title: String, text: String) { Thread.ofVirtual().start { try { sender.send(SimpleMailMessage().apply { setFrom(from); setTo(to); subject = title; setText(text) }) } catch (e: Exception) { log.error("e-mail não enviado", e) } } }
    override fun resetCode(email: String, username: String, code: String) = send(email, "Seu código do Gororoba", "Oi, $username!\n\nSeu código para trocar a senha é $code. Ele vale por 15 minutos.\n\nSe não foi você que pediu, pode ignorar este e-mail.")
    override fun guardianNotice(email: String, username: String) = send(email, "Uma conta do Gororoba informou você como responsável", "Olá!\n\nA conta de jogador \"$username\", de uma pessoa entre 12 e 17 anos, foi criada no Gororoba com este e-mail como o do responsável.\n\nO jogo não tem compras, anúncios nem conversa livre. Se você não autorizou, responda a este e-mail e apagamos a conta.")
}
/** Sem SMTP configurado (desenvolvimento), o código aparece no registro do servidor. */
class LogMailer : Mailer {
    private val log = LoggerFactory.getLogger(javaClass)
    override fun resetCode(email: String, username: String, code: String) = log.warn("[SÓ EM DESENVOLVIMENTO] código de {}: {}", username, code)
    override fun guardianNotice(email: String, username: String) = log.info("aviso ao responsável de {}", username)
}
