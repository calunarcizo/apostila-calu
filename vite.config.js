import { resolve } from "node:path";
import { defineConfig } from "vite";

// Cada página do app é uma entrada própria (multi-page).
const pages = [
  "index", "nivelamento", "leitura", "entrar", "docente", "privacidade",
  "u1", "u3", "u4", "u4b", "u5", "u6", "c1", "c2",
  "mestrado", "terceiro", "writing", "listening", "apresentacao", "memes",
  "yoruba", // área pessoal de Calú (só docente)
  "alemao", // área pessoal de Calú (só docente)
];

// Ícone da tela inicial do celular e da aba, em todas as páginas.
// O manifesto (nome, ícone e página que abre) fica fora das áreas pessoais: lá o atalho abre a própria página.
const icones = {
  name: "icones",
  transformIndexHtml(html) {
    const link = (attrs) => ({ tag: "link", attrs, injectTo: "head" });
    const pessoal = /<html[^>]*data-acesso="docente"/.test(html);
    return [
      link({ rel: "icon", type: "image/svg+xml", href: "./icones/icone.svg" }),
      link({ rel: "apple-touch-icon", href: "./icones/icone-180.png" }),
      ...(pessoal ? [] : [
        link({ rel: "manifest", href: "./manifest.webmanifest" }),
        { tag: "meta", attrs: { name: "apple-mobile-web-app-title", content: "Apostila" }, injectTo: "head" },
      ]),
    ];
  },
};

export default defineConfig({
  plugins: [icones],
  // Caminhos relativos: o site funciona em qualquer endereço (GitHub Pages, Vercel, Netlify).
  base: "./",
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(import.meta.dirname, `${p}.html`)])),
    },
  },
});
