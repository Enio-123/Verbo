import React, { useState } from 'react';
import { ScrollView, Switch, View } from 'react-native';
import { Flame } from 'lucide-react-native';
import { ofensivaAtual, useEstado, hojeLocal } from '../store';
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { Botao } from '../ui/Botao';
import { ordemLicoes } from './Trilha';

export function Perfil({ topo, baixo }: { topo: number; baixo: number }) {
  const { estado, setLiberarTudo, zerar, modo, sinc, sairConta } = useEstado();
  const [confirmar, setConfirmar] = useState(false);
  const of = ofensivaAtual(estado);
  const feitas = ordemLicoes().filter(id => estado.feitas[id]).length;
  const dias = Array.from({ length: 28 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (27 - i)); return hojeLocal(d); });
  const caixa = { padding: 18, borderRadius: raio.m, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha } as const;

  return (
    <ScrollView contentContainerStyle={{ paddingTop: topo + 16, paddingBottom: baixo + 24, paddingHorizontal: 20, gap: 14 }}>
      <T v="titulo">Seu progresso</T>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={[caixa, { flex: 1 }]}>
          <T v="mini">Ofensiva</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Flame size={24} color={cor.ambar} fill={of ? cor.ambar : 'transparent'} />
            <T style={{ fontFamily: fonte.b, fontSize: 30 }}>{of}</T>
          </View>
          <T v="mini">recorde {estado.ofensiva.recorde}</T>
        </View>
        <View style={[caixa, { flex: 1 }]}>
          <T v="mini">Lições feitas</T>
          <T style={{ fontFamily: fonte.b, fontSize: 30 }}>{feitas}</T>
          <T v="mini">de {ordemLicoes().length}</T>
        </View>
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
      <View style={{ ...caixa, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T v="rotulo">Liberar todas as lições</T>
          <T v="mini">Pule para qualquer unidade sem seguir a ordem.</T>
        </View>
        <Switch value={estado.liberarTudo} onValueChange={setLiberarTudo} trackColor={{ true: cor.ambar, false: 'rgba(255,255,255,0.15)' }} thumbColor="#fff" />
      </View>
      <View style={{ ...caixa, gap: 8 }}>
        <T v="rotulo">Conta</T>
        {modo?.tipo === 'conta' ? (
          <>
            <T>{modo.sessao.nome} · @{modo.sessao.usuario}</T>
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
      <Botao tipo={confirmar ? 'errado' : 'secundario'} titulo={confirmar ? 'Toque de novo para apagar tudo' : 'Apagar progresso deste aparelho'} onPress={() => { if (confirmar) { zerar(); setConfirmar(false); } else setConfirmar(true); }} />
    </ScrollView>
  );
}
