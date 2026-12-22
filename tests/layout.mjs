// Layout com menu lateral: progresso já salvo continua valendo, telas da página inicial e menu no celular.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { prepararSupabase } from "./supabase-mock.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");

const PORT = 4183;
const base = `http://localhost:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));

let failed = 0;
const check = (ok, nome) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${nome}`); };
const erros = [];
const acertos = (certos, respondidas, total, t) => ({ total, t, results: Object.fromEntries(Array.from({ length: respondidas }, (_, i) => [`x${i}`, i < certos])) });
const PROGRESSO = {
  "calu-pr-u1-geral": acertos(40, 50, 50, 1),
  "calu-fu-u3-porto": acertos(20, 50, 50, 2), // terminado com 40%: vai para a revisão
  "calu-ps-u4-porto": acertos(10, 15, 50, 3), // começado: é o "continuar"
  "calu-tema": "porto", "calu-days": ["2026-12-01", "2026-12-02"],
};

const browser = await chromium.launch();
async function abrir({ largura, altura = 850, dados = {} }) {
  const context = await browser.newContext({ viewport: { width: largura, height: altura } });
  await prepararSupabase(context, { email: "teste@gmail.com", situacao: "estudante" });
  await context.addInitScript((d) => { for (const [k, v] of Object.entries(d)) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v)); }, dados);
  const page = await context.newPage();
  page.on("pageerror", (e) => erros.push(e.message));
  return page;
}
const semSobra = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

try {
  // Computador, com progresso salvo
  let p = await abrir({ largura: 1360, dados: PROGRESSO });
  await p.goto(base + "/");
  await p.waitForSelector(".calu-conta");
  check(await p.locator(".ap-lado").isVisible(), "menu lateral aparece no computador");
  check((await p.locator("#sXP").innerText()) === "70", "pontos somam o progresso já salvo");
  check((await p.locator("#sStreak").innerText()) === "2", "dias ativos continuam");
  check((await p.locator("#nextCard .btn.main").getAttribute("href")) === "u4.html#porto", "continuar leva ao tema em andamento");
  check((await p.locator('[data-u="u1"]').innerText()).includes("Concluída"), "unidade 1 aparece concluída");
  check((await p.locator('div.fechado[data-u="u5"]').count()) === 1, "unidade 5 continua fechada");
  check((await p.locator("#revAviso").innerText()).includes("1 tema"), "aviso de revisão");
  await p.click('#path [data-u="u4"]');
  await p.waitForSelector("#view-unidade h1");
  check((await p.locator("#view-unidade h1").innerText()) === "Passado simples", "card abre a tela da unidade");
  check((await p.locator("#view-unidade .ap-card").first().getAttribute("href")) === "u4.html#porto", "tema da pessoa vem primeiro");
  check((await p.locator("#view-unidade .ap-card:visible").count()) === 13, "os 13 temas estão lá");
  await p.click('.ap-nav a[href="#unidade/u5"]');
  await p.waitForFunction(() => document.querySelector("#view-unidade h1").textContent.startsWith("Present perfect"));
  check((await p.locator("#view-unidade .ap-card").count()) === 0, "unidade fechada não mostra temas");
  check((await p.locator('div.fechado[data-u="u4b"]').count()) === 1 && (await p.locator('.ap-nav a[href="#unidade/u4b"]').count()) === 1, "passado contínuo entra na trilha");
  await p.click('.ap-nav a[href="#ajustes"]');
  await p.click("#lvlSum");
  await p.selectOption("#nivel", "3");
  check((await p.locator('.ap-nav a.fechado[href="#unidade/u5"]').count()) === 0, "declarar nível 3 abre a unidade 5");
  await p.uncheck('#trilhas input[data-u="mes"]');
  check((await p.locator('.ap-nav a[href="#unidade/mes"]').count()) === 0, "trilha extra desmarcada sai do menu");
  await p.goto(base + "/#saude");
  check((await p.evaluate(() => localStorage.getItem("calu-tema"))) === '"saude"', "link com tema ainda define o tema");

  // Unidade com menu
  await p.goto(base + "/u4.html#porto");
  await p.waitForSelector(".calu-conta");
  check((await p.locator('.ap-nav a[aria-current="page"]').innerText()).includes("Passado simples"), "menu marca a unidade atual");
  check((await p.locator("#scoreText").innerText()).startsWith("10 de"), "placar da unidade mantém os acertos salvos");
  await p.locator("#exA .item").last().locator(".opt").first().click();
  check((await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("calu-ps-u4-porto")).results).length)) === 16, "responder continua salvando na mesma chave");
  await p.click('.ap-nav a[href="index.html#verbos"]');
  await p.waitForSelector("#vlist .vrow");
  check(true, "menu da unidade leva aos verbos irregulares");

  // Celular, primeira visita
  p = await abrir({ largura: 360, altura: 740 });
  await p.goto(base + "/");
  await p.waitForSelector(".calu-conta");
  check((await p.locator("#nextCard .btn.main").getAttribute("href")) === "nivelamento.html", "primeira visita sugere o nivelamento");
  for (const rota of ["/", "/#unidade/u4", "/#ajustes", "/#verbos", "/#indice", "/u4.html#porto"]) {
    await p.goto(base + rota);
    await p.waitForSelector(".calu-conta");
    check(await semSobra(p), `sem rolagem horizontal no celular: ${rota}`);
    check(!(await p.locator(".ap-lado").isVisible()), `menu começa fechado: ${rota}`);
  }
  await p.click(".ap-topo button");
  check(await p.locator(".ap-lado").isVisible(), "botão abre o menu");
  check(await p.evaluate(() => document.activeElement.className === "ap-fechar"), "foco vai para dentro do menu");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  check(!(await p.locator(".ap-lado").isVisible()), "Esc fecha o menu");
  await p.click(".ap-topo button");
  await p.click('.ap-nav a[href="index.html#unidade/u3"]');
  await p.waitForSelector("#view-unidade h1");
  check((await p.locator("#view-unidade h1").innerText()).startsWith("Futuro"), "menu do celular troca de unidade");
  check(!(await p.locator(".ap-lado").isVisible()), "menu fecha ao escolher");
  check(erros.length === 0, `sem erros de JavaScript${erros.length ? ": " + erros.join(" | ") : ""}`);
} finally {
  await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
