// Teste de ponta a ponta: 4 celulares, 4 contas, 1 mundo. Precisa do servidor e do app no ar.
//   APP_URL (padrão http://localhost:5173)   CHROME (caminho do navegador, opcional)   FOTOS (pasta, opcional)
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const url = process.env.APP_URL ?? 'http://localhost:5173', dir = process.env.FOTOS;
const browser = await chromium.launch({ executablePath: process.env.CHROME, channel: process.env.CHROME ? undefined : 'chrome', args: ['--no-sandbox'] });
const errors = []; const stamp = Date.now().toString(36).slice(-6);
const looks = [['chapeu.nenhum', 'cor.tomate'], ['corpo.gota', 'cor.limao'], ['corpo.ovo', 'cor.manga'], ['cabelo.franja', 'cor.uva']];

async function phone(i) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }); const p = await ctx.newPage(); p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => errors.push(`celular ${i}: ${e.message}`)); await p.goto(url); await p.click('text=Começar');
  const f = (label) => p.locator('.campo', { hasText: label }).locator('input').first();
  await f('Nome de jogador').fill(`jog${i}_${stamp}`); await f('E-mail').fill(`jog${i}_${stamp}@exemplo.com`); await f('Senha').fill('Macarrao!2026'); await f('Data de nascimento').fill('1999-05-10');
  await p.click('button:has-text("Criar conta")'); await p.waitForSelector('.erro:not([hidden])'); assert.match(await p.textContent('.erro'), /aceite os Termos/); // sem aceite não passa
  await p.locator('.marca input:visible').nth(0).check(); await p.locator('.marca input:visible').nth(1).check(); await p.click('button:has-text("Criar conta")');
  await p.waitForSelector('h2:has-text("Ateliê")'); await p.click('[aria-label=Voltar]'); await p.waitForSelector('text=JOGAR'); return p;
}
const shot = async (p, n) => { if (dir) await p.screenshot({ path: `${dir}/${n}.png` }); };
const names = async (p) => p.evaluate(() => window.__gororoba?.snap?.P?.map((q) => q[1]).sort() ?? []);

const ps = []; for (let i = 0; i < 4; i++) ps.push(await phone(i)); console.log('ok  4 contas criadas');
await ps[0].click('text=JOGAR'); await ps[0].click('text=Meu mundo'); await ps[0].waitForSelector('.hud .chip:has-text("Mundo")'); const code = (await ps[0].textContent('.hud .chip')).replace('Mundo ', '').trim(); assert.match(code, /^[A-Z2-9]{5}$/);
for (const p of ps.slice(1)) { await p.click('text=JOGAR'); await p.fill('[aria-label="Código do mundo"]', code); await p.click('.veu button:has-text("Entrar")'); await p.waitForSelector('.hud'); }
for (const p of ps) await p.waitForFunction(() => window.__gororoba?.snap?.P?.length === 4); console.log(`ok  4 jogadores no mundo ${code}`); assert.deepEqual(await names(ps[0]), await names(ps[3]));

for (const p of ps) await p.click('text=Pular tutorial'); const x0 = await ps[0].evaluate(() => window.__gororoba.snap.P.map((q) => q[2]));
for (let k = 0; k < 14; k++) { await Promise.all(ps.map((p, i) => p.touchscreen.tap(330 - (i % 2) * 20, 612))); await ps[0].waitForTimeout(450); } await shot(ps[0], 'online-4');
const x1 = await ps[3].evaluate(() => window.__gororoba.snap.P.map((q) => q[2])); assert.ok(x1.every((x, i) => Math.abs(x - x0[i]) > 100), 'todos andam e o quarto celular enxerga'); console.log('ok  todo mundo se mexe e se vê');

await ps[1].context().setOffline(true); await ps[1].evaluate(() => { window.__gororoba.session.ws.onmessage = null; }); await ps[1].waitForSelector('text=Reconectando'); await ps[1].context().setOffline(false); await ps[1].waitForSelector('text=Reconectando', { state: 'detached' }); await ps[1].waitForFunction(() => window.__gororoba.snap.P.length === 4); console.log('ok  caiu a internet e voltou para o mesmo lugar');
await ps[2].click('[aria-label=Menu]'); await ps[2].click('text=Sair do mundo'); await ps[2].waitForSelector('text=JOGAR'); await ps[0].waitForFunction(() => window.__gororoba.snap.P.length === 3 , null, { timeout: 60000 }); console.log('ok  quem sai some do mundo');

await ps[2].click('.nav >> text=Amigos'); await ps[2].fill('[aria-label="Código ou nome do amigo"]', `jog0_${stamp}`); await ps[2].click('[aria-label="Adicionar amigo"]'); await ps[2].waitForSelector('text=Convite enviado');
await ps[0].click('[aria-label=Menu]'); await ps[0].click('.veu >> text=Amigos'); await ps[0].click('text=Aceitar'); await ps[0].waitForSelector('text=Amizade feita'); await ps[2].click('[aria-label=Voltar]'); await ps[2].click('.nav >> text=Amigos'); await ps[2].click('button:has-text("Entrar")'); await ps[2].waitForFunction(() => window.__gororoba?.snap?.P?.length === 4); console.log('ok  convite aceito e entrou direto no mundo do amigo');

await ps[3].click('[aria-label=Menu]'); await ps[3].click('text=Sair do mundo'); await ps[3].click('[aria-label=Ajustes]'); await ps[3].click('text=Apagar minha conta'); await ps[3].fill('.veu input[type=password]', 'Macarrao!2026'); await ps[3].click('.veu button:has-text("Apagar")'); await ps[3].waitForSelector('text=Conta apagada');
await ps[3].click('text=Já tenho conta'); await ps[3].locator('.campo input').first().fill(`jog3_${stamp}`); await ps[3].locator('.campo input').nth(1).fill('Macarrao!2026'); await ps[3].click('button:has-text("Entrar")'); await ps[3].waitForSelector('text=não conferem'); console.log('ok  conta apagada não entra mais');
void looks; assert.deepEqual(errors, []); await browser.close(); console.log('Tudo certo.');
