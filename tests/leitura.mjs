// Teste do fluxo do teste de leitura (leitura.html), num celular de 390 px:
// 1) acerta tudo e termina no C2; 2) erra tudo no A1 e termina logo.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const PORT = 4181;
const base = `http://localhost:${PORT}`;
const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));

let failed = 0;
const check = (ok, msg) => { console.log(`${ok ? "ok  " : "FAIL"} ${msg}`); if (!ok) failed++; };

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
const answers = await (async () => {
  await page.goto(base + "/leitura.html");
  // as respostas certas, lidas da própria página (texto da opção certa por pergunta)
  return page.evaluate(() => LEVELS.map(([, , qs]) => qs.map(([, o, r]) => o[r])));
})();

async function run(acertar, label) {
  await page.goto(base + "/leitura.html");
  await page.evaluate(() => localStorage.clear());
  await page.fill("#studentName", "Pessoa Teste");
  await page.click("#startBtn");
  let sideScroll = await overflow();
  for (let lv = 0; lv < 6; lv++) {
    if (!(await page.isVisible("#stepRead"))) break;
    await page.waitForTimeout(300);
    sideScroll ||= await overflow();
    await page.click("#readBtn");
    check(!(await page.locator("#again").evaluate((d) => d.open)), `${label}: "Ver o texto de novo" fechado no nível ${lv + 1}`);
    for (let q = 0; q < 3; q++) {
      const certa = answers[lv][q];
      const opts = page.locator("#qOptions .opt");
      const textos = await opts.allTextContents();
      const k = acertar ? textos.indexOf(certa) : textos.findIndex((t) => t !== certa);
      await opts.nth(k).click();
      sideScroll ||= await overflow();
      await page.click("#nextBtn");
    }
  }
  check(await page.isVisible("#stepResult"), `${label}: chegou ao resultado`);
  sideScroll ||= await overflow();
  check(!sideScroll, `${label}: sem rolagem lateral`);
  await page.click("#copyBtn");
  const copiado = await page.evaluate(() => navigator.clipboard.readText()).catch(() => "");
  const salvo = await page.evaluate(() => JSON.parse(localStorage.getItem("calu-leitura")));
  return { level: await page.textContent("#resLevel"), mapa: await page.textContent("#resMapa"), rows: await page.locator("#resTable tr").count(), copiado, salvo };
}

const tudo = await run(true, "acerta tudo");
check(tudo.level === "C2" && tudo.mapa === "4" && tudo.rows === 6, `acerta tudo: C2, Mapa 4, 6 linhas (veio ${tudo.level}, ${tudo.mapa}, ${tudo.rows})`);
check(tudo.salvo && tudo.salvo.nivel === "C2" && tudo.salvo.porNivel.length === 6, "acerta tudo: resultado guardado em calu-leitura");
console.log("     texto copiado:\n" + tudo.copiado.replace(/^/gm, "       "));
check(/^Teste de leitura · Pessoa Teste\nÚltimo nível com 2 ou 3 acertos: C2\nA1: 3\/3, leitura em \d+ s\n/.test(tudo.copiado) && /Sugestão para o Mapa \(Leitura\): 4 de 4$/.test(tudo.copiado), "acerta tudo: texto copiado no formato pedido");

const nada = await run(false, "erra no A1");
check(nada.level === "—" && nada.mapa === "0" && nada.rows === 1, `erra no A1: nenhum nível, Mapa 0, 1 linha (veio ${nada.level}, ${nada.mapa}, ${nada.rows})`);
check(/nenhum/.test(nada.copiado) && /0 de 4$/.test(nada.copiado), "erra no A1: texto copiado diz nenhum e 0 de 4");

// alvos de toque: todo botão visível tem pelo menos 44 px de altura
await page.click("#restartBtn");
const pequenos = await page.evaluate(() => [...document.querySelectorAll("button, summary, a, input")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 44).map((e) => e.textContent.trim() || e.id));
check(pequenos.length === 0, "alvos de toque ≥ 44 px" + (pequenos.length ? ": " + pequenos.join(", ") : ""));

check(errors.length === 0, "sem erros de JavaScript" + (errors.length ? ": " + errors.join(" | ") : ""));
await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
