import React from 'react';
import { View } from 'react-native';
import { cor, raio } from '../theme';
import { Gota, type Humor } from './Gota';

/** A Gota falando: ela de um lado e o balão do outro, com o bico virado pra ela. */
export function Balao({ children, humor = 'normal', tam = 88, fundo = cor.cartao }: { children: React.ReactNode; humor?: Humor; tam?: number; fundo?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 16, marginLeft: -4 }}>
      <Gota tam={tam} humor={humor} />
      <View style={{ flex: 1, minHeight: 62, justifyContent: 'center', marginBottom: 16, borderRadius: raio.m, borderWidth: 2, borderColor: cor.borda, backgroundColor: fundo, paddingHorizontal: 14, paddingVertical: 11 }}>
        <View style={{ position: 'absolute', left: -9, bottom: 18, width: 15, height: 15, backgroundColor: fundo, borderLeftWidth: 2, borderBottomWidth: 2, borderColor: cor.borda, borderBottomLeftRadius: 4, transform: [{ rotate: '45deg' }] }} />
        {children}
      </View>
    </View>
  );
}
