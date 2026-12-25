import React from 'react';
import { View } from 'react-native';
import { cor, peca, raio } from '../theme';
import { Gota, type Humor } from './Gota';
import { T } from './Texto';

/** A frase que abre uma tela de treino, dita pela Gota. */
export const Abertura = ({ children, humor }: { children: React.ReactNode; humor?: Humor }) => <View style={{ marginBottom: 10 }}><Balao tam={88} humor={humor}><T tela style={{ fontSize: 15.5, lineHeight: 21 }}>{children}</T></Balao></View>;

/** A Gota falando: ela de um lado e o balão do outro, com o bico virado pra ela. */
export function Balao({ children, humor = 'normal', tam = 92, fundo = cor.cartao, gota = true }: { children: React.ReactNode; humor?: Humor; tam?: number; fundo?: string; /** falso: só o balão */ gota?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 14, marginLeft: gota ? -4 : 0 }}>
      {gota ? <Gota tam={tam} humor={humor} /> : null}
      <View style={{ ...peca({ fundo, raio: raio.m }), flex: 1, minHeight: 64, justifyContent: 'center', marginBottom: 16, paddingHorizontal: 16, paddingVertical: 13 }}>
        {gota ? <View style={{ position: 'absolute', left: -6, bottom: 20, width: 16, height: 16, backgroundColor: fundo, borderBottomLeftRadius: 5, transform: [{ rotate: '45deg' }] }} /> : null}
        {children}
      </View>
    </View>
  );
}
