# Arquitetura

## Visão geral

```
 celular (Capacitor + TypeScript + Canvas)
   │  HTTPS: conta, amigos, oficina        │  WebSocket: partida (10 fotos do mundo por segundo)
   ▼                                       ▼
 Spring Boot ──► server/core (portas e regras) ──► mundos de até 4 pessoas (shared/, Kotlin)
   │
   ▼
 PostgreSQL (contas, sessões, progresso, extrato e amizades)
```

## Tecnologias

| Peça | Escolha | No Nubank |
|---|---|---|
| Arquitetura | Hexagonal: núcleo puro, adaptadores por fora | Sim |
| Banco | PostgreSQL relacional | Sim |
| Mensagens | Eventos internos, sem broker obrigatório | — |
| Execução e métricas | Kubernetes e Prometheus | Sim |
| Linguagens do servidor | Kotlin e Java com Spring Boot, como pedido | Lá é principalmente Clojure |
| App | TypeScript com Capacitor | Lá é Flutter |

O app não é Flutter por dois motivos: o desenho em Canvas deixa o jogo abrir no navegador, no Android e no iPhone sem mudar nada, e o núcleo em Kotlin é reaproveitado direto. Se um dia quiser migrar, só `app/` muda: servidor, regras e protocolo continuam.

## Decisões que importam

- **O servidor decide tudo.** O app manda só intenções (`mv:x:y:altura`, `atk:id:cabeça`). Dano, moeda e item são calculados no servidor, então não dá para trapacear alterando o app.
- **Uma regra, um lugar.** `shared/` compila para o servidor (JVM) e para o app (JavaScript). O modo visitante usa exatamente as mesmas regras.
- **Cada mundo roda em uma thread por vez**, com fila de comandos. Sem trava espalhada e sem corrida de dados.
- **Banco grava só o que mudou.** Cada chave do progresso é uma linha. O extrato de moedas só cresce.
- **Apagar é apagar.** A exclusão da conta remove também sessões, progresso, extrato e amizades por chaves estrangeiras em cascata.

## Segurança

| Risco | Proteção |
|---|---|
| Vazamento de senha | PBKDF2-SHA256 com 600 mil voltas e sal individual |
| Roubo de sessão | Acesso de 15 minutos. Chave de renovação de uso único: se reaparecer, todo o aparelho é desconectado. No celular, fica no Keychain ou Keystore |
| Chute de senha | Limite por IP e por conta. A resposta e o tempo são os mesmos se a conta não existe |
| Token na URL | Não existe: o WebSocket usa um bilhete de uso único que vale 30 segundos |
| Pedido malicioso | Corpo de até 16 KB, campos com tamanho máximo, 40 comandos por segundo por pessoa |
| Dados de terceiros | Cada rota usa só o jogador do token. E-mail nunca aparece para outra pessoa |
| Segredo no código | Só por variável de ambiente. Com o perfil `prod`, o servidor não sobe sem `JWT_SECRET` e `SMTP_HOST`; a conexão do PostgreSQL também vem do ambiente. O CI procura segredos vazados |

## Quando crescer

Os mundos vivem na memória de um servidor. Para usar vários, o balanceador precisa mandar quem tem o mesmo código para a mesma máquina, com um registro de "código para servidor" (Redis, por exemplo). O limite de tentativas e os códigos de senha também ficam na memória e iriam junto. Meça antes: `gororoba_mundos` e `gororoba_jogadores` já estão no Prometheus.

## Como o mundo é desenhado

- O mapa tem 24.000 por 20.000 unidades (uma pessoa anda cerca de 300 por segundo) e nasce sempre igual, em `CityMap.kt`. Servidor e app usam o mesmo arquivo, então a colisão nunca discorda do desenho.
- A câmera olha de cima, inclinada: `tela = (x, y * 0,8 - altura)`. Quem está mais embaixo na tela é desenhado por último. Casa ou árvore na frente do seu personagem fica transparente.
- Chão, árvores e casas são pintados uma vez em imagens guardadas na memória (`paint.ts`, `ground.ts`). O chão vem em pedaços de 450 unidades, pintados um pouco antes de aparecer. Personagens são desenhados ao vivo, para o movimento ser macio.
- Se o aparelho engasgar, o jogo baixa a nitidez antes de perder fluidez (`view.ts`).

## Como a música reage

O servidor manda `tense`, de 0 a 1, em cada foto do mundo (inimigos perto, força deles, sua vida). O app soma vida, chefão, queda e noite e decide: qual música toca (passeio, noite, briga ou chefão), quais instrumentos entram, o andamento e o abafamento. A troca espera a virada do compasso.
