import { resolve } from "node:path";
import { defineConfig } from "vite";

// Cada página do app é uma entrada própria (multi-page).
const pages = [
  "index", "nivelamento", "leitura", "entrar", "docente", "privacidade",
  "u1", "u3", "u4", "u4b", "u5", "u6", "c1", "c2",
  "mestrado", "terceiro", "writing", "listening", "apresentacao", "memes",
  "yoruba", // área pessoal de Calú (só docente)
  "alemao", // área pessoal de Calú (só docente)
  "meu-terceiro", // área pessoal de Calú (só docente)
  "meu-c2", // área pessoal de Calú (só docente)
];

export default defineConfig({
  // Caminhos relativos: o site funciona em qualquer endereço (GitHub Pages, Vercel, Netlify).
  base: "./",
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(import.meta.dirname, `${p}.html`)])),
    },
  },
});
