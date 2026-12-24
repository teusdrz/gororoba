# Gororoba

Jogo mobile online visto de cima, para até 4 pessoas no mesmo mundo. Você explora um mundo aberto tomado por zumbis e monstros de comida, monta gambiarras, veste seu personagem e cumpre missões que nunca acabam.

## Jogar no VS Code

Você precisa de **Node 22.18+** e **Java 21**. Depois:

1. Abra esta pasta no VS Code.
2. Aperte `Ctrl+Shift+B` (no Mac, `Cmd+Shift+B`). Isso liga o servidor de desenvolvimento e o app.
3. Abra http://localhost:5173.

Sem o VS Code, use dois terminais:

```
./gradlew :server:dev:run          # servidor leve, dados só na memória
cd app && npm install && npm run dev
```

### Jogar com um amigo na mesma rede

1. Descubra o IP do seu computador (exemplo: 192.168.0.10).
2. Crie `app/.env.local` com `VITE_SERVER_URL=http://192.168.0.10:8080`.
3. Rode de novo. Nos dois celulares, abra `http://192.168.0.10:5173`.
4. Cada um cria sua conta. Um toca em **Jogar, Meu mundo** e passa o código. O outro digita o código.

### Servidor completo (Spring Boot, Datomic e Kafka)

Precisa de Docker:

```
cp .env.example .env               # preencha PG_PASSWORD e JWT_SECRET
docker compose up --build
```

Sem Docker, `./gradlew :server:app:bootRun` sobe o Spring Boot com o Datomic em memória.

## O que tem em cada pasta

| Pasta | O que é |
|---|---|
| `shared/` | Regras do jogo em Kotlin: mapa, luta, armas, roupas, missões, conquistas. Roda igual no servidor e no app |
| `server/core/` | Contas, segurança (Java), salas de 4 jogadores e amigos. Não depende de framework |
| `server/app/` | Spring Boot, Datomic, Kafka, e-mail, WebSocket |
| `server/dev/` | Servidor leve para desenvolver sem instalar banco |
| `app/` | O app: TypeScript, desenhos em código, trilha sonora, projetos Android e iOS |
| `legal/` | Termos e privacidade. O app e o site leem daqui |
| `loja/` | Ícone, banner e fotos para as lojas |
| `infra/` | Docker do Datomic e Kubernetes |

Mais detalhes em [docs/ARQUITETURA.md](docs/ARQUITETURA.md). Para publicar, siga [docs/PUBLICAR.md](docs/PUBLICAR.md).

## Mudar o jogo

- **Armas, roupas, preços, inimigos, poderes:** `shared/.../Catalog.kt`
- **História e missões:** `shared/.../Missions.kt`
- **Bairros e prédios:** `shared/.../CityMap.kt`
- **Força dos inimigos em cada nível:** objeto `Balance`, em `shared/.../World.kt`
- **Personagens, armas e peças:** `app/src/art/` (`hero.ts`, `foes.ts`, `npc.ts`, `items.ts`)
- **Árvores, chão e casas:** `app/src/art/` (`nature.ts`, `ground.ts`, `build.ts`)
- **Câmera, luz e toque:** `app/src/game/view.ts`
- **Músicas e quando cada uma toca:** `app/src/audio/audio.ts`

Depois de mexer em `shared/`, rode `./gradlew :shared:levarParaOApp`. Todo item novo do catálogo precisa de um desenho com o mesmo nome em `app/src/art/`: o teste avisa se faltar.

## Testes

```
./gradlew test                     # regras, segurança, servidor Spring e Datomic
cd app && npm test                 # conteúdo e partida local
cd app && npm run test:e2e         # 4 celulares no mesmo mundo (com servidor e app ligados)
```
