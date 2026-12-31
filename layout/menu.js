// Menu lateral da apostila (no celular, abre pelo botão "Menu").
// A página precisa de <body class="com-menu">; nas unidades, data-unidade="u4" marca o item atual.
import { situacao, paraRevisar, UNITS, HABILIDADES } from "./trilha.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const naInicial = !document.body.dataset.unidade;
const inicio = naInicial ? "" : "index.html";

const ROTAS = ["ajustes", "revisar", "verbos", "indice", "glossario", ...Object.keys(HABILIDADES).filter((h) => h !== "grammar")];
function rotaAtual() {
  const [nome, id] = location.hash.slice(1).split("/");
  const unidade = naInicial ? (nome === "unidade" ? id : null) : document.body.dataset.unidade;
  // Páginas de Listening, Speaking, Reading e Writing marcam a categoria; as de Grammar, o próprio tópico.
  if (unidade) return UNITS.find((u) => u.id === unidade)?.hab || "unidade/" + unidade;
  return ROTAS.includes(nome) ? nome : "trilha";
}

function item(rota, icone, texto, { nota = "", fechado = false } = {}) {
  const atual = rota === rotaAtual() ? ' aria-current="page"' : "";
  return `<a href="${inicio}#${rota}"${atual}${fechado ? ' class="fechado"' : ""}><span aria-hidden="true">${icone}</span><b>${esc(texto)}${fechado ? '<i class="so-leitor"> (ainda fechada)</i>' : ""}</b>${nota}</a>`;
}

const topo = document.createElement("div");
topo.className = "ap-topo";
topo.innerHTML = `<a href="${inicio}#trilha">English Workbook 2027</a><button type="button" aria-expanded="false" aria-controls="ap-lado"><span aria-hidden="true">☰</span> Menu</button>`;
const fundo = document.createElement("div");
fundo.className = "ap-fundo";
const lado = document.createElement("aside");
lado.className = "ap-lado";
lado.id = "ap-lado";
lado.innerHTML = `<div class="ap-lado-topo"><a class="ap-marca" href="${inicio}#trilha">English Workbook 2027<small>Calú Narcizo English School</small></a><button type="button" class="ap-fechar" aria-label="Fechar menu">✕</button></div><nav class="ap-nav" aria-label="Seções"></nav>`;
document.body.prepend(topo, lado, fundo);

const nav = lado.querySelector("nav");
const botao = topo.querySelector("button");

let rotaAnterior = null;
export function atualizarMenu() {
  const pendentes = paraRevisar().length, rota = rotaAtual();
  // A lista de Grammar abre sozinha quando a página atual está nela; depois disso, fica como a pessoa deixou.
  const chegou = rota !== rotaAnterior && (rota.startsWith("unidade/") || rota === "verbos");
  const aberta = chegou || !!nav.querySelector("details")?.open;
  const foco = nav.contains(document.activeElement) && document.activeElement.matches("summary");
  rotaAnterior = rota;
  const topicos = situacao().lista.filter((x) => !x.u.extra && !x.u.soon).map(({ u, unlocked, finished }) =>
    item(`unidade/${u.id}`, u.level, u.name, { fechado: !unlocked, nota: finished ? '<em class="ok" role="img" aria-label="concluída">✓</em>' : "" }));
  // A gramática da apresentação pessoal é de nível 1: entra logo depois do Presente simples.
  topicos.splice(1, 0, '<a href="apresentacao.html#grammar"><span aria-hidden="true">1</span><b>Apresentação pessoal</b></a>');
  const { grammar, ...outras } = HABILIDADES;
  nav.innerHTML = item("trilha", "◎", "Início")
    + "<p>Habilidades</p>"
    + `<details${aberta ? " open" : ""}><summary><span aria-hidden="true">${grammar.icone}</span><b>${grammar.nome}</b></summary><div>${topicos.join("")}${item("verbos", "✎", "Verbos irregulares")}</div></details>`
    + Object.entries(outras).map(([k, h]) => item(k, h.icone, h.nome)).join("")
    + "<p>Materiais</p>"
    + item("glossario", "🗂️", "Meu glossário")
    + item("revisar", "🔁", "Para revisar", { nota: pendentes ? `<em>${pendentes}</em>` : "" })
    + item("indice", "🔎", "Índice remissivo")
    + "<p>Ajustes</p>"
    + item("ajustes", "⚙️", "Meu nível e tema");
  if (foco) nav.querySelector("summary").focus();
}

function abrir(sim) {
  document.body.classList.toggle("menu-aberto", sim);
  botao.setAttribute("aria-expanded", String(sim));
  if (sim) lado.querySelector(".ap-fechar").focus();
}
const fechar = () => {
  if (!document.body.classList.contains("menu-aberto")) return;
  abrir(false);
  botao.focus();
};
botao.onclick = () => abrir(true);
fundo.onclick = fechar;
lado.querySelector(".ap-fechar").onclick = fechar;
lado.addEventListener("click", (e) => { if (e.target.closest("a")) abrir(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(); });

// A barra da conta (nome, Painel, Sair) entra depois, no começo do <body>: vai para baixo do botão Menu.
new MutationObserver((_, obs) => {
  const conta = document.querySelector("body > .calu-conta");
  if (conta) { obs.disconnect(); fundo.after(conta); }
}).observe(document.body, { childList: true });

window.addEventListener("hashchange", atualizarMenu);
window.addEventListener("focus", atualizarMenu);
atualizarMenu();
