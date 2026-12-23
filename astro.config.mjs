import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  // Mantém os espaços do HTML como estão. O padrão do Astro 7 junta palavras vizinhas.
  compressHTML: false
});
