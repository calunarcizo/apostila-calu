// Ícone na tela inicial: cada página do build aponta para os ícones, e o Chrome aceita o manifesto.
import { spawn } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

let falhas = 0;
const confere = (ok, nome) => { if (!ok) falhas++; console.log(`${ok ? "ok  " : "FAIL"} ${nome}`); };

for (const f of readdirSync("dist").filter((f) => f.endsWith(".html"))) {
  const html = readFileSync(`dist/${f}`, "utf8");
  const pessoal = /<html[^>]*data-acesso="docente"/.test(html);
  confere(html.includes('rel="apple-touch-icon"') && html.includes('rel="manifest"') === !pessoal, f);
}

const PORT = 4187, base = `http://localhost:${PORT}`;
const server = spawn("node_modules/.bin/vite", ["preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(base + "/entrar.html");
const cdp = await page.context().newCDPSession(page);
const { url, errors, data } = await cdp.send("Page.getAppManifest");
confere(url.endsWith("/manifest.webmanifest") && errors.length === 0, "manifesto sem erros");
const { installabilityErrors } = await cdp.send("Page.getInstallabilityErrors");
const serios = installabilityErrors.filter((e) => e.errorId !== "in-incognito"); // o teste roda em janela anônima
confere(serios.length === 0, `instalável no Android ${JSON.stringify(serios)}`);
for (const { src, sizes } of [...JSON.parse(data).icons, { src: "icones/icone-180.png", sizes: "180x180" }]) {
  const lado = await page.evaluate(async (u) => { const i = new Image(); i.src = u; await i.decode(); return `${i.naturalWidth}x${i.naturalHeight}`; }, src);
  confere(lado === sizes, `${src} ${lado}`);
}
await browser.close();
server.kill();
process.exit(falhas ? 1 : 0);
