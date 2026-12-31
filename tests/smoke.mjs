// Teste de fumaça: abre cada página do build, confere que carrega sem erros de JavaScript
// e que a trilha e as unidades mostram o conteúdo principal.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { prepararSupabase } from "./supabase-mock.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"); // usa o Playwright instalado na máquina

const PORT = 4179;
const base = `http://localhost:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));

const checks = [
  ["/", "#path .ap-card", 8],
  ["/#unidade/u1", "#view-unidade .ap-card", 13],
  ["/#ajustes", "#temas option", 13],
  ["/#listening", "#view-habilidade .ap-card", 5],
  ["/#speaking", "#view-habilidade .ap-card", 17],
  ["/#reading", "#view-habilidade .ap-card", 11],
  ["/#writing", "#view-habilidade .ap-card", 4],
  ["/#glossario", "#view-glossario input", 4],
  ["/#revisar", "#review li", 1],
  ["/#indice", "#idx dt", 30],
  ["/#verbos", "#view-verbos *", 20],
  ["/u1.html#porto", "input, button", 20],
  ["/u3.html#viagem", "input, button", 20],
  ["/u4.html#porto", "input, button", 20],
  ["/u4b.html#porto", "input, button", 20],
  ["/u4b.html#pilates", "input, button", 20],
  ["/u5.html#saude", "input, button", 20],
  ["/u6.html#geral", "input, button", 20],
  ["/mestrado.html#ri", "button", 5],
  ["/writing.html", "button, textarea", 3],
  ["/listening.html", "button", 3],
  ["/u4.html#politicas", "input, button", 20],
  ["/c1.html#geral", "input, button", 20],
  ["/c2.html#geral", "input, button", 20],
  ["/terceiro.html", "button", 5],
  ["/apresentacao.html", "button, textarea, input", 3],
  ["/apresentacao.html#reading", "section[data-hab=reading]", 3],
  ["/memes.html#frases", ".meme", 8],
  ["/memes.html#interpretacao", ".meme", 6],
  ["/memes.html#phrasal", ".meme", 10],
  ["/memes.html#trocadilhos", ".meme", 10],
  ["/nivelamento.html", "button", 5],
  ["/leitura.html", "button", 3],
  ["/entrar.html", "button", 1],
];

let failed = 0;
const browser = await chromium.launch();
// As páginas pedem login: entra como estudante liberada num Supabase de mentira.
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
await prepararSupabase(context, { email: "teste@gmail.com", situacao: "estudante" });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
for (const [path, sel, min] of checks) {
  errors.length = 0;
  await page.goto(base + path, { waitUntil: "load" });
  await page.waitForTimeout(400);
  const n = await page.locator(sel).count();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  const ok = n >= min && errors.length === 0 && !overflow;
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${path}: ${n} "${sel}"${errors.length ? " erros: " + errors.join(" | ") : ""}${overflow ? " (rolagem horizontal)" : ""}`);
}
await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
