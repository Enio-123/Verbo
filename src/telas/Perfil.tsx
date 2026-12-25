import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Switch, View } from 'react-native';
import { apagarAlbum } from '../album';
import { historias } from '../conteudo/historias';
import { leituraDasHistorias } from '../motor/historia';
import { palavrasSabidas, puladas } from '../motor/progresso';
import { ingles, jeito } from '../lingua';
import { totalLemas } from '../motor/lexico';
import { useNav } from '../nav';
import { podeOuvir, vozNoAparelho } from '../ouvinte';
import { BaixarVoz } from '../ui/BaixarVoz';
import { ofensivaAtual, useEstado, hojeLocal } from '../store';
import { afunda, cor, fonte, peca } from '../theme';
import { contaTela } from '../ui/ProvedorTela';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { Botao } from '../ui/Botao';
import { Folha } from '../ui/Folha';
import { Gota } from '../ui/Gota';
import { Glifo, Simbolo, type NomeSimbolo } from '../ui/Simbolo';
import { usePosicao } from '../ui/posicao';
import type { Rolagem } from '../ui/Quadro';
import { ordemLicoes } from './Trilha';
import { tinta } from '../exercicios/comum';

const caixa = () => ({ ...peca(), padding: 16 }) as const;
/** Título de um cartão, com o desenho do lado. */
const Cabeca = ({ nome, children }: { nome: NomeSimbolo; children: string }) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Simbolo nome={nome} tam={32} /><T v="sub" style={{ flex: 1, fontSize: 18, lineHeight: 24 }}>{children}</T></View>;

function Alternar({ rot, sub, valor, mudar }: { rot: string; sub: string; valor: boolean; mudar: (v: boolean) => void }) {
  return (
    <View style={{ ...caixa(), flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ flex: 1 }}><T v="rotulo">{rot}</T><T v="mini">{sub}</T></View>
      <Switch accessibilityLabel={rot} value={valor} onValueChange={mudar} trackColor={{ true: cor.marca, false: cor.desligado }} thumbColor="#fff" />
    </View>
  );
}

export function Perfil() {
  const { estado, setLiberarTudo, zerar, modo, sinc, sairConta, mudar } = useEstado(), { ir } = useNav(), sv = useRef<Rolagem>(null), posicao = usePosicao('perfil', sv);
  const [confirmar, setConfirmar] = useState(false);
  const [baixado, setBaixado] = useState<boolean | null>(null);
  useEffect(() => { vozNoAparelho().then(setBaixado); }, []);
  const of = ofensivaAtual(estado);
  const feitas = ordemLicoes().filter(id => estado.feitas[id]).length, pulou = puladas(estado);
  const dias = Array.from({ length: 28 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (27 - i)); return hojeLocal(d); });
  const { firmes, entrando, antes } = useMemo(() => palavrasSabidas(estado), [estado.cartoes, pulou]);
  const lidas = useMemo(() => leituraDasHistorias(i => firmes.has(i) || entrando.has(i) || antes.has(i)), [firmes, entrando, antes]);
  const daPraLer = lidas.filter(l => l.trilha >= 0.9).length, melhor = lidas.filter(l => l.trilha < 0.9).sort((a, b) => b.trilha - a.trilha)[0];
  const proxima = melhor && historias().find(h => h.id === melhor.id), tot = totalLemas(), tela = useMemo(() => contaTela(estado), [estado.feitas]);

  return (
    <ScrollView ref={sv} {...posicao} contentContainerStyle={{ paddingTop: 8, paddingBottom: 28, paddingHorizontal: 16, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 2 }}>
        <Gota tam={104} />
        <View style={{ flex: 1 }}><T tela={false} v="titulo">{modo?.tipo === 'conta' ? modo.sessao.nome : 'Perfil'}</T><T v="mini">Seu progresso</T></View>
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={[caixa(), { flex: 1 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Simbolo nome="fogo" tam={36} apagado={!of} />
            <T style={{ fontFamily: fonte.b, fontSize: 30, lineHeight: 38 }}>{of}</T>
          </View>
          <T v="rotulo">Ofensiva</T>
          <T v="mini">recorde {estado.ofensiva.recorde}</T>
        </View>
        <View style={[caixa(), { flex: 1 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Simbolo nome="livroaberto" tam={36} />
            <T style={{ fontFamily: fonte.b, fontSize: 30, lineHeight: 38 }}>{feitas}</T>
          </View>
          <T v="rotulo">Lições feitas</T>
          <T v="mini">de {ordemLicoes().length}</T>
        </View>
      </View>
      <View style={{ ...caixa(), gap: 10 }}>
        <Cabeca nome="cerebro">Palavras que você já entende</Cabeca>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <T style={{ fontFamily: fonte.b, fontSize: 38, lineHeight: 46, color: cor.destaque }}>{firmes.size}</T>
          <T style={{ color: cor.mudo }}>firmes{entrando.size ? `, mais ${entrando.size} entrando` : ''}</T>
        </View>
        <View accessible accessibilityLabel={`${firmes.size} firmes e ${entrando.size} entrando, de ${tot}`} style={{ height: 15, borderRadius: 8, backgroundColor: cor.desligado, flexDirection: 'row', overflow: 'hidden' }}>
          <View style={{ width: `${(firmes.size / tot) * 100}%`, backgroundColor: cor.marca }} />
          <View style={{ width: `${(entrando.size / tot) * 100}%`, backgroundColor: cor.marcaBeira, opacity: 0.6 }} />
        </View>
        {antes.size ? <T>{`Fora ${antes.size === 1 ? 'uma' : `umas ${antes.size}`} das paradas que o teste pulou.`}</T> : null}
        <T v="mini">Firme é a palavra que você acertou em dias diferentes. O Verbo tem {tot.toLocaleString('pt-BR')} palavras.</T>
        <T>{daPraLer ? `Com elas você lê ${daPraLer} das ${lidas.length} histórias da Gota. O que cada uma traz de novo já vem traduzido.` : 'Ainda faltam palavras pra ler a primeira história da Gota.'}</T>
        {proxima ? <T tela>{`A próxima, "${proxima.pt}", você já entende em ${Math.round(melhor.sabe * 100)}%.`}</T> : null}
      </View>
      <View style={{ ...caixa() }}>
        <Cabeca nome="calendario">Últimas 4 semanas</Cabeca>
        <View style={{ gap: 6, marginTop: 12 }}>
          {[0, 1, 2, 3].map(s => (
            <View key={s} style={{ flexDirection: 'row', gap: 6 }}>
              {dias.slice(s * 7, s * 7 + 7).map(d => (
                <View key={d} accessibilityLabel={`${d}${estado.diasFeitos.includes(d) ? ', estudou' : ''}`} style={{ flex: 1, aspectRatio: 1, borderRadius: 12, backgroundColor: estado.diasFeitos.includes(d) ? cor.marca : cor.desligado }} />
              ))}
            </View>
          ))}
        </View>
      </View>
      <View style={{ ...caixa(), gap: 12 }}>
        <Cabeca nome="dia">Fundo do app</Cabeca>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8 }}>
          {([[undefined, 'Igual ao celular'], ['claro', 'Claro'], ['escuro', 'Escuro']] as const).map(([k, t]) => {
            const on = estado.ajustes.fundo === k;
            return <Pressable key={t} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => mudar(e => ({ ...e, ajustes: { ...e.ajustes, fundo: k } }))} massa={0.95} style={{ ...tinta(undefined, on, 18), flex: k ? 1 : 1.5, minHeight: 52, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' }}><T style={{ fontFamily: fonte.s, fontSize: 15, lineHeight: 20, textAlign: 'center', color: on ? cor.destaque : cor.texto }}>{t}</T></Pressable>;
          })}
        </View>
      </View>
      {ingles() ? null : <View style={{ ...caixa(), gap: 10 }}>
        <Cabeca nome="fala">Como você fala de você em russo</Cabeca>
        <T v="mini">O final muda: я был (homem), я была́ (mulher).</T>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {([['m', 'я был'], ['f', 'я была́']] as const).map(([k, t]) => {
            const on = estado.ajustes.falo === k;
            return <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => mudar(e => ({ ...e, ajustes: { ...e.ajustes, falo: k } }))} massa={0.95} style={{ ...tinta(undefined, on, 18), flex: 1, height: 56, alignItems: 'center', justifyContent: 'center' }}><T style={{ fontFamily: fonte.s, fontSize: 18, color: on ? cor.destaque : cor.texto }}>{t}</T></Pressable>;
          })}
        </View>
      </View>}
      {podeOuvir() && baixado !== null ? (
        <View style={{ ...caixa(), gap: 8 }}>
          <Cabeca nome="microfone">Microfone sem internet</Cabeca>
          <T v="mini">{baixado ? `O ${jeito().nome} já está no celular. A correção da fala funciona sem internet.` : `Baixe o ${jeito().nome} no reconhecimento de voz do celular e a correção da fala funciona sem internet.`}</T>
          {!baixado ? <View style={{ marginTop: 6 }}><BaixarVoz aoTerminar={() => vozNoAparelho().then(setBaixado)} /></View> : null}
        </View>
      ) : null}
      {ingles() ? (
        <View style={{ ...caixa(), gap: 8 }}>
          <Cabeca nome="alvo">Teste rápido</Cabeca>
          <T v="mini">{pulou ? `Você já pulou ${pulou} paradas. Se ainda está fácil, dá pra testar de novo.` : 'Está fácil demais? Umas 12 perguntas acham a parada certa pra você.'}</T>
          <Botao tipo="secundario" titulo="Fazer o teste" onPress={() => ir({ k: 'comeco' })} style={{ marginTop: 6 }} />
        </View>
      ) : null}
      {ingles() ? null : <Alternar rot="O app vai virando russo" sub={estado.ajustes.semRusso ? 'Desligado: a tela inteira fica em português.' : tela.ja ? `${tela.ja} de ${tela.total} textos da tela já estão em russo. Segure um deles pra ver em português.` : 'Cada texto da tela troca de idioma quando você aprende as palavras dele.'} valor={!estado.ajustes.semRusso} mudar={v => mudar(e => ({ ...e, ajustes: { ...e.ajustes, semRusso: !v } }))} />}
      <Alternar rot="Liberar todas as lições" sub="Pule pra qualquer parada sem seguir a ordem." valor={estado.liberarTudo} mudar={setLiberarTudo} />
      <View style={{ ...caixa(), gap: 8 }}>
        <Cabeca nome="nuvem">Conta</Cabeca>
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
      <Pressable accessibilityRole="button" onPress={() => ir({ k: 'creditos' })} style={({ pressed }) => [{ ...caixa(), flexDirection: 'row', alignItems: 'center' }, afunda(pressed)]}><T v="rotulo" style={{ flex: 1 }}>Créditos</T><Glifo nome="vai" cor={cor.fraco} tam={24} /></Pressable>
      <Botao tipo="secundario" titulo="Apagar todo o progresso" onPress={() => setConfirmar(true)} />
      <Folha aberta={confirmar} fechar={() => setConfirmar(false)}>
        <T v="sub">Apagar todo o progresso?</T>
        <T style={{ color: cor.mudo }}>{`Somem as lições, a revisão, a ofensiva e as fotos da câmera. ${modo?.tipo === 'conta' ? `Vale pra conta inteira de ${modo.sessao.nome}, neste e em qualquer outro celular. ` : ''}Não dá pra desfazer.`}</T>
        <Botao titulo="Cancelar" onPress={() => setConfirmar(false)} />
        <Botao tipo="errado" titulo="Apagar tudo" onPress={() => { zerar(); apagarAlbum(); setConfirmar(false); }} />
      </Folha>
    </ScrollView>
  );
}
