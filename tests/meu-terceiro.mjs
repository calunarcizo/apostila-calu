// Teste da área pessoal de terceiro setor: só docente entra, dados coerentes, treinos, textos e progresso salvos.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { prepararSupabase } from "./supabase-mock.mjs";
import { BLOCOS, ESTUDOS } from "../meu-terceiro/dados.js";
const { chromium } = createRequire(import.meta.url)("playwright");

let failed = 0;
const check = (ok, nome) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${nome}`); };

const treinos = ESTUDOS.flatMap((e) => e.treinos);
check(ESTUDOS.every((e) => BLOCOS.some((b) => b.id === e.bloco) && e.links.every(([, u]) => u.startsWith("https://"))), "todo estudo tem bloco e link");
check(treinos.filter((t) => t.tipo === "escolha").every((t) => t.itens.every((i) => i.opcoes[i.certa] && i.opcoes.every((o) => o[1]))), "toda opção explica o porquê");
check(treinos.filter((t) => t.tipo === "lacuna").every((t) => t.itens.every((i) => {
  const c = [...i.frase.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
  return c.length === i.pistas.length && c.every((p, k) => !p.includes(" ") && p[0] === i.pistas[k]);
})), "lacunas: uma palavra por campo e pista certa");
check(!readFileSync("dist/index.html", "utf8").includes("meu-terceiro"), "a apostila não tem link para a área");

const PORT = 4197;
const base = `http://localhost:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const browser = await chromium.launch();

async function cenario(opts, viewport, fn) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2 });
  await prepararSupabase(context, opts);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  try { await fn(page); } catch (e) { check(false, e.message); }
  if (erros.length) check(false, "erros de JS: " + erros.join(" | "));
  await context.close();
}
const DESK = { width: 1366, height: 900 };
const CEL = { width: 390, height: 844 };
const DOCENTE = { email: "calu@gmail.com", situacao: "docente" };

await cenario({}, CEL, async (page) => {
  await page.goto(base + "/meu-terceiro.html");
  await page.waitForURL(/entrar\.html/);
  check(true, "sem login: manda para entrar.html");
});
await cenario({ email: "estudante@gmail.com", situacao: "estudante" }, CEL, async (page) => {
  await page.goto(base + "/meu-terceiro.html");
  await page.waitForURL(/motivo=so-docente/);
  check(true, "estudante não abre a área");
});

await cenario(DOCENTE, DESK, async (page) => {
  await page.goto(base + "/docente.html");
  await page.click("a[href='meu-terceiro.html']");
  await page.waitForSelector(".yo-card");
  check((await page.locator(".yo-card").count()) === ESTUDOS.length, "início mostra os quatro estudos");
  await page.fill("[data-prazo='linguagem']", "2027-01-10");
  await page.screenshot({ path: "/tmp/ts-inicio.png" });

  // Refaz cada treino de cada estudo, errando uma vez e depois acertando.
  for (const e of ESTUDOS) {
    await page.goto(`${base}/meu-terceiro.html#estudo/${e.id}`);
    await page.waitForFunction((t) => document.querySelector("h1")?.textContent === t, e.titulo);
    for (const [n, t] of e.treinos.entries()) {
      const s = page.locator(`[data-treino="${n}"]`);
      if (t.tipo === "escolha") {
        const it = t.itens[0], errada = (it.certa + 1) % it.opcoes.length;
        await s.locator(`[data-i="0"][data-k="${errada}"]`).click();
        check((await s.locator(".yo-retorno").innerText()).includes(it.opcoes[errada][1]), `${e.id}/${n}: erro explica o porquê`);
        for (const [i, x] of t.itens.entries()) await s.locator(`[data-i="${i}"][data-k="${x.certa}"]`).click();
        check((await s.locator(".yo-opcao.certa").count()) === t.itens.length, `${e.id}/${n}: dá para trocar e acertar`);
      } else if (t.tipo === "ligar") {
        await s.locator('[data-a="0"]').click(); await s.locator('[data-b="1"]').click();
        check((await s.locator(".yo-retorno").innerText()).includes("Ainda não"), `${e.id}/${n}: par errado avisa`);
        for (const i of t.pares.keys()) { await s.locator(`[data-a="${i}"]`).click(); await s.locator(`[data-b="${i}"]`).click(); }
        check((await s.innerText()).includes(t.fim), `${e.id}/${n}: ligar completo`);
      } else if (t.tipo === "ordenar") {
        await s.locator('[data-o="2"]').click();
        check((await s.locator(".yo-retorno").innerText()).includes("Algo vem antes"), `${e.id}/${n}: ordem errada avisa`);
        for (const i of t.itens.keys()) await s.locator(`[data-o="${i}"]`).click();
        check((await s.innerText()).includes(t.fim), `${e.id}/${n}: ordem completa`);
      } else {
        for (const [i, it] of t.itens.entries()) {
          const li = s.locator(`[data-item="${i}"]`);
          await li.locator("input").first().fill("xyz"); await li.locator("button").click();
          check((await li.locator(".yo-retorno").innerText()).includes("não completa"), `${e.id}/${n}/${i}: palavra errada explica`);
          for (const [k, m] of [...it.frase.matchAll(/\{([^}]+)\}/g)].entries()) await li.locator("input").nth(k).fill(m[1].toUpperCase());
          await li.locator("button").click();
          check((await li.locator(".yo-retorno").innerText()).includes("Isso mesmo"), `${e.id}/${n}/${i}: palavra certa aceita`);
        }
      }
    }
  }
  await page.locator("[data-treino='0']").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "/tmp/ts-treino.png" });
  await page.fill("#texto", "Thank you <b>so much</b>.");
  await page.fill("#notas", "usar em aula");
  await page.check("#lido");
  await page.click("#concluir");
  await page.reload();
  await page.waitForSelector("#texto");
  check((await page.inputValue("#texto")) === "Thank you <b>so much</b>." && (await page.isChecked("#lido")) && (await page.locator("#fim").innerText()).includes("concluído"), "texto, leitura e conclusão ficam salvos");
  await page.click("#nav a[href='#textos']");
  await page.waitForSelector(".ts-nota");
  check((await page.locator("#vista").innerText()).includes("Thank you <b>so much</b>."), "Meus textos mostra o que foi escrito, como texto");
  await page.click("#nav a[href='#vocabulario']");
  await page.fill("#busca", "lived");
  check((await page.locator(".ts-vocab dt").allInnerTexts()).join() === "lived experience", "busca no vocabulário");
  await page.click("#nav a[href='#inicio']");
  check((await page.inputValue("[data-prazo='linguagem']")) === "2027-01-10", "nova data fica salva");
});

await cenario(DOCENTE, CEL, async (page) => {
  for (const h of ["inicio", "vocabulario", "textos", ...ESTUDOS.map((e) => "estudo/" + e.id)]) {
    await page.goto(`${base}/meu-terceiro.html#${h}`);
    await page.waitForSelector("#vista h1");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `celular sem rolagem horizontal: ${h}`);
  }
  await page.goto(`${base}/meu-terceiro.html#estudo/guia-gfc`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: "/tmp/ts-celular.png", fullPage: true });
});

await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
