package br.com.gororoba.server.web

import br.com.gororoba.server.*
import br.com.gororoba.server.account.*
import br.com.gororoba.server.play.*
import br.com.gororoba.server.shop.ShopService
import br.com.gororoba.server.social.FriendService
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

data class RegisterBody(@field:Size(max = 16) val username: String, @field:Size(max = 120) val email: String, @field:Size(max = 128) val password: String, val birthDate: LocalDate, @field:Size(max = 120) val guardianEmail: String?, val acceptTerms: Boolean, val acceptPrivacy: Boolean, @field:Size(max = 20) val termsVersion: String)
data class LoginBody(@field:Size(max = 120) val login: String, @field:Size(max = 128) val password: String)
data class RefreshBody(@field:Size(max = 128) val refreshToken: String)
data class ForgotBody(@field:Size(max = 120) val email: String)
data class ResetBody(@field:Size(max = 120) val email: String, @field:Size(max = 10) val code: String, @field:Size(max = 128) val password: String)
data class PasswordBody(@field:Size(max = 128) val password: String)
data class ActionBody(@field:Size(max = 20) val action: String, @field:Size(max = 40) val arg: String, @field:Size(max = 40) val arg2: String = "")
data class FriendBody(@field:Size(max = 24) val who: String)
data class RoomBody(@field:Size(max = 10) val mode: String, @field:Size(max = 32) val name: String = "")
data class PixBody(@field:Size(max = 40) val itemId: String, @field:Size(max = 120) val email: String)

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
class PlayerController(private val accounts: AccountService, private val hub: RoomHub, private val friends: FriendService, private val progress: ProgressRepository) {
    @DeleteMapping("/me") fun delete(@AuthenticationPrincipal me: String, @Valid @RequestBody b: PasswordBody) { hub.kick(me); accounts.delete(me, b.password) }
    @GetMapping("/me/export") fun export(@AuthenticationPrincipal me: String) = Views.export(me, accounts, progress, friends.list(me), hub)
    @GetMapping("/profile") fun profile(@AuthenticationPrincipal me: String) = hub.profileJson(me)
    @PostMapping("/profile/actions") fun act(@AuthenticationPrincipal me: String, @Valid @RequestBody b: ActionBody): String { val (r, p) = hub.act(me, b.action, b.arg, b.arg2); return Views.acted(r.ok, r.message, p) }
    @GetMapping("/ranking") fun ranking(@AuthenticationPrincipal me: String) = Views.ranking(progress.top(50), me)

    @GetMapping("/friends") fun list(@AuthenticationPrincipal me: String) = Views.friends(friends.list(me))
    @PostMapping("/friends") fun add(@AuthenticationPrincipal me: String, @Valid @RequestBody b: FriendBody) = Views.message(friends.add(me, b.who))
    @PostMapping("/friends/{id}/accept") fun accept(@AuthenticationPrincipal me: String, @PathVariable id: String) = friends.accept(me, id)
    @DeleteMapping("/friends/{id}") fun remove(@AuthenticationPrincipal me: String, @PathVariable id: String) = friends.remove(me, id)
    @PostMapping("/friends/{id}/block") fun block(@AuthenticationPrincipal me: String, @PathVariable id: String) = friends.block(me, id)
    @PostMapping("/friends/{id}/join") fun joinFriend(@AuthenticationPrincipal me: String, @PathVariable id: String) = Views.ticket(hub.joinFriend(me, id))

    @GetMapping("/rooms") fun rooms(@AuthenticationPrincipal me: String) = hub.publicRooms()
    @PostMapping("/rooms") fun open(@AuthenticationPrincipal me: String, @Valid @RequestBody b: RoomBody) = Views.ticket(hub.create(me, b.mode == "public", b.name))
    @PostMapping("/rooms/quick") fun quick(@AuthenticationPrincipal me: String) = Views.ticket(hub.quick(me))
    @PostMapping("/rooms/{code}/join") fun join(@AuthenticationPrincipal me: String, @PathVariable code: String) = Views.ticket(hub.join(me, code))
}

@RestController
@RequestMapping("/api/shop", produces = [JSON])
class ShopController(private val shop: ShopService) {
    @PostMapping("/pix") fun pix(@AuthenticationPrincipal me: String, @Valid @RequestBody b: PixBody): String {
        val r = shop.createPix(me, b.itemId, b.email)
        return br.com.gororoba.core.json { s("purchaseId", r.purchaseId); s("qrCode", r.qrCode); s("pixCode", r.pixCode); n("centavos", r.centavos) }
    }
    @GetMapping("/status/{id}") fun status(@AuthenticationPrincipal me: String, @PathVariable id: String): String {
        val p = shop.status(id, me)
        return br.com.gororoba.core.json { s("id", p.id); s("status", p.status.name); s("item", p.shopItemId); b("credited", p.credited) }
    }
}

/** Webhook público do Mercado Pago — sem autenticação. */
@RestController
@RequestMapping("/api/webhook", produces = [JSON])
class WebhookController(private val shop: ShopService) {
    private val log = LoggerFactory.getLogger(javaClass)
    @PostMapping("/mp") fun mp(@RequestBody body: Map<String, Any?>): ResponseEntity<String> {
        try {
            val type = body["type"]?.toString() ?: body["topic"]?.toString()
            if (type == "payment") {
                val data = body["data"] as? Map<*, *>
                val mpId = (data?.get("id") ?: body["id"])?.toString()?.toLongOrNull()
                if (mpId != null) shop.handleWebhook(mpId)
            }
        } catch (e: Exception) { log.warn("webhook mp: {}", e.message) }
        return ResponseEntity.ok(Views.message("ok"))
    }
}

/** Erros sempre com mensagem amigável e sem detalhe interno. */
@RestControllerAdvice
class Errors {
    private val log = LoggerFactory.getLogger(javaClass)
    private fun out(status: Int, m: String) = ResponseEntity.status(status).contentType(MediaType.APPLICATION_JSON).body(Views.message(m))
    @ExceptionHandler(Problem::class) fun known(e: Problem) = out(e.status, e.message)
    @ExceptionHandler(HttpMessageNotReadableException::class, MethodArgumentNotValidException::class) fun bad(e: Exception) = out(HttpStatus.BAD_REQUEST.value(), "Confira os dados.").also { log.debug("pedido inválido", e) }
    @ExceptionHandler(NoResourceFoundException::class) fun missing(e: NoResourceFoundException) = out(404, "Não existe.").also { log.debug("não existe", e) }
    @ExceptionHandler(Exception::class) fun boom(e: Exception) = out(500, "Algo deu errado do nosso lado. Tente de novo.").also { log.error("erro inesperado", e) }
}
