package br.com.gororoba.server

import br.com.gororoba.core.json
import br.com.gororoba.server.account.AccountService
import br.com.gororoba.server.account.Session
import br.com.gororoba.server.play.RoomHub
import br.com.gororoba.server.play.TicketView
import br.com.gororoba.server.social.FriendView

/** Formato exato das respostas da API. Um lugar só, usado por qualquer servidor web na frente. */
object Views {
    fun session(s: Session) = json { s("accessToken", s.accessToken); s("refreshToken", s.refreshToken); n("expiresIn", s.expiresIn); key("player"); obj { s("id", s.account.id); s("username", s.account.username); s("friendCode", s.account.friendCode) } }
    fun ticket(t: TicketView) = json { s("code", t.code); s("ticket", t.ticket) }
    fun message(m: String) = json { s("message", m) }
    fun problem(p: Problem) = json { s("message", p.message); if (p.fields.isNotEmpty()) { key("fields"); obj { p.fields.forEach { (k, v) -> s(k, v) } } } }
    fun acted(ok: Boolean, m: String, profile: String) = json { b("ok", ok); s("message", m); key("profile"); raw(profile) }
    fun friends(l: List<FriendView>) = array(l) { f -> json { s("id", f.id); s("username", f.username); n("level", f.level); s("look", f.look); s("status", f.status); b("online", f.online); key("room"); if (f.room == null) raw("null") else v(f.room) } }
    fun ranking(l: List<Rank>, me: String) = array(l) { r -> json { s("username", r.username); n("level", r.level); s("look", r.look); n("kills", r.kills); b("me", r.playerId == me) } }
    private fun <T> array(l: List<T>, f: (T) -> String) = l.joinToString(",", "[", "]") { f(it) }

    /** Cópia completa dos dados da pessoa (LGPD, art. 18, II e V). */
    fun export(id: String, accounts: AccountService, progress: ProgressRepository, friends: List<FriendView>, hub: RoomHub): String {
        val a = accounts.account(id); hub.profileJson(id); val d = progress.load(id)
        return json {
            key("conta"); obj { s("nome", a.username); s("email", a.email); s("codigoDeAmigo", a.friendCode); s("faixaDeIdade", if (a.ageBand == AgeBand.TEEN) "12 a 17 anos" else "18 anos ou mais"); s("emailDoResponsavel", a.guardianEmail ?: ""); s("criadaEm", a.createdAt.toString()); s("versaoDosTermosAceitos", a.termsVersion); s("aceiteEm", a.termsAt.toString()) }
            key("progresso"); obj { d.nums.toSortedMap().forEach { (k, v) -> n(k, v) } }
            key("escolhas"); obj { d.texts.toSortedMap().forEach { (k, v) -> s(k, v) } }
            arr("amigos", friends) { obj { s("nome", it.username); s("situacao", it.status) } }
            arr("extratoDeMoedas", progress.ledger(id, 500)) { obj { s("motivo", it.reason); n("valor", it.amount); s("quando", it.at.toString()) } }
        }
    }
}
