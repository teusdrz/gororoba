import { sound } from './audio';
import { Codifica, decodifica, Porta } from './voz-codec';

/** Erros do microfone ditos de um jeito que dá para resolver. */
const motivo = (e: unknown) => ({ NotAllowedError: 'O microfone está bloqueado. Libere na permissão do navegador ou do celular e toque de novo.', NotFoundError: 'Não achei um microfone neste aparelho.', NotReadableError: 'Outro programa está usando o microfone. Feche e toque de novo.' })[(e as Error)?.name] ?? 'Não consegui ligar o microfone agora.';
const CHAVE = 'gororoba.voz';
const lembra = (): { on?: boolean; aceite?: boolean } => { try { return JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as { on?: boolean; aceite?: boolean }; } catch { return {}; } };
export const vozPref = { get: lembra, set: (x: { on?: boolean; aceite?: boolean }) => { try { localStorage.setItem(CHAVE, JSON.stringify({ ...lembra(), ...x })); } catch { /* sem armazenamento */ } } };

/** Conversa por voz de um mundo online. O microfone só liga quando a pessoa pede e desliga ao sair. */
export class Voz {
  /** Quem está no mundo agora, para a lista de voz. */
  gente: [string, string][] = []; readonly mudos = new Set<string>(); ligado = false; onMuda: () => void = () => {}; onAviso: (t: string) => void = () => {};
  private vozes: AudioWorkletNode | null = null; private fluxo: MediaStream | null = null; private fonte: MediaStreamAudioSourceNode | null = null; private mic: AudioWorkletNode | null = null;
  private ultimo = new Map<string, number>(); private eu = 0; private morto = false; private pronto: Promise<boolean> | null = null; private abrindo = false; private surda = false;
  constructor(private envia: (b: Uint8Array) => void) { document.addEventListener('visibilitychange', this.tela); }

  /** Jogo fora da tela não ouve ninguém: o microfone descansa e volta sozinho. */
  private tela = () => { for (const f of this.fluxo?.getAudioTracks() ?? []) f.enabled = !document.hidden; };
  private prepara(): Promise<boolean> {
    return (this.pronto ??= (async () => {
      const ac = sound.contexto; if (!ac?.audioWorklet) return false;
      try { await ac.audioWorklet.addModule(new URL('voz.js', document.baseURI).href); } catch { this.pronto = null; return false; } if (this.morto) return false;
      const v = new AudioWorkletNode(ac, 'vozes', { numberOfInputs: 0, outputChannelCount: [1] }), f = ac.createBiquadFilter(), g = ac.createGain(), c = ac.createDynamicsCompressor(); f.type = 'lowpass'; f.frequency.value = 7600; g.gain.value = 1.7; c.threshold.value = -16; c.ratio.value = 6; v.connect(f).connect(g).connect(c).connect(ac.destination); this.vozes = v; return true;
    })());
  }
  /** Liga o microfone. Devolve falso se não deu, já com o aviso na tela. */
  async liga(): Promise<boolean> {
    if (this.ligado || this.abrindo) return this.ligado; this.abrindo = true; let fluxo: MediaStream | null = null;
    try {
      sound.unlock(); if (!navigator.mediaDevices?.getUserMedia || !(await this.prepara())) { if (!this.morto) this.onAviso('Este aparelho não permite conversa por voz.'); return false; }
      const sessao = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (sessao) sessao.type = 'play-and-record';
      fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); if (this.morto) { fluxo.getTracks().forEach((t) => t.stop()); return false; }
      const ac = sound.contexto!; if (ac.state !== 'running') void ac.resume(); const cod = new Codifica(), porta = new Porta();
      this.fonte = ac.createMediaStreamSource(fluxo); this.mic = new AudioWorkletNode(ac, 'microfone', { outputChannelCount: [1] });
      this.mic.port.onmessage = (e) => { if (!this.ligado) return; for (const som of porta.passa(e.data as Float32Array)) this.envia(cod.pacote(som)); if (porta.aberta) this.eu = performance.now(); };
      // A saída é muda: está ligada só para todo navegador manter o microfone andando.
      this.fonte.connect(this.mic).connect(ac.destination); this.fluxo = fluxo; fluxo.getAudioTracks()[0].onended = () => { if (this.fluxo !== fluxo) return; this.desliga(false); this.onAviso('O microfone foi desligado pelo aparelho.'); };
      this.ligado = true; this.tela(); vozPref.set({ on: true }); this.onMuda(); return true;
    } catch (e) { fluxo?.getTracks().forEach((t) => t.stop()); this.solta(); if (!this.morto) this.onAviso(motivo(e)); return false; } finally { this.abrindo = false; }
  }
  desliga(escolha = true) { if (escolha) vozPref.set({ on: false }); const era = this.ligado; this.solta(); if (era) this.onMuda(); }
  private solta() { this.ligado = false; this.eu = 0; this.mic?.port.postMessage('fim'); this.mic?.disconnect(); this.fonte?.disconnect(); this.fluxo?.getTracks().forEach((t) => t.stop()); this.mic = this.fonte = this.fluxo = null; const sessao = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (sessao) sessao.type = 'auto'; }

  /** Chegou voz de alguém: 1 byte com o tamanho do nome, o nome e o pedaço de som. */
  chega(b: Uint8Array) {
    const n = b[0], id = String.fromCharCode(...b.subarray(1, 1 + n)); if (this.surda || document.hidden || this.mudos.has(id)) return; const som = decodifica(b.subarray(1 + n)); if (!som) return;
    this.ultimo.set(id, performance.now()); sound.abaixa(); if (this.vozes) this.vozes.port.postMessage({ id, som }, [som.buffer]); else void this.prepara();
  }
  /** Está falando neste instante? Sem nome, responde por você. */
  falando(id?: string) { return performance.now() - (id === undefined ? this.eu : this.ultimo.get(id) ?? -1e9) < (id === undefined ? 130 : 320) && (id !== undefined || this.ligado); }
  get ouve() { return !this.surda; }
  set ouve(v: boolean) { this.surda = !v; if (!v) this.ultimo.clear(); this.onMuda(); }
  muda(id: string) { if (this.mudos.delete(id)) { this.onMuda(); return; } this.mudos.add(id); this.ultimo.delete(id); this.vozes?.port.postMessage({ id }); this.onMuda(); }
  fim() { this.morto = true; document.removeEventListener('visibilitychange', this.tela); this.solta(); this.vozes?.port.postMessage('fim'); this.vozes?.disconnect(); this.vozes = null; }
}
