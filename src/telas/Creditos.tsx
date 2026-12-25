// De quem é o que o app usa, com a licença de cada coisa.
import React from 'react';
import { Linking, View } from 'react-native';
import { ExternalLink } from 'lucide-react-native';
import { cancoes } from '../conteudo/radio';
import { PESSOAS, VIDEOS } from '../conteudo/reais';
import { CREDITO_GENTE } from '../dados/vozesGente';
import { ingles } from '../lingua';
import { comAcento } from '../motor/texto';
import { useNav } from '../nav';
import { cor, fonte, peca } from '../theme';
import { Abertura } from '../ui/Balao';
import { Quadro } from '../ui/Quadro';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';

type Item = { nome: string; sobre: string; link?: string };
const GRUPOS: { titulo: string; itens: () => Item[] }[] = [
  { titulo: 'Vozes', itens: () => [
    { nome: 'Vozes em russo: Silero', sobre: 'Silero Team. CC BY-NC-SA 4.0, só pra uso sem fim comercial.', link: 'https://github.com/snakers4/silero-models' },
    { nome: 'Vozes em inglês: Kokoro', sobre: 'hexgrad. Apache 2.0. Quem transforma o texto em sons é o misaki, também dele e também Apache 2.0.', link: 'https://huggingface.co/hexgrad/Kokoro-82M' },
    { nome: 'Voz em português: Piper, Faber', sobre: 'Open Home Foundation. Gravações em CC0.', link: 'https://huggingface.co/rhasspy/piper-voices' },
    { nome: `Gente de verdade: ${PESSOAS.ana} e ${PESSOAS.dmi}`, sobre: `Dos vídeos ${Object.values(VIDEOS).map(v => `"${v}"`).join(', ')}. As gravações são dos canais e estão aqui só pra uso pessoal.` },
  ] },
  // a licença de cada gravação pede o nome de quem gravou, o endereço da licença e o que foi mudado
  { titulo: 'Vozes do treino de ouvido russo', itens: () => CREDITO_GENTE.map(([quem, licenca, link, palavras]) => ({ nome: quem, sobre: `${palavras.split(', ').map(comAcento).join(', ')}. Do Wikimedia Commons, com as pontas aparadas e o volume igualado. ${licenca}${/BY-SA/.test(licenca) ? ', e a versão aparada segue a mesma licença' : ''}.`, link: link || undefined })) },
  { titulo: 'Palavras', itens: () => [
    { nome: 'OpenRussian', sobre: 'Formas e acentos das palavras, adaptados pro app. CC BY-SA 4.0, e a adaptação segue a mesma licença.', link: 'https://github.com/Badestrand/russian-dictionary' },
    { nome: 'CMUdict', sobre: 'Universidade Carnegie Mellon. Como cada palavra soa no inglês americano. BSD.', link: 'https://github.com/cmusphinx/cmudict' },
    { nome: 'SCOWL', sobre: 'Kevin Atkinson. A lista de palavras que existem em inglês, usada pelo corretor. Uso livre.', link: 'http://wordlist.aspell.net' },
  ] },
  { titulo: 'Músicas', itens: () => [
    ...cancoes().map(c => ({ nome: comAcento(c.titulo), sobre: `${/^(наро|tradicional)/.test(c.origem) ? `Canção popular ${ingles() ? 'americana' : 'russa'}` : `Letra: ${comAcento(c.origem)}`}. Domínio público.` })),
    { nome: 'Quem canta', sobre: `Uma voz de computador ${ingles() ? 'do Kokoro' : 'da Silero'}, na melodia das partituras antigas.` },
  ] },
  { titulo: 'Câmera', itens: () => [
    { nome: 'SigLIP', sobre: 'Google. Reconhece as coisas dentro do celular. Apache 2.0.', link: 'https://huggingface.co/google/siglip-base-patch16-224' },
    { nome: 'ONNX Runtime', sobre: 'Microsoft. MIT.', link: 'https://onnxruntime.ai' },
  ] },
  { titulo: 'Xadrez', itens: () => [
    { nome: 'Desenho das peças', sobre: 'Colin M. L. Burnett. CC BY-SA 3.0, com as cores trocadas.', link: 'https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces' },
    { nome: 'chess.js', sobre: 'Jeff Hlywa. As regras do jogo. BSD.', link: 'https://github.com/jhlywa/chess.js' },
  ] },
  { titulo: 'Letras e ícones', itens: () => [
    { nome: 'Nunito', sobre: 'The Nunito Project Authors. SIL Open Font License, com encaixe pro acento russo acrescentado aqui.', link: 'https://github.com/googlefonts/nunito' },
    { nome: 'Marck Script', sobre: 'Denis Masharov e Marck Fogel. SIL Open Font License.', link: 'https://fonts.google.com/specimen/Marck+Script' },
    { nome: 'Fluent Emoji', sobre: 'Microsoft. Os desenhos coloridos, alguns com a cor trocada. MIT.', link: 'https://github.com/microsoft/fluentui-emoji' },
    { nome: 'Lucide', sobre: 'Lucide Icons. ISC.', link: 'https://lucide.dev' },
  ] },
];

export function TelaCreditos() {
  const { voltar } = useNav();
  return (
    <Quadro titulo="Créditos" sair={voltar}>
      <Abertura>O curso, as histórias, as conversas e a Gota foram feitos pro Verbo. Isto aqui veio de outras pessoas.</Abertura>
      {GRUPOS.map(g => ({ ...g, itens: g.itens() })).filter(g => g.itens.length).map(g => (
        <View key={g.titulo} style={{ marginBottom: 20 }}>
          <T v="sub" style={{ marginBottom: 10 }}>{g.titulo}</T>
          <View style={{ ...peca(), overflow: 'hidden' }}>
            {g.itens.map((i, k) => (
              <Pressable
                key={`${i.nome}${k}`} disabled={!i.link} accessibilityRole={i.link ? 'link' : undefined} accessibilityLabel={`${i.nome}. ${i.sobre}`}
                onPress={() => { Linking.openURL(i.link!).catch(() => {}); }}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: k ? 2 : 0, borderColor: cor.linha, backgroundColor: pressed ? cor.cartao2 : 'transparent' })}
              >
                <View style={{ flex: 1, gap: 2 }}><T tela={false} style={{ fontFamily: fonte.s, fontSize: 17, lineHeight: 23 }}>{i.nome}</T><T tela={false} v="mini">{i.sobre}</T></View>
                {i.link ? <ExternalLink size={20} color={cor.fraco} strokeWidth={2.4} /> : null}
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </Quadro>
  );
}
