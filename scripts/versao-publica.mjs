// Roda depois do `vite build`: prepara o dist/ para o site público das alunas e alunos.
// Troca nomes reais de clientes que aparecem como exemplo no módulo de writing por nomes fictícios,
// para que o link aberto não exponha ninguém. Os arquivos-fonte continuam iguais.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const TROCAS = [
  [/Instituto Foz/g, "Instituto Ipê"],
  [/Maiana Silva/g, "Lívia Costa"],
  [/\bMaiana\b/g, "Lívia"],
  [/\bEsther\b/g, "Helena"],
];

for (const arquivo of ["dist/writing.html"]) {
  if (!existsSync(arquivo)) continue;
  let html = readFileSync(arquivo, "utf8");
  for (const [de, para] of TROCAS) html = html.replace(de, para);
  writeFileSync(arquivo, html);
}

// Arquivo vazio que diz ao GitHub Pages para servir os arquivos como estão.
writeFileSync("dist/.nojekyll", "");
console.log("versão pública pronta em dist/");
