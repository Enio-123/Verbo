// Aula no fone: pergunta em português, tempo pra responder em voz alta e a resposta na língua estudada. Toca com a tela apagada.
import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Check, X } from 'lucide-react-native';
import { montarFaixa, type Faixa } from '../audio/faixa';
import { useSom } from '../audio/som';
import { jeito } from '../lingua';
import { itensDoFone, montarAula, type Aula, type Passo } from '../motor/fone';
import { nucleo } from '../motor/lexico';
import { useNav } from '../nav';
import { useEstado } from '../store';
import { cor, fonte, raio } from '../theme';
import { Botao } from '../ui/Botao';
import { Gota } from '../ui/Gota';
import { Quadro } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { Tocador } from '../ui/Tocador';
import { frases } from '../motor/texto';
import { falar } from '../voz';

export function TelaFone() {
  const { estado, registrar, fazer } = useEstado(), { voltar } = useNav();
  const [aula, setAula] = useState<Aula | null>(null), [faixa, setFaixa] = useState<Faixa | null>(null), [erro, setErro] = useState(''), [montando, setMontando] = useState(false);
  const [passo, setPasso] = useState<{ p: Passo; f: number; w: number } | null>(null), [fim, setFim] = useState(false), [esqueci, setEsqueci] = useState<Set<number>>(new Set());
  const ref = useRef('');
  const itens = useMemo(() => itensDoFone(estado), []);
  const som = useSom(faixa?.uri ?? null, faixa?.ms ?? 0, {
    titulo: 'Aula no fone', sub: `Dez minutos de ${jeito().nome}`,
    aoTempo: ms => {
      if (!aula || !faixa) return;
      let k = -1; for (let i = 0; i < aula.passos.length && faixa.ini[aula.passos[i].i] <= ms + 20; i++) k = i;
      if (k < 0) return;
      const p = aula.passos[k], de = faixa.ini[p.i], ate = faixa.ini[p.i + 1] ?? faixa.ms, f = Math.min(1, (ms - de) / Math.max(1, ate - de));
      let w = -1; if (p.t === 'ru') { const ps = aula.itens[p.item].cr.palavras; for (let i = 0; i < ps.length && ps[i][0] <= ms - de + 30; i++) w = i; }
      const ch = `${k} ${w} ${p.t === 'espera' ? Math.round(f * 24) : ''}`;
      if (ch !== ref.current) { ref.current = ch; setPasso({ p, f, w }); }
    },
    aoFim: () => { fazer('fone'); setFim(true); },
  });
  const comecar = async () => {
    setMontando(true); setErro('');
    try { const a = montarAula(itens); const f = await montarFaixa('fone', a.partes); setAula(a); setFaixa(f); } catch { setErro('Não consegui montar a aula. Tente de novo.'); }
    setMontando(false);
  };
  if (!aula) {
    return (
      <Quadro titulo="Aula no fone" sair={voltar} rodape={<Botao titulo={montando ? 'Montando a aula' : 'Montar a aula de hoje'} desativado={montando || itens.length < 4} onPress={comecar} />}>
        <View style={{ alignItems: 'center', marginVertical: 22 }}><Gota tam={150} fone /></View>
        <T v="titulo" style={{ marginBottom: 8 }}>Dez minutos, sem olhar pra tela</T>
        <T style={{ fontSize: 17, lineHeight: 25, color: cor.mudo, marginBottom: 20 }}>Eu pergunto em português. Você responde em {jeito().nome}, em voz alta, antes de ouvir a resposta. Dá pra fazer andando ou lavando louça, até com a tela apagada.</T>
        {itens.length < 4 ? <T style={{ color: cor.quase }}>Faça a primeira lição da trilha. A aula usa as frases que você já viu.</T> : <T v="mini">{itens.length} frases da sua trilha, {itens.filter(x => !x.nova).length ? `${itens.filter(x => !x.nova).length} de revisão` : 'todas que você ainda não ouviu no fone'}</T>}
        {erro ? <T style={{ color: cor.errado, marginTop: 10 }}>{erro}</T> : null}
      </Quadro>
    );
  }
  if (fim) {
    const guardar = () => { registrar(aula.itens.map((x, i) => ({ id: x.id, nota: esqueci.has(i) ? 2 : 4 }))); voltar(); };
    return (
      <Quadro titulo="Como foi?" sair={esqueci.size ? guardar : voltar} fechar rodape={<Botao titulo="Guardar" onPress={guardar} />}>
        <T style={{ color: cor.mudo, marginBottom: 14 }}>Toque nas que você não lembrou a tempo. Elas voltam antes na revisão.</T>
        <View style={{ gap: 8 }}>
          {aula.itens.map((x, i) => { const e = esqueci.has(i), trocar = () => { Haptics.selectionAsync().catch(() => {}); setEsqueci(s => { const n = new Set(s); if (e) n.delete(i); else n.add(i); return n; }); }; return (
            <Pressable key={x.id} accessibilityRole="checkbox" accessibilityState={{ checked: !e }} accessibilityLabel={frases(x.pt, e ? 'Não lembrei' : 'Lembrei')} onPress={trocar} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: raio.m, borderWidth: 1, borderColor: e ? cor.errado : cor.linha, backgroundColor: e ? cor.erradoFundo : cor.cartao }}>
              <View style={{ flex: 1 }}><Ru texto={x.ru} tam={18} aoTocar={trocar} cores="nao" /><T tela={false} v="mini">{x.pt}</T></View>
              {e ? <X size={20} color={cor.errado} /> : <Check size={20} color={cor.certo} />}
            </Pressable>
          ); })}
        </View>
      </Quadro>
    );
  }
  const p = passo?.p, x = p && p.item >= 0 ? aula.itens[p.item] : undefined;
  return (
    <Quadro titulo="Aula no fone" sair={voltar} fechar rola={false} rodape={<Tocador som={som} compacto />}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 22, paddingHorizontal: 6 }}>
        {!p ? <><Gota tam={130} fone /><T v="sub" style={{ textAlign: 'center' }}>Ponha o fone e toque no botão de tocar</T></>
          : p.t === 'aviso' ? <><Gota tam={130} humor="fala" fone /><T v="sub" style={{ textAlign: 'center', fontSize: 22, lineHeight: 30 }}>{p.texto}</T></>
          : p.t === 'espera' ? <><View style={{ width: 150, height: 150, borderRadius: 75, borderWidth: 3, borderColor: cor.marca, alignItems: 'center', justifyContent: 'center' }}><View style={{ position: 'absolute', width: 140 * (1 - passo!.f), height: 140 * (1 - passo!.f), borderRadius: 80, backgroundColor: cor.marcaFundo }} /><T v="sub" style={{ textAlign: 'center', color: cor.destaque, width: 120 }}>{p.texto}</T></View><T style={{ color: cor.mudo, textAlign: 'center', fontSize: 18 }}>{p.texto === 'Sua vez' ? x?.pt : ''}</T></>
          : p.t === 'ru' || p.t === 'entende' ? <><Ru texto={x!.ru} tam={34} peso="b" centro ativa={p.t === 'ru' ? passo!.w : undefined} aoTocar={(_, t) => { som.pausar(); falar(nucleo(t.w).toLowerCase()); }} antesDoRaioX={som.pausar} cores="nao" /><T tela={false} style={{ color: cor.mudo, textAlign: 'center', fontSize: 18 }}>{p.t === 'ru' ? x!.pt : ''}</T></>
          : <T tela={false} style={{ fontFamily: fonte.b, fontSize: 30, lineHeight: 38, textAlign: 'center' }}>{x!.pt}</T>}
      </View>
    </Quadro>
  );
}
