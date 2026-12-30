package br.com.gororoba.core

import kotlin.math.hypot
import kotlin.test.*

/** Invasão dos chefões de comida estragada e duelo entre jogadores. */
class InvasaoTest {
    private fun world(n: Int, level: Int = 10, online: Boolean = true, seed: Int = 3): World { val w = World(0L, seed, online); repeat(n) { val p = Profile.fresh("p$it", "P$it"); p["level"] = level.toLong(); assertTrue(w.join(p)) }; return w }
    /** Deixa todo mundo longe da base e sem morrer, para o relógio andar sem confusão. */
    private fun World.quiet(seconds: Double, each: () -> Unit = {}) { repeat((seconds * 20).toInt()) { players.values.forEach { it.hp = it.p.maxHp() }; each(); tick(0.05, now + 50); if (it % 2 == 0) snapshots(0.1) } }
    private val World.raids get() = enemies.filter { it.k.raid != null && !it.dead }
    private fun World.field(id: String): Player { val pl = players.getValue(id); val q = map.free(map.bases[0].x + 1100, map.bases[0].y + 1100); pl.x = q[0]; pl.y = q[1]; return pl }

    @Test fun sao_vinte_e_cinco_chefoes_novos_e_as_missoes_continuam_com_os_antigos() {
        assertEquals(25, Catalog.raids.size); assertEquals(25, Catalog.raids.map { it.name }.toSet().size); assertEquals(10, Catalog.bosses.size)
        assertEquals("reichorume", Catalog.raids.last().id); assertTrue(Raid.entries.all { s -> Catalog.raids.count { it.raid == s } >= 3 })
    }

    @Test fun quantidade_de_chefoes_segue_a_quantidade_de_pessoas() {
        assertEquals(listOf(1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5), (1..12).map { Balance.raidCount(it) })
        for (n in listOf(1, 2, 3, 6)) { val w = world(n); w.quiet(300.5); assertEquals(Balance.raidCount(n), w.raids.size, "$n pessoas"); assertEquals(w.raids.size, w.raids.map { it.k.id }.toSet().size, "chefão repetido na mesma invasão") }
    }

    @Test fun invasao_so_online_e_exatamente_a_cada_cinco_minutos() {
        val w = world(1); w.quiet(299.0); assertEquals(0, w.raidWave); assertTrue(w.raids.isEmpty()); w.quiet(1.5); assertEquals(1, w.raidWave); w.quiet(300.0); assertEquals(2, w.raidWave)
        val off = world(1, online = false); off.quiet(310.0); assertEquals(0, off.raidWave); assertTrue(off.raids.isEmpty())
    }

    @Test fun cada_invasao_e_mais_dificil_e_mais_esperta() {
        val w = world(1, 40); val pl = w.field("p0"); var hp = 0.0; var bite = 0.0; var iq = 0; val k = Catalog.raids[0]
        for (wave in 1..14) { w.raidWave = wave; val e = w.raider(k, pl); assertTrue(e.maxHp > hp, "vida na $wave"); assertTrue(e.bite >= bite); assertTrue(e.iq >= iq); assertTrue(hypot(e.x - pl.x, e.y - pl.y) > 600); hp = e.maxHp; bite = e.bite; iq = e.iq }
        assertEquals(10, iq); assertTrue(hp > 15 * Balance.raidHp(1) / 20 * 10)
        // Vale para nível altíssimo também: o golpe tira a mesma parte da vida de qualquer pessoa.
        val top = world(1, 900); top.raidWave = 14; val e = top.raider(k, top.field("p0")); val v = top.players.getValue("p0"); v.hurtT = 0.0; v.calm = 0.0; val before = v.hp; top.damage(v, e.bite * v.p.maxHp()); assertTrue(before - v.hp > v.p.maxHp() * 0.3)
    }

    @Test fun chefao_esperto_levanta_a_guarda_e_desvia_de_tiro() {
        val w = world(1, 30); val pl = w.field("p0"); w.raidWave = 9; val e = w.raider(Catalog.raids[4], pl); e.x = pl.x + 90; e.y = pl.y
        e.took = e.maxHp * 0.08; w.tick(0.05, 50); assertTrue(e.guard > 0, "não levantou a guarda")
        val seen = w.snapshot(pl, false); assertTrue(seen.contains("\"E\""))
        val hits = ArrayList<Double>(); for (g in listOf(0.0, 5.0)) { e.guard = g; e.armor = 0; val h = e.hp; pl.cd = 0.0; pl.target = e.id; e.x = pl.x + 60; e.y = pl.y; e.frozen = 1.0; w.tick(0.05, 100); hits += h - e.hp }
        assertTrue(hits[1] < hits[0] * 0.6, "a guarda não protegeu: $hits")
        var hopped = false; for (i in 0 until 60) { e.guard = 0.0; e.frozen = 0.0; e.state = 0; e.hopCd = 0.0; e.x = pl.x + 400; e.y = pl.y; e.kx = 0.0; e.ky = 0.0; w.shots += Shot(9000 + i, "shot", pl.id, "estilingue", e.x - 200, e.y, 60.0, 900.0, 0.0, 0.0, 0.1, 1.0, 0.0, Effect.NONE, false, e.id); w.tick(0.05, 50); if (kotlin.math.abs(e.ky) > 100) { hopped = true; break } }
        assertTrue(hopped, "nunca desviou")
    }

    @Test fun todos_os_golpes_especiais_acontecem_e_machucam() {
        for (style in Raid.entries) { val k = Catalog.raids.first { it.raid == style }; val w = world(1, 20); val pl = w.field("p0"); w.raidWave = 3; val e = w.raider(k, pl); e.x = pl.x + 260; e.y = pl.y; e.special = 0.0; e.cd = 0.0; val hp = pl.p.maxHp(); var low = hp; var clouds = 0; val before = w.enemies.size
            repeat(20 * 12) { pl.moving = false; w.tick(0.05, 50); low = minOf(low, pl.hp); clouds = maxOf(clouds, w.clouds.size); w.snapshots(0.05); if (pl.hp < hp * 0.5) pl.hp = hp }
            assertTrue(low < hp, "$style não machucou"); if (style == Raid.NUVEM) assertTrue(clouds > 0); if (style == Raid.AJUDANTES) assertTrue(w.enemies.size > before) }
    }

    @Test fun chefao_nao_entra_na_base_atras_de_quem_esta_quieto_e_sai_quando_ninguem_enfrenta() {
        val w = world(1, 10); val pl = w.players.getValue("p0"); val b = w.map.bases[0]; pl.x = b.x; pl.y = b.y + 100; w.raidWave = 5; val e = w.raider(Catalog.raids[0], pl)
        w.quiet(25.0) { pl.x = b.x; pl.y = b.y + 100; pl.calm = 9.0; w.enemies.removeAll { it.k.raid == null } }; assertTrue(hypot(e.x - pl.x, e.y - pl.y) > 260, "entrou na base")
        val far = world(1); far.quiet(300.5); val old = far.raids.single(); old.x = 300.0; old.y = 300.0; far.quiet(300.0) { old.x = 300.0; old.y = 300.0 }; assertFalse(old in far.enemies); assertEquals(1, far.raids.size)
    }

    @Test fun derrotar_da_mais_recompensa_nas_invasoes_avancadas() {
        fun prize(wave: Int): Long { val w = world(1, 10); val pl = w.field("p0"); w.raidWave = wave; val e = w.raider(Catalog.raids[0], pl); e.x = pl.x + 60; e.y = pl.y; e.hp = 1.0; e.guard = 0.0; w.command("p0", "atk:${e.id}:0"); w.tick(0.05, 50); assertTrue(e.dead); assertEquals(1, pl.p["stat:chefes"]); return w.pickups.filter { it.kind.startsWith("coin:") }.sumOf { it.kind.substringAfter(':').toLong() } }
        assertTrue(prize(8) >= prize(1))
    }

    // ---------- duelo ----------

    @Test fun da_para_derrubar_outro_jogador_ate_o_fim() {
        val w = world(2); val a = w.field("p0"); val b = w.players.getValue("p1"); b.x = a.x + 60; b.y = a.y; b.hp = 30.0
        var t = 0; while (b.alive && t++ < 400) { w.enemies.clear(); b.x = a.x + 60; b.y = a.y; w.command("p0", "pvp:p1:0"); w.tick(0.05, 50) }
        assertFalse(b.alive, "continuou vivo com ${b.hp}"); assertEquals(0.0, b.hp); assertEquals(1, a.pvpKills)
        // Quem derrubou fica do lado e mesmo assim não levanta a vítima sem querer.
        repeat(60) { w.enemies.clear(); w.tick(0.05, 50) }; assertFalse(b.alive)
        repeat(100) { w.enemies.clear(); w.tick(0.05, 50) }; assertTrue(b.alive, "não voltou para a base"); assertEquals(b.p.maxHp(), b.hp)
    }
    /** Vida cheia, arma inicial, dentro da base: era aqui que a vida subia mais rápido do que caía. */
    @Test fun duelo_dentro_da_base_comecando_com_vida_cheia_tambem_termina() {
        for (nivel in listOf(1, 10, 60, 150)) {
            val w = world(2, nivel); val a = w.players.getValue("p0"); val b = w.players.getValue("p1"); val x = map0(w).first; val y = map0(w).second; a.x = x; a.y = y; b.hp = b.p.maxHp()
            var t = 0; while (b.alive && t++ < 20 * 150) { w.enemies.clear(); b.x = x + 60; b.y = y; w.command("p0", "pvp:p1:0"); w.tick(0.05, 50) }
            println("duelo na base, nível $nivel: ${t / 20} s"); assertFalse(b.alive, "nível $nivel: ainda com ${b.hp} de ${b.p.maxHp()}")
        }
        // Parou de apanhar: em poucos segundos a base volta a curar.
        val w = world(2); val a = w.players.getValue("p0"); val b = w.players.getValue("p1"); val (x, y) = map0(w); a.x = x; a.y = y
        var t = 0; while (b.hp > b.p.maxHp() - 1 && t++ < 100) { w.enemies.clear(); b.x = x + 60; b.y = y; w.command("p0", "pvp:p1:0"); w.tick(0.05, 50) }
        a.pvpTarget = ""; b.hp = 50.0; repeat(100) { w.enemies.clear(); w.tick(0.05, 50) }; assertEquals(50.0, b.hp); repeat(200) { w.enemies.clear(); w.tick(0.05, 50) }; assertEquals(b.p.maxHp(), b.hp)
    }
    @Test fun tocar_em_jogador_longe_vai_ate_ele_e_andar_para_outro_lado_larga() {
        val w = world(2); val a = w.field("p0"); val b = w.players.getValue("p1"); val p = w.map.free(a.x + 700, a.y); b.x = p[0]; b.y = p[1]
        w.command("p0", "pvp:p1:0"); var t = 0; while (b.alive && t++ < 20 * 90) { w.enemies.clear(); w.tick(0.05, 50) }; assertFalse(b.alive, "um toque só tem que bastar; vida ${b.hp}")
        // Tocou e desistiu: andar embora para de bater, para ninguém derrubar amigo sem querer.
        val z = world(2); val c = z.field("p0"); val d = z.players.getValue("p1"); d.x = c.x + 60; d.y = c.y; z.command("p0", "pvp:p1:0"); repeat(20) { z.enemies.clear(); z.tick(0.05, 50) }; assertTrue(d.hp < d.p.maxHp())
        z.command("p0", "mv:${c.x}:${c.y}"); repeat(70) { z.enemies.clear(); z.tick(0.05, 50) }; val hp = d.hp; assertEquals("", c.pvpTarget); repeat(60) { z.enemies.clear(); z.tick(0.05, 50) }; assertTrue(d.alive && d.hp >= hp, "continuou batendo")
    }
    private fun map0(w: World) = w.map.bases[0].let { b -> w.map.free(b.x + 40, b.y + 60).let { it[0] to it[1] } }
    @Test fun terceiro_ainda_pode_levantar_quem_perdeu_o_duelo_e_bolha_protege() {
        val w = world(3); val a = w.field("p0"); val b = w.players.getValue("p1"); val c = w.players.getValue("p2"); b.x = a.x + 60; b.y = a.y; b.hp = 1.0; b.bubble = 2.0
        w.command("p0", "pvp:p1:0"); w.tick(0.05, 50); assertTrue(b.alive); assertEquals(1.0, b.hp); b.bubble = 0.0
        var t = 0; while (b.alive && t++ < 200) { w.enemies.clear(); w.command("p0", "pvp:p1:0"); w.tick(0.05, 50) }; assertFalse(b.alive)
        c.x = b.x + 20; c.y = b.y; repeat(45) { w.enemies.clear(); w.tick(0.05, 50) }; assertTrue(b.alive); assertEquals(1, c.p["stat:levantadas"])
    }
    @Test fun perder_duelo_nao_zera_o_bico_sem_cair() {
        val p = Profile.fresh("z", "Z"); var slot = -1; for (i in 1..200) { p["job0:i"] = i.toLong(); if (Missions.job(p, 0).strict) { slot = 0; break } }; assertEquals(0, slot); p["job0:p"] = 3; p["level"] = 5
        val w = World(0L, 1, true); w.join(p); w.join(Profile.fresh("y", "Y")); val a = w.field("y"); val z = w.players.getValue("z"); z.x = a.x + 50; z.y = a.y; z.hp = 0.5; w.command("y", "pvp:z:0"); w.tick(0.05, 50); assertFalse(z.alive); assertEquals(3, p["job0:p"])
    }

    /** Medida de dificuldade: um grupo mediano enfrentando invasões seguidas. Serve para afinar os números. */
    @Test fun dificuldade_das_invasoes() {
        println("nível | pessoas | invasão | segundos para vencer | quedas")
        for (lvl in listOf(5, 40, 150)) for (n in listOf(1, 3)) for (wave in listOf(1, 3, 6, 10, 14)) {
            val w = World(0L, wave + n, true); repeat(n) { val p = Profile.fresh("b$it", "B$it"); p["level"] = lvl.toLong(); val u = (lvl * 0.45).toLong(); for (k in listOf("vida", "forca", "poder")) p["upg:$k"] = u
                val arm = Catalog.weapons.filter { g -> g.minLevel <= lvl }.takeLast(4 + it).maxByOrNull { g -> g.damage / g.cooldown }!!; p["wpn:${arm.id}"] = 1L + lvl / 6; p.setText("weapon", arm.id); w.join(p) }
            val me = w.field("b0"); w.players.values.forEach { it.x = me.x; it.y = me.y }; w.raidWave = wave; val c = Balance.raidCount(n); val foes = (0 until c).map { w.raider(Catalog.raids[(wave * 2 + it).coerceAtMost(23)], me, c) }
            val rnd = kotlin.random.Random(wave); var t = 0; val limit = 20 * 600
            while (foes.any { !it.dead } && t < limit) { t++
                for (pl in w.players.values) { if (!pl.alive) continue; if (t % 8 == 0) { val e = foes.filter { !it.dead }.minBy { hypot(it.x - pl.x, it.y - pl.y) }; w.command(pl.id, "atk:${e.id}:${if (rnd.nextInt(100) < 40) 1 else 0}"); if (rnd.nextInt(100) < 45 && foes.any { !it.dead && it.state == 1 && it.t < 0.4 && hypot(it.x - pl.x, it.y - pl.y) < 330 }) { val a = rnd.nextDouble() * 6.28; w.command(pl.id, "dash:${kotlin.math.cos(a)}:${kotlin.math.sin(a)}") } }
                    if (t % 240 == 0) { w.command(pl.id, "pw:0"); w.command(pl.id, "pw:1") } }
                w.tick(0.05, 50L * t); if (t % 2 == 0) w.snapshots(0.1) }
            println("${lvl.toString().padStart(5)} | $n | ${wave.toString().padStart(2)} | ${if (t >= limit) "não venceu em 600" else (t / 20).toString()} | ${w.players.values.sumOf { it.p["stat:quedas"] }} | iq ${foes[0].iq}")
        }
    }
}
