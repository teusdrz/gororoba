package br.com.gororoba.server.social

import br.com.gororoba.core.Catalog
import br.com.gororoba.server.*
import br.com.gororoba.server.play.RoomHub
import br.com.gororoba.server.security.RateLimiter
import java.time.Clock

data class FriendView(val id: String, val username: String, val level: Long, val look: String, val status: String, val online: Boolean, val room: String?)

class FriendService(private val accounts: AccountRepository, private val friends: FriendRepository, private val progress: ProgressRepository, private val hub: RoomHub, clock: Clock) {
    private val limiter = RateLimiter(15, 10, clock)

    fun list(id: String): List<FriendView> {
        val out = friends.from(id).filterValues { it != Tie.BLOCKED }; val received = friends.to(id).filterValues { it == Tie.SENT }.keys - friends.from(id).keys
        return out.map { (o, t) -> view(o, if (t == Tie.FRIEND) "friend" else "sent") }.filterNotNull() + received.mapNotNull { view(it, "received") }
    }
    private fun view(id: String, status: String): FriendView? {
        val a = accounts.byId(id) ?: return null; val d = progress.load(id); val room = if (status == "friend") hub.roomOf(id) else null
        return FriendView(id, a.username, d.nums["level"] ?: 1, lookOf(d.texts), status, room != null, room?.code)
    }

    fun add(id: String, who: String): String {
        if (!limiter.allow(id)) fail(429, "Calma! Espere um pouco para mandar mais convites.")
        val w = who.trim()
        // E-mail não serve para achar ninguém: evita descobrir quem tem conta.
        if (w.length !in 3..24 || w.contains('@')) fail(400, "Use o código ou o nome de jogador.")
        val o = accounts.byFriendCode(w.uppercase()) ?: accounts.byLogin(w.lowercase()) ?: fail(404, "Não achei ninguém com esse código ou nome.")
        if (o.id == id) fail(400, "Esse é você!")
        if (friends.get(o.id, id) == Tie.BLOCKED) fail(404, "Não achei ninguém com esse código ou nome.")
        when (friends.get(id, o.id)) { Tie.FRIEND -> return "Vocês já são amigos"; Tie.SENT -> return "Convite já enviado"; else -> {} }
        if (friends.from(id).size >= 200) fail(409, "Sua lista de amigos está cheia.")
        if (friends.get(o.id, id) == Tie.SENT) { accept(id, o.id); return "Amizade feita!" }
        friends.put(id, o.id, Tie.SENT); return "Convite enviado para ${o.username}"
    }
    fun accept(id: String, other: String) { if (friends.get(other, id) != Tie.SENT) fail(404, "Esse convite não existe mais."); friends.put(id, other, Tie.FRIEND); friends.put(other, id, Tie.FRIEND) }
    fun remove(id: String, other: String) { if (friends.get(id, other) != Tie.BLOCKED) friends.remove(id, other); if (friends.get(other, id) != Tie.BLOCKED) friends.remove(other, id) }
    fun block(id: String, other: String) { accounts.byId(other) ?: fail(404, "Essa pessoa não existe mais."); friends.put(id, other, Tie.BLOCKED); if (friends.get(other, id) != Tie.BLOCKED) friends.remove(other, id) }

    companion object { fun lookOf(t: Map<String, String>) = Catalog.slots.joinToString(",") { (t["look:$it"] ?: Catalog.defaultLook.getValue(it)).substringAfter('.') } }
}
