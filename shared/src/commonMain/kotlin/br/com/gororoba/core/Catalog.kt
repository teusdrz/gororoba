package br.com.gororoba.core

import kotlin.math.pow
import kotlin.math.round

/** Tudo que existe no jogo. É a única fonte da verdade: servidor e app leem daqui. */

enum class WeaponKind { MELEE, SPIN, SHOT, LOB, BEAM, SPREAD, BOOMERANG }
enum class Effect { NONE, FIRE, ICE, SHOCK, GOO }
enum class Rarity { COMMON, RARE, EPIC, LEGENDARY }

data class Part(val id: String, val name: String)

data class Weapon(
    val id: String, val name: String, val desc: String, val kind: WeaponKind,
    val damage: Double, val cooldown: Double, val range: Double, val aoe: Double,
    val effect: Effect, val rarity: Rarity, val minLevel: Int, val price: Int, val recipe: Map<String, Int>,
)

/** `caro` = pontos a partir dos quais cada compra passa de um milhão. `passo` = parte do que a pessoa já tem que entra em cada compra. */
data class Upgrade(val id: String, val name: String, val desc: String, val baseCost: Int, val max: Int, val caro: Int = Int.MAX_VALUE, val passo: Double = 0.0)

data class Cosmetic(
    val id: String, val slot: String, val name: String,
    val price: Int, val cloth: Int, val minLevel: Int,
    val rarity: Rarity = Rarity.COMMON, val strengthBonus: Double = 0.0, val healthBonus: Int = 0,
)

enum class Brain { WALKER, RUNNER, TANK, CHARGER, FLYER, BOMBER, SHOOTER, SPLITTER, MINIBOSS, BOSS, FUJAO }

/** Golpe especial de cada chefão da invasão, além do poder de perto. */
enum class Raid { NUVEM, CHUVA, INVESTIDA, ONDA, AJUDANTES }

data class EnemyKind(
    val id: String, val name: String, val zombie: Boolean, val brain: Brain,
    val hp: Double, val damage: Double, val speed: Double, val range: Double,
    val height: Double, val width: Double, val coins: Int, val xp: Int, val skins: Int = 1, val raid: Raid? = null,
)

data class Preset(
    val id: String, val name: String, val desc: String,
    val look: List<String>, val price: Int, val minLevel: Int,
)

data class Achievement(val id: String, val stat: String, val name: String, val text: String, val steps: List<Long>, val reward: Int)

object Catalog {
    val parts = listOf(
        Part("cabo", "Cabo de vassoura"), Part("lamina", "Lâmina"), Part("motor", "Motor de ventilador"),
        Part("pilha", "Pilha"), Part("fita", "Fita adesiva"), Part("mola", "Mola"),
        Part("panela", "Panela"), Part("garrafa", "Garrafa PET"), Part("fogos", "Rojão"),
        Part("prego", "Pregos"), Part("ima", "Ímã"), Part("gelo", "Picolé eterno"),
        Part("pimenta", "Pimenta brava"), Part("retalho", "Retalho"),
        Part("engrenagem", "Engrenagem antiga"), Part("cristal", "Cristal da montanha"), Part("gema", "Gema do castelo"),
    )
    val partIds = parts.map { it.id }

    private fun w(
        id: String, name: String, desc: String, kind: WeaponKind, dmg: Double, cd: Double, range: Double, aoe: Double,
        fx: Effect, lvl: Int, price: Int, vararg recipe: Pair<String, Int>,
    ) = Weapon(
        id, name, desc, kind, dmg, cd, range, aoe, fx,
        when { lvl <= 12 -> Rarity.COMMON; lvl <= 23 -> Rarity.RARE; lvl <= 38 -> Rarity.EPIC; else -> Rarity.LEGENDARY },
        lvl, price, mapOf(*recipe),
    )

    private val originalWeapons = listOf(
        w("vassoura", "Vassoura", "Varreu, morreu.", WeaponKind.MELEE, 12.0, 0.50, 120.0, 0.0, Effect.NONE, 1, 0),
        w("frigideira", "Frigideira", "Faz pééééim na cabeça.", WeaponKind.MELEE, 20.0, 0.62, 112.0, 0.0, Effect.NONE, 1, 10, "panela" to 1, "cabo" to 1),
        w("estilingue", "Estilingue de Coxinha", "Salgado a 200 por hora.", WeaponKind.SHOT, 14.0, 0.48, 520.0, 0.0, Effect.NONE, 1, 15, "cabo" to 1, "mola" to 1),
        w("tacao", "Tacão de Prego", "Taco, prego e má intenção.", WeaponKind.MELEE, 27.0, 0.66, 128.0, 0.0, Effect.NONE, 2, 25, "cabo" to 2, "prego" to 2),
        w("chinelo", "Chinelo Teleguiado", "Toda mãe sabe: ele volta.", WeaponKind.BOOMERANG, 17.0, 0.85, 460.0, 0.0, Effect.NONE, 2, 30, "fita" to 2, "mola" to 1),
        w("raquete", "Raquete Elétrica", "Era para mosquito.", WeaponKind.MELEE, 21.0, 0.44, 120.0, 0.0, Effect.SHOCK, 3, 40, "cabo" to 1, "pilha" to 2),
        w("ventiserra", "Ventiserra", "Refresca e fatia.", WeaponKind.SPIN, 11.0, 0.30, 150.0, 150.0, Effect.NONE, 4, 60, "motor" to 1, "lamina" to 2),
        w("picolanca", "Picolança", "Gela até a alma.", WeaponKind.MELEE, 26.0, 0.58, 150.0, 0.0, Effect.ICE, 5, 70, "cabo" to 2, "gelo" to 2),
        w("foguetepet", "Foguete PET", "Trabalho de ciências nota 10.", WeaponKind.LOB, 40.0, 1.15, 560.0, 150.0, Effect.FIRE, 6, 90, "garrafa" to 2, "fogos" to 1),
        w("guardachuva", "Guarda-Chuva Giratório", "Chuva de sopapo.", WeaponKind.SPIN, 18.0, 0.40, 165.0, 165.0, Effect.NONE, 7, 110, "cabo" to 1, "motor" to 1, "fita" to 2),
        w("soprador", "Soprador de Pimenta", "Hálito de vatapá.", WeaponKind.SPREAD, 9.0, 0.20, 260.0, 0.0, Effect.FIRE, 8, 130, "motor" to 1, "pimenta" to 3),
        w("ioio", "Ioiô Magnético", "Vai, gruda e volta.", WeaponKind.BOOMERANG, 26.0, 0.75, 480.0, 0.0, Effect.SHOCK, 9, 150, "ima" to 2, "fita" to 2),
        w("espalhamilho", "Espalha-Milho", "Pipoca para todos.", WeaponKind.SPREAD, 34.0, 0.80, 300.0, 0.0, Effect.NONE, 10, 180, "panela" to 1, "fogos" to 2, "fita" to 1),
        w("garfosserra", "Garfosserra", "Almoço em dois segundos.", WeaponKind.MELEE, 16.0, 0.20, 130.0, 0.0, Effect.NONE, 12, 220, "motor" to 2, "lamina" to 2, "cabo" to 1),
        w("pressao", "Canhão de Pressão", "Só abra depois do chiado.", WeaponKind.LOB, 66.0, 1.30, 600.0, 190.0, Effect.FIRE, 14, 260, "panela" to 2, "mola" to 2, "pimenta" to 2),
        w("gelatinao", "Martelo Gelatina", "Pesado e treme-treme.", WeaponKind.MELEE, 62.0, 0.95, 160.0, 130.0, Effect.GOO, 16, 300, "cabo" to 2, "garrafa" to 3, "mola" to 2),
        w("lasersqueijo", "Laser de Queijo", "Derrete tudo pelo caminho.", WeaponKind.BEAM, 23.0, 0.42, 620.0, 0.0, Effect.FIRE, 18, 350, "pilha" to 3, "ima" to 2),
        w("pipa", "Pipa Cortante", "Tá no ar, tá na área.", WeaponKind.BOOMERANG, 44.0, 0.80, 600.0, 0.0, Effect.NONE, 20, 400, "lamina" to 3, "fita" to 3, "cabo" to 2),
        w("bumbo", "Bumbo Sônico", "Cadência que empurra.", WeaponKind.SPIN, 40.0, 0.60, 230.0, 230.0, Effect.SHOCK, 23, 480, "panela" to 3, "pilha" to 3),
        w("liquidifura", "Liquidifúria", "Função pulsar infinita.", WeaponKind.SPIN, 24.0, 0.22, 175.0, 175.0, Effect.GOO, 26, 560, "motor" to 3, "lamina" to 3, "garrafa" to 2),
        w("lancageladeira", "Lança-Geladeira", "Entrega expressa de frio.", WeaponKind.LOB, 110.0, 1.40, 620.0, 220.0, Effect.ICE, 30, 650, "gelo" to 5, "motor" to 2),
        w("berrante", "Berrante Elétrico", "O gado zumbi que lute.", WeaponKind.SPREAD, 62.0, 0.65, 360.0, 0.0, Effect.SHOCK, 34, 760, "pilha" to 4, "mola" to 3, "ima" to 2),
        w("espetao", "Espetão Flamejante", "Domingo é dia.", WeaponKind.MELEE, 88.0, 0.55, 185.0, 90.0, Effect.FIRE, 38, 880, "lamina" to 4, "pimenta" to 5, "cabo" to 3),
        w("varal", "Varal de Trovão", "Seca roupa e zumbi.", WeaponKind.BEAM, 70.0, 0.50, 720.0, 0.0, Effect.SHOCK, 45, 1200, "pilha" to 6, "cabo" to 4, "ima" to 4),
        // Armas especiais lendárias — nível 120+, partes raras e visuais extraordinários
        w("cetro_apocalipse", "Cetro do Apocalipse", "Quem segura sente o fim do mundo na palma da mão.", WeaponKind.BEAM, 280.0, 0.48, 780.0, 0.0, Effect.FIRE, 120, 8000, "gema" to 5, "cristal" to 4, "pilha" to 6, "pimenta" to 4),
        w("martelo_trovao", "Martelo do Trovão Eterno", "Cada pancada ecoa por sete quarteirões.", WeaponKind.MELEE, 320.0, 0.70, 200.0, 180.0, Effect.SHOCK, 120, 9500, "gema" to 5, "cristal" to 5, "panela" to 4, "ima" to 6),
        w("furia_estrelas", "Fúria das Estrelas", "Congela até a esperança dos inimigos.", WeaponKind.SPREAD, 180.0, 0.28, 400.0, 0.0, Effect.ICE, 120, 11000, "gema" to 6, "cristal" to 5, "gelo" to 8, "fogos" to 4),
    )
    private fun generatedWeapons(rarity: Rarity): List<Weapon> {
        val texts = WeaponNames.of(rarity); val count = texts.size
        val materials = listOf("cabo", "lamina", "motor", "pilha", "fita", "mola", "panela", "garrafa", "fogos", "prego", "ima", "gelo", "pimenta")
        val kinds = WeaponKind.values(); val effects = Effect.values()
        return (0 until count).map { i ->
            val tier = rarity.ordinal
            val kind = kinds[(i * 3 + tier) % kinds.size]
            val level = when (rarity) {
                Rarity.COMMON -> 1 + i * 12 / count
                Rarity.RARE -> 12 + i * 12 / count
                Rarity.EPIC -> 25 + i * 15 / count
                Rarity.LEGENDARY -> 40 + i * 18 / count
            }
            val first = materials[i % materials.size]
            var second = materials[(i * 5 + 3) % materials.size]
            if (first == second) second = materials[(i + 1) % materials.size]
            val recipe = linkedMapOf(first to (1 + i % (tier + 2)), second to (1 + (i / 3) % (tier + 2)))
            if (rarity == Rarity.RARE) recipe["engrenagem"] = 1 + i % 2
            if (rarity == Rarity.EPIC) recipe["cristal"] = 1 + i % 2
            if (rarity == Rarity.LEGENDARY) { recipe["cristal"] = 2 + i % 2; recipe["gema"] = 1 + i % 3 }
            val range = when (kind) {
                WeaponKind.MELEE -> 125.0 + (i % 4) * 12
                WeaponKind.SPIN -> 175.0 + (i % 4) * 18
                WeaponKind.SHOT -> 540.0 + (i % 5) * 28
                WeaponKind.LOB -> 560.0 + (i % 5) * 30
                WeaponKind.BEAM -> 650.0 + (i % 5) * 28
                WeaponKind.SPREAD -> 330.0 + (i % 5) * 22
                WeaponKind.BOOMERANG -> 500.0 + (i % 5) * 26
            }
            val aoe = when (kind) {
                WeaponKind.SPIN -> range
                WeaponKind.LOB -> 150.0 + tier * 24 + i % 4 * 10
                else -> 0.0
            }
            Weapon(
                id = "arma_${rarity.name.lowercase()}_${(i + 1).toString().padStart(2, '0')}",
                name = texts[i].first, desc = texts[i].second,
                kind = kind, damage = 0.0, cooldown = 0.0, // definidos por `balanced`
                range = range, aoe = aoe, effect = effects[(i + tier) % effects.size], rarity = rarity,
                minLevel = level,
                price = when (rarity) {
                    Rarity.COMMON -> 25 + i * 7
                    Rarity.RARE -> 320 + i * 32
                    Rarity.EPIC -> 1100 + i * 68
                    Rarity.LEGENDARY -> 3000 + i * 180
                },
                recipe = recipe,
            )
        }
    }
    /** Dano da mais fraca e da mais forte de cada raridade. A faixa de cima sempre começa acima do fim da de baixo. */
    private val damageBand = mapOf(Rarity.COMMON to (12.0 to 62.0), Rarity.RARE to (66.0 to 130.0), Rarity.EPIC to (138.0 to 245.0), Rarity.LEGENDARY to (260.0 to 900.0))
    /** O ritmo depende só do tipo: assim, entre armas do mesmo tipo, mais dano é sempre mais força. */
    private fun pace(kind: WeaponKind) = when (kind) {
        WeaponKind.MELEE, WeaponKind.SHOT -> 0.50
        WeaponKind.SPIN, WeaponKind.BEAM, WeaponKind.SPREAD -> 0.60
        WeaponKind.BOOMERANG -> 0.75
        WeaponKind.LOB -> 0.90
    }
    /**
     * Regra única de força: raridade primeiro, depois a posição dentro dela (nível e preço para montar).
     * Não existem duas armas com o mesmo dano, e a última lendária é a mais forte do jogo.
     */
    private fun balanced(list: List<Weapon>): List<Weapon> = Rarity.values().flatMap { rarity ->
        val tier = list.filter { it.rarity == rarity }.sortedWith(compareBy({ it.minLevel }, { it.price })); val (from, to) = damageBand.getValue(rarity)
        val curve = if (rarity == Rarity.LEGENDARY) 1.6 else 1.0; var last = 0.0
        tier.mapIndexed { i, w ->
            val d = maxOf(last + 1, round(from + (to - from) * (i.toDouble() / (tier.size - 1)).pow(curve))); last = d
            w.copy(damage = d, cooldown = pace(w.kind))
        }
    }
    /** Armas exclusivas premium. */
    private val premiumBase = listOf(
        Weapon("lanca_imperial", "Lança Imperial", "Forjada nos salões do castelo real. Inimigos viram confete.", WeaponKind.MELEE, 350.0, 0.58, 220.0, 160.0, Effect.FIRE, Rarity.LEGENDARY, 1, 0, emptyMap()),
        Weapon("arco_celeste", "Arco Celeste", "Flechas de luz que atravessam o céu.", WeaponKind.SHOT, 240.0, 0.32, 820.0, 0.0, Effect.SHOCK, Rarity.LEGENDARY, 1, 0, emptyMap()),
        Weapon("escudo_tempestade", "Escudo da Tempestade", "Gira e esmaga tudo num raio enorme.", WeaponKind.SPIN, 200.0, 0.40, 260.0, 260.0, Effect.ICE, Rarity.LEGENDARY, 1, 0, emptyMap()),
    )
    private val premiumIds = premiumBase.map { it.id }.toSet()
    // As premium ocupam o degrau logo abaixo das três relíquias de nível 120.
    private val arsenal = balanced(originalWeapons + Rarity.values().flatMap { generatedWeapons(it) } + premiumBase.map { it.copy(minLevel = 119) })
    /** Da mais fraca para a mais forte: é nessa ordem que a Oficina mostra. */
    val weapons = arsenal.filter { it.id !in premiumIds }
    val premiumWeapons = arsenal.filter { it.id in premiumIds }.map { it.copy(minLevel = 1) }
    val weaponById = weapons.associateBy { it.id }

    /** Cada personagem tem os próprios dois: a lista inteira está em Poderes.kt. */
    val powers = Poderes.todos
    val powerById = powers.associateBy { it.id }

    val upgrades = listOf(
        Upgrade("vida", "Vida", "Aguenta mais pancada", 20, 71_500, 7_140, 0.10),
        Upgrade("forca", "Força", "Bate mais forte", 25, 9999, 1000, 0.03),
        Upgrade("sorte", "Sorte", "Mais crítico e mais tesouro", 30, 40),
        Upgrade("pernas", "Pernas", "Corre mais rápido", 30, 25),
        Upgrade("poder", "Poder", "Poderes mais fortes", 30, 9999, 1000, 0.03),
    )
    val upgradeById = upgrades.associateBy { it.id }

    val enemies = listOf(
        EnemyKind("zumbi", "Zumbi", true, Brain.WALKER, 30.0, 7.0, 72.0, 62.0, 112.0, 56.0, 1, 5, 6),
        EnemyKind("apressado", "Zumbi Apressado", true, Brain.RUNNER, 22.0, 6.0, 185.0, 60.0, 104.0, 52.0, 1, 7, 3),
        EnemyKind("bujao", "Zumbi Bujão", true, Brain.TANK, 110.0, 16.0, 52.0, 78.0, 140.0, 108.0, 3, 16, 3),
        EnemyKind("coxinha", "Coxinha Brava", false, Brain.CHARGER, 40.0, 11.0, 90.0, 70.0, 104.0, 74.0, 2, 9),
        EnemyKind("pastel", "Pastel de Vento", false, Brain.FLYER, 24.0, 7.0, 150.0, 60.0, 80.0, 84.0, 2, 9),
        EnemyKind("brigadeiro", "Brigadeiro-Bomba", false, Brain.BOMBER, 26.0, 24.0, 135.0, 74.0, 78.0, 72.0, 2, 10),
        EnemyKind("milho", "Milho Metralha", false, Brain.SHOOTER, 34.0, 8.0, 70.0, 430.0, 118.0, 54.0, 2, 11),
        EnemyKind("bule", "Bule Cuspidor", false, Brain.SHOOTER, 52.0, 12.0, 56.0, 380.0, 96.0, 88.0, 3, 13),
        EnemyKind("gelatina", "Gelatina", false, Brain.SPLITTER, 48.0, 8.0, 85.0, 62.0, 88.0, 88.0, 2, 10),
        EnemyKind("gelatininha", "Gelatininha", false, Brain.RUNNER, 14.0, 4.0, 150.0, 50.0, 48.0, 48.0, 1, 3),
        EnemyKind("jaca", "Jaca Ninja", false, Brain.TANK, 130.0, 18.0, 66.0, 80.0, 124.0, 104.0, 4, 18),
        EnemyKind("olhudo", "Ovo Olhudo", false, Brain.FLYER, 40.0, 11.0, 110.0, 70.0, 92.0, 84.0, 3, 14),
        EnemyKind("panelao", "Panelão Sinistro", false, Brain.BOSS, 700.0, 20.0, 62.0, 130.0, 250.0, 230.0, 30, 130),
        EnemyKind("geladeira", "Dona Geladeira", false, Brain.BOSS, 900.0, 24.0, 58.0, 130.0, 300.0, 180.0, 40, 160),
        EnemyKind("espaguete", "Polvo de Espaguete", false, Brain.BOSS, 1000.0, 22.0, 80.0, 150.0, 260.0, 250.0, 50, 190),
        EnemyKind("torradeira", "Torratanque", false, Brain.BOSS, 1100.0, 26.0, 70.0, 140.0, 220.0, 240.0, 60, 220),
        EnemyKind("bolorrei", "Bolo Rei Zumbi", true, Brain.BOSS, 1300.0, 28.0, 56.0, 140.0, 300.0, 230.0, 80, 260),
        // High-level bosses (level 50+, 100+)
        EnemyKind("dragaobeterraba", "Dragão de Beterraba", false, Brain.BOSS, 2800.0, 42.0, 48.0, 180.0, 380.0, 320.0, 150, 500),
        EnemyKind("cogumelocosmico", "Cogumelo Cósmico", false, Brain.BOSS, 2200.0, 36.0, 55.0, 160.0, 340.0, 290.0, 120, 400),
        EnemyKind("vulcaovivo", "Vulcão Vivo", false, Brain.BOSS, 3500.0, 50.0, 40.0, 200.0, 420.0, 380.0, 200, 650),
        EnemyKind("leviatadoqueijo", "Leviatã do Queijo", false, Brain.BOSS, 4000.0, 55.0, 35.0, 220.0, 450.0, 400.0, 250, 800),
        EnemyKind("reimalagueta", "Rei Malagueta Infernal", false, Brain.BOSS, 5000.0, 65.0, 30.0, 240.0, 500.0, 420.0, 350, 1000),
        // New mini-bosses for high-level areas
        EnemyKind("mini_cristal", "Golem de Cristal", false, Brain.MINIBOSS, 600.0, 22.0, 42.0, 135.0, 220.0, 180.0, 35, 140),
        EnemyKind("mini_lava", "Lava Ambulante", false, Brain.MINIBOSS, 500.0, 25.0, 60.0, 120.0, 170.0, 140.0, 30, 120),
        EnemyKind("mini_serra", "Dona Serra", true, Brain.MINIBOSS, 300.0, 13.0, 68.0, 115.0, 180.0, 126.0, 18, 75),
        EnemyKind("mini_pedra", "Pedregulho", false, Brain.MINIBOSS, 360.0, 15.0, 48.0, 125.0, 190.0, 150.0, 22, 90),
        // Chefões da invasão: comida esquecida na geladeira. Só aparecem online, a cada 5 minutos, do mais fraco ao mais forte.
        EnemyKind("bifeestragado", "Bife Estragado", false, Brain.BOSS, 900.0, 20.0, 62.0, 170.0, 330.0, 250.0, 40, 170, raid = Raid.NUVEM),
        EnemyKind("ovopodre", "Ovo Podre", false, Brain.BOSS, 850.0, 20.0, 60.0, 165.0, 320.0, 250.0, 40, 165, raid = Raid.CHUVA),
        EnemyKind("leiteazedo", "Leite Azedo", false, Brain.BOSS, 880.0, 21.0, 58.0, 175.0, 340.0, 230.0, 42, 170, raid = Raid.ONDA),
        EnemyKind("pizzavencida", "Pizza Vencida", false, Brain.BOSS, 820.0, 20.0, 70.0, 170.0, 330.0, 230.0, 42, 170, raid = Raid.CHUVA),
        EnemyKind("dogaoazedo", "Dogão Azedo", false, Brain.BOSS, 860.0, 21.0, 74.0, 175.0, 350.0, 210.0, 44, 175, raid = Raid.INVESTIDA),
        EnemyKind("bananapassada", "Banana Passada", false, Brain.BOSS, 840.0, 21.0, 78.0, 180.0, 360.0, 220.0, 44, 175, raid = Raid.INVESTIDA),
        EnemyKind("tomatepodre", "Tomatão Podre", false, Brain.BOSS, 950.0, 22.0, 60.0, 165.0, 290.0, 250.0, 46, 180, raid = Raid.ONDA),
        EnemyKind("pipocamurcha", "Pipoca Murcha", false, Brain.BOSS, 900.0, 21.0, 66.0, 185.0, 390.0, 240.0, 46, 180, raid = Raid.CHUVA),
        EnemyKind("hamburgao", "Hambúrguer Mofado", false, Brain.BOSS, 1150.0, 24.0, 56.0, 175.0, 320.0, 280.0, 56, 210, raid = Raid.ONDA),
        EnemyKind("sorvetederretido", "Sorvete Derretido", false, Brain.BOSS, 1050.0, 23.0, 60.0, 190.0, 400.0, 220.0, 56, 210, raid = Raid.NUVEM),
        EnemyKind("frangozumbi", "Frango Zumbi", false, Brain.BOSS, 1080.0, 24.0, 76.0, 175.0, 350.0, 260.0, 58, 215, raid = Raid.INVESTIDA),
        EnemyKind("cebolachorona", "Cebola Chorona", false, Brain.BOSS, 1050.0, 23.0, 58.0, 190.0, 350.0, 260.0, 58, 215, raid = Raid.ONDA),
        EnemyKind("refrisemgas", "Refri Sem Gás", false, Brain.BOSS, 1040.0, 24.0, 72.0, 195.0, 380.0, 220.0, 60, 220, raid = Raid.INVESTIDA),
        EnemyKind("rosquinhamofada", "Rosquinha Mofada", false, Brain.BOSS, 1120.0, 24.0, 70.0, 180.0, 360.0, 260.0, 60, 220, raid = Raid.AJUDANTES),
        EnemyKind("pudimtremendao", "Pudim Tremendão", false, Brain.BOSS, 1200.0, 24.0, 54.0, 180.0, 350.0, 280.0, 62, 225, raid = Raid.ONDA),
        EnemyKind("peixepodre", "Peixe Podre", false, Brain.BOSS, 1100.0, 25.0, 72.0, 180.0, 300.0, 260.0, 62, 225, raid = Raid.CHUVA),
        EnemyKind("melanciabomba", "Melancia Bomba", false, Brain.BOSS, 1300.0, 27.0, 58.0, 190.0, 330.0, 280.0, 74, 260, raid = Raid.CHUVA),
        EnemyKind("marmitaesquecida", "Marmita Esquecida", false, Brain.BOSS, 1350.0, 27.0, 54.0, 195.0, 340.0, 290.0, 76, 265, raid = Raid.NUVEM),
        EnemyKind("sushisamurai", "Sushi Samurai", false, Brain.BOSS, 1250.0, 28.0, 82.0, 185.0, 320.0, 270.0, 78, 270, raid = Raid.INVESTIDA),
        EnemyKind("abacatesombrio", "Abacate Sombrio", false, Brain.BOSS, 1320.0, 27.0, 62.0, 190.0, 370.0, 260.0, 78, 270, raid = Raid.AJUDANTES),
        EnemyKind("latadesardinha", "Lata de Sardinhas", false, Brain.BOSS, 1300.0, 27.0, 58.0, 200.0, 350.0, 290.0, 80, 275, raid = Raid.AJUDANTES),
        EnemyKind("linguicaenroscada", "Linguiça Enroscada", false, Brain.BOSS, 1280.0, 28.0, 74.0, 205.0, 380.0, 250.0, 82, 280, raid = Raid.INVESTIDA),
        EnemyKind("condealho", "Conde Alho", false, Brain.BOSS, 1300.0, 28.0, 68.0, 195.0, 370.0, 250.0, 84, 285, raid = Raid.AJUDANTES),
        EnemyKind("brocolisbruto", "Brócolis Brutamonte", false, Brain.BOSS, 1550.0, 30.0, 56.0, 200.0, 410.0, 300.0, 90, 300, raid = Raid.ONDA),
        EnemyKind("reichorume", "Rei Chorume", false, Brain.BOSS, 2000.0, 33.0, 56.0, 220.0, 480.0, 340.0, 140, 450, raid = Raid.NUVEM),
    )
    /** Bichos dos acontecimentos do mundo: não atacam nem entram na lista de inimigos. */
    val bichos = listOf(EnemyKind("larapio", "Larápio", false, Brain.FUJAO, 20.0, 0.0, 260.0, 60.0, 128.0, 86.0, 0, 0))
    val enemyById = (enemies + bichos).associateBy { it.id }
    /** Chefões da história e das missões. */
    val bosses = enemies.filter { it.brain == Brain.BOSS && it.raid == null }.map { it.id }
    val raids = enemies.filter { it.raid != null }

    private fun c(slot: String, id: String, name: String, price: Int, cloth: Int = 0, lvl: Int = 1): Cosmetic {
        val rarity = if (slot != "roupa") Rarity.COMMON else when {
            lvl < 6 -> Rarity.COMMON
            lvl < 14 -> Rarity.RARE
            lvl < 22 -> Rarity.EPIC
            else -> Rarity.LEGENDARY
        }
        val bonus = slot == "roupa" && id != "nenhum" && id != "listrada"
        val strength = if (!bonus) 0.0 else when (rarity) {
            Rarity.COMMON -> 0.02
            Rarity.RARE -> 0.05
            Rarity.EPIC -> 0.09
            Rarity.LEGENDARY -> 0.14
        }
        val health = if (!bonus) 0 else when (rarity) {
            Rarity.COMMON -> 4
            Rarity.RARE -> 10
            Rarity.EPIC -> 20
            Rarity.LEGENDARY -> 35
        }
        return Cosmetic("$slot.$id", slot, name, price, cloth, lvl, rarity, strength, health)
    }

    val cosmetics = listOf(
        c("corpo", "feijao", "Feijão", 0), c("corpo", "gota", "Gota", 0), c("corpo", "ovo", "Ovo", 0), c("corpo", "pera", "Pera", 30),
        c("corpo", "abacate", "Abacate", 80, 0, 3),
        c("corpo", "cacto", "Cacto", 120, 0, 5), c("corpo", "cogumelo", "Cogumelo", 160, 0, 8), c("corpo", "caracol", "Caracol", 200, 0, 10), c("corpo", "estrela", "Estrela", 240, 0, 12), c("corpo", "polvinho", "Polvinho", 320, 0, 16),
        c("corpo", "vulcao", "Vulcão", 420, 0, 19), c("corpo", "morcego", "Morcego", 520, 0, 23),

        c("cor", "tomate", "Tomate", 0), c("cor", "ceu", "Céu", 0), c("cor", "limao", "Limão", 0), c("cor", "manga", "Manga", 0),
        c("cor", "chiclete", "Chiclete", 0), c("cor", "uva", "Uva", 0), c("cor", "menta", "Menta", 25), c("cor", "laranja", "Laranja", 25),
        c("cor", "cacau", "Cacau", 25), c("cor", "nuvem", "Nuvem", 60, 0, 4), c("cor", "noite", "Noite", 60, 0, 4), c("cor", "ouro", "Ouro", 500, 0, 20),

        c("olhos", "normal", "Arregalado", 0), c("olhos", "sono", "Com sono", 0), c("olhos", "bravo", "Bravo", 0), c("olhos", "ciclope", "Ciclope", 20),
        c("olhos", "trio", "Trio", 40, 0, 3), c("olhos", "brilho", "Brilhante", 40, 0, 3), c("olhos", "estrabico", "Vesgo", 30), c("olhos", "coracao", "Apaixonado", 90, 0, 7),

        c("boca", "sorriso", "Sorriso", 0), c("boca", "reta", "Tanto faz", 0), c("boca", "bico", "Bico", 0), c("boca", "dentes", "Dentão", 20),
        c("boca", "lingua", "Linguarudo", 20), c("boca", "bigode", "Bigodão", 50, 0, 3), c("boca", "presa", "Presas", 60, 0, 5), c("boca", "batom", "Beijo", 40),

        c("cabelo", "nenhum", "Careca", 0), c("cabelo", "topete", "Topete", 0), c("cabelo", "franja", "Franja", 0), c("cabelo", "black", "Black Power", 40),
        c("cabelo", "moicano", "Moicano", 50), c("cabelo", "trancas", "Tranças", 60), c("cabelo", "coque", "Coque", 40), c("cabelo", "cachos", "Cachos", 60),
        c("cabelo", "raio", "Raio", 120, 0, 6), c("cabelo", "macarrao", "Miojo", 180, 0, 9),

        c("chapeu", "nenhum", "Sem chapéu", 0), c("chapeu", "bone", "Boné", 20, 1), c("chapeu", "palha", "Chapéu de Palha", 30, 2), c("chapeu", "panela", "Capacete Panela", 45, 1),
        c("chapeu", "cone", "Cone", 50, 1), c("chapeu", "touca", "Touca de Pompom", 60, 3), c("chapeu", "chef", "Chef", 80, 4, 3), c("chapeu", "cartola", "Cartola", 120, 5, 5),
        c("chapeu", "antena", "Antena Maluca", 130, 4, 6), c("chapeu", "abacaxi", "Coroa de Abacaxi", 160, 5, 8), c("chapeu", "cangaco", "Cangaceiro", 200, 6, 10), c("chapeu", "tubarao", "Tubarão", 260, 8, 13),
        c("chapeu", "astronauta", "Astronauta", 340, 9, 17), c("chapeu", "chifres", "Chifrudo", 380, 8, 20), c("chapeu", "coroa", "Coroa Real", 800, 12, 28),

        c("oculos", "nenhum", "Sem óculos", 0), c("oculos", "redondo", "Redondinho", 20, 1), c("oculos", "sol", "De Sol", 35, 1), c("oculos", "coracao", "Coração", 60, 2),
        c("oculos", "tresd", "Cinema 3D", 70, 2, 3), c("oculos", "mergulho", "Mergulho", 90, 3, 5), c("oculos", "monoculo", "Monóculo", 120, 2, 7), c("oculos", "estrela", "Popstar", 180, 4, 10),
        c("oculos", "visor", "Visor Turbo", 300, 6, 15),

        c("roupa", "nenhum", "Peladão", 0), c("roupa", "listrada", "Camiseta Listrada", 0), c("roupa", "macacao", "Macacão Jeans", 35, 2), c("roupa", "praia", "Camisa de Praia", 45, 3),
        c("roupa", "moletom", "Moletom", 55, 3), c("roupa", "junina", "Xadrez Junino", 70, 4, 2), c("roupa", "chuva", "Capa de Chuva", 80, 4, 3), c("roupa", "dez", "Camisa 10", 100, 4, 4),
        c("roupa", "dolma", "Dólmã de Chef", 120, 5, 6), c("roupa", "terno", "Terno Chique", 180, 7, 9), c("roupa", "colete", "Colete de Bolsos", 200, 7, 11), c("roupa", "carnaval", "Carnaval", 280, 10, 14),
        c("roupa", "heroi", "Super-Treco", 360, 10, 18), c("roupa", "espacial", "Traje Espacial", 480, 12, 22), c("roupa", "armadura", "Armadura de Lata", 700, 14, 30),

        c("bota", "branca", "Bota Branca", 0), c("bota", "tenis", "Tênis", 0), c("bota", "galocha", "Galocha", 25, 1), c("bota", "chinelo", "Chinelo", 25, 1),
        c("bota", "coturno", "Coturno", 60, 3, 3), c("bota", "pantufa", "Pantufa de Monstro", 90, 4, 5), c("bota", "patins", "Patins", 150, 5, 9), c("bota", "palhaco", "Sapatão", 200, 6, 12),
        c("bota", "foguete", "Bota-Foguete", 420, 10, 21),

        c("costas", "nenhum", "Nada", 0), c("costas", "mochila", "Mochila", 30, 2), c("costas", "capa", "Capa", 60, 4, 2), c("costas", "violao", "Violão", 110, 3, 6),
        c("costas", "asas", "Asinhas", 190, 6, 10), c("costas", "cauda", "Cauda de Dragão", 260, 7, 14), c("costas", "guardasol", "Guarda-Sol", 300, 8, 16), c("costas", "jato", "Mochila a Jato", 550, 12, 24),
        c("costas", "borboleta", "Borboleta", 650, 14, 27),
    )
    val cosmeticById = cosmetics.associateBy { it.id }
    val slots = listOf("corpo", "cor", "olhos", "boca", "cabelo", "chapeu", "oculos", "roupa", "bota", "costas")
    val defaultLook = mapOf(
        "corpo" to "corpo.feijao", "cor" to "cor.ceu", "olhos" to "olhos.normal", "boca" to "boca.sorriso", "cabelo" to "cabelo.topete",
        "chapeu" to "chapeu.nenhum", "oculos" to "oculos.nenhum", "roupa" to "roupa.listrada", "bota" to "bota.branca", "costas" to "costas.nenhum",
    )

    private val kills = listOf(10L, 50, 100, 250, 500, 1000)
    private val few = listOf(1L, 3, 5, 10, 25, 50)
    private val some = listOf(5L, 15, 30, 60, 120, 250)

    private val baseAchievements = listOf(
        Achievement("zumbis", "stat:zumbis", "Faxina Geral", "Derrote {n} zumbis", kills, 5),
        Achievement("monstros", "stat:monstros", "Fome de Briga", "Derrote {n} monstros de comida", kills, 5),
        Achievement("cabeca", "stat:cabeca", "Na Moleira", "Acerte {n} golpes na cabeça", listOf(5L, 25, 75, 200, 500, 1200), 5),
        Achievement("chefes", "stat:chefes", "Peixe Grande", "Derrote {n} {chefão|chefões}", few, 20),
        Achievement("minibosses", "stat:minibosses", "Caçador de Mini-chefes", "Derrote {n} mini-chefes", few, 15),
        Achievement("combo", "max:combo", "Combo Família", "Faça um combo de {n}", listOf(10L, 20, 35, 50, 80, 120), 10),
        Achievement("missoes", "stat:missoes", "Pau pra Toda Obra", "Complete {n} missões", listOf(3L, 10, 25, 60, 120, 250), 10),
        Achievement("amigos", "stat:missoes_amigos", "Bonde Unido", "Complete {n} {missão|missões} com amigos no mundo", few, 15),
        Achievement("semcair", "stat:missoes_semcair", "Casca Grossa", "Complete {n} missões sem cair", some, 10),
        Achievement("resgates", "stat:resgates", "Coração de Ouro", "Resgate {n} {sobrevivente|sobreviventes}", few, 15),
        Achievement("levanta", "stat:levantadas", "Levanta, Parceiro", "Levante um amigo caído {n} {vez|vezes}", few, 10),
        Achievement("bau", "stat:baus", "Fuçador", "Reviste {n} lugares", listOf(10L, 40, 100, 250, 500, 1000), 5),
        Achievement("pecas", "stat:pecas", "Acumulador", "Junte {n} peças", listOf(20L, 80, 200, 500, 1200, 3000), 5),
        Achievement("inventor", "stat:armas", "Inventor de Rua", "Monte {n} {gambiarra|gambiarras}", listOf(1L, 3, 6, 10, 16, 30, 50, 100, 150, 200), 15),
        Achievement("turbinar", "stat:turbinadas", "Mexe que Melhora", "Turbine armas {n} vezes", some, 10),
        Achievement("estilo", "stat:roupas", "Na Régua", "Tenha {n} peças de visual novas", listOf(3L, 8, 15, 30, 50, 70), 10),
        Achievement("telhado", "stat:telhados", "Gato de Telhado", "Suba em {n} telhados diferentes", listOf(3L, 10, 20, 35, 50, 65), 10),
        Achievement("andarilho", "stat:metros", "Perna pra que Te Quero", "Ande {n} metros", listOf(500L, 2000, 5000, 15000, 40000, 100000), 5),
        Achievement("bairros", "stat:bairros", "Turista", "Conheça {n} bairros", listOf(2L, 4, 6, 8, 10), 20),
        Achievement("noite", "stat:noite", "Coruja", "Derrote {n} inimigos à noite", kills, 5),
        Achievement("poderes", "stat:poderes", "Superpoderoso", "Use poderes {n} vezes", listOf(10L, 40, 100, 250, 500, 1000), 5),
        Achievement("moedas", "stat:moedas", "Porquinho Cheio", "Junte {n} moedas no total", listOf(100L, 500, 1500, 5000, 15000, 50000), 10),
        Achievement("hordas", "stat:hordas", "Segura a Fila", "Sobreviva a {n} {horda|hordas}", few, 15),
        Achievement("esquiva", "stat:esquivas", "Liso que Nem Quiabo", "Escape de {n} golpes esquivando", listOf(5L, 25, 60, 150, 400, 900), 5),
    )
    /** Cada arma ganha a própria conquista infinita: "Derrote N com X". */
    val achievements = baseAchievements + weapons.map {
        Achievement("com_${it.id}", "kill:${it.id}", "Mestre: ${it.name}", "Derrote {n} com ${it.name}", listOf(5L, 25, 75, 200, 500, 1000), 5)
    }
    val achievementById = achievements.associateBy { it.id }

    // ---------- personagens prontos ----------
    val starters = listOf(
        Preset("valentao", "Valentão", "Topete firme e cara de quem não leva desaforo.",
            listOf("corpo.feijao","cor.tomate","olhos.bravo","boca.bico","cabelo.topete","chapeu.nenhum","oculos.nenhum","roupa.listrada","bota.tenis","costas.nenhum"), 0, 1),
        Preset("tranquilo", "Tranquilo", "Calma que dá certo. Ou não, mas tá suave.",
            listOf("corpo.gota","cor.ceu","olhos.sono","boca.reta","cabelo.franja","chapeu.nenhum","oculos.nenhum","roupa.nenhum","bota.branca","costas.nenhum"), 0, 1),
        Preset("festeiro", "Festeiro", "Sorriso largo, chega dançando e sai correndo.",
            listOf("corpo.ovo","cor.chiclete","olhos.normal","boca.sorriso","cabelo.nenhum","chapeu.nenhum","oculos.nenhum","roupa.listrada","bota.tenis","costas.nenhum"), 0, 1),
        Preset("azedinho", "Azedinho", "Verde por fora, bravo por dentro.",
            listOf("corpo.feijao","cor.limao","olhos.bravo","boca.reta","cabelo.topete","chapeu.nenhum","oculos.nenhum","roupa.nenhum","bota.tenis","costas.nenhum"), 0, 1),
        Preset("fofura", "Fofura", "Cor de manga e coração mole.",
            listOf("corpo.gota","cor.manga","olhos.normal","boca.sorriso","cabelo.franja","chapeu.nenhum","oculos.nenhum","roupa.listrada","bota.branca","costas.nenhum"), 0, 1),
    )
    /** Personagens com andar próprio, da faixa de 5 mil a 45 mil moedas. */
    val novos = listOf(
        Preset("craque", "Craque da Várzea", "Camisa 10 de rua: anda fazendo embaixadinha.",
            listOf("corpo.ovo","cor.cacau","olhos.normal","boca.sorriso","cabelo.black","chapeu.nenhum","oculos.nenhum","roupa.dez","bota.tenis","costas.nenhum"), 5000, 1),
        Preset("bailarina", "Bailarina", "Na ponta do pé, salta de um lado ao outro da rua.",
            listOf("corpo.gota","cor.cacau","olhos.brilho","boca.batom","cabelo.coque","chapeu.nenhum","oculos.nenhum","roupa.praia","bota.branca","costas.nenhum"), 8000, 1),
        Preset("vaqueiro", "Vaqueiro", "Galopa no cavalinho de pau e gira o laço.",
            listOf("corpo.feijao","cor.laranja","olhos.normal","boca.bigode","cabelo.topete","chapeu.palha","oculos.nenhum","roupa.junina","bota.galocha","costas.nenhum"), 11000, 2),
        Preset("fada", "Fada das Flores", "Voa batendo as asas e deixa pétalas pelo caminho.",
            listOf("corpo.gota","cor.manga","olhos.brilho","boca.sorriso","cabelo.cachos","chapeu.nenhum","oculos.nenhum","roupa.macacao","bota.pantufa","costas.borboleta"), 15000, 2),
        Preset("capoeira", "Mestre Ginga", "Anda na ginga e, de vez em quando, solta um aú.",
            listOf("corpo.feijao","cor.cacau","olhos.normal","boca.sorriso","cabelo.trancas","chapeu.nenhum","oculos.nenhum","roupa.nenhum","bota.chinelo","costas.violao"), 19000, 3),
        Preset("bruxinha", "Bruxinha", "Vai de vassoura, com o gatinho na garupa.",
            listOf("corpo.pera","cor.limao","olhos.brilho","boca.presa","cabelo.trancas","chapeu.cone","oculos.nenhum","roupa.moletom","bota.coturno","costas.capa"), 23000, 3),
        Preset("robo", "Robô Sucata", "Recolhe os pés e roda em uma roda só.",
            listOf("corpo.feijao","cor.menta","olhos.normal","boca.reta","cabelo.nenhum","chapeu.antena","oculos.visor","roupa.nenhum","bota.tenis","costas.mochila"), 28000, 4),
        Preset("sereia", "Sereia do Rio", "Pega onda em plena calçada, com um siri na cabeça.",
            listOf("corpo.gota","cor.menta","olhos.brilho","boca.sorriso","cabelo.franja","chapeu.nenhum","oculos.nenhum","roupa.nenhum","bota.branca","costas.cauda"), 33000, 4),
        Preset("motoqueira", "Motoqueira", "Sobe na lambreta e empina no meio da rua.",
            listOf("corpo.feijao","cor.chiclete","olhos.normal","boca.sorriso","cabelo.franja","chapeu.bone","oculos.redondo","roupa.moletom","bota.coturno","costas.nenhum"), 39000, 5),
        Preset("princesagelo", "Princesa de Gelo", "Faz nascer uma prancha de gelo e sai deslizando.",
            listOf("corpo.ovo","cor.nuvem","olhos.brilho","boca.sorriso","cabelo.trancas","chapeu.coroa","oculos.nenhum","roupa.chuva","bota.patins","costas.capa"), 45000, 6),
    )
    val premiums = listOf(
        Preset("chef", "Chef Raiz", "Fogão no peito, panela na cabeça e bom humor de feira.",
            listOf("corpo.feijao","cor.menta","olhos.brilho","boca.bigode","cabelo.coque","chapeu.chef","oculos.nenhum","roupa.dolma","bota.coturno","costas.mochila"), 50000, 8),
        Preset("pirata", "Pirata do Mangue", "Um olho só, bota no pé e tesouro no bolso.",
            listOf("corpo.polvinho","cor.cacau","olhos.ciclope","boca.presa","cabelo.black","chapeu.palha","oculos.nenhum","roupa.colete","bota.galocha","costas.mochila"), 55000, 7),
        Preset("ninja", "Ninja das Sombras", "Sumiu e voltou com a panela na cabeça.",
            listOf("corpo.cacto","cor.noite","olhos.bravo","boca.reta","cabelo.nenhum","chapeu.panela","oculos.visor","roupa.heroi","bota.coturno","costas.capa"), 62000, 11),
        Preset("cangaceiro", "Cangaceiro", "Chapéu de couro e alma de cabra da peste.",
            listOf("corpo.cacto","cor.cacau","olhos.bravo","boca.presa","cabelo.moicano","chapeu.cangaco","oculos.sol","roupa.junina","bota.galocha","costas.capa"), 60000, 12),
        Preset("palhaco", "Palhaço Maluco", "Riso nervoso, sapato enorme e um cone na cabeça.",
            listOf("corpo.ovo","cor.chiclete","olhos.estrabico","boca.lingua","cabelo.macarrao","chapeu.cone","oculos.coracao","roupa.carnaval","bota.palhaco","costas.guardasol"), 68000, 14),
        Preset("popstar", "Popstar", "Brilha no palco e na briga.",
            listOf("corpo.pera","cor.chiclete","olhos.coracao","boca.batom","cabelo.cachos","chapeu.touca","oculos.estrela","roupa.carnaval","bota.patins","costas.asas"), 72000, 16),
        Preset("punk", "Punk Rock", "Moicano, atitude e um violão nas costas.",
            listOf("corpo.morcego","cor.uva","olhos.bravo","boca.dentes","cabelo.moicano","chapeu.antena","oculos.sol","roupa.heroi","bota.patins","costas.violao"), 75000, 18),
        Preset("mergulhador", "Mergulhador Abissal", "Desce fundo e traz de volta coisas que ninguém queria.",
            listOf("corpo.caracol","cor.menta","olhos.brilho","boca.bico","cabelo.nenhum","chapeu.astronauta","oculos.mergulho","roupa.espacial","bota.foguete","costas.jato"), 80000, 20),
        Preset("astronauta", "Astronauta", "Já foi pra lua e trouxe saudade.",
            listOf("corpo.cogumelo","cor.nuvem","olhos.brilho","boca.reta","cabelo.nenhum","chapeu.astronauta","oculos.visor","roupa.espacial","bota.foguete","costas.jato"), 85000, 22),
        Preset("dragao", "Dragão Urbano", "Chifre de rua, cauda de beco e fogo nos olhos.",
            listOf("corpo.vulcao","cor.tomate","olhos.trio","boca.presa","cabelo.raio","chapeu.chifres","oculos.nenhum","roupa.armadura","bota.foguete","costas.cauda"), 92000, 25),
        Preset("monarca", "Monarca Lendário", "Coroa na cabeça e trono no coração.",
            listOf("corpo.estrela","cor.ouro","olhos.trio","boca.presa","cabelo.raio","chapeu.coroa","oculos.monoculo","roupa.armadura","bota.foguete","costas.cauda"), 100000, 30),
    )
    val presets = starters + novos + premiums
    val presetById = presets.associateBy { it.id }

    // ---------- itens premium (fora de venda; ficam para quem já tem) ----------
    /** Roupas exclusivas premium. */
    val premiumCosmetics = listOf(
        Cosmetic("roupa.samurai", "roupa", "Samurai Dourado", 0, 0, 1, Rarity.LEGENDARY, 0.18, 50),
        Cosmetic("roupa.galaxia", "roupa", "Traje Galáxia", 0, 0, 1, Rarity.LEGENDARY, 0.16, 45),
        Cosmetic("chapeu.dragao_fogo", "chapeu", "Capacete Dragão de Fogo", 0, 0, 1, Rarity.LEGENDARY),
        Cosmetic("costas.asas_divinas", "costas", "Asas Divinas", 0, 0, 1, Rarity.LEGENDARY),
        Cosmetic("bota.relampago", "bota", "Bota Relâmpago", 0, 0, 1, Rarity.LEGENDARY),
        Cosmetic("oculos.holograma", "oculos", "Visor Holograma", 0, 0, 1, Rarity.LEGENDARY),
    )
    val premiumCosmeticById = premiumCosmetics.associateBy { it.id }
    val allCosmetics = cosmetics + premiumCosmetics
    val allCosmeticById = allCosmetics.associateBy { it.id }

    val premiumWeaponById = premiumWeapons.associateBy { it.id }
    val allWeapons = weapons + premiumWeapons
    val allWeaponById = allWeapons.associateBy { it.id }

    /** Conquistas não têm fim: depois da lista, a meta dobra para sempre. */
    fun achievementTarget(a: Achievement, tier: Int): Long {
        if (tier < a.steps.size) return a.steps[tier]
        if (a.id == "bairros" || a.id == "inventor" || a.id == "telhado" || a.id == "estilo") return Long.MAX_VALUE
        var v = a.steps.last()
        repeat(minOf(tier - a.steps.size + 1, 40)) { v *= 2 }
        return v
    }
    fun achievementReward(a: Achievement, tier: Int): Long = (a.reward.toLong() * (tier + 1)).coerceAtMost(5000)

    fun toJson(): String = json {
        arr("parts", parts) { obj { s("id", it.id); s("name", it.name) } }
        arr("weapons", weapons) {
            obj {
                s("id", it.id); s("name", it.name); s("desc", it.desc); s("kind", it.kind.name.lowercase()); s("rarity", it.rarity.name.lowercase()); n("dmg", it.damage)
                n("cd", it.cooldown); n("range", it.range); n("aoe", it.aoe); s("fx", it.effect.name.lowercase()); n("lvl", it.minLevel); n("price", it.price)
                key("recipe"); obj { it.recipe.forEach { (k, v) -> n(k, v) } }
            }
        }
        arr("powers", powers) { p ->
            obj {
                s("id", p.id); s("name", p.name); s("desc", p.desc); s("hero", p.dono); n("lvl", 1); n("cd", p.cooldown); arr("dur", 1..Poderes.MAXIMO) { l -> v(p.dura(l)) }
                arr("acts", p.acoes) { a -> obj { s("do", a.faz.name.lowercase()); n("at", a.em); n("r", a.raio); n("n", a.vezes); n("gap", a.cada); s("from", a.onde.name.lowercase()); n("time", a.tempo); n("w", a.largo); b("hit", a.dano > 0); b("grow", a.cresce); b("sweep", a.varre); b("back", a.volta); n("mark", a.selo); n("stun", a.tonto) } }
            }
        }
        arr("upgrades", upgrades) { obj { s("id", it.id); s("name", it.name); s("desc", it.desc); n("max", it.max) } }
        arr("emblemas", Prestigio.emblemas) { obj { s("id", it.id); s("name", it.name); s("desc", it.desc) } }
        arr("rastros", Prestigio.rastros) { obj { s("id", it.id); s("name", it.name); s("desc", it.desc); n("desde", it.desde) } }
        arr("cosmetics", cosmetics) { obj { s("id", it.id); s("slot", it.slot); s("name", it.name); s("rarity", it.rarity.name.lowercase()); n("strength", it.strengthBonus); n("health", it.healthBonus); n("price", it.price); n("cloth", it.cloth); n("lvl", it.minLevel) } }
        arr("enemies", enemies + bichos) { obj { s("id", it.id); s("name", it.name); n("h", it.height); n("w", it.width); b("boss", it.brain == Brain.BOSS); b("raid", it.raid != null); b("miniboss", it.brain == Brain.MINIBOSS); b("zombie", it.zombie); b("fly", it.brain == Brain.FLYER) } }
        arr("achievements", achievements) { obj { s("id", it.id); s("stat", it.stat); s("name", it.name); s("text", it.text) } }
        arr("presets", presets) { obj { s("id", it.id); s("name", it.name); s("desc", it.desc); n("price", it.price); n("lvl", it.minLevel); s("look", it.look.joinToString(",") { c -> c.substringAfter('.') }); arr("powers", Poderes.de(it.id)) { p -> v(p.id) } } }
        arr("premiumCosmetics", premiumCosmetics) { obj { s("id", it.id); s("slot", it.slot); s("name", it.name); s("rarity", it.rarity.name.lowercase()); n("strength", it.strengthBonus); n("health", it.healthBonus); n("price", it.price); n("cloth", it.cloth); n("lvl", it.minLevel) } }
        arr("premiumWeapons", premiumWeapons) {
            obj {
                s("id", it.id); s("name", it.name); s("desc", it.desc); s("kind", it.kind.name.lowercase()); s("rarity", it.rarity.name.lowercase()); n("dmg", it.damage)
                n("cd", it.cooldown); n("range", it.range); n("aoe", it.aoe); s("fx", it.effect.name.lowercase()); n("lvl", it.minLevel); n("price", it.price)
                key("recipe"); obj {}
            }
        }
    }
}
