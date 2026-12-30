package br.com.gororoba.core

import kotlin.math.pow

/**
 * Progresso de um jogador. Guardado como pares chave/valor para que o banco grave
 * somente o que mudou (cada chave vira uma linha no banco).
 */
class Profile(
    val id: String,
    var name: String,
    val nums: MutableMap<String, Long> = HashMap(),
    val texts: MutableMap<String, String> = HashMap(),
) {
    /** Chaves alteradas desde o último salvamento. */
    val dirtyNums = HashSet<String>()
    val dirtyTexts = HashSet<String>()
    /** Moedas que entraram ou saíram desde o último salvamento, por motivo (vira extrato). */
    val ledger = HashMap<String, Long>()
    var version = 0

    operator fun get(k: String): Long = nums[k] ?: 0L
    operator fun set(k: String, v: Long) { if (nums[k] != v) { nums[k] = v; dirtyNums += k; version++ } }
    fun add(k: String, d: Long) { if (d != 0L) this[k] = this[k] + d }
    fun max(k: String, v: Long) { if (v > this[k]) this[k] = v }
    fun text(k: String, default: String) = texts[k] ?: default
    fun setText(k: String, v: String) { if (texts[k] != v) { texts[k] = v; dirtyTexts += k; version++ } }

    val level: Int get() = this["level"].toInt().coerceAtLeast(1)
    val coins: Long get() = this["coins"]

    fun earn(amount: Long, reason: String) {
        if (amount <= 0) return
        add("coins", amount); add("stat:moedas", amount)
        ledger[reason] = (ledger[reason] ?: 0) + amount
    }
    fun spend(amount: Long, reason: String): Boolean {
        if (amount < 0 || coins < amount) return false
        add("coins", -amount)
        ledger[reason] = (ledger[reason] ?: 0) - amount
        return true
    }

    /** Devolve quantos níveis subiu. */
    fun gainXp(amount: Long): Int {
        var xp = this["xp"] + amount
        var up = 0
        while (xp >= Rules.xpFor(level)) { xp -= Rules.xpFor(level); this["level"] = level + 1L; up++ }
        this["xp"] = xp
        return up
    }

    fun weapon(): Weapon = Catalog.allWeaponById[text("weapon", "vassoura")]?.takeIf { hasWeapon(it.id) } ?: Catalog.weapons[0]
    fun hasWeapon(id: String) = id == "vassoura" || this["wpn:$id"] > 0
    fun weaponLevel(id: String) = this["wpn:$id"].toInt().coerceAtLeast(1)
    fun owns(c: Cosmetic) = (c.price == 0 && c.cloth == 0) || this["own:${c.id}"] > 0
    fun look(slot: String) = text("look:$slot", Catalog.defaultLook.getValue(slot))
    fun lookString() = Catalog.slots.joinToString(",") { look(it).substringAfter('.') }
    /**
     * Personagem que a pessoa está vestindo. Quem trocou uma ou outra peça continua sendo o mesmo personagem;
     * se o visual não parece com nenhum que ela comprou, vale como personagem inicial.
     */
    fun hero(): Preset {
        val mine = Catalog.slots.map { look(it) }
        val best = Catalog.presets.filter { it.price > 0 && this["preset:${it.id}"] > 0 }.maxByOrNull { p -> p.look.indices.count { p.look[it] == mine[it] } }
        return best?.takeIf { p -> p.look.indices.count { p.look[it] == mine[it] } >= 7 } ?: Catalog.starters[0]
    }
    /** Poder do botão 0 ou 1: sempre os do personagem que está em uso. */
    fun power(slot: Int): Power? = Poderes.de(hero().id).getOrNull(slot)
    fun powerLevel(id: String) = (1 + this["pwr:$id"]).coerceIn(1, Poderes.MAXIMO.toLong()).toInt()

    private fun outfit() = Catalog.allCosmeticById[look("roupa")]
    fun maxHp() = 100.0 + 9 * (level - 1) + 14 * this["upg:vida"] + (outfit()?.healthBonus ?: 0)
    fun power() = (1 + 0.045 * (level - 1)) * (1 + 0.10 * this["upg:forca"]) * (1 + (outfit()?.strengthBonus ?: 0.0))
    fun weaponDamage(w: Weapon) = w.damage * (1 + 0.14 * (weaponLevel(w.id) - 1)) * power()
    fun speed() = 300.0 * (1 + 0.02 * this["upg:pernas"])
    fun crit() = 0.05 + 0.01 * this["upg:sorte"]
    fun powerMul() = power() * (1 + 0.10 * this["upg:poder"])

    fun markSaved() { dirtyNums.clear(); dirtyTexts.clear(); ledger.clear() }

    fun toJson(): String = json {
        s("id", id); s("name", name); n("level", level); n("xp", this@Profile["xp"]); n("xpNext", Rules.xpFor(level)); n("coins", coins)
        s("weapon", weapon().id); s("look", lookString())
        key("powers"); list { v(power(0)?.id ?: ""); v(power(1)?.id ?: "") }
        arr("poderes", Poderes.de(hero().id)) { w -> val l = powerLevel(w.id)
            obj { s("id", w.id); n("lvl", l); n("max", Poderes.MAXIMO); n("cost", Poderes.custo(w, l)); n("cd", w.recarga(l)); arr("ficha", Poderes.ficha(w, l, powerMul(), this@Profile["upg:poder"])) { (nome, agora, depois) -> list { v(nome); v(agora); v(depois) } } }
        }
        key("stats"); obj { n("vida", maxHp()); n("forca", weaponDamage(weapon())); n("sorte", crit() * 100); n("pernas", speed()); n("poder", powerMul() * 100) }
        key("costs"); obj { Catalog.upgrades.forEach { n(it.id, Rules.upgradeCost(it, this@Profile["upg:${it.id}"])) } }
        key("nums"); obj { nums.forEach { (k, v) -> if (v != 0L && !k.startsWith("roof:")) n(k, v) } }
        key("story"); Missions.write(this, Missions.storyState(this@Profile))
        arr("jobs", 0..2) { Missions.write(this, Missions.jobState(this@Profile, it)) }
        arr("ach", Catalog.achievements) { a ->
            val tier = this@Profile["ach:${a.id}"].toInt()
            val target = Catalog.achievementTarget(a, tier)
            list { v(a.id); v(tier); v(this@Profile[a.stat]); v(if (target == Long.MAX_VALUE) -1L else target); v(Catalog.achievementReward(a, tier)) }
        }
    }

    companion object {
        fun fresh(id: String, name: String) = Profile(id, name).apply {
            val seed = id.hashCode().toLong() and 0x7fffffff
            this["level"] = 1; this["base:0"] = 1; this["part:cabo"] = 1; this["seed"] = seed
            // Cada pessoa começa com um treco sorteado, para ninguém nascer igual ao amigo.
            val r = kotlin.random.Random(seed.toInt())
            for (slot in listOf("corpo", "cor", "olhos", "boca", "cabelo")) { val free = Catalog.cosmetics.filter { it.slot == slot && it.price == 0 && it.cloth == 0 }; setText("look:$slot", free[r.nextInt(free.size)].id) }
        }
    }
}

object Rules {
    fun xpFor(level: Int): Long = (45 * level.toDouble().pow(1.45)).toLong() + 15
    fun upgradeCost(u: Upgrade, lvl: Long): Long =
        if (lvl >= u.max) -1 else (u.baseCost * 1.17.pow(minOf(lvl, 120).toDouble())).toLong()
    fun weaponUpCost(w: Weapon, lvl: Int): Long = ((20 + w.price * 0.35) * 1.22.pow(minOf(lvl - 1, 100).toDouble())).toLong()
    fun weaponUpParts(w: Weapon, lvl: Int): Map<String, Int> =
        (if (w.recipe.isEmpty()) mapOf("cabo" to 1) else w.recipe).mapValues { (_, q) -> q + (lvl - 1) / 2 }

    class Result(val ok: Boolean, val message: String)
    private fun no(m: String) = Result(false, m)

    /**
     * Toda ação fora da luta passa por aqui, sempre validada no servidor.
     * O app só mostra o resultado: não existe caminho para "se dar" moedas ou itens.
     */
    fun act(p: Profile, action: String, arg: String, arg2: String = ""): Result {
        when (action) {
            "craft" -> {
                val w = Catalog.allWeaponById[arg] ?: return no("Essa arma não existe")
                if (p.hasWeapon(w.id)) return no("Você já tem essa")
                if (p.level < w.minLevel) return no("Liberada no nível ${w.minLevel}")
                if (!hasParts(p, w.recipe)) return no("Faltam peças")
                if (!p.spend(w.price.toLong(), "arma:${w.id}")) return no("Faltam moedas")
                takeParts(p, w.recipe)
                p["wpn:${w.id}"] = 1; p.add("stat:armas", 1); p.setText("weapon", w.id)
                Missions.event(p, "craft", w.id, 1)
                return Result(true, "${w.name} pronta!")
            }
            "boost" -> {
                val w = Catalog.allWeaponById[arg] ?: return no("Essa arma não existe")
                if (!p.hasWeapon(w.id)) return no("Monte essa arma primeiro")
                val lvl = p.weaponLevel(w.id)
                val parts = weaponUpParts(w, lvl)
                if (!hasParts(p, parts)) return no("Faltam peças")
                if (!p.spend(weaponUpCost(w, lvl), "turbinar:${w.id}")) return no("Faltam moedas")
                takeParts(p, parts)
                p["wpn:${w.id}"] = lvl + 1L; p.add("stat:turbinadas", 1)
                return Result(true, "${w.name} nível ${lvl + 1}!")
            }
            "weapon" -> {
                if (Catalog.allWeaponById[arg] == null || !p.hasWeapon(arg)) return no("Você não tem essa arma")
                p.setText("weapon", arg); return Result(true, "")
            }
            "buy" -> {
                val c = Catalog.allCosmeticById[arg] ?: return no("Isso não existe")
                if (p.owns(c)) return no("Você já tem")
                if (p.level < c.minLevel) return no("Liberado no nível ${c.minLevel}")
                if (p["part:retalho"] < c.cloth) return no("Faltam retalhos")
                if (!p.spend(c.price.toLong(), "visual:${c.id}")) return no("Faltam moedas")
                p.add("part:retalho", -c.cloth.toLong())
                p["own:${c.id}"] = 1; p.add("stat:roupas", 1); p.setText("look:${c.slot}", c.id)
                return Result(true, "${c.name} é seu!")
            }
            "wear" -> {
                val c = Catalog.allCosmeticById[arg] ?: return no("Isso não existe")
                if (!p.owns(c)) return no("Você ainda não tem")
                p.setText("look:${c.slot}", c.id); return Result(true, "")
            }
            "upgrade" -> {
                val u = Catalog.upgradeById[arg] ?: return no("Isso não existe")
                val cost = upgradeCost(u, p["upg:$arg"])
                if (cost < 0) return no("Já está no máximo")
                if (!p.spend(cost, "melhoria:$arg")) return no("Faltam moedas")
                p.add("upg:$arg", 1); return Result(true, "${u.name} subiu!")
            }
            "claim" -> {
                val a = Catalog.achievementById[arg] ?: return no("Isso não existe")
                val tier = p["ach:$arg"].toInt()
                if (p[a.stat] < Catalog.achievementTarget(a, tier)) return no("Ainda não terminou")
                p["ach:$arg"] = tier + 1L
                p.earn(Catalog.achievementReward(a, tier), "conquista:$arg")
                return Result(true, "+${Catalog.achievementReward(a, tier)} moedas")
            }
            "powerup" -> {
                val pw = Catalog.powerById[arg] ?: return no("Esse poder não existe")
                if (pw.dono != "" && p["preset:${pw.dono}"] <= 0) return no("Esse poder é de ${Catalog.presetById.getValue(pw.dono).name}")
                val lvl = p.powerLevel(pw.id); val cost = Poderes.custo(pw, lvl)
                if (cost < 0) return no("Já está no máximo")
                if (!p.spend(cost, "poder:${pw.id}")) return no("Faltam moedas")
                p["pwr:${pw.id}"] = lvl.toLong()
                return Result(true, if (Poderes.estrelas(lvl + 1) > Poderes.estrelas(lvl)) "${pw.name} evoluiu!" else "${pw.name} nível ${lvl + 1}!")
            }
            "swapjob" -> {
                val s = arg.toIntOrNull()?.takeIf { it in 0..2 } ?: return no("Missão inválida")
                if (!p.spend(5, "troca_bico")) return no("Faltam moedas")
                Missions.nextJob(p, s); return Result(true, "Missão trocada")
            }
            "buypreset" -> {
                val pr = Catalog.presetById[arg] ?: return no("Personagem não existe")
                if (p.level < pr.minLevel) return no("Liberado no nível ${pr.minLevel}")
                val alreadyOwned = pr.price > 0 && p["preset:${pr.id}"] > 0
                if (!alreadyOwned && pr.price > 0) {
                    if (!p.spend(pr.price.toLong(), "preset:${pr.id}")) return no("Faltam moedas")
                    p["preset:${pr.id}"] = 1
                }
                var unlocked = 0
                for ((i, cosId) in pr.look.withIndex()) {
                    val slot = Catalog.slots[i]
                    val cos = Catalog.allCosmeticById[cosId]
                    if (cos != null && !p.owns(cos)) { p["own:$cosId"] = 1; unlocked++ }
                    p.setText("look:$slot", cosId)
                }
                if (unlocked > 0) p.add("stat:roupas", unlocked.toLong())
                return Result(true, if (!alreadyOwned && pr.price > 0) "${pr.name} é seu!" else "")
            }
            "tutorial" -> {
                val step = arg.toLongOrNull() ?: return no("Passo inválido")
                p.max("tut", step.coerceIn(0, 99)); return Result(true, "")
            }
        }
        return no("Ação desconhecida")
    }

    private fun hasParts(p: Profile, need: Map<String, Int>) = need.all { (k, q) -> p["part:$k"] >= q }
    private fun takeParts(p: Profile, need: Map<String, Int>) = need.forEach { (k, q) -> p.add("part:$k", -q.toLong()) }
}
