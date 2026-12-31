// Layout com menu lateral: progresso já salvo continua valendo, telas da página inicial e menu no celular.
import { ATIVIDADES } from "../layout/habilidades.js";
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
  check(await p.locator(".ap-nav details").evaluate((d) => d.open), "lista de Grammar abre sozinha dentro de um tópico");
  await p.click('.ap-nav a[href="#unidade/u5"]');
  await p.waitForFunction(() => document.querySelector("#view-unidade h1").textContent.startsWith("Present perfect"));
  check((await p.locator("#view-unidade .ap-card").count()) === 0, "unidade fechada não mostra temas");
  check((await p.locator('div.fechado[data-u="u4b"]').count()) === 1 && (await p.locator('.ap-nav a[href="#unidade/u4b"]').count()) === 1, "passado contínuo entra na trilha");
  await p.click('.ap-nav a[href="#ajustes"]');
  await p.click("#lvlSum");
  await p.selectOption("#nivel", "3");
  check((await p.locator('.ap-nav a.fechado[href="#unidade/u5"]').count()) === 0, "declarar nível 3 abre a unidade 5");
  check(!/trilhas extras/i.test(await p.locator("body").innerText()), "trilhas extras saíram do menu e dos ajustes");
  await p.goto(base + "/#saude");
  check((await p.evaluate(() => localStorage.getItem("calu-tema"))) === '"saude"', "link com tema ainda define o tema");

  // Categorias
  await p.evaluate(() => localStorage.setItem("calu-trilhas", '["ap"]')); // escolha antiga não pode esconder nada
  await p.goto(base + "/");
  await p.waitForSelector(".calu-conta");
  check(!(await p.locator(".ap-nav details").evaluate((d) => d.open)), "Grammar começa fechada no início");
  await p.click(".ap-nav summary");
  await p.evaluate(() => window.dispatchEvent(new Event("focus")));
  check(await p.locator('.ap-nav a[href="#unidade/u4"]').isVisible(), "Grammar abre e continua aberta quando o menu atualiza");
  await p.click('.ap-nav a[href="#speaking"]');
  await p.waitForSelector("#view-habilidade h1");
  check((await p.locator('.ap-nav a[aria-current="page"]').innerText()).includes("Speaking"), "menu marca a categoria");
  await p.selectOption('[data-f="nivel"]', "6");
  check((await p.locator("#view-habilidade .ap-card").count()) === 2, "filtro de nível em Speaking");
  await p.click('.ap-nav a[href="#reading"]');
  await p.selectOption('[data-f="tema"]', "saude");
  const textoReading = await p.locator("#view-habilidade").innerText();
  check(textoReading.includes("Teste de nível de leitura") && textoReading.includes("Saúde e odontologia") && !textoReading.includes("Entender a piada"), "teste de leitura e filtro de assunto em Reading");

  // Apresentação pessoal dividida: mesmo progresso, contas iguais às do menu
  await p.goto(base + "/apresentacao.html#trilha");
  await p.waitForSelector(".calu-conta");
  const todos = await p.evaluate(() => { const o = {}; STAGES.flatMap((s) => s.ids()).forEach((i) => { o[i] = 2; }); results = o; persist(); return Object.keys(o).length; });
  const partes = ATIVIDADES.filter((a) => a.u === "ap");
  check(partes.length === 4 && partes.reduce((n, a) => n + a.total, 0) === todos, "as 4 partes somam todos os exercícios");
  for (const a of partes) {
    await p.goto(base + "/" + a.href);
    await p.waitForFunction((h) => hab === h, a.hab);
    check((await p.locator("#scoreText").innerText()).endsWith(`${a.total} de ${a.total}`), `placar da parte de ${a.hab}`);
    check((await p.locator(`section[data-hab]:visible:not([data-hab="${a.hab}"])`).count()) === 0, `só exercícios de ${a.hab}`);
  }
  await p.goto(base + "/#listening");
  await p.waitForSelector("#view-habilidade .ap-card");
  check((await p.locator('#view-habilidade [href="apresentacao.html#listening"]').innerText()).includes("11 de 11"), "card mostra o progresso da parte");
  await p.goto(base + "/apresentacao.html#listening");
  await p.click("#resetAll");
  check((await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("calu-ap-trilha")).results).length)) === todos - 11, "recomeçar uma parte não apaga as outras");

  // Glossário
  await p.evaluate(() => localStorage.setItem("calu-mestrado-gloss-ri", JSON.stringify([["treaty", "tratado", ""]])));
  await p.goto(base + "/#glossario");
  await p.waitForSelector("#gLista li");
  await p.fill("[name=en]", "<img src=x onerror=window.furo=1>");
  await p.fill("[name=pt]", "teste");
  await p.click(".ap-novo button");
  await p.reload();
  await p.waitForSelector(".ap-termo");
  check((await p.locator(".ap-termo").count()) === 2 && !(await p.evaluate(() => window.furo)), "glossário guarda a palavra, junta a da leitura e não executa código");
  await p.locator(".ap-termo", { hasText: "treaty" }).locator("button").click();
  check((await p.evaluate(() => localStorage.getItem("calu-mestrado-gloss-ri"))) === "[]" && (await p.locator(".ap-termo").count()) === 1, "remover tira só a palavra escolhida");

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
  for (const rota of ["/", "/#unidade/u4", "/#ajustes", "/#speaking", "/#glossario", "/#verbos", "/#indice", "/u4.html#porto"]) {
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
  await p.waitForTimeout(300);
  if (!(await p.locator(".ap-nav details").evaluate((d) => d.open))) await p.click(".ap-nav summary");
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
