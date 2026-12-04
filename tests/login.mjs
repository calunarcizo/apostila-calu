// Teste do login: sobe um Supabase de mentira + o site com o porteiro (wrangler pages dev)
// e confere, num navegador de verdade, que sem senha nada abre e que o painel docente funciona.
// Rodar: npm run build && node tests/login.mjs   (precisa de wrangler e Playwright instalados)
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const SUPA = 54329, SITE = 8788, base = `http://localhost:${SITE}`;
const env = { ...process.env, NO_PROXY: "127.0.0.1,localhost", no_proxy: "127.0.0.1,localhost", PORTA_SUPABASE: String(SUPA) };
const supa = spawn("node", ["tests/supabase-falso.mjs"], { env, stdio: "inherit" });
const site = spawn("wrangler", ["pages", "dev", "dist", "--port", String(SITE),
  "--binding", `SUPABASE_URL=http://127.0.0.1:${SUPA}`, "--binding", "SUPABASE_PUBLISHABLE_KEY=sb_publishable_teste",
  "--binding", "SUPABASE_SECRET_KEY=sb_secret_teste", "--binding", "DOCENTE_EMAIL=Calu@teste.com", "--compatibility-date", "2026-12-01"], { env, stdio: ["ignore", "ignore", "inherit"] });

for (let i = 0; i < 60; i++) { try { await fetch(base + "/login"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }

let falhas = 0;
const conferir = (ok, texto) => { if (!ok) falhas++; console.log(`${ok ? "ok  " : "FAIL"} ${texto}`); };

// Sem navegador: o HTML protegido não sai do servidor.
for (const p of ["/", "/u4", "/u4.html", "/terceiro", "/docente", "/api/estudantes"]) {
  const r = await fetch(base + p, { redirect: "manual", headers: { Accept: "text/html" } });
  const corpo = await r.text();
  conferir((r.status === 303 || r.status === 401) && !corpo.includes("Simple Past") && corpo.length < 200, `sem login, ${p} não abre (${r.status})`);
}
const nivel = await fetch(base + "/nivelamento", { redirect: "follow" });
conferir(nivel.status === 200, "teste de nivelamento continua aberto");
const falso = await fetch(base + "/u4", { redirect: "manual", headers: { Cookie: "ap_at=abc.def.ghi" } });
conferir(falso.status === 401 || falso.status === 303, "passe falsificado não entra");

const browser = await chromium.launch();
async function entrar(login, senha, destino = "/u4") {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(base + destino);
  await page.fill("#login", login);
  await page.fill("#senha", senha);
  await Promise.all([page.waitForLoadState("load"), page.click("button[type=submit]")]);
  await page.waitForTimeout(300);
  return { ctx, page };
}

{ // estudante
  const { ctx, page } = await entrar("ana", "senha-ana1");
  conferir(new URL(page.url()).pathname.startsWith("/u4"), `estudante volta para a página pedida (${page.url()})`);
  conferir(await page.locator("#ap-conta").count() === 1, "barra Minha conta / Sair aparece");
  conferir(await page.locator("input, button").count() > 20, "unidade carrega com exercícios");
  const d = await page.goto(base + "/docente");
  conferir(d.status() === 403, "estudante não abre o painel docente");
  await page.goto(base + "/api/sair");
  await page.goto(base + "/u1");
  conferir(new URL(page.url()).pathname === "/login", "depois de sair, volta para o login");
  await ctx.close();
}
{ // senha errada e conta sem papel
  const { ctx, page } = await entrar("ana", "errada");
  conferir((await page.textContent("#msg")).includes("não conferem"), "senha errada mostra aviso");
  await ctx.close();
  const b = await entrar("intrusa@teste.com", "senha-intrusa");
  conferir((await b.page.textContent("#msg")).includes("não tem acesso"), "conta criada fora do painel não entra");
  await b.ctx.close();
}
{ // docente cria, troca senha, pausa
  const { ctx, page } = await entrar("calu@teste.com", "senha-docente", "/docente");
  await page.waitForSelector("#lista tr[data-id]");
  conferir((await page.textContent("#lista")).includes("Ana"), "painel lista estudantes");
  await page.fill("#nome", "João da Silva");
  conferir((await page.inputValue("#login")) === "joao.da.silva", "login sugerido a partir do nome");
  await page.fill("#senha", "joao-12345");
  await page.click("#nova button[type=submit]");
  await page.waitForSelector("#copiar");
  conferir((await page.textContent("#recado")).includes("Login: joao.da.silva"), "recado pronto com login e senha");
  await page.waitForFunction(() => document.querySelector("#lista").textContent.includes("joao.da.silva"));
  await page.fill("#nome", "Outro");
  await page.fill("#login", "joao.da.silva");
  await page.click("#nova button[type=submit]");
  await page.waitForSelector("#recado .erro");
  conferir((await page.textContent("#recado")).includes("Já existe"), "login repetido é recusado");

  const j = await entrar("joao.da.silva", "joao-12345", "/c1");
  conferir(new URL(j.page.url()).pathname.startsWith("/c1"), "conta nova entra");
  // pausar
  await page.locator("tr", { hasText: "joao.da.silva" }).locator("button[data-acao=pausar]").click();
  await page.waitForFunction(() => document.querySelector("#lista").textContent.includes("pausada"));
  const k = await entrar("joao.da.silva", "joao-12345", "/c1");
  conferir(new URL(k.page.url()).pathname === "/login", "conta pausada não entra");
  await j.ctx.close(); await k.ctx.close();
  // apagar
  page.once("dialog", (dlg) => dlg.accept());
  await page.locator("tr", { hasText: "joao.da.silva" }).locator("button[data-acao=apagar]").click();
  await page.waitForFunction(() => !document.querySelector("#lista").textContent.includes("joao.da.silva"));
  conferir(true, "conta apagada some da lista");
  await ctx.close();
}
{ // estudante troca a própria senha
  const { ctx, page } = await entrar("ana", "senha-ana1", "/conta");
  await page.fill("#s1", "nova-senha-ana");
  await page.fill("#s2", "nova-senha-ana");
  await page.click("#form button");
  await page.waitForSelector("#msg .aviso");
  conferir((await page.textContent("#msg")).includes("Senha trocada"), "estudante troca a própria senha");
  await ctx.close();
  const n = await entrar("ana", "nova-senha-ana", "/");
  conferir(new URL(n.page.url()).pathname === "/", "entra com a senha nova");
  await n.ctx.close();
}

await browser.close();
site.kill(); supa.kill();
console.log(falhas ? `\n${falhas} falha(s)` : "\ntudo certo");
process.exit(falhas ? 1 : 0);
