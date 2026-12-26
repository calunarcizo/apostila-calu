// Teste da área pessoal de C2: regras de conteúdo, funções do banco de palavras, acesso só docente e o caminho de cada habilidade.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { prepararSupabase } from "./supabase-mock.mjs";
import * as D from "../meu-c2/dados.js";
import * as P from "../meu-c2/palavras.js";
import { completar } from "../meu-c2/estado.js";
const { chromium } = createRequire(import.meta.url)("playwright");

let failed = 0;
const check = (ok, nome) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${nome}`); };
const lista = (l) => (l.length ? ": " + l.join(" | ") : "");

// ---------- conteúdo ----------
const prob = [];
const areas = D.AREAS.map((a) => a.id);
for (const [n, l] of Object.entries({ LEITURAS: D.LEITURAS, ESCUTAS: D.ESCUTAS, ESCRITAS: D.ESCRITAS, FALAS: D.FALAS, REESCRITAS: D.REESCRITAS, PODCASTS: D.PODCASTS })) {
  for (const a of areas) if (!l.some((x) => x.area === a)) prob.push(`${n} sem ${a}`);
  if (l[0].id && new Set(l.map((x) => x.id)).size !== l.length) prob.push(`${n} com id repetido`);
}
for (const x of [...D.LEITURAS, ...D.ESCUTAS]) for (const q of x.perguntas) if (q.o.length !== 3 || q.o.some((o) => !o[0] || !o[1])) prob.push(`${x.id}: opção sem explicação`);
for (const x of D.ESCUTAS) if (x.ditado.some((k) => !x.fala[k])) prob.push(`${x.id}: ditado fora da fala`);
for (const x of D.REESCRITAS) for (const q of x.itens) {
  const l = P.lacunas(q.para).filter((p) => p.lacuna).flatMap((p) => p.lacuna);
  if (!l.length || l.some((w) => !w || /\s/.test(w))) prob.push(`${q.de}: um campo por palavra`);
  if (!P.pedacos(P.semChaves(q.para)).some((w) => w.p === q.chave.toLowerCase())) prob.push(`${q.de}: a palavra dada sumiu`);
  if (!q.porque || !q.pt) prob.push(`${q.de}: falta explicação ou tradução`);
}
for (const x of D.ESCRITAS) {
  const [a, b] = x.palavras.match(/\d+/g).map(Number), n = P.contar(x.modelo);
  if (n < a || n > b) prob.push(`${x.id}: modelo com ${n} palavras, pedido ${x.palavras}`);
}
for (const a of areas) for (const [t, s, ex, nota, formas] of D.LEXICO[a]) if (!s || !nota || !P.abrirLacuna(ex, t, formas)) prob.push(`${t}: exemplo sem a palavra ou campo vazio`);
check(!prob.length, "conteúdo segue as regras" + lista(prob));

// ---------- achar a palavra ----------
const sim = [["water down", "They watered it down."], ["water down", "The bill was watered down."], ["hedge", "She keeps hedging."], ["to iron out", "We ironed out the details."], ["put someone on the spot", "He put me on the spot."],
  ["bear", "It bore fruit.", "bore, borne"], ["carry", "She carried it."], ["plan", "We planned it."], ["knock-on effect", "Knock-on effects followed."], ["in one's stride", "She took it in her stride."], ["ease someone into", "They eased the new teacher into it."], ["don't", "I don’t."]];
const nao = [["hedge", "The hedgehog slept."], ["rule out", "The rule is clear."], ["accrue", "It is accurate."], ["bear", "It bore fruit."], ["use", "They sat with us."], ["plan", "A plane landed."], ["lip service", "The service was slow."], ["use", "The bus is late."]];
check(!sim.filter(([t, f, x]) => !P.achar(f, t, x)).length, "acha a palavra flexionada" + lista(sim.filter(([t, f, x]) => !P.achar(f, t, x)).map((x) => x.join(" / "))));
check(!nao.filter(([t, f]) => P.achar(f, t)).length, "não confunde com outra palavra" + lista(nao.filter(([t, f]) => P.achar(f, t)).map((x) => x.join(" / "))));
check(P.abrirLacuna("The bill was watered down.", "water down").filter((x) => x.lacuna).length === 2, "uma lacuna por palavra");
const uso = (onde) => ({ id: onde + Math.random(), texto: "x", onde, em: "" });
check(P.estagio({ usos: [] }) === "nova" && P.estagio({ usos: [uso("escrita"), uso("escrita"), uso("escrita")] }) === "treino" && P.estagio({ usos: [uso("escrita"), uso("escrita"), uso("fala")] }) === "minha", "a palavra só vira sua com três usos, um falando");
const ag = P.agendar({ caixa: 2 }, true, new Date("2026-01-01T12:00:00Z"));
check(ag.caixa === 3 && ag.proxima.startsWith("2026-01-08") && P.agendar({ caixa: 4 }, false).caixa === 0, "agenda: acerto espaça, erro volta");
const dit = P.comparar("we had four months of cash", "We had, what, four months of cash in the bank?");
check(dit.certas === 6 && dit.palavras.filter((x) => !x.ok).map((x) => x.texto).join() === "what,in,the,bank", "ditado mostra só o que faltou");
check(completar({ v: 2 }) === null && completar({ v: 1, palavras: [null, { id: "a", termo: "x", usos: "?" }], textos: { a: 1 } }).palavras.length === 1, "arquivo estranho não quebra a área");
check(!readFileSync("dist/index.html", "utf8").includes("meu-c2.html"), "página inicial da apostila não tem link para a área");

// ---------- navegador ----------
const PORT = 4187, base = `http://localhost:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const browser = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
const CEL = { width: 390, height: 844 }, DESK = { width: 1366, height: 900 };
async function cenario(opts, viewport, fn) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2, permissions: ["microphone"] });
  context.setDefaultTimeout(8000);
  await prepararSupabase(context, opts);
  // Voz de mentira: o Chromium do teste não tem voz instalada.
  await context.addInitScript(() => {
    window.__falou = [];
    Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => [{ name: "Teste", lang: "en-US" }], cancel() {}, addEventListener() {}, speak(u) { window.__falou.push(u.text); setTimeout(() => u.onend?.(), 5); } } });
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  });
  const page = await context.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  try { await fn(page); } catch (e) { check(false, e.message); } finally { if (erros.length) check(false, "erros de JS: " + erros.join(" | ")); await context.close(); }
}
const docente = { email: "calu@gmail.com", situacao: "docente" };
const ir = async (page, h) => { await page.goto(`${base}/meu-c2.html#${h}`); await page.waitForSelector("#vista > *"); };
const dados = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("calu-c2-pessoal")));
const cabe = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const acertar = async (page, x) => { for (const [i, q] of x.perguntas.entries()) await page.locator(`.c2-pergunta[data-i="${i}"] .c2-opcao`, { hasText: q.o[0][0] }).click(); };

await cenario({}, CEL, async (page) => { await page.goto(base + "/meu-c2.html"); await page.waitForURL(/entrar\.html/); check(true, "sem login: manda para entrar.html"); });
await cenario({ email: "e@gmail.com", situacao: "estudante" }, CEL, async (page) => { await page.goto(base + "/meu-c2.html"); await page.waitForURL(/motivo=so-docente/); check(true, "estudante não abre a área"); });

await cenario(docente, CEL, async (page) => {
  await page.goto(base + "/docente.html");
  await page.click("a[href='meu-c2.html']");
  await page.fill("#rapido input", "bear the brunt");
  await page.click("#rapido button");
  await page.fill("dialog [name=sentido]", "to suffer the worst part of something");
  await page.fill("dialog [name=exemplo]", "Small ports bore the brunt of the strike.");
  await page.click("dialog summary");
  await page.fill("dialog [name=formas]", "bore the brunt, borne the brunt");
  await page.screenshot({ path: "/tmp/c2-form-cel.png" });
  await page.click("dialog button.prim");
  await page.waitForSelector("blockquote");
  check((await page.locator("h1").innerText()) === "bear the brunt", "início: palavra nova guardada e aberta");
  await page.fill("[name=frase]", "I did my best.");
  await page.click("#uso button[value=escrita]");
  check((await page.locator("#uso .c2-retorno").innerText()).includes("Não achei"), "frase sem a palavra não conta");
  await page.fill("[name=frase]", "Teachers bore the brunt of the cuts.");
  await page.click("#uso button[value=escrita]");
  await page.waitForSelector("#usos p[lang=en]");
  await page.fill("[name=frase]", "My weekends bear the brunt of my job.");
  await page.click("#uso button[value=fala]");
  await page.waitForFunction(() => document.querySelectorAll("#usos p[lang=en]").length === 2);
  check((await page.locator(".c2-selo").innerText()) === "em treino" && (await page.locator(".c2-capa").innerText()).includes("Falta 1 uso"), "usos escritos e falados contam para o estágio");
  await page.screenshot({ path: "/tmp/c2-palavra-cel.png", fullPage: true });

  await ir(page, "praticar");
  check((await page.locator("#corpo input").count()) === 3, "praticar abre a frase com um campo por palavra");
  for (const [i, v] of ["bore", "the", "brunt"].entries()) await page.locator("#corpo input").nth(i).fill(v);
  await page.click("#corpo button.prim");
  await page.fill("[name=frase]", "Whoever is on call bears the brunt of it.");
  await page.click("#uso button[value=escrita]");
  await page.click("#seguir");
  const p = (await dados(page)).palavras[0];
  check(p.usos.length === 3 && p.caixa === 1 && P.estagio(p) === "minha" && !P.vencida(p), "depois da prática a palavra é sua e volta outro dia");
  for (const h of ["inicio", "palavras", "ler", "ouvir", "escrever", "falar", "areas", "areas/terceiro", "ajustes", "ler/terceiro-1", "ouvir/porto-1", "escrever/ensino-1", "falar/saude-1", "reescrever/politicas"]) {
    await ir(page, h);
    await page.waitForTimeout(60);
    if (!(await cabe(page))) check(false, `celular: ${h} passa da largura`);
  }
  check(true, "celular: telas percorridas");
  await ir(page, "inicio"); await page.waitForTimeout(100); await page.screenshot({ path: "/tmp/c2-inicio-cel.png", fullPage: true });
  await ir(page, "reescrever/terceiro"); await page.waitForTimeout(100); await page.screenshot({ path: "/tmp/c2-reescrita-cel.png" });
});

await cenario(docente, DESK, async (page) => {
  // Leitura: todas têm caminho até o fim.
  for (const x of D.LEITURAS) { await ir(page, "ler/" + x.id); await page.waitForFunction((t) => document.querySelector("h1")?.textContent === t, x.titulo); await acertar(page, x); await page.waitForSelector("#resumo"); }
  check(Object.keys((await dados(page)).feitos).length === D.LEITURAS.length, "todas as leituras vão até o fim");
  await ir(page, "ler/terceiro-2");
  await page.waitForFunction(() => document.querySelector("h1")?.textContent === "Leaving well");
  await page.locator(".c2-opcao", { hasText: "Openly furious" }).click();
  check((await page.locator(".c2-retorno.nao").innerText()).includes("contenção"), "opção errada explica o motivo");
  await page.evaluate(() => { const n = [...document.querySelectorAll("[data-texto] p")][2].firstChild, i = n.data.indexOf("in perpetuity"); const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 13); getSelection().removeAllRanges(); getSelection().addRange(r); });
  await page.waitForSelector("#guardarSel:not([hidden])");
  await page.screenshot({ path: "/tmp/c2-leitura-desk.png" });
  await page.click("#guardarSel");
  check((await page.inputValue("dialog [name=exemplo]")) === "Local organisations are not asking to be funded in perpetuity." && (await page.inputValue("dialog [name=area]")) === "terceiro", "selecionar no texto guarda a palavra com a frase e a área");
  await page.click("dialog button.prim");

  await ir(page, "areas/politicas");
  await page.locator("[data-levar]").nth(5).click();
  check((await dados(page)).palavras.at(-1).termo === "water down", "palavra da lista da área entra no banco");
  await page.screenshot({ path: "/tmp/c2-area-desk.png" });

  // Escuta: ouvir, responder, ditado.
  for (const x of D.ESCUTAS) { await ir(page, "ouvir/" + x.id); await page.waitForFunction((t) => document.querySelector("h1")?.textContent === t, x.titulo); await acertar(page, x); await page.waitForSelector(".c2-ditado"); }
  await page.click("#tocar");
  await page.waitForFunction(() => document.querySelector("#estadoVoz").textContent.startsWith("Fim"));
  const x = D.ESCUTAS.at(-1);
  check((await page.evaluate(() => window.__falou.length)) === x.fala.length, "a fala toca inteira, frase por frase");
  await page.locator(".c2-ditado textarea").first().fill(x.fala[x.ditado[0]]);
  await page.locator(".c2-ditado .btn").first().click();
  check((await page.locator(".c2-ditado .c2-retorno.ok").count()) === 1, "ditado certo é reconhecido");

  // Escrita com palavra-alvo.
  await ir(page, "escrever/politicas-1");
  await page.waitForSelector("#texto");
  check((await page.locator("[data-alvo]").count()) === 2, "escrita sugere palavras do banco");
  await page.fill("#texto", "The proposal was watered down in committee. " + "Nobody asked us what we thought about it before the vote took place that day. ".repeat(5));
  check((await page.locator("[data-alvo].usada").count()) === 1, "palavra usada no texto acende");
  await page.click("#concluir");
  const w = (await dados(page)).palavras.find((p) => p.termo === "water down");
  check(w.usos[0]?.texto === "The proposal was watered down in committee.", "concluir registra a frase em que a palavra entrou");
  await page.screenshot({ path: "/tmp/c2-escrita-desk.png" });
  await page.reload();
  await page.waitForSelector("#texto");
  check((await page.inputValue("#texto")).startsWith("The proposal"), "o texto continua lá depois de recarregar");

  // Reescrita: a resposta de cada item passa.
  for (const r of D.REESCRITAS) {
    await ir(page, "reescrever/" + r.id);
    await page.waitForFunction((t) => document.querySelector("h1")?.textContent === t, r.titulo);
    for (const [i, q] of r.itens.entries()) {
      const li = page.locator(".c2-itens > li").nth(i);
      for (const [k, l] of P.lacunas(q.para).filter((y) => y.lacuna).entries()) await li.locator("input").nth(k).fill(l.lacuna[0]);
      await li.locator("button.prim").click();
    }
    await page.waitForSelector("#fim .c2-retorno");
  }
  check((await dados(page)).feitos["reescrever/porto"].acertos === 5, "reescritas aceitam as respostas certas");

  // Fala: grava, ouve e registra o uso falado.
  await ir(page, "falar/politicas-1");
  await page.waitForSelector("#gravar");
  await page.click("#gravar");
  await page.waitForSelector("#chega:not([hidden])");
  await page.waitForTimeout(600);
  await page.click("#chega");
  await page.waitForSelector("audio");
  await page.locator(".c2-dita", { hasText: "water down" }).locator("input").fill("They keep watering down every promise.");
  await page.locator(".c2-dita", { hasText: "water down" }).locator(".btn").click();
  check((await dados(page)).palavras.find((p) => p.termo === "water down").usos.some((u) => u.onde === "fala"), "fala gravada e uso falado registrado");
  await page.screenshot({ path: "/tmp/c2-fala-desk.png", fullPage: true });

  // Levar e trazer.
  await ir(page, "ajustes");
  await page.waitForSelector("#abrir", { state: "attached" });
  const antes = await dados(page);
  const [baixado] = await Promise.all([page.waitForEvent("download"), page.click("#baixar")]);
  const arquivo = await baixado.path();
  await page.evaluate(() => localStorage.removeItem("calu-c2-pessoal"));
  await page.setInputFiles("#abrir", { name: "c2.json", mimeType: "application/json", buffer: readFileSync(arquivo) });
  await page.click("#trocar");
  check(JSON.stringify((await dados(page)).palavras) === JSON.stringify(antes.palavras), "baixar e abrir devolve as mesmas palavras");
  await ir(page, "inicio"); await page.waitForTimeout(100); await page.screenshot({ path: "/tmp/c2-inicio-desk.png" });
});

await browser.close();
server.kill();
console.log(failed ? `${failed} falha(s)` : "tudo certo");
process.exit(failed ? 1 : 0);
