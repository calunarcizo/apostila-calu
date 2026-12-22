// Painel de progresso (Supabase de mentira): o que cada página manda e o que o painel docente mostra.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { prepararSupabase } from "./supabase-mock.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");

const PORT = 4186;
const base = `http://localhost:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const browser = await chromium.launch();
let failed = 0;
const check = (ok, nome) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${nome}`); };

async function cenario(opts, fn, dados = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const gravado = { respostas: [], progresso: [] };
  await prepararSupabase(context, { gravado, ...opts });
  await context.addInitScript((d) => { for (const [k, v] of Object.entries(d)) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v)); }, dados);
  const page = await context.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  try { await fn(page, gravado); } catch (e) { check(false, e.message); } finally { if (erros.length) check(false, "erros de JS: " + erros.join(" | ")); await context.close(); }
}
const abrir = async (page, url) => { await page.goto(base + url); await page.waitForSelector(".calu-conta"); await page.waitForTimeout(500); };
const ate = async (fn) => { for (let i = 0; i < 60 && !fn(); i++) await new Promise((r) => setTimeout(r, 100)); return fn(); };
const aluna = { email: "aluna@example.com" };

try {
  // ---------- gravação
  await cenario(aluna, async (page, g) => {
    await abrir(page, "/u4.html#porto");
    const a = page.locator("#exA .item").first(), b = page.locator("#exB .item").first();
    const pergunta = await a.locator(".prompt").innerText();
    for (const o of await a.locator(".opt").all()) await o.click(); // passa pela certa; o que vem depois dela não é erro
    await b.locator("input").first().fill("goed");
    await b.locator("input").first().press("Enter");
    await b.locator("input").first().press("Enter"); // repetir a mesma resposta não conta de novo
    await page.fill("#verb-1", "haved"); await page.fill("#verb-2", "did"); await page.click("#exFcheck");
    await page.fill("#story", "texto particular");
    check(await ate(() => g.respostas.length >= 4 && g.progresso.length), "respostas e nota do tema vão para o Supabase");
    const eA = g.respostas.filter((r) => r.pergunta === pergunta.trim());
    check(eA.at(-1)?.certo === true && eA.filter((r) => r.certo).length === 1, "depois do acerto, tocar nas outras opções não vira erro");
    const eB = g.respostas.filter((r) => r.resposta === "goed");
    check(eB.length === 1 && !eB[0].certo && eB[0].pergunta.includes("___") && eB[0].dica.length > 10 && !eB[0].dica.startsWith("Ainda não"), "erro digitado leva frase, resposta e dica, uma vez só");
    check(g.respostas.some((r) => r.resposta === "haved" && !r.certo) && g.respostas.some((r) => r.resposta === "did" && r.certo), "lista de irregulares registra cada verbo");
    check(g.respostas.every((r) => r.unidade === "u4" && r.tema === "porto" && !("dono" in r) && !("email" in r)), "unidade e tema certos; o e-mail quem põe é o banco");
    check(!JSON.stringify(g).includes("texto particular"), "texto livre não sai do navegador");
  });

  await cenario(aluna, async (page, g) => {
    await abrir(page, "/");
    check(await ate(() => g.progresso.length === 2), "progresso antigo do navegador é enviado ao entrar");
    check(g.progresso.some((p) => p.chave === "calu-pr-u1-geral" && p.dados.right === 1 && p.dados.answered === 2 && !p.dados.story), "nota antiga sem o texto livre");
    check((await page.locator("#syncNote").innerText()).includes("Calú"), "rodapé avisa que Calú vê as respostas");
    await page.reload(); await page.waitForTimeout(1200);
    check(g.progresso.length === 2, "sem mudança, não manda de novo");
  }, { "calu-pr-u1-geral": { results: { A0: true, A1: false }, story: "segredo", total: 50, t: 1 }, "calu-nivel": 2 });

  await cenario(aluna, async (page, g) => {
    await abrir(page, "/"); await page.waitForTimeout(800);
    check(g.progresso.length === 0, "navegador compartilhado: progresso de outra pessoa não entra nesta conta");
  }, { "calu-dono": "outra@example.com", "calu-pr-u1-geral": { results: { A0: true }, total: 50, t: 1 } });

  await cenario({ ...aluna, semTabelas: true }, async (page) => {
    await abrir(page, "/u1.html");
    await page.locator("#exA .item").first().locator(".opt").first().click();
    await page.waitForTimeout(3200);
    check(await page.evaluate(() => JSON.parse(localStorage["calu-fila"]).length) === 1, "sem as tabelas, a resposta espera na fila e a página segue normal");
  });

  await cenario({ email: "docente@example.com", situacao: "docente" }, async (page, g) => {
    await abrir(page, "/u1.html");
    await page.locator("#exA .item").first().locator(".opt").first().click();
    await page.waitForTimeout(3200);
    check(g.respostas.length === 0, "conta docente fora da lista não registra treino");
  });

  // Uma resposta em cada página de exercício: garante que as páginas seguem as classes que o registro lê.
  const paginas = ["u1", "u3", "u4b", "u5", "u6", "c1", "c2", "terceiro", "apresentacao", "writing", "listening", "mestrado"];
  await Promise.all(paginas.map((p) => cenario(aluna, async (page, g) => {
    await abrir(page, `/${p}.html`);
    await page.evaluate(() => document.querySelector(".item .opt, .mc .opt").click());
    check(await ate(() => g.respostas.length === 1) && g.respostas[0].pergunta && g.respostas[0].exercicio && g.respostas[0].tema, `${p}: registra a resposta`);
  })));

  // ---------- painel
  const agora = Date.now(), r = (i, x) => ({ id: "id" + i, email: "ana@example.com", unidade: "u4", tema: "porto", exercicio: "Complete a frase", item: "3." + i, pergunta: `Frase ${i}: he ___ (go).`, resposta: "went", certo: true, dica: "", feito_em: new Date(agora - i * 60000).toISOString(), ...x });
  const did = { certo: false, resposta: "didn't went", dica: "Depois de did/didn't o verbo volta à forma normal: didn't go, não didn't went." };
  const respostas = [
    r(1, {}), r(2, {}), r(3, {}), r(4, {}), r(5, {}),
    r(6, did), r(7, { ...did, item: "3.6", pergunta: "Frase 6: he ___ (go).", certo: true, resposta: "didn't go", feito_em: new Date(agora).toISOString() }),
    r(8, { ...did, resposta: "<img src=x onerror=window.furo=1>" }),
    r(9, { certo: false, resposta: "goed", dica: "go é irregular: não leva -ed." }),
    r(10, { ...did, email: "bia@example.com" }),
  ];
  const lista = [{ email: "ana@example.com", nome: "Ana", ativo: true }, { email: "bia@example.com", nome: "Bia", ativo: true }, { email: "novo@example.com", nome: "Novo", ativo: true }];
  const progresso = [{ email: "ana@example.com", aparelho: "x", chave: "calu-ps-u4-porto", dados: { right: 20, answered: 30, total: 67, t: agora }, atualizado_em: new Date(agora).toISOString() },
    { email: "ana@example.com", aparelho: "x", chave: "calu-nivel", dados: { nivel: 2 }, atualizado_em: new Date(agora).toISOString() }];
  const docente = { email: "docente@example.com", situacao: "docente", lista, respostas, progresso };
  await cenario(docente, async (page) => {
    await page.goto(base + "/docente.html");
    await page.waitForSelector("#turma:not([hidden])");
    const linhas = await page.locator("#lista li").allInnerTexts();
    check(linhas[0].includes("Último treino: hoje · 9 respostas") && linhas[2].includes("Ainda sem treino"), "lista mostra o último treino de cada pessoa");
    check((await page.locator("#turma summary").first().innerText()).includes("3 vezes · 2 pessoas"), "erros da turma juntam as pessoas");
    await page.locator("#lista li").first().getByText("Ver progresso").click();
    await page.waitForSelector("#telaPessoa .numeros");
    const t = await page.locator("#telaPessoa").innerText();
    check(await page.locator("#telaLista").isHidden() && t.includes("Ana"), "abre a tela da pessoa");
    check(t.includes("63%") && t.includes("Nível 2"), "acerto na 1ª tentativa e nível");
    check(t.includes("Fez 30 de 67 exercícios, 20 certos"), "o que treinou, com a nota do tema");
    await page.locator("#telaPessoa summary").first().click();
    const ex = await page.locator("#telaPessoa .exemplos").first().innerText();
    check(ex.includes("didn't went") && ex.includes("didn't go"), "exemplo mostra a resposta errada e a certa");
    check(!(await page.evaluate(() => window.furo)) && ex.includes("<img"), "resposta de estudante aparece como texto, não como código");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "sem rolagem horizontal no celular");
    await page.getByText("← Voltar para a lista").click();
    await page.waitForSelector("#telaLista:not([hidden])");
    check(await page.locator("#telaPessoa").isHidden(), "volta para a lista");
    await page.locator("#lista li").nth(2).getByText("Ver progresso").click();
    await page.waitForFunction(() => document.querySelector("#telaPessoa").innerText.includes("Ainda sem treino registrado"));
    check(true, "pessoa sem treino tem aviso");
  });
  await cenario({ ...docente, semTabelas: true }, async (page) => {
    await page.goto(base + "/docente.html");
    await page.waitForSelector("#lista li .quem");
    check((await page.locator("#lista li").first().innerText()).includes("Falta rodar o SQL"), "sem as tabelas, a lista abre e diz o que falta");
  });
} finally {
  await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
