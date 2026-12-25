import React from 'react';
import { View } from 'react-native';
import { sairDaTela } from '../nav';
import { cor } from '../theme';
import { Botao } from './Botao';
import { Folha } from './Folha';
import { Gota } from './Gota';
import { T } from './Texto';

// Erro num toque ou num relógio não passa pelo componente abaixo, e o normal no Android é o app fechar.
// Aqui ele vira um aviso com o motivo, e a pessoa segue de onde estava. O erro continua indo pro registro do aparelho.
const redes: Rede[] = [];
const erros = (globalThis as any).ErrorUtils;
if (!__DEV__ && erros?.setGlobalHandler) {
  const antes = erros.getGlobalHandler();
  erros.setGlobalHandler((e: any, fatal?: boolean) => {
    const rede = redes[redes.length - 1];
    if (!fatal || !rede) { antes(e, fatal); return; }
    console.error(e, e?.stack);
    rede.setState({ erro: String(e?.message ?? e) });
  });
}

type Estado = { quebrou: boolean; erro: string; vez: number };

/** Se uma tela quebrar, a pessoa vê isto em vez de uma tela preta, e volta pra trilha sem perder nada. */
export class Rede extends React.Component<{ children: React.ReactNode }, Estado> {
  state: Estado = { quebrou: false, erro: '', vez: 0 };
  static getDerivedStateFromError(e: any) { return { quebrou: true, erro: String(e?.message ?? e) }; }
  componentDidMount() { redes.push(this); }
  componentWillUnmount() { redes.splice(redes.indexOf(this), 1); }
  recomecar = () => this.setState(s => ({ quebrou: false, erro: '', vez: s.vez + 1 }));
  /** Faz o mesmo que o X da tela, que guarda o que já foi respondido. Sem tela aberta, volta pra trilha. */
  sair = () => this.setState({ erro: '' }, () => { try { if (sairDaTela()) return; } catch (e) { console.error(e); } this.recomecar(); });
  render() {
    const { quebrou, erro, vez } = this.state;
    if (quebrou) {
      return (
        <View style={{ flex: 1, backgroundColor: cor.fundo, justifyContent: 'center', padding: 24, gap: 24 }}>
          <View style={{ alignItems: 'center', gap: 14 }}>
            <Gota tam={130} humor="triste" />
            <T tela={false} v="titulo" style={{ textAlign: 'center' }}>Esta tela travou</T>
            <T tela={false} style={{ color: cor.mudo, textAlign: 'center' }}>O que você já fez está guardado.</T>
            <T tela={false} v="mini" style={{ textAlign: 'center' }}>{erro}</T>
          </View>
          <Botao titulo="Voltar pra trilha" onPress={this.recomecar} />
        </View>
      );
    }
    return (
      <>
        <React.Fragment key={vez}>{this.props.children}</React.Fragment>
        <Folha aberta={!!erro} fechar={() => this.setState({ erro: '' })}>
          <T tela={false} v="sub">Deu um erro aqui</T>
          <T tela={false} style={{ color: cor.mudo }}>O app continua aberto e o que você já fez está guardado. Se a tela não responder, saia dela e entre de novo.</T>
          <T tela={false} v="mini">{erro}</T>
          <Botao titulo="Continuar" onPress={() => this.setState({ erro: '' })} />
          <Botao tipo="secundario" titulo="Sair desta tela" onPress={this.sair} />
        </Folha>
      </>
    );
  }
}
