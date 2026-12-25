import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { Botao } from '../ui/Botao';
import { useEstado } from '../store';
import * as nuvem from '../nuvem';

function Campo({ rotulo, ...p }: React.ComponentProps<typeof TextInput> & { rotulo: string }) {
  return (
    <View style={{ gap: 6 }}>
      <T v="mini" style={{ color: cor.texto }}>{rotulo}</T>
      <TextInput
        {...p}
        accessibilityLabel={rotulo}
        placeholderTextColor={cor.fraco}
        style={{ minHeight: 54, borderRadius: raio.m, borderWidth: 1, borderColor: cor.linha, backgroundColor: cor.material, color: cor.texto, fontFamily: fonte.m, fontSize: 17, paddingHorizontal: 16 }}
      />
    </View>
  );
}

/** Conta pedida ao servidor sem a resposta ter chegado. Ela pode ter sido criada mesmo assim. */
let incerta = '';
export function Entrar() {
  const ins = useSafeAreaInsets();
  const { comecarConta, usarSemConta, avisoSessao } = useEstado();
  const [criar, setCriar] = useState(false);
  const [nome, setNome] = useState('');
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState(avisoSessao);
  const [ocupado, setOcupado] = useState(false);
  const vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);
  const valido = usuario.trim().length >= 3 && senha.length >= 6 && (!criar || nome.trim().length > 0);

  async function enviar() {
    if (!valido || ocupado) return;
    const u = usuario.trim();
    setErro(''); setOcupado(true);
    try {
      const s = criar ? await criarConta(u) : await nuvem.entrar(u, senha);
      if (criar) incerta = '';
      if (vivo.current) await comecarConta(s, criar); else nuvem.sair(s.token); // já seguiu sem conta
    } catch (e: any) {
      if (vivo.current) setErro(e instanceof nuvem.ErroNuvem ? e.message : 'Não deu certo. Tente de novo.');
    } finally { if (vivo.current) setOcupado(false); }
  }
  async function criarConta(u: string) {
    try { return await nuvem.criarConta(u, senha, nome.trim()); } catch (e: any) {
      // a resposta da primeira tentativa se perdeu, mas a conta já era desta pessoa
      if (e?.codigo === 'usuario_existe' && incerta === u) return nuvem.entrar(u, senha).catch(() => { throw e; });
      incerta = e?.codigo ? '' : u;
      throw e;
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: ins.top + 56, paddingBottom: ins.bottom + 24, paddingHorizontal: 24, justifyContent: 'space-between', gap: 32 }} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 8 }}>
          <T style={{ fontFamily: fonte.b, fontSize: 48, lineHeight: 52, letterSpacing: -1.2 }}>Verbo</T>
          <T style={{ color: cor.mudo, fontSize: 18 }}>Russo do alfabeto à fluência.</T>
        </View>

        <View style={{ gap: 16 }}>
          <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: cor.material, borderRadius: raio.total, padding: 4, borderWidth: 1, borderColor: cor.linha }}>
            {[['Entrar', false], ['Criar conta', true]].map(([r, v]) => (
              <Pressable key={String(r)} accessibilityRole="tab" accessibilityState={{ selected: criar === v }} onPress={() => { setCriar(v as boolean); setErro(''); }} style={{ flex: 1, height: 44, borderRadius: raio.total, alignItems: 'center', justifyContent: 'center', backgroundColor: criar === v ? 'rgba(255,255,255,0.10)' : 'transparent' }}>
                <T style={{ fontFamily: fonte.s, color: criar === v ? cor.ambar : cor.mudo }}>{r as string}</T>
              </Pressable>
            ))}
          </View>
          {criar ? <Campo rotulo="Seu nome" value={nome} onChangeText={setNome} placeholder="Como o app deve chamar você" autoComplete="name" maxLength={40} /> : null}
          <Campo rotulo="Usuário" value={usuario} onChangeText={t => setUsuario(t.toLowerCase().replace(/\s/g, ''))} placeholder="ex.: enio" autoCapitalize="none" autoCorrect={false} autoComplete="username" maxLength={24} />
          <Campo rotulo="Senha" value={senha} onChangeText={setSenha} placeholder="Pelo menos 6 caracteres" secureTextEntry autoComplete={criar ? 'new-password' : 'current-password'} onSubmitEditing={enviar} />
          {erro ? <T style={{ color: cor.errado }} accessibilityLiveRegion="polite">{erro}</T> : null}
          <Botao titulo={ocupado ? 'Aguarde...' : criar ? 'Criar conta' : 'Entrar'} desativado={!valido || ocupado} onPress={enviar} />
          {ocupado ? <ActivityIndicator color={cor.ambar} /> : null}
        </View>

        <View style={{ gap: 6, alignItems: 'center' }}>
          <Botao tipo="fantasma" titulo="Continuar sem conta" onPress={usarSemConta} />
          <T v="mini" style={{ textAlign: 'center' }}>Sem conta o progresso fica só neste aparelho.</T>
        </View>
      </ScrollView>
    </View>
  );
}
