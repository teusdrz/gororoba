package br.com.gororoba.core

import kotlin.math.floor
import kotlin.math.hypot

/**
 * O bonde: até 4 pessoas que jogam juntas, amigas ou não. Quem forma e desfaz é o servidor;
 * o mundo só sabe quem está com quem, e cuida do que isso muda no jogo.
 */
internal class Grupos(private val w: World) {
    private class Lugar(val grupo: String, val cor: Int)
    /** Lugar marcado no mapa grande para o bonde inteiro ver. Some para cada um quando essa pessoa chega. */
    class Ponto(val de: String, val nome: String, val cor: Int, val x: Double, val y: Double, val ate: Double) { val chegou = HashSet<String>() }

    private val lugares = HashMap<String, Lugar>(); private val pontos = HashMap<String, Ponto>(); private val pausas = HashMap<String, Double>()

    fun poe(id: String, grupo: String, cor: Int) { if (grupo.isEmpty()) saiu(id) else lugares[id] = Lugar(grupo, cor) }
    fun saiu(id: String) { val g = lugares.remove(id)?.grupo ?: return; pausas -= id; if (lugares.values.none { it.grupo == g }) pontos -= g }
    fun juntos(a: String, b: String): Boolean { if (a == b) return false; val g = lugares[a]?.grupo ?: return false; return g == lugares[b]?.grupo }
    /** A cor de [o] para quem é do mesmo bonde; -1 para os outros. */
    fun cor(eu: Player, o: Player) = if (juntos(eu.id, o.id)) lugares.getValue(o.id).cor else -1

    /** Com alguém do bonde por perto, 10% a mais de experiência. O quebrado fica guardado: sem isso, ganho pequeno nunca teria bônus. */
    fun extra(pl: Player, xp: Long): Long {
        if (xp <= 0 || w.players.values.none { juntos(pl.id, it.id) && hypot(it.x - pl.x, it.y - pl.y) < PERTO }) return 0
        val t = xp * BONUS + pl.xpSolto; val n = floor(t); pl.xpSolto = t - n; return n.toLong()
    }

    // ---------- ponto no mapa ----------
    fun marca(pl: Player, x: Double, y: Double) {
        val l = lugares[pl.id] ?: return; if ((pausas[pl.id] ?: 0.0) > w.clock) return; pausas[pl.id] = w.clock + 1
        val q = w.map.free(x.coerceIn(60.0, w.map.width - 60), y.coerceIn(60.0, w.map.height - 60)); pontos[l.grupo] = Ponto(pl.id, pl.p.name, l.cor, q[0], q[1], w.clock + PONTO)
    }
    private fun ponto(pl: Player) = lugares[pl.id]?.let { pontos[it.grupo] }?.takeIf { it.ate > w.clock && pl.id !in it.chegou }
    fun tick() {
        if (pontos.isEmpty()) return; pontos.entries.removeAll { it.value.ate <= w.clock }
        for (pl in w.players.values) ponto(pl)?.let { if (hypot(it.x - pl.x, it.y - pl.y) < CHEGOU) it.chegou += pl.id }
    }
    fun escreve(eu: Player, j: JsonWriter) = with(j) { ponto(eu)?.let { q -> key("ponto"); list { v(q.x); v(q.y); v(q.cor); v(q.de); v(q.nome) } } }

    companion object {
        /** Distância de "por perto", parte a mais de experiência, segundos do ponto no mapa, distância de "cheguei" e quantas vezes mais rápido um levanta o outro. */
        const val PERTO = 1500.0; const val BONUS = 0.1; const val PONTO = 120.0; const val CHEGOU = 330.0; const val LEVANTA = 2.0
    }
}
