// Na prévia do navegador o álbum vive só enquanto a página está aberta.
const fotos = new Map<string, string>();
export const fotoDe = (ru: string): string | undefined => fotos.get(ru);
export async function guardarFoto(ru: string, uri: string): Promise<string | undefined> { fotos.set(ru, uri); return uri; }
export function apagarFoto(ru: string) { fotos.delete(ru); }
export function apagarAlbum() { fotos.clear(); }
