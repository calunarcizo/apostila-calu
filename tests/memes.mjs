// Trilha de memes: confere o conteúdo, responde os quatro módulos certos e errados, e baixa um meme.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { prepararSupabase } from "./supabase-mock.mjs";
import { MODULOS, MOLDES } from "../memes/dados.js";
import { HUMORES } from "../memes/desenho.js";
import { UNITS } from "../layout/trilha.js";
const { chromium } = createRequire(import.meta.url)("playwright");

let failed = 0;
const check = (ok, nome) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${nome}`); };

// Conteúdo
const mm = UNITS.find((u) => u.id === "mm");
check(JSON.stringify(Object.entries(mm.themes)) === JSON.stringify(Object.entries(MODULOS).map(([k, m]) => [k, m.nome])), "módulos da página e da trilha são os mesmos");
for (const [k, M] of Object.entries(MODULOS)) {
  const escolhas = [...M.memes.flatMap((m) => m.pergs || (m.ops ? [m] : [])), ...(M.perguntas || [])];
  check(escolhas.every((e) => e.ops.filter((o) => o[2]).length === 1 && e.ops.every((o) => o[1])), `${k}: uma resposta certa por pergunta e explicação em todas`);
  const ids = [...M.memes, ...(M.perguntas || []), ...(M.consertos || [])].map((x) => x.id);
  check(new Set(ids).size === ids.length, `${k}: ids únicos`);
  check(M.memes.every((m) => m.tr && HUMORES.includes(m.cena.humor)), `${k}: tradução e desenho em todos`);
  check(M.memes.every((m) => !m.link || m.link.startsWith("https://www.dictionary.com/")), `${k}: links só para o Dictionary.com`);
  check(M.memes.every((m) => !m.frase || m.frase.split("___").length - 1 === m.resp.length), `${k}: uma lacuna por palavra`);
}
check(MOLDES.every((m) => HUMORES.includes(m.cena.humor)), "moldes com desenho");

const PORT = 4187, base = `http://localhost:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 360, height: 740 }, acceptDownloads: true });
  await prepararSupabase(context, { email: "teste@gmail.com", situacao: "estudante" });
  const page = await context.newPage();
  const erros = []; page.on("pageerror", (e) => erros.push(e.message));

  for (const [k, M] of Object.entries(MODULOS)) {
    await page.goto(`${base}/memes.html#${k}`); await page.reload(); await page.waitForSelector(".calu-conta");
    const escolhas = [...M.memes.flatMap((m) => m.pergs || (m.ops ? [m] : [])), ...(M.perguntas || [])];
    // primeira pergunta: erra antes, para conferir a explicação e a regra da primeira tentativa
    let errou = false;
    for (const [i, e] of escolhas.entries()) {
      const lista = page.locator(".opts").nth(i), por = (o) => lista.locator("button").filter({ hasText: o[0] }).first();
      if (!errou) { const ruim = e.ops.find((o) => !o[2]); await por(ruim).click(); check((await lista.locator("xpath=..").locator(".fb").innerText()).includes(ruim[1]), `${k}: erro mostra a explicação`); errou = true; }
      await por(e.ops.find((o) => o[2])).click();
    }
    for (const [i, m] of M.memes.entries()) if (m.frase) {
      const card = page.locator("#modulo article").nth(i), campos = card.locator(".slot");
      for (const [j, w] of m.resp.entries()) await campos.nth(j).fill(j ? w : w.toUpperCase());
      await card.locator(".btn").click();
      check((await card.locator(".fb.ok").count()) === 1, `${k}: ${m.resp.join(" ")} aceita`);
    }
    for (const c of M.consertos || []) {
      const item = page.locator(".perg", { has: page.locator(`input[aria-label="Palavra certa no lugar de ${c.errada}"]`) });
      await item.locator("input").fill(c.resp[0].replace("'", "’")); await item.locator(".btn").click();
      check((await item.locator(".fb.ok").count()) === 1, `${k}: ${c.errada} → ${c.resp[0]}`);
    }
    const s = await page.evaluate((c) => JSON.parse(localStorage.getItem(c)), "calu-mm-" + k);
    check(s.answered === s.total && s.right === s.total - 1, `${k}: ${s.total} questões, só a primeira tentativa conta (${s.right})`);
    check(await page.locator("#resultado").isVisible(), `${k}: resultado aparece no fim`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${k}: sem rolagem horizontal`);
  }

  await page.locator("#moldes button").nth(1).click();
  await page.fill("#mBase", "LEARN ENGLISH IN A WEEK");
  const [d] = await Promise.all([page.waitForEvent("download"), page.click("#baixar")]);
  check(d.suggestedFilename() === "meu-meme.png", "baixa a imagem do meme");
  if (process.env.SAIDA) await d.saveAs(process.env.SAIDA + "/meu-meme.png");

  await page.goto(base + "/"); await page.waitForSelector(".calu-conta");
  check((await page.locator('#path div.fechado[data-u="u3"]').count()) === 1, "fazer memes não abre os níveis de gramática");
  await page.goto(base + "/#reading"); await page.waitForSelector("#view-habilidade .ap-card");
  check((await page.locator('#view-habilidade [href^="memes.html"] .ap-pilula.ok').count()) === 4, "Reading mostra os 4 módulos concluídos");
  check(erros.length === 0, "sem erros de JavaScript " + erros.join(" | "));
} finally { await browser.close(); server.kill(); }
process.exit(failed ? 1 : 0);
