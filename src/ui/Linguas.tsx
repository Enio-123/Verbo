import React from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { CURSOS } from '../curso';
import { jeito, linguaDoId, type Lingua } from '../lingua';
import { useEstado } from '../store';
import { anel, cor, fonte, mistura, peca, raio, tema } from '../theme';
import { Bandeira } from './Bandeira';
import { T } from './Texto';
import { Pressable } from './Toque';

const LINGUAS: Lingua[] = ['ru', 'en'];
/** Os dois idiomas do app, cada um com o progresso dele. Tocar troca o app inteiro. */
export function Linguas({ aoEscolher }: { aoEscolher?: (l: Lingua) => void }) {
  const { estado, mudar } = useEstado();
  const troca = (l: Lingua) => {
    Haptics.selectionAsync().catch(() => {});
    if (aoEscolher) aoEscolher(l); else if (l !== tema.lingua) mudar(e => ({ ...e, ajustes: { ...e.ajustes, lingua: l } }));
  };
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      {LINGUAS.map(l => {
        const on = !aoEscolher && l === tema.lingua, n = new Set(Object.keys(estado.feitas).filter(k => linguaDoId(k) === l).map(k => k.split('#')[0])).size + (estado.pulou[l] ?? 0);
        const sub = n ? `${n} ${n === 1 ? 'parada' : 'paradas'} de ${CURSOS[l].length}` : `${CURSOS[l].length} paradas`;
        return (
          <Pressable key={l} massa={0.95} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${jeito(l).Nome}, ${sub}`} onPress={() => troca(l)}
            style={[peca({ raio: raio.g, fundo: on ? mistura(cor.marca, cor.cartao, 0.2) : cor.cartao }), on ? anel(cor.marca) : null, { flex: 1, alignItems: 'center', paddingVertical: 18, paddingHorizontal: 10, gap: 10 }]}>
            <Bandeira pais={jeito(l).chapeu} tam={62} />
            <View style={{ alignItems: 'center' }}><T style={{ fontFamily: fonte.b, fontSize: 19, lineHeight: 25 }}>{jeito(l).Nome}</T><T v="mini">{sub}</T></View>
          </Pressable>
        );
      })}
    </View>
  );
}
