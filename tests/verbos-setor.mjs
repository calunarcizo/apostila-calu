// Verbos do setor: em cada unidade e tema, as respostas certas são aceitas, as erradas explicam o porquê,
// a troca de tema troca os verbos e quem já tinha concluído um tema não perde a nota.
// Usa o servidor de desenvolvimento, que serve todas as unidades da pasta.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { prepararSupabase } from "./supabase-mock.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");

const PORT = 4187;
const base = `http://localhost:${PORT}`;
const server = spawn("node", ["node_modules/vite/bin/vite.js", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));

let failed = 0;
const check = (ok, nome) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${nome}`); };
const browser = await chromium.launch();
async function abrir(largura, dados = {}) {
  const context = await browser.newContext({ viewport: { width: largura, height: 850 } });
  await prepararSupabase(context, { email: "teste@gmail.com", situacao: "estudante" });
  await context.addInitScript((d) => { for (const [k, v] of Object.entries(d)) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v)); }, dados);
  const p = await context.newPage();
  p.erros = []; p.on("pageerror", (e) => p.erros.push(e.message));
  return p;
}

try {
  const p = await abrir(390);
  for (const u of ["u1", "u3", "u4", "u4b", "u5", "u6"]) {
    await p.goto(`${base}/${u}.html`); await p.waitForSelector(".vsetor");
    const ruins = await p.evaluate((u) => {
      const ruins = [];
      for (const t of Object.keys(THEMES)) {
        localStorage.clear(); applyTheme(t);
        const bt = document.querySelector(".vsetor .btn"), fb = document.querySelector(".vsetor .fb");
        const lista = VerbosSetor.frases(u, t, F.map((v) => v.base)), campos = [...document.querySelectorAll(".vs-item input")];
        campos.forEach((c) => { c.value = "xyz"; }); bt.click();
        if (campos.some((c) => !c.classList.contains("wrong")) || fb.textContent.length < 40) ruins.push(t + ": erro sem explicação");
        campos.forEach((c, i) => { c.value = lista[i].ans[0]; }); bt.click();
        if (campos.length !== 9 || campos.some((c) => !c.classList.contains("right"))) ruins.push(t + ": resposta certa recusada");
        if (document.documentElement.scrollWidth > innerWidth + 1) ruins.push(t + ": rolagem horizontal");
        const s = JSON.parse(localStorage.getItem(themeKey()));
        if (s.total !== TOTAL || Object.keys(s.results).length !== 9) ruins.push(t + ": progresso não salvo");
      }
      return ruins;
    }, u);
    check(!ruins.length && !p.erros.length, `${u}: 9 frases nos 13 temas ${[...ruins, ...p.erros].join(" | ")}`);
  }

  // Jogo da unidade 1: fecha as 3 rodadas e muda com o tema
  const j = await abrir(1280);
  await j.goto(base + "/u1.html#porto"); await j.waitForSelector("#vmatchSetor .vm-card");
  check((await j.locator("#vsTitulo").innerText()) === "18 verbos do setor: Porto e logística", "título do jogo diz o setor");
  for (let r = 0; r < 3; r++) {
    for (const i of await j.locator("#vmatchSetor .vm-card.en").evaluateAll((l) => l.map((x) => x.dataset.i))) {
      await j.click(`#vmatchSetor .en[data-i="${i}"]`); await j.click(`#vmatchSetor .pt[data-i="${i}"]`);
    }
    if (r < 2) await j.click("#vmatchSetor .btn");
  }
  check((await j.locator("#vmatchSetor .vm-msg").innerText()).startsWith("Fechou os 18 verbos! 18 de primeira"), "jogo do setor vai até o fim");
  check((await j.locator("#vmatch .vm-head").innerText()).includes("0 de 30"), "jogo dos 30 verbos continua igual");
  await j.click('#themes [data-theme="saude"]');
  check((await j.locator("#vsTitulo").innerText()).endsWith("Saúde") && (await j.locator("#vmatchSetor .vm-head").innerText()).includes("0 de 18"), "trocar o tema troca o jogo");
  check((await j.locator(".vsetor h3").innerText()) === "Verbos do setor: Saúde" && (await j.locator(".vsetor").count()) === 1, "trocar o tema troca as frases");

  // Progresso anterior
  const total = await j.evaluate(() => TOTAL - 9);
  const salvo = (certos) => ({ total, t: 1, results: Object.fromEntries(Array.from({ length: total }, (_, i) => ["x" + i, i < certos])) });
  const a = await abrir(1280, { "calu-pr-u1-porto": salvo(Math.ceil(total * 0.65)), "calu-pr-u1-saude": salvo(5) });
  await a.goto(base + "/u1.html#porto"); await a.waitForSelector(".vsetor");
  await a.fill("#setor-0", "loads"); await a.click(".vsetor .btn");
  check((await a.evaluate(() => TOTAL)) === total && (await a.locator("#setor-0.right").count()) === 1, "tema já concluído mantém a nota");
  await a.click('#themes [data-theme="saude"]');
  check((await a.evaluate(() => TOTAL)) === total + 9, "tema não concluído ganha as 9 frases");
  check(!j.erros.length && !a.erros.length, "sem erros de JavaScript");
  if (process.env.FOTOS) {
    await j.locator("#vmatchSetor").screenshot({ path: process.env.FOTOS + "/jogo.png" });
    await j.locator('[data-ex="F"]').screenshot({ path: process.env.FOTOS + "/passo3.png" });
    await p.goto(base + "/u4.html#porto"); await p.reload(); await p.waitForSelector(".vsetor");
    await p.fill("#setor-5", "drived"); await p.fill("#setor-0", "loaded"); await p.click(".vsetor .btn");
    await p.locator(".vsetor").screenshot({ path: process.env.FOTOS + "/celular.png" });
  }
} finally { await browser.close(); server.kill(); }
process.exit(failed ? 1 : 0);
