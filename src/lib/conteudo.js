// Conteúdo usado na hora de montar o site (astro build).
import { PADRAO, limpar, partes, wa } from './modelo.js';
export const conteudo = limpar(PADRAO);
export const html = partes(conteudo);
export const zap = mensagem => wa(conteudo, mensagem);
