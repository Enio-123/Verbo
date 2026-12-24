// Ordens com o corpo: os sensores do celular dizem se a pessoa fez o movimento que ouviu.
// Aceleração em g (parado, o vetor aponta pra cima) e giro em radianos por segundo.
export type Amostra = { t: number; a: [number, number, number]; w: [number, number, number] };
export type Estado = { p: number; fim?: 'ok' | 'errado'; msg?: string; diga?: 'stop' };
type V = [number, number, number];
const tam = (v: V) => Math.hypot(v[0], v[1], v[2]), ponto = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], GRAU = 180 / Math.PI;

export class Detector {
  private t0 = 0; private t = 0; private up: V = [0, 0, 0]; private up0: V | null = null; private lisa = 1; private media = 1; private n = 0; private ultimo = 0; private subiu = false; private yaw = 0; private giroZ = 0; private calmo = 0; private quieto = 0; private fase = 0; private seguro = 0; private parou = 0;
  constructor(private tipo: string) {}
  entra(s: Amostra): Estado {
    if (!this.t) { this.t0 = this.t = s.t; this.up = [...s.a]; return { p: 0 }; }
    const dt = Math.min(0.1, Math.max(0.001, (s.t - this.t) / 1000)), ms = dt * 1000; this.t = s.t;
    const m = tam(s.a), dyn = Math.abs(m - 1), giro = tam(s.w), k = 1 - Math.exp(-dt / 0.28);
    this.up = [0, 1, 2].map(i => this.up[i] + (s.a[i] - this.up[i]) * k) as V;
    const u = tam(this.up) || 1, up = this.up.map(x => x / u) as V; if (!this.up0 && s.t - this.t0 > 350) this.up0 = up;
    this.lisa += (m - this.lisa) * (1 - Math.exp(-dt / 0.045)); this.media += (m - this.media) * (1 - Math.exp(-dt / 0.9));
    const taxa = ponto(s.w, up); this.yaw += taxa * dt * GRAU; this.giroZ += s.w[2] * dt * GRAU;
    this.calmo = dyn < 0.14 && giro < 0.45 ? this.calmo + ms : 0; this.quieto = Math.abs(taxa) < 0.35 ? this.quieto + ms : 0; const desde = () => s.t - this.ultimo, tempo = s.t - this.t0;
    const passo = () => { const d = this.lisa - this.media; if (!this.subiu && d > 0.075 && desde() > 270) { this.subiu = true; this.ultimo = s.t; this.n++; } else if (this.subiu && d < 0.02) this.subiu = false; };
    const pico = (lim: number, espera: number) => { if (!this.subiu && dyn > lim && desde() > espera) { this.subiu = true; this.ultimo = s.t; this.n++; } else if (this.subiu && dyn < lim * 0.5) this.subiu = false; };
    const pulo = () => { if (!this.subiu && m > 1.75 && desde() > 260) { this.subiu = true; this.ultimo = s.t; this.n++; } else if (this.subiu && m < 1.2) this.subiu = false; };
    switch (this.tipo) {
      case 'sacode': pico(0.75, 70); if (desde() > 1400 && this.n < 6) this.n = 0; return this.n >= 6 ? { p: 1, fim: 'ok' } : { p: this.n / 6 };
      case 'sacode1': pico(0.75, 70); if (this.n && desde() > 850) return this.n <= 4 ? { p: 1, fim: 'ok' } : { p: 1, fim: 'errado', msg: 'Você sacudiu mais de uma vez. «То`лько оди`н раз» é só uma.' }; return { p: this.n ? 0.6 : 0 };
      case 'vira': { const g = this.up0 ? Math.max(Math.acos(Math.max(-1, Math.min(1, ponto(this.up0, up)))) * GRAU, Math.abs(this.giroZ)) : 0; return g > 62 ? { p: 1, fim: 'ok' } : { p: Math.max(0, g / 62) }; }
      case 'baixo': this.seguro = up[2] < -0.8 ? this.seguro + ms : 0; return this.seguro > 350 ? { p: 1, fim: 'ok' } : { p: Math.max(0, Math.min(0.95, (1 - up[2]) / 2)) };
      case 'baixocima': if (!this.fase) { this.seguro = up[2] < -0.75 ? this.seguro + ms : 0; if (this.seguro > 300) { this.fase = 1; this.seguro = 0; } return { p: Math.max(0, Math.min(0.5, (1 - up[2]) / 4)) }; } this.seguro = up[2] > 0.6 ? this.seguro + ms : 0; return this.seguro > 300 ? { p: 1, fim: 'ok' } : { p: 0.5 + Math.max(0, Math.min(0.45, (up[2] + 1) / 4)) };
      case 'passos': passo(); if (this.n >= 4 && desde() > 1300) return this.n <= 6 ? { p: 1, fim: 'ok' } : { p: 1, fim: 'errado', msg: `Contei uns ${this.n} passos. «Пять» é cinco.` }; if (this.n && this.n < 4 && desde() > 3500) return { p: this.n / 5, fim: 'errado', msg: `Contei ${this.n === 1 ? 'um passo' : `${this.n} passos`}. «Пять» é cinco.` }; return { p: Math.min(1, this.n / 5) };
      case 'frente': passo(); if (this.n && desde() > 1300) return this.n <= 3 ? { p: 1, fim: 'ok' } : { p: 1, fim: 'errado', msg: `Contei uns ${this.n} passos. «Два» é dois.` }; return { p: Math.min(1, this.n / 2) };
      case 'pula': pulo(); return this.n >= 3 ? { p: 1, fim: 'ok' } : { p: this.n / 3 };
      case 'pulaate': pulo(); if (!this.fase) { if (this.n >= 4) { this.fase = 1; this.parou = s.t; return { p: 0.8, diga: 'stop' }; } return { p: this.n / 5 }; } if (s.t - this.parou > 900 && this.calmo > 900) return { p: 1, fim: 'ok' }; return s.t - this.parou > 4500 ? { p: 1, fim: 'errado', msg: 'Ela disse «стоп» e você continuou pulando.' } : { p: 0.8 };
      case 'esquerda': case 'direita': { const y = this.tipo === 'esquerda' ? this.yaw : -this.yaw, certo = this.tipo === 'esquerda' ? '«Нале`во» é esquerda' : '«Напра`во» é direita'; if (Math.abs(y) > 48 && this.quieto > 280) return y > 0 ? { p: 1, fim: 'ok' } : { p: 1, fim: 'errado', msg: `Você virou pro outro lado. ${certo}.` }; return { p: Math.max(0, Math.min(0.95, y / 80)) }; }
      case 'volta': { const y = Math.abs(this.yaw); if (y > 135 && this.quieto > 250) return { p: 1, fim: 'ok' }; if (y > 45 && y <= 135 && this.quieto > 1800) return { p: y / 180, fim: 'errado', msg: 'Você virou só de lado. «Круго`м» é até ficar de costas.' }; return { p: Math.min(0.95, y / 180) }; }
      default: { if (tempo < 700) return { p: 0 }; return this.calmo >= 5000 ? { p: 1, fim: 'ok' } : { p: this.calmo / 5000 }; } // parado
    }
  }
}
export const TEM_SENSOR = ['sacode', 'sacode1', 'vira', 'baixo', 'baixocima', 'passos', 'frente', 'pula', 'pulaate', 'esquerda', 'direita', 'volta', 'parado'];
