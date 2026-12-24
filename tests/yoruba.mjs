// Teste da área pessoal Yorùbá & Nigeria: só docente entra, navegação, atividade, teclado e progresso salvo.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { prepararSupabase } from "./supabase-mock.mjs";
import { aplicarTom } from "../yoruba/teclado.js";
import { ATIVIDADES, TRILHAS, REFERENCIAS, LEITURA, TIPOS } from "../yoruba/dados.js";
import { HISTORIA } from "../yoruba/historia.js";
const { chromium } = createRequire(import.meta.url)("playwright");

let failed = 0;
const check = (ok, nome) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${nome}`); };

// Teclado: tom vai para a letra anterior, inclusive em letras com ponto embaixo.
const tom = (t, s) => aplicarTom(s, s.length, t)?.texto;
check(tom("\u0301", "e") === "é", "teclado: e + alto = é");
check(tom("\u0301", "ẹ") === "ẹ\u0301".normalize("NFC"), "teclado: ẹ + alto = ẹ́");
check(tom("\u0300", "ọ\u0301".normalize("NFC")) === "ọ\u0300".normalize("NFC"), "teclado: troca alto por baixo em ọ");
check(tom("\u0301", "é") === "e", "teclado: mesmo tom de novo tira o tom");
check(tom("\u0301", "n") === "ń", "teclado: n leva tom (ń)");
check(aplicarTom("ṣ", 1, "\u0301") === null, "teclado: consoante sem tom é recusada");

// Trilha 1: cada tema tem atividade, e todo passo aponta para fontes que existem.
const daTrilha = ATIVIDADES.filter((a) => a.trilha === "historia");
check(TRILHAS[0].conteudos.every((c) => daTrilha.some((a) => a.titulo === c && HISTORIA[a.id])), "trilha 1: os 7 temas têm atividade");
const semFonte = [];
for (const [id, passos] of Object.entries(HISTORIA)) passos.forEach((p, i) => {
  const partes = p.blocos || (p.tipo === "reflexao" ? [] : [p]);
  for (const x of partes) if (!x.fontes?.length || x.fontes.some((f) => !REFERENCIAS[f]) || (x.tipoInfo && !TIPOS[x.tipoInfo])) semFonte.push(`${id}/${i}`);
});
check(semFonte.length === 0, "trilha 1: toda informação tem fonte cadastrada " + semFonte.join(" "));

check(Object.values(REFERENCIAS).every((r) => !r.leitura || LEITURA[r.leitura]), "fontes: todo aviso de leitura existe");

// A página não aparece para estudantes no build.
check(!readFileSync("dist/index.html", "utf8").includes("yoruba"), "página inicial da apostila não tem link para a área");

const PORT = 4181;
const base = `http://localhost:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const browser = await chromium.launch();

async function cenario(opts, viewport, fn) {
  const context = await browser.newContext({ viewport });
  await prepararSupabase(context, opts);
  const page = await context.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  try { await fn(page); } finally { if (erros.length) check(false, "erros de JS: " + erros.join(" | ")); await context.close(); }
}
const DESK = { width: 1366, height: 900 };
const CEL = { width: 390, height: 844 };

await cenario({}, CEL, async (page) => {
  await page.goto(base + "/yoruba.html");
  await page.waitForURL(/entrar\.html/);
  check(true, "sem login: área manda para entrar.html");
});

await cenario({ email: "aluna@gmail.com", situacao: "estudante" }, CEL, async (page) => {
  await page.goto(base + "/yoruba.html");
  await page.waitForURL(/entrar\.html\?motivo=so-docente/);
  check(true, "estudante não abre a área Yorùbá");
  await page.goto(base + "/");
  await page.waitForSelector("#path .ap-card");
  check((await page.locator("a[href*='yoruba']").count()) === 0, "estudante não vê link para a área na apostila");
});

await cenario({ email: "calu@gmail.com", situacao: "docente" }, DESK, async (page) => {
  await page.goto(base + "/docente.html");
  await page.waitForSelector("a[href='yoruba.html']");
  await page.click("a[href='yoruba.html']");
  await page.waitForSelector("#trilhas .yo-card");
  check((await page.locator("h1").innerText()) === "Yorùbá & Nigeria", "título com diacríticos");
  check((await page.locator(".yo-sub").innerText()).includes("Uma língua. Muitas maneiras de conhecer um mundo."), "subtítulo");
  check((await page.locator("#trilhas .yo-card").count()) === 5, "cinco trilhas em cards");
  check(await page.locator(".yo-lado").isVisible() && (await page.locator(".yo-lado").boundingBox()).height > 800, "menu lateral fixo no computador");
  await page.screenshot({ path: "/tmp/yo-inicio.png" });

  await page.click("#nav a[href='#trilha/lingua']");
  await page.waitForSelector(".aviso");
  check((await page.locator(".aviso").innerText()).includes("não a língua do país inteiro"), "trilha 5 avisa que yorùbá não é a Nigéria toda");

  await page.click("#nav a[href='#inicio']");
  await page.click("a[href='#atividade/boas-vindas']");
  await page.waitForSelector(".yo-opcao");
  await page.click("#avancar");
  check((await page.locator("#avancar").innerText()).includes("Responda"), "não avança sem responder");
  await page.click(".yo-opcao[data-i='0']");
  check((await page.locator(".yo-retorno").innerText()).includes("Não foi dessa vez") && (await page.locator(".yo-opcao.certa").innerText()) === "Mais de 500", "resposta errada mostra a certa e explica");
  await page.click("#avancar");
  await page.waitForSelector(".yo-bloco");
  check((await page.locator(".yo-bloco .yo-tag").first().innerText()).toLowerCase().includes("fato documentado"), "texto marca o tipo de informação");
  check((await page.locator("#fontesPasso a").count()) >= 1, "painel lateral mostra fontes");

  // Retomar: sai no passo 2 e volta pelo início.
  await page.goto(base + "/yoruba.html#inicio");
  await page.waitForSelector(".yo-card.destaque");
  check((await page.locator(".yo-sec").first().innerText()).includes("Continuar"), "início oferece continuar de onde parou");
  await page.click(".yo-card.destaque");
  await page.waitForSelector(".yo-bloco");
  check(page.url().endsWith("#atividade/boas-vindas/1"), "continuar volta ao passo certo");
  await page.click("#avancar");

  // Associação
  await page.waitForSelector("[data-a]");
  await page.click("[data-a='Hausa']"); await page.click("[data-b='Sudeste']");
  check((await page.locator(".yo-retorno").innerText()).includes("Ainda não"), "associação errada explica");
  for (const [a, b] of [["Hausa", "Norte"], ["Yorùbá", "Sudoeste"], ["Igbo", "Sudeste"], ["Pidgin nigeriano", "Várias regiões, como língua de contato"]]) {
    await page.click(`[data-a='${a}']`); await page.click(`[data-b='${b}']`);
  }
  check((await page.locator(".ligado").count()) === 8, "associação completa");
  await page.click("#avancar");
  await page.waitForSelector(".yo-bloco");
  check((await page.locator(".yo-bloco[data-tipo='oral']").count()) === 1 && (await page.locator(".yo-bloco[data-tipo='academica']").count()) === 1, "separa tradição oral e interpretação acadêmica");
  await page.click("#avancar");

  // Verdadeiro ou falso
  await page.waitForSelector(".yo-vf");
  for (let i = 0; i < 5; i++) await page.click(`.yo-vf [data-i='${i}'][data-v='false']`);
  check((await page.locator(".yo-vf .yo-retorno").count()) === 5, "V/F explica cada item");
  await page.click("#avancar");

  // Reflexão com teclado
  await page.waitForSelector("#reflexao");
  await page.click("#reflexao");
  await page.keyboard.type("Ol");
  await page.click(".yo-teclado button[title='Inserir ọ']");
  await page.click(".yo-teclado button[title='Tom alto na letra anterior']");
  const v = await page.inputValue("#reflexao");
  check(v === "Olọ\u0301".normalize("NFC"), "teclado escreve ọ́ no campo");
  await page.waitForTimeout(600);
  await page.reload();
  await page.waitForSelector("#reflexao");
  check((await page.inputValue("#reflexao")) === v, "reflexão fica salva");
  await page.click("#avancar");
  await page.waitForSelector(".yo-pilula.ok");
  check((await page.locator("h1").innerText()) === "Atividade concluída", "atividade concluída");
  check((await page.locator(".yo-leitura .yo-lista li").count()) === 5, "mostra as 5 descobertas");
  await page.screenshot({ path: "/tmp/yo-fim.png" });

  const dados = await page.evaluate(() => JSON.parse(localStorage.getItem("calu-yo-progresso")));
  check(dados.atividades["boas-vindas"].concluida && dados.conquistas.length === 1, "progresso salvo no navegador");
  const chaves = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("calu-")));
  check(chaves.every((k) => k === "calu-yo-progresso" || k === "calu-acesso"), "não grava em chaves da apostila de inglês");

  await page.click("#nav a[href='#historico']");
  await page.waitForSelector("#descobertas li");
  check((await page.locator("#descobertas li").count()) === 5, "histórico mostra descobertas");
});

// Trilha 1: faz as 7 atividades do começo ao fim, errando uma vez em cada tipo de exercício.
await cenario({ email: "calu@gmail.com", situacao: "docente" }, DESK, async (page) => {
  await page.goto(base + "/yoruba.html#trilha/historia");
  await page.waitForSelector(".yo-grade a.yo-card");
  check((await page.locator(".yo-grade a.yo-card").count()) === 7, "trilha 1: 7 cards abrem atividade");
  check((await page.locator(".yo-card h3 .yo-tom").innerText()) === "Ifẹ̀", "título com ẹ̀ usa a fonte que posiciona o tom");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "/tmp/yo-trilha1.png", fullPage: true });
  for (const [id, passos] of Object.entries(HISTORIA)) {
    await page.goto(base + `/yoruba.html#atividade/${id}/0`);
    for (const [i, p] of passos.entries()) {
      await page.waitForFunction((t) => document.querySelector("#vista h1")?.textContent === t, p.titulo);
      if (p.tipo === "estimativa") await page.click(`.yo-opcao[data-i='${p.certa}']`);
      if (p.tipo === "associar") {
        await page.click(`[data-a="${p.pares[0].a}"]`); await page.click(`[data-b="${p.pares[1].b}"]`);
        if (!(await page.locator(".yo-retorno").innerText()).includes("Ainda não")) check(false, `${id}: associação errada não explica`);
        for (const x of p.pares) { await page.click(`[data-a="${x.a}"]`); await page.click(`[data-b="${x.b}"]`); }
      }
      if (p.tipo === "ordenar") {
        await page.click("[data-o='1']");
        if (!(await page.locator(".yo-retorno").innerText()).includes("Ainda não")) check(false, `${id}: ordem errada não explica`);
        for (let k = 0; k < p.itens.length; k++) await page.click(`[data-o='${k}']`);
        if ((await page.locator(".yo-linha li").count()) !== p.itens.length) check(false, `${id}: linha do tempo incompleta`);
      }
      if (p.tipo === "vf") for (const [k, it] of p.itens.entries()) await page.click(`[data-i='${k}'][data-v='${it.certo}']`);
      if (p.tipo === "classificar") for (const [k, it] of p.itens.entries()) await page.click(`[data-i='${k}'][data-k='${k === 0 ? (it.certa + 1) % p.categorias.length : it.certa}']`);
      if (id === "historia-diaspora" && i === 1) {
        check((await page.locator("#fontesPasso .yo-conferir").count()) === 3 && (await page.locator(".yo-retorno").innerText()).includes("“Aku” ainda está a conferir"), "fontes não lidas na íntegra aparecem sinalizadas, e Aku também");
        await page.screenshot({ path: "/tmp/yo-conferir.png", fullPage: true });
      }
      if (id === "historia-povos") await page.screenshot({ path: `/tmp/yo-povos-${i}.png`, fullPage: true });
      await page.click("#avancar");
    }
    await page.waitForFunction(() => document.querySelector("#vista h1")?.textContent === "Atividade concluída");
    check((await page.locator(".yo-leitura .yo-lista li").count()) === passos.filter((p) => p.descoberta).length, `${id}: concluída, com as descobertas`);
  }
  await page.goto(base + "/yoruba.html#inicio");
  await page.waitForSelector("#trilhas");
  check((await page.locator("[data-trilha='historia'] .meta").innerText()).includes("7 de 7 concluídas"), "início mostra o andamento da trilha 1");
});

await cenario({ email: "calu@gmail.com", situacao: "docente" }, CEL, async (page) => {
  for (const id of ["historia-povos/2", "historia-povos/3", "historia-politica/2", "historia-religioes/2"]) {
    await page.goto(base + "/yoruba.html#atividade/" + id);
    await page.reload();
    await page.waitForSelector("#corpo button");
    check(!(await page.evaluate(() => document.body.scrollWidth > window.innerWidth + 1)), `celular: ${id} cabe na tela`);
    await page.screenshot({ path: `/tmp/yo-cel-${id.replace("/", "-")}.png`, fullPage: true });
  }
});

await cenario({ email: "calu@gmail.com", situacao: "docente" }, CEL, async (page) => {
  await page.goto(base + "/yoruba.html");
  await page.waitForSelector("#trilhas .yo-card");
  const overflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth + 1);
  check(!overflow, "celular: sem rolagem horizontal da página");
  await page.screenshot({ path: "/tmp/yo-cel.png" });
  await page.goto(base + "/yoruba.html#atividade/boas-vindas/2");
  await page.waitForSelector("[data-a]");
  const ov2 = await page.evaluate(() => document.body.scrollWidth > window.innerWidth + 1);
  check(!ov2, "celular: atividade cabe na tela");
  await page.screenshot({ path: "/tmp/yo-cel-ativ.png", fullPage: true });
});

await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
