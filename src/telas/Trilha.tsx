import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { Check, Lock, Star, Lightbulb } from 'lucide-react-native';
import { curso } from '../curso';
import { Unidade } from '../curso/tipos';
import { licoesDaUnidade } from '../motor/gerador';
import { comAcento } from '../motor/texto';
import { useEstado } from '../store';
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { Botao } from '../ui/Botao';
import { Vidro } from '../ui/Vidro';

export type Abrir = (u: Unidade, n: number) => void;

const NIVEL_TXT: Record<string, string> = { Alfabeto: 'Alfabeto cirílico', A1: 'Nível A1 · iniciante', A2: 'Nível A2 · básico', B1: 'Nível B1 · intermediário', B2: 'Nível B2 · avançado', C1: 'Nível C1 · fluente' };

// Lista linear de todas as lições na ordem do curso.
export function ordemLicoes() {
  return curso.flatMap(u => Array.from({ length: licoesDaUnidade(u) }, (_, n) => `${u.id}#${n}`));
}

export function Trilha({ abrir, topo, baixo }: { abrir: Abrir; topo: number; baixo: number }) {
  const { estado } = useEstado();
  const [dica, setDica] = useState<Unidade | null>(null);
  const ordem = ordemLicoes();
  const proxima = ordem.find(id => !estado.feitas[id]);
  let nivelAnterior = '';

  return (
    <>
      <ScrollView contentContainerStyle={{ paddingTop: topo + 16, paddingBottom: baixo + 24, paddingHorizontal: 20 }}>
        {curso.map((u, ui) => {
          const cab = u.nivel !== nivelAnterior ? (nivelAnterior = u.nivel, true) : false;
          const total = licoesDaUnidade(u);
          const feitas = Array.from({ length: total }, (_, n) => !!estado.feitas[`${u.id}#${n}`]).filter(Boolean).length;
          return (
            <View key={u.id}>
              {cab ? <T v="mini" style={{ color: cor.ambar, fontFamily: fonte.s, marginTop: ui === 0 ? 0 : 18, marginBottom: 10 }}>{NIVEL_TXT[u.nivel]}</T> : null}
              <View style={{ borderRadius: raio.g, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, padding: 18, marginBottom: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <T v="sub">{u.titulo}</T>
                    <T v="mini">{feitas} de {total} lições{u.letras ? ` · ${u.letras.map(l => l.l).join(' ')}` : ''}</T>
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Dica da unidade ${u.titulo}`} onPress={() => setDica(u)} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: cor.materialForte }}>
                    <Lightbulb size={20} color={cor.ambar} />
                  </Pressable>
                </View>
                <View style={{ marginTop: 18, gap: 14 }}>
                  {Array.from({ length: total }, (_, n) => {
                    const id = `${u.id}#${n}`;
                    const feita = !!estado.feitas[id];
                    const atual = id === proxima;
                    const livre = feita || atual || estado.liberarTudo;
                    const final = n === total - 1;
                    const desloc = [0, 48, 72, 48, 0, -48, -72, -48][n % 8];
                    return (
                      <View key={id} style={{ alignItems: 'center', transform: [{ translateX: desloc }] }}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`${final ? 'Revisão da unidade' : `Lição ${n + 1}`}${feita ? ', concluída' : livre ? '' : ', bloqueada'}`}
                          disabled={!livre}
                          onPress={() => abrir(u, n)}
                          style={({ pressed }) => ({ width: atual ? 76 : 64, height: atual ? 76 : 64, borderRadius: atual ? 38 : 32, alignItems: 'center', justifyContent: 'center', backgroundColor: feita ? cor.ambar : atual ? cor.ambarEscuro : 'rgba(255,255,255,0.06)', borderWidth: atual ? 3 : 1, borderColor: atual ? cor.ambar : cor.linha, opacity: pressed ? 0.8 : 1 })}
                        >
                          {feita ? <Check size={28} color={cor.ambarTexto} strokeWidth={2.6} /> : !livre ? <Lock size={22} color={cor.mudo} /> : final ? <Star size={28} color={cor.ambar} /> : <T style={{ fontFamily: fonte.b, fontSize: 22, color: cor.ambar }}>{n + 1}</T>}
                        </Pressable>
                        {atual ? <T v="mini" style={{ color: cor.ambar, marginTop: 6, fontFamily: fonte.s }}>Começar</T> : null}
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          );
        })}
        <T v="mini" style={{ textAlign: 'center', marginTop: 10 }}>Mais unidades chegam nas próximas versões.</T>
      </ScrollView>

      <Modal visible={!!dica} transparent animationType="fade" onRequestClose={() => setDica(null)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end', padding: 16 }} onPress={() => setDica(null)}>
          <Pressable onPress={() => {}}>
            <Vidro raio={raio.g} style={{ padding: 22, gap: 12 }}>
              <T v="sub">{dica?.titulo}</T>
              <T style={{ color: cor.texto }}>{dica ? comAcento(dica.dica) : ''}</T>
              {dica?.letras ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {dica.letras.map(l => (
                    <View key={l.l} style={{ paddingHorizontal: 10, height: 32, borderRadius: raio.p, backgroundColor: cor.materialForte, justifyContent: 'center' }}>
                      <T style={{ fontFamily: fonte.s, fontSize: 15 }}>{l.l} = {l.som}</T>
                    </View>
                  ))}
                </View>
              ) : null}
              <Botao titulo="Entendi" onPress={() => setDica(null)} style={{ marginTop: 8 }} />
            </Vidro>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
