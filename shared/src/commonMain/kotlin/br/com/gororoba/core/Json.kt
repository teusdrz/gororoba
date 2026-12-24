package br.com.gororoba.core

import kotlin.math.round

/** Escritor de JSON mínimo: evita dependências e deixa o pacote do celular leve. */
class JsonWriter(private val sb: StringBuilder = StringBuilder(1024)) {
    private var first = true
    private fun comma() { if (!first) sb.append(','); first = false }

    fun key(k: String): JsonWriter { comma(); str(k); sb.append(':'); first = true; return this }
    fun obj(block: JsonWriter.() -> Unit) { comma(); sb.append('{'); first = true; block(); sb.append('}'); first = false }
    fun list(block: JsonWriter.() -> Unit) { comma(); sb.append('['); first = true; block(); sb.append(']'); first = false }
    fun <T> arr(k: String, items: Iterable<T>, each: JsonWriter.(T) -> Unit) { key(k); list { items.forEach { each(it) } } }

    fun s(k: String, v: String) { key(k); v(v) }
    fun n(k: String, v: Number) { key(k); v(v) }
    fun b(k: String, v: Boolean) { key(k); comma(); sb.append(v) }

    /** Insere um JSON já pronto. */
    fun raw(j: String) { comma(); sb.append(j) }

    fun v(v: String) { comma(); str(v) }
    fun v(v: Number) {
        comma()
        when (v) {
            is Int, is Long -> sb.append(v.toString())
            else -> {
                val d = v.toDouble()
                val r = round(d * 100) / 100
                if (r.isNaN() || r.isInfinite()) sb.append('0')
                else if (r == r.toLong().toDouble()) sb.append(r.toLong()) else sb.append(r.toString())
            }
        }
    }

    private fun str(v: String) {
        sb.append('"')
        for (ch in v) when {
            ch == '"' -> sb.append("\\\"")
            ch == '\\' -> sb.append("\\\\")
            ch < ' ' -> sb.append("\\u").append(ch.code.toString(16).padStart(4, '0'))
            else -> sb.append(ch)
        }
        sb.append('"')
    }

    override fun toString() = sb.toString()
}

fun json(block: JsonWriter.() -> Unit): String { val w = JsonWriter(); w.obj(block); return w.toString() }
