package br.com.gororoba.core

import kotlin.math.ceil
import kotlin.math.hypot
import kotlin.math.max

/** O que acontece quando um jogador acerta outro. */
internal enum class Golpe { /** Desconhecidos: machuca, como sempre. */ LIVRE, /** Duelo aceito pelos dois. */ DUELO, /** Leva a coroa do rei sem machucar. */ COROA, /** Não conta. */ NAO }

/**
 * Convivência entre jogadores: amigo não machuca amigo nem quem é do mesmo bonde, e duelo só existe quando os dois aceitam.
 * O servidor conta quem é amigo de quem e quem está em cada bonde; o aparelho nunca decide isso.
 */
internal class Duelos(private val w: World) {
    class Duelo(val a: String, val b: String) { var conta = CONTA; var falta = DURA; fun tem(id: String) = id == a || id == b; fun outro(id: String) = if (id == a) b else a }
    private class Desafio(val de: String, val para: String, val ate: Double)

    private val lacos = HashMap<String, Set<String>>()
    /** Acabou de entrar e o servidor ainda não disse quem são os amigos: na dúvida, ninguém machuca. */
    private val conferindo = HashSet<String>()
    /** Amizade desfeita: até que hora do mundo a proteção ainda vale. */
    private val soltos = HashMap<String, Double>()
    private val duelos = ArrayList<Duelo>(); private val desafios = ArrayList<Desafio>()
    /** Quem ouviu "agora não" espera para desafiar a mesma pessoa. */
    private val pausas = HashMap<String, Double>(); private val avisos = HashMap<String, Double>()

    private fun par(a: String, b: String) = if (a < b) "$a|$b" else "$b|$a"
    private fun nome(id: String) = w.players[id]?.p?.name ?: "Jogador"
    private fun amigos(a: String, b: String) = lacos[a]?.contains(b) == true || lacos[b]?.contains(a) == true
    /** Amigos ou do mesmo bonde. */
    fun unidos(a: String, b: String) = amigos(a, b) || w.grupos.juntos(a, b)
    private fun protegidos(a: String, b: String) = unidos(a, b) || a in conferindo || b in conferindo || (soltos[par(a, b)] ?: 0.0) > w.clock
    fun de(id: String) = duelos.firstOrNull { it.tem(id) }

    // ---------- amizade ----------
    fun confere(id: String) { conferindo += id }
    /** O servidor contou quem são os amigos de [id]. Vale também quando alguém fica amigo ou desfaz a amizade no meio da partida. */
    fun conta(id: String, lista: Set<String>) {
        val eu = w.players[id] ?: return; muda(eu, { conferindo -= id; lacos[id] = lista }, { o -> fizeram(eu, o, "Você e ${o.p.name} são amigos") { "Você e ${eu.p.name} são amigos" } }) { o ->
            desfizeram(eu, o); for ((p, q) in listOf(eu to o, o to eu)) w.toast(p.id, "paz", "Você e ${q.p.name} não são mais amigos. A proteção acaba em 10 segundos")
        }
    }
    /** [id] entrou num bonde, mudou de bonde ou saiu ([grupo] vazio). Amigos continuam protegidos do mesmo jeito. */
    fun bonde(id: String, grupo: String, cor: Int) {
        val eu = w.players[id] ?: return; val soltou = ArrayList<Player>()
        muda(eu, { w.grupos.poe(id, grupo, cor) }, { o -> fizeram(eu, o, "Você e ${o.p.name} estão no mesmo bonde") { "Você e ${eu.p.name} estão no mesmo bonde" } }) { o -> desfizeram(eu, o); soltou += o }
        if (soltou.isEmpty()) return
        w.toast(id, "paz", "Você saiu do bonde. A proteção acaba em 10 segundos"); for (o in soltou) w.toast(o.id, "paz", "${eu.p.name} saiu do bonde. A proteção entre vocês acaba em 10 segundos")
    }
    /** Aplica uma mudança e conta só para quem passou a ter proteção ou deixou de ter: sair do bonde não muda nada entre dois amigos. */
    private fun muda(eu: Player, troca: () -> Unit, uniu: (Player) -> Unit, soltou: (Player) -> Unit) {
        val outros = w.players.values.filter { it !== eu }; val antes = outros.filter { unidos(eu.id, it.id) }.map { it.id }.toSet(); troca()
        for (o in outros) { val era = o.id in antes; val e = unidos(eu.id, o.id); if (e && !era) uniu(o) else if (era && !e) soltou(o) }
    }
    private fun fizeram(a: Player, b: Player, paraA: String, paraB: () -> String) {
        soltos -= par(a.id, b.id); val brigavam = a.pvpTarget == b.id || b.pvpTarget == a.id; larga(a, b); larga(b, a)
        if (brigavam) { a.duel = 0.0; b.duel = 0.0; w.toast(a.id, "paz", "$paraA. A briga acabou!"); w.toast(b.id, "paz", "${paraB()}. A briga acabou!") }
    }
    private fun desfizeram(a: Player, b: Player) {
        soltos[par(a.id, b.id)] = w.clock + FOLGA; desafios.removeAll { (it.de == a.id && it.para == b.id) || (it.de == b.id && it.para == a.id) }
        de(a.id)?.takeIf { it.tem(b.id) }?.let { acaba(it, "fim") }
    }
    private fun larga(p: Player, de: Player) { if (p.pvpTarget == de.id) { p.pvpTarget = ""; p.chase = false } }
    fun saiu(id: String) {
        lacos -= id; conferindo -= id; desafios.removeAll { it.de == id || it.para == id }; avisos -= id
        de(id)?.let { d -> duelos -= d; w.players[d.outro(id)]?.let { o -> o.duel = 0.0; o.pvpTarget = ""; w.ev(o.x, o.y, o.id) { v("fimduelo"); v("saiu"); v("") } } }
    }

    // ---------- Modo paz ----------
    /** Não machuca nem apanha de nenhum jogador. Depois de desligar ainda vale por 10 segundos, para ninguém usar de armadilha. */
    fun emPaz(p: Player) = p.paz || p.pazAte > w.clock
    private fun falta(p: Player) = max(0.0, p.briga + TREGUA - w.clock)
    private fun tempo(s: Double): String { val n = ceil(s).toInt(); return if (n > 59) "${n / 60}:${(n % 60).toString().padStart(2, '0')}" else "$n s" }
    /** Brigou de verdade (duelo combinado não conta): o Modo paz não serve para fugir da briga. */
    fun brigou(a: Player, b: Player) { a.briga = w.clock; b.briga = w.clock }
    fun paz(pl: Player, liga: Boolean) {
        if (pl.paz == liga) return
        if (!liga) { pl.paz = false; pl.p["paz"] = 0L; pl.pazAte = w.clock + FOLGA; return w.toast(pl.id, "paz", "Modo paz desligado. A proteção acaba em 10 segundos") }
        val nao = when { de(pl.id) != null -> "Termine o seu duelo primeiro"; falta(pl) > 0 -> "Você brigou agora há pouco. O Modo paz libera em ${tempo(falta(pl))}"; else -> null }
        if (nao != null) return w.toast(pl.id, "no", nao)
        pl.paz = true; pl.p["paz"] = 1L; pl.pazAte = 0.0; pl.pvpTarget = ""; pl.chase = false; w.toast(pl.id, "paz", "Modo paz ligado. Nenhum jogador machuca você, e você não machuca nenhum")
    }

    // ---------- golpe ----------
    fun golpe(quem: Player, em: Player): Golpe {
        val d = de(quem.id) ?: de(em.id)
        if (d != null && d.tem(quem.id) && d.tem(em.id)) return if (d.conta <= 0) Golpe.DUELO else Golpe.NAO
        // A coroa é uma brincadeira de todos: amigo toma sem machucar, e ninguém se esconde num duelo para continuar rei.
        if (d != null) return if (em.id == w.brinca.rei && !d.tem(quem.id)) Golpe.COROA else Golpe.NAO
        if (!emPaz(quem) && !emPaz(em) && !protegidos(quem.id, em.id)) return Golpe.LIVRE
        return if (em.id == w.brinca.rei) Golpe.COROA else Golpe.NAO
    }
    /** Explica por que o golpe não contou, sem repetir a cada toque. */
    fun explica(quem: Player, em: Player) {
        if ((avisos[quem.id] ?: 0.0) > w.clock) return; val meu = de(quem.id)
        val t = when {
            meu != null -> if (meu.tem(em.id)) return else "Termine o seu duelo primeiro"
            de(em.id) != null -> "${em.p.name} está em duelo agora"
            amigos(quem.id, em.id) -> "${em.p.name} é seu amigo: um não machuca o outro"
            w.grupos.juntos(quem.id, em.id) -> "${em.p.name} é do seu bonde: um não machuca o outro"
            emPaz(quem) -> if (quem.paz) "Você está em Modo paz. Para duelar ou brigar, desligue no menu" else "O seu Modo paz ainda vale por ${ceil(quem.pazAte - w.clock).toInt()} s"
            emPaz(em) -> "${em.p.name} está em Modo paz"
            (soltos[par(quem.id, em.id)] ?: 0.0) > w.clock -> "A proteção ainda vale por mais ${ceil(soltos.getValue(par(quem.id, em.id)) - w.clock).toInt()} s"
            else -> return
        }
        avisos[quem.id] = w.clock + 3; w.toast(quem.id, "no", t)
    }

    // ---------- desafio ----------
    fun desafia(eu: Player, id: String) {
        val o = w.players[id] ?: return; if (o === eu) return
        // Os dois se desafiaram: já está aceito.
        if (desafios.any { it.de == id && it.para == eu.id }) return responde(eu, id, true)
        val falta = (pausas["${eu.id}>$id"] ?: 0.0) - w.clock
        val nao = when {
            !unidos(eu.id, id) -> "O duelo é só entre amigos ou gente do bonde"
            de(eu.id) != null -> "Você já está em um duelo"
            de(id) != null -> "${o.p.name} está em duelo agora"
            !o.alive -> "${o.p.name} está no chão"
            !o.roda -> "${o.p.name} precisa abrir o jogo de novo para duelar"
            longe(eu, o) -> "Chegue mais perto de ${o.p.name}"
            desafios.any { it.de == eu.id } -> "Espere a resposta do outro desafio"
            desafios.any { it.para == id } -> "Já tem gente desafiando ${o.p.name}"
            falta > 0 -> "Espere ${ceil(falta).toInt()} s para desafiar ${o.p.name} de novo"
            else -> null
        }
        if (nao != null) return w.toast(eu.id, "no", nao)
        desafios += Desafio(eu.id, id, w.clock + ESPERA); w.toast(eu.id, "duelo", "Desafio enviado para ${o.p.name}")
    }
    fun responde(eu: Player, id: String, sim: Boolean) {
        val q = desafios.firstOrNull { it.de == id && it.para == eu.id } ?: return; desafios -= q; val o = w.players[id] ?: return
        if (!sim) return recusou(q)
        if (!o.alive) return w.toast(eu.id, "no", "${o.p.name} está no chão")
        if (longe(eu, o)) { w.toast(eu.id, "no", "${o.p.name} está longe demais"); return w.toast(id, "no", "${eu.p.name} aceitou, mas vocês estão longe demais") }
        if (de(id) != null || de(eu.id) != null) return
        desafios.removeAll { it.de == eu.id || it.para == eu.id || it.de == id || it.para == id }; duelos += Duelo(id, eu.id)
        for (p in listOf(eu, o)) { p.pvpTarget = ""; p.chase = false }
    }
    private fun recusou(q: Desafio, calado: Boolean = false) { pausas["${q.de}>${q.para}"] = w.clock + PAUSA; w.toast(q.de, "no", if (calado) "${nome(q.para)} não respondeu ao desafio" else "${nome(q.para)} não quer duelar agora") }
    private fun longe(a: Player, b: Player) = hypot(a.x - b.x, a.y - b.y) > PERTO

    // ---------- duelo ----------
    /** Alguém caiu no duelo: levanta ali mesmo, com a vida cheia, e não perde nada. */
    fun venceu(quem: Player, em: Player) {
        val d = de(quem.id) ?: return; em.hp = 0.0; em.downT = 0.0; em.levanta = LEVANTA; if (em.climbing || em.falling) { em.climbing = false; em.falling = false; em.z = w.map.heightOf(em.level) }; em.moving = false; em.path = emptyList(); em.target = 0
        acaba(d, "venceu", quem.id)
        w.ev(quem.x, quem.y) { v("duelou"); v(quem.id); v(em.id); v(quem.x); v(quem.y); v(quem.z) }
    }
    private fun acaba(d: Duelo, como: String, quem: String = "") {
        duelos -= d
        for (id in listOf(d.a, d.b)) { val p = w.players[id] ?: continue; p.pvpTarget = ""; p.chase = false; p.duel = 0.0; w.ev(p.x, p.y, id) { v("fimduelo"); v(if (como != "venceu") como else if (id == quem) "venceu" else "perdeu"); v(nome(d.outro(id))) } }
    }
    fun tick(dt: Double) {
        if (desafios.isNotEmpty()) for (q in desafios.filter { it.ate <= w.clock }) { desafios -= q; recusou(q, true) }
        for (d in duelos.toList()) {
            val a = w.players[d.a] ?: continue; val b = w.players[d.b] ?: continue
            // Um zumbi derrubou alguém: aí ninguém ganhou.
            if (!a.alive || !b.alive) { acaba(d, "fim"); continue }
            if (d.conta > 0) d.conta = max(0.0, d.conta - dt) else { d.falta -= dt; if (d.falta <= 0) acaba(d, "empate") }
        }
        if (soltos.isNotEmpty()) soltos.entries.removeAll { it.value <= w.clock }
        if (pausas.isNotEmpty()) pausas.entries.removeAll { it.value <= w.clock }
    }

    // ---------- para a tela ----------
    /** 1: um não machuca o outro. 0: machuca. */
    fun protege(eu: Player, o: Player) = if (eu !== o && unidos(eu.id, o.id)) 1 else 0
    /** Modo paz: ligado, segundos até poder ligar e segundos de proteção depois de desligar. */
    fun escrevePaz(eu: Player, j: JsonWriter) = with(j) { key("paz"); list { v(if (eu.paz) 1 else 0); v(ceil(falta(eu)).toInt()); v(ceil(max(0.0, eu.pazAte - w.clock)).toInt()) } }
    fun escreve(eu: Player, j: JsonWriter) = with(j) {
        de(eu.id)?.let { d -> key("duelo"); list { v(d.outro(eu.id)); v(d.conta); v(d.falta) } }
        desafios.firstOrNull { it.para == eu.id }?.let { q -> key("desafio"); list { v(q.de); v(max(0.0, q.ate - w.clock)) } }
    }

    companion object {
        /** Segundos: contagem antes de valer, duração do duelo, tempo para responder, espera depois de um não, proteção depois de desfazer a amizade e tempo no chão. */
        const val CONTA = 3.0; const val DURA = 60.0; const val ESPERA = 20.0; const val PAUSA = 60.0; const val FOLGA = 10.0; const val LEVANTA = 1.6
        /** Segundos sem brigar para poder ligar o Modo paz. */
        const val TREGUA = 120.0
        const val PERTO = 1500.0
        /** No duelo ninguém tira mais do que isto da vida por segundo, com qualquer arma: sem este teto, quem tem nível alto ganharia com um toque. Na cabeça vale metade a mais. */
        const val TETO = 0.15
    }
}
