// Teste do login com Google (Supabase de mentira): porteiro, página entrar e painel docente.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { prepararSupabase } from "./supabase-mock.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");

const PORT = 4180;
const base = `http://localhost:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const browser = await chromium.launch();
let failed = 0;
const check = (ok, nome) => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${nome}`); };

async function cenario(opts, fn) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await prepararSupabase(context, opts);
  const page = await context.newPage();
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  try { await fn(page); } finally { if (erros.length) check(false, "erros de JS: " + erros.join(" | ")); await context.close(); }
}

await cenario({}, async (page) => {
  await page.goto(base + "/u4.html#porto");
  await page.waitForURL(/entrar\.html/);
  check(await page.locator("#btnGoogle").isVisible(), "sem login: unidade manda para entrar.html com botão Google");
  check(await page.evaluate(() => sessionStorage.getItem("calu-volta")) === "u4.html#porto", "lembra a página de volta");
  await page.click("#btnGoogle");
  await page.waitForURL(/\/auth\/v1\/authorize/);
  const u = new URL(page.url());
  check(u.searchParams.get("provider") === "google" && u.searchParams.get("redirect_to") === base + "/entrar.html", "botão vai para o Google com retorno em entrar.html");
});

await cenario({}, async (page) => {
  await page.goto(base + "/nivelamento.html");
  await page.waitForTimeout(500);
  check(page.url().endsWith("/nivelamento.html") && (await page.locator("button").count()) > 4, "nivelamento abre sem login");
});

await cenario({ email: "aluna@gmail.com", situacao: "estudante" }, async (page) => {
  await page.goto(base + "/");
  await page.waitForSelector(".calu-conta");
  const visivel = await page.evaluate(() => !document.documentElement.classList.contains("trava"));
  check(visivel && (await page.locator("#view-trilha .ap-card").count()) >= 9, "estudante liberado vê a trilha");
  check((await page.locator(".calu-conta").innerText()).includes("Pessoa Teste"), "barra mostra o nome da conta");
  check((await page.locator(".calu-conta a[href='docente.html']").count()) === 0, "estudante não vê link do painel");
  await page.goto(base + "/docente.html");
  await page.waitForURL(/entrar\.html\?motivo=so-docente/);
  check(true, "estudante não abre o painel docente");
  await page.goto(base + "/u5.html#saude");
  await page.click(".calu-conta button");
  await page.waitForURL(/motivo=saiu/);
  check(await page.locator("#btnGoogle").isVisible(), "Sair volta para a tela de entrar");
});

await cenario({ email: "outra@gmail.com", situacao: "sem_acesso" }, async (page) => {
  await page.goto(base + "/u1.html");
  await page.waitForURL(/entrar\.html/);
  await page.waitForSelector("#boxSemAcesso:not([hidden])");
  check((await page.locator("#emailAtual").innerText()) === "outra@gmail.com", "e-mail não liberado vê aviso com o próprio e-mail");
  check((await page.locator("#btnWa").getAttribute("href")).includes("outra%40gmail.com"), "botão WhatsApp leva o e-mail");
});

await cenario({ email: "parada@gmail.com", situacao: "pausado" }, async (page) => {
  await page.goto(base + "/u1.html");
  await page.waitForSelector("#boxSemAcesso:not([hidden])");
  check((await page.locator("#tSemAcesso").innerText()).includes("pausado"), "conta pausada vê aviso de pausa");
});

await cenario({ email: "calu@gmail.com", situacao: "docente",
  lista: [{ email: "richard@gmail.com", nome: "Richard", ativo: true, criado_em: "2026-12-17" }, { email: "x@gmail.com", nome: "", ativo: false, criado_em: "2026-12-16" }] }, async (page) => {
  await page.goto(base + "/docente.html");
  await page.waitForSelector("#lista li .quem");
  check((await page.locator("#lista li").count()) === 2 && (await page.locator("#total").innerText()) === "2", "painel docente lista estudantes");
  check((await page.locator("#lista li.off").innerText()).includes("pausado"), "painel mostra quem está pausado");
  await page.fill("#nome", "Bruna"); await page.fill("#email", "Bruna@Gmail.com ");
  const req = page.waitForRequest((r) => r.url().includes("/rest/v1/acessos") && r.method() === "POST");
  await page.click("#form button");
  const body = JSON.parse((await req).postData());
  check(body.email === "bruna@gmail.com" && body.nome === "Bruna", "liberar grava e-mail em minúsculas");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  check(!overflow, "painel sem rolagem horizontal no celular");
  await page.screenshot({ path: "/tmp/docente.png" });
});

await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
