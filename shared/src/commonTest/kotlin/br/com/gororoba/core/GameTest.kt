package br.com.gororoba.core

import kotlin.math.abs
import kotlin.math.hypot
import kotlin.test.*

class GameTest {
    private val noon = 0L
    private fun rich(p: Profile) { p["coins"] = 1_000_000; p["level"] = 60; Catalog.partIds.forEach { p["part:$it"] = 9999 } }
    private fun World.run(seconds: Double, each: (Int) -> Unit = {}) { repeat((seconds * 20).toInt()) { each(it); tick(0.05, now + 50); if (it % 2 == 0) snapshots(0.1) } }

    @Test fun mundo_e_sempre_igual_e_enorme() {
        val m = City.map; assertEquals(m.toJson(), CityMap().toJson())
        assertTrue(m.width * m.height > 400_000_000); assertTrue(m.buildings.size > 100); assertTrue(m.things.size > 4000); assertTrue(m.chests.size > 300)
        assertTrue(m.districts.size >= 10)
        assertTrue(m.districts[8].name.contains("Castelo")); assertTrue(m.districts[9].name.contains("Montanha"))
    }

    /** Nenhuma arma repete outra, e subir de raridade sempre vale a pena. */
    @Test fun cada_arma_e_unica_e_mais_rara_e_mais_forte() {
        val all = Catalog.allWeapons; assertEquals(all.size, all.map { it.name }.toSet().size, "nome repetido"); assertEquals(all.size, all.map { it.desc }.toSet().size, "frase repetida"); assertEquals(all.size, all.map { it.damage }.toSet().size, "dano repetido")
        for ((low, high) in Rarity.values().toList().zipWithNext()) assertTrue(all.filter { it.rarity == low }.maxOf { it.damage } < all.filter { it.rarity == high }.minOf { it.damage }, "$high precisa bater mais que $low")
        assertEquals(Catalog.weapons.sortedBy { it.damage }, Catalog.weapons, "a lista vai da mais fraca para a mais forte"); assertEquals("vassoura", Catalog.weapons.first().id)
        for ((_, same) in all.groupBy { it.kind }) for ((a, b) in same.sortedBy { it.damage }.zipWithNext()) assertTrue(a.damage / a.cooldown < b.damage / b.cooldown, "${b.id} rende menos que ${a.id}")
    }

    /** Faixa nova: dez personagens de 5 mil a 45 mil, todos com visual próprio, que se compram uma vez só. */
    @Test fun personagens_novos_comecam_em_cinco_mil_e_se_compram_uma_vez() {
        val novos = Catalog.novos; assertEquals(10, novos.size); assertEquals(5_000, novos.first().price)
        assertEquals(novos.sortedBy { it.price }, novos, "do mais barato para o mais caro"); assertTrue(novos.last().price < Catalog.premiums.minOf { it.price })
        assertEquals(Catalog.presets.size, Catalog.presets.map { it.look }.toSet().size, "visual repetido"); assertEquals(Catalog.presets.size, Catalog.presets.map { it.id }.toSet().size, "nome repetido")
        for (n in novos) {
            for ((slot, peca) in Catalog.slots.zip(n.look)) assertTrue(peca.startsWith("$slot.") && Catalog.allCosmeticById[peca] != null, "${n.id}: $peca")
            val p = Profile.fresh("novo", "Nina"); p["level"] = n.minLevel.toLong(); p["coins"] = n.price - 1L
            assertFalse(Rules.act(p, "buypreset", n.id).ok, "${n.id} sem moedas"); assertEquals(n.price - 1L, p.coins)
            p["coins"] = n.price + 7L; assertTrue(Rules.act(p, "buypreset", n.id).ok, n.id); assertEquals(7L, p.coins); assertEquals(n.look, Catalog.slots.map { p.texts["look:$it"] })
            assertTrue(Rules.act(p, "buypreset", "valentao").ok); assertTrue(Rules.act(p, "buypreset", n.id).ok, "vestir de novo é de graça"); assertEquals(7L, p.coins)
        }
    }

    @Test fun catalogo_tem_cinquenta_armas_em_cada_raridade_e_roupas_com_bonus() {
        for (rarity in Rarity.values()) assertTrue(Catalog.weapons.count { it.rarity == rarity } >= 50, rarity.name)
        val p = Profile.fresh("roupa", "Rita"); rich(p)
        val roupa = Catalog.cosmetics.filter { it.slot == "roupa" && (it.strengthBonus > 0 || it.healthBonus > 0) }.maxBy { it.strengthBonus + it.healthBonus }
        val hp = p.maxHp(); val damage = p.weaponDamage(p.weapon())
        assertTrue(Rules.act(p, "buy", roupa.id).ok)
        assertTrue(Rules.act(p, "wear", roupa.id).ok)
        assertEquals(hp + roupa.healthBonus, p.maxHp())
        assertTrue(p.weaponDamage(p.weapon()) > damage)
    }

    @Test fun mini_chefe_da_recompensa_e_aparece_na_tensao() {
        val w = World(noon); val p = Profile.fresh("mini", "Mina"); w.join(p)
        val pl = w.players.getValue("mini"); val e = w.spawn("mini_pedra", 8, pl.x + 60, pl.y)
        assertTrue(w.tension(pl) > 0)
        e.hp = 1.0; w.command(pl.id, "atk:${e.id}:0"); w.tick(0.05, noon)
        assertTrue(e.dead); assertEquals(1, p["stat:minibosses"])
        assertTrue(w.pickups.any { it.kind.startsWith("part:") })
    }

    @Test fun diretor_libera_mini_chefe_a_partir_do_nivel_oito() {
        fun hasMiniBoss(level: Int): Boolean {
            val w = World(noon, level); val p = Profile.fresh("nivel$level", "Jogador")
            p["level"] = level.toLong(); p["upg:vida"] = 100
            w.join(p)
            repeat(3200) { w.tick(0.05, (it + 1) * 50L) }
            return w.enemies.any { it.k.brain == Brain.MINIBOSS }
        }
        assertFalse(hasMiniBoss(7))
        assertTrue(hasMiniBoss(8))
    }

    @Test fun projetil_que_derrota_divisor_pode_criar_filhos_sem_interromper_iteracao() {
        val w = World(noon); val p = Profile.fresh("split", "Sol"); w.join(p)
        val pl = w.players.getValue("split"); val e = w.spawn("gelatina", 1, pl.x + 30, pl.y)
        e.hp = 1.0
        w.shots += Shot(999, "shot", pl.id, "estilingue", e.x, e.y, e.z + 50, 0.0, 0.0, 0.0, 0.3, 10.0, 0.0, Effect.NONE, false, e.id)
        w.tick(0.05, noon)
        assertTrue(e.dead)
        assertTrue(w.enemies.any { it.k.id == "gelatininha" })
    }

    @Test fun toda_base_e_todo_telhado_tem_caminho_de_ida_e_volta() {
        val m = City.map
        for (a in m.bases) for (b in m.bases) {
            val w = m.walk(a.x, a.y + 100, b.x, b.y + 100, 400_000)
            assertTrue(hypot(w.last()[0] - b.x, w.last()[1] - b.y - 100) < 120, "${a.name} até ${b.name}")
        }
        for (b in m.buildings) {
            // casa de sala de dinâmica: o caminho parte da chegada da sala, que não tem ligação com a cidade
            val de = Salas.todas.firstOrNull { it.tem(b.x, b.y) }?.pontos("chegada")?.first()?.let { it.x to it.y } ?: m.nearestBase(b.x, b.y).let { it.x to it.y + 100 }; val up = m.path(0, de.first, de.second, b.id + 1, b.x + b.w / 2, b.y - b.d / 2, 400_000)
            assertEquals(b.id + 1, up.last().level, "telhado ${b.id} (${b.style}) sem acesso")
            assertEquals(0, m.path(b.id + 1, b.x + b.w / 2, b.y - b.d / 2, 0, de.first, de.second, 400_000).last().level)
        }
    }

    @Test fun todo_bau_do_chao_da_para_alcancar() {
        val m = City.map; var far = 0
        for (c in m.chests.filter { it.level == 0 }) { val b = m.nearestBase(c.x, c.y); val w = m.walk(b.x, b.y + 100, c.x, c.y, 400_000); if (w.isEmpty() || hypot(w.last()[0] - c.x, w.last()[1] - c.y) > 74) far++ }
        assertTrue(far <= 3, "$far baús fora de alcance")
    }

    @Test fun jogador_sobe_no_telhado_so_com_um_toque() {
        val w = World(noon); val p = Profile.fresh("a", "Ana"); w.join(p); val pl = w.players["a"]!!
        val b = w.map.buildings.filter { it.district == 0 }.minByOrNull { hypot(it.x - pl.x, it.y - pl.y) }!!
        w.command("a", "mv:${b.x + b.w / 2}:${b.y - b.d / 2}:${b.h}")
        w.run(25.0) { pl.hp = 100.0 }
        assertEquals(b.id + 1, pl.level); assertEquals(b.h, pl.z); assertTrue(p["stat:telhados"] >= 1)
    }

    @Test fun no_maximo_quatro_por_mundo() {
        val w = World(noon)
        repeat(4) { assertTrue(w.join(Profile.fresh("p$it", "P$it"))) }
        assertFalse(w.join(Profile.fresh("p5", "P5"))); assertEquals(4, w.players.size)
        w.leave("p0"); assertTrue(w.join(Profile.fresh("p5", "P5")))
    }

    @Test fun cabeca_da_o_dobro_de_dano_e_conta_na_conquista() {
        val w = World(noon); val p = Profile.fresh("a", "Ana"); p["upg:sorte"] = -5; w.join(p)
        val pl = w.players["a"]!!; val e = w.spawn("bujao", 1, pl.x + 60, pl.y)
        w.command("a", "atk:${e.id}:1"); w.tick(0.05, noon)
        val lost = e.maxHp - e.hp
        assertTrue(lost > 20 && lost < 28, "dano na cabeça foi $lost"); assertEquals(1, p["stat:cabeca"])
    }

    @Test fun esquiva_evita_o_golpe() {
        val w = World(noon); val p = Profile.fresh("a", "Ana"); w.join(p); val pl = w.players["a"]!!
        w.command("a", "dash:1:0"); assertFalse(w.damage(pl, 50.0)); assertEquals(1, p["stat:esquivas"])
        w.run(1.0); assertTrue(w.damage(pl, 5.0))
    }

    @Test fun amigo_levanta_amigo() {
        val w = World(noon); w.join(Profile.fresh("a", "Ana")); w.join(Profile.fresh("b", "Bia"))
        val a = w.players["a"]!!; val b = w.players["b"]!!; b.x = a.x; b.y = a.y
        w.damage(a, 9999.0); assertFalse(a.alive)
        w.run(2.0); assertTrue(a.alive); assertEquals(1, b.p["stat:levantadas"])
    }

    @Test fun abate_em_grupo_conta_para_os_dois() {
        val w = World(noon); w.join(Profile.fresh("a", "Ana")); w.join(Profile.fresh("b", "Bia"))
        val a = w.players["a"]!!; val e = w.spawn("zumbi", 1, a.x + 50, a.y); e.hp = 1.0
        w.command("a", "atk:${e.id}:0"); w.tick(0.05, noon)
        assertTrue(e.dead); assertEquals(1, w.players["b"]!!.p["stat:zumbis"])
    }

    @Test fun entrada_maliciosa_nao_derruba_o_mundo() {
        val w = World(noon); w.join(Profile.fresh("a", "Ana"))
        for (c in listOf("", ":", "mv", "mv:NaN:NaN", "mv:Infinity:1", "mv:1e308:-1e308", "atk:99999:1", "atk:x", "pw:9", "dash:abc", "dash:0:0", "dash:NaN:1", "mv:5:5:1e9", "trip:99", "trip:-1", "emo:999", "x".repeat(5000), "mv:1:2:3:4:5")) w.command("a", c)
        w.run(1.0); val q = w.players["a"]!!; assertTrue(q.x in 0.0..w.map.width && q.y in 0.0..w.map.height && !q.x.isNaN())
    }

    @Test fun nao_da_para_comprar_sem_pagar() {
        val p = Profile.fresh("a", "Ana")
        assertFalse(Rules.act(p, "craft", "varal").ok); assertFalse(Rules.act(p, "buy", "chapeu.coroa").ok)
        assertFalse(Rules.act(p, "wear", "chapeu.coroa").ok); assertFalse(Rules.act(p, "weapon", "varal").ok)
        assertFalse(Rules.act(p, "claim", "zumbis").ok); assertFalse(Rules.act(p, "upgrade", "nada").ok); assertFalse(Rules.act(p, "??", "").ok)
        assertEquals(0, p.coins); assertEquals("vassoura", p.weapon().id)
    }

    @Test fun da_para_montar_turbinar_e_vestir_tudo() {
        val p = Profile.fresh("a", "Ana"); rich(p)
        for (w in Catalog.weapons.drop(1)) { assertTrue(Rules.act(p, "craft", w.id).ok, w.id); assertTrue(Rules.act(p, "boost", w.id).ok, w.id); assertEquals(2, p.weaponLevel(w.id)) }
        for (c in Catalog.cosmetics) { val r = Rules.act(p, if (p.owns(c)) "wear" else "buy", c.id); assertTrue(r.ok, c.id + r.message) }
        assertTrue(p.coins >= 0); assertTrue(p.ledger.isNotEmpty())
    }

    @Test fun conquistas_nao_tem_fim() {
        val p = Profile.fresh("a", "Ana"); p["stat:zumbis"] = 10_000_000
        var n = 0; while (Rules.act(p, "claim", "zumbis").ok) n++
        assertTrue(n > 15); assertTrue(p.coins > 0)
        assertEquals(10, Catalog.achievementTarget(Catalog.achievementById["zumbis"]!!, 0)); assertEquals(50, Catalog.achievementTarget(Catalog.achievementById["zumbis"]!!, 1))
    }

    @Test fun historia_continua_depois_do_ultimo_capitulo() {
        val p = Profile.fresh("a", "Ana")
        repeat(200) { m ->
            assertEquals(m.toLong(), p["story:i"])
            val mission = Missions.story(p)
            for (g in mission.goals) Missions.event(p, g.kind, g.target, g.amount)
        }
        assertTrue(Missions.story(p).title.startsWith("Receita nº"))
    }

    @Test fun dia_e_noite_duram_tres_horas_cada() {
        assertFalse(isNight(0)); assertFalse(isNight(3 * 3600_000L - 1)); assertTrue(isNight(3 * 3600_000L)); assertTrue(isNight(6 * 3600_000L - 1)); assertFalse(isNight(6 * 3600_000L))
    }

    /** Pessoa mediana: ataca o mais próximo, mira na cabeça às vezes, esquiva às vezes e gasta o que ganha. */
    private fun bot(w: World, pl: Player, t: Int, rnd: kotlin.random.Random, spends: Boolean) {
        val id = pl.id; val p = pl.p
        if (t % 8 == 0) { val e = w.enemies.filter { it.level == pl.level }.minByOrNull { hypot(it.x - pl.x, it.y - pl.y) }; val d = e?.let { hypot(it.x - pl.x, it.y - pl.y) } ?: 9e9
            if (d < 420) w.command(id, "atk:${e!!.id}:${if (rnd.nextInt(100) < 40) 1 else 0}") else if (t % 60 == 0) w.command(id, "mv:${pl.x + rnd.nextInt(-700, 700)}:${pl.y + rnd.nextInt(-700, 700)}")
            if (w.enemies.any { it.state == 1 && hypot(it.x - pl.x, it.y - pl.y) < 130 } && rnd.nextInt(100) < 16) { val a = rnd.nextDouble() * 6.28; w.command(id, "dash:${kotlin.math.cos(a)}:${kotlin.math.sin(a)}") } }
        if (t % 240 == 0) { w.command(id, "pw:0"); w.command(id, "pw:1") }
        if (spends && t % 400 == 0) { for (a in Catalog.achievementById.keys) Rules.act(p, "claim", a); for (g in Catalog.weapons.reversed()) if (Rules.act(p, "craft", g.id).ok) break; Rules.act(p, "boost", p.weapon().id); repeat(3) { Rules.act(p, "upgrade", listOf("forca", "vida", "forca", "poder")[rnd.nextInt(4)]) } }
    }

    /** Mede o equilíbrio do nível 1 até o 40: o jogo aperta aos poucos, sem ficar fácil nem impossível. */
    @Test fun equilibrio() {
        println("nível | bairro | derrotados/min | quedas em 10 min | golpes por zumbi")
        for ((lvl, base) in listOf(1 to 0, 5 to 1, 10 to 2, 18 to 4, 28 to 6, 40 to 7)) {
            var kills = 0L; var falls = 0L; var ttk = 0.0
            for (seed in 1..3) {
                val w = World(noon, seed); val p = Profile.fresh("b$lvl", "Bot"); p["level"] = lvl.toLong(); p["lastBase"] = base.toLong(); p["base:$base"] = 1; p["story:i"] = (lvl / 2).toLong()
                // Quem chega nesse nível já gastou com o personagem: metade do nível em cada melhoria e a arma da faixa.
                val u = (lvl * 0.45).toLong(); for (k in listOf("vida", "forca", "poder")) p["upg:$k"] = u; val arm = Catalog.weapons.filter { it.minLevel <= lvl }.takeLast(4).maxByOrNull { it.damage / it.cooldown }!!; p["wpn:${arm.id}"] = 1L + lvl / 6; p.setText("weapon", arm.id)
                w.join(p); val pl = w.players[p.id]!!; val rnd = kotlin.random.Random(seed); val q = w.map.free(pl.x, pl.y + 1000); pl.x = q[0]; pl.y = q[1]
                w.run(600.0) { t -> bot(w, pl, t, rnd, false); if (t % 100 == 0 && pl.alive && hypot(pl.x - w.map.bases[base].x, pl.y - w.map.bases[base].y) < 500) { pl.x = q[0]; pl.y = q[1] } }
                kills += p["stat:zumbis"] + p["stat:monstros"]; falls += p["stat:quedas"]; ttk += Catalog.enemies[0].hp * Balance.enemyHp(w.levelAt(pl.x, pl.y)) / p.weaponDamage(p.weapon())
            }
            println("${lvl.toString().padStart(5)} | ${City.map.districts[base].name.padEnd(16)} | ${kills / 30} | ${falls / 3.0} | ${(ttk / 3 * 10).toInt() / 10.0}")
            assertTrue(kills / 30 in 6..140, "ritmo ruim no nível $lvl: ${kills / 30}/min"); assertTrue(falls / 3.0 <= 14, "difícil demais no nível $lvl")
        }
    }

    /** Robôs jogam 20 minutos com 4 pessoas: nada pode quebrar, ninguém sai do mapa, e o progresso anda. */
    @Test fun vinte_minutos_com_quatro_jogadores() {
        val w = World(noon, 7)
        repeat(4) { val p = Profile.fresh("p$it", "P$it"); if (it > 0) { rich(p); p["level"] = 3 }; w.join(p) }
        val rnd = kotlin.random.Random(3)
        w.run(1200.0) { t ->
            for (pl in w.players.values) { bot(w, pl, t + pl.id.last().code * 3, rnd, true)
                if (t % 700 == 0) { val b = w.map.buildings.filter { hypot(it.x - pl.x, it.y - pl.y) < 2500 }; if (b.isNotEmpty()) { val q = b[rnd.nextInt(b.size)]; w.command(pl.id, "mv:${q.x + 100}:${q.y - 100}:${q.h}") } } }
            for (pl in w.players.values) check(pl.x in 0.0..w.map.width && pl.y in 0.0..w.map.height && pl.z >= -1 && !pl.x.isNaN()) { "saiu do mapa: ${pl.x},${pl.y},${pl.z}" }
            for (e in w.enemies) check(!e.x.isNaN() && e.z >= -1) { "inimigo perdido ${e.k.id}" }
        }
        val p = w.players["p0"]!!.p
        println("p0 nível ${p.level}, moedas ${p.coins}, zumbis ${p["stat:zumbis"]}, monstros ${p["stat:monstros"]}, missões ${p["stat:missoes"]}, quedas ${p["stat:quedas"]}, inimigos vivos ${w.enemies.size}")
        assertTrue(p["stat:zumbis"] + p["stat:monstros"] > 50); assertTrue(p.level > 2); assertTrue(p["stat:missoes"] > 0); assertTrue(w.enemies.size <= 160)
    }
}
