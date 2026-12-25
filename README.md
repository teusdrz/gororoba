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

### Servidor completo (Spring Boot e PostgreSQL)

Precisa de Docker. O PostgreSQL grava contas, progresso e amizades:

```
cp .env.example .env               # preencha PG_PASSWORD e JWT_SECRET
docker compose up --build
```

Sem Docker, `./gradlew :server:app:bootRun` conecta ao PostgreSQL local. Para testar sem banco, use o servidor leve em memória: `./gradlew :server:dev:run`.

### Teste online gratuito

Para um protótipo, publique `app/` no Vercel, a API Docker no Render Free e use PostgreSQL Free no Neon. O build de produção usa `https://gororoba.onrender.com` por padrão; para outro domínio, defina `VITE_SERVER_URL` no Vercel e `ALLOWED_ORIGINS` no Render. O Render pode dormir após 15 minutos sem tráfego; o Neon Free escala a zero e tem limites de uso e armazenamento. As salas multiplayer ficam na memória e terminam quando a API reinicia. Não use esses planos para dados de produção.

## O que tem em cada pasta

| Pasta | O que é |
|---|---|
| `shared/` | Regras do jogo em Kotlin: mapa, luta, armas, roupas, missões, conquistas. Roda igual no servidor e no app |
| `server/core/` | Contas, segurança (Java), salas de 4 jogadores e amigos. Não depende de framework |
| `server/app/` | Spring Boot, PostgreSQL, e-mail, WebSocket |
| `server/dev/` | Servidor leve para desenvolver sem instalar banco |
| `app/` | O app: TypeScript, desenhos em código, trilha sonora, projetos Android e iOS |
| `legal/` | Termos e privacidade. O app e o site leem daqui |
| `loja/` | Ícone, banner e fotos para as lojas |
| `infra/` | Docker Compose e Kubernetes |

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
./gradlew test                     # regras, segurança e servidor Spring
cd app && npm test                 # conteúdo e partida local
cd app && npm run test:e2e         # 4 celulares no mesmo mundo (com servidor e app ligados)
```
