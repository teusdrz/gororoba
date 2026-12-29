package br.com.gororoba.core

/** Cada arma é uma só: nome e frase próprios, na ordem dos códigos `arma_<raridade>_01`, `_02`... O desenho de cada uma fica em `app/public/armas`. */
internal object WeaponNames {
    private const val COMMON = """
Rolo de Massa|Abre pastel e abre cabeça.
Lata de Busca-Pé|Sardinha saiu, rojão entrou.
Cabide Gelado|Esqueceram no freezer. Ele não perdoou.
Controle Remoto|Muda o zumbi de canal.
Bisnaga de Ketchup|A mancha não sai. O zumbi, sim.
Esfregão Giratório|Passa pano em ninguém.
Lanterna de Camelô|Três pilhas e muita fé.
Peixe Congelado|Pescado ontem, duro para sempre.
Abajur Bombardeiro|Uma ideia brilhante atrás da outra.
Pizza de Ontem|Borda recheada de vingança.
Zarabatana de PVC|Sobrou cano da obra.
Maçarico de Cozinha|Carameliza pudim e monstro.
Ventilador de Mesa|Só tem uma velocidade: polar.
Antena de TV|Com palha de aço pega até choque.
Desentupidor|Já viu coisas piores que zumbi.
Colher Catapulta|Brigadeiro servido a distância.
Ferro de Passar|Deixa todo mundo lisinho.
Pistolinha d'Água|Água de geladeira, mira de recreio.
Secador de Cabelo|Penteado arrepiado garantido.
Batedeira de Bolo|Bate massa, bate monstro.
Espelho de Mão|O reflexo dói mais em quem é feio.
Tocha de Jornal|Notícia quente, extra, extra.
Forminha de Gelo|Oito cubos, oito galos na testa.
Disco de CD|O melhor do axé, agora cortante.
Tubo de Cola|Gruda até pensamento.
Saleiro Nervoso|Uma pitada já é demais.
Churrasqueirinha|Domingo portátil.
Lâmpada Fria|Fluorescente, frágil e furiosa.
Extensão Elétrica|Cabe mais um na tomada.
Balde de Slime|Fui eu que fiz, vi na internet.
Tampa de Panela|Sempre volta para a sua panela.
Grampeador em Brasa|Documento quente, assine aqui.
Extintor de Bolso|Apaga incêndio e má intenção.
Pião Elétrico|Roda, pião. Roda e dá choque.
Milk-Shake de Uva|Puxa pelo canudo e segura.
Skate Velho|Manobra radical na testa.
"""
    private const val RARE = """
Calota Flamejante|Caiu de um Opala em alta velocidade.
Farol de Neblina|Ilumina o caminho e congela o resto.
Machado Disjuntor|Quando cai, cai o bairro inteiro.
Morteiro de Açaí|Completo: granola, banana e explosão.
Disco de Serra|Vai reto, volta reto, corta tudo.
Besta de Garfos|Jantar servido a cem metros.
Ar de Ombro|Dezesseis graus e contando.
Mangual de Bateria|Chupeta no carro, choque no zumbi.
Mangueira de Catupiry|Original, cremosa e perigosa.
Chave de Grifo|Aperta parafuso e aperta o cerco.
Catapulta de Acarajé|Quente ou frio? Quentíssimo.
Foice de Gelo|Colhe picolé e colhe monstro.
Arpão Elétrico|Peixe grande pede tomada grande.
Sanfona de Geleia|Toca xote e solta uva.
Enceradeira|A da sua avó. Ninguém para ela.
Lupa do Meio-Dia|Sol a pino e mira de formiga.
Picareta Polar|Abre até o freezer que travou.
Rádio Porrada|Volume no talo, grave no peito.
Ferradura Grudenta|Dá sorte para quem joga.
Pistola de Pregos|Quadro torto nunca mais.
Escapamento de Fusca|Barulho de rei, fogo de dragão.
Hélice de Lancha|Tirada da água, ainda gelada.
Guitarra do Trio|Solo de sete mil volts.
Marreta de Goiabada|Falta só o queijo.
Canhão de Coco|Água fresca e pancada seca.
Grelha Voadora|Picanha ao ponto de impacto.
Espingarda de Sacolé|Quatro sabores no pente.
Megafone da Feira|Moça bonita não paga, zumbi apanha.
Betoneira de Mão|Mistura, gira e despeja.
Luneta do Pirata|Vê longe e acerta mais longe.
Facão em Brasa|Abre trilha onde não tinha.
Canhão de Raspadinha|Três sabores e um estouro.
Volante de Choque|Curva fechada, trovão aberto.
Pistola de Doce de Leite|Mineira, quieta e certeira.
Bacamarte de Feijão|Meio quilo por disparo.
Cata-Vento de Fogo|Quanto mais venta, mais queima.
Cajado de Estalactite|Pingou por mil anos até virar isto.
Tridente Para-Raios|O céu mira, você aponta.
Lança-Jaca|Cai madura e cai pesada.
Esquadro de Aço|Noventa graus de dor.
Garrucha Malagueta|Um tiro e a boca arde.
Sopro de Pinguim|Pequeno no tamanho, polar no bafo.
Pandeiro Trovão|Na palma da mão, o temporal.
Regador Radioativo|As plantas cresceram. Muito.
Âncora Enferrujada|Afundou três navios e um valentão.
"""
    private const val EPIC = """
Arco da Geada|A flecha chega antes do inverno.
Arraia Elétrica|Nada no ar e morde em volts.
Polvo Girador|Oito braços, nenhum abraço.
Olho que Tudo Vê|Piscou, perdeu.
Espada Vulcânica|Forjada em lava, ainda não esfriou.
Baleia Morteiro|Esguicha icebergs com carinho.
Estrela do Trovão|Quatro pontas, um só raio.
Sapo Cuspidor|A língua alcança. O cuspe também.
Carranca do Rio|Espantava mau espírito. Agora ataca.
Mandala do Sol|Gira sorrindo, queima sorrindo.
Chifre de Narval|O unicórnio do mar não brinca.
Machado Tesla|Dois gumes e uma usina no meio.
Caldeirão da Cuca|Cuidado, que ela vem pegar.
Leque de Arara|Cinco penas e um voo certeiro.
Dragãozinho de Bolso|Cabe na mão, não cabe na jaula.
Leque de Cristal|Abre bonito e fecha o tempo.
Gaiola do Raio|Prenderam um relâmpago. Ele quer sair.
Planta Carnívora|Não aceita adubo, aceita zumbi.
Garra da Onça|Hora de a onça beber água.
Vulcão Portátil|Leve a erupção para onde quiser.
Floco Cortante|Nenhum é igual ao outro. Este é pior.
Enguia Elétrica|Seiscentos volts de mau humor.
Colmeia Furiosa|Mel para você, ferrão para eles.
Ciclone de Lâminas|Quinze folhas de aço e um vendaval.
Cetro de Rubi|A luz entra branca e sai fervendo.
Martelo Iceberg|O pinguim veio junto.
Globo de Plasma|Não encoste. Eles encostam.
Cauda de Escorpião|Vai em curva e chega em veneno.
Caveira Coroada|O rei morreu atirando.
Boca de Jacaré|Sorriso largo, bafo de fogo.
Lustre Congelado|Caiu do teto do palácio de gelo.
Satélite Caído|Ainda pega sinal. E manda raio.
Lâmina de Slime|Mole na mão, dura no monstro.
Meteoro Engaiolado|Está calmo. Por enquanto.
Fênix Bumerangue|Vai em chamas e renasce na volta.
Garra do Caranguejo|Anda de lado, belisca de frente.
Lira do Trovão|Uma corda para cada raio.
Serpente Espiral|Enrola, enrola e dá o bote.
Ampulheta Solar|O tempo deles acabou.
Motosserra de Lava|Corta, sela e assa.
Globo de Neve|Sacudiu, virou nevasca.
Coroa Elétrica|Pesa na cabeça de quem leva.
Cogumelo Bazuca|Esporos em alta pressão.
Leque do Pavão|Todos os olhos em você.
Turbina de Magma|Decola parada e derrete tudo.
Borboleta Boreal|Bateu as asas e o mundo congelou.
"""
    private const val LEGENDARY = """
Nuvem Encarcerada|Uma tempestade inteira, de mau humor.
Ouroboros|A serpente que morde o próprio destino.
Leão Dourado|O rugido sai pelo cano.
Dragão de Duas Cabeças|Uma discute, a outra cospe fogo.
Galáxia Congelada|Cem bilhões de estrelas na sua mão.
Olho de Tupã|Quando ele abre, o céu responde.
Foice do Pântano|Tudo o que ela colhe vira brejo.
Planeta de Bolso|Com anéis e gravidade própria.
Sol Cortante|Nasce na sua mão, se põe neles.
Unicórnio de Gelo|Dizem que não existe. Diga isso ao alvo.
Medusa Elétrica|Dança devagar, fulmina depressa.
Hidra Venenosa|Corte uma cabeça. Sobram cinco.
Farol do Infinito|Guia os seus e apaga os outros.
Espada do Sol Nascente|A primeira luz do último dia deles.
Mamute Glacial|Dormiu dez mil anos. Acordou bravo.
Falcão Relâmpago|Você ouve o trovão depois.
Besouro Imperial|Joia de faraó, canhão de guerra.
Órgão Celestial|Um acorde e o céu desaba.
Carrossel Infernal|A volta mais quente do parque.
Cisne Boreal|Elegante até o último suspiro deles.
Lâmina Relâmpago|Um raio que aceitou ter cabo.
Cálice Venenoso|Um brinde ao fim deles.
Lua Crescente|Mansa na ida, cheia na volta.
Fuzil Fênix|Cada tiro renasce mais forte.
Trombeta do Inverno|Uma nota só e tudo vira neve.
Átomo Vivo|O menor de todos e o que mais explode.
Árvore Mãe|Ela viu a floresta nascer. Defende até hoje.
Machado do Titã|Só levanta para quem merece.
Meteoro do Juízo|Ele olha para baixo e decide.
Estrela do Norte|Sempre acha o caminho até o alvo.
Canhão Tesla Supremo|A cidade apaga. Ele acende.
Boca do Abismo|Olhe para ela e ela olha de volta.
Relógio do Destino|Marca a hora certa: a deles.
Portal de Fogo|Do outro lado só tem chama.
Tridente de Netuno|O mar inteiro cabe em três pontas.
Casco do Trovão|Devagar, sempre e com raio.
Morcego Tóxico|A noite ganhou asas e veneno.
Locomotiva do Fim|Próxima estação: nenhuma.
Máscara Flamejante|Quem a veste fala a língua do fogo.
Coroa do Inverno|Reina onde tudo congela.
Pirâmide Perdida|O olho acordou depois de cinco mil anos.
Rosa Assassina|Linda. Não cheire.
Castelo Voador|Cerco completo, vindo de cima.
Cometa de Fogo|Passa uma vez. Basta.
Navio Fantasma|Navega na neblina e atira do além.
Guitarra dos Deuses|O último solo que eles vão ouvir.
Buraco Negro|Nem a luz escapa. Zumbi, então...
Olho do Universo|Viu o começo. Está vendo o fim deles.
Espada do Apocalipse|Quando ela sai da bainha, a história acaba.
"""
    private fun read(s: String) = s.trim().lines().map { val q = it.split('|'); q[0] to q[1] }
    private val all = mapOf(Rarity.COMMON to read(COMMON), Rarity.RARE to read(RARE), Rarity.EPIC to read(EPIC), Rarity.LEGENDARY to read(LEGENDARY))
    fun of(rarity: Rarity) = all.getValue(rarity)
}
