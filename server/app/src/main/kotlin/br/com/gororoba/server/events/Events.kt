package br.com.gororoba.server.events

import br.com.gororoba.server.Mailer
import org.slf4j.LoggerFactory
import org.springframework.mail.SimpleMailMessage
import org.springframework.mail.javamail.JavaMailSender

/** [owner] é quem recebe as denúncias. */
class SmtpMailer(private val sender: JavaMailSender, private val from: String, private val owner: String?) : Mailer {
    private val log = LoggerFactory.getLogger(javaClass)
    private fun now(to: String, title: String, text: String): Boolean = try { sender.send(SimpleMailMessage().apply { setFrom(from); setTo(to); subject = title; setText(text) }); true } catch (e: Exception) { log.error("e-mail não enviado", e); false }
    private fun send(to: String, title: String, text: String) { Thread.ofVirtual().start { now(to, title, text) } }
    override fun resetCode(email: String, username: String, code: String) = send(email, "Seu código do Gororoba", "Oi, $username!\n\nSeu código para trocar a senha é $code. Ele vale por 15 minutos.\n\nSe não foi você que pediu, pode ignorar este e-mail.")
    override fun guardianNotice(email: String, username: String) = send(email, "Uma conta do Gororoba informou você como responsável", "Olá!\n\nA conta de jogador \"$username\", de uma pessoa entre 12 e 17 anos, foi criada no Gororoba com este e-mail como o do responsável.\n\nO jogo não tem compras, anúncios nem conversa livre. Se você não autorizou, responda a este e-mail e apagamos a conta.")
    override fun guardianCode(email: String, username: String, code: String) = send(email, "Código para liberar a voz no Gororoba", "Olá!\n\nA conta \"$username\", de uma pessoa entre 12 e 17 anos, pediu para conversar por voz com qualquer jogador do mesmo mundo. Hoje ela só conversa com amigos.\n\nSe você autoriza, passe este código para ela: $code. Ele vale por 24 horas.\n\nSe não autoriza, é só ignorar: nada muda.")
    override fun reports(title: String, text: String): Boolean { if (owner == null) { log.warn("há denúncias esperando, mas falta configurar REPORTS_TO"); return false }; return now(owner, title, text) }
}
/** Sem SMTP configurado (desenvolvimento), o código aparece no registro do servidor. */
class LogMailer : Mailer {
    private val log = LoggerFactory.getLogger(javaClass)
    override fun resetCode(email: String, username: String, code: String) = log.warn("[SÓ EM DESENVOLVIMENTO] código de {}: {}", username, code)
    override fun guardianNotice(email: String, username: String) = log.info("aviso ao responsável de {}", username)
    override fun guardianCode(email: String, username: String, code: String) = log.warn("[SÓ EM DESENVOLVIMENTO] código do responsável de {}: {}", username, code)
    override fun reports(title: String, text: String): Boolean { log.warn("{}\n{}", title, text); return true }
}
