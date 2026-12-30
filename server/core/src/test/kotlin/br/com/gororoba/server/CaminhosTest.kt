package br.com.gororoba.server

import br.com.gororoba.core.City
import java.util.concurrent.Callable
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import kotlin.random.Random
import kotlin.test.Test
import kotlin.test.assertEquals

/** Várias salas calculam caminhos ao mesmo tempo no mesmo mapa: uma não pode bagunçar a conta da outra. */
class CaminhosTest {
    @Test fun salas_ao_mesmo_tempo_acham_o_mesmo_caminho() {
        val m = City.map; val r = Random(7); val idas = List(120) { doubleArrayOf(r.nextDouble(2000.0, m.width - 2000.0), r.nextDouble(2000.0, m.height - 2000.0)).let { p -> doubleArrayOf(p[0], p[1], p[0] + r.nextDouble(-2500.0, 2500.0), p[1] + r.nextDouble(-2500.0, 2500.0)) } }
        fun conta(q: DoubleArray) = m.path(0, q[0], q[1], 0, q[2], q[3]).take(500).joinToString { "${it.x.toInt()},${it.y.toInt()}" }
        val certo = idas.map(::conta); val salas = Executors.newFixedThreadPool(6)
        try { val feitos = List(6) { k -> salas.submit(Callable { List(4) { idas.shuffled(Random(k * 10 + it)).associateWith(::conta) } }) }
            for (f in feitos) for (volta in f.get(40, TimeUnit.SECONDS)) idas.forEachIndexed { i, q -> assertEquals(certo[i], volta.getValue(q)) } } finally { salas.shutdownNow() }
    }
}
