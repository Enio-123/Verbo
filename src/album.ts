// As fotos das coisas que a pessoa achou. Ficam só neste celular, na pasta do app, e saem quando ela apagar.
import { Directory, File, Paths } from 'expo-file-system';
import { hash } from './motor/chave';

const pasta = () => { const d = new Directory(Paths.document, 'album'); if (!d.exists) d.create({ intermediates: true, idempotent: true }); return d; };
let lidas: Map<string, File> | null = null;
function fotos() {
  if (!lidas) { lidas = new Map(); try { for (const f of pasta().list()) if (f instanceof File) lidas.set(f.name.split('-')[0], f); } catch {} }
  return lidas;
}
export const fotoDe = (ru: string): string | undefined => fotos().get(hash(ru))?.uri;
export async function guardarFoto(ru: string, uri: string): Promise<string | undefined> {
  try {
    const h = hash(ru), f = new File(pasta(), `${h}-${Date.now()}.jpg`), velha = fotos().get(h);
    await new File(uri).copy(f);
    fotos().set(h, f); if (velha?.exists) velha.delete();
    return f.uri;
  } catch { return undefined; }
}
export function apagarFoto(ru: string) { const h = hash(ru), f = fotos().get(h); fotos().delete(h); try { if (f?.exists) f.delete(); } catch {} }
export function apagarAlbum() { for (const f of fotos().values()) try { if (f.exists) f.delete(); } catch {} fotos().clear(); }
