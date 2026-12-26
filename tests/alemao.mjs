// Teste do workbook pessoal de alemão: regras de conteúdo, acesso só docente, três modos, escrita, glossário e progresso.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { prepararSupabase } from "./supabase-mock.mjs";
import { validar, comparar, motivo, lacunas, semChaves, validarSituacoes } from "../alemao/texto.js";
import { conferir } from "../alemao/conferir.js";
import { lerLinhas, jogadaKim } from "../alemao/situacoes.js";
import { proximoMicro, completar, escolherItens } from "../alemao/estado.js";
const { chromium } = createRequire(import.meta.url)("playwright");

let failed = 0;
const check = (ok, nome) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${nome}`); };
const json = (f) => JSON.parse(readFileSync(new URL(`../alemao/dados/${f}.json`, import.meta.url), "utf8"));
const glossario = json("glossario"), unidade = json("identidade-6m"), estantes = json("estantes"), treino = json("genero-casos"), situacoes = json("situacoes");

// ---------- conteúdo e funções puras ----------
const problemas = validar({ glossario, unidade, estantes, treino });
check(problemas.length === 0, "conteúdo segue as regras" + (problemas.length ? ": " + problemas.join(" | ") : ""));
const chunksTodos = unidade.estacoes.flatMap((e) => e.chunks.map((c) => c.id));
const destinos = new Set([...unidade.estacoes.map((e) => "#estacao/" + e.id), ...chunksTodos.map((c) => "#sessao/micro/" + c), ...treino.licoes.map((l) => "#treino/" + l.id), "#estante/linguagem-neutra", "#estante/queer-identidade"]);
const probSit = validarSituacoes(situacoes, glossario, (h) => destinos.has(h));
check(probSit.length === 0, "situações completas, com tradução em toda linha e links que existem" + (probSit.length ? ": " + probSit.join(" | ") : ""));
const quebrado = structuredClone({ glossario, unidade, estantes, treino });
delete quebrado.glossario.entradas[0].artigo;
delete quebrado.estantes.girias[0].risco_de_cringe;
check(validar(quebrado).some((e) => e.includes("sem artigo")) && validar(quebrado).some((e) => e.includes("cringe")), "validador pega substantivo sem artigo e gíria incompleta");
check(comparar("Jahren", ["Jahren"]).ok && comparar("jahren", ["Jahren"]).nota, "maiúscula esquecida vale com aviso");
check(comparar("hoere", ["höre"]).nota && !comparar("hore", ["höre"]).ok, "oe vale por ö, o sozinho não");
check(motivo("Der", "den", { der: "x" }) === "x", "explicação do erro ignora maiúscula");
check(lacunas("Ich {baue} eine Schule {auf}.").filter((p) => p.lacuna).length === 2, "uma lacuna por palavra");
const em = (n, rever) => ({ rever, ultima: `2026-01-0${n}` });
check(proximoMicro(["a", "b", "c"], {}) === "a", "fila: começa pelo primeiro");
check(proximoMicro(["a", "b", "c"], { a: em(1, true), b: em(2, false) }) === "a", "fila: erro volta antes dos novos");
check(proximoMicro(["a", "b", "c"], { a: em(1, true) }) === "b", "fila: não repete na hora o que acabou de errar");
check(escolherItens(["a", "b", "c", "d"], 2, { a: em(1, false), b: em(2, true), c: em(3, false) }).sort().join() === "b,d", "treino: errados e novos entram antes dos já certos");
check(completar({ v: 9 }) === null && completar({ v: 1, itens: [] }).itens.constructor === Object, "arquivo estranho não quebra o progresso");
check(!readFileSync("dist/index.html", "utf8").includes("alemao"), "página inicial da apostila não tem link para a área");

// ---------- conferência de frases ----------
const entrada = Object.fromEntries(glossario.entradas.map((g) => [g.id, g]));
const tipos = (id, t) => conferir(t, entrada[id], glossario.entradas).map((x) => x.tipo);
const comErro = [
  ["vorbereiten", "Ich vorbereite den Unterricht."], ["vorbereiten", "Du bereite den Unterricht vor."], ["vorbereiten", "Ich bereite der Unterricht vor."],
  ["vorbereiten", "Morgen ich bereite den Unterricht vor."], ["vorbereiten", "Ich möchte den Unterricht vorbereite."], ["vorbereiten", "Weil ich bereite den Unterricht vor."],
  ["vorbereiten", "Ich habe den Unterricht vorgebereitet."], ["vorstellen", "Ich habe mich gevorstellt."], ["unterrichten", "Ich unterrichten Englisch."],
  ["schule", "Ich habe ein Schule."], ["schule", "Ich komme aus die Schule."], ["schule", "Ich leite eine schule."], ["buch", "Ich lese eine Buch."], ["weg", "Das ist für der Weg."],
];
const passaram = comErro.filter(([id, t]) => !tipos(id, t).includes("erro")).map(([, t]) => t);
check(passaram.length === 0, "conferência pega os erros que promete pegar" + (passaram.length ? ": " + passaram.join(" | ") : ""));
// Toda frase alemã do workbook é certa. Se alguma virar "erro", a conferência está inventando.
const certas = new Set(["Ist das Schule?", "Er ist weg.", "Seit ein paar Jahren lerne ich Deutsch.", "Wenn ich den Unterricht vorbereite, höre ich Musik.", "Ich helfe der Schule.", "Ich habe den Unterricht vorzubereiten.",
  "Er habe den Weg gefunden, sagt sie.", "Weil ich lerne und arbeite, habe ich keine Zeit.", "Ob ich lerne oder arbeite, ist egal.", "Das Buch, das Schule macht, ist gut.", "Ich will, dass du vorbereitest, was wir besprechen.",
  "Ich fange mit dem Buch an und höre Musik.", "Von den Jahren in Berlin erzähle ich gern.", "Du hast der Person geholfen.", "Weil ich lerne, bin ich müde."]);
const juntar = (o, k) => {
  if (typeof o === "string") { if (/^(exemplo|exemplo2|frase|de|umgang|standard|praesens|nebensatz|perfekt|modelos|paragrafos)$/.test(k)) certas.add(semChaves(o).replace(/\[\[[^\]|]*\|/g, "").replace(/[[\]]/g, "")); }
  else if (Array.isArray(o)) o.forEach((x) => juntar(x, k));
  else if (o) for (const [a, b] of Object.entries(o)) juntar(b, a);
};
for (const f of [glossario, unidade, estantes, treino]) juntar(f, "");
// Nas transcrições, uma frase pode ocupar duas linhas. Aqui elas voltam a ser uma só.
for (const x of situacoes.situacoes) for (const l of [x.dialogo.map((y) => y.de).join("\n"), x.texto.linhas.map((y) => y.de).join(" ")]) for (const t of l.split("\n")) certas.add(t);
const inventados = new Set();
for (const t of certas) for (const g of glossario.entradas) for (const x of conferir(t, g, glossario.entradas)) if (x.tipo === "erro") inventados.add(`${t} => ${x.texto}`);
check(certas.size > 200 && inventados.size === 0, `nenhum erro inventado em ${certas.size} frases certas` + (inventados.size ? ": " + [...inventados].join(" | ") : ""));
check(tipos("vorbereiten", "Ich bereite den Unterricht.").join() === "olhe" && tipos("schule", "Der Schule ist groß.").join() === "olhe", "na dúvida, pede para olhar em vez de corrigir");
check(completar({ v: 1, frases: { x: "a", y: [{ id: "1", texto: "b" }, null] } }).frases.y.length === 1, "frases importadas são filtradas");

// ---------- navegador ----------
const PORT = 4185;
const base = `http://localhost:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const browser = await chromium.launch();
const CEL = { width: 390, height: 844 };
const DESK = { width: 1366, height: 900 };

async function cenario(opts, viewport, fn) {
  const context = await browser.newContext({ viewport });
  context.setDefaultTimeout(8000);
  await prepararSupabase(context, opts);
  const page = await context.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  try { await fn(page); } catch (e) { check(false, e.message); } finally { if (erros.length) check(false, "erros de JS: " + erros.join(" | ")); await context.close(); }
}
const docente = { email: "calu@gmail.com", situacao: "docente" };
const ir = async (page, h) => { await page.goto(`${base}/alemao.html#${h}`); await page.waitForSelector("#vista > *"); };
const progresso = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("calu-de-progresso")));
const cabe = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const respostas = (t) => lacunas(t).filter((p) => p.lacuna).map((p) => p.lacuna[0]);
async function preencher(alvo, valores) {
  for (const [i, v] of valores.entries()) await alvo.locator("input").nth(i).fill(v);
  await alvo.locator("button[type=submit]").click();
}

await cenario({}, CEL, async (page) => {
  await page.goto(base + "/alemao.html");
  await page.waitForURL(/entrar\.html/);
  check(true, "sem login: manda para entrar.html");
});
await cenario({ email: "estudante@gmail.com", situacao: "estudante" }, CEL, async (page) => {
  await page.goto(base + "/alemao.html");
  await page.waitForURL(/entrar\.html\?motivo=so-docente/);
  check(true, "estudante não abre o workbook de alemão");
});

await cenario(docente, CEL, async (page) => {
  await page.goto(base + "/docente.html");
  await page.click("a[href='alemao.html']");
  await page.waitForSelector(".de-modo");
  check((await page.locator(".de-agora").count()) === 1 && (await page.locator("a[href^='#situacao/']").count()) === situacoes.situacoes.length, "início abre com a próxima situação e lista as outras");
  check((await page.locator(".de-modo").count()) === 3, "início pergunta o tempo e mostra três modos");
  check(await cabe(page), "celular: início cabe na tela");
  await page.screenshot({ path: "/tmp/de-inicio-cel.png", fullPage: true });

  // Micro inteiro, com erro no caminho.
  await page.click("[data-modo=micro]");
  await page.waitForSelector(".de-grande");
  check((await page.locator(".de-ficha .de-art").innerText()) === "der", "chunk mostra o artigo colado");
  await page.click("#seguir");
  await page.click(".de-opcao[data-v='die']");
  check((await page.locator(".de-retorno").innerText()).includes("chunk") && await page.locator("#seguir").isHidden(), "gênero errado explica e deixa tentar de novo");
  await page.click(".de-opcao[data-v='der']");
  await page.reload();
  await page.waitForSelector(".de-opcao");
  check(true, "recarregar volta ao mesmo passo");
  await page.click(".de-opcao[data-v='der']");
  await page.click("#seguir");
  await preencher(page.locator("#corpo"), ["Meine"]);
  check((await page.locator(".de-retorno").innerText()).includes("Meine combina com die"), "cloze explica o erro digitado");
  await page.screenshot({ path: "/tmp/de-cloze-cel.png" });
  await preencher(page.locator("#corpo"), ["Mein"]);
  await page.click("#seguir");
  check((await page.locator("h1").innerText()) === "Feito", "micro concluído");
  const d = await progresso(page);
  check(d.itens["micro/name"].rever === true && d.glossario.name === "vista" && d.sessao === null, "erro volta para a fila e a palavra entra no glossário");
});

// Todos os micros têm caminho até o fim com a resposta certa.
await cenario(docente, DESK, async (page) => {
  let ok = 0;
  const lista = unidade.estacoes.flatMap((e) => e.chunks);
  for (const c of lista) {
    const g = glossario.entradas.find((x) => x.id === c.glossario);
    await ir(page, "sessao/micro/" + c.id);
    await page.waitForFunction((t) => document.querySelector(".de-grande")?.textContent === t, c.chunk);
    await page.click("#seguir");
    await page.click(`.de-opcao[data-v="${c.checagem.tipo === "genero" ? g.artigo : c.checagem.certa}"]`);
    await page.click("#seguir");
    await preencher(page.locator("#corpo"), respostas(c.cloze.texto));
    await page.click("#seguir");
    if ((await progresso(page)).itens["micro/" + c.id]?.certoDePrimeira) ok++;
  }
  check(ok === lista.length, `${ok} de ${lista.length} micros vão até o fim`);

  ok = 0;
  for (const e of unidade.estacoes) {
    const { cena, montagem, ditado } = e.janela;
    await ir(page, "sessao/janela/" + e.id);
    await page.waitForFunction((t) => document.querySelector(".de-falas p")?.textContent === t, cena.falas[0].de);
    for (const [i, q] of cena.perguntas.entries()) await page.locator(".de-perguntas .card").nth(i).locator(`[data-v="${q.certa}"]`).click();
    await page.click("#seguir");
    for (const [i, m] of montagem.entries()) {
      const card = page.locator("#corpo > .card").nth(i);
      for (const p of m.ordens[0].slice(0, -1).split(" ")) await card.locator(".de-pecas button:enabled").getByText(p, { exact: true }).first().click();
    }
    await page.click("#seguir");
    let n = 0;
    for (const id of ditado) for (const k of ["praesens", "nebensatz", "perfekt"])
      await preencher(page.locator(".de-ditado form").nth(n++), respostas(glossario.entradas.find((g) => g.id === id).separavel[k]));
    if (e.id === "wer-ich-bin") await page.screenshot({ path: "/tmp/de-ditado.png", fullPage: true });
    await page.click("#seguir");
    if ((await progresso(page)).itens["janela/" + e.id]?.certoDePrimeira) ok++;
  }
  check(ok === unidade.estacoes.length, `${ok} de ${unidade.estacoes.length} janelas vão até o fim`);

  ok = 0;
  for (const e of unidade.estacoes) {
    await ir(page, "sessao/escrita/" + e.id);
    await page.waitForFunction((t) => document.querySelector(".de-pergunta")?.textContent === t, e.escrita.tarefa);
    await page.fill("#escrita", e.escrita.modelos[0]);
    await page.click("#conferir");
    if ((await page.locator(".de-checagens .nao").count()) === 0 && (await page.locator("#modelo details").count()) === 0) ok++;
  }
  check(ok === unidade.estacoes.length, "escrita: modelos passam na conferência e nada de gabarito sem as dicas");
});

await cenario(docente, CEL, async (page) => {
  await ir(page, "sessao/escrita/wer-ich-bin");
  await page.fill("#escrita", "Mein Name ist Calú und tschüs");
  await page.click("#conferir");
  check((await page.locator(".de-checagens .nao").count()) === 2, "conferência aponta o que falta");
  for (let i = 1; i <= 3; i++) { await page.click("#dica"); check((await page.locator(".de-nivel").count()) === i, `dica ${i} abre sozinha`); }
  check((await page.locator("#modelo details").count()) === 1 && await page.locator("#dica").isHidden(), "modelo só depois das três dicas e de uma tentativa");
  await page.evaluate(() => { const ev = new ClipboardEvent("paste", { bubbles: true, cancelable: true }); window.colou = !document.querySelector("#escrita").dispatchEvent(ev); });
  check(await page.evaluate(() => window.colou), "colar fica bloqueado na escrita");
  await page.screenshot({ path: "/tmp/de-escrita-cel.png", fullPage: true });
  await page.reload();
  await page.waitForSelector("#escrita");
  check((await page.inputValue("#escrita")).startsWith("Mein Name") && (await page.locator(".de-nivel").count()) === 3, "texto e dicas ficam salvos");
  check(await cabe(page), "celular: escrita cabe na tela");
});

// Fim de semana + preferência de linguagem neutra.
await cenario(docente, CEL, async (page) => {
  await ir(page, "estante/linguagem-neutra");
  check((await page.locator(".lead").innerText()).includes("Não existe uma regra oficial única"), "linguagem neutra avisa que não há regra única");
  await page.check("input[value=inklusivum]");
  await page.screenshot({ path: "/tmp/de-neutra-cel.png", fullPage: true });
  await ir(page, "sessao/fds/das-bin-ich");
  await page.waitForSelector(".de-roteiro");
  check((await page.locator(".de-roteiro").innerText()).includes("Lehrere"), "roteiro usa a forma escolhida");
  await page.click("#tele");
  check((await page.locator(".de-tele").count()) === 0, "teleprompter espera os campos");
  for (const [i, v] of ["einer Stadt am Meer", "lebendig", "Deutsch"].entries()) await page.locator(".de-roteiro input").nth(i).fill(v);
  await page.click("#tele");
  await page.waitForSelector(".de-tele[open]");
  const tele = await page.locator(".de-tele-texto").innerText();
  check(tele.includes("Mein Unterricht ist lebendig.") && !/[[<]/.test(tele), "teleprompter junta a fala inteira");
  await page.screenshot({ path: "/tmp/de-tele.png" });
  await page.click("#fechar");
  await page.click("#seguir");
  await page.locator("[data-nota=faengt]").first().click();
  check((await page.locator("[data-nota=faengt].ativa").count()) === 2, "leitura acende as duas partes do verbo separável");
  await page.screenshot({ path: "/tmp/de-leitura.png" });
  for (let i = 0; i < 3; i++) await page.locator(".de-perguntas .card").nth(i).locator("[data-v='0']").click();
  await page.click("#seguir");
  check((await page.locator(".de-ancoras li").count()) === 4 && (await page.locator("#corpo .card").count()) === 3, "shadowing tem três camadas");
  check(await cabe(page), "celular: shadowing cabe na tela");
  await page.click("#seguir");
  check(!!(await progresso(page)).itens["fds/das-bin-ich"], "fim de semana concluído");
  await ir(page, "sessao/fds/arbeit-und-welt");
  await page.waitForFunction(() => document.querySelector(".de-roteiro")?.textContent.includes("Heute"));
  await page.click("#pular"); await page.click("#pular");
  check((await page.locator(".de-klang li").count()) === 4, "trecho de Rilke em quatro respirações");
  await page.screenshot({ path: "/tmp/de-shadow.png", fullPage: true });
  await page.click("#seguir");
  check((await page.locator("h1").innerText()) === "Fica para depois" && !(await progresso(page)).itens["fds/arbeit-und-welt"], "pular não conta como feito");
});

// Dica de trennbares Verb e módulo de gênero e casos.
await cenario(docente, CEL, async (page) => {
  await ir(page, "sessao/micro/vorstellen");
  await page.waitForSelector(".de-trennbar");
  const dica = await page.locator(".de-trennbar").innerText();
  check(/Trennbares Verb/.test(dica) && dica.includes("vor + stellen = vorstellen") && dica.includes("Ich möchte mich vorstellen."), "chunk separável explica o trennbares Verb");
  check((await page.locator(".de-chunk .de-frase .de-prefixo").allInnerTexts()).join() === "stelle,vor", "as duas partes do verbo aparecem destacadas na frase");
  await page.screenshot({ path: "/tmp/de-trennbar.png", fullPage: true });
  await ir(page, "sessao/micro/uebersetzen");
  await page.waitForFunction(() => document.querySelector(".de-grande")?.textContent.includes("übersetzen"));
  check((await page.locator(".de-trennbar").count()) === 0 && (await page.locator(".de-ficha").innerText()).includes("Não."), "übersetzen avisa que não separa");
  await ir(page, "inicio");
  await page.click("#nav a[href='#treino']");
  await page.waitForFunction(() => document.querySelectorAll("a[href^='#treino/']").length > 1);
  for (const l of treino.licoes) {
    await page.goto(`${base}/alemao.html#treino/${l.id}`);
    await page.waitForFunction((t) => document.querySelector("h1")?.textContent === t, l.titulo);
    if (!(await cabe(page))) check(false, `celular: ${l.id} não cabe na tela`);
    if (l.id === "quatro-casos" || l.id === "dativ") await page.screenshot({ path: `/tmp/de-${l.id}.png`, fullPage: true });
  }
  check((await page.locator(".de-tabela").first().locator("tbody tr").count()) === 4, "tabela inteira tem os quatro casos");
});
await cenario(docente, DESK, async (page) => {
  const palavras = Object.fromEntries(treino.palavras.map((p) => { const g = glossario.entradas.find((x) => x.id === p.glossario) || p; return [g.palavra, g.artigo]; }));
  const itens = treino.licoes.flatMap((l) => l.itens || []);
  let errou = null;
  const responder = async () => {
    const cloze = page.locator("#item form");
    if (await cloze.count()) {
      const pt = await page.locator("#item .muted").first().innerText();
      const ini = (await cloze.locator(".de-frase").innerText()).trim();
      const x = itens.find((i) => i.texto && i.pt === pt && i.texto.replace(/\{[^}]+\}/g, "").replace(/\s+/g, " ").trim() === ini.replace(/\s+/g, " ").trim());
      return preencher(cloze, respostas(x.texto));
    }
    const p = await page.locator("#item .de-frase").innerText();
    if (await page.locator("#item [data-v='der']").count()) {
      const certo = palavras[p.replace("___", "").trim()];
      if (!errou) { errou = p.replace("___", "").trim(); await page.click(`#item [data-v='${certo === "der" ? "die" : "der"}']`); }
      return page.click(`#item [data-v='${certo}']`);
    }
    const marca = await page.locator("#item mark").innerText();
    return page.click(`#item [data-v='${itens.find((i) => i.frase?.replace(/[[\]]/g, "") === p && i.frase.includes(`[${marca}]`)).certa}']`);
  };
  let ok = 0;
  for (const l of treino.licoes) {
    await ir(page, "sessao/treino/" + l.id);
    await page.waitForSelector("#item");
    for (let i = 1; i <= 10; i++) {
      await page.waitForFunction((n) => document.querySelector("#conta")?.textContent === `${n} de 10`, i);
      if (l.id === "genero" && i === 1) await page.screenshot({ path: "/tmp/de-treino.png" });
      await responder();
      if (i < 10) await page.click("#proxima");
    }
    await page.click("#seguir");
    if ((await progresso(page)).itens["treino/" + l.id]) ok++;
  }
  check(ok === treino.licoes.length, `${ok} de ${treino.licoes.length} lições de gênero e casos vão até o fim`);
  const rever = Object.entries((await progresso(page)).itens).filter(([k, v]) => k.startsWith("genero/") && v.rever);
  check(rever.length === 1, "só a palavra errada fica marcada para rever");
});

// Glossário, estantes e ajustes.
await cenario(docente, DESK, async (page) => {
  await ir(page, "glossario");
  check((await page.locator("#lista > li").count()) === glossario.entradas.length, "glossário lista tudo");
  await page.fill("#busca", "gespraech");
  check((await page.locator("#lista > li").count()) === 1, "busca sem trema acha das Gespräch");
  await page.click("[data-uso=gespraech]");
  check((await progresso(page)).glossario.gespraech === "ativa", "marca palavra em uso");
  await page.fill("#busca", "");
  await page.selectOption("#genero", "separavel");
  check((await page.locator("#lista > li").count()) === glossario.entradas.filter((g) => g.separavel).length, "filtra verbos separáveis");
  await page.click("#nova summary");
  await page.selectOption("[name=artigo]", "der");
  await page.fill("[name=palavra]", "<b>Kaffee</b>"); await page.fill("[name=pt]", "café"); await page.fill("[name=exemplo]", "Der Kaffee ist gut.");
  await page.click("#form button");
  check((await page.locator(".de-verbete b").count()) === 0 && (await page.locator("[data-tirar]").count()) === 1, "palavra própria entra com artigo e sem virar HTML");
  // A palavra acima foi salva sem tradução do exemplo, como as que já existiam antes deste campo.
  const minha = (await progresso(page)).palavras[0];
  await page.click(`[data-uso="${minha.id}"]`);
  await page.click("[data-editar]");
  check((await page.inputValue("[name=exemplo]")) === "Der Kaffee ist gut." && (await page.inputValue("[name=artigo]")) === "der", "editar abre com o que já estava salvo");
  await page.screenshot({ path: "/tmp/de-editar.png" });
  await page.fill("[name=exemplo_pt]", "O café está bom.");
  await page.click("#guardar");
  const depois = await progresso(page);
  check(depois.palavras.length === 1 && depois.palavras[0].id === minha.id && depois.palavras[0].palavra === minha.palavra && depois.palavras[0].exemplo_pt === "O café está bom." && depois.glossario[minha.id] === "ativa", "tradução entra na mesma palavra e o “em uso” continua");
  check((await page.locator("#g-" + minha.id).innerText()).includes("O café está bom."), "tradução aparece na lista");
  await page.click("[data-editar]");
  await page.click("#cancelar");
  check((await page.inputValue("[name=palavra]")) === "" && (await progresso(page)).palavras.length === 1, "cancelar não muda nada");
  await page.click("#nova summary");
  await page.selectOption("[name=artigo]", "outro");
  await page.fill("[name=palavra]", "gemütlich"); await page.fill("[name=pt]", "aconchegante"); await page.fill("[name=exemplo]", "Das ist gemütlich."); await page.fill("[name=exemplo_pt]", "Isso é aconchegante.");
  await page.click("#guardar");
  check((await progresso(page)).palavras[1]?.exemplo_pt === "Isso é aconchegante.", "palavra nova já entra com tradução do exemplo");
  await page.screenshot({ path: "/tmp/de-glossario.png" });

  await ir(page, "estante/radar-girias-memes");
  await page.waitForSelector("#girias");
  const n = await page.locator("#girias > li").count();
  check(n === estantes.girias.length && (await page.locator("#girias .de-ficha > div").count()) === n * 4, "toda gíria mostra ano, registro, risco e onde não usar");
  await page.screenshot({ path: "/tmp/de-girias.png" });
  await ir(page, "estante/queer-identidade");
  await page.waitForFunction(() => document.querySelector("h1").textContent.includes("Queer"));
  check((await page.locator(".de-gloss > li").count()) === estantes.queer.length, "estante queer completa");

  await ir(page, "ajustes");
  await page.waitForSelector("#abrir");
  const antes = JSON.stringify(await progresso(page));
  await page.setInputFiles("#abrir", { name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await page.waitForFunction(() => document.querySelector("#msg").textContent.includes("Nada mudou"));
  check(JSON.stringify(await progresso(page)) === antes, "arquivo errado não apaga nada");
  const [baixado] = await Promise.all([page.waitForEvent("download"), page.click("#baixar")]);
  const copia = await baixado.path();
  await page.evaluate(() => localStorage.removeItem("calu-de-progresso"));
  await page.setInputFiles("#abrir", { name: "p.json", mimeType: "application/json", buffer: readFileSync(copia) });
  await page.click("#trocar");
  check((await progresso(page)).glossario.gespraech === "ativa", "progresso baixado abre de novo");

  const chaves = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("calu-")));
  check(chaves.every((k) => k === "calu-de-progresso" || k === "calu-acesso"), "não grava em chaves de outras áreas");
  await ir(page, "%E0%A4%A");
  check((await page.locator(".de-modo").count()) === 3, "endereço quebrado cai no início");
  await page.screenshot({ path: "/tmp/de-inicio-desk.png" });
  await ir(page, "unidade");
  await page.waitForSelector(".de-stems");
  check((await page.locator(".de-stems li").count()) === unidade.stems.length, "começos de frase na unidade");
  await page.screenshot({ path: "/tmp/de-unidade.png", fullPage: true });
});

await cenario(docente, DESK, async (page) => {
  const idC = unidade.estacoes.flatMap((e) => e.chunks).find((c) => c.glossario === "vorbereiten").id;
  await ir(page, "sessao/micro/" + idC);
  await page.waitForSelector(".de-lab textarea");
  check(await page.locator(".de-lab textarea").evaluate((t) => t.getBoundingClientRect().bottom < innerHeight), "no computador, o espaço de teste aparece sem rolar");
  const pedidos = [];
  page.on("request", (r) => pedidos.push(r.url()));
  await page.fill(".de-lab textarea", "Ich vorbereite den <b>Unterricht</b>.");
  await page.press(".de-lab textarea", "Enter");
  await page.waitForSelector(".de-frases .nao");
  const item = page.locator(".de-frases > li").first();
  check((await item.innerText()).includes("Ich bereite … vor") && (await item.innerText()).includes("Não sei"), "chunk: frase errada mostra a regra e o que não foi conferido");
  check((await item.locator(".de-frase b").count()) === 0, "frase digitada não vira HTML");
  await page.screenshot({ path: "/tmp/de-lab.png" });
  await page.click("[data-acao=editar]");
  await page.fill(".de-lab textarea", "Ich bereite den Unterricht vor.");
  await page.click(".de-lab-form .btn >> nth=0");
  await page.waitForFunction(() => !document.querySelector(".de-frases .nao"));
  check((await page.locator(".de-frases > li").count()) === 1 && (await item.innerText()).includes("Não sei dizer se a frase inteira está certa"), "editar confere de novo e nunca diz que a frase inteira está certa");
  check(pedidos.length === 0, "conferir não manda a frase para lugar nenhum");
  await page.reload();
  await page.waitForSelector(".de-frases > li");
  check((await progresso(page)).frases.vorbereiten[0].texto === "Ich bereite den Unterricht vor.", "frase continua guardada depois de recarregar");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.click("[data-acao=copiar]");
  await page.waitForSelector("[data-aviso] a");
  check((await page.evaluate(() => navigator.clipboard.readText())).includes("escreva “não sei”"), "pergunta copiada pede para não inventar");
  await page.setViewportSize(CEL);
  check(await cabe(page), "chunk com espaço de teste cabe no celular");
  await page.screenshot({ path: "/tmp/de-lab-cel.png", fullPage: true });
  await page.setViewportSize(DESK);
  await ir(page, "glossario");
  await page.waitForSelector("#g-vorbereiten [data-lab]");
  check((await page.locator("#g-vorbereiten summary").innerText()).includes("(1)"), "glossário mostra quantas frases a palavra tem");
  await page.click("#g-vorbereiten summary");
  await page.click("#g-vorbereiten [data-acao=remover]");
  check(!(await progresso(page)).frases.vorbereiten, "remover apaga a frase");
  await page.setViewportSize(CEL);
  check(await cabe(page), "espaço de frases cabe no celular");
});

// Voz de mentira: registra o que foi pedido e termina na hora.
const vozFalsa = () => {
  window.falas = [];
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  const s = { getVoices: () => [{ lang: "de-DE", name: "Teste" }], cancel() {}, addEventListener() {}, speak(u) { window.falas.push(u.text); setTimeout(() => u.onend?.(), 10); } };
  Object.defineProperty(window, "speechSynthesis", { value: s });
};
await cenario(docente, DESK, async (page) => {
  await page.addInitScript(vozFalsa);
  const s = situacoes.situacoes.find((x) => x.id === "jogo");
  await ir(page, "situacao/jogo");
  await page.click("text=Entrar na situação");
  await page.click("#seguir");
  await page.click("[data-ouvir]");
  await page.waitForFunction((n) => window.falas.length === n, s.dialogo.length);
  check((await page.evaluate(() => window.falas))[1] === s.dialogo[1].de, "ouvir toca a conversa inteira, na ordem");
  for (const [i, q] of s.perguntas.entries()) await page.locator(".de-perguntas section").nth(i).locator("button", { hasText: q.opcoes[q.certa] }).first().click();
  await page.click("#seguir");
  await page.waitForSelector(".de-linhas");
  check((await page.locator(".de-linhas .de-alemao").count()) === s.dialogo.length && (await page.locator(".de-linhas .de-traducao").count()) === s.dialogo.length, "shadowing mostra alemão e português em toda linha");
  await page.screenshot({ path: "/tmp/de-shadow.png", fullPage: true });
  await page.evaluate(() => { window.falas = []; });
  await page.click("[data-modo=papel]");
  await page.waitForSelector(".sua-vez");
  check((await page.locator(".sua-vez .de-quem").innerText()) === "Calú" && !(await page.evaluate(() => window.falas)).includes(s.dialogo[1].de), "fazer a minha parte cala as falas de Calú");
  await page.click("[data-parar]");
  const paradas = await page.evaluate(() => window.falas.length);
  await page.waitForTimeout(2500);
  check((await page.evaluate(() => window.falas.length)) === paradas && (await page.locator(".sua-vez,.tocando").count()) === 0, "parar para de verdade");
  await page.uncheck("[data-ver=pt]");
  check(!(await page.locator(".de-traducao").first().isVisible()), "dá para esconder o português");
  await page.click("#seguir");
  await page.waitForSelector(".de-tabuleiro");
  for (let i = 0; i < 5 && (await page.locator("[data-novo]").count()) === 0; i++) {
    await page.locator("[data-casa]:not([disabled])").first().click();
    if (i === 0) await page.screenshot({ path: "/tmp/de-tarefa.png", fullPage: true });
    await page.click("[data-respondi]");
  }
  check((await page.locator("[data-novo]").count()) === 1, "tic-tac-toe chega ao fim, uma pergunta por casa");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.click("[data-conversar]");
  await page.waitForSelector("[data-aviso] a");
  check((await page.evaluate(() => navigator.clipboard.readText())).includes("Não invente regra"), "conversa copiada leva a situação e a regra de não inventar");
  await page.click("[data-fiz]");
  await page.click("#seguir");
  await page.waitForSelector(".de-foco");
  await page.screenshot({ path: "/tmp/de-denovo.png", fullPage: true });
  await page.click("[data-fiz]");
  await page.click("#seguir");
  await page.waitForFunction(() => document.querySelector("h1").textContent === "Feito");
  check((await progresso(page)).itens["situacao/jogo"].vezes === 1, "situação feita entra no progresso");

  await ir(page, "textos");
  await page.fill("[name=origem]", "Oi, tudo bem?");
  await page.click("#pedir");
  await page.waitForSelector("#avisoPedido a");
  check((await page.evaluate(() => navigator.clipboard.readText())).includes("Oi, tudo bem?"), "pedido de tradução leva o texto colado");
  await page.fill("[name=linhas]", "Kim: Hallo <b>du</b>! | Oi!\nCalú: Na, wie geht's? | E aí, tudo bem?");
  await page.fill("[name=titulo]", "Meu teste");
  await page.click("#formTexto button.prim");
  await page.waitForSelector("[data-modo=papel]");
  check((await page.locator(".de-linhas > li").count()) === 2 && (await page.locator(".de-alemao b").count()) === 0, "texto próprio vira shadowing com papéis, sem virar HTML");
  await page.reload();
  await page.waitForSelector(".de-linhas > li");
  await page.setViewportSize(CEL);
  check(await cabe(page), "shadowing cabe no celular");
  await page.click("#tirarTexto"); await page.click("#tirarTexto");
  await page.waitForSelector("#formTexto");
  check((await progresso(page)).transcricoes.length === 0, "remover o texto pede confirmação e apaga");
  await page.screenshot({ path: "/tmp/de-textos-cel.png", fullPage: true });
  await ir(page, "texto/festa-texto");
  await page.screenshot({ path: "/tmp/de-shadow-cel.png", fullPage: true });
  await ir(page, "inicio");
  await page.waitForSelector(".de-agora");
  check(await cabe(page), "início cabe no celular");
  await page.screenshot({ path: "/tmp/de-inicio-novo-cel.png", fullPage: true });
  for (const x of situacoes.situacoes) { await ir(page, "sessao/situacao/" + x.id); await page.waitForSelector(".de-expressoes"); if (!(await cabe(page))) check(false, x.id + " não cabe no celular"); }
});
const lidas = lerLinhas("```\n1. Ich komme gleich. | Já vou.\nAlso: los! | Então: vamos!\n|---|---|\nNur Deutsch.\n```");
check(lidas.length === 3 && lidas.every((l) => !l.quem) && lidas[1].de === "Also: los!" && lidas[2].pt === "", "leitura das linhas ignora enfeites e não confunde “Also:” com nome");
check(jogadaKim(["O", "O", null, "X", "X", null, null, null, null]) === 2 && jogadaKim(["X", "X", null, "O", null, null, null, null, null]) === 2, "Kim fecha o trio ou bloqueia");

await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
