package br.com.gororoba.server.web

import br.com.gororoba.server.*
import br.com.gororoba.server.account.*
import br.com.gororoba.server.play.*
import br.com.gororoba.server.social.FriendService
import br.com.gororoba.server.social.BondeService
import br.com.gororoba.server.social.InviteService
import br.com.gororoba.server.social.SocialService
import jakarta.servlet.http.HttpServletRequest
import jakarta.validation.Valid
import jakarta.validation.constraints.Size
import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.http.converter.HttpMessageNotReadableException
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.*
import org.springframework.web.servlet.resource.NoResourceFoundException
import java.time.LocalDate

private const val JSON = MediaType.APPLICATION_JSON_VALUE

data class RegisterBody(@field:Size(max = 16) val username: String, @field:Size(max = 120) val email: String, @field:Size(max = 128) val password: String, val birthDate: LocalDate? = null, @field:Size(max = 120) val guardianEmail: String? = null, val acceptTerms: Boolean, val acceptPrivacy: Boolean, @field:Size(max = 20) val termsVersion: String)
data class LoginBody(@field:Size(max = 120) val login: String, @field:Size(max = 128) val password: String)
data class RefreshBody(@field:Size(max = 128) val refreshToken: String)
data class ForgotBody(@field:Size(max = 120) val email: String)
data class ResetBody(@field:Size(max = 120) val email: String, @field:Size(max = 10) val code: String, @field:Size(max = 128) val password: String)
data class PasswordBody(@field:Size(max = 128) val password: String)
data class ActionBody(@field:Size(max = 20) val action: String, @field:Size(max = 40) val arg: String, @field:Size(max = 40) val arg2: String = "")
data class FriendBody(@field:Size(max = 24) val who: String)
data class PingBody(val since: Long = 0, val version: Int = 1)
data class CallBody(@field:Size(max = 10) val world: String = "")
data class AnswerBody(@field:Size(max = 10) val answer: String)
data class ChoiceBody(@field:Size(max = 10) val key: String, @field:Size(max = 10) val value: String)
data class ReasonBody(@field:Size(max = 20) val reason: String)
data class CodeBody(@field:Size(max = 10) val code: String)
data class RoomBody(@field:Size(max = 10) val mode: String, @field:Size(max = 32) val name: String = "")

@RestController
@RequestMapping("/api/auth", produces = [JSON])
class AuthController(private val accounts: AccountService) {
    @PostMapping("/register") fun register(@Valid @RequestBody b: RegisterBody, r: HttpServletRequest) = Views.session(accounts.register(Registration(b.username, b.email, b.password, b.birthDate, b.guardianEmail, b.acceptTerms, b.acceptPrivacy, b.termsVersion), r.remoteAddr))
    @PostMapping("/login") fun login(@Valid @RequestBody b: LoginBody, r: HttpServletRequest) = Views.session(accounts.login(b.login, b.password, r.remoteAddr))
    @PostMapping("/refresh") fun refresh(@Valid @RequestBody b: RefreshBody, r: HttpServletRequest) = Views.session(accounts.refresh(b.refreshToken, r.remoteAddr))
    @PostMapping("/logout") fun logout(@Valid @RequestBody b: RefreshBody) = accounts.logout(b.refreshToken)
    @PostMapping("/forgot") fun forgot(@Valid @RequestBody b: ForgotBody, r: HttpServletRequest) = accounts.forgot(b.email, r.remoteAddr)
    @PostMapping("/reset") fun reset(@Valid @RequestBody b: ResetBody, r: HttpServletRequest) = accounts.reset(b.email, b.code, b.password, r.remoteAddr)
}

@RestController
@RequestMapping("/api", produces = [JSON])
class PlayerController(private val accounts: AccountService, private val hub: RoomHub, private val friends: FriendService, private val progress: ProgressRepository, private val social: SocialService, private val invites: InviteService, private val bondes: BondeService, private val reports: ReportRepository) {
    @DeleteMapping("/me") fun delete(@AuthenticationPrincipal me: String, @Valid @RequestBody b: PasswordBody) { hub.kick(me); accounts.delete(me, b.password) }
    @GetMapping("/me/export") fun export(@AuthenticationPrincipal me: String) = Views.export(me, accounts, progress, friends.list(me), hub, reports)
    @GetMapping("/profile") fun profile(@AuthenticationPrincipal me: String) = hub.profileJson(me)
    @PostMapping("/profile/actions") fun act(@AuthenticationPrincipal me: String, @Valid @RequestBody b: ActionBody): String { val (r, p) = hub.act(me, b.action, b.arg, b.arg2); return Views.acted(r.ok, r.message, p) }
    @GetMapping("/ranking") fun ranking(@AuthenticationPrincipal me: String) = Views.ranking(progress.top(50), me)

    @GetMapping("/friends") fun list(@AuthenticationPrincipal me: String) = Views.friends(friends.list(me))
    @PostMapping("/friends") fun add(@AuthenticationPrincipal me: String, @Valid @RequestBody b: FriendBody) = Views.message(friends.add(me, b.who))
    @PostMapping("/friends/{id}/accept") fun accept(@AuthenticationPrincipal me: String, @PathVariable id: String) = friends.accept(me, id)
    @DeleteMapping("/friends/{id}") fun remove(@AuthenticationPrincipal me: String, @PathVariable id: String) = friends.remove(me, id)
    @PostMapping("/friends/{id}/block") fun block(@AuthenticationPrincipal me: String, @PathVariable id: String) = friends.block(me, id)
    @PostMapping("/friends/{id}/join") fun joinFriend(@AuthenticationPrincipal me: String, @PathVariable id: String) = Views.ticket(hub.joinFriend(me, id))

    @PostMapping("/social/ping") fun ping(@AuthenticationPrincipal me: String, @Valid @RequestBody b: PingBody) = Views.ping(social.ping(me, b.since, b.version), invites.pending(me, b.version))
    @GetMapping("/social/prefs") fun prefs(@AuthenticationPrincipal me: String) = Views.prefs(social.prefsOf(me))
    @PostMapping("/social/prefs") fun choose(@AuthenticationPrincipal me: String, @Valid @RequestBody b: ChoiceBody): String { val m = social.choose(me, b.key, b.value); return Views.prefs(social.prefsOf(me), m) }
    @PostMapping("/social/guardian") fun guardian(@AuthenticationPrincipal me: String, @Valid @RequestBody b: CodeBody): String { social.confirmGuardian(me, b.code); return Views.prefs(social.prefsOf(me)) }
    @GetMapping("/social/blocked") fun blocked(@AuthenticationPrincipal me: String) = Views.people(social.blocked(me))
    @GetMapping("/players/{id}") fun card(@AuthenticationPrincipal me: String, @PathVariable id: String) = Views.card(social.card(me, id), invites.state(me, id))
    @PostMapping("/players/{id}/call") fun call(@AuthenticationPrincipal me: String, @PathVariable id: String, @Valid @RequestBody b: CallBody) = Views.called(invites.call(me, id, b.world == "novo"))
    @PostMapping("/players/{id}/ask") fun ask(@AuthenticationPrincipal me: String, @PathVariable id: String) = Views.called(invites.ask(me, id))
    @PostMapping("/players/{id}/bonde") fun squad(@AuthenticationPrincipal me: String, @PathVariable id: String) = Views.called(invites.squad(me, id))
    @DeleteMapping("/players/{id}/bonde") fun expel(@AuthenticationPrincipal me: String, @PathVariable id: String) = bondes.remove(me, id)
    @DeleteMapping("/bonde") fun leave(@AuthenticationPrincipal me: String) = bondes.leave(me)
    @PostMapping("/invites/{n}") fun answer(@AuthenticationPrincipal me: String, @PathVariable n: Long, @Valid @RequestBody b: AnswerBody) = Views.called(invites.answer(me, n, b.answer == "sim"))
    @PostMapping("/players/{id}/friend") fun befriend(@AuthenticationPrincipal me: String, @PathVariable id: String) = Views.message(friends.addPlayer(me, id))
    @DeleteMapping("/players/{id}/block") fun unblock(@AuthenticationPrincipal me: String, @PathVariable id: String) = social.unblock(me, id)
    @PostMapping("/players/{id}/report") fun report(@AuthenticationPrincipal me: String, @PathVariable id: String, @Valid @RequestBody b: ReasonBody) = Views.message(social.report(me, id, b.reason))

    @GetMapping("/rooms") fun rooms(@AuthenticationPrincipal me: String) = hub.publicRooms()
    @PostMapping("/rooms") fun open(@AuthenticationPrincipal me: String, @Valid @RequestBody b: RoomBody) = Views.ticket(hub.create(me, b.mode == "public", b.name))
    @PostMapping("/rooms/quick") fun quick(@AuthenticationPrincipal me: String) = Views.ticket(hub.quick(me))
    @GetMapping("/halls") fun halls() = Views.halls(hub.halls())
    @PostMapping("/halls/{type}") fun hall(@AuthenticationPrincipal me: String, @PathVariable type: String, @Valid @RequestBody b: RoomBody) = Views.ticket(hub.hall(me, type, b.mode == "private"))
    @PostMapping("/rooms/{code}/join") fun join(@AuthenticationPrincipal me: String, @PathVariable code: String) = Views.ticket(hub.join(me, code))
}


/** Erros sempre com mensagem amigável e sem detalhe interno. */
@RestControllerAdvice
class Errors {
    private val log = LoggerFactory.getLogger(javaClass)
    private fun out(status: Int, m: String) = ResponseEntity.status(status).contentType(MediaType.APPLICATION_JSON).body(Views.message(m))
    @ExceptionHandler(Problem::class) fun known(e: Problem) = ResponseEntity.status(e.status).contentType(MediaType.APPLICATION_JSON).body(Views.problem(e))
    @ExceptionHandler(HttpMessageNotReadableException::class, MethodArgumentNotValidException::class) fun bad(e: Exception) = out(HttpStatus.BAD_REQUEST.value(), "Confira os dados.").also { log.debug("pedido inválido", e) }
    @ExceptionHandler(NoResourceFoundException::class) fun missing(e: NoResourceFoundException) = out(404, "Não existe.").also { log.debug("não existe", e) }
    @ExceptionHandler(Exception::class) fun boom(e: Exception) = out(500, "Algo deu errado do nosso lado. Tente de novo.").also { log.error("erro inesperado", e) }
}
