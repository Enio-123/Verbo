import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { Cartao, novoCartao, revisar } from './motor/srs';
import { arruma, VAZIO } from './motor/arruma';
import { mesclar } from './motor/mesclar';
import type { NotaProva } from './motor/notas';
import type { Papel } from './metodo/tipos';
import * as nuvem from './nuvem';
import type { Lingua } from './theme';

/** Regra de uma unidade: acende depois de 3 acertos em frases que a pessoa nunca tinha visto. */
export type Regra = { vistas: string[]; certas: string[]; dec?: number; acesa?: number };
/** Erro de fala guardado para virar lição no dia seguinte. */
export type FalaErrada = { ru: string; pt: string; dito: string; porque: string; em: number; feito?: number; /** sem língua é russo */ lingua?: Lingua };
export type Ajustes = {
  /** a língua que a pessoa está estudando agora */ lingua?: Lingua;
  /** fundo claro ou escuro. Sem escolha, segue o celular */ fundo?: 'claro' | 'escuro';
  /** já escolheu por onde começar no inglês */ comecou?: boolean;
  falo?: 'm' | 'f'; ouvidoPulado?: string; semRusso?: boolean; viuCor?: boolean; /** já viu o aviso de baixar a língua do microfone */ viuPacote?: boolean; viuPacoteEn?: boolean;
};
export type Estado = {
  feitas: Record<string, number>; // id da lição -> vezes concluída
  cartoes: Record<string, Cartao>;
  ofensiva: { dias: number; ultimo: string | null; recorde: number };
  liberarTudo: boolean;
  diasFeitos: string[];
  zeradoEm?: number; // quando o progresso foi apagado (vence a mesclagem com aparelhos antigos)
  regras: Record<string, Regra>;
  provas: Record<string, NotaProva>; // nível -> melhor nota de cada parte
  falas: FalaErrada[];
  feito: Record<string, number>; // atividade -> vezes concluída
  ouvido: Record<string, { ok: number; n: number }>; // par de sons -> acertos e tentativas
  papeis: Partial<Record<Papel, { ok: number; n: number }>>; // a cor de cada final some conforme a pessoa acerta
  ajustes: Ajustes;
  pulou: Partial<Record<Lingua, number>>; // paradas que o teste de começo pulou, contadas do início
};
export { VAZIO };
const CHAVE_SESSAO = 'verbo.sessao';
// Cada conta tem seu próprio progresso no aparelho, para você e sua irmã não se misturarem.
const chaveEstado = (usuario?: string) => (usuario ? `verbo.estado.v1.${usuario}` : 'verbo.estado.v1');

export const hojeLocal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const ontem = () => { const d = new Date(); d.setDate(d.getDate() - 1); return hojeLocal(d); };

/** Já contou hoje? Um dia que ainda não chegou veio do relógio adiantado do celular, e vale como hoje. */
const jaContou = (u: string | null) => !!u && u >= hojeLocal();
export function ofensivaAoConcluir({ ofensiva: { ultimo, dias } }: Estado) {
  return jaContou(ultimo) ? dias : ultimo === ontem() ? dias + 1 : 1;
}
export function ofensivaAtual({ ofensiva: { ultimo, dias } }: Estado) {
  return jaContou(ultimo) || ultimo === ontem() ? dias : 0;
}

export type Modo = { tipo: 'conta'; sessao: nuvem.Sessao } | { tipo: 'local' } | null;
export type Sinc = 'ok' | 'salvando' | 'offline' | 'local';

type Api = {
  estado: Estado;
  carregado: boolean;
  modo: Modo;
  sinc: Sinc;
  avisoSessao: string;
  registrar: (resultados: { id: string; nota: number }[]) => void;
  concluirLicao: (id?: string) => void;
  mudar: (f: (e: Estado) => Estado) => void;
  fazer: (atividade: string) => void;
  setLiberarTudo: (v: boolean) => void;
  zerar: () => void;
  comecarConta: (s: nuvem.Sessao, levarDoAparelho?: boolean) => Promise<void>;
  usarSemConta: () => void;
  sairConta: () => Promise<void>;
  /** Progresso feito sem conta neste celular, que a conta em que a pessoa entrou ainda não tem. */
  oferta: Estado | null;
  responderOferta: (juntar: boolean) => void;
};
const Ctx = createContext<Api | null>(null);

async function lerLocal(usuario?: string): Promise<{ estado: Estado; versao: number; sinc?: boolean }> {
  try {
    const s = await AsyncStorage.getItem(chaveEstado(usuario));
    if (!s) return { estado: VAZIO, versao: 0 };
    const j = JSON.parse(s);
    // Formato antigo guardava só o estado.
    if (j && j.estado) return { estado: arruma(j.estado), versao: j.versao ?? 0, sinc: !!j.sinc };
    return { estado: arruma(j), versao: 0 };
  } catch { return { estado: VAZIO, versao: 0 }; }
}
async function lerModo(): Promise<Modo> {
  try {
    const m = JSON.parse((await AsyncStorage.getItem(CHAVE_SESSAO)) ?? 'null'), s = m?.sessao;
    if (m?.tipo === 'conta' && typeof s?.token === 'string' && typeof s.usuario === 'string') return { tipo: 'conta', sessao: { ...s, nome: String(s.nome ?? s.usuario) } };
    return m?.tipo === 'local' ? { tipo: 'local' } : null;
  } catch { return null; }
}

export function ProvedorEstado({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<Estado>(VAZIO);
  const [carregado, setCarregado] = useState(false);
  const [modo, setModo] = useState<Modo>(null);
  const [sinc, setSinc] = useState<Sinc>('local');
  const [avisoSessao, setAvisoSessao] = useState('');
  const [oferta, setOferta] = useState<Estado | null>(null);
  const pronto = useRef(false);
  const versao = useRef(0);
  const sessao = useRef<nuvem.Sessao | null>(null); // conta ativa agora (guarda contra envios de sessão velha)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const salvando = useRef(false);
  const pendente = useRef(false);
  const ultimoEnviado = useRef('');
  const tentativas = useRef(0);
  const estadoRef = useRef(estado);
  estadoRef.current = estado;
  const usuario = modo?.tipo === 'conta' ? modo.sessao.usuario : undefined;

  // liberarTudo é preferência do aparelho: não vai para a nuvem.
  const paraNuvem = (e: Estado) => ({ ...e, liberarTudo: false });

  useEffect(() => {
    (async () => {
      const m = await lerModo();
      const l = await lerLocal(m?.tipo === 'conta' ? m.sessao.usuario : undefined);
      setEstado(l.estado); versao.current = l.versao;
      ultimoEnviado.current = l.sinc ? JSON.stringify(paraNuvem(l.estado)) : '';
      sessao.current = m?.tipo === 'conta' ? m.sessao : null;
      setModo(m); pronto.current = !!m; setCarregado(true);
      if (m?.tipo === 'conta') puxar(m.sessao);
    })();
  }, []);

  // Traz o que outro aparelho salvou: ao abrir, ao voltar para o app e a cada 2 minutos.
  useEffect(() => {
    if (modo?.tipo !== 'conta') return;
    const s = modo.sessao;
    const sub = AppState.addEventListener('change', st => { if (st === 'active') { puxar(s); if (pendente.current) agendar(s, 300); } });
    const iv = setInterval(() => { if (AppState.currentState === 'active') puxar(s); }, 120000);
    return () => { sub.remove(); clearInterval(iv); };
  }, [modo]);

  async function puxar(s: nuvem.Sessao) {
    if (salvando.current) return;
    try {
      const r = await nuvem.carregar(s.token);
      if (sessao.current?.token !== s.token) return;
      if (salvando.current || r.versao < versao.current) return; // resposta velha: ignora
      if (r.versao === versao.current) {
        // Nada novo na nuvem: o que está aqui já é o que foi enviado por último (se não houver mudança pendente).
        if (!pendente.current) { ultimoEnviado.current = JSON.stringify(paraNuvem(estadoRef.current)); setSinc('ok'); }
        return;
      }
      const remoto = r.estado && Object.keys(r.estado).length ? arruma(r.estado) : null;
      versao.current = r.versao;
      ultimoEnviado.current = remoto ? JSON.stringify(paraNuvem(remoto)) : '';
      if (remoto) setEstado(e => mesclar(e, remoto));
      setSinc(pendente.current ? 'salvando' : 'ok');
    } catch (e: any) {
      if (sessao.current?.token !== s.token) return;
      if (e?.codigo === 'sessao_invalida') expirou(); else setSinc('offline');
    }
  }

  function expirou() {
    setAvisoSessao('Sua sessão expirou. Entre de novo.');
    AsyncStorage.removeItem(CHAVE_SESSAO).catch(() => {});
    if (timer.current) clearTimeout(timer.current);
    sessao.current = null; pronto.current = false; pendente.current = false;
    setModo(null);
  }

  function agendar(s: nuvem.Sessao, ms: number) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => enviar(s), ms);
  }

  // Grava no aparelho a cada mudança e manda para a nuvem 1,5 s depois.
  useEffect(() => {
    if (!pronto.current) return;
    AsyncStorage.setItem(chaveEstado(usuario), JSON.stringify({ estado, versao: versao.current, sinc: JSON.stringify(paraNuvem(estado)) === ultimoEnviado.current })).catch(() => {});
    if (modo?.tipo !== 'conta') return;
    if (JSON.stringify(paraNuvem(estado)) === ultimoEnviado.current) return;
    pendente.current = true;
    agendar(modo.sessao, 1500);
  }, [estado]);

  async function enviar(s: nuvem.Sessao): Promise<void> {
    if (sessao.current?.token !== s.token) return;
    if (salvando.current) { agendar(s, 800); return; }
    const corpo = paraNuvem(estadoRef.current);
    const json = JSON.stringify(corpo);
    if (json === ultimoEnviado.current) { pendente.current = false; setSinc('ok'); return; }
    salvando.current = true; setSinc('salvando');
    try {
      const r = await nuvem.salvar(s.token, corpo, versao.current);
      if (sessao.current?.token !== s.token) return;
      versao.current = r.versao;
      if (r.ok) {
        ultimoEnviado.current = json;
        tentativas.current = 0;
        AsyncStorage.setItem(chaveEstado(s.usuario), JSON.stringify({ estado: estadoRef.current, versao: versao.current, sinc: JSON.stringify(paraNuvem(estadoRef.current)) === json })).catch(() => {});
        if (JSON.stringify(paraNuvem(estadoRef.current)) !== json) agendar(s, 300); // mudou enquanto salvava
        else { pendente.current = false; setSinc('ok'); }
      } else {
        // Outro aparelho salvou antes: junta com o estado MAIS NOVO daqui e salva de novo.
        const remoto = arruma(r.estado);
        ultimoEnviado.current = JSON.stringify(paraNuvem(remoto));
        setEstado(e => mesclar(e, remoto));
        agendar(s, 300);
      }
    } catch (e: any) {
      if (sessao.current?.token !== s.token) return;
      if (e?.codigo === 'sessao_invalida') { expirou(); return; }
      setSinc('offline');
      // Tenta de novo sozinho: 5 s, 15 s, 30 s, depois a cada minuto.
      const espera = [5000, 15000, 30000][tentativas.current] ?? 60000;
      tentativas.current += 1;
      agendar(s, espera);
    } finally { salvando.current = false; }
  }

  const comecarConta = useCallback(async (s: nuvem.Sessao, levarDoAparelho = false) => {
    const m: Modo = { tipo: 'conta', sessao: s };
    await AsyncStorage.setItem(CHAVE_SESSAO, JSON.stringify(m)).catch(() => {});
    const l = await lerLocal(s.usuario);
    // Conta nova leva junto o que foi feito sem conta neste aparelho (uma vez só).
    if (levarDoAparelho) {
      const anon = await lerLocal();
      if (Object.keys(anon.estado.feitas).length || Object.keys(anon.estado.cartoes).length) {
        l.estado = mesclar(l.estado, { ...anon.estado, zeradoEm: l.estado.zeradoEm });
        await AsyncStorage.removeItem(chaveEstado()).catch(() => {});
      }
    }
    versao.current = l.versao; ultimoEnviado.current = l.sinc && !levarDoAparelho ? JSON.stringify(paraNuvem(l.estado)) : ''; tentativas.current = 0;
    sessao.current = s;
    setEstado(l.estado); setAvisoSessao('');
    pronto.current = true; setModo(m);
    await puxar(s);
    if (levarDoAparelho) return;
    const anon = (await lerLocal()).estado;
    if (sessao.current?.token === s.token && Object.keys(anon.feitas).some(k => !estadoRef.current.feitas[k])) setOferta(anon);
  }, []);
  const responderOferta = useCallback((juntar: boolean) => {
    if (juntar && oferta) { setEstado(e => mesclar(e, { ...oferta, zeradoEm: e.zeradoEm })); AsyncStorage.removeItem(chaveEstado()).catch(() => {}); }
    setOferta(null);
  }, [oferta]);

  const usarSemConta = useCallback(() => {
    const m: Modo = { tipo: 'local' };
    AsyncStorage.setItem(CHAVE_SESSAO, JSON.stringify(m)).catch(() => {});
    sessao.current = null;
    lerLocal().then(l => { setEstado(l.estado); pronto.current = true; setModo(m); setSinc('local'); });
  }, []);

  const sairConta = useCallback(async () => {
    if (modo?.tipo === 'conta') {
      const s = modo.sessao;
      if (timer.current) clearTimeout(timer.current);
      // a última gravação e a despedida do servidor seguem sozinhas: se não der, o que falta já está guardado neste celular
      const ultima = pendente.current ? enviar(s) : Promise.resolve();
      if (timer.current) clearTimeout(timer.current);
      sessao.current = null;
      ultima.then(() => nuvem.sair(s.token));
    }
    await AsyncStorage.removeItem(CHAVE_SESSAO).catch(() => {});
    pronto.current = false; pendente.current = false;
    setModo(null); setEstado(VAZIO); setSinc('local'); setOferta(null);
  }, [modo]);

  const registrar = useCallback((rs: { id: string; nota: number }[]) => {
    setEstado(e => {
      const c = { ...e.cartoes };
      for (const r of rs) c[r.id] = revisar(c[r.id] ?? novoCartao(r.id), r.nota);
      return { ...e, cartoes: c };
    });
  }, []);

  const concluirLicao = useCallback((id?: string) => {
    setEstado(e => {
      const h = hojeLocal();
      const dias = ofensivaAoConcluir(e), recorde = Math.max(e.ofensiva.recorde, dias);
      const diasFeitos = e.diasFeitos.includes(h) ? e.diasFeitos : [...e.diasFeitos, h].slice(-120);
      const feitas = id ? { ...e.feitas, [id]: (e.feitas[id] ?? 0) + 1 } : e.feitas;
      return { ...e, feitas, ofensiva: { dias, ultimo: h, recorde }, diasFeitos };
    });
  }, []);

  const mudar = useCallback((f: (e: Estado) => Estado) => setEstado(f), []);
  const fazer = useCallback((atividade: string) => {
    setEstado(e => ({ ...e, feito: { ...e.feito, [atividade]: (e.feito[atividade] ?? 0) + 1 } }));
    concluirLicao();
  }, [concluirLicao]);

  const setLiberarTudo = useCallback((v: boolean) => setEstado(e => ({ ...e, liberarTudo: v })), []);
  const zerar = useCallback(() => setEstado(e => ({ ...VAZIO, liberarTudo: e.liberarTudo, ajustes: { falo: e.ajustes.falo, semRusso: e.ajustes.semRusso, lingua: e.ajustes.lingua, fundo: e.ajustes.fundo }, zeradoEm: Date.now() })), []);

  return <Ctx.Provider value={{ estado, carregado, modo, sinc, avisoSessao, registrar, concluirLicao, mudar, fazer, setLiberarTudo, zerar, comecarConta, usarSemConta, sairConta, oferta, responderOferta }}>{children}</Ctx.Provider>;
}

export function useEstado() {
  const v = useContext(Ctx);
  if (!v) throw new Error('ProvedorEstado ausente');
  return v;
}
