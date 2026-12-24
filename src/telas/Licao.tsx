import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, Check, Flame } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { Ex } from '../motor/gerador';
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { Botao } from '../ui/Botao';
import { Vidro } from '../ui/Vidro';
import { Resultado } from '../exercicios/comum';
import { Escolha } from '../exercicios/Escolha';
import { Nova } from '../exercicios/Nova';
import { Montar } from '../exercicios/Montar';
import { Pares } from '../exercicios/Pares';
import { Ouvir } from '../exercicios/Ouvir';
import { Falar } from '../exercicios/Falar';
import { Lacuna } from '../exercicios/Lacuna';
import { pararFala } from '../voz';

const ELOGIOS = ['Muito bem!', 'Isso!', 'Perfeito!', 'Mandou bem!', 'Certo!'];

type Props = { titulo: string; exercicios: Ex[]; ofensiva: number; onFim: (notas: { id: string; nota: number }[]) => void; onSair: () => void; topo?: React.ReactNode };

export function Licao({ titulo, exercicios, ofensiva, onFim, onSair }: Props) {
  const ins = useSafeAreaInsets();
  const [fila, setFila] = useState<Ex[]>(exercicios);
  const [pos, setPos] = useState(0);
  const [pronto, setPronto] = useState(false);
  const [res, setRes] = useState<Resultado | null>(null);
  const [fim, setFim] = useState(false);
  const verificar = useRef<(() => Resultado) | null>(null);
  const notas = useRef(new Map<string, number>());
  const repetidos = useRef(new Set<number>());
  const acertos = useRef(0);
  const pulados = useRef(0);
  const total = exercicios.length;
  const ex = fila[pos];
  const chave = `${pos}-${ex?.id}`;

  function aplicar(r: Resultado) {
    setRes(r);
    for (const n of r.notas) if (!notas.current.has(n.id)) notas.current.set(n.id, n.nota);
    if (r.v === 'errado') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      if (!repetidos.current.has(pos) && ex.t !== 'nova') { repetidos.current.add(fila.length); setFila(f => [...f, ex]); }
    } else {
      if (ex.t !== 'nova') acertos.current += 1;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }

  function avancar() {
    pararFala();
    setRes(null); setPronto(false); verificar.current = null;
    if (pos + 1 >= fila.length) setFim(true); else setPos(p => p + 1);
  }

  const props = {
    ex: ex as any,
    travado: !!res,
    onPronto: (f: (() => Resultado) | null) => { verificar.current = f; setPronto(!!f); },
    onAuto: (r: Resultado) => aplicar(r),
    onPular: () => { pulados.current += 1 + fila.filter((x, i) => i > pos && x.t === 'falar').length; setFila(f => f.filter((x, i) => i <= pos || x.t !== 'falar')); avancar(); },
  };

  const progresso = fim ? 1 : Math.min(1, pos / Math.max(1, fila.length));
  const avaliados = useMemo(() => exercicios.filter(e => e.t !== 'nova').length, [exercicios]);

  if (fim) {
    const pct = Math.round((acertos.current / Math.max(1, avaliados + repetidos.current.size - pulados.current)) * 100);
    return (
      <View style={{ flex: 1, paddingTop: ins.top + 40, paddingHorizontal: 24, paddingBottom: ins.bottom + 24 }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
          <View style={{ width: 96, height: 96, borderRadius: 34, backgroundColor: cor.ambar, alignItems: 'center', justifyContent: 'center' }}>
            <Check size={52} color={cor.ambarTexto} strokeWidth={2.6} />
          </View>
          <T v="titulo" style={{ textAlign: 'center' }}>Lição concluída</T>
          <T style={{ color: cor.mudo, textAlign: 'center' }}>{titulo}</T>
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
            <View style={{ flex: 1, padding: 18, borderRadius: raio.m, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, alignItems: 'center' }}>
              <T v="mini">Acertos</T>
              <T style={{ fontFamily: fonte.b, fontSize: 30, color: cor.texto }}>{pct}%</T>
            </View>
            <View style={{ flex: 1, padding: 18, borderRadius: raio.m, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, alignItems: 'center' }}>
              <T v="mini">Ofensiva</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Flame size={24} color={cor.ambar} fill={cor.ambar} />
                <T style={{ fontFamily: fonte.b, fontSize: 30 }}>{ofensiva}</T>
              </View>
            </View>
          </View>
        </View>
        <Botao titulo="Continuar" onPress={() => onFim([...notas.current].map(([id, nota]) => ({ id, nota })))} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: ins.top + 84, paddingHorizontal: 20, paddingBottom: 220 }} keyboardShouldPersistTaps="handled">
        {ex.t === 'nova' ? <Nova key={chave} {...props} /> : null}
        {ex.t === 'escolha' || ex.t === 'imagem' ? <Escolha key={chave} {...props} /> : null}
        {ex.t === 'montar' ? <Montar key={chave} {...props} /> : null}
        {ex.t === 'pares' ? <Pares key={chave} {...props} /> : null}
        {ex.t === 'ouvir' ? <Ouvir key={chave} {...props} /> : null}
        {ex.t === 'falar' ? <Falar key={chave} {...props} /> : null}
        {ex.t === 'lacuna' ? <Lacuna key={chave} {...props} /> : null}
      </ScrollView>

      <Vidro raio={raio.total} style={{ position: 'absolute', top: ins.top + 10, left: 16, right: 16, height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 12 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Sair da lição" onPress={() => { pararFala(); onSair(); }} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <X size={24} color={cor.mudo} />
        </Pressable>
        <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.12)', overflow: 'hidden', marginRight: 14 }}>
          <View style={{ width: `${progresso * 100}%`, height: '100%', backgroundColor: cor.ambar, borderRadius: 5 }} />
        </View>
      </Vidro>

      <View style={{ position: 'absolute', left: 16, right: 16, bottom: ins.bottom + 12 }}>
        {res ? (
          <Vidro raio={raio.g} tom={res.v === 'errado' ? 'rgba(255,107,94,0.20)' : 'rgba(61,214,140,0.18)'} style={{ paddingHorizontal: 12, paddingTop: 20, paddingBottom: 12, gap: 6 }}>
            <T v="sub" style={{ color: res.v === 'errado' ? cor.errado : cor.certo, fontFamily: fonte.b, paddingHorizontal: 8 }}>
              {res.v === 'errado' ? 'Resposta correta:' : res.v === 'quase' ? 'Quase!' : ELOGIOS[pos % ELOGIOS.length]}
            </T>
            {res.certa && (res.v !== 'certo' || ex.t === 'montar' || ex.t === 'ouvir') ? <T v="ru" style={{ fontSize: 20, lineHeight: 28, paddingHorizontal: 8 }}>{res.certa}</T> : null}
            {res.aviso ? <T v="mini" style={{ color: cor.texto, paddingHorizontal: 8 }}>{res.aviso}</T> : null}
            <Botao titulo="Continuar" tipo={res.v === 'errado' ? 'errado' : 'certo'} onPress={avancar} style={{ marginTop: 12 }} />
          </Vidro>
        ) : ex.t === 'pares' ? null : (
          <Vidro raio={raio.g} style={{ padding: 12 }}>
            <Botao titulo={ex.t === 'nova' ? 'Continuar' : 'Verificar'} desativado={!pronto} onPress={() => { if (ex.t === 'nova') { avancar(); return; } const f = verificar.current; if (f) aplicar(f()); }} />
          </Vidro>
        )}
      </View>
    </View>
  );
}
