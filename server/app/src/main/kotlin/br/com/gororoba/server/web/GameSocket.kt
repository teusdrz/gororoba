package br.com.gororoba.server.web

import br.com.gororoba.server.play.Pipe
import br.com.gororoba.server.play.RoomHub
import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.web.socket.BinaryMessage
import org.springframework.web.socket.CloseStatus
import org.springframework.web.socket.TextMessage
import org.springframework.web.socket.WebSocketSession
import org.springframework.web.socket.config.annotation.EnableWebSocket
import org.springframework.web.socket.config.annotation.WebSocketConfigurer
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry
import org.springframework.web.socket.handler.ConcurrentWebSocketSessionDecorator
import org.springframework.web.socket.handler.TextWebSocketHandler
import org.springframework.web.socket.server.standard.ServletServerContainerFactoryBean
import org.springframework.web.util.UriComponentsBuilder
import java.util.concurrent.ConcurrentHashMap

/** Conexão do jogo. Quem autentica é o bilhete de uso único, então o token nunca aparece na URL. */
class GameSocket(private val hub: RoomHub) : TextWebSocketHandler() {
    private val open = ConcurrentHashMap<String, RoomHub.Connection>()

    override fun afterConnectionEstablished(session: WebSocketSession) {
        // Se o celular não acompanha, descarta fotos velhas do mundo em vez de acumular.
        val out = ConcurrentWebSocketSessionDecorator(session, 5_000, 256 * 1024, ConcurrentWebSocketSessionDecorator.OverflowStrategy.DROP)
        val pipe = object : Pipe {
            override fun send(text: String) { try { if (out.isOpen) out.sendMessage(TextMessage(text)) } catch (_: Exception) { close(4000, "lento") } }
            // Voz atrasada não serve: se este jogador não está dando conta de receber, pula o pedaço.
            override fun voice(data: ByteArray) { try { if (out.isOpen && out.bufferSize < 24 * 1024 && out.timeSinceSendStarted < 200) out.sendMessage(BinaryMessage(data)) } catch (_: Exception) { close(4000, "lento") } }
            override fun close(code: Int, reason: String) { try { out.close(CloseStatus(code, reason)) } catch (_: Exception) { /* já caiu */ } }
        }
        val ticket = session.uri?.let { UriComponentsBuilder.fromUri(it).build().queryParams.getFirst("ticket") } ?: ""
        val c = hub.connect(ticket, pipe)
        if (c == null) pipe.close(4003, "bilhete") else open[session.id] = c
    }
    override fun handleTextMessage(session: WebSocketSession, message: TextMessage) { open[session.id]?.receive(message.payload) }
    override fun handleBinaryMessage(session: WebSocketSession, message: BinaryMessage) { val b = message.payload; open[session.id]?.voice(ByteArray(b.remaining()).also(b::get)) }
    override fun afterConnectionClosed(session: WebSocketSession, status: CloseStatus) { open.remove(session.id)?.lost() }
}

@Configuration
@EnableWebSocket
class SocketConfig(private val hub: RoomHub, @Value("\${gororoba.allowed-origins}") private val origins: Array<String>) : WebSocketConfigurer {
    override fun registerWebSocketHandlers(registry: WebSocketHandlerRegistry) { registry.addHandler(GameSocket(hub), "/ws/game").setAllowedOrigins(*origins) }
    @Bean fun socketLimits() = ServletServerContainerFactoryBean().apply { setMaxTextMessageBufferSize(4096); setMaxBinaryMessageBufferSize(1024); setMaxSessionIdleTimeout(90_000L) }
}
