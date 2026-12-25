import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Switch, View } from 'react-native';
import { ChevronRight, Flame } from 'lucide-react-native';
import { apagarAlbum } from '../album';
import { historias } from '../conteudo/historias';
import { leituraDasHistorias } from '../motor/historia';
import { palavrasSabidas } from '../motor/progresso';
import { totalLemas } from '../motor/lexico';
import { useNav } from '../nav';
import { baixarRusso, podeOuvir, russoNoAparelho } from '../ouvinte';
import { ofensivaAtual, useEstado, hojeLocal } from '../store';
import { cor, fonte, raio } from '../theme';
import { contaTela } from '../ui/ProvedorTela';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { Botao } from '../ui/Botao';
import { Folha } from '../ui/Folha';
import { usePosicao } from '../ui/posicao';
import type { Rolagem } from '../ui/Quadro';
import { ordemLicoes } from './Trilha';

const caixa = { padding: 18, borderRadius: raio.g, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha } as const;

function Alternar({ rot, sub, valor, mudar }: { rot: string; sub: string; valor: boolean; mudar: (v: boolean) => void }) {
  return (
    <View style={{ ...caixa, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1 }}><T v="rotulo">{rot}</T><T v="mini">{sub}</T></View>
      <Switch accessibilityLabel={rot} value={valor} onValueChange={mudar} trackColor={{ true: cor.ambar, false: 'rgba(255,255,255,0.15)' }} thumbColor="#fff" />
    </View>
  );
}

export function Perfil({ topo, baixo }: { topo: number; baixo: number }) {
  const { estado, setLiberarTudo, zerar, modo, sinc, sairConta, mudar } = useEstado(), { ir } = useNav(), sv = useRef<Rolagem>(null), posicao = usePosicao('perfil', sv);
  const [confirmar, setConfirmar] = useState(false);
  const [baixado, setBaixado] = useState<boolean | null>(null);
  const [baixando, setBaixando] = useState(false);
  useEffect(() => { russoNoAparelho().then(setBaixado); }, []);
  const of = ofensivaAtual(estado);
  const feitas = ordemLicoes().filter(id => estado.feitas[id]).length;
  const dias = Array.from({ length: 28 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (27 - i)); return hojeLocal(d); });
  const { firmes, entrando } = useMemo(() => palavrasSabidas(estado), [estado.cartoes]);
  const lidas = useMemo(() => leituraDasHistorias(i => firmes.has(i) || entrando.has(i)), [firmes, entrando]);
  const daPraLer = lidas.filter(l => l.trilha >= 0.9).length, melhor = lidas.filter(l => l.trilha < 0.9).sort((a, b) => b.trilha - a.trilha)[0];
  const proxima = melhor && historias().find(h => h.id === melhor.id), tot = totalLemas(), tela = useMemo(() => contaTela(estado), [estado.feitas]);

  return (
    <ScrollView ref={sv} {...posicao} contentContainerStyle={{ paddingTop: topo + 16, paddingBottom: baixo + 24, paddingHorizontal: 20, gap: 14 }}>
      <T v="titulo">Seu progresso</T>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={[caixa, { flex: 1 }]}>
          <T v="mini">Ofensiva</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Flame size={24} color={of ? cor.ambar : cor.fraco} fill={of ? cor.ambar : 'transparent'} />
            <T style={{ fontFamily: fonte.b, fontSize: 30, lineHeight: 38 }}>{of}</T>
          </View>
          <T v="mini">recorde {estado.ofensiva.recorde}</T>
        </View>
        <View style={[caixa, { flex: 1 }]}>
          <T v="mini">Lições feitas</T>
          <T style={{ fontFamily: fonte.b, fontSize: 30, lineHeight: 38 }}>{feitas}</T>
          <T v="mini">de {ordemLicoes().length}</T>
        </View>
      </View>
      <View style={{ ...caixa, gap: 10 }}>
        <T v="rotulo">Palavras que você já entende</T>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <T style={{ fontFamily: fonte.b, fontSize: 38, lineHeight: 46, color: cor.ambar }}>{firmes.size}</T>
          <T style={{ color: cor.mudo }}>firmes{entrando.size ? `, mais ${entrando.size} entrando` : ''}</T>
        </View>
        <View accessible accessibilityLabel={`${firmes.size} firmes e ${entrando.size} entrando, de ${tot}`} style={{ height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.10)', flexDirection: 'row', overflow: 'hidden' }}>
          <View style={{ width: `${(firmes.size / tot) * 100}%`, backgroundColor: cor.ambar }} />
          <View style={{ width: `${(entrando.size / tot) * 100}%`, backgroundColor: 'rgba(255,176,32,0.38)' }} />
        </View>
        <T v="mini">Firme é a palavra que você acertou em dias diferentes. O Verbo tem {tot.toLocaleString('pt-BR')} palavras.</T>
        <T>{daPraLer ? `Com elas você lê ${daPraLer} das ${lidas.length} histórias da Gota. O que cada uma traz de novo já vem traduzido.` : 'Ainda faltam palavras pra ler a primeira história da Gota.'}</T>
        {proxima ? <T tela>{`A próxima, "${proxima.pt}", você já entende em ${Math.round(melhor.sabe * 100)}%.`}</T> : null}
      </View>
      <View style={{ ...caixa }}>
        <T v="rotulo" style={{ marginBottom: 12 }}>Últimas 4 semanas</T>
        <View style={{ gap: 6 }}>
          {[0, 1, 2, 3].map(s => (
            <View key={s} style={{ flexDirection: 'row', gap: 6 }}>
              {dias.slice(s * 7, s * 7 + 7).map(d => (
                <View key={d} accessibilityLabel={`${d}${estado.diasFeitos.includes(d) ? ', estudou' : ''}`} style={{ flex: 1, aspectRatio: 1, borderRadius: 8, backgroundColor: estado.diasFeitos.includes(d) ? cor.ambar : 'rgba(255,255,255,0.07)' }} />
              ))}
            </View>
          ))}
        </View>
      </View>
      <View style={{ ...caixa, gap: 10 }}>
        <T v="rotulo">Como você fala de você em russo</T>
        <T v="mini">O final muda: я был (homem), я была́ (mulher).</T>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {([['m', 'я был'], ['f', 'я была́']] as const).map(([k, t]) => {
            const on = estado.ajustes.falo === k;
            return <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => mudar(e => ({ ...e, ajustes: { ...e.ajustes, falo: k } }))} style={{ flex: 1, height: 48, borderRadius: raio.p, borderWidth: on ? 1.5 : 1, borderColor: on ? cor.ambar : cor.linha, backgroundColor: on ? 'rgba(255,176,32,0.12)' : cor.materialForte, alignItems: 'center', justifyContent: 'center' }}><T style={{ fontFamily: fonte.s, fontSize: 17, color: on ? cor.ambar : cor.texto }}>{t}</T></Pressable>;
          })}
        </View>
      </View>
      {podeOuvir() && baixado !== null ? (
        <View style={{ ...caixa, gap: 8 }}>
          <T v="rotulo">Microfone sem internet</T>
          <T v="mini">{baixado ? 'O russo já está no celular. A correção da fala funciona sem internet.' : 'Baixe o russo no reconhecimento de voz do celular e a correção da fala funciona sem internet.'}</T>
          {!baixado ? <Botao tipo="secundario" titulo={baixando ? 'Pedido feito ao celular' : 'Baixar o russo'} desativado={baixando} onPress={async () => { setBaixando(true); const ok = await baixarRusso(); if (!ok) setBaixando(false); russoNoAparelho().then(setBaixado); }} style={{ marginTop: 6 }} /> : null}
        </View>
      ) : null}
      <Alternar rot="O app vai virando russo" sub={estado.ajustes.semRusso ? 'Desligado: a tela inteira fica em português.' : tela.ja ? `${tela.ja} de ${tela.total} textos da tela já estão em russo. Segure um deles pra ver em português.` : 'Cada texto da tela troca de idioma quando você aprende as palavras dele.'} valor={!estado.ajustes.semRusso} mudar={v => mudar(e => ({ ...e, ajustes: { ...e.ajustes, semRusso: !v } }))} />
      <Alternar rot="Liberar todas as lições" sub="Pule para qualquer unidade sem seguir a ordem." valor={estado.liberarTudo} mudar={setLiberarTudo} />
      <View style={{ ...caixa, gap: 8 }}>
        <T v="rotulo">Conta</T>
        {modo?.tipo === 'conta' ? (
          <>
            <T>{modo.sessao.nome} (@{modo.sessao.usuario})</T>
            <T v="mini">{sinc === 'salvando' ? 'Sincronizando...' : sinc === 'offline' ? 'Sem internet agora. Salvo no aparelho, envia quando voltar.' : 'Progresso salvo na nuvem.'}</T>
            <Botao tipo="secundario" titulo="Sair da conta" onPress={sairConta} style={{ marginTop: 6 }} />
          </>
        ) : (
          <>
            <T v="mini">Você está sem conta. O progresso fica só neste aparelho.</T>
            <Botao tipo="secundario" titulo="Entrar ou criar conta" onPress={sairConta} style={{ marginTop: 6 }} />
          </>
        )}
      </View>
      <Pressable accessibilityRole="button" onPress={() => ir({ k: 'creditos' })} style={{ ...caixa, flexDirection: 'row', alignItems: 'center' }}><T v="rotulo" style={{ flex: 1 }}>Créditos</T><ChevronRight size={20} color={cor.fraco} /></Pressable>
      <Botao tipo="secundario" titulo="Apagar todo o progresso" onPress={() => setConfirmar(true)} />
      <Folha aberta={confirmar} fechar={() => setConfirmar(false)}>
        <T v="sub" style={{ fontFamily: fonte.b, fontSize: 22 }}>Apagar todo o progresso?</T>
        <T style={{ color: cor.mudo }}>{`Somem as lições, a revisão, a ofensiva e as fotos da câmera. ${modo?.tipo === 'conta' ? `Vale pra conta inteira de ${modo.sessao.nome}, neste e em qualquer outro celular. ` : ''}Não dá pra desfazer.`}</T>
        <Botao titulo="Cancelar" onPress={() => setConfirmar(false)} />
        <Botao tipo="errado" titulo="Apagar tudo" onPress={() => { zerar(); apagarAlbum(); setConfirmar(false); }} />
      </Folha>
    </ScrollView>
  );
}
