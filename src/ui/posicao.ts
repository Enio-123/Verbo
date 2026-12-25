// Onde cada lista estava, pra pessoa voltar no mesmo lugar depois de abrir uma coisa.
import { useEffect, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollView } from 'react-native';

const onde = new Map<string, number>();
export function usePosicao(nome: string | undefined, sv: React.RefObject<React.ComponentRef<typeof ScrollView> | null>) {
  const voltou = useRef(false);
  useEffect(() => () => { voltou.current = false; }, []); // depois de sair, um aviso atrasado de rolagem não conta
  if (!nome) return undefined;
  return {
    scrollEventThrottle: 16, // com mais que isso o último aviso da rolagem se perde
    onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => { if (voltou.current) onde.set(nome, e.nativeEvent.contentOffset.y); },
    onContentSizeChange: () => { if (voltou.current) return; voltou.current = true; const y = onde.get(nome); if (y) sv.current?.scrollTo({ y, animated: false }); },
  };
}
