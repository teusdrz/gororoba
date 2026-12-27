package br.com.gororoba.server.shop

import br.com.gororoba.core.Catalog
import br.com.gororoba.core.Rules
import br.com.gororoba.server.*
import br.com.gororoba.server.play.RoomHub
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.time.Clock
import java.time.Instant
import java.util.UUID

/**
 * Loja com pagamento via PIX usando a API do Mercado Pago.
 * Fluxo: criar pagamento -> jogador paga -> webhook confirma -> credita itens.
 */
class ShopService(
    private val purchases: PurchaseRepository,
    private val hub: RoomHub,
    private val clock: Clock,
    private val mpToken: String,
) {
    private val http = HttpClient.newBuilder().build()
    private val mpApi = "https://api.mercadopago.com"

    data class PixResult(val purchaseId: String, val qrCode: String, val pixCode: String, val centavos: Int)

    /** Cria um pagamento PIX no Mercado Pago e guarda no banco. */
    fun createPix(playerId: String, shopItemId: String, email: String): PixResult {
        val item = Catalog.shopById[shopItemId] ?: fail(400, "Item não existe.")
        if (mpToken.isBlank()) fail(503, "Pagamentos ainda não estão configurados.")

        // Evita compras duplicadas pendentes do mesmo item
        val pending = purchases.pendingByPlayer(playerId)
        val existing = pending.find { it.shopItemId == shopItemId }
        if (existing != null && existing.pixQr != null && existing.pixCode != null) {
            return PixResult(existing.id, existing.pixQr, existing.pixCode, existing.centavos)
        }

        val id = UUID.randomUUID().toString()
        val amount = item.centavos / 100.0

        val body = """
            {
              "transaction_amount": $amount,
              "description": "${item.name} - Gororoba",
              "payment_method_id": "pix",
              "payer": { "email": "${email.replace("\"", "")}" },
              "external_reference": "$id"
            }
        """.trimIndent()

        val req = HttpRequest.newBuilder()
            .uri(URI("$mpApi/v1/payments"))
            .header("Authorization", "Bearer $mpToken")
            .header("Content-Type", "application/json")
            .header("X-Idempotency-Key", id)
            .POST(HttpRequest.BodyPublishers.ofString(body))
            .build()

        val resp = http.send(req, HttpResponse.BodyHandlers.ofString())
        if (resp.statusCode() !in 200..299) fail(502, "Erro ao criar pagamento PIX. Tente de novo.")

        val json = resp.body()
        val mpPaymentId = extractLong(json, "\"id\"")
        val qrCode = extractString(json, "\"qr_code_base64\"")
        val pixCode = extractString(json, "\"qr_code\"")

        if (qrCode.isBlank() || pixCode.isBlank()) fail(502, "O PIX não foi gerado. Tente de novo.")

        val purchase = Purchase(
            id = id, playerId = playerId, shopItemId = shopItemId, centavos = item.centavos,
            status = PurchaseStatus.PENDING, mpPaymentId = mpPaymentId, mpStatus = "pending",
            pixQr = qrCode, pixCode = pixCode, createdAt = clock.instant(), paidAt = null, credited = false,
        )
        purchases.save(purchase)
        return PixResult(id, qrCode, pixCode, item.centavos)
    }

    /** Chamado pelo webhook do Mercado Pago quando o status do pagamento muda. */
    fun handleWebhook(mpPaymentId: Long) {
        // Busca status atualizado direto na API do Mercado Pago
        val req = HttpRequest.newBuilder()
            .uri(URI("$mpApi/v1/payments/$mpPaymentId"))
            .header("Authorization", "Bearer $mpToken")
            .GET().build()
        val resp = http.send(req, HttpResponse.BodyHandlers.ofString())
        if (resp.statusCode() != 200) return

        val json = resp.body()
        val status = extractString(json, "\"status\"")
        val extRef = extractString(json, "\"external_reference\"")

        val purchase = if (extRef.isNotBlank()) purchases.byId(extRef) else purchases.byMpPayment(mpPaymentId)
        if (purchase == null || purchase.credited) return

        when (status) {
            "approved" -> {
                purchases.updateStatus(purchase.id, PurchaseStatus.APPROVED, status, clock.instant())
                creditPurchase(purchase)
            }
            "rejected", "cancelled", "refunded", "charged_back" -> {
                purchases.updateStatus(purchase.id, PurchaseStatus.REJECTED, status, null)
            }
        }
    }

    /** Consulta status de uma compra para o frontend saber se já foi paga. */
    fun status(purchaseId: String, playerId: String): Purchase {
        val p = purchases.byId(purchaseId) ?: fail(404, "Compra não encontrada.")
        if (p.playerId != playerId) fail(403, "Essa compra não é sua.")
        // Se ainda pendente, verifica na API do Mercado Pago
        if (p.status == PurchaseStatus.PENDING && p.mpPaymentId != null) {
            try { handleWebhook(p.mpPaymentId) } catch (_: Exception) {}
            return purchases.byId(purchaseId) ?: p
        }
        return p
    }

    private fun creditPurchase(purchase: Purchase) {
        if (purchase.credited) return
        val (result, _) = hub.act(purchase.playerId, "buypremium", purchase.shopItemId, "")
        if (result.ok) {
            purchases.markCredited(purchase.id)
        }
    }

    // Extração simples de JSON sem dependência externa
    private fun extractString(json: String, key: String): String {
        val i = json.indexOf(key)
        if (i < 0) return ""
        val start = json.indexOf('"', i + key.length + 1) + 1
        if (start <= 0) return ""
        val end = json.indexOf('"', start)
        return if (end > start) json.substring(start, end) else ""
    }

    private fun extractLong(json: String, key: String): Long? {
        val i = json.indexOf(key)
        if (i < 0) return null
        val after = json.substring(i + key.length).trimStart(':', ' ', '\n', '\r', '\t')
        val num = after.takeWhile { it.isDigit() || it == '-' }
        return num.toLongOrNull()
    }
}
