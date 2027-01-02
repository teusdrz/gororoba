package br.com.gororoba.core

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sin
import kotlin.random.Random

const val DAY_MS = 3 * 60 * 60 * 1000L
/** 3 horas reais de dia, 3 de noite. */
fun isNight(now: Long) = (now / DAY_MS) % 2 == 1L

const val MAX_PLAYERS = 12
const val TERR_CELL = 400
private const val VIEW_X = 1250.0
private const val VIEW_Y = 1500.0
private const val BASE_R = 330.0
/** Quanto a comida do Chef aumenta cada pancada. */
private const val FURIA = 1.5
/** De quanto em quanto tempo (segundos) os chefões invadem a partida online. */
const val RAID_EVERY = 300.0
/** Nas salas todo mundo corre igual: nível e melhoria não decidem quem ganha. */
const val PASSO_DA_SALA = 345.0
private val FORA_DA_SALA = setOf("pvp", "duelo", "pw", "trip", "vem", "paz")

class Player(val p: Profile, var x: Double, var y: Double) {
    val id get() = p.id
    var z = 0.0; var level = 0
    /** Direção em radianos: 0 é direita, positivo é para baixo (na direção da câmera). */
    var prestigio = Prestigio.de(p.level); var ang = 0.6; var hp = p.maxHp(); var path: List<Waypoint> = emptyList(); var step = 0
    var moving = false; var climbing = false; var falling = false
    var target = 0; var aimHead = false; var cd = 0.0; var attackT = 0.0; var attacks = 0
    var dashT = 0.0; var dashCd = 0.0; var dashA = 0.0; var hurtT = 0.0; var dodged = false
    var downT = -1.0; var reviveT = 0.0
    val powerCd = doubleArrayOf(0.0, 0.0); var turbo = 0.0; var bubble = 0.0
    /** Segundos batendo mais forte (banquete do Chef) e segundos invisível (sombras do Ninja). */
    var furia = 0.0; var oculto = 0.0
    var combo = 0; var comboT = 0.0; var pvpTarget = ""; var pvpHead = false; var pvpCd = 0.0; var pvpKills = 0
    var chestT = 0.0; var chest = -1
    var emote = 0; var emoteT = 0.0
    var walked = 0.0; var lastRoof = -1; var calm = 0.0
    /** Segundos que faltam para a base voltar a curar depois de apanhar de outro jogador. */
    var duel = 0.0
    /** Tocou em um jogador: vai até ele. Andou para outro lado: ainda acerta quem está perto por 3 segundos e depois larga. */
    var chase = false; var pvpHold = 0.0
    val trail = ArrayList<DoubleArray>()
    var sentVersion = -1; var profileT = 0.0; var rosterDirty = true
    val alive get() = downT < 0
    /** Quem derrubou esta pessoa num duelo: não conta como ajuda para levantar. */
    var downBy = ""
    /** Caiu num duelo entre amigos: segundos até levantar sozinho, no mesmo lugar. */
    var levanta = 0.0
    /** O aparelho desta pessoa mostra desafio de duelo. Página antiga aberta não mostra. */
    var roda = false
    /** Parte quebrada da experiência a mais por jogar em bonde, guardada para a próxima. */
    var xpSolto = 0.0
    /** Modo paz: nenhum jogador machuca esta pessoa nem apanha dela. [pazAte]: depois de desligar, até quando ainda vale. [briga]: última vez que bateu ou apanhou de verdade. */
    var paz = false; var pazAte = 0.0; var briga = -1e9
    // Brincadeiras dos bairros (Brincadeiras.kt).
    var voo: Voo? = null; var leva = ""; var pedido: Pedido? = null; var linha: Linha? = null; val mole = DoubleArray(2); var passo = 0.0
    var festa = 0.0; var brabo = 0.0; var pula = 0.0; var amassado = 0.0; var tostado = 0.0; var bolsa = 90.0; val dicas = HashSet<String>()
    /** Desenho do mapa que o aparelho desta pessoa conhece; quem não avisa está com a página antiga aberta. */
    var mapa = 0; var avisoT = 8.0
    /** Segundos que faltam para terminar de cavar (caça ao tesouro). */
    var cava = 0.0
}

/** Variações que aparecem conforme o jogo avança. */
object Mod { const val NONE = 0; const val ARMOR = 1; const val FURY = 2; const val GIANT = 3 }

class Enemy(val id: Int, val k: EnemyKind, val lvl: Int, var x: Double, var y: Double, var level: Int, val skin: Int, val mod: Int = 0) {
    val size = if (mod == Mod.GIANT) 1.35 else if (k.brain == Brain.MINIBOSS) 1.18 else 1.0
    val height get() = k.height * size; val width get() = k.width * size
    var maxHp = k.hp * Balance.enemyHp(lvl) * (if (mod == Mod.GIANT) 2.3 else if (mod == Mod.FURY) 0.85 else 1.0); var hp = maxHp
    val dmg = k.damage * Balance.enemyDamage(lvl) * (if (mod == Mod.GIANT) 1.35 else 1.0)
    val speed = k.speed * Balance.enemySpeed(lvl) * (if (mod == Mod.FURY) 1.55 else if (mod == Mod.GIANT) 0.85 else 1.0)
    /** Capacete: segura pancada no corpo até levar dois golpes na cabeça. */
    var armor = if (mod == Mod.ARMOR) 2 else 0
    var z = 0.0; var ang = 1.5; var state = 0 // 0 anda, 1 prepara golpe, 2 investida, 3 tonto
    var t = 0.0; var cd = 0.6; var hurt = 0.0
    /** Desenho do poder que está prendendo este inimigo (ver Selo) e por quantos segundos. */
    var selo = Selo.NADA; var seloT = 0.0
    var frozen = 0.0; var resist = 0.0; var burn = 0.0; var burnDmg = 0.0; var kx = 0.0; var ky = 0.0
    var wander = 0.0; var wa = 0.0; var walking = false; var path: List<Waypoint> = emptyList(); var step = 0; var pathT = 0.0
    var lastHit = ""; var lastWeapon = ""; var tx = 0.0; var ty = 0.0; var plan = 0; var hordeId = 0; var climbing = false
    val dead get() = hp <= 0
    // Só para os chefões da invasão. iq vai de 1 a 10 e cresce a cada invasão; bite é quanto da vida da vítima um golpe tira.
    var wave = 0; var iq = 0; var bite = 0.0; var prey = ""; var special = 6.0; var chain = 0; var style: Raid? = null
    var guard = 0.0; var guardCd = 0.0; var took = 0.0; var hopCd = 0.0; var flee = 0.0; var healed = false; var calm = 9.0; var side = 1
}

class Shot(val id: Int, val kind: String, val owner: String, val weapon: String, var x: Double, var y: Double, var z: Double, var vx: Double, var vy: Double, var vz: Double, var life: Double, val dmg: Double, val aoe: Double, val fx: Effect, val head: Boolean, val target: Int, val bite: Double = 0.0) {
    val hit = HashSet<Int>(); var back = false; val g get() = kind == "lob" || kind == "elob"
}
class Pickup(val id: Int, val kind: String, var x: Double, var y: Double, var z: Double, val floor: Double, var vx: Double, var vy: Double, var vz: Double, var life: Double)
class Survivor(val id: Int, val skin: Int, var x: Double, var y: Double, var z: Double, var leader: String?)
class Decoy(val owner: String, val x: Double, val y: Double, val z: Double, var life: Double)
/** Nuvem de mofo de um chefão: machuca quem fica dentro. */
class Cloud(val kind: String, val x: Double, val y: Double, val z: Double, val r: Double, var life: Double, val bite: Double, var tick: Double = 0.5)
/** Poder em andamento. As ações dele acontecem na hora marcada, mesmo que a pessoa já tenha andado. */
class Magia(val pl: Player, val pw: Power, val nivel: Int, val mul: Double, val x: Double, val y: Double, val z: Double, val ang: Double, val tx: Double, val ty: Double) {
    var t = 0.0; val feitas = IntArray(pw.acoes.size); val avisos = IntArray(pw.acoes.size)
    /** Onde cai cada golpe que escolhe um inimigo por vez, e quem já apanhou do golpe que corre. */
    val pontos = HashMap<Int, DoubleArray>(); val tocados = HashSet<Int>()
}

/**
 * Curva de dificuldade. A ideia: quem investe nas melhorias sente que ficou forte,
 * quem só avança sente o aperto, e ninguém bate em um muro.
 * Os números foram ajustados com a simulação de GameTest.equilibrio().
 */
object Balance {
    fun enemyHp(l: Int) = (1 + 0.20 * (l - 1)) * 1.018.pow((l - 1).coerceAtMost(100).toDouble())
    fun enemyDamage(l: Int) = 1.1 + 0.12 * (l - 1)
    fun enemySpeed(l: Int) = min(1.4, 1.05 + 0.012 * (l - 1))
    /** Chance de vir um inimigo especial. Começa no nível 4 e para em 40%. */
    fun special(l: Int) = ((l - 3) * 0.024).coerceIn(0.0, 0.40)
    /** Quantos inimigos cercam um jogador. */
    fun crowd(l: Int, tide: Double, night: Boolean) = ((5.0 + 4.0 * tide + min(5.0, l * 0.18)) * (if (night) 1.25 else 1.0)).toInt()

    // ---------- invasão dos chefões ----------
    /** Sozinho enfrenta 1, de 2 a 3 pessoas enfrentam 2, e daí em diante entra mais um a cada 3 pessoas. */
    fun raidCount(players: Int) = if (players <= 1) 1 else 1 + (players + 2) / 3
    /** Segundos de pancada sem errar que o chefão aguenta de quem está na sala: dobra a cada 3 ou 4 invasões e para de crescer na 14ª. */
    fun raidHp(wave: Int) = 32.0 * 1.22.pow((wave - 1).coerceIn(0, 13))
    /** Fração da vida da vítima que um golpe tira. Vale igual para nível 1 e nível 500. */
    fun raidBite(wave: Int) = min(0.42, 0.12 + 0.025 * (wave - 1))
    /** Esperteza de 1 a 10. Quem é de nível muito alto já encontra chefões mais espertos. */
    fun raidIq(wave: Int, level: Int) = (wave + level / 60).coerceIn(1, 10)
}

/**
 * Um mundo com até 12 jogadores. É "autoritativo": o app só manda intenções (toquei aqui,
 * bate nesse) e quem decide dano, moeda e item é esta classe, rodando no servidor.
 */
class World(var now: Long, seed: Int = 1, private val online: Boolean = false, dinamica: String = "") {
    val map = City.map
    /** Nulo no mundo aberto. Numa sala só existe a dinâmica dela: sem zumbi, chefão, baú, poder, duelo nem missão. */
    internal val sala = Salas.de(dinamica)
    val dinamica get() = sala?.tipo ?: ""
    private val r = Random(seed)
    val players = LinkedHashMap<String, Player>()
    val enemies = ArrayList<Enemy>(); val shots = ArrayList<Shot>(); val pickups = ArrayList<Pickup>()
    val survivors = ArrayList<Survivor>(); val decoys = ArrayList<Decoy>(); val magias = ArrayList<Magia>(); val clouds = ArrayList<Cloud>()
    private val chestReady = DoubleArray(map.chests.size)
    private var ids = 1
    internal fun next() = ids++
    var clock = 0.0
    private var spawnT = 0.0; private var miniBossT = 150.0; private var bossT = 420.0; private var hordeT = 240.0
    private var raidT = RAID_EVERY; var raidWave = 0; private val raidSeen = ArrayList<String>()
    var horde: Horde? = null
    /** Mensagens de domínio para o servidor publicar. */
    val outbox = ArrayList<Triple<String, String, String>>()
    // Território: cada célula de 400×400 pode pertencer a um jogador.
    private val terrCols = MAP_W / TERR_CELL + 1
    private val terrRows = MAP_H / TERR_CELL + 1
    val territory = HashMap<Int, String>()

    internal val brinca = Brincadeiras(this, Random(seed + 7))
    internal val eventos = Eventos(this, Random(seed + 11))
    internal val duelos = Duelos(this)
    internal val grupos = Grupos(this)
    internal val parceria = Parceria(this)
    /** O servidor vai dizer já já quem são os amigos de [id]. Até lá, ninguém machuca essa pessoa nem apanha dela. */
    fun confereAmigos(id: String) = duelos.confere(id)
    fun amigosDe(id: String, amigos: Set<String>) = duelos.conta(id, amigos)
    /** O servidor diz em que bonde [id] está e com qual cor aparece. [grupo] vazio: em nenhum. */
    fun bonde(id: String, grupo: String, cor: Int) = duelos.bonde(id, grupo, cor)
    /** Segundos até os chefões invadirem; negativo quando não há invasão nesta partida. */
    internal fun invasaoEm() = if (online) raidT else -1.0

    class Horde(val id: Int, val x: Double, val y: Double, var wave: Int, var left: Int, val here: MutableSet<String> = HashSet())
    private class Ev(val x: Double, val y: Double, val to: String?, val write: JsonWriter.() -> Unit)
    private val events = ArrayList<Ev>()
    internal fun ev(x: Double, y: Double, to: String? = null, write: JsonWriter.() -> Unit) { events += Ev(x, y, to, write) }
    internal fun toast(to: String, kind: String, text: String, extra: String = "") = ev(0.0, 0.0, to) { v("msg"); v(kind); v(text); v(extra) }
    private fun dist(ax: Double, ay: Double, bx: Double, by: Double) = hypot(ax - bx, ay - by)
    private fun away(from: Double, to: Double): Double { var d = to - from; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d }

    // ---------- entrada e saída ----------

    /** [near]: quem chamou. Se estiver aqui, a pessoa desce de paraquedas do lado. */
    fun join(p: Profile, near: String = ""): Boolean {
        if (players.containsKey(p.id)) return true
        if (players.size >= MAX_PLAYERS) return false
        val base = map.bases[p["lastBase"].toInt().coerceIn(0, map.bases.size - 1)]
        val pl = sala?.pontos("chegada")?.first()?.let { c -> val a = r.nextDouble() * 2 * PI; val d = c.r * kotlin.math.sqrt(r.nextDouble()); val q = map.free(c.x + cos(a) * d, c.y + sin(a) * d * 0.7); Player(p, q[0], q[1]) } ?: Player(p, base.x + r.nextInt(-90, 110), base.y + r.nextInt(60, 170))
        pl.paz = online && sala == null && p["paz"] == 1L; players[p.id] = pl; players[near]?.let { if (it !== pl) brinca.desce(pl, it.x, it.y) }
        ev(pl.x, pl.y) { v("join"); v(p.id); v(p.name) }
        return true
    }
    fun leave(id: String): Profile? {
        val pl = players.remove(id) ?: return null; duelos.saiu(id); grupos.saiu(id); parceria.para(id)
        survivors.forEach { if (it.leader == id) { it.leader = null } }
        for (o in players.values) toast(o.id, "left", pl.p.name)
        return pl.p
    }

    // ---------- comandos do jogador ----------

    /** `mv:x:y[:z]`, `atk:id:cabeça`, `dash:dx:dy`, `pw:0|1`, `emo:n`, `trip:base`, `pvp:id:cabeça`, `duelo:id[:1|0]`, `ponto:x:y`, `toca:id`, `segue[:id]`, `paz:1|0`. Entrada inválida é ignorada. */
    fun command(id: String, cmd: String) {
        val pl = players[id] ?: return
        if (cmd.length > 64) return
        val a = cmd.split(':')
        if (a[0] == "emo") { pl.emote = (a.getOrNull(1)?.toIntOrNull() ?: return).coerceIn(1, 8); pl.emoteT = 2.6; return }
        if (!pl.alive || sala != null && a[0] in FORA_DA_SALA) return
        when (a[0]) {
            "mv" -> { val x = num(a, 1) ?: return; val y = num(a, 2) ?: return; val z = num(a, 3) ?: 0.0; parceria.para(id)
                pl.target = 0; if (pl.pvpTarget.isNotEmpty()) { pl.chase = false; pl.pvpHold = min(pl.pvpHold, 3.0) }; limita(x, y).let { goTo(pl, it[0], it[1], if (sala != null) 0.0 else z) } }
            "atk" -> {
                val e = enemies.firstOrNull { it.id == a.getOrNull(1)?.toIntOrNull() } ?: return
                // Tocar rápido no inimigo acelera o golpe: é aqui que mora a habilidade.
                if (pl.target == e.id) pl.cd -= 0.07
                pl.target = e.id; pl.aimHead = a.getOrNull(2) == "1"; pl.pvpTarget = ""
            }
            "dash" -> if (pl.dashCd <= 0 && !pl.climbing && !pl.falling) {
                val dx = num(a, 1) ?: return; val dy = num(a, 2) ?: 0.0; if (abs(dx) + abs(dy) < 0.01) return
                pl.dashA = atan2(dy, dx); pl.ang = pl.dashA; pl.dashT = 0.24; pl.dashCd = 1.1; pl.dodged = false; pl.path = emptyList(); pl.moving = false
                ev(pl.x, pl.y) { v("dash"); v(pl.id) }
            }
            "pvp" -> {
                val target = players[a.getOrNull(1) ?: return]
                if (target == null || target === pl || !target.alive) return
                if (duelos.golpe(pl, target) == Golpe.NAO) return duelos.explica(pl, target)
                parceria.para(id); pl.pvpTarget = target.id; pl.pvpHead = a.getOrNull(2) == "1"; pl.target = 0; pl.chase = true; pl.pvpHold = 1e9
            }
            "duelo" -> { val o = a.getOrNull(1) ?: return; when (a.getOrNull(2)) { null -> duelos.desafia(pl, o); "1" -> duelos.responde(pl, o, true); else -> duelos.responde(pl, o, false) } }
            "roda" -> pl.roda = true
            "toca" -> parceria.toca(pl, a.getOrNull(1) ?: return)
            "segue" -> if (a.getOrNull(1).isNullOrEmpty()) parceria.para(id) else parceria.comeca(pl, a[1])
            "paz" -> if (online) duelos.paz(pl, a.getOrNull(1) == "1")
            "ponto" -> grupos.marca(pl, num(a, 1) ?: return, num(a, 2) ?: return)
            "usa" -> brinca.usa(pl)
            "vem" -> { parceria.para(id); eventos.vem(pl) }
            "mapa" -> pl.mapa = a.getOrNull(1)?.toIntOrNull() ?: 0
            "pw" -> usePower(pl, if (a.getOrNull(1) == "1") 1 else 0)
            "trip" -> {
                val b = map.bases.getOrNull(a.getOrNull(1)?.toIntOrNull() ?: return) ?: return
                if (pl.p["base:${b.id}"] == 0L) return toast(id, "no", "Chegue lá a pé primeiro")
                if (enemies.any { !it.dead && dist(it.x, it.y, pl.x, pl.y) < 420 }) return toast(id, "no", "Tem inimigo por perto!")
                survivors.forEach { if (it.leader == id) { it.x = b.x; it.y = b.y + 120; it.z = 0.0 } }
                teleport(pl, b); ev(pl.x, pl.y) { v("trip"); v(id) }
            }
        }
    }
    private fun teleport(pl: Player, b: Base) { parceria.para(pl.id); pl.x = b.x + 20; pl.y = b.y + 110; pl.z = 0.0; pl.level = 0; pl.path = emptyList(); pl.moving = false; pl.climbing = false; pl.falling = false; pl.voo = null; pl.linha = null; pl.trail.clear() }
    /** Ninguém sai da cidade andando, e quem está numa sala não sai dela. */
    internal fun limita(x: Double, y: Double) = if (sala != null) doubleArrayOf(x.coerceIn(sala.x1 + 60, sala.x2 - 60), y.coerceIn(sala.y1 + 60, sala.y2 - 60)) else doubleArrayOf(x.coerceIn(60.0, map.width - 60), y.coerceIn(60.0, map.height - 60))
    private fun num(a: List<String>, i: Int) = a.getOrNull(i)?.toDoubleOrNull()?.takeIf { !it.isNaN() && !it.isInfinite() }

    internal fun goTo(pl: Player, x: Double, y: Double, z: Double) {
        val lv = map.levelAt(x, y, z)
        if (pl.climbing || pl.falling) {
            // No meio da escada: termina o trecho atual e segue dali.
            val cur = pl.path.getOrNull(pl.step) ?: return
            pl.path = listOf(cur) + map.path(cur.level, cur.x, cur.y, lv, x, y); pl.step = 0; return
        }
        val w = map.path(pl.level, pl.x, pl.y, lv, x, y)
        if (w.isNotEmpty()) { pl.path = w; pl.step = 0; pl.moving = true }
    }

    // ---------- relógio do mundo ----------

    fun tick(dt: Double, nowMs: Long) {
        now = nowMs; clock += dt
        for (pl in players.values) stepPlayer(pl, dt)
        for (i in enemies.indices) stepEnemy(enemies[i], dt)
        separate()
        stepShots(dt); stepMagias(dt); stepClouds(dt); stepPickups(dt); stepSurvivors(dt)
        decoys.forEach { it.life -= dt }; decoys.removeAll { it.life <= 0 }
        enemies.removeAll { it.dead || (it.k.brain != Brain.BOSS && it.k.brain != Brain.FUJAO && players.values.none { p -> dist(p.x, p.y, it.x, it.y) < 2100 }) }
        if (sala == null) director(dt); duelos.tick(dt); grupos.tick(); parceria.tick(); brinca.tick(dt); eventos.tick(dt); eventos.adeus(dt)
        // Território de quem saiu decai devagar.
        if (clock.toLong() % 10 == 0L && territory.isNotEmpty()) { val present = players.keys; val iter = territory.entries.iterator(); var rem = 0; while (iter.hasNext() && rem < 3) { val (_, o) = iter.next(); if (o !in present) { iter.remove(); rem++ } } }
    }

    // ---------- jogador ----------

    private fun stepPlayer(pl: Player, dt: Double) {
        val p = pl.p
        pl.cd -= dt; pl.attackT -= dt; pl.dashCd -= dt; pl.hurtT -= dt; pl.turbo -= dt; pl.bubble -= dt; pl.furia -= dt; pl.oculto -= dt; pl.emoteT -= dt; pl.calm += dt; pl.pvpCd -= dt; pl.duel -= dt; pl.pvpHold -= dt
        for (i in 0..1) pl.powerCd[i] = max(0.0, pl.powerCd[i] - dt)
        brinca.jogador(pl, dt)
        // Página aberta desde antes do mapa novo: os lugares não batem mais.
        if (online && pl.mapa < Mundo.VERSAO) { pl.avisoT -= dt; if (pl.avisoT <= 0) { pl.avisoT = 40.0; toast(p.id, "no", "O mapa mudou! Recarregue a página para ver tudo no lugar") } }
        if (pl.combo > 0) { pl.comboT -= dt; if (pl.comboT <= 0) pl.combo = 0 }
        if (pl.levanta > 0) { pl.levanta -= dt; if (pl.levanta <= 0) { pl.levanta = 0.0; pl.downT = -1.0; pl.hp = p.maxHp(); pl.bubble = 2.0; ev(pl.x, pl.y) { v("revive"); v(pl.id); v(pl.id) } }; return }
        if (!pl.alive) {
            pl.downT += dt
            val perto = players.values.filter { it !== pl && it.alive && it.id != pl.downBy && dist(it.x, it.y, pl.x, pl.y) < 105 && abs(it.z - pl.z) < 40 }
            // Quem é do bonde levanta o outro na metade do tempo.
            val helper = perto.firstOrNull { grupos.juntos(it.id, pl.id) } ?: perto.firstOrNull()
            if (helper != null) {
                pl.reviveT += if (grupos.juntos(helper.id, pl.id)) dt * Grupos.LEVANTA else dt
                if (pl.reviveT >= 1.6) {
                    pl.downT = -1.0; pl.hp = p.maxHp() * 0.6; pl.bubble = 1.5
                    helper.p.add("stat:levantadas", 1); helper.p.earn(3, "ajuda")
                    ev(pl.x, pl.y) { v("revive"); v(pl.id); v(helper.id) }
                    return
                }
            } else pl.reviveT = max(0.0, pl.reviveT - dt)
            if (pl.downT > 6 && helper == null) {
                val b = map.bases.filter { p["base:${it.id}"] > 0 }.minByOrNull { dist(it.x, it.y, pl.x, pl.y) } ?: map.bases[0]
                teleport(pl, b); pl.downT = -1.0; pl.hp = p.maxHp(); pl.bubble = 2.0; pl.duel = 0.0
                ev(pl.x, pl.y) { v("trip"); v(pl.id) }
            }
            return
        }
        val bx = pl.x; val by = pl.y
        parceria.anda(pl, dt); val speed = parceria.passo(pl, if (sala != null) PASSO_DA_SALA else p.speed() * (if (pl.turbo > 0) 1.55 else 1.0))
        if (!brinca.voa(pl, dt)) {
            if (pl.dashT > 0) { pl.dashT -= dt; shove(pl, cos(pl.dashA) * 980 * dt, sin(pl.dashA) * 980 * dt) } else follow(pl, speed, dt)
            brinca.chao(pl, bx, by, dt); if (sala != null) pega(pl) else { fight(pl); fightPvp(pl) }
        }

        pl.walked += dist(pl.x, pl.y, bx, by)
        if (pl.walked > 100) { p.add("stat:metros", (pl.walked / 100).toLong()); pl.walked %= 100.0 }
        if (pl.trail.isEmpty() || dist(pl.trail.last()[0], pl.trail.last()[1], pl.x, pl.y) + abs(pl.trail.last()[2] - pl.z) > 18) { pl.trail.add(doubleArrayOf(pl.x, pl.y, pl.z)); if (pl.trail.size > 60) pl.trail.removeAt(0) }

        if (sala != null) { if (pl.hp < p.maxHp()) pl.hp = min(p.maxHp(), pl.hp + p.maxHp() * 0.16 * dt); return }
        val d = map.districtAt(pl.x, pl.y)
        if (p["dist:$d"] == 0L) { p["dist:$d"] = 1; p.add("stat:bairros", 1); p.earn(5, "bairro"); toast(p.id, "place", map.districts[d].name) }
        story(pl, "district", "$d", 1)
        val base = map.nearestBase(pl.x, pl.y)
        if (pl.level == 0 && dist(base.x, base.y, pl.x, pl.y) < BASE_R) {
            if (p["base:${base.id}"] == 0L) { p["base:${base.id}"] = 1; toast(p.id, "base", base.name) }
            p["lastBase"] = base.id.toLong()
            // Em duelo a base não cura: senão ninguém consegue derrubar ninguém perto dela.
            if (pl.hp < p.maxHp() && pl.duel <= 0) pl.hp = min(p.maxHp(), pl.hp + p.maxHp() * 0.16 * dt)
        } else if (pl.calm > 7 && pl.hp < p.maxHp() * 0.6) pl.hp += p.maxHp() * 0.025 * dt // fôlego: só depois de 7 s sem apanhar, e só até 60%
        if (pl.level > 0 && !pl.climbing && !pl.falling && pl.lastRoof != pl.level) {
            pl.lastRoof = pl.level
            if (p["roof:${pl.level}"] == 0L) { p["roof:${pl.level}"] = 1; p.add("stat:telhados", 1); p.earn(2, "telhado"); ev(pl.x, pl.y, p.id) { v("coin"); v(2); v(pl.x); v(pl.y); v(pl.z + 120) } }
            fire(pl, "roof", "", 1)
        }
        chests(pl, dt)
    }

    /** Empurra respeitando paredes, água e a beirada do telhado. */
    internal fun shove(pl: Player, dx: Double, dy: Double) {
        if (pl.level > 0) { val c = map.clampRoof(pl.level, pl.x + dx, pl.y + dy); pl.x = c[0]; pl.y = c[1]; return }
        if (!map.isBlocked(pl.x + dx, pl.y + dy)) { pl.x += dx; pl.y += dy } else if (!map.isBlocked(pl.x + dx, pl.y)) pl.x += dx else if (!map.isBlocked(pl.x, pl.y + dy)) pl.y += dy
    }

    private fun follow(pl: Player, speed: Double, dt: Double) {
        if (!pl.moving) return
        var left = dt
        while (left > 1e-6 && pl.step < pl.path.size) {
            val w = pl.path[pl.step]; val dx = w.x - pl.x; val dy = w.y - pl.y; val dz = w.z - pl.z
            pl.climbing = w.move == Move.LADDER; pl.falling = w.move == Move.DROP
            val v = when (w.move) { Move.LADDER -> speed * 1.1; Move.DROP -> 760.0; else -> speed }
            val len = kotlin.math.sqrt(dx * dx + dy * dy + dz * dz); val s = v * left
            if (w.move == Move.WALK && hypot(dx, dy) > 3) pl.ang = atan2(dy, dx) else if (w.move == Move.LADDER) pl.ang = -PI / 2
            if (s >= len) { left -= len / v; pl.x = w.x; pl.y = w.y; pl.z = w.z; pl.level = w.level; pl.climbing = false; pl.falling = false; pl.step++ }
            else { pl.x += dx / len * s; pl.y += dy / len * s; pl.z += dz / len * s; left = 0.0 }
        }
        if (pl.step >= pl.path.size) { pl.moving = false; pl.climbing = false; pl.falling = false }
    }

    private fun reach(w: Weapon, e: Enemy) = w.range + (if (w.kind == WeaponKind.MELEE) e.width * 0.4 else 0.0)
    private fun tall(w: Weapon) = when (w.kind) { WeaponKind.MELEE, WeaponKind.SPIN -> 95.0; WeaponKind.BEAM, WeaponKind.SPREAD -> 120.0; else -> 420.0 }
    private fun inRange(pl: Player, e: Enemy, w: Weapon) = dist(e.x, e.y, pl.x, pl.y) <= reach(w, e) && abs(e.z - pl.z) <= tall(w)
    private fun facing(pl: Player, e: Enemy, half: Double) = abs(away(pl.ang, atan2(e.y - pl.y, e.x - pl.x))) < half || dist(e.x, e.y, pl.x, pl.y) < 60
    /** Na sala do pega-ladrão: toca no larápio e a pessoa corre atrás; chegou perto, pega sozinha. */
    private fun pega(pl: Player) {
        if (pl.target != 0 && pl.dashT <= 0) { val t = enemies.firstOrNull { it.id == pl.target && !it.dead }; if (t == null) pl.target = 0 else if (!pl.moving || pl.step >= pl.path.size - 1) { if (map.clear(pl.x, pl.y, t.x, t.y)) { pl.path = listOf(Waypoint(t.x, t.y, 0.0, Move.WALK, 0)); pl.step = 0; pl.moving = true } else goTo(pl, t.x, t.y, 0.0) } }
        if (pl.dashT <= 0.1 && pl.attackT <= 0 && eventos.pega(pl)) { pl.attackT = 0.28; pl.attacks++ }
    }

    /** Distância do inimigo até a linha do raio. */
    private fun offLine(pl: Player, e: Enemy): Double { val dx = e.x - pl.x; val dy = e.y - pl.y; val along = dx * cos(pl.ang) + dy * sin(pl.ang); return if (along < -30) 1e9 else abs(-dx * sin(pl.ang) + dy * cos(pl.ang)) }

    /** Ataque automático: quem está ao alcance apanha. Tocar escolhe o alvo e mira na cabeça. */
    private fun fight(pl: Player) {
        val w = pl.p.weapon()
        var t = if (pl.target != 0) enemies.firstOrNull { it.id == pl.target && !it.dead } else null
        if (t == null && pl.target != 0) { pl.target = 0; pl.aimHead = false }
        if (t != null && !inRange(pl, t, w)) {
            if (!pl.climbing && !pl.falling && pl.dashT <= 0) {
                if (t.level == pl.level && (pl.level > 0 || map.clear(pl.x, pl.y, t.x, t.y))) {
                    val a = atan2(pl.y - t.y, pl.x - t.x); val s = reach(w, t) * 0.8
                    pl.path = listOf(Waypoint(t.x + cos(a) * s, t.y + sin(a) * s, pl.z, Move.WALK, pl.level)); pl.step = 0; pl.moving = true
                } else if (!pl.moving) goTo(pl, t.x, t.y, map.heightOf(t.level))
            }
            t = null
        } else if (t != null && pl.moving && w.kind != WeaponKind.SPIN && !pl.climbing && !pl.falling) pl.moving = false
        // no meio de uma brincadeira só briga quem escolhe um alvo: as mãos ficam livres para jogar
        if (t == null && !brinca.emPaz(pl)) t = enemies.filter { !it.dead && inRange(pl, it, w) }.minByOrNull { dist(it.x, it.y, pl.x, pl.y) }
        if (t == null || pl.cd > 0 || pl.climbing || pl.falling || pl.dashT > 0) return
        val head = pl.aimHead && t.id == pl.target
        pl.ang = atan2(t.y - pl.y, t.x - pl.x)
        pl.cd = w.cooldown / (if (pl.turbo > 0) 1.7 else 1.0)
        pl.attackT = min(0.28, w.cooldown); pl.attacks++
        val dmg = pl.p.weaponDamage(w) * (if (pl.furia > 0) FURIA else 1.0); val aimZ = t.z + t.height * (if (head) 0.85 else 0.5)
        ev(pl.x, pl.y) { v("atk"); v(pl.id); v(w.id); v(t.x); v(t.y); v(aimZ) }
        val hx = pl.x + cos(pl.ang) * 40; val hy = pl.y + sin(pl.ang) * 40; val hz = pl.z + 58
        when (w.kind) {
            WeaponKind.MELEE -> {
                strike(pl, t, dmg, head, w)
                val extra = if (w.aoe > 0) w.aoe else 62.0
                near(t.x, t.y, t.z, extra).filter { it !== t }.take(if (w.aoe > 0) 12 else 2).forEach { strike(pl, it, dmg * (if (w.aoe > 0) 0.7 else 0.45), false, w) }
            }
            WeaponKind.SPIN -> near(pl.x, pl.y, pl.z, w.aoe).forEach { strike(pl, it, dmg, head && it === t, w) }
            WeaponKind.SPREAD -> enemies.filter { !it.dead && inRange(pl, it, w) && facing(pl, it, 0.62) }.take(8).forEach { strike(pl, it, dmg * (1.15 - 0.5 * dist(it.x, it.y, pl.x, pl.y) / w.range), head && it === t, w) }
            WeaponKind.BEAM -> enemies.filter { !it.dead && inRange(pl, it, w) && offLine(pl, it) < 46 + it.width * 0.4 }.forEach { strike(pl, it, dmg, head && it === t, w) }
            WeaponKind.SHOT, WeaponKind.BOOMERANG -> {
                val d = max(1.0, dist(t.x, t.y, hx, hy)); val v = if (w.kind == WeaponKind.SHOT) 1150.0 else 820.0
                shots += Shot(next(), if (w.kind == WeaponKind.SHOT) "shot" else "boom", pl.id, w.id, hx, hy, hz, (t.x - hx) / d * v, (t.y - hy) / d * v, (aimZ - hz) / d * v, if (w.kind == WeaponKind.SHOT) 0.7 else w.range / v + 0.08, dmg, 0.0, w.effect, head, t.id)
            }
            WeaponKind.LOB -> { val time = 0.62; val g = 1900.0
                shots += Shot(next(), "lob", pl.id, w.id, hx, hy, hz, (t.x - hx) / time, (t.y - hy) / time, (t.z + 20 - hz) / time + g * time / 2, time, dmg, w.aoe, w.effect, head, t.id) }
        }
    }

    /** PvP: jogador pode bater em outro jogador e derrubar. O dano é menor do que contra inimigos. */
    private fun fightPvp(pl: Player) {
        val tid = pl.pvpTarget; if (tid.isEmpty()) return
        val target = players[tid]; if (target == null || target === pl || !target.alive || pl.pvpHold <= 0) { pl.pvpTarget = ""; return }
        val golpe = duelos.golpe(pl, target); if (golpe == Golpe.NAO) { pl.pvpTarget = ""; return duelos.explica(pl, target) }
        val w = pl.p.weapon(); val d2 = dist(pl.x, pl.y, target.x, target.y); val free = !pl.climbing && !pl.falling && pl.dashT <= 0
        if (d2 > w.range + 60 || abs(pl.z - target.z) > 130) {
            if (!pl.chase || !free) return
            if (target.level == pl.level && (pl.level > 0 || map.clear(pl.x, pl.y, target.x, target.y))) {
                val a = atan2(pl.y - target.y, pl.x - target.x); val s = (w.range + 60) * 0.8
                pl.path = listOf(Waypoint(target.x + cos(a) * s, target.y + sin(a) * s, pl.z, Move.WALK, pl.level)); pl.step = 0; pl.moving = true
            } else if (!pl.moving) goTo(pl, target.x, target.y, map.heightOf(target.level))
            return
        }
        if (pl.chase && pl.moving && free) pl.moving = false
        if (pl.pvpCd > 0) return
        pl.pvpCd = w.cooldown * 1.4 // PvP is slower than PvE
        if (golpe == Golpe.LIVRE) duelos.brigou(pl, target)
        pl.ang = atan2(target.y - pl.y, target.x - pl.x)
        pl.attackT = min(0.28, w.cooldown); pl.attacks++
        val head = pl.pvpHead && d2 < 150
        val base = pl.p.weaponDamage(w) * 0.35 // PvP deals 35% damage
        val crit = r.nextDouble() < pl.p.crit()
        var dmg = base * (0.92 + r.nextDouble() * 0.16)
        if (head) dmg *= 1.5
        if (crit) dmg *= 1.5
        if (golpe == Golpe.DUELO) dmg = min(dmg, target.p.maxHp() * Duelos.TETO * pl.pvpCd * (if (head) 1.5 else 1.0))
        if (target.dashT > 0) { target.dodged = true; ev(target.x, target.y) { v("dodge"); v(target.x); v(target.y); v(target.z) }; return }
        if (target.bubble > 0 || target.oculto > 0 || target.voo != null) { ev(pl.x, pl.y) { v("atk"); v(pl.id); v(w.id); v(target.x); v(target.y); v(target.z + 50) }; return }
        if (golpe == Golpe.COROA) { brinca.tomaCoroa(pl, target); pl.pvpTarget = ""; ev(pl.x, pl.y) { v("atk"); v(pl.id); v(w.id); v(target.x); v(target.y); v(target.z + 50) }; return }
        if (golpe == Golpe.LIVRE) brinca.bateu(pl, target)
        target.hp -= dmg; target.hurtT = 0.18; target.calm = 0.0; target.duel = 6.0
        val push = 160.0; val a = atan2(target.y - pl.y, target.x - pl.x)
        // knockback: push the target using shove
        val pushX = cos(a) * push; val pushY = sin(a) * push
        if (target.level == 0 && !target.climbing && !target.falling) {
            if (!map.isBlocked(target.x + pushX * 0.02, target.y + pushY * 0.02)) { target.x += pushX * 0.02; target.y += pushY * 0.02 }
        }
        ev(target.x, target.y) { v("ouch"); v(target.id); v(dmg.toInt().coerceAtLeast(1)); v(target.x); v(target.y); v(target.z) }
        ev(pl.x, pl.y) { v("atk"); v(pl.id); v(w.id); v(target.x); v(target.y); v(target.z + 50) }
        if (target.hp <= 0 && golpe == Golpe.DUELO) return duelos.venceu(pl, target)
        if (target.hp <= 0) {
            pl.pvpKills++; pl.pvpTarget = ""; breakTerritory(target.x, target.y, target.id)
            ev(pl.x, pl.y) { v("conquest"); v(pl.id); v(target.id) }
            fall(target); target.downBy = pl.id
            for (o in players.values) toast(o.id, "duel", when (o) { pl -> "Você derrubou ${target.p.name}!"; target -> "${pl.p.name} derrubou você!"; else -> "${pl.p.name} derrubou ${target.p.name}" })
        }
    }

    // ---------- território ----------
    private fun claimTerritory(x: Double, y: Double, id: String) {
        val pl = players[id] ?: return; if (pl.pvpKills < 1) return
        val cx = (x / TERR_CELL).toInt(); val cy = (y / TERR_CELL).toInt()
        for (dy in -1..1) for (dx in -1..1) { val nx = cx + dx; val ny = cy + dy
            if (nx < 0 || ny < 0 || nx >= terrCols || ny >= terrRows) continue
            val idx = ny * terrCols + nx; val owner = territory[idx]
            if (owner == null || owner == id) territory[idx] = id
        }
    }
    private fun breakTerritory(x: Double, y: Double, victimId: String) {
        val cx = (x / TERR_CELL).toInt(); val cy = (y / TERR_CELL).toInt()
        for (dy in -5..5) for (dx in -5..5) { val nx = cx + dx; val ny = cy + dy
            if (nx < 0 || ny < 0 || nx >= terrCols || ny >= terrRows) continue
            val idx = ny * terrCols + nx; if (territory[idx] == victimId) territory.remove(idx)
        }
    }

    private fun near(x: Double, y: Double, z: Double, rad: Double) = enemies.filter { !it.dead && dist(it.x, it.y, x, y) < rad + it.width * 0.4 && abs(it.z - z) < 130 }

    private fun strike(pl: Player, e: Enemy, base: Double, head: Boolean, w: Weapon?) {
        if (e.dead || eventos.acertou(pl, e)) return
        pl.brabo = 4.0
        val crit = r.nextDouble() < pl.p.crit()
        var d = base * (0.92 + r.nextDouble() * 0.16); var block = false
        if (e.armor > 0) { if (head) { e.armor--; if (e.armor == 0) ev(e.x, e.y) { v("crack"); v(e.x); v(e.y); v(e.z + e.height) } } else { d *= 0.42; block = true } }
        if (head) d *= 2.0
        if (crit) d *= 2.0
        // Chefão em defesa: o corpo quase não sente. Acertar a cabeça abre a guarda mais cedo.
        if (e.guard > 0) { d *= if (head) 0.5 else 0.2; if (head) e.guard -= 0.35; block = true }
        if (e.k.raid != null) { e.took += d; e.calm = 0.0 }
        e.hp -= d; e.hurt = 0.16; e.lastHit = pl.id; e.lastWeapon = w?.id ?: ""; pl.calm = 0.0
        val big = e.k.brain == Brain.BOSS || e.k.brain == Brain.MINIBOSS || e.k.brain == Brain.TANK || e.mod == Mod.GIANT
        val a = atan2(e.y - pl.y, e.x - pl.x); val push = if (big) 40.0 else if (w?.id == "bumbo") 520.0 else 190.0; e.kx = cos(a) * push; e.ky = sin(a) * push
        if (!big && e.state == 1 && r.nextInt(3) == 0) { e.state = 0; e.cd = 0.5 }
        when (w?.effect) {
            Effect.FIRE -> { e.burn = 2.4; e.burnDmg = base * 0.22 }
            Effect.ICE -> stun(e, if (big) 0.4 else 1.3)
            Effect.GOO -> stun(e, if (big) 0.25 else 0.6)
            Effect.SHOCK -> near(e.x, e.y, e.z, 170.0).firstOrNull { it !== e && it.k.brain != Brain.FUJAO }?.let { o -> o.hp -= d * 0.4; o.hurt = 0.16; o.lastHit = pl.id; o.lastWeapon = w.id; ev(e.x, e.y) { v("zap"); v(e.x); v(e.y); v(e.z + 50); v(o.x); v(o.y); v(o.z + 50) }; if (o.dead) kill(pl, o) }
            else -> {}
        }
        if (head) { pl.p.add("stat:cabeca", 1); fire(pl, "head", "", 1) }
        ev(e.x, e.y) { v("hit"); v(e.id); v(d.toInt().coerceAtLeast(1)); v((if (head) 1 else 0) + (if (crit) 2 else 0) + (if (block) 8 else 0)); v(e.x); v(e.y); v(e.z + e.height); v(if (e.k.zombie) 1 else 0) }
        if (e.dead) kill(pl, e)
    }

    /** Depois de travado, o inimigo fica um tempo imune: arma rápida não congela ninguém para sempre. */
    /** Dano de armadilha do mapa: conta para quem está por perto. */
    internal fun machuca(pl: Player, e: Enemy, dano: Double) { val paz = pl.brabo; strike(pl, e, dano, false, null); pl.brabo = paz }
    private fun stun(e: Enemy, t: Double) { if (e.resist <= 0) { val q = t * (1 - 0.08 * e.iq); e.frozen = max(e.frozen, q); e.resist = q + 1.6 + 0.4 * e.iq } }

    internal fun derruba(pl: Player, e: Enemy) = kill(pl, e)
    private fun kill(pl: Player, e: Enemy) {
        e.hp = 0.0; eventos.derrubou(pl, e)
        ev(e.x, e.y) { v("die"); v(e.id); v(e.k.id); v(e.x); v(e.y); v(e.z); v(pl.id); v(e.size); v(if (e.k.zombie) 1 else 0) }
        pl.combo++; pl.comboT = 4.5; pl.p.max("max:combo", pl.combo.toLong()); fire(pl, "combo", "", pl.combo)
        if (pl.combo % 10 == 0) { pl.p.earn((pl.combo / 10).toLong().coerceAtMost(20), "combo"); toast(pl.id, "combo", "Combo ${pl.combo}!") }
        val boss = e.k.brain == Brain.BOSS
        val miniboss = e.k.brain == Brain.MINIBOSS
        if (e.k.brain == Brain.SPLITTER) repeat(2) { spawn("gelatininha", e.lvl, e.x + (it * 2 - 1) * 34, e.y, e.level) }
        if (e.lastWeapon != "") { pl.p.add("kill:${e.lastWeapon}", 1); fire(pl, "weaponkill", e.lastWeapon, 1) }
        val special = if (e.k.raid != null) 1 + 0.25 * (e.wave - 1).coerceAtMost(13) else if (e.mod == Mod.NONE) 1.0 else 1.7
        // Quem está junto também ganha: matar em grupo nunca prejudica ninguém.
        for (o in players.values) {
            if (!o.alive || dist(o.x, o.y, e.x, e.y) > (if (boss || miniboss) 2600.0 else 1100.0)) continue
            o.p.add(if (e.k.zombie) "stat:zumbis" else "stat:monstros", 1)
            if (isNight(now)) o.p.add("stat:noite", 1)
            if (boss) { o.p.add("stat:chefes", 1); fire(o, "boss", e.k.id, 1) }
            if (miniboss) { o.p.add("stat:minibosses", 1); fire(o, "miniboss", e.k.id, 1) }
            fire(o, "kill", "", 1); fire(o, if (e.k.zombie) "zombie" else "monster", "", 1); fire(o, "enemy", e.k.id, 1)
            ganhaXp(o, (e.k.xp * (1 + 0.09 * (e.lvl - 1)) * special * (if (o === pl) 1.0 else 0.7)).toLong().coerceAtLeast(1))
        }
        if (e.hordeId != 0) horde?.takeIf { it.id == e.hordeId }?.let { it.left-- }
        val luck = pl.p["upg:sorte"] * 0.004 + (if (isNight(now)) 0.05 else 0.0); val fl = map.heightOf(e.level)
        val coins = (e.k.coins * (1 + 0.06 * (e.lvl - 1)) * special).toInt().coerceAtLeast(1)
        if (boss || miniboss || r.nextDouble() < 0.62 + luck) dropCoins(e.x, e.y, fl, coins)
        if (boss) repeat(6 + e.wave / 3) { drop(if (it % 6 < 4) "part:${Catalog.partIds[r.nextInt(13)]}" else "part:retalho", e.x, e.y, fl) }
        else if (miniboss) {
            repeat(3) { drop("part:${Catalog.partIds[r.nextInt(13)]}", e.x, e.y, fl) }
            dropAreaPart(e.x, e.y, fl)
            drop("part:retalho", e.x, e.y, fl)
        }
        else {
            if (r.nextDouble() < 0.16 * special + luck) drop("part:${Catalog.partIds[r.nextInt(13)]}", e.x, e.y, fl)
            if (r.nextDouble() < 0.35) dropAreaPart(e.x, e.y, fl)
            if (r.nextDouble() < 0.09) drop("part:retalho", e.x, e.y, fl)
            if (r.nextDouble() < 0.06) drop("food", e.x, e.y, fl)
        }
        claimTerritory(e.x, e.y, pl.id)
    }

    private fun levelUp(o: Player) { o.hp = o.p.maxHp(); ev(o.x, o.y) { v("level"); v(o.id); v(o.p.level) }; outbox += Triple("level_up", o.id, "${o.p.level}"); val n = Prestigio.de(o.p.level); if (n > o.prestigio) { o.prestigio = n; ev(o.x, o.y) { v("prest"); v(o.id); v(n) } } }

    private fun dropAreaPart(x: Double, y: Double, floor: Double) {
        val district = map.districtAt(x, y)
        val id = when (district) {
            8 -> if (r.nextBoolean()) "engrenagem" else "gema"
            9 -> "cristal"
            else -> null
        } ?: return
        drop("part:$id", x, y, floor)
    }

    private fun dropCoins(x: Double, y: Double, floor: Double, total: Int) {
        var left = total; var n = 0
        while (left > 0 && n < 14) { val v = if (left >= 10) 10 else if (left >= 5) 5 else 1; drop("coin:$v", x, y, floor); left -= v; n++ }
    }
    internal fun solta(kind: String, x: Double, y: Double) = drop(kind, x, y, 0.0)
    /** Peça que vai direto para a mochila de uma pessoa só. */
    internal fun ganha(pl: Player, id: String, n: Int) { pl.p.add("part:$id", n.toLong()); pl.p.add("stat:pecas", n.toLong()); fire(pl, "part", id, n) }
    /** Toda experiência ganha no mundo passa por aqui. */
    internal fun ganhaXp(pl: Player, n: Long) { if (pl.p.gainXp(n + grupos.extra(pl, n)) > 0) levelUp(pl) }
    private fun drop(kind: String, x: Double, y: Double, floor: Double) { if (pickups.size < 160) pickups += Pickup(next(), kind, x, y, floor + 40, floor, r.nextInt(-150, 150).toDouble(), r.nextInt(-110, 130).toDouble(), r.nextInt(260, 480).toDouble(), 45.0) }

    private fun friends(pl: Player) = players.values.any { it !== pl && dist(it.x, it.y, pl.x, pl.y) < 6000 }
    private fun story(pl: Player, kind: String, target: String, n: Int) {
        // Checado todo quadro para "chegue em X": só entra se o passo atual for esse.
        val m = Missions.story(pl.p); val g = m.goals.getOrNull(pl.p["story:g"].toInt()) ?: return
        if (g.kind == kind && g.target == target) fire(pl, kind, target, n)
    }
    private fun fire(pl: Player, kind: String, target: String, n: Int) {
        val before = pl.p.level
        for (d in Missions.event(pl.p, kind, target, n, friends(pl))) {
            ev(0.0, 0.0, pl.id) { v("mission"); v(if (d.story) 1 else 0); v(d.mission.title); v(d.mission.coins); v(d.mission.xp); v(d.mission.npc); v(d.mission.outro) }
            outbox += Triple("mission_done", pl.id, d.mission.key)
        }
        if (pl.p.level > before) levelUp(pl)
    }

    private fun chests(pl: Player, dt: Double) {
        if (pl.climbing || pl.falling) { pl.chest = -1; return }
        var c = -1
        for (ch in map.chests) if (ch.level == pl.level && abs(ch.x - pl.x) < 76 && abs(ch.y - pl.y) < 76 && dist(ch.x, ch.y, pl.x, pl.y) < 76 && chestReady[ch.id] <= clock) { c = ch.id; break }
        if (c < 0) { pl.chest = -1; pl.chestT = 0.0; return }
        if (pl.chest != c) { pl.chest = c; pl.chestT = 0.0 }
        pl.chestT += dt * (if (pl.moving) 0.45 else 1.0)
        if (pl.chestT < 0.55) return
        val ch = map.chests[c]
        chestReady[c] = clock + 240
        pl.p.add("stat:baus", 1); fire(pl, "chest", "", 1)
        val good = ch.kind == "bau"
        val district = map.districtAt(ch.x, ch.y)
        val lvl = pl.p.level + map.districts[district].delta
        dropCoins(ch.x, ch.y + 10, ch.z, (if (good) 8 else 2) + r.nextInt(0, 3 + lvl / 3))
        repeat(if (good) 3 else 1 + r.nextInt(0, 2)) { drop("part:${Catalog.partIds[r.nextInt(13)]}", ch.x, ch.y + 10, ch.z) }
        if (good || r.nextInt(3) == 0) drop("part:retalho", ch.x, ch.y + 10, ch.z)
        if (good) dropAreaPart(ch.x, ch.y, ch.z)
        if (ch.kind == "geladeira") drop("food", ch.x, ch.y + 10, ch.z)
        ev(ch.x, ch.y) { v("chest"); v(c); v(ch.x); v(ch.y); v(ch.z) }
    }

    // ---------- poderes ----------

    /** Inimigos vivos que dá para mirar daqui, do mais perto ao mais longe. */
    private fun alvos(x: Double, y: Double, z: Double, alcance: Double) = enemies.filter { !it.dead && abs(it.z - z) < 130 && dist(it.x, it.y, x, y) < alcance }.sortedBy { dist(it.x, it.y, x, y) }

    private fun usePower(pl: Player, slot: Int) {
        val pw = pl.p.power(slot) ?: return
        if (pl.powerCd[slot] > 0 || pl.climbing || pl.falling) return
        val nivel = pl.p.powerLevel(pw.id)
        pl.powerCd[slot] = pw.recarga(nivel); pl.p.add("stat:poderes", 1)
        // Todo poder mira sozinho em quem estiver mais perto. Sem ninguém por perto, sai para onde a pessoa está olhando.
        val alvo = alvos(pl.x, pl.y, pl.z, 760.0).firstOrNull()
        if (alvo != null) pl.ang = atan2(alvo.y - pl.y, alvo.x - pl.x)
        val longe = if (alvo != null) min(dist(alvo.x, alvo.y, pl.x, pl.y), 620.0) else 240.0
        val g = Magia(pl, pw, nivel, pl.p.powerMul() * Poderes.forca(nivel), pl.x, pl.y, pl.z, pl.ang, pl.x + cos(pl.ang) * longe, pl.y + sin(pl.ang) * longe)
        magias += g
        ev(pl.x, pl.y) { v("power"); v(pl.id); v(pw.id); v(g.x); v(g.y); v(g.z); v(g.ang); v(nivel); v(g.tx); v(g.ty) }
    }

    private fun stepMagias(dt: Double) {
        for (g in magias) {
            g.t += dt
            for ((i, a) in g.pw.acoes.withIndex()) {
                val n = a.golpes(g.nivel)
                if (a.onde == Onde.CACA) while (g.avisos[i] < n && g.t >= a.em + g.avisos[i] * a.cada - Poderes.AVISO) avisa(g, i, g.avisos[i]++)
                while (g.feitas[i] < n && g.t >= a.em + g.feitas[i] * a.cada - 1e-6) age(g, a, i, g.feitas[i]++)
            }
        }
        magias.removeAll { g -> players[g.pl.id] !== g.pl || g.pw.acoes.withIndex().all { (i, a) -> g.feitas[i] >= a.golpes(g.nivel) } }
    }

    /** Escolhe onde vai cair o golpe seguinte e avisa o app, que desenha a queda. */
    private fun avisa(g: Magia, i: Int, k: Int) {
        val perto = alvos(g.pl.x, g.pl.y, g.pl.z, 620.0); val e = perto.getOrNull(if (perto.isEmpty()) 0 else k % min(perto.size, 5))
        val a = k * 2.4 + g.x; val s = 60.0 + 40 * (k % 4); val q = if (e != null) doubleArrayOf(e.x, e.y) else doubleArrayOf(g.tx + cos(a) * s, g.ty + sin(a) * s)
        g.pontos[i * 100 + k] = q
        ev(q[0], q[1]) { v("cai"); v(g.pl.id); v(g.pw.id); v(k); v(q[0]); v(q[1]); v(g.pl.z); v(g.nivel); v(g.pl.x); v(g.pl.y) }
    }

    private fun age(g: Magia, a: Acao, i: Int, k: Int) {
        val pl = g.pl; if (a.onde == Onde.COMIGO && !pl.alive) return
        val q = g.pontos.remove(i * 100 + k)
        val cx = when (a.onde) { Onde.COMIGO -> pl.x; Onde.AQUI -> g.x; Onde.ALVO -> g.tx; Onde.CACA -> q?.get(0) ?: g.tx }
        val cy = when (a.onde) { Onde.COMIGO -> pl.y; Onde.AQUI -> g.y; Onde.ALVO -> g.ty; Onde.CACA -> q?.get(1) ?: g.ty }
        val cz = if (a.onde == Onde.COMIGO) pl.z else g.z
        val raio = a.raio * Poderes.tamanho(g.nivel); val tempo = a.dura(g.nivel)
        /** Quem recebe a ajuda: a própria pessoa e, se o poder tem raio, os amigos em volta. */
        fun turma() = if (a.raio > 0) players.values.filter { dist(it.x, it.y, cx, cy) < raio && abs(it.z - cz) < 130 } else listOf(pl)
        when (a.faz) {
            Faz.AREA -> near(cx, cy, cz, raio).forEach { acerta(g, a, it, cx, cy) }
            Faz.LINHA -> {
                val ux = cos(g.ang); val uy = sin(g.ang); val n = a.golpes(g.nivel); val largo = a.largo * Poderes.tamanho(g.nivel) / 2
                val de = if (!a.varre) -40.0 else raio * (if (a.volta) n - 1 - k else k) / n - 50; val ate = if (!a.varre) raio else de + raio / n + 100
                for (e in enemies.toList()) {
                    if (e.dead || abs(e.z - cz) > 130) continue
                    val dx = e.x - cx; val dy = e.y - cy; val ao = dx * ux + dy * uy
                    if (ao < de || ao > ate || abs(dy * ux - dx * uy) > largo + e.width * 0.4) continue
                    if (a.varre && !g.tocados.add(i * 1_000_000 + e.id)) continue
                    acerta(g, a, e, e.x - ux, e.y - uy)
                }
            }
            // Puxa de pouquinho em pouquinho, respeitando paredes. Chefão da invasão é pesado demais para sair do lugar.
            Faz.PUXA -> near(cx, cy, cz, raio).forEach { e ->
                if (e.k.raid != null) return@forEach
                val f = if (e.k.brain == Brain.BOSS || e.k.brain == Brain.MINIBOSS) 0.8 else 4.2
                e.kx = (cx - e.x) * f; e.ky = (cy - e.y) * f; e.hurt = 0.1; if (f > 1) e.frozen = max(e.frozen, a.cada + 0.25)
            }
            Faz.CURA -> turma().forEach {
                if (it.alive) it.hp = min(it.p.maxHp(), it.hp + it.p.maxHp() * Poderes.cura(a, g.nivel, pl.p["upg:poder"]))
                else { it.downT = -1.0; it.hp = it.p.maxHp() * 0.5; pl.p.add("stat:levantadas", 1); ev(it.x, it.y) { v("revive"); v(it.id); v(pl.id) } }
            }
            Faz.ESCUDO -> turma().forEach { it.bubble = max(it.bubble, tempo) }
            Faz.TURBO -> turma().forEach { it.turbo = max(it.turbo, tempo) }
            Faz.FURIA -> turma().forEach { it.furia = max(it.furia, tempo) }
            Faz.SUMIR -> { pl.oculto = tempo; for (e in enemies) if (e.prey == pl.id) e.prey = "" }
            Faz.ISCA -> decoys += Decoy(pl.id, cx, cy, cz, tempo)
            Faz.AVANCA -> if (!pl.climbing && !pl.falling) { pl.dashA = g.ang; pl.ang = g.ang; pl.dashT = tempo; pl.dodged = false; pl.path = emptyList(); pl.moving = false }
        }
    }

    /** Um golpe de poder em um inimigo: dano, empurrão a partir do centro, fogo e o desenho que prende. */
    private fun acerta(g: Magia, a: Acao, e: Enemy, cx: Double, cy: Double) {
        val raid = e.k.raid != null; val forte = e.k.brain == Brain.BOSS || e.k.brain == Brain.MINIBOSS
        if (a.dano > 0) strike(g.pl, e, a.dano * g.mul, false, null)
        if (e.dead) return
        val ang = atan2(e.y - cy, e.x - cx); val f = a.empurra * (if (raid) 0.25 else if (forte) 0.35 else 1.0); e.kx = cos(ang) * f; e.ky = sin(ang) * f
        if (a.fogo) { e.burnDmg = max(if (e.burn > 0) e.burnDmg else 0.0, a.dano * g.mul * 0.2); e.burn = 1.5 }
        if (a.tonto <= 0) return
        val t = a.tonto * Poderes.duracao(g.nivel)
        if (raid) { val antes = e.frozen; stun(e, t * 0.35); if (e.frozen <= antes) return } else e.frozen = max(e.frozen, if (forte) t * 0.5 else t)
        if (a.selo != Selo.NADA) { e.selo = a.selo; e.seloT = e.frozen }
    }

    fun damage(pl: Player, amount: Double): Boolean {
        if (!pl.alive || pl.bubble > 0 || pl.oculto > 0 || pl.voo != null) return false
        if (pl.dashT > 0) {
            if (!pl.dodged) { pl.dodged = true; pl.p.add("stat:esquivas", 1); fire(pl, "dodge", "", 1); ev(pl.x, pl.y) { v("dodge"); v(pl.id); v(pl.x); v(pl.y); v(pl.z + 120) } }
            return false
        }
        if (pl.hurtT > 0) return false
        pl.hp -= amount; pl.hurtT = 0.45; pl.calm = 0.0
        ev(pl.x, pl.y) { v("ouch"); v(pl.id); v(amount.toInt()); v(pl.x); v(pl.y); v(pl.z + 110) }
        // Perder um duelo não zera o bico "sem cair": só inimigo faz isso.
        if (pl.hp <= 0) { fall(pl); Missions.fell(pl.p) }
        return true
    }
    private fun fall(pl: Player) {
        brinca.caiu(pl)
        parceria.para(pl.id); pl.hp = 0.0; pl.downT = 0.0; pl.reviveT = 0.0; pl.downBy = ""; pl.moving = false; pl.path = emptyList(); pl.combo = 0; pl.target = 0; pl.pvpTarget = ""
        if (pl.climbing || pl.falling) { pl.climbing = false; pl.falling = false; pl.z = map.heightOf(pl.level) }
        pl.p.add("stat:quedas", 1)
        ev(pl.x, pl.y) { v("down"); v(pl.id) }
    }

    // ---------- inimigos ----------

    fun spawn(kind: String, lvl: Int, x: Double, y: Double, level: Int = 0, hordeId: Int = 0, mod: Int = 0): Enemy {
        val k = Catalog.enemyById.getValue(kind); val q = if (level == 0) map.free(x, y) else map.clampRoof(level, x, y)
        val e = Enemy(next(), k, lvl.coerceAtLeast(1), q[0], q[1], level, r.nextInt(k.skins), mod); e.z = map.heightOf(level); e.hordeId = hordeId; enemies += e; return e
    }
    /** Sorteia uma variação forte. Chefões e pequenininhos ficam de fora. */
    private fun mod(lvl: Int, kind: String): Int { val k = Catalog.enemyById.getValue(kind); if (k.brain == Brain.BOSS || k.brain == Brain.MINIBOSS || k.brain == Brain.BOMBER || r.nextDouble() > Balance.special(lvl)) return 0; return when { lvl >= 12 && r.nextInt(100) < 22 -> Mod.GIANT; k.zombie && r.nextInt(100) < 55 -> Mod.ARMOR; else -> Mod.FURY } }

    internal fun slide(e: Enemy, dx: Double, dy: Double): Boolean {
        if (e.level > 0) { val c = map.clampRoof(e.level, e.x + dx, e.y + dy); e.x = c[0]; e.y = c[1]; return true }
        if (e.k.brain == Brain.FLYER) { e.x = (e.x + dx).coerceIn(40.0, map.width - 40); e.y = (e.y + dy).coerceIn(40.0, map.height - 40); return true }
        if (!map.isBlocked(e.x + dx, e.y + dy)) { e.x += dx; e.y += dy; return true }
        if (abs(dx) > 0.05 && !map.isBlocked(e.x + dx, e.y)) { e.x += dx; return false }; if (abs(dy) > 0.05 && !map.isBlocked(e.x, e.y + dy)) { e.y += dy; return false }
        return false
    }

    private fun stepEnemy(e: Enemy, dt: Double) {
        if (e.dead) return
        if (e.seloT > 0) { e.seloT -= dt; if (e.seloT <= 0) e.selo = Selo.NADA }
        e.hurt -= dt; e.cd -= dt; e.pathT -= dt; e.resist -= dt; e.walking = false
        if (e.burn > 0) {
            val b = e.burn; e.burn -= dt; e.hp -= e.burnDmg * dt
            if ((b * 2).toInt() != (e.burn * 2).toInt()) ev(e.x, e.y) { v("hit"); v(e.id); v((e.burnDmg / 2).toInt().coerceAtLeast(1)); v(4); v(e.x); v(e.y); v(e.z + e.height) }
            if (e.dead) { val o = players[e.lastHit]; if (o != null) kill(o, e); return }
        }
        if (abs(e.kx) + abs(e.ky) > 5) { if (!e.climbing) slide(e, e.kx * dt, e.ky * dt); val q = 1 - min(1.0, 7 * dt); e.kx *= q; e.ky *= q }
        if (e.k.brain == Brain.FUJAO) { if (e.frozen > 0) { e.frozen -= dt * 2; return }; return eventos.corre(e, dt) }
        if (e.frozen > 0) { e.frozen -= dt; if (e.state != 2) return }
        if (e.k.raid != null) return stepRaid(e, dt)

        val decoy = decoys.firstOrNull { dist(it.x, it.y, e.x, e.y) < 620 && abs(it.z - e.z) < 40 }
        val foe = if (decoy != null) null else players.values.filter { it.alive && it.oculto <= 0 && !brinca.emPaz(it) && dist(it.x, it.y, e.x, e.y) < 850 }.minByOrNull { dist(it.x, it.y, e.x, e.y) + abs(it.z - e.z) }
        val tx = decoy?.x ?: foe?.x; val ty = decoy?.y ?: foe?.y; val tz = decoy?.z ?: foe?.z
        if (tx == null || ty == null || tz == null) return wander(e, dt)
        val boss = e.k.brain == Brain.BOSS; val miniboss = e.k.brain == Brain.MINIBOSS; val fly = e.k.brain == Brain.FLYER
        val d = dist(tx, ty, e.x, e.y); val a = atan2(ty - e.y, tx - e.x)

        when (e.state) {
            1 -> { e.t -= dt; if (e.t <= 0) unleash(e, tx, ty, tz); return }
            2 -> { // investida
                e.t -= dt; val v = if (boss || miniboss) 430 else 520; slide(e, cos(e.ang) * v * dt, sin(e.ang) * v * dt); e.walking = true
                for (pl in players.values) if (dist(pl.x, pl.y, e.x, e.y) < e.width * 0.5 + 30 && abs(pl.z - e.z) < 60) damage(pl, e.dmg)
                if (e.t <= 0) { e.state = 0; e.cd = 1.6; e.frozen = 0.7 }
                return
            }
        }
        if (fly) {
            e.z += (tz - e.z).coerceIn(-150 * dt, 150 * dt); e.ang = a
            if (d > e.k.range * 0.7) { slide(e, cos(a) * e.speed * dt, sin(a) * e.speed * dt); e.walking = true }
            if (d < e.k.range + 20 && abs(e.z - tz) < 80 && e.cd <= 0) wind(e, 0.5, tx, ty, 0)
            return
        }
        if (e.climbing) { followE(e, dt); return }
        val same = abs(tz - e.z) < 40
        if (!same && e.k.brain != Brain.SHOOTER && !boss && !miniboss) {
            // Sobe e desce atrás de você, mas devagar.
            if (foe != null && e.pathT <= 0 && !foe.climbing && !foe.falling) { e.path = if (d < 650) map.path(e.level, e.x, e.y, foe.level, foe.x, foe.y, 900) else emptyList(); e.step = 0; e.pathT = 1.4 + r.nextDouble() }
            if (e.path.isEmpty()) return wander(e, dt)
            followE(e, dt); return
        }
        if (d <= e.k.range + (if (boss || miniboss) 30 else 0) && (same || e.k.brain == Brain.SHOOTER)) {
            e.ang = a; e.path = emptyList()
            if (e.cd <= 0) wind(e, when (e.k.brain) { Brain.TANK -> 0.7; Brain.BOSS -> 0.85; Brain.MINIBOSS -> 0.72; Brain.BOMBER -> 0.9; Brain.SHOOTER -> 0.7; else -> if (e.mod == Mod.FURY) 0.34 else 0.45 }, tx, ty, 0)
            return
        }
        if (same && (e.k.brain == Brain.CHARGER || boss || miniboss) && d < 430 && d > 140 && e.cd <= 0 && r.nextDouble() < dt * 1.5) { e.ang = a; wind(e, 0.6, tx, ty, 1); return }
        if (boss && e.cd <= 0 && d in 200.0..900.0 && r.nextDouble() < dt * 0.9) { e.ang = a; wind(e, 0.7, tx, ty, 2); return }
        // Vai reto; se bater em algo, pede um caminho curto.
        e.walking = true
        if (e.path.isNotEmpty() && e.step < e.path.size) { followE(e, dt); if (e.pathT <= 0 && map.clear(e.x, e.y, tx, ty)) e.path = emptyList(); return }
        e.ang = a + sin(clock * 1.3 + e.id) * 0.25 * min(1.0, d / 400)
        if (!slide(e, cos(e.ang) * e.speed * dt, sin(e.ang) * e.speed * dt) && e.pathT <= 0) { e.path = map.path(e.level, e.x, e.y, e.level, tx, ty, 700); e.step = 0; e.pathT = 1.2 + r.nextDouble() }
    }

    private fun wind(e: Enemy, t: Double, tx: Double, ty: Double, plan: Int) { e.state = 1; e.t = t; e.tx = tx; e.ty = ty; e.plan = plan; ev(e.x, e.y) { v("wind"); v(e.id); v(t); v(plan); v(e.prey) } }

    private fun unleash(e: Enemy, tx: Double, ty: Double, tz: Double) {
        e.state = 0; e.cd = (when (e.k.brain) { Brain.TANK -> 1.7; Brain.BOSS -> 1.4; Brain.SHOOTER -> 1.9; else -> 1.1 }) * (if (e.mod == Mod.FURY) 0.7 else 1.0)
        if (e.plan == 1) { e.state = 2; e.t = 0.62; return }
        val lob = e.plan == 2
        when {
            e.k.brain == Brain.BOMBER -> {
                for (pl in players.values) if (dist(pl.x, pl.y, e.x, e.y) < 150 && abs(pl.z - e.z) < 90) damage(pl, e.dmg)
                near(e.x, e.y, e.z, 130.0).forEach { if (it !== e) { it.hp = max(1.0, it.hp - e.dmg); it.hurt = 0.2 } }
                ev(e.x, e.y) { v("boom"); v(e.x); v(e.y); v(e.z + 40); v(150); v("fire") }
                e.hp = 0.0; ev(e.x, e.y) { v("die"); v(e.id); v(e.k.id); v(e.x); v(e.y); v(e.z); v(""); v(1) }
            }
            e.k.brain == Brain.SHOOTER || lob -> {
                val hx = e.x + cos(e.ang) * 30; val hy = e.y + sin(e.ang) * 30; val hz = e.z + e.height * 0.65
                if (e.k.id == "milho") { val d = max(1.0, dist(tx, ty, hx, hy)); shots += Shot(next(), "eshot", "", e.k.id, hx, hy, hz, (tx - hx) / d * 440, (ty - hy) / d * 440, (tz + 55 - hz) / d * 440, 1.3, e.dmg, 0.0, Effect.NONE, false, 0) }
                else { val n = if (lob) 3 else 1; for (i in 0 until n) { val time = 0.95; val g = 1900.0; val gx = tx + (if (i == 0) 0 else r.nextInt(-190, 190)); val gy = ty + (if (i == 0) 0 else r.nextInt(-190, 190))
                    shots += Shot(next(), "elob", "", e.k.id, hx, hy, hz, (gx - hx) / time, (gy - hy) / time, (tz + 10 - hz) / time + g * time / 2, time, e.dmg * 0.8, 95.0, Effect.NONE, false, 0); ev(gx, gy) { v("aim"); v(gx); v(gy); v(tz); v(95); v(time) } } }
            }
            else -> {
                val reach = e.k.range * (if (e.mod == Mod.GIANT) 1.25 else 1.0) + 34
                for (pl in players.values) if (dist(pl.x, pl.y, e.x, e.y) < reach && abs(pl.z - e.z) < 90) damage(pl, e.dmg)
                ev(e.x, e.y) { v("bite"); v(e.id) }
            }
        }
    }

    private fun wander(e: Enemy, dt: Double) {
        if (e.climbing) { followE(e, dt); return }
        e.wander -= dt
        if (e.wander <= 0) { e.wander = 1.5 + r.nextDouble() * 3; e.wa = if (r.nextInt(3) == 0) 9.0 else r.nextDouble() * 6.28 }
        if (e.wa < 7) { e.ang = e.wa; e.walking = true; if (!slide(e, cos(e.wa) * e.speed * 0.45 * dt, sin(e.wa) * e.speed * 0.45 * dt)) e.wander = 0.0 }
    }

    private fun followE(e: Enemy, dt: Double) {
        val w = e.path.getOrNull(e.step) ?: run { e.climbing = false; e.path = emptyList(); return }
        val dx = w.x - e.x; val dy = w.y - e.y; val dz = w.z - e.z; e.climbing = w.move != Move.WALK; e.walking = true
        val v = when (w.move) { Move.LADDER -> 100.0; Move.DROP -> 600.0; else -> e.speed }; if (hypot(dx, dy) > 3) e.ang = atan2(dy, dx)
        val len = kotlin.math.sqrt(dx * dx + dy * dy + dz * dz)
        if (v * dt >= len) { e.x = w.x; e.y = w.y; e.z = w.z; e.level = w.level; e.step++; e.climbing = false } else { e.x += dx / len * v * dt; e.y += dy / len * v * dt; e.z += dz / len * v * dt }
    }

    /** Evita que a horda vire uma pilha só. */
    private fun separate() {
        for (i in enemies.indices) { val a = enemies[i]; if (a.dead || a.climbing) continue
            for (j in i + 1 until enemies.size) { val b = enemies[j]
                if (b.dead || b.climbing || a.level != b.level) continue
                val gap = (a.width + b.width) * 0.42; val dx = b.x - a.x; val dy = b.y - a.y; if (abs(dx) > gap || abs(dy) > gap) continue; val d = hypot(dx, dy)
                if (d < gap) { val k = if (d < 0.5) 1.0 else (gap - d) * 0.10; val ux = if (d < 0.5) cos(i * 2.4) else dx / d; val uy = if (d < 0.5) sin(i * 2.4) else dy / d; slide(a, -ux * k, -uy * k); slide(b, ux * k, uy * k) } } }
    }

    // ---------- projéteis, áreas, coletáveis ----------

    private fun stepShots(dt: Double) {
        for (s in shots) {
            s.life -= dt
            if (s.g) s.vz -= 1900 * dt
            if (s.kind == "boom" && s.life <= 0 && !s.back) { s.back = true; s.hit.clear(); s.life = 1.4 }
            if (s.back) { val o = players[s.owner]; if (o == null) { s.life = -1.0 } else { val d = max(1.0, dist(o.x, o.y, s.x, s.y)); s.vx = (o.x - s.x) / d * 900; s.vy = (o.y - s.y) / d * 900; s.vz = (o.z + 58 - s.z) * 5; if (d < 50) s.life = -1.0 } }
            s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt
            val owner = players[s.owner]
            if (s.kind == "shot" || s.kind == "boom") {
                if (owner == null) { s.life = -1.0; continue }
                for (e in enemies.toList()) if (!e.dead && e.id !in s.hit && dist(e.x, e.y, s.x, s.y) < e.width * 0.5 + 26 && s.z > e.z - 20 && s.z < e.z + e.height + 40) {
                    s.hit += e.id
                    strike(owner, e, s.dmg, s.head && e.id == s.target, Catalog.weaponById[s.weapon])
                    if (s.kind == "shot") { s.life = -1.0; break }
                }
            } else if (s.kind == "eshot") {
                for (pl in players.values) if (dist(pl.x, pl.y, s.x, s.y) < 38 && s.z > pl.z - 10 && s.z < pl.z + 120 && pl.alive) { damage(pl, s.dmg); s.life = -1.0; break }
            } else if (s.life <= 0) {
                ev(s.x, s.y) { v("boom"); v(s.x); v(s.y); v(s.z); v(s.aoe); v(s.fx.name.lowercase()) }
                if (s.kind == "lob" && owner != null) near(s.x, s.y, s.z - 20, s.aoe).forEach { strike(owner, it, s.dmg, s.head && it.id == s.target, Catalog.weaponById[s.weapon]) }
                else if (s.kind == "elob") for (pl in players.values) if (dist(pl.x, pl.y, s.x, s.y) < s.aoe && abs(pl.z - s.z) < 90) damage(pl, if (s.bite > 0) s.bite * pl.p.maxHp() else s.dmg)
            }
        }
        shots.removeAll { it.life <= 0 && !(it.kind == "boom" && !it.back) }
    }

    private fun stepPickups(dt: Double) {
        for (c in pickups) {
            c.life -= dt
            if (c.vz != 0.0 || c.z > c.floor + 14) { c.vz -= 1500 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (c.z <= c.floor + 14) { c.z = c.floor + 14; if (c.vz < -160) { c.vz = -c.vz * 0.4; c.vx *= 0.5; c.vy *= 0.5 } else { c.vz = 0.0; c.vx = 0.0; c.vy = 0.0 } } }
            if (c.life > 44.4) continue
            val pl = players.values.filter { it.alive && abs(it.z - c.floor) < 60 }.minByOrNull { dist(it.x, it.y, c.x, c.y) } ?: continue
            val d = dist(pl.x, pl.y, c.x, c.y)
            if (d < 190) { val s = min(d, 720 * dt); c.x += (pl.x - c.x) / max(1.0, d) * s; c.y += (pl.y - c.y) / max(1.0, d) * s; c.vx = 0.0; c.vy = 0.0 }
            if (d < 48) { c.life = -1.0; collect(pl, c) }
        }
        pickups.removeAll { it.life <= 0 }
    }

    private fun collect(who: Player, c: Pickup) {
        val kind = c.kind.substringBefore(':'); val arg = c.kind.substringAfter(':')
        // O que um pega, o bonde inteiro por perto recebe.
        for (pl in players.values) {
            if (pl !== who && (dist(pl.x, pl.y, who.x, who.y) > 1000 || !pl.alive)) continue
            when (kind) {
                "coin" -> pl.p.earn(arg.toLong(), "coleta")
                "part" -> { pl.p.add("part:$arg", 1); pl.p.add("stat:pecas", 1); fire(pl, "part", arg, 1) }
                "food" -> if (pl === who) pl.hp = min(pl.p.maxHp(), pl.hp + pl.p.maxHp() * 0.3)
            }
            ev(pl.x, pl.y, pl.id) { v("got"); v(kind); v(arg); v(c.x); v(c.y); v(c.z) }
        }
    }

    private fun stepSurvivors(dt: Double) {
        for (s in survivors) {
            val l = s.leader?.let { players[it] }
            if (l == null) {
                val near = players.values.firstOrNull { it.alive && dist(it.x, it.y, s.x, s.y) < 90 && abs(it.z - s.z) < 40 } ?: continue
                s.leader = near.id; ev(s.x, s.y) { v("follow"); v(s.id); v(near.id) }; continue
            }
            val pos = survivors.filter { it.leader == l.id }.indexOf(s)
            val i = l.trail.size - 1 - 4 * (pos + 1)
            if (i >= 0) { val t = l.trail[i]; val k = min(1.0, 9 * dt); s.x += (t[0] - s.x) * k; s.y += (t[1] - s.y) * k; s.z += (t[2] - s.z) * k }
            val b = map.nearestBase(s.x, s.y)
            if (dist(b.x, b.y, s.x, s.y) < BASE_R && s.z < 20) {
                s.leader = "!"; ev(s.x, s.y) { v("saved"); v(s.id); v(s.x); v(s.y); v(s.z) }
                for (pl in players.values) if (dist(pl.x, pl.y, s.x, s.y) < 1200) { pl.p.add("stat:resgates", 1); fire(pl, "rescue", "", 1); ganhaXp(pl, 20L + 6 * pl.p.level) }
                dropCoins(s.x, s.y, 0.0, 10 + l.p.level / 2)
            }
        }
        survivors.removeAll { it.leader == "!" }
    }

    // ---------- diretor: mantém o mundo vivo ----------

    private fun mix(district: Int, playerLevel: Int = 1): String {
        val v = r.nextInt(100)
        val food = when (district) { 1 -> listOf("coxinha", "pastel", "coxinha"); 2 -> listOf("bule", "brigadeiro"); 3 -> listOf("milho", "gelatina", "pastel"); 4 -> listOf("brigadeiro", "olhudo", "gelatina"); 5 -> listOf("jaca", "coxinha", "bule"); 6 -> listOf("gelatina", "olhudo", "brigadeiro"); 7 -> listOf("olhudo", "jaca", "bule", "milho"); 8 -> listOf("jaca", "bujao", "milho"); 9 -> listOf("pastel", "olhudo", "coxinha"); else -> listOf("coxinha") }
        // Gradual mix: low levels see mostly zombies, higher levels see more specials
        val zombieChance = if (district == 0) 78 else max(28, 50 - playerLevel)
        val runnerChance = zombieChance + min(20, 10 + playerLevel)
        val tankChance = if (district > 0 && playerLevel >= 5) runnerChance + min(12, playerLevel - 3) else runnerChance
        return when { v < zombieChance -> "zumbi"; v < runnerChance -> "apressado"; v < tankChance -> "bujao"; else -> food[r.nextInt(food.size)] }
    }

    /** Força do lugar: acompanha quem está ali, o bairro e um pouco da história já vencida. */
    fun levelAt(x: Double, y: Double): Int {
        val near = players.values.filter { dist(it.x, it.y, x, y) < 3000 }
        val base = if (near.isEmpty()) 1 else near.sumOf { it.p.level } / near.size; val story = if (near.isEmpty()) 0 else (near.maxOf { it.p["story:i"] } / 4).toInt().coerceAtMost(6)
        return (base - 1 + map.districts[map.districtAt(x, y)].delta + story).coerceAtLeast(1)
    }

    private fun director(dt: Double) {
        if (players.isEmpty()) return
        spawnT -= dt
        if (spawnT <= 0) {
            spawnT = 1.2
            for (pl in players.values) {
                val tide = 0.5 + 0.5 * sin(clock / 26 + pl.x / 4000)
                if (enemies.size > 100 || enemies.count { dist(it.x, it.y, pl.x, pl.y) < 1300 } >= Balance.crowd(pl.p.level, tide, isNight(now))) continue
                // Sempre fora da tela: pelos lados ou por cima e por baixo.
                val a = r.nextDouble() * 6.2832; val x = pl.x + cos(a) * r.nextInt(620, 1050); val y = pl.y + sin(a) * r.nextInt(1000, 1350)
                val b = map.nearestBase(x, y)
                if (x < 100 || y < 100 || x > map.width - 100 || y > map.height - 100 || dist(b.x, b.y, x, y) < BASE_R + 260 || map.groundAt(x, y) == Ground.WATER) continue
                val d = map.districtAt(x, y); val roofs = map.buildings.filter { abs(it.x + it.w / 2 - x) < 500 && abs(it.y - y) < 500 }
                val lv = if (roofs.isNotEmpty() && r.nextInt(100) < 14) roofs[r.nextInt(roofs.size)].id + 1 else 0; val kind = mix(d, pl.p.level); val l = levelAt(x, y)
                val n = if (kind == "zumbi" && lv == 0) r.nextInt(1, 4) else 1
                repeat(n) { if (lv > 0) { val q = map.roof(lv); spawn(kind, l, q.x + q.w / 2, q.y - q.d / 2, lv, 0, mod(l, kind)) } else spawn(kind, l, x + it * 60, y + it * 22, 0, 0, mod(l, kind)) }
            }
        }
        if (survivors.count { it.leader == null } < 5 && r.nextDouble() < dt * 0.3) {
            val pl = players.values.elementAt(r.nextInt(players.size))
            if (r.nextInt(100) < 55) { val o = map.buildings.filter { dist(it.x, it.y, pl.x, pl.y) in 700.0..4200.0 && survivors.none { s -> dist(s.x, s.y, it.x, it.y) < 900 } }; if (o.isNotEmpty()) { val b = o[r.nextInt(o.size)]; survivors += Survivor(next(), r.nextInt(8), b.x + 60 + r.nextDouble() * (b.w - 120), b.y - b.d * 0.4, b.h, null) } }
            else { val o = map.spots.filter { dist(it[0], it[1], pl.x, pl.y) in 700.0..4200.0 && survivors.none { s -> dist(s.x, s.y, it[0], it[1]) < 900 } }; if (o.isNotEmpty()) { val q = o[r.nextInt(o.size)]; val f = map.free(q[0], q[1]); survivors += Survivor(next(), r.nextInt(8), f[0], f[1], 0.0, null) } }
        }
        survivors.removeAll { it.leader == null && players.values.none { p -> dist(p.x, p.y, it.x, it.y) < 5500 } }

        for (pl in players.values) {
            val m = Missions.story(pl.p); val g = m.goals.getOrNull(pl.p["story:g"].toInt()) ?: continue
            if (g.kind == "boss" && enemies.none { it.k.id == g.target }) { val q = bossSpot(m); if (dist(pl.x, pl.y, q[0], q[1]) < 1500) boss(g.target, q[0], q[1]) }
        }
        miniBossT -= dt
        if (miniBossT <= 0) {
            // Mini-boss cooldown scales with max player level: more frequent as players grow
            val maxLvl = players.values.maxOfOrNull { it.p.level } ?: 1
            miniBossT = max(90.0, 240.0 - maxLvl * 8.0)
            val activeMiniBosses = enemies.count { it.k.brain == Brain.MINIBOSS && !it.dead }
            // Allow up to 2 simultaneous mini-bosses at higher levels
            val maxMini = if (maxLvl >= 15) 2 else 1
            if (activeMiniBosses < maxMini) {
                val eligible = players.values.filter { it.alive && it.p.level >= 5 }
                if (eligible.isNotEmpty()) {
                    val pl = eligible.elementAt(r.nextInt(eligible.size))
                    val a = r.nextDouble() * 6.2832
                    val x = pl.x + cos(a) * r.nextInt(1150, 1550)
                    val y = pl.y + sin(a) * r.nextInt(1150, 1550)
                    val q = map.free(x, y)
                    val district = map.districtAt(q[0], q[1])
                    val kind = when {
                        district == 8 -> if (maxLvl >= 25) "mini_cristal" else "mini_pedra"
                        district == 9 -> if (maxLvl >= 25) "mini_lava" else "mini_serra"
                        maxLvl >= 30 -> listOf("mini_pedra", "mini_serra", "mini_cristal", "mini_lava")[r.nextInt(4)]
                        else -> listOf("mini_pedra", "mini_serra")[r.nextInt(2)]
                    }
                    val base = map.nearestBase(q[0], q[1])
                    if (dist(base.x, base.y, q[0], q[1]) >= BASE_R + 300 && map.groundAt(q[0], q[1]) != Ground.WATER) {
                        spawn(kind, levelAt(q[0], q[1]), q[0], q[1])
                        players.values.filter { it.alive && dist(it.x, it.y, q[0], q[1]) < 3200 }.forEach { toast(it.id, "miniboss", "${Catalog.enemyById.getValue(kind).name} apareceu!") }
                    }
                }
            }
        }
        if (online) invasion(dt) else bossT -= dt
        if (bossT <= 0) { bossT = 480.0; if (enemies.none { it.k.brain == Brain.BOSS }) {
            val pl = players.values.elementAt(r.nextInt(players.size)); val a = r.nextDouble() * 6.28
            val bx = (pl.x + cos(a) * 1500).coerceIn(600.0, map.width - 600); val by = (pl.y + sin(a) * 1500).coerceIn(600.0, map.height - 2600)
            val lvl = levelAt(bx, by); val maxLvl = players.values.maxOfOrNull { it.p.level } ?: 1
            // Pick a boss appropriate to the area level
            val kind = when {
                maxLvl >= 80 && lvl >= 40 && r.nextInt(3) == 0 -> "reimalagueta"
                maxLvl >= 60 && lvl >= 30 && r.nextInt(3) == 0 -> "leviatadoqueijo"
                maxLvl >= 45 && lvl >= 25 && r.nextInt(3) == 0 -> "vulcaovivo"
                maxLvl >= 30 && lvl >= 18 && r.nextInt(2) == 0 -> "cogumelocosmico"
                maxLvl >= 20 && lvl >= 12 && r.nextInt(2) == 0 -> "dragaobeterraba"
                else -> Catalog.bosses[r.nextInt(Catalog.bosses.size)]
            }
            boss(kind, bx, by)
        } }
        hordes(dt)
    }

    /** O chefe da história espera perto do marco do bairro da missão. */
    fun bossSpot(m: Mission): DoubleArray {
        val d = map.districts[m.goals.firstOrNull { it.kind == "district" }?.target?.toIntOrNull() ?: when (m.key) { "c4" -> 1; "c8" -> 3; else -> 2 }]
        return map.free(d.x - 300, d.y + 1150)
    }

    private fun boss(kind: String, x0: Double, y0: Double) {
        val q = map.free(x0, y0); val x = q[0]; val y = q[1]
        val e = spawn(kind, levelAt(x, y) + 1, x, y)
        val n = players.values.count { dist(it.x, it.y, x, y) < 3000 }.coerceAtLeast(1)
        // Chefão cresce com o grupo e é realmente forte.
        e.maxHp *= (1.8 + 0.7 * (n - 1)); e.hp = e.maxHp
        players.values.forEach { toast(it.id, "boss", e.k.name, map.districts[map.districtAt(x, y)].name) }
    }

    // ---------- invasão: comida estragada, só no online ----------

    /** A cada 5 minutos chegam mais chefões, e cada invasão é mais difícil que a anterior enquanto houver gente na sala. */
    private fun invasion(dt: Double) {
        raidT -= dt; if (raidT > 0) return
        raidT = RAID_EVERY; raidWave++
        // Quem ninguém está enfrentando vai embora, para não juntar chefão velho pelo mapa.
        enemies.removeAll { it.k.raid != null && players.values.none { p -> p.alive && dist(p.x, p.y, it.x, it.y) < 1700 } }
        val n = Balance.raidCount(players.size); val room = 8 - enemies.count { it.k.raid != null && !it.dead }
        val order = players.values.filter { it.alive }.ifEmpty { players.values.toList() }.shuffled(r)
        val came = (0 until min(n, room)).map { i -> raider(raidKind(raidWave, i), order[i % order.size], n) }
        if (came.isEmpty()) return
        for (o in players.values) toast(o.id, "raid", came.joinToString(", ") { it.k.name }, "$raidWave")
    }
    /** Começa pelos mais fracos da lista e vai abrindo os mais fortes. O Rei Chorume aparece a cada seis invasões. Não repete tão cedo. */
    private fun raidKind(wave: Int, i: Int): EnemyKind {
        val all = Catalog.raids; if (wave % 6 == 0 && i == 0) return all.last()
        val from = ((wave - 1) * 2).coerceAtMost(all.size - 13); val pool = all.subList(from, min(all.size - 1, from + 8 + wave / 2)).filter { it.id !in raidSeen }.ifEmpty { all.dropLast(1) }
        val k = pool[r.nextInt(pool.size)]; raidSeen += k.id; if (raidSeen.size > 9) raidSeen.removeAt(0); return k
    }
    private fun bestDps(p: Profile) = Catalog.allWeapons.filter { p.hasWeapon(it.id) }.maxOfOrNull { p.weaponDamage(it) / it.cooldown } ?: 20.0

    fun raider(k: EnemyKind, focus: Player, count: Int = 1): Enemy {
        var x = focus.x; var y = focus.y
        for (t in 0 until 24) { val a = r.nextDouble() * 6.2832; val q = map.free((focus.x + cos(a) * (900 + t * 25)).coerceIn(300.0, map.width - 300), (focus.y + sin(a) * (1000 + t * 25)).coerceIn(300.0, map.height - 300)); val b = map.nearestBase(q[0], q[1]); x = q[0]; y = q[1]
            if (dist(b.x, b.y, x, y) > BASE_R + 220 && map.groundAt(x, y) != Ground.WATER && dist(x, y, focus.x, focus.y) > 600) break }
        val wave = max(1, raidWave); val near = players.values.filter { dist(it.x, it.y, focus.x, focus.y) < 6000 }.ifEmpty { listOf(focus) }; val lvl = near.sumOf { it.p.level } / near.size
        val e = spawn(k.id, lvl + wave - 1, x, y); e.wave = wave; e.iq = Balance.raidIq(wave, lvl); e.style = k.raid
        // A vida é medida pela força real de quem está na sala: fica difícil para qualquer nível.
        e.maxHp = near.sumOf { bestDps(it.p) } / count.coerceAtMost(near.size) * Balance.raidHp(wave) * (k.hp / 1000); e.hp = e.maxHp; e.bite = Balance.raidBite(wave) * k.damage / 24; e.prey = focus.id
        return e
    }
    private fun safe(p: Player): Boolean { val b = map.nearestBase(p.x, p.y); return p.level == 0 && p.calm > 4 && dist(b.x, b.y, p.x, p.y) < BASE_R }

    /**
     * Cérebro dos chefões da invasão. O que cada esperteza (iq) libera:
     * 2 mira onde você vai estar; 3 levanta a guarda; 4 prefere quem está fraco e circula; 5 desvia de tiros, bate duas vezes e ganha
     * um segundo golpe especial; 6 ignora a isca; 7 foge para se curar; 8 usa todos os especiais e contra-ataca ao baixar a guarda.
     */
    private fun stepRaid(e: Enemy, dt: Double) {
        val iq = e.iq; val had = e.guard > 0
        e.guard -= dt; e.guardCd -= dt; e.hopCd -= dt; e.special -= dt; e.flee -= dt; e.calm += dt; e.took = max(0.0, e.took - e.maxHp * 0.02 * dt)
        val bait = if (iq < 6) decoys.firstOrNull { dist(it.x, it.y, e.x, e.y) < 620 && abs(it.z - e.z) < 40 } else null
        val foe = if (bait != null) null else players.values.filter { it.alive && it.oculto <= 0 && !brinca.emPaz(it) && dist(it.x, it.y, e.x, e.y) < 3400 && !safe(it) }
            .minByOrNull { dist(it.x, it.y, e.x, e.y) + (if (iq >= 4) 600 * it.hp / it.p.maxHp() else 0.0) - (if (it.id == e.prey) 170 else 0) }
        val tx = bait?.x ?: foe?.x; val ty = bait?.y ?: foe?.y; val tz = bait?.z ?: foe?.z
        if (tx == null || ty == null || tz == null) { e.state = 0; e.prey = ""; return wander(e, dt) }
        e.prey = foe?.id ?: ""
        val d = dist(tx, ty, e.x, e.y); val a = atan2(ty - e.y, tx - e.x); val same = abs(tz - e.z) < 60
        // Onde a pessoa vai estar daqui a pouco, se continuar correndo.
        val run = if (iq >= 2 && foe != null && foe.moving && !foe.climbing) foe.p.speed() * min(1.0, 0.35 + 0.08 * iq) else 0.0; val fx = cos(foe?.ang ?: 0.0) * run; val fy = sin(foe?.ang ?: 0.0) * run

        when (e.state) {
            1 -> { e.t -= dt; if (e.plan == 1 && e.t > 0.2) e.ang = atan2(ty + fy * 0.35 - e.y, tx + fx * 0.35 - e.x); if (e.t <= 0) release(e, tx, ty, tz, fx, fy); return }
            2 -> {
                e.t -= dt; val v = 430 + 22 * iq; slide(e, cos(e.ang) * v * dt, sin(e.ang) * v * dt); e.walking = true
                for (pl in players.values) if (dist(pl.x, pl.y, e.x, e.y) < e.width * 0.5 + 30 && abs(pl.z - e.z) < 60) damage(pl, e.bite * pl.p.maxHp())
                if (e.t <= 0) { if (e.chain > 0) { e.chain--; e.ang = atan2(ty + fy * 0.3 - e.y, tx + fx * 0.3 - e.x); wind(e, 0.34, tx, ty, 1) } else { e.state = 0; e.cd = 1.5 - 0.07 * iq; e.frozen = 0.8 - 0.04 * iq } }
                return
            }
        }
        // ---- defesa ----
        if (iq >= 3 && e.guard <= 0 && e.guardCd <= 0 && e.took > e.maxHp * 0.07) { e.guard = 1.3 + 0.1 * iq; e.guardCd = 9.0 - 0.3 * iq; e.took = 0.0; ev(e.x, e.y) { v("guard"); v(e.id) } }
        if (had && e.guard <= 0 && iq >= 8) { e.cd = 0.0; e.special = 0.0 }
        if (iq >= 5 && e.hopCd <= 0) { val s = shots.firstOrNull { it.owner != "" && !it.back && dist(it.x, it.y, e.x, e.y) < 300 && (e.x - it.x) * it.vx + (e.y - it.y) * it.vy > 0 }
            if (s != null) { e.hopCd = 2.8 - 0.12 * iq; if (r.nextDouble() < 0.3 + 0.05 * iq) { val p = atan2(s.vy, s.vx) + PI / 2 * (if (r.nextBoolean()) 1 else -1); e.kx = cos(p) * 760; e.ky = sin(p) * 760; ev(e.x, e.y) { v("hop"); v(e.id) } } } }
        if (iq >= 7 && !e.healed && e.hp < e.maxHp * 0.35) { e.healed = true; e.flee = 4.5; e.guard = 1.6; ev(e.x, e.y) { v("guard"); v(e.id) } }
        val speed = e.speed * (1.35 + 0.05 * iq) * (if (d > 900) 2.0 else 1.0) * (if (e.guard > 0) 0.45 else 1.0)
        if (e.flee > 0) { if (e.calm > 0.8) e.hp = min(e.maxHp, e.hp + e.maxHp * 0.03 * dt); e.ang = a + PI; e.walking = true; if (!slide(e, cos(e.ang) * speed * 2.2 * dt, sin(e.ang) * speed * 2.2 * dt)) slide(e, cos(e.ang + 1.4) * speed * dt, sin(e.ang + 1.4) * speed * dt); return }
        // ---- ataque ----
        if (e.cd <= 0 && e.guard <= 0) {
            if (e.special <= 0 && d < 1000) {
                val all = Raid.entries; e.style = if (iq >= 8) all[r.nextInt(all.size)] else if (iq >= 5 && r.nextInt(5) < 2) all[(e.k.raid!!.ordinal + 2) % all.size] else e.k.raid
                if (e.style == Raid.INVESTIDA && !same) e.style = Raid.CHUVA
                e.special = 11.0 - 0.5 * iq; e.ang = a; e.chain = 0; val w = if (e.style == Raid.ONDA) 1.05 else 0.8; wind(e, w, tx, ty, 3 + e.style!!.ordinal)
                if (e.style == Raid.ONDA) { val q = quake(e); ev(e.x, e.y) { v("aim"); v(e.x); v(e.y); v(e.z); v(q); v(w) } }
                return
            }
            if (same && d <= e.k.range + 20) { e.ang = a; wind(e, max(0.5, 0.88 - 0.03 * iq), tx, ty, 0); return }
            if (same && d in 170.0..620.0 && r.nextDouble() < dt * (0.7 + 0.1 * iq)) { e.ang = a; e.chain = 0; wind(e, 0.55, tx, ty, 1); return }
            if (d in 200.0..950.0 && r.nextDouble() < dt * (if (same) 0.5 + 0.08 * iq else 1.6)) { e.ang = a; wind(e, 0.7, tx, ty, 2); return }
        }
        // ---- movimento ----
        if (d < e.k.range * 0.8 && same) {
            e.ang = a; if (iq < 4 || e.cd < 0.25) return
            // Enquanto descansa, circula em volta em vez de ficar parado apanhando.
            if (r.nextDouble() < dt * 0.6) e.side = -e.side; val q = a + PI / 2 * e.side + (if (d < e.k.range * 0.45) PI / 5 * e.side else 0.0); e.walking = true; if (!slide(e, cos(q) * speed * 0.9 * dt, sin(q) * speed * 0.9 * dt)) e.side = -e.side; return
        }
        e.walking = true
        if (e.path.isNotEmpty() && e.step < e.path.size) { val w = e.path[e.step]; val b = atan2(w.y - e.y, w.x - e.x); val l = dist(w.x, w.y, e.x, e.y); e.ang = b; if (l < speed * dt + 4) { e.x = w.x; e.y = w.y; e.step++ } else { e.x += cos(b) * speed * dt; e.y += sin(b) * speed * dt }; if (e.pathT <= 0 && map.clear(e.x, e.y, tx, ty)) e.path = emptyList(); return }
        e.ang = a + sin(clock * 1.1 + e.id) * 0.2 * min(1.0, d / 500)
        if (!slide(e, cos(e.ang) * speed * dt, sin(e.ang) * speed * dt) && e.pathT <= 0) { e.path = map.path(0, e.x, e.y, 0, tx, ty, 1600).filter { it.move == Move.WALK && it.level == 0 }; e.step = 0; e.pathT = 1.4 + r.nextDouble() }
    }
    private fun quake(e: Enemy) = e.k.range + 130 + 14 * e.iq

    private fun release(e: Enemy, tx: Double, ty: Double, tz: Double, fx: Double, fy: Double) {
        val iq = e.iq; e.state = 0; e.cd = 1.5 - 0.075 * iq
        if (iq >= 5 && e.plan == 0 && r.nextInt(100) < 25 + 3 * iq) e.cd = 0.12
        fun lob(gx: Double, gy: Double, time: Double, aoe: Double) {
            val hx = e.x + cos(e.ang) * 30; val hy = e.y + sin(e.ang) * 30; val hz = e.z + e.height * 0.65; val g = 1900.0
            shots += Shot(next(), "elob", "", e.k.id, hx, hy, hz, (gx - hx) / time, (gy - hy) / time, (tz + 10 - hz) / time + g * time / 2, time, 0.0, aoe, Effect.NONE, false, 0, e.bite * 0.8)
            ev(gx, gy) { v("aim"); v(gx); v(gy); v(tz); v(aoe); v(time) }
        }
        when (e.plan) {
            0 -> { val reach = e.k.range + 34; for (pl in players.values) if (dist(pl.x, pl.y, e.x, e.y) < reach && abs(pl.z - e.z) < 90) damage(pl, e.bite * pl.p.maxHp()); ev(e.x, e.y) { v("bite"); v(e.id) } }
            1 -> { e.state = 2; e.t = 0.62 + 0.02 * iq }
            2 -> { val time = 0.95; for (i in 0 until 3 + iq / 4) lob(tx + fx * time * 0.7 + (if (i == 0) 0 else r.nextInt(-200, 200)), ty + fy * time * 0.7 + (if (i == 0) 0 else r.nextInt(-200, 200)), time, 95.0) }
            else -> when (Raid.entries[e.plan - 3]) {
                Raid.CHUVA -> for (i in 0 until 6 + iq / 2) { val t = 0.9 + 0.09 * i; val a = i * 2.4; val q = if (i == 0) 0.0 else 70.0 + 26 * i; lob(tx + fx * 0.6 + cos(a) * q, ty + fy * 0.6 + sin(a) * q, t, 100.0) }
                Raid.NUVEM -> for (i in 0..iq / 4) { val a = i * 2.1 + e.id; val q = if (i == 0) 0.0 else 240.0; if (clouds.size < 14) clouds += Cloud(e.k.id, tx + fx * 0.4 + cos(a) * q, ty + fy * 0.4 + sin(a) * q, tz, 135.0 + 5 * iq, 4.5 + 0.2 * iq, e.bite * 0.3) }
                Raid.INVESTIDA -> { e.chain = 1 + iq / 4; e.state = 2; e.t = 0.6; e.ang = atan2(ty + fy * 0.3 - e.y, tx + fx * 0.3 - e.x) }
                Raid.ONDA -> { val q = quake(e); for (pl in players.values) if (dist(pl.x, pl.y, e.x, e.y) < q && abs(pl.z - e.z) < 90) damage(pl, e.bite * 1.2 * pl.p.maxHp()); ev(e.x, e.y) { v("quake"); v(e.id); v(e.x); v(e.y); v(e.z); v(q); v(e.k.id) } }
                Raid.AJUDANTES -> { val n = min(2 + iq / 3, 16 - near(e.x, e.y, e.z, 1300.0).size); for (i in 0 until n) { val a = e.ang + (i - (n - 1) / 2.0) * 0.7; val q = map.free(e.x + cos(a) * 190, e.y + sin(a) * 190); spawn(listOf("apressado", "coxinha", "zumbi", "gelatininha")[r.nextInt(4)], e.lvl, q[0], q[1]); ev(q[0], q[1]) { v("puff"); v(q[0]); v(q[1]) } } }
            }
        }
    }
    private fun stepClouds(dt: Double) {
        for (c in clouds) { c.life -= dt; c.tick -= dt; if (c.tick <= 0) { c.tick = 0.6; for (pl in players.values) if (abs(pl.z - c.z) < 60 && dist(pl.x, pl.y, c.x, c.y) < c.r) damage(pl, c.bite * pl.p.maxHp()) } }
        clouds.removeAll { it.life <= 0 }
    }

    private fun hordes(dt: Double) {
        val h = horde
        if (h == null) {
            hordeT -= dt * (if (players.values.any { val g = Missions.story(it.p).goals.getOrNull(it.p["story:g"].toInt()); g?.kind == "horde" }) 8 else 1)
            if (hordeT <= 0) {
                hordeT = 330.0
                val pl = players.values.elementAt(r.nextInt(players.size)); val b = map.nearestBase(pl.x, pl.y)
                if (dist(b.x, b.y, pl.x, pl.y) < BASE_R + 300 || !pl.alive || enemies.any { it.k.brain == Brain.BOSS && dist(it.x, it.y, pl.x, pl.y) < 2000 }) { hordeT = 25.0; return }
                horde = Horde(next(), pl.x, pl.y, 0, 0); players.values.forEach { toast(it.id, "horde", "Horda chegando!", map.districts[map.districtAt(pl.x, pl.y)].name) }
            }
            return
        }
        players.values.forEach { if (it.alive && dist(it.x, it.y, h.x, h.y) < 1600) h.here += it.id }
        if (players.values.none { it.alive && dist(it.x, it.y, h.x, h.y) < 1900 }) { horde = null; return }
        if (enemies.none { it.hordeId == h.id && !it.dead }) h.left = 0
        if (h.left <= 0) {
            if (h.wave == 3) {
                for (id in h.here) { val pl = players[id] ?: continue; if (dist(pl.x, pl.y, h.x, h.y) > 2200) continue
                    pl.p.add("stat:hordas", 1); pl.p.earn(15L + pl.p.level, "horda"); pl.p.add("part:retalho", 2); fire(pl, "horde", "", 1); toast(id, "hordewin", "Horda vencida!", "+${15 + pl.p.level}") }
                horde = null; return
            }
            h.wave++
            val n = 6 + 3 * h.wave + 3 * (h.here.size - 1); h.left = n; val c = players.values.filter { it.alive }.minByOrNull { dist(it.x, it.y, h.x, h.y) }!!; val l = levelAt(h.x, h.y)
            repeat(n) { val a = it * 6.2832 / n; val kind = if (r.nextInt(3) == 0) mix(map.districtAt(h.x, h.y)) else if (r.nextInt(3) == 0) "apressado" else "zumbi"; spawn(kind, l, c.x + cos(a) * (680 + r.nextInt(0, 260)), c.y + sin(a) * (900 + r.nextInt(0, 260)), 0, h.id, mod(l, kind)) }
            players.values.forEach { if (dist(it.x, it.y, h.x, h.y) < 2000) toast(it.id, "wave", "Onda ${h.wave} de 3") }
        }
    }

    // ---------- fotografia do mundo para cada jogador ----------

    /** Monta a mensagem de cada jogador (só o que está perto dele) e limpa os eventos. */
    fun snapshots(dt: Double): Map<String, String> {
        val out = LinkedHashMap<String, String>()
        for (pl in players.values) {
            pl.profileT -= dt
            val sendProfile = pl.p.version != pl.sentVersion && pl.profileT <= 0
            if (sendProfile) { pl.sentVersion = pl.p.version; pl.profileT = 0.5 }
            out[pl.id] = snapshot(pl, sendProfile)
        }
        events.clear()
        return out
    }

    /** De 0 a 1: quanto a situação está apertada. É o que rege a música. */
    fun tension(me: Player): Double {
        var t = 0.0
        for (e in enemies) { if (e.dead) continue; val d = dist(e.x, e.y, me.x, me.y); if (d < 800) t += (when { e.k.brain == Brain.BOSS -> 0.55; e.k.brain == Brain.MINIBOSS -> 0.36; e.mod != 0 || e.k.brain == Brain.TANK -> 0.13; else -> 0.085 }) * (1 - d / 900) }
        if (horde != null && dist(horde!!.x, horde!!.y, me.x, me.y) < 1600) t += 0.25
        return min(1.0, t + (if (me.alive) 0.25 * (1 - me.hp / me.p.maxHp()) * (if (t > 0.05) 1 else 0) else 0.3))
    }

    fun snapshot(me: Player, withProfile: Boolean): String { fun see(x: Double, y: Double) = abs(x - me.x) < VIEW_X && abs(y - me.y) < VIEW_Y
      return json {
        n("t", clock); n("now", now); n("mapa", Mundo.VERSAO); if (sala != null) s("sala", sala.tipo)
        key("me"); obj {
            s("id", me.id); n("hp", me.hp); n("max", me.p.maxHp()); n("dash", max(0.0, me.dashCd)); n("combo", me.combo); n("comboT", max(0.0, me.comboT) / 4.5); n("tense", tension(me))
            key("pw"); list { v(me.powerCd[0]); v(me.powerCd[1]) }
            n("target", me.target); n("down", if (me.alive || me.levanta > 0) -1.0 else me.downT); n("revive", me.reviveT / 1.6); n("chest", if (me.chest >= 0) me.chestT / 0.55 else 0.0)
            duelos.escreve(me, this); grupos.escreve(me, this); if (online && sala == null) duelos.escrevePaz(me, this); parceria.segue(me.id)?.let { key("segue"); v(it) }
            brinca.acao(me)?.let { a -> key("acao"); list { v(a.id); v(a.texto); v(if (a.pronto) 1 else 0) } }
            brinca.quadro(me)?.let { q -> key("festa"); list { v(q[0] as String); v(q[1] as String); v(q[2] as String); v(q[3] as Double) } }
            val g = brinca.alvo(me) ?: eventos.alvo(me) ?: if (sala != null) null else guide(me); if (g != null) { key("goal"); list { v(g[0]); v(g[1]); v(g[2]) } }
        }
        arr("P", players.values) { p ->
            list {
                v(p.id); v(p.p.name); v(p.x); v(p.y); v(p.z); v(p.ang)
                v(if (!p.alive) 5 else if (p.voo?.jeito == "bonde") 0 else if (p.dashT > 0) 4 else if (p.climbing) 2 else if (p.falling) 3 else if (p.moving) 1 else 0)
                v(p.hp / p.p.maxHp()); v(p.p.level); v(p.p.weapon().id); v(p.p.lookString()); v(p.attacks)
                v((if (p.bubble > 0) 1 else 0) + (if (p.turbo > 0) 2 else 0) + (if (p.hurtT > 0) 4 else 0) + (if (p.furia > 0) 8 else 0) + (if (p.oculto > 0) 16 else 0) + (if (duelos.de(p.id) != null) 32 else 0) + (if (p.levanta > 0) 64 else 0) + (if (duelos.emPaz(p)) 128 else 0)); v(if (p.emoteT > 0) p.emote else 0)
                val arma = p.p.weapon().id; v(if (p.p.dourada(arma)) 1 else 0); v(p.p.rastro()); v(p.p.weaponLevel(arma)); v(duelos.protege(me, p)); v(grupos.cor(me, p))
            }
        }
        arr("E", enemies.filter { !it.dead && see(it.x, it.y) }) { e ->
            list { v(e.id); v(e.k.id); v(e.x); v(e.y); v(e.z); v(e.ang); v(if (e.climbing) 4 else if (e.frozen > 0 && e.state != 2) 3 else e.state); v(max(0.0, e.hp / e.maxHp)); v(e.lvl); v(e.skin); v((if (e.hurt > 0) 1 else 0) + (if (e.burn > 0) 2 else 0) + (if (e.walking && e.frozen <= 0 && e.state != 1) 4 else 0) + (if (e.armor > 0) 8 else 0) + (if (e.guard > 0) 16 else 0)); v(e.mod); v(e.selo) }
        }
        arr("B", shots.filter { see(it.x, it.y) }) { list { v(it.id); v(it.kind); v(it.weapon); v(it.x); v(it.y); v(it.z) } }
        arr("K", pickups.filter { see(it.x, it.y) }) { list { v(it.id); v(it.kind); v(it.x); v(it.y); v(it.z) } }
        arr("S", survivors) { list { v(it.id); v(it.skin); v(it.x); v(it.y); v(it.z); v(it.leader ?: "") } }
        // Sempre vazio: era a chuva de pimenta. Fica aqui porque quem está com a página aberta na versão anterior ainda lê este campo.
        arr("Z", emptyList<Int>()) { }
        if (clouds.isNotEmpty()) arr("N", clouds.filter { see(it.x, it.y) }) { list { v(it.kind); v(it.x); v(it.y); v(it.z); v(it.r); v(it.life) } }
        arr("D", decoys.filter { see(it.x, it.y) }) { list { v(it.x); v(it.y); v(it.z) } }
        arr("O", map.chests.filter { see(it.x, it.y) && chestReady[it.id] > clock }) { v(it.id) }
        arr("X", enemies.filter { !it.dead && it.k.brain == Brain.BOSS }) { list { v(it.x); v(it.y); v(it.k.id) } }
        arr("ev", events.filter { (it.to == null && see(it.x, it.y)) || it.to == me.id }) { e -> list { e.write(this) } }
        // brincadeiras: coisas soltas, o que cada um carrega, o rei (todos sabem onde ele está) e o caldo do Panelão
        val solto = (brinca.coisas + brinca.galinhas + eventos.coisas).filter { dist(it.x, it.y, me.x, me.y) < 2700 }
        if (solto.isNotEmpty()) arr("G", solto) { list { v(it.id); v(it.tipo); v(it.x); v(it.y); v(it.z) } }
        val marcas = players.values.map { it.id to brinca.marca(it) }.filter { it.second.isNotEmpty() }
        if (marcas.isNotEmpty()) arr("L", marcas) { list { v(it.first); v(it.second) } }
        players[brinca.rei]?.let { k -> key("R"); list { v(k.id); v(k.x); v(k.y) } }
        eventos.escreve(me, this); brinca.boneca(me)?.let { b -> key("Q"); list { v(b[0]); v(b[1]) } }
        if (brinca.naPanela > 0) { key("F"); list { v(brinca.naPanela); v(brinca.metaPanela()) } }
        if (territory.isNotEmpty()) { val byOwner = territory.entries.groupBy({ it.value }) { it.key }; key("T"); list { for ((pid, cells) in byOwner) { list { v(pid); list { for (ci in cells) v(ci) } } } } }
        n("tc", terrCols)
        if (withProfile) { key("profile"); raw(me.p.toJson()) }
      } }

    /** Para onde a trilha dourada da missão aponta. */
    private fun guide(pl: Player): DoubleArray? {
        if (survivors.any { it.leader == pl.id }) { val b = map.nearestBase(pl.x, pl.y); return doubleArrayOf(b.x, b.y + 100, 0.0) }
        val m = Missions.story(pl.p); val g = m.goals.getOrNull(pl.p["story:g"].toInt()) ?: return null
        return when (g.kind) {
            "district" -> map.bases[g.target.toInt()].let { doubleArrayOf(it.x, it.y + 100, 0.0) }
            "boss" -> enemies.firstOrNull { it.k.id == g.target && !it.dead }?.let { doubleArrayOf(it.x, it.y, it.z) } ?: bossSpot(m).let { doubleArrayOf(it[0], it[1], 0.0) }
            "rescue" -> survivors.filter { it.leader == null }.minByOrNull { dist(it.x, it.y, pl.x, pl.y) }?.let { doubleArrayOf(it.x, it.y, it.z) }
            "roof" -> map.buildings.filter { pl.lastRoof != it.id + 1 }.minByOrNull { dist(it.ladderX, it.y, pl.x, pl.y) }?.let { doubleArrayOf(it.ladderX, it.y - 40, it.h) }
            "chest" -> map.chests.filter { chestReady[it.id] <= clock }.minByOrNull { dist(it.x, it.y, pl.x, pl.y) + it.z }?.let { doubleArrayOf(it.x, it.y, it.z) }
            else -> null
        }
    }
}
