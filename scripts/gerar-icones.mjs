// Gera os PNGs do ícone a partir de public/icones/icone.svg. Rodar só quando o desenho mudar:
// NODE_PATH=$(npm root -g) node scripts/gerar-icones.mjs
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const svg = readFileSync("public/icones/icone.svg", "utf8");
const browser = await chromium.launch();
for (const lado of [180, 192, 512]) {
  const page = await browser.newPage({ viewport: { width: lado, height: lado } });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
  await page.screenshot({ path: `public/icones/icone-${lado}.png` });
  await page.close();
}
await browser.close();
