package br.com.gororoba.core

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class PrestigioTest {
    private fun conta(total: Int) = Profile.fresh("a", "Ana").also { it["level"] = total.toLong(); it["coins"] = 0 }

    @Test fun no_nivel_50_vira_prestigio_e_volta_a_contar() {
        assertEquals(0 to 49, Prestigio.de(49) to Prestigio.nivel(49)); assertEquals(1 to 1, Prestigio.de(50) to Prestigio.nivel(50))
        assertEquals(1 to 49, Prestigio.de(98) to Prestigio.nivel(98)); assertEquals(2 to 1, Prestigio.de(99) to Prestigio.nivel(99))
        assertEquals(3 to 3, Prestigio.de(150) to Prestigio.nivel(150)); assertEquals(10 to 1, Prestigio.de(491) to Prestigio.nivel(491))
        assertEquals(11 to 50, Prestigio.de(540) to Prestigio.nivel(540)); assertEquals(11 to 1000, Prestigio.de(Prestigio.TETO) to Prestigio.nivel(Prestigio.TETO))
        for (t in 2..Prestigio.TETO) { val sobe = Prestigio.de(t) > Prestigio.de(t - 1); if (!sobe) assertEquals(Prestigio.nivel(t - 1) + 1, Prestigio.nivel(t), "$t") else assertTrue(Prestigio.nivel(t - 1) == 49, "só vira depois do 49: $t") }
        assertEquals(Prestigio.MESTRE, Prestigio.emblemas.size); assertEquals(11, Prestigio.emblemas.map { it.id }.toSet().size)
    }

    @Test fun virar_prestigio_nao_tira_vida_nem_forca() {
        val p = conta(49); val vida = p.maxHp(); val forca = p.power(); val falta = Rules.xpFor(49) - p["xp"]
        assertEquals(1, p.gainXp(falta)); assertEquals(1, Prestigio.de(p.level)); assertTrue(p.maxHp() > vida); assertTrue(p.power() > forca); assertEquals(1, Prestigio.fichas(p))
    }

    @Test fun o_mestre_para_no_mil() {
        val p = conta(Prestigio.TETO - 1); p.gainXp(Long.MAX_VALUE / 4); assertEquals(Prestigio.TETO, p.level); assertEquals(1000, Prestigio.nivel(p.level)); assertEquals(0, p["xp"])
        assertEquals(0, p.gainXp(1_000_000)); assertEquals(Prestigio.TETO, p.level); assertTrue(p.toJson().length > 100)
    }

    @Test fun ficha_libera_arma_pinta_de_ouro_e_da_rastro_uma_vez_cada() {
        val p = conta(1); assertFalse(Rules.act(p, "prestigio", "rastro", "estrelas").ok, "sem ficha")
        p["level"] = 150; assertEquals(3, Prestigio.fichas(p)); val arma = Catalog.weapons.maxByOrNull { it.minLevel }!!
        assertFalse(Rules.act(p, "prestigio", "rastro", "ouro").ok, "o do Mestre não"); assertFalse(Rules.act(p, "prestigio", "rastro", "raio").ok, "prestígio 7"); assertFalse(Rules.act(p, "prestigio", "ouro", arma.id).ok, "não tem a arma"); assertFalse(Rules.act(p, "prestigio", "passe", "nada").ok); assertEquals(3, Prestigio.fichas(p), "recusa não gasta")
        assertTrue(Rules.act(p, "prestigio", "passe", arma.id).ok); assertTrue(p.hasWeapon(arma.id)); assertEquals(arma.id, p.weapon().id); assertFalse(Rules.act(p, "prestigio", "passe", arma.id).ok)
        assertTrue(Rules.act(p, "prestigio", "ouro", arma.id).ok); assertTrue(p.dourada(arma.id)); assertTrue(Rules.act(p, "pintura", arma.id).ok); assertFalse(p.dourada(arma.id)); assertTrue(Rules.act(p, "pintura", arma.id).ok); assertTrue(p.dourada(arma.id))
        assertTrue(Rules.act(p, "prestigio", "rastro", "estrelas").ok); assertEquals("estrelas", p.rastro()); assertEquals(0, Prestigio.fichas(p)); assertFalse(Rules.act(p, "prestigio", "rastro", "fogo").ok, "acabaram as fichas")
        assertTrue(Rules.act(p, "rastro", "").ok); assertEquals("", p.rastro()); assertFalse(Rules.act(p, "rastro", "fogo").ok); p.setText("rastro", "fogo"); assertEquals("", p.rastro(), "não usa o que não tem")
        assertEquals(13, Prestigio.fichasGanhas(540)); assertEquals(23, Prestigio.fichasGanhas(Prestigio.TETO)); assertEquals(0L, p.coins)
    }

    /** Compra até chegar lá, do jeito que a pessoa faz: tocando no botão. */
    private fun compra(id: String, ate: (Profile) -> Boolean): Triple<Long, Int, Long> {
        val p = conta(1); val rico = 4_000_000_000_000L; p["coins"] = rico; var toques = 0; var maior = 0L; val u = Catalog.upgradeById.getValue(id)
        while (!ate(p)) { val c = Rules.upgradeCost(u, p["upg:$id"]); maior = maxOf(maior, c); assertTrue(Rules.act(p, "upgrade", id).ok); toques++ }
        return Triple(rico - p.coins, toques, maior)
    }

    @Test fun vida_custa_milhares_e_so_passa_de_um_milhao_depois_de_100_mil() {
        val vida = Catalog.upgradeById.getValue("vida"); var antes = 0L
        for (n in 0L until 71_500L) { val c = Rules.upgradeCost(vida, n); assertTrue(c >= antes, "o preço caiu no ponto $n"); antes = c; if (14 * n < 98_000) assertTrue(c < 1_000_000, "milhão cedo demais no ponto $n: $c"); if (14 * n > 100_500) assertTrue(c >= 1_000_000, "$n: $c") }
        for (alvo in listOf(1_000, 10_000, 50_000, 100_000, 200_000)) { val (total, toques, maior) = compra("vida") { it.maxHp() >= alvo }; println("PRECO vida $alvo: total $total em $toques compras, a mais cara $maior")
            if (alvo == 50_000) { assertTrue(total < 400_000, "50 mil de vida custou $total"); assertTrue(maior <= 20_000); assertTrue(toques < 110) } }
        for (id in listOf("forca", "poder")) for (x in listOf(5, 10, 50, 100)) { val (total, toques, maior) = compra(id) { it["upg:$id"] >= x * 10L }; println("PRECO $id +${x * 100}%: total $total em $toques compras, a mais cara $maior") }
        for (id in listOf("sorte", "pernas")) { val u = Catalog.upgradeById.getValue(id); val (total, toques, _) = compra(id) { it["upg:$id"] >= u.max }; println("PRECO $id completo: $total em $toques"); assertEquals(-1, Rules.upgradeCost(u, u.max.toLong())); assertEquals(0, Rules.upgradeStep(u, u.max.toLong())) }
        val p = conta(1); p["upg:vida"] = 71_400; p["coins"] = 9_000_000_000L; assertTrue(Rules.act(p, "upgrade", "vida").ok); assertEquals(71_500, p["upg:vida"], "não passa do limite"); assertFalse(Rules.act(p, "upgrade", "vida").ok)
    }

    @Test fun turbinar_arma_cabe_no_bolso() {
        for (r in Rarity.entries) { val w = Catalog.weapons.filter { it.rarity == r }.maxByOrNull { it.price }!!; var soma = 0L; var antes = 0L
            for (l in 1..300) { val c = Rules.weaponUpCost(w, l); assertTrue(c >= antes, "${w.id} $l"); antes = c; soma += c; if (l in listOf(1, 9, 49, 99, 199, 299)) println("PRECO turbinar ${r.name} (${w.price}) para ${l + 1}: $c, somando $soma, peças ${Rules.weaponUpParts(w, l).values.sum()}"); if (l <= 100) assertTrue(c < 150_000, "${w.id} nível $l custa $c") } }
    }

    @Test fun cada_nivel_de_poder_bate_mais_forte() {
        for (n in 2..Poderes.MAXIMO) { assertTrue(Poderes.forca(n) >= Poderes.forca(n - 1) * 1.14, "nível $n"); assertTrue(Poderes.tamanho(n) > Poderes.tamanho(n - 1)) }; assertTrue(Poderes.forca(10) >= 5.0)
    }
}
