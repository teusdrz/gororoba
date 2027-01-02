package br.com.gororoba.core

import kotlin.math.abs
import kotlin.test.*

/** Amigo não machuca amigo, e duelo só com o sim dos dois. */
class DuelosTest {
    private val lugar = City.map.pontos(1, "batata")[0]
    /** Ana (p0), Bia (p1), Caio (p2)... lado a lado, longe da base. [amigos]: pares que o servidor contou. */
    private fun mundo(n: Int, vararg amigos: Pair<Int, Int>): Pair<World, List<Player>> {
        val w = World(0L, 5, online = true).also { it.eventos.parado = true }
        val l = (0 until n).map { i -> w.join(Profile.fresh("p$i", listOf("Ana", "Bia", "Caio", "Duda")[i])); w.players.getValue("p$i").also { it.x = lugar.x - 300 + i * 60; it.y = lugar.y + 200; it.mapa = Mundo.VERSAO; w.command(it.id, "roda:1") } }
        for (i in 0 until n) w.amigosDe("p$i", amigos.filter { i in listOf(it.first, it.second) }.map { "p${if (it.first == i) it.second else it.first}" }.toSet()); return w to l
    }
    private fun World.roda(s: Double, cada: () -> Unit = {}) { repeat((s * 20).toInt()) { cada(); enemies.clear(); tick(0.05, now + 50) } }
    private fun World.foto(p: Player) = snapshot(p, false)
    /** O que apareceu escrito para [p] desde a última foto. */
    private fun World.recados(p: Player): String { val t = Regex("\"ev\":\\[.*?\\]\\]").find(foto(p))?.value ?: ""; return t }
    private fun World.limpa() { snapshots(0.0) }
    private fun World.duelo(a: Player, b: Player) { command(a.id, "duelo:${b.id}"); command(b.id, "duelo:${a.id}:1"); roda(3.05); assertNotNull(duelos.de(a.id)); limpa() }

    @Test fun desconhecido_continua_batendo_como_sempre() { val (w, l) = mundo(2); w.command("p0", "pvp:p1:0"); w.roda(2.0); assertTrue(l[1].hp < l[1].p.maxHp()) }
    @Test fun amigo_nao_apanha_nem_mandando_o_comando_direto() {
        val (w, l) = mundo(2, 0 to 1); w.limpa(); w.command("p0", "pvp:p1:1"); assertEquals("", l[0].pvpTarget); assertTrue("Bia é seu amigo" in w.recados(l[0]), w.recados(l[0]))
        w.roda(3.0) { w.command("p0", "pvp:p1:1"); w.command("p1", "pvp:p0:0") }; assertEquals(l[1].p.maxHp(), l[1].hp); assertEquals(l[0].p.maxHp(), l[0].hp); assertTrue("\"p1\",\"Bia\"" in w.foto(l[0]))
    }
    @Test fun a_foto_diz_quem_esta_protegido() { val (w, l) = mundo(3, 0 to 1); val f = w.foto(l[0])
        fun ultimo(id: String) = f.substringAfter("[\"$id\",\"").substringBefore("]").split(",").let { it[it.size - 2] }
        assertEquals("1", ultimo("p1")); assertEquals("0", ultimo("p2")); assertEquals("0", ultimo("p0"))
    }
    @Test fun ate_o_servidor_contar_os_amigos_ninguem_machuca() {
        val (w, l) = mundo(2); w.leave("p1"); w.join(Profile.fresh("p1", "Bia")); w.confereAmigos("p1"); val b = w.players.getValue("p1"); b.x = l[0].x + 60; b.y = l[0].y; b.voo = null; w.roda(1.0) { w.command("p0", "pvp:p1:0"); w.command("p1", "pvp:p0:0") }
        assertEquals(b.p.maxHp(), b.hp); assertEquals(l[0].p.maxHp(), l[0].hp); w.amigosDe("p1", emptySet()); w.command("p0", "pvp:p1:0"); w.roda(2.0); assertTrue(b.hp < b.p.maxHp(), "desconhecido confirmado: volta a valer")
    }
    @Test fun virar_amigo_no_meio_da_briga_para_na_hora() {
        val (w, l) = mundo(2); w.command("p0", "pvp:p1:0"); w.command("p1", "pvp:p0:0"); w.roda(1.0); assertTrue(l[1].hp < l[1].p.maxHp()); w.limpa()
        w.amigosDe("p0", setOf("p1")); w.amigosDe("p1", setOf("p0")); assertEquals("", l[0].pvpTarget); assertEquals("", l[1].pvpTarget); assertTrue("A briga acabou" in w.recados(l[1])); val v = l[1].hp; w.roda(1.0); assertTrue(l[1].hp >= v)
    }
    @Test fun desfazer_a_amizade_avisa_e_protege_mais_dez_segundos() {
        val (w, l) = mundo(2, 0 to 1); w.limpa(); w.amigosDe("p0", emptySet()); w.amigosDe("p1", emptySet()); for (p in l) assertEquals(1, Regex("não são mais amigos").findAll(w.recados(p)).count(), "um aviso só para cada um")
        w.roda(9.5) { w.command("p0", "pvp:p1:0") }; assertEquals(l[1].p.maxHp(), l[1].hp); assertTrue("ainda vale" in w.recados(l[0])); w.roda(3.0) { if (l[0].pvpTarget.isEmpty()) w.command("p0", "pvp:p1:0") }; assertTrue(l[1].hp < l[1].p.maxHp())
    }
    @Test fun entrar_no_mundo_com_amigos_nao_enche_a_tela_de_avisos() { val (w, l) = mundo(2, 0 to 1); assertFalse("amigos" in w.recados(l[0])); w.leave("p1"); w.join(Profile.fresh("p1", "Bia")); w.confereAmigos("p1"); w.amigosDe("p1", setOf("p0")); assertFalse("amig" in w.recados(l[0])) }

    @Test fun duelo_so_comeca_com_o_sim_dos_dois() {
        val (w, l) = mundo(2, 0 to 1); w.limpa(); w.command("p0", "duelo:p1"); assertTrue("Desafio enviado para Bia" in w.recados(l[0])); assertTrue("\"desafio\":[\"p0\"" in w.foto(l[1])); assertFalse("\"desafio\"" in w.foto(l[0])); assertNull(w.duelos.de("p0"))
        w.roda(1.0) { w.command("p0", "pvp:p1:0") }; assertEquals(l[1].p.maxHp(), l[1].hp, "desafiar não libera bater")
        w.command("p1", "duelo:p0:1"); assertTrue("\"duelo\":[\"p1\"" in w.foto(l[0])); assertFalse("\"desafio\"" in w.foto(l[1])); w.roda(2.5) { w.command("p0", "pvp:p1:0") }; assertEquals(l[1].p.maxHp(), l[1].hp, "a contagem ainda não acabou")
        w.roda(3.0) { if (l[0].pvpTarget.isEmpty()) w.command("p0", "pvp:p1:0") }; assertTrue(l[1].hp < l[1].p.maxHp() || w.duelos.de("p0") == null)
    }
    @Test fun quem_perde_levanta_ali_mesmo_com_a_vida_cheia() {
        val (w, l) = mundo(2, 0 to 1); val (a, b) = l; w.duelo(a, b); val quedas = b.p["stat:quedas"]; val moedas = b.p.coins; var k = 0; while (b.alive && k++ < 1100) { if (a.pvpTarget.isEmpty()) w.command("p0", "pvp:p1:0"); w.roda(0.05) }
        assertFalse(b.alive); val r = w.recados(a); assertTrue("[\"fimduelo\",\"venceu\",\"Bia\"]" in r, r); assertTrue("[\"fimduelo\",\"perdeu\",\"Ana\"]" in w.recados(b)); val (x, y) = b.x to b.y; assertTrue("\"down\":-1" in w.foto(b), "sem a tela de esperar ajuda")
        w.roda(1.7); assertTrue(b.alive); assertEquals(b.p.maxHp(), b.hp); assertTrue(abs(b.x - x) + abs(b.y - y) < 1, "no mesmo lugar"); assertEquals(quedas, b.p["stat:quedas"]); assertEquals(moedas, b.p.coins); assertEquals(0, a.pvpKills); assertNull(w.duelos.de("p0"))
        w.roda(4.0) { w.command("p0", "pvp:p1:0") }; assertEquals(b.p.maxHp(), b.hp, "a proteção voltou")
    }
    /** Nível 150 contra nível 1, sem ninguém desviar: dura o mesmo tanto com arma rápida e com arma lenta. */
    @Test fun nivel_alto_nao_ganha_com_um_toque_com_arma_nenhuma() {
        fun dura(arma: Weapon, cabeca: Int): Double { val (w, l) = mundo(2, 0 to 1); val (a, b) = l; a.p["level"] = 150; a.p["wpn:${arma.id}"] = 120; a.p.texts["weapon"] = arma.id; assertEquals(arma.id, a.p.weapon().id); w.duelo(a, b); val t = w.clock
            while (b.alive && w.clock - t < 59) { if (a.pvpTarget.isEmpty()) w.command("p0", "pvp:p1:$cabeca"); w.roda(0.05) }; assertFalse(b.alive, arma.id); return w.clock - t }
        val l = Catalog.weapons.sortedBy { it.cooldown }; for (q in listOf(l.first(), l[l.size / 2], l.last())) { val corpo = dura(q, 0); val cabeca = dura(q, 1); assertTrue(corpo in 4.5..8.0, "${q.id} no corpo: $corpo s"); assertTrue(cabeca in 2.8..corpo, "${q.id} na cabeça: $cabeca s") }
    }
    @Test fun acaba_empatado_em_um_minuto() { val (w, l) = mundo(2, 0 to 1); w.duelo(l[0], l[1]); w.roda(59.0); assertNotNull(w.duelos.de("p0")); w.limpa(); w.roda(1.1); assertNull(w.duelos.de("p0")); for (p in l) assertTrue("\"empate\"" in w.recados(p)) }
    @Test fun terceiro_nao_bate_em_quem_duela_nem_apanha() {
        val (w, l) = mundo(3, 0 to 1); w.duelo(l[0], l[1]); w.command("p2", "pvp:p1:0"); assertTrue("Bia está em duelo agora" in w.recados(l[2])); w.roda(2.0) { w.command("p2", "pvp:p1:0"); w.command("p0", "pvp:p2:0") }; assertEquals(l[1].p.maxHp(), l[1].hp); assertEquals(l[2].p.maxHp(), l[2].hp)
    }
    @Test fun terceiro_que_ja_vinha_batendo_para_quando_o_duelo_comeca() { val (w, l) = mundo(3, 0 to 1); w.command("p2", "pvp:p1:0"); w.roda(1.0); w.command("p0", "duelo:p1"); w.command("p1", "duelo:p0:1"); w.roda(0.1); val v = l[1].hp; w.roda(2.0); assertTrue(l[1].hp >= v); assertEquals("", l[2].pvpTarget) }
    @Test fun recusa_espera_um_minuto_e_silencio_tambem() {
        val (w, l) = mundo(2, 0 to 1); w.command("p0", "duelo:p1"); w.limpa(); w.command("p1", "duelo:p0:0"); assertTrue("Bia não quer duelar agora" in w.recados(l[0])); w.command("p0", "duelo:p1"); assertTrue("Espere 60 s" in w.recados(l[0])); assertFalse("\"desafio\"" in w.foto(l[1]))
        w.roda(60.2); w.command("p0", "duelo:p1"); assertTrue("\"desafio\"" in w.foto(l[1])); w.limpa(); w.roda(20.1); assertFalse("\"desafio\"" in w.foto(l[1])); assertTrue("Bia não respondeu" in w.recados(l[0]))
        w.command("p1", "duelo:p0"); assertTrue("\"desafio\"" in w.foto(l[0]), "quem recusou pode desafiar")
    }
    @Test fun os_dois_se_desafiam_e_o_duelo_comeca() { val (w, _) = mundo(2, 0 to 1); w.command("p0", "duelo:p1"); w.command("p1", "duelo:p0"); assertNotNull(w.duelos.de("p0")) }
    @Test fun nao_da_para_duelar_com_quem_nao_e_amigo_esta_longe_no_chao_ou_ocupado() {
        val (w, l) = mundo(4, 0 to 1, 0 to 3, 1 to 3); fun tenta(id: String, frase: String) { w.limpa(); w.command("p0", "duelo:$id"); assertTrue(frase in w.recados(l[0]), "$frase / ${w.recados(l[0])}"); assertNull(w.duelos.de("p0")) }
        tenta("p2", "só entre amigos"); w.command("p0", "duelo:p2:1"); assertNull(w.duelos.de("p0"), "aceitar desafio que não existe"); w.command("p0", "duelo:p0"); w.command("p0", "duelo:ninguem"); l[1].x += 1700; tenta("p1", "Chegue mais perto"); l[1].x -= 1700
        l[1].downT = 0.1; tenta("p1", "no chão"); l[1].downT = -1.0; l[1].roda = false; tenta("p1", "abrir o jogo de novo"); l[1].roda = true; w.duelo(l[1], l[3]); tenta("p1", "em duelo agora")
    }
    @Test fun um_desafio_por_vez() { val (w, l) = mundo(4, 0 to 1, 0 to 2, 1 to 2, 1 to 3); w.command("p0", "duelo:p1"); w.limpa(); w.command("p0", "duelo:p2"); assertTrue("Espere a resposta" in w.recados(l[0])); w.command("p3", "duelo:p1"); assertTrue("Já tem gente desafiando Bia" in w.recados(l[3])) }
    @Test fun sair_do_mundo_ou_cair_para_um_zumbi_acaba_sem_vencedor() {
        val (w, l) = mundo(2, 0 to 1); w.duelo(l[0], l[1]); w.leave("p1"); assertTrue("\"fimduelo\",\"saiu\"" in w.recados(l[0])); w.roda(0.1); assertNull(w.duelos.de("p0"))
        val (z, q) = mundo(2, 0 to 1); z.duelo(q[0], q[1]); q[1].hp = 1.0; z.damage(q[1], 50.0); z.roda(0.1); assertNull(z.duelos.de("p0")); assertTrue("\"fimduelo\",\"fim\"" in z.recados(q[0])); assertFalse(q[1].alive); assertEquals(1L, q[1].p["stat:quedas"], "queda normal continua normal")
    }
    @Test fun desfazer_a_amizade_no_duelo_acaba_com_ele() { val (w, l) = mundo(2, 0 to 1); w.duelo(l[0], l[1]); w.amigosDe("p0", emptySet()); w.amigosDe("p1", emptySet()); assertNull(w.duelos.de("p0")); w.roda(2.0) { w.command("p0", "pvp:p1:0") }; assertEquals(l[1].p.maxHp(), l[1].hp) }
    @Test fun amigo_toma_a_coroa_sem_machucar_e_duelo_nao_esconde_o_rei() {
        val (w, l) = mundo(3, 0 to 1); w.brinca.rei = "p1"; w.command("p0", "pvp:p1:0"); var k = 0; while (w.brinca.rei != "p0" && k++ < 60) w.roda(0.05); assertEquals("p0", w.brinca.rei); assertEquals(l[1].p.maxHp(), l[1].hp); assertEquals("", l[0].pvpTarget)
        w.duelo(l[0], l[1]); w.command("p2", "pvp:p0:0"); k = 0; while (w.brinca.rei != "p2" && k++ < 60) w.roda(0.05); assertEquals("p2", w.brinca.rei); assertEquals(l[0].p.maxHp(), l[0].hp)
    }
    @Test fun esquiva_vale_no_duelo_e_ninguem_levanta_antes_da_hora() { val (w, l) = mundo(2, 0 to 1); w.duelo(l[0], l[1]); l[1].hp = 1.0; l[1].dashT = 5.0; w.command("p0", "pvp:p1:0"); w.roda(0.5); assertTrue(l[1].alive); l[1].dashT = 0.0; var k = 0; while (l[1].alive && k++ < 200) { if (l[0].pvpTarget.isEmpty()) w.command("p0", "pvp:p1:0"); w.roda(0.05) }; w.roda(1.0); assertFalse(l[1].alive); w.roda(0.8); assertTrue(l[1].alive) }
    @Test fun comando_torto_e_ignorado() { val (w, l) = mundo(2, 0 to 1); for (c in listOf("duelo", "duelo:", "duelo::1", "duelo:p1:talvez", "duelo:p1:1:1", "roda", "pvp:")) w.command("p0", c); assertNull(w.duelos.de("p0")); w.command("p1", "duelo:p0:1"); assertTrue(w.foto(l[0]).startsWith("{")) }
}
