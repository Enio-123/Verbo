/** A explicação é um extra: se ela falhar, a lição segue com a resposta certa na tela e o erro vai pro registro do aparelho. */
export function tenta<T>(f: () => T): T | undefined {
  try { return f(); } catch (e) { console.error(e); return undefined; }
}
