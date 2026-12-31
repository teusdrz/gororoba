@file:OptIn(kotlin.js.ExperimentalJsExport::class)
package br.com.gororoba.core

/** Porta de entrada para o app (TypeScript). O mesmo mundo do servidor, rodando no aparelho. */
@JsExport
@JsName("catalogJson")
fun catalogJson(): String = Catalog.toJson()

@JsExport
@JsName("mapJson")
fun mapJson(): String = City.map.toJson()

/** Caminho pelo mundo, para desenhar a trilha dourada: [x, y, x, y, ...]. */
@JsExport
@JsName("routeOf")
fun routeOf(x1: Double, y1: Double, x2: Double, y2: Double): DoubleArray { val w = City.map.walk(x1, y1, x2, y2, 400_000); val out = DoubleArray(w.size * 2); w.forEachIndexed { i, p -> out[i * 2] = p[0]; out[i * 2 + 1] = p[1] }; return out }

@JsExport
@JsName("noiseAt")
fun noiseAt(x: Double, y: Double, size: Double, s: Int): Double = City.map.noise(x, y, size, s)

/** Moedas e peças para turbinar uma arma que está neste nível. */
@JsExport
@JsName("precoTurbinar")
fun precoTurbinar(arma: String, nivel: Int): String { val w = Catalog.allWeaponById.getValue(arma); return json { n("coins", Rules.weaponUpCost(w, nivel)); key("parts"); obj { Rules.weaponUpParts(w, nivel).forEach { (k, q) -> n(k, q) } } } }

/** Partida sem internet (modo visitante e treino). */
@JsExport
class LocalWorld(id: String, name: String, nowMs: Double, seed: Int) {
    private val profile = Profile.fresh(id, name)
    private val world = World(nowMs.toLong(), seed)

    fun loadNumber(k: String, v: Double) { profile.nums[k] = v.toLong() }
    fun loadText(k: String, v: String) { profile.texts[k] = v }
    fun start() { world.join(profile) }
    fun command(cmd: String) = world.command(profile.id, cmd)
    fun tick(dt: Double, nowMs: Double) = world.tick(dt, nowMs.toLong())
    fun snapshot(dt: Double): String = world.snapshots(dt)[profile.id] ?: "{}"
    fun act(action: String, arg: String, arg2: String): String { val r = Rules.act(profile, action, arg, arg2); return json { b("ok", r.ok); s("message", r.message) } }
    fun profileJson(): String = profile.toJson()
    fun save(): String = json { key("n"); obj { profile.nums.forEach { (k, v) -> n(k, v) } }; key("s"); obj { profile.texts.forEach { (k, v) -> s(k, v) } } }
}
