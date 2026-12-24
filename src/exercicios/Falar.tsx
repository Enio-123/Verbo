import React, { useEffect, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { Mic } from 'lucide-react-native';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { Ex } from '../motor/gerador';
import { normalizar, palavrasDe } from '../motor/texto';
import { cor, fonte } from '../theme';
import { T } from '../ui/Texto';
import { Botao } from '../ui/Botao';
import { BotaoSom, Enunciado, Linha, PropsEx } from './comum';

function disponivel() {
  try { return ExpoSpeechRecognitionModule.isRecognitionAvailable(); } catch { return false; }
}

// Compara palavra por palavra; 80% das palavras certas já conta como acerto.
function comparar(ouvido: string, alvo: string) {
  const a = palavrasDe(alvo).map(normalizar);
  const o = new Set(palavrasDe(ouvido).map(normalizar));
  const ok = a.filter(w => o.has(w)).length;
  return { taxa: a.length ? ok / a.length : 0, faltando: palavrasDe(alvo).filter(w => !o.has(normalizar(w))) };
}

export function Falar({ ex, travado, onPronto, onPular }: PropsEx<Extract<Ex, { t: 'falar' }>>) {
  const [ouvindo, setOuvindo] = useState(false);
  const [ouvido, setOuvido] = useState('');
  const [erro, setErro] = useState('');
  const pode = disponivel();

  useSpeechRecognitionEvent('result', e => setOuvido(e.results[0]?.transcript ?? ''));
  useSpeechRecognitionEvent('end', () => setOuvindo(false));
  useSpeechRecognitionEvent('error', e => { setOuvindo(false); setErro(e.error === 'not-allowed' ? 'Permita o microfone para usar este exercício.' : 'Não entendi. Tente de novo.'); });

  useEffect(() => {
    onPronto(!ouvido ? null : () => {
      const c = comparar(ouvido, ex.ru);
      const ok = c.taxa >= 0.8;
      return { v: ok ? 'certo' : 'errado', certa: ex.ru, notas: [{ id: ex.id, nota: ok ? 4 : 2 }], aviso: ok ? undefined : c.faltando.length ? `Faltou: ${c.faltando.join(', ')}` : undefined };
    });
  }, [ouvido]);

  async function gravar() {
    setErro(''); setOuvido('');
    const p = await ExpoSpeechRecognitionModule.requestPermissionsAsync().catch(() => ({ granted: false }));
    if (!p.granted) { setErro('Permita o microfone para usar este exercício.'); return; }
    setOuvindo(true);
    ExpoSpeechRecognitionModule.start({ lang: 'ru-RU', interimResults: true, continuous: false });
  }

  return (
    <View>
      <Enunciado>Fale esta frase</Enunciado>
      <Linha style={{ marginBottom: 6, alignItems: 'flex-start' }}>
        <BotaoSom texto={ex.ru} tam={52} />
        <View style={{ flex: 1 }}>
          <T v="ru">{ex.ru}</T>
          <T v="mini">{ex.pt}</T>
        </View>
      </Linha>
      <View style={{ alignItems: 'center', marginTop: 36, gap: 18 }}>
        {pode ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={ouvindo ? 'Parar' : 'Falar'}
            disabled={travado}
            onPress={() => (ouvindo ? ExpoSpeechRecognitionModule.stop() : gravar())}
            style={({ pressed }) => ({ width: 112, height: 112, borderRadius: 56, backgroundColor: ouvindo ? cor.errado : cor.ambar, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}
          >
            <Mic size={46} color={cor.ambarTexto} strokeWidth={2.2} />
          </Pressable>
        ) : (
          <T style={{ color: cor.mudo, textAlign: 'center' }}>
            {Platform.OS === 'web' ? 'O reconhecimento de voz não funciona nesta prévia. No app instalado ele usa o microfone do celular.' : 'Este aparelho não tem reconhecimento de voz em russo ativo.'}
          </T>
        )}
        <T v="mini">{ouvindo ? 'Ouvindo...' : ouvido ? `Ouvi: ${ouvido}` : erro || (pode ? 'Toque e fale' : '')}</T>
        {!travado ? <Botao tipo="fantasma" titulo="Não posso falar agora" onPress={onPular} /> : null}
      </View>
    </View>
  );
}
