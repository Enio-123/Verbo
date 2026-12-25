import React from 'react';
import { View } from 'react-native';
import { cor } from '../theme';
import { Botao } from './Botao';
import { Gota } from './Gota';
import { T } from './Texto';

/** Se uma tela quebrar, a pessoa vê isto em vez de uma tela preta, e volta pra trilha sem perder nada. */
export class Rede extends React.Component<{ children: React.ReactNode }, { quebrou: boolean }> {
  state = { quebrou: false };
  static getDerivedStateFromError() { return { quebrou: true }; }
  render() {
    if (!this.state.quebrou) return this.props.children;
    return (
      <View style={{ flex: 1, backgroundColor: cor.fundo, justifyContent: 'center', padding: 24, gap: 24 }}>
        <View style={{ alignItems: 'center', gap: 14 }}>
          <Gota tam={130} humor="triste" />
          <T v="titulo" style={{ textAlign: 'center' }}>Esta tela travou</T>
          <T style={{ color: cor.mudo, textAlign: 'center' }}>O que você já fez está guardado.</T>
        </View>
        <Botao titulo="Voltar pra trilha" onPress={() => this.setState({ quebrou: false })} />
      </View>
    );
  }
}
