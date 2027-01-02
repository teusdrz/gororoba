package br.com.gororoba.server

import br.com.gororoba.core.json
import br.com.gororoba.server.account.AccountService
import br.com.gororoba.server.account.Session
import br.com.gororoba.server.play.HallView
import br.com.gororoba.server.play.RoomHub
import br.com.gororoba.server.play.TicketView
import br.com.gororoba.server.social.CallState
import br.com.gororoba.server.social.CallView
import br.com.gororoba.server.social.CardView
import br.com.gororoba.server.social.FriendView
import br.com.gororoba.server.social.InviteView
import br.com.gororoba.server.social.MateView
import br.com.gororoba.server.social.News
import br.com.gororoba.server.social.PersonView
import br.com.gororoba.server.social.PingView
import br.com.gororoba.server.social.Prefs

/** Formato exato das respostas da API. Um lugar só, usado por qualquer servidor web na frente. */
object Views {
    fun session(s: Session) = json { s("accessToken", s.accessToken); s("refreshToken", s.refreshToken); n("expiresIn", s.expiresIn); key("player"); obj { s("id", s.account.id); s("username", s.account.username); s("friendCode", s.account.friendCode) } }
    fun halls(l: List<HallView>) = json { arr("halls", l) { obj { s("type", it.type); s("name", it.name); n("players", it.players) } } }
    fun ticket(t: TicketView) = json { s("code", t.code); s("ticket", t.ticket); if (t.sala.isNotEmpty()) s("sala", t.sala) }
    fun message(m: String) = json { s("message", m) }
    fun problem(p: Problem) = json { s("message", p.message); if (p.fields.isNotEmpty()) { key("fields"); obj { p.fields.forEach { (k, v) -> s(k, v) } } } }
    fun acted(ok: Boolean, m: String, profile: String) = json { b("ok", ok); s("message", m); key("profile"); raw(profile) }
    fun friends(l: List<FriendView>) = array(l) { f -> json { s("id", f.id); s("username", f.username); n("level", f.level); s("look", f.look); s("status", f.status); b("online", f.online); key("room"); if (f.room == null) raw("null") else v(f.room); s("place", f.place); n("players", f.players); b("visit", f.visit); n("seen", f.seen); b("call", f.call) } }
    fun ranking(l: List<Rank>, me: String) = array(l) { r -> json { s("id", r.playerId); s("username", r.username); n("level", r.level); s("look", r.look); n("kills", r.kills); b("me", r.playerId == me) } }
    fun card(c: CardView, k: CallState = CallState(false, false, 0, 0)) = json { s("id", c.id); s("username", c.username); n("level", c.level); s("look", c.look); s("weapon", c.weapon); n("weaponLevel", c.weaponLevel); n("kills", c.kills); s("tie", c.tie); s("place", c.place); n("players", c.players); n("capacity", c.capacity); b("visit", c.visit); n("seen", c.seen); b("call", k.call); b("ask", k.ask); n("open", k.open); n("wait", k.wait); s("squad", k.squad); b("go", k.go) }
    fun people(l: List<PersonView>) = array(l) { json { s("id", it.id); s("username", it.username); s("look", it.look) } }
    fun prefs(p: Prefs, m: String = "") = json { s("voice", p.voice.key); s("visit", p.visit.key); s("call", p.call.key); b("online", p.online); b("guarded", p.guarded); s("message", m) }
    private fun one(e: News) = json { n("n", e.n); s("kind", e.kind); s("id", e.id); s("username", e.name); s("look", e.look) }
    private fun one(i: InviteView?) = if (i == null) "null" else json { n("n", i.n); s("kind", i.kind); s("id", i.id); s("username", i.name); s("look", i.look); n("players", i.players); n("left", i.left) }
    fun ping(p: PingView, i: InviteView? = null) = json { n("n", p.n); n("waiting", p.waiting); key("news"); raw(array(p.news, ::one)); key("invite"); raw(one(i)) }
    /** Convite que chega dentro do jogo. Vazio: o que estava na tela deixou de valer. */
    fun invite(i: InviteView?) = json { key("invite"); raw(one(i)) }
    /** O bonde de quem recebe. Vazio: não está em nenhum. [why] diz por que acabou: saiu, tirado, acabou ou tempo. */
    fun bonde(l: List<MateView>, why: String = "") = json { key("bonde"); raw(if (l.isEmpty()) "null" else array(l) { m -> json { s("id", m.id); s("username", m.name); s("look", m.look); n("color", m.color); b("leader", m.leader); s("state", m.state) } }); if (why.isNotEmpty()) s("why", why) }
    fun called(c: CallView) = json { s("message", c.message); b("full", c.full); key("ticket"); raw(c.ticket?.let(::ticket) ?: "null") }
    /** Recado que chega pela conexão do jogo, fora da foto do mundo. */
    fun news(e: News) = json { key("social"); raw(one(e)) }
    private fun <T> array(l: List<T>, f: (T) -> String) = l.joinToString(",", "[", "]") { f(it) }

    /** Cópia completa dos dados da pessoa (LGPD, art. 18, II e V). */
    fun export(id: String, accounts: AccountService, progress: ProgressRepository, friends: List<FriendView>, hub: RoomHub, reports: ReportRepository): String {
        val a = accounts.account(id); hub.profileJson(id); val d = progress.load(id)
        return json {
            key("conta"); obj { s("nome", a.username); s("email", a.email); s("codigoDeAmigo", a.friendCode); s("faixaDeIdade", if (a.ageBand == AgeBand.TEEN) "12 a 17 anos" else "18 anos ou mais"); s("emailDoResponsavel", a.guardianEmail ?: ""); s("criadaEm", a.createdAt.toString()); s("versaoDosTermosAceitos", a.termsVersion); s("aceiteEm", a.termsAt.toString()) }
            key("progresso"); obj { d.nums.toSortedMap().forEach { (k, v) -> n(k, v) } }
            key("escolhas"); obj { d.texts.toSortedMap().forEach { (k, v) -> s(k, v) } }
            arr("amigos", friends) { obj { s("nome", it.username); s("situacao", it.status) } }
            arr("denunciasQueFez", reports.by(id)) { obj { s("sobre", it.toName); s("motivo", it.reason); s("quando", it.at.toString()) } }
            arr("extratoDeMoedas", progress.ledger(id, 500)) { obj { s("motivo", it.reason); n("valor", it.amount); s("quando", it.at.toString()) } }
        }
    }
}
