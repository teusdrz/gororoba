package br.com.gororoba.core

import kotlin.math.hypot
import kotlin.test.*

/** Poderes de cada personagem: quem tem o quê, níveis, preços e o que acontece na partida. */
class PoderesTest {
    private companion object {
        fun veste(p: Profile, id: String) { p["preset:$id"] = 1; Catalog.presetById.getValue(id).look.forEachIndexed { i, c -> p.setText("look:${Catalog.slots[i]}", c) } }
        fun jogador(id: String, dono: String, nivel: Int = 1, level: Int = 20) = Profile.fresh(id, id).apply { this["level"] = level.toLong(); if (dono != "") veste(this, dono); Poderes.de(dono).forEach { this["pwr:${it.id}"] = nivel - 1L } }
        /** O maior campo aberto do mapa que não faz parte de nenhuma brincadeira de bairro. */
        val vazio: DoubleArray by lazy {
            val m = City.map; val livre = Array(m.height.toInt() / 100) { y -> BooleanArray(m.width.toInt() / 100) { x -> !m.isBlocked(x * 100.0, y * 100.0) && !m.isBlocked(x * 100.0 + 50, y * 100.0) && !m.isBlocked(x * 100.0, y * 100.0 + 50) && !m.isBlocked(x * 100.0 + 50, y * 100.0 + 50) } }
            fun aberto(x: Int, y: Int, w: Int, h: Int) = (y - h..y + h).all { j -> (x - w..x + w).all { i -> livre.getOrNull(j)?.getOrNull(i) == true } } && Bairros.plantas.flatMap { it.pontos }.none { hypot(it.x - x * 100, it.y - y * 100) < 1500 + it.r } && m.bases.none { hypot(it.x - x * 100, it.y - y * 100) < 1500 }
            for (w in 9 downTo 4) for (y in livre.indices) for (x in livre[0].indices) if (aberto(x, y, w, w * 2 / 3)) return@lazy doubleArrayOf(x * 100.0, y * 100.0, w * 100.0)
            error("mapa sem campo aberto")
        }
        /** Mundo vazio, num pedaço aberto da rua, sem ninguém nascendo no meio do teste. */
        class Cena(dono: String, nivel: Int = 1, online: Boolean = false) {
            val w = World(0L, 7, online); val p = jogador("eu", dono, nivel); val pl: Player
            init { w.join(p); pl = w.players.getValue("eu"); pl.x = vazio[0]; pl.y = vazio[1]; w.enemies.clear() }
            val meus = ArrayList<Enemy>(); val eventos = StringBuilder()
            fun inimigo(tipo: String, dx: Double, dy: Double, vida: Double = 1e9, nivelMapa: Int = pl.level) = w.spawn(tipo, 5, pl.x + dx, pl.y + dy, nivelMapa).also { it.maxHp = vida; it.hp = vida; meus += it }
            fun roda(s: Double, solto: Boolean = false, cada: () -> Unit = {}) { repeat((s * 20).toInt()) { if (!solto) { pl.hp = p.maxHp(); pl.hurtT = 1.0 }; pl.cd = 9.0; w.tick(0.05, w.now + 50); w.enemies.retainAll(meus.toSet()); w.shots.clear(); eventos.append(w.snapshots(0.05).getValue("eu")); cada() } }
            fun dano() = meus.sumOf { it.maxHp - it.hp }
        }
    }

    private val todos get() = Catalog.presets.filter { it.price > 0 }.map { it.id } + ""

    @Test fun cada_personagem_tem_dois_poderes_so_dele() {
        assertEquals(44, Catalog.powers.size); assertEquals(44, Catalog.powers.map { it.id }.toSet().size); assertEquals(44, Catalog.powers.map { it.name }.toSet().size); assertEquals(44, Catalog.powers.map { it.desc }.toSet().size)
        for (c in Catalog.presets) { val d = Poderes.de(c.id); assertEquals(2, d.size, c.id); if (c.price > 0) assertTrue(d.all { it.dono == c.id }, "${c.id} sem poder próprio") else assertEquals(listOf("arroto", "turbo"), d.map { it.id }) }
        for (velho in listOf("bolha", "caldinho", "pimenta", "ima", "gelatina", "queijo")) assertNull(Catalog.powerById[velho], "$velho devia ter saído")
        assertTrue(Catalog.powers.all { it.dono == "" || it.dono in Catalog.presetById }, "poder de personagem que não existe")
    }

    @Test fun os_poderes_seguem_o_personagem_que_esta_vestido() {
        val p = Profile.fresh("a", "Ana"); assertEquals(listOf("arroto", "turbo"), listOf(p.power(0)!!.id, p.power(1)!!.id), "quem começa já tem os dois")
        // Quem tinha escolhido um poder que saiu do jogo não fica com o botão quebrado.
        p.setText("power:0", "queijo"); p.setText("power:1", "bolha"); assertEquals(listOf("arroto", "turbo"), listOf(p.power(0)!!.id, p.power(1)!!.id))
        p["coins"] = 5_000_000; p["level"] = 60
        for (c in Catalog.presets) { assertTrue(Rules.act(p, "buypreset", c.id).ok, c.id); assertEquals(Poderes.de(c.id), listOf(p.power(0), p.power(1)), c.id); if (c.price > 0) assertEquals(c.id, p.hero().id) }
        Rules.act(p, "buypreset", "princesagelo"); p.setText("look:bota", "bota.tenis"); p.setText("look:oculos", "oculos.sol"); assertEquals("princesagelo", p.hero().id, "trocar o sapato não tira os poderes")
        // Vestir as peças sem ter comprado o personagem não dá os poderes dele.
        val q = Profile.fresh("b", "Beto"); Catalog.presetById.getValue("monarca").look.forEachIndexed { i, c -> q.setText("look:${Catalog.slots[i]}", c) }; assertEquals("arroto", q.power(0)!!.id)
    }

    @Test fun subir_de_nivel_custa_moeda_e_para_no_dez() {
        val p = Profile.fresh("a", "Ana"); val arroto = Catalog.powerById.getValue("arroto"); val custo = Poderes.custo(arroto, 1)
        p["coins"] = custo - 1; assertFalse(Rules.act(p, "powerup", "arroto").ok); assertEquals(1, p.powerLevel("arroto")); assertEquals(custo - 1, p.coins)
        p["coins"] = custo; assertTrue(Rules.act(p, "powerup", "arroto").ok); assertEquals(2, p.powerLevel("arroto")); assertEquals(0, p.coins); assertEquals(1, p.powerLevel("turbo"), "um poder não sobe o outro")
        assertFalse(Rules.act(p, "powerup", "palacio").ok, "não dá para subir poder de personagem que não é seu"); assertFalse(Rules.act(p, "powerup", "nadaver").ok); assertFalse(Rules.act(p, "power", "queijo", "0").ok)
        p["coins"] = 1_000_000; p["level"] = 60; veste(p, "princesagelo"); var antes = 0L; val evoluiu = ArrayList<Int>()
        for (n in 1 until Poderes.MAXIMO) { val c = Poderes.custo(Catalog.powerById.getValue("palacio"), n); assertTrue(c > antes, "preço sobe no $n"); antes = c; val tinha = p.coins; val r = Rules.act(p, "powerup", "palacio"); assertTrue(r.ok); assertEquals(tinha - c, p.coins); if ("evoluiu" in r.message) evoluiu += n + 1 }
        assertEquals(listOf(4, 7, 10), evoluiu); assertEquals(10, p.powerLevel("palacio")); val fim = p.coins; assertFalse(Rules.act(p, "powerup", "palacio").ok); assertEquals(fim, p.coins, "no máximo não cobra")
        assertTrue(p.dirtyNums.contains("pwr:palacio"), "o nível precisa ir para o banco"); assertEquals(-1, Poderes.custo(arroto, 10))
        // O nível fica guardado quando a pessoa troca de personagem e volta.
        Rules.act(p, "buypreset", "valentao"); assertEquals("arroto", p.power(0)!!.id); Rules.act(p, "buypreset", "princesagelo"); assertEquals(10, p.powerLevel(p.power(1)!!.id))
        p["pwr:palacio"] = 9999; assertEquals(10, p.powerLevel("palacio")); p["pwr:palacio"] = -5; assertEquals(1, p.powerLevel("palacio"))
    }

    @Test fun ficha_sempre_melhora_de_um_nivel_para_o_outro() {
        fun num(s: String) = s.filter { it.isDigit() || it == ',' }.replace(',', '.').toDouble()
        for (w in Catalog.powers) for (n in 1..10) { val f = Poderes.ficha(w, n, 1.0, 0); assertTrue(f.size >= 2, w.id); assertEquals("Recarga", f.last().first)
            for ((nome, a, b) in f) if (nome == "Recarga") assertTrue(if (n == 10) a == b else num(b) < num(a), "${w.id} $n $nome") else assertTrue(num(b) >= num(a), "${w.id} $n $nome $a $b") }
    }

    /** Todos os poderes, nos quatro estágios, com gente comum, chefão, chefão da invasão, no telhado e com a rua vazia. */
    @Test fun todo_poder_funciona_em_qualquer_situacao() {
        for (dono in todos) for (slot in 0..1) { var ultimo = 0.0
            for (nivel in listOf(1, 4, 7, 10)) { val c = Cena(dono, nivel); val pw = c.p.power(slot)!!
                for ((i, t) in listOf("zumbi", "bujao", "coxinha", "panelao", "mini_serra", "bifeestragado").withIndex()) c.inimigo(t, 90.0 + i * 26, (i - 3) * 30.0)
                c.w.command("eu", "pw:$slot"); assertEquals(pw.recarga(nivel), c.pl.powerCd[slot], 1e-9); assertEquals(1, c.w.magias.size); c.w.command("eu", "pw:$slot"); assertEquals(1, c.w.magias.size, "${pw.id} saiu duas vezes")
                c.roda(pw.dura(nivel) + 0.3); assertTrue(c.w.magias.isEmpty(), "${pw.id} não terminou"); assertTrue("\"power\",\"eu\",\"${pw.id}\"" in c.eventos, pw.id); assertFalse("NaN" in c.eventos || "Infinity" in c.eventos, pw.id)
                if (pw.acoes.any { it.dano > 0 }) { assertTrue(c.dano() > ultimo, "${pw.id} nível $nivel não bateu mais forte: ${c.dano()} <= $ultimo"); ultimo = c.dano() }
                assertTrue(c.meus.all { it.frozen < 5 && it.x.isFinite() && it.y.isFinite() }, pw.id)
            }
            val vazio = Cena(dono); vazio.w.command("eu", "pw:$slot"); vazio.roda(5.5); assertTrue(vazio.w.magias.isEmpty())
            val alto = Cena(dono); val b = alto.w.map.buildings.first { it.w > 300 }; alto.pl.level = b.id + 1; alto.pl.z = b.h; alto.pl.x = b.x + b.w / 2; alto.pl.y = b.y - b.d / 2
            alto.inimigo("zumbi", 40.0, 0.0); val la = alto.inimigo("zumbi", 40.0, 0.0, nivelMapa = 0); alto.w.command("eu", "pw:$slot")
            // quem está na rua fica na rua: subindo a escada ele chegaria perto e apanharia de verdade
            alto.roda(5.5) { la.x = alto.pl.x + 40; la.y = alto.pl.y; la.z = 0.0; la.level = 0; la.path = emptyList(); la.climbing = false }; val pw = alto.p.power(slot)!!
            if (pw.acoes.any { it.dano > 0 }) assertTrue(alto.meus[0].hp < alto.meus[0].maxHp, "${pw.id} não funciona no telhado"); if (b.h > 200) assertEquals(la.maxHp, la.hp, "${pw.id} atravessou o prédio")
        }
    }

    @Test fun golpe_que_corre_acerta_cada_um_uma_vez_e_so_na_frente() {
        for (id in listOf("trivela", "boiada", "onda", "espinhos")) { val pw = Catalog.powerById.getValue(id); val c = Cena(pw.dono); val slot = Poderes.de(pw.dono).indexOf(pw)
            val perto = c.inimigo("panelao", 200.0, 0.0); c.inimigo("panelao", 640.0, 0.0); val atras = c.inimigo("zumbi", -330.0, 0.0); val lado = c.inimigo("zumbi", 300.0, 420.0); var golpes = 0; var antes = 1e9
            c.w.command("eu", "pw:$slot"); c.roda(3.0) { if (perto.hp < antes) { golpes++; antes = perto.hp }; c.meus.forEach { it.frozen = 1.0 } }
            assertEquals(1, golpes, id); assertTrue(c.meus[1].hp < 1e9, "$id não chega longe"); assertEquals(1e9, atras.hp, "$id acertou quem estava atrás"); assertEquals(1e9, lado.hp, "$id acertou quem estava de lado") }
        val c = Cena("cangaceiro"); val e = c.inimigo("panelao", 300.0, 0.0); var golpes = 0; var antes = 1e9; c.w.command("eu", "pw:0"); c.roda(2.0) { if (e.hp < antes) { golpes++; antes = e.hp }; e.frozen = 1.0 }; assertEquals(2, golpes, "a peixeira vai e volta")
    }

    @Test fun ajuda_vale_para_a_turma_e_nenhum_poder_machuca_gente() {
        for (dono in todos) for (slot in 0..1) { val w = World(0L, 5, true); val a = jogador("eu", dono); w.join(a); w.join(jogador("amigo", "")); val eu = w.players.getValue("eu"); val am = w.players.getValue("amigo"); val q = w.map.free(w.map.bases[0].x + 1100, w.map.bases[0].y + 1100)
            eu.x = q[0]; eu.y = q[1]; val pw = a.power(slot)!!; eu.hp = 20.0; am.hp = 20.0; w.command("eu", "pw:$slot"); var pressa = false; var forca = false; var escudo = false
            repeat(110) { w.enemies.clear(); am.x = q[0] + 60; am.y = q[1]; am.calm = 0.0; eu.calm = 0.0; w.tick(0.05, w.now + 50); w.snapshots(0.05); pressa = pressa || am.turbo > 0; forca = forca || am.furia > 0; escudo = escudo || eu.bubble > 0 }
            assertTrue(am.hp >= 20.0 && eu.hp >= 20.0, "${pw.id} machucou um amigo"); val cura = pw.acoes.any { it.faz == Faz.CURA }; assertEquals(cura, am.hp > 21, "${pw.id} cura do amigo"); assertEquals(cura, eu.hp > 21, "${pw.id} cura própria")
            assertEquals(pw.acoes.any { it.faz == Faz.TURBO && it.raio > 0 }, pressa, "${pw.id} pressa"); assertEquals(pw.acoes.any { it.faz == Faz.FURIA }, forca, "${pw.id} força"); assertEquals(pw.acoes.any { it.faz == Faz.ESCUDO }, escudo, "${pw.id} escudo") }
        // Cura também levanta quem caiu.
        val w = World(0L, 5, true); w.join(jogador("eu", "fada")); w.join(jogador("amigo", "")); val am = w.players.getValue("amigo"); val eu = w.players.getValue("eu"); am.x = eu.x + 150; am.y = eu.y; am.hp = 0.0; am.downT = 0.0; w.command("eu", "pw:0"); repeat(16) { w.tick(0.05, w.now + 50) }; assertTrue(am.alive)
    }

    @Test fun ninja_some_a_caixa_distrai_e_a_comida_da_forca() {
        val n = Cena("ninja"); val z = n.inimigo("zumbi", 50.0, 0.0); n.w.command("eu", "pw:1"); n.pl.hurtT = 0.0; val vida = n.p.maxHp(); n.pl.hp = vida; n.roda(2.9, solto = true); assertEquals(vida, n.pl.hp, 1e-9, "apanhou invisível"); assertTrue(z.hp < z.maxHp); n.roda(1.0, solto = true); assertTrue(n.pl.oculto <= 0)
        val p = Cena("palhaco"); p.inimigo("zumbi", 300.0, 0.0); p.w.command("eu", "pw:1"); p.roda(1.0); assertEquals(1, p.w.decoys.size); p.roda(3.5); assertTrue(p.w.decoys.isEmpty()); assertTrue(p.dano() > 0)
        fun pancada(comida: Boolean): Double { val c = Cena("chef"); val e = c.inimigo("bujao", 45.0, 0.0); if (comida) c.pl.furia = 5.0; var d = 0.0; repeat(90) { c.pl.cd = 0.0; e.hp = 1e9; e.frozen = 1.0; e.kx = 0.0; e.x = c.pl.x + 45; e.y = c.pl.y; c.pl.hp = vida; c.w.tick(0.05, 50); c.w.enemies.retainAll(c.meus.toSet()); d += 1e9 - e.hp }; return d }
        assertTrue(pancada(true) > pancada(false) * 1.25)
    }

    @Test fun puxao_junta_sem_atravessar_parede_nem_arrastar_chefao_da_invasao() {
        for ((dono, slot) in listOf("vaqueiro" to 0, "astronauta" to 1, "mergulhador" to 1, "craque" to 1)) { val c = Cena(dono); val e = c.inimigo("zumbi", 120.0, 0.0); val f = c.inimigo("zumbi", 330.0, 90.0); val r = c.inimigo("bifeestragado", 250.0, -160.0); val rx = r.x; val ry = r.y
            fun vao() = hypot(e.x - f.x, e.y - f.y)
            val antes = vao(); c.w.command("eu", "pw:$slot"); c.roda(1.3) { r.frozen = 1.0; assertFalse(c.w.map.isBlocked(f.x, f.y), "$dono jogou o inimigo dentro da parede") }; assertTrue(vao() < antes * 0.75, "$dono não juntou: $antes -> ${vao()}"); assertTrue(hypot(r.x - rx, r.y - ry) < 60, "$dono arrastou o chefão") }
    }

    @Test fun sair_no_meio_ou_cair_no_meio_nao_quebra_a_partida() {
        for (dono in todos) for (slot in 0..1) { val c = Cena(dono, 10, true); c.inimigo("zumbi", 100.0, 0.0, 5.0); c.inimigo("gelatina", 130.0, 10.0, 5.0); c.w.join(jogador("outro", "")); c.w.command("eu", "pw:$slot"); c.w.tick(0.05, 50); c.w.tick(0.05, 100); c.w.leave("eu"); repeat(20) { c.w.tick(0.05, 150); c.w.snapshots(0.05) }; assertTrue(c.w.magias.isEmpty())
            val d = Cena(dono); d.inimigo("zumbi", 100.0, 0.0); d.w.command("eu", "pw:$slot"); d.pl.hp = 0.0; d.pl.downT = 0.0; repeat(100) { d.pl.downT = 0.1; d.w.tick(0.05, 50); d.w.snapshots(0.05) }; assertTrue(d.w.magias.isEmpty()); d.w.command("eu", "pw:${1 - slot}"); assertTrue(d.w.magias.isEmpty(), "caído não solta poder") }
    }

    @Test fun catalogo_leva_tudo_que_o_app_precisa() {
        val j = Catalog.toJson(); for (w in Catalog.powers) assertTrue("\"id\":\"${w.id}\",\"name\":\"${w.name}\"" in j, w.id); assertTrue("\"powers\":[\"espinhos\",\"palacio\"]" in j); val p = jogador("a", "princesagelo", 3); assertTrue("\"poderes\":[{\"id\":\"espinhos\",\"lvl\":3,\"max\":10" in p.toJson(), p.toJson().take(600))
    }
}
