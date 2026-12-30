import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  // O painel é publicado como um único index.html, com JS e CSS embutidos.
  plugins: [react(), viteSingleFile()],
  build: {
    target: 'es2022',
    // O CSS usa light-dark() e field-sizing: sem isto o minificador reescreve as cores do tema.
    cssTarget: 'esnext',
  },
});
