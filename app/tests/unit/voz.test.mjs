import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BYTES, Codifica, decodifica, PACOTE, Porta, TAXA, volume } from '../../src/audio/voz-codec.ts';

/** Som parecido com voz: vogal com harmônicos e volume que sobe e desce. */
const fala = (n, forca = 0.3) => Float32Array.from({ length: PACOTE }, (_, i) => { const t = (n * PACOTE + i) / TAXA; return forca * (0.6 + 0.4 * Math.sin(t * 19)) * (Math.sin(t * 2 * Math.PI * 150) + 0.5 * Math.sin(t * 2 * Math.PI * 450) + 0.25 * Math.sin(t * 2 * Math.PI * 1250)) / 1.75; });
const ruido = (forca) => Float32Array.from({ length: PACOTE }, () => (Math.random() * 2 - 1) * forca);

test('a voz chega do outro lado clara e ocupando pouco', () => {
  const c = new Codifica(); let sinal = 0, erro = 0;
  for (let n = 0; n < 40; n++) { const som = fala(n), b = c.pacote(som), v = decodifica(b); assert.equal(b.length, BYTES); assert.equal(v.length, PACOTE); if (n) for (let i = 0; i < PACOTE; i++) { sinal += som[i] ** 2; erro += (som[i] - v[i]) ** 2; } }
  const db = 10 * Math.log10(sinal / erro); assert.ok(db > 20, `clareza ${db.toFixed(1)} dB`); assert.ok((BYTES * 8 * TAXA) / PACOTE < 66_000, 'cabe no 3G');
});
test('pedaço perdido não estraga o seguinte e pedaço torto é ignorado', () => {
  const c = new Codifica(); c.pacote(fala(0)); c.pacote(fala(1)); const som = fala(2), v = decodifica(c.pacote(som)); let e = 0; for (let i = 0; i < PACOTE; i++) e = Math.max(e, Math.abs(som[i] - v[i])); assert.ok(e < 0.12, `erro ${e}`);
  assert.equal(decodifica(new Uint8Array(3)), null); assert.equal(decodifica(new Uint8Array(BYTES)), null); const b = c.pacote(fala(3)); b[3] = 200; assert.equal(decodifica(b), null);
});
test('som no máximo não estoura', () => { const c = new Codifica(); for (let n = 0; n < 5; n++) { const v = decodifica(c.pacote(Float32Array.from({ length: PACOTE }, (_, i) => (i % 80 < 40 ? 1.4 : -1.4)))); assert.ok(v.every((x) => x >= -1 && x <= 1)); } });
test('silêncio e barulho de fundo não são enviados; a fala vai inteira, com o começo da palavra', () => {
  for (const fundo of [0, 0.002, 0.02]) {
    const p = new Porta(); let foi = 0; for (let n = 0; n < 60; n++) foi += p.passa(ruido(fundo)).length; const calado = foi; assert.ok(calado < 25, `fundo ${fundo}: ${calado}`); foi = 0; for (let n = 0; n < 40; n++) foi += p.passa(ruido(fundo)).length; assert.equal(foi, 0, `fundo ${fundo}`);
    assert.equal(p.passa(fala(0)).length, 2, 'começo da palavra'); for (let n = 1; n < 120; n++) assert.equal(p.passa(fala(n)).length, 1, `pedaço ${n} da fala`); let resto = 0; for (let n = 0; n < 40; n++) resto += p.passa(ruido(fundo)).length; assert.ok(resto <= 8, `sobra ${resto}`);
  }
  assert.ok(volume(fala(0)) > 0.05);
});
