package br.com.gororoba.core

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.sin

/**
 * Toca aqui e Seguir: só entre amigos ou gente do mesmo bonde.
 * Quem pede é quem anda. A outra pessoa nunca é parada nem levada a lugar nenhum.
 */
internal class Parceria(private val w: World) {
    private class Ida(val id: String, val ate: Double = 1e18) { var t = 0.0; var semCaminho = 0; var junto = 0.0 }

    private val toques = HashMap<String, Ida>(); private val seguindo = HashMap<String, Ida>()
    /** Até que hora do mundo cada um espera para correr mais de novo, e até quando a mesma dupla espera para bater as mãos. */
    private val folego = HashMap<String, Double>(); private val duplas = HashMap<String, Double>()
    private fun par(a: String, b: String) = if (a < b) "$a|$b" else "$b|$a"
    private fun vira(p: Player, o: Player) { p.ang = atan2(o.y - p.y, o.x - p.x) }

    /** Andou, brigou, viajou ou caiu: larga o que estava fazendo com a outra pessoa. */
    fun para(id: String) { toques -= id; seguindo -= id }
    fun segue(id: String) = seguindo[id]?.id

    private fun impede(eu: Player, o: Player, oque: String) = when {
        !w.duelos.unidos(eu.id, o.id) -> "$oque é só entre amigos ou gente do bonde"
        w.duelos.de(eu.id) != null -> "Termine o seu duelo primeiro"
        hypot(eu.x - o.x, eu.y - o.y) > PERTO -> "Chegue mais perto de ${o.p.name}"
        else -> null
    }
    fun toca(eu: Player, id: String) {
        val o = w.players[id] ?: return; if (o === eu) return
        val nao = impede(eu, o, "Toca aqui") ?: when {
            !o.alive -> "${o.p.name} está no chão"
            w.duelos.de(id) != null -> "${o.p.name} está em duelo agora"
            (duplas[par(eu.id, id)] ?: 0.0) > w.clock -> "Vocês acabaram de bater as mãos"
            else -> null
        }
        if (nao != null) return w.toast(eu.id, "no", nao); toques[eu.id] = Ida(id, w.clock + ALCANCA)
    }
    fun comeca(eu: Player, id: String) {
        val o = w.players[id] ?: return; if (o === eu) return; impede(eu, o, "Seguir")?.let { return w.toast(eu.id, "no", it) }
        toques -= eu.id; seguindo[eu.id] = Ida(id); w.toast(eu.id, "segue", "Seguindo ${o.p.name}. Ande para parar")
    }

    /** Quem vai atrás não fica para trás: acompanha o passo da outra pessoa. */
    fun passo(pl: Player, v: Double): Double {
        if (toques[pl.id] != null) return v * 1.4; val o = seguindo[pl.id]?.let { w.players[it.id] } ?: return v
        val dele = o.p.speed() * (if (o.turbo > 0) 1.55 else 1.0); return max(v, dele) * (if (hypot(o.x - pl.x, o.y - pl.y) > 380) 1.2 else 1.0)
    }
    fun anda(pl: Player, dt: Double) {
        val q = toques[pl.id]; val ida = q ?: seguindo[pl.id] ?: return; val o = w.players[ida.id] ?: return para(pl.id)
        val d = hypot(o.x - pl.x, o.y - pl.y); val preso = pl.voo != null || pl.climbing || pl.falling
        if (q != null) {
            if (!o.alive || w.duelos.de(pl.id) != null || w.duelos.de(o.id) != null) { toques -= pl.id; return }
            if (q.ate <= w.clock) { toques -= pl.id; return w.toast(pl.id, "no", "Não deu para alcançar ${o.p.name}") }
            // As mãos só se encontram com um de cada lado. Se não couber (parede, beirada), depois de um instante bate de onde der.
            if (!preso && o.voo == null && !o.climbing && !o.falling && d < ENCOSTA && abs(o.z - pl.z) < 40) { q.junto += dt; if ((abs(o.y - pl.y) < 16 && abs(o.x - pl.x) in 70.0..100.0) || q.junto > 0.9) return bate(pl, o) }
        } else {
            if (!w.duelos.unidos(pl.id, o.id)) { seguindo -= pl.id; return w.toast(pl.id, "segue", "Você parou de seguir ${o.p.name}") }
            if (d > LONGE) { seguindo -= pl.id; return w.toast(pl.id, "segue", "${o.p.name} foi longe demais. Você parou de seguir") }
            // Lutando: termina com o inimigo escolhido e depois volta a seguir.
            if (pl.target != 0 || w.duelos.de(pl.id) != null) return
        }
        if (preso || pl.dashT > 0) return
        val quero = if (q != null) 86.0 else if (!o.alive) 74.0 else 128.0
        if (q == null && d <= quero + 14 && abs(o.z - pl.z) < 40) { if (pl.moving) { pl.moving = false; pl.path = emptyList() }; return }
        ida.t -= dt; if (ida.t > 0) return
        // Vários atrás da mesma pessoa se espalham, em vez de andar um dentro do outro.
        val fila = seguindo.entries.filter { it.value.id == o.id }.map { it.key }.sorted(); val lado = if (q != null || fila.size < 2) 0.0 else (fila.indexOf(pl.id) - (fila.size - 1) / 2.0) * 0.8
        val a = if (q != null) (if (pl.x <= o.x) PI else 0.0) else atan2(pl.y - o.y, pl.x - o.x) + lado; val x = o.x + cos(a) * quero; val y = o.y + sin(a) * quero
        if (o.level == pl.level && (pl.level > 0 || w.map.clear(pl.x, pl.y, x, y))) { ida.t = 0.15; ida.semCaminho = 0; pl.path = listOf(Waypoint(x, y, pl.z, Move.WALK, pl.level)); pl.step = 0; pl.moving = true; return }
        ida.t = 0.6; w.goTo(pl, o.x, o.y, w.map.heightOf(o.level)); ida.semCaminho = if (pl.moving) 0 else ida.semCaminho + 1
        if (ida.semCaminho >= 6) { para(pl.id); w.toast(pl.id, "segue", "Não achei caminho até ${o.p.name}") }
    }
    private fun bate(a: Player, b: Player) {
        toques -= a.id; if (toques[b.id]?.id == a.id) toques -= b.id; duplas[par(a.id, b.id)] = w.clock + DE_NOVO
        a.moving = false; a.path = emptyList(); vira(a, b); if (!b.moving) vira(b, a)
        w.ev((a.x + b.x) / 2, (a.y + b.y) / 2) { v("toca"); v(a.id); v(b.id); v((a.x + b.x) / 2); v((a.y + b.y) / 2); v(a.z) }
        for ((p, o) in listOf(a to b, b to a)) {
            val falta = (folego[p.id] ?: 0.0) - w.clock
            if (falta <= 0) { folego[p.id] = w.clock + ESPERA; p.turbo = max(p.turbo, CORRE); w.toast(p.id, "toca", "Toca aqui com ${o.p.name}! 20 segundos correndo mais") }
            else if (p === a) w.toast(p.id, "toca", "Toca aqui com ${o.p.name}! Para correr mais de novo, espere ${espera(falta)}")
        }
    }
    private fun espera(s: Double) = if (s > 60) "${ceil(s / 60).toInt()} min" else "${ceil(s).toInt()} s"
    fun tick() {
        if (folego.isNotEmpty()) folego.entries.removeAll { it.value <= w.clock }
        if (duplas.isNotEmpty()) duplas.entries.removeAll { it.value <= w.clock }
    }

    companion object {
        /** Segundos: correndo mais, espera para correr de novo, espera da mesma dupla e tempo para alcançar. */
        const val CORRE = 20.0; const val ESPERA = 300.0; const val DE_NOVO = 10.0; const val ALCANCA = 7.0
        /** Distâncias: para pedir, para bater as mãos e para desistir de seguir. */
        const val PERTO = 1500.0; const val ENCOSTA = 108.0; const val LONGE = 3200.0
    }
}
