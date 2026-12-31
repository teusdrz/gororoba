package br.com.gororoba.server.social

import br.com.gororoba.core.Catalog
import br.com.gororoba.server.*
import br.com.gororoba.server.play.RoomHub
import br.com.gororoba.server.security.RateLimiter
import java.time.Clock

/** [online] e [room] são para quem está com a versão antiga do jogo; a nova usa [place]. */
data class FriendView(val id: String, val username: String, val level: Long, val look: String, val status: String, val online: Boolean, val room: String?, val place: String, val players: Int, val visit: Boolean, val seen: Long, val call: Boolean)

class FriendService(private val accounts: AccountRepository, private val friends: FriendRepository, private val progress: ProgressRepository, private val hub: RoomHub, clock: Clock, private val social: SocialService) {
    private val limiter = RateLimiter(15, 10, clock)

    fun list(id: String): List<FriendView> {
        val out = friends.from(id).filterValues { it != Tie.BLOCKED }; val received = friends.to(id).filterValues { it == Tie.SENT }.keys - friends.from(id).keys
        return out.map { (o, t) -> view(id, o, if (t == Tie.FRIEND) "friend" else "sent") }.filterNotNull() + received.mapNotNull { view(id, it, "received") }
    }
    private fun view(me: String, id: String, status: String): FriendView? {
        val a = accounts.byId(id) ?: return null; val d = progress.load(id); val g = if (status == "friend") social.glimpse(me, id, d.nums) else SocialService.Glimpse("", 0, false, 0)
        return FriendView(id, a.username, d.nums["level"] ?: 1, lookOf(d.texts), status, g.place == "mundo" || g.place == "aqui", if (g.visit) hub.roomOf(id)?.code else null, g.place, g.players, g.visit, g.seen, status == "friend" && g.place != "aqui" && g.place != "fora" && social.takesCalls(id, me))
    }

    fun add(id: String, who: String): String {
        if (!limiter.allow(id)) fail(429, "Calma! Espere um pouco para mandar mais convites.")
        val w = who.trim()
        // E-mail não serve para achar ninguém: evita descobrir quem tem conta.
        if (w.length !in 3..24 || w.contains('@')) fail(400, "Use o código ou o nome de jogador.")
        val o = accounts.byFriendCode(w.uppercase()) ?: accounts.byLogin(w.lowercase()) ?: fail(404, "Não achei ninguém com esse código ou nome.")
        if (friends.get(o.id, id) == Tie.BLOCKED) fail(404, "Não achei ninguém com esse código ou nome.")
        return ask(id, o)
    }
    /** Pedido feito pelo cartão do jogador. */
    fun addPlayer(id: String, other: String): String {
        if (!limiter.allow(id)) fail(429, "Calma! Espere um pouco para mandar mais convites.")
        val o = accounts.byId(other) ?: fail(404, "Essa pessoa não existe mais.")
        // A mesma resposta de quem está com a lista cheia: não entrega que houve bloqueio.
        if (friends.get(o.id, id) == Tie.BLOCKED) fail(409, CLOSED)
        return ask(id, o)
    }
    private fun ask(id: String, o: Account): String {
        if (o.id == id) fail(400, "Esse é você!")
        when (friends.get(id, o.id)) { Tie.FRIEND -> return "Vocês já são amigos"; Tie.SENT -> return "Convite já enviado"; Tie.BLOCKED -> fail(409, "Você bloqueou essa pessoa. Desbloqueie antes."); else -> {} }
        if (friends.from(id).size >= 200) fail(409, "Sua lista de amigos está cheia.")
        if (friends.get(o.id, id) == Tie.SENT) { accept(id, o.id); return "Amizade feita!" }
        if (friends.from(o.id).size >= 200) fail(409, CLOSED)
        friends.put(id, o.id, Tie.SENT); social.changed(o.id); accounts.byId(id)?.let { social.tell(o.id, "pedido", it) }; return "Convite enviado para ${o.username}"
    }
    fun accept(id: String, other: String) { if (friends.get(other, id) != Tie.SENT) fail(404, "Esse convite não existe mais."); friends.put(id, other, Tie.FRIEND); friends.put(other, id, Tie.FRIEND); social.changed(id, other); accounts.byId(id)?.let { social.tell(other, "amigo", it) } }
    fun remove(id: String, other: String) { if (friends.get(id, other) != Tie.BLOCKED) friends.remove(id, other); if (friends.get(other, id) != Tie.BLOCKED) friends.remove(other, id); social.changed(id, other) }
    fun block(id: String, other: String) { if (id == other) fail(400, "Esse é você!"); accounts.byId(other) ?: fail(404, "Essa pessoa não existe mais."); friends.put(id, other, Tie.BLOCKED); if (friends.get(other, id) != Tie.BLOCKED) friends.remove(other, id); social.changed(id, other); social.onBlock(id, other) }

    companion object {
        private const val CLOSED = "Essa pessoa não está recebendo pedidos agora."
        fun lookOf(t: Map<String, String>) = Catalog.slots.joinToString(",") { (t["look:$it"] ?: Catalog.defaultLook.getValue(it)).substringAfter('.') } }
}
