// Trilha do terceiro setor: cada módulo abre só com meta, o que vai aprender e as etapas; a troca respeita o nível.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { prepararSupabase } from "./supabase-mock.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");

const PORT = 4193, base = `http://localhost:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore", detached: true });
await new Promise((r) => setTimeout(r, 2500));
let failed = 0;
const check = (ok, nome) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${nome}`); };
const erros = [];
const feito = (right, total) => ({ results: { "v-0": 2 }, right, total, answered: total, pts: 10 });
const browser = await chromium.launch();
async function abrir(hash, dados = {}, largura = 1280) {
  const context = await browser.newContext({ viewport: { width: largura, height: 850 }, deviceScaleFactor: 2 });
  await prepararSupabase(context, { email: "teste@gmail.com", situacao: "estudante" });
  await context.addInitScript((d) => { for (const [k, v] of Object.entries(d)) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v)); }, dados);
  const page = await context.newPage();
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto(`${base}/terceiro.html${hash}`);
  await page.waitForSelector(".calu-conta");
  return page;
}
const opcoes = (p) => p.locator("#modSel option").evaluateAll((os) => os.map((o) => o.value).join());
const foto = (p, nome) => process.env.FOTOS ? p.screenshot({ path: `${process.env.FOTOS}/${nome}.png` }) : null;

try {
  let p = await abrir("#recepcao", { "calu-nivel": 1 });
  check((await p.locator("#goal").innerText()).startsWith("Receber uma visita"), "meta no topo");
  check((await p.locator("#aprende li").count()) === 3, "o que você vai aprender");
  check(!(await p.locator("main, body").first().innerText()).includes("C2"), "nada de outros níveis na tela");
  check((await opcoes(p)) === "recepcao,fazemos", "a troca mostra só os módulos do nível 1");
  check((await p.locator("#nextMod").getAttribute("href")) === "#fazemos", "próximo módulo é do mesmo nível");
  await foto(p, "modulo-computador");
  await p.selectOption("#modSel", "fazemos");
  await p.waitForFunction(() => document.querySelector("h1").textContent === "O que nós fazemos");
  check(true, "a troca abre o outro módulo");

  p = await abrir("#fazemos", { "calu-nivel": 1, "calu-3s-recepcao": feito(20, 24), "calu-3s-pitch": feito(2, 30) });
  check((await opcoes(p)) === "recepcao,fazemos,pitch", "módulo já começado de outro nível continua na lista");
  check((await p.locator('#modSel option[value="recepcao"]').innerText()).startsWith("✓"), "progresso salvo continua valendo");
  check((await p.locator("#nextMod").getAttribute("href")) === "index.html#speaking", "sem pendência no nível, volta a Speaking");
  check((await p.evaluate(() => localStorage.getItem("calu-3s-recepcao"))) === JSON.stringify(feito(20, 24)), "progresso salvo não é alterado");

  p = await abrir("#fazemos", { "calu-nivel": 1, "calu-3s-recepcao": feito(20, 24), "calu-3s-fazemos": feito(20, 24) });
  check((await p.locator("#nextMod").getAttribute("href")) === "#voluntarios", "nível concluído leva ao seguinte");

  p = await abrir("", { "calu-nivel": 4 });
  check((await p.locator("#nivelMod").innerText()).toLowerCase().includes("b2"), "sem módulo no endereço, abre no nível da pessoa");
  p = await abrir("#grant");
  check((await opcoes(p)) === "grant,contas", "sem nível informado, vale o nível do módulo aberto");

  p = await abrir("#recepcao", { "calu-nivel": 1 }, 390);
  check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "cabe no celular");
  await foto(p, "modulo-celular");
  const ids = await p.evaluate(() => MODS.map((m) => m.id));
  let ok = ids.length === 19;
  for (const id of ids) { await p.evaluate((h) => { location.hash = h; }, id); await p.waitForFunction((i) => M.id === i, id); ok = ok && (await p.locator("#aprende li").count()) === 3; }
  check(ok, "os 19 módulos abrem com meta e o que vai aprender");
  check(!erros.length, "sem erro de JavaScript " + erros.join("; "));
} finally { await browser.close(); process.kill(-server.pid); }
process.exit(failed ? 1 : 0);
