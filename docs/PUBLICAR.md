# Publicar nas lojas

## 1. Antes de tudo

- [ ] Troque os campos entre `[COLCHETES]` em `legal/termos.md` e `legal/privacidade.md`, rode `node tools/legal.mjs` e troque o e-mail em `tools/legal.mjs`.
- [ ] Peça a um advogado para revisar os dois documentos. O jogo aceita adolescentes, então o ECA Digital (Lei 15.211/2025) e a LGPD valem aqui.
- [ ] Pesquise o nome "Gororoba" no INPI e nas duas lojas.
- [ ] Coloque o servidor no ar com HTTPS e um domínio seu.
- [ ] Teste em celulares de verdade, inclusive um Android simples.

## 2. Servidor

1. Gere a chave: `openssl rand -base64 48` e guarde em `JWT_SECRET`.
2. Defina `SPRING_PROFILES_ACTIVE=prod`, `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `SMTP_*` e `MAIL_FROM`.
3. Exponha só a porta 8080, atrás de HTTPS. A 9090 (métricas) fica na rede interna.
4. Confira `https://SEU_DOMINIO/legal/privacidade.html`: as lojas pedem esse endereço.
5. Ative a cópia de segurança do PostgreSQL.

Para um protótipo gratuito, o site pode ficar no Vercel, a API Docker no Render Free e o PostgreSQL no Neon Free. O serviço gratuito do Render dorme após inatividade e o banco Neon escala a zero; confira os limites atuais antes de publicar. Não use esses planos para produção nem para dados que não possam ser perdidos.

Neste deploy de teste, o build de produção do Vercel aponta por padrão para `https://gororoba.onrender.com`, e o servidor permite `https://gororoba.vercel.app` via CORS e WebSocket. Se os domínios forem diferentes, configure `VITE_SERVER_URL` no Vercel e `ALLOWED_ORIGINS` no Render com a origem exata do site.

## 3. Android

1. Crie a chave de assinatura e guarde em lugar seguro:
   `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 4096 -validity 10000`
2. No GitHub, em *Settings, Secrets and variables, Actions*, crie os segredos `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` e `KEY_PASSWORD`, e a variável `SERVER_URL`.
3. Crie a tag `v1.0.0`. O arquivo `.aab` sai pronto na aba *Actions*.
4. No Play Console, crie o app e envie primeiro para o **teste interno**.

O projeto já mira a API 36, exigida para apps novos desde 31 de agosto de 2026.

**Segurança dos dados (respostas):** coleta e-mail, identificador de usuário e progresso no jogo. Finalidade: funcionamento do app e gerenciamento da conta. Nada é compartilhado para publicidade. Os dados trafegam criptografados. O usuário pode pedir exclusão em `https://SEU_DOMINIO/legal/excluir-conta.html`.

## 4. iPhone

Precisa de um Mac com Xcode e de uma conta no Apple Developer Program.

1. `cd app && LOJA=1 VITE_SERVER_URL=https://SEU_DOMINIO npm run build && npx cap sync ios && npx cap open ios`
2. Em *Signing & Capabilities*, escolha seu time.
3. *Product, Archive* e depois *Distribute App*.
4. No App Store Connect, comece pelo TestFlight.

**Privacidade do app (respostas):** e-mail, ID do usuário e conteúdo de jogo, vinculados à identidade, sem rastreamento.
**Para a revisão da Apple:** informe um usuário de teste e avise que o modo visitante funciona sem conta e que a exclusão fica em Ajustes.

## 5. Classificação indicativa

Responda ao questionário IARC com: violência de desenho animado, sem sangue; sem compras; sem apostas nem caixas de recompensa; interação entre usuários só com frases prontas.

## 6. Textos prontos

**Nome:** Gororoba
**Frase curta:** A cidade saiu do prato! Junte até 4 amigos contra zumbis e comidas malucas.
**Descrição:** A Fábrica Gororoba jogou todas as comidas da cidade em uma panela só. Quem comeu virou zumbi. Quem sobrou no prato criou perna. Agora é com você!

Explore um mundo aberto visto de cima, com floresta, praia, vila e fábrica: dá para ir cada um para um lado. Toque para andar, subir em telhados e bater. Acerte a cabeça para o dobro de dano. Os inimigos ficam mais fortes junto com você. Junte peças e monte 23 armas de gambiarra, do Chinelo Teleguiado ao Varal de Trovão. Vista seu personagem com mais de 100 peças. Salve sobreviventes, enfrente hordas e chefões, e chame o bonde: até 4 pessoas no mesmo mundo.

Sem anúncios, sem compras e sem caixa de recompensa.
