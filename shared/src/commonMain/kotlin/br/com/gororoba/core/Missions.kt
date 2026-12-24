package br.com.gororoba.core

import kotlin.random.Random

/** Um objetivo. `kind` diz qual evento do mundo faz ele andar; `target` vazio = qualquer. */
class Goal(val kind: String, val target: String, val amount: Int, val text: String)

class Mission(
    val key: String, val title: String, val npc: String, val intro: String, val outro: String,
    val goals: List<Goal>, val coins: Int, val xp: Int, val parts: Map<String, Int>, val strict: Boolean = false,
)

/**
 * História (capítulos escritos + receitas infinitas geradas) e três "bicos" sempre abertos.
 * O estado cabe em poucas chaves do perfil, então nada se perde ao fechar o app.
 */
object Missions {
    private fun g(kind: String, target: String, n: Int, text: String) = Goal(kind, target, n, text)

    private val chapters = listOf(
        Mission("c0", "O caldo entornou", "marmita",
            "Ei, você! A Fábrica Gororoba jogou TODAS as comidas da cidade numa panela só. Quem comeu virou zumbi. Quem sobrou no prato criou perna. Me ajuda a limpar a rua?",
            "Nada mau para quem tem braço de macarrão! Agora a gente precisa de arma de verdade.",
            listOf(g("zombie", "", 5, "Derrote 5 zumbis"), g("chest", "", 2, "Reviste 2 lixeiras ou caixas")), 25, 40, mapOf("panela" to 1, "cabo" to 1)),
        Mission("c1", "Faz com o que tem", "parafuso",
            "Sou o Seu Parafuso. Loja fechou? Abre a gaveta! Junta um pedaço daqui, outro dali e pronto: gambiarra. Abre a Oficina e monta a sua primeira.",
            "Olha que beleza! Feia, torta e funciona. Assim que eu gosto.",
            listOf(g("craft", "", 1, "Monte uma arma na Oficina"), g("weaponkill", "", 8, "Derrote 8 inimigos")), 35, 60, mapOf("mola" to 1, "cabo" to 1, "prego" to 2)),
        Mission("c2", "Tem gente no telhado!", "marmita",
            "Escuta... gritaram lá de cima! Tem sobrevivente preso nos prédios. Toca no telhado que você acha a escada sozinho. Traz esse povo para a base!",
            "Mais uma boca pra alimentar. Do jeito que eu gosto!",
            listOf(g("roof", "", 2, "Suba em 2 telhados"), g("rescue", "", 1, "Leve 1 sobrevivente até uma base")), 45, 90, mapOf("fita" to 2, "retalho" to 3)),
        Mission("c3", "Feira do fim do mundo", "linha",
            "Eu sou a Tia Linha, costuro para as estrelas. Meus tecidos ficaram na Feira Livre e a coxinha tomou conta! Vai lá, meu anjo.",
            "Meus retalhos! Passa no Ateliê que eu te deixo um luxo.",
            listOf(g("district", "1", 1, "Chegue à Feira Livre"), g("monster", "", 10, "Derrote 10 monstros de comida")), 60, 130, mapOf("retalho" to 6)),
        Mission("c4", "A panela que anda", "marmita",
            "Eu conheço essa panela. Era MINHA! Agora tem dente, perna e raiva. Leva seus amigos e desliga esse fogo.",
            "Descansa, minha velha. A sopa era boa.",
            listOf(g("boss", "panelao", 1, "Derrote o Panelão Sinistro")), 100, 220, mapOf("motor" to 1, "lamina" to 2)),
        Mission("c5", "Centro Frito", "bipe",
            "BIPE. Unidade de entregas B1P3 pede socorro. Muitos zumbis no Centro. Dica de robô: toque NA CABEÇA deles para dano dobrado. BIPE.",
            "BIPE! Eficiência craniana aprovada.",
            listOf(g("district", "2", 1, "Chegue ao Centro Frito"), g("head", "", 12, "Acerte 12 golpes na cabeça")), 90, 260, mapOf("pilha" to 3)),
        Mission("c6", "Sinal nas alturas", "bipe",
            "BIPE. Preciso de pilhas e de um lugar alto para captar o sinal da Fábrica. Algo lá dentro ainda está cozinhando.",
            "Sinal captado: 'mais... sal...'. Isso é preocupante. BIPE.",
            listOf(g("part", "pilha", 5, "Junte 5 pilhas"), g("roof", "", 5, "Suba em 5 telhados")), 110, 320, mapOf("ima" to 2)),
        Mission("c7", "Caldo salgado", "parafuso",
            "A água da Praia virou caldo! O milho está atirando em todo mundo. Vai lá e usa o ambiente: esquiva deslizando o dedo.",
            "Voltou inteiro e bronzeado. Respeito.",
            listOf(g("district", "3", 1, "Chegue à Praia do Caldo"), g("enemy", "milho", 8, "Derrote 8 Milhos Metralha"), g("dodge", "", 3, "Esquive de 3 golpes")), 130, 380, mapOf("garrafa" to 2, "fogos" to 2)),
        Mission("c8", "Dona Geladeira", "linha",
            "Meu casaco de inverno está DENTRO da Dona Geladeira. Ela anda por aí, gelando a turma. Quero meu casaco de volta!",
            "Está com cheiro de peixe, mas é meu. Obrigada, criatura!",
            listOf(g("boss", "geladeira", 1, "Derrote a Dona Geladeira")), 180, 500, mapOf("gelo" to 3, "retalho" to 8)),
        Mission("c9", "Montanha-russa de zumbi", "marmita",
            "O Parque Abacaxi ficou cheio! Quero ver combo grande. Não deixa a peteca cair!",
            "Isso sim é diversão em família.",
            listOf(g("district", "4", 1, "Chegue ao Parque Abacaxi"), g("combo", "", 15, "Faça um combo de 15"), g("kill", "", 25, "Derrote 25 inimigos")), 170, 560, mapOf("mola" to 3, "ima" to 1)),
        Mission("c10", "Ninguém fica para trás", "bipe",
            "BIPE. Três sobreviventes localizados. Antes da Fábrica, todos precisam estar seguros. É o protocolo do coração.",
            "Todos a salvo. Meu coração é uma pilha, mas bateu. BIPE.",
            listOf(g("rescue", "", 3, "Resgate 3 sobreviventes"), g("horde", "", 1, "Sobreviva a uma horda")), 220, 700, mapOf("motor" to 2, "pilha" to 3)),
        Mission("c11", "A Fábrica Gororoba", "marmita",
            "É agora. O Polvo de Espaguete guarda o caldeirão. Junta o bonde, enche o bolso de gambiarra e vai!",
            "Conseguimos! Mas... ih. A receita está mudando sozinha. Cada panela que a gente desliga, acende outra. Bom, fome eu nunca passo. Bora de novo?",
            listOf(g("district", "7", 1, "Chegue à Fábrica Gororoba"), g("kill", "", 30, "Limpe a Fábrica: 30 inimigos"), g("boss", "espaguete", 1, "Derrote o Polvo de Espaguete")), 400, 1200, mapOf("lamina" to 3, "motor" to 3, "retalho" to 15)),
    )
    val storyLength = chapters.size

    private val dishes = listOf("Farofa Furiosa", "Mingau Maldito", "Pirão Pirado", "Vatapá Valente", "Moqueca Maluca", "Angu Assombrado", "Cuscuz Cósmico", "Quindim Quebrado", "Tapioca Turbinada", "Rabada Radioativa", "Sopa Sinistra", "Pudim Perdido")
    private val npcs = listOf("marmita", "parafuso", "linha", "bipe")
    private val partPool = Catalog.partIds.filter { it != "retalho" }

    fun story(p: Profile): Mission {
        val i = p["story:i"].toInt()
        if (i < chapters.size) return chapters[i]
        // Depois do último capítulo, a cidade inventa uma nova receita para sempre.
        val n = i - chapters.size + 1
        val r = Random(p["seed"].toInt() * 31 + i)
        val boss = Catalog.bosses[r.nextInt(Catalog.bosses.size)]
        val dish = dishes[(i + r.nextInt(dishes.size)) % dishes.size]
        val d = r.nextInt(8)
        val dName = City.map.districts[d].name
        val size = 1 + n / 6
        val middle = pick(r, size)
        return Mission("r$i", "Receita nº $n: $dish", npcs[r.nextInt(4)],
            "A panela acendeu de novo! Agora é $dish, e o cheiro vem de $dName. Você já sabe o que fazer.",
            "Mais uma receita riscada do caderno. A próxima já está fervendo...",
            listOf(g("district", "$d", 1, "Chegue a: $dName"), middle, g("boss", boss, 1, "Derrote: ${Catalog.enemyById.getValue(boss).name}")),
            200 + 40 * n, 700 + 120 * n, mapOf(partPool[r.nextInt(partPool.size)] to 3 + n / 5, partPool[r.nextInt(partPool.size)] to 3, "retalho" to 5 + n / 4))
    }

    private fun pick(r: Random, size: Int): Goal {
        val s = minOf(size, 12)
        return when (r.nextInt(9)) {
            0 -> g("kill", "", 15 + 8 * s, "Derrote ${15 + 8 * s} inimigos")
            1 -> g("head", "", 8 + 4 * s, "Acerte ${8 + 4 * s} golpes na cabeça")
            2 -> g("rescue", "", 1 + s / 3, "Resgate ${1 + s / 3} sobrevivente(s)")
            3 -> g("chest", "", 5 + 2 * s, "Reviste ${5 + 2 * s} lugares")
            4 -> g("combo", "", 10 + 3 * s, "Faça um combo de ${10 + 3 * s}")
            5 -> g("roof", "", 3 + s, "Suba em ${3 + s} telhados")
            6 -> { val e = listOf("coxinha", "pastel", "milho", "bule", "jaca", "brigadeiro", "olhudo")[r.nextInt(7)]; val n = 5 + 2 * s; g("enemy", e, n, "Derrote $n: ${Catalog.enemyById.getValue(e).name}") }
            7 -> g("horde", "", 1, "Sobreviva a uma horda")
            else -> { val pt = partPool[r.nextInt(partPool.size)]; val n = 3 + s; g("part", pt, n, "Junte $n: ${Catalog.parts.first { it.id == pt }.name}") }
        }
    }

    fun job(p: Profile, slot: Int): Mission {
        val serial = p["job$slot:i"].toInt()
        val r = Random(p["seed"].toInt() * 17 + serial * 7919 + slot * 104729)
        // Nível e arma ficam travados no momento em que o bico nasce: a meta não muda no meio.
        val lvl = p["job$slot:l"].toInt().coerceAtLeast(1)
        val size = 1 + lvl / 8
        // Os primeiros bicos são fáceis para a pessoa pegar o jeito.
        val goal = if (serial == 0) when (slot) { 0 -> g("kill", "", 10, "Derrote 10 inimigos"); 1 -> g("head", "", 5, "Acerte 5 golpes na cabeça"); else -> g("chest", "", 5, "Reviste 5 lugares") }
        else if (r.nextInt(5) == 0) {
            val w = Catalog.weaponById[p.text("job$slot:w", "vassoura")] ?: Catalog.weapons[0]; val n = 6 + 3 * minOf(size, 10)
            g("weaponkill", w.id, n, "Derrote $n com ${w.name}")
        } else pick(r, size)
        val strict = serial > 0 && r.nextInt(4) == 0 && goal.kind in listOf("kill", "head", "enemy", "weaponkill")
        val base = 12 + lvl * 2
        return Mission("j$slot.$serial", if (strict) "Sem cair!" else goal.text, npcs[(serial + slot) % 4], "", "", listOf(goal),
            if (strict) base * 2 else base, 25 + lvl * 9, mapOf((if (r.nextInt(3) == 0) "retalho" else partPool[r.nextInt(partPool.size)]) to 1 + r.nextInt(2)), strict)
    }

    fun nextJob(p: Profile, slot: Int) { 
        p.add("job$slot:i", 1); p["job$slot:p"] = 0; p["job$slot:l"] = p.level.toLong(); p.setText("job$slot:w", p.weapon().id)
    }

    class Done(val mission: Mission, val story: Boolean, val levels: Int)

    /** Avisa as missões de que algo aconteceu. Devolve o que foi concluído. */
    fun event(p: Profile, kind: String, target: String, amount: Int, friends: Boolean = false): List<Done> {
        var done: ArrayList<Done>? = null
        val m = story(p)
        val gi = p["story:g"].toInt()
        if (gi < m.goals.size && matches(m.goals[gi], kind, target)) {
            advance(p, "story:p", m.goals[gi], amount)
            if (p["story:p"] >= m.goals[gi].amount) {
                p["story:p"] = 0; p["story:g"] = gi + 1L
                if (gi + 1 >= m.goals.size) {
                    p["story:g"] = 0; p.add("story:i", 1)
                    done = ArrayList(); done.add(Done(m, true, reward(p, m, friends)))
                }
            }
        }
        for (s in 0..2) {
            val j = job(p, s)
            if (!matches(j.goals[0], kind, target)) continue
            advance(p, "job$s:p", j.goals[0], amount)
            if (p["job$s:p"] >= j.goals[0].amount) {
                nextJob(p, s)
                if (done == null) done = ArrayList()
                done.add(Done(j, false, reward(p, j, friends)))
            }
        }
        return done ?: emptyList()
    }

    private fun matches(g: Goal, kind: String, target: String) = g.kind == kind && (g.target == "" || g.target == target)
    private fun advance(p: Profile, key: String, g: Goal, amount: Int) { if (g.kind == "combo") p.max(key, amount.toLong()) else p.add(key, amount.toLong()) }

    private fun reward(p: Profile, m: Mission, friends: Boolean): Int {
        p.earn(m.coins.toLong(), "missao"); m.parts.forEach { (k, v) -> p.add("part:$k", v.toLong()) }
        p.add("stat:missoes", 1)
        if (friends) p.add("stat:missoes_amigos", 1)
        if (m.strict) p.add("stat:missoes_semcair", 1)
        return p.gainXp(m.xp.toLong())
    }

    /** Missão "sem cair" recomeça quando o jogador cai. */
    fun fell(p: Profile) { for (s in 0..2) if (job(p, s).strict) p["job$s:p"] = 0 }

    fun write(w: JsonWriter, pm: Pair<Mission, Triple<Int, Long, Int>>) = w.obj {
        val (m, st) = pm
        s("key", m.key); s("title", m.title); s("npc", m.npc); s("intro", m.intro); s("outro", m.outro)
        n("coins", m.coins); n("xp", m.xp); b("strict", m.strict); n("step", st.first); n("have", st.second); n("slot", st.third)
        arr("goals", m.goals) { obj { s("kind", it.kind); s("target", it.target); n("amount", it.amount); s("text", it.text) } }
        key("parts"); obj { m.parts.forEach { (k, v) -> n(k, v) } }
    }
    fun storyState(p: Profile) = story(p) to Triple(p["story:g"].toInt(), p["story:p"], -1)
    fun jobState(p: Profile, s: Int) = job(p, s) to Triple(0, p["job$s:p"], s)
}

object City { val map: CityMap by lazy { CityMap() } }
