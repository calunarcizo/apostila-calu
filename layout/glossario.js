// Glossário pessoal: palavras que a pessoa anota, salvas neste navegador em calu-glossario ([{ en, pt, fr, t }]).
// Mostra também os termos anotados no glossário das leituras de mestrado (calu-mestrado-gloss-<área>: [[en, pt, frase]]).
import { AREAS, ls } from "./trilha.js";

const CHAVE = "calu-glossario";
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const simples = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const lista = (chave) => { const v = ls.get(chave, []); return Array.isArray(v) ? v : []; };

function termos() {
  const meus = lista(CHAVE).map((x, i) => ({ ...x, chave: CHAVE, i }));
  const leitura = Object.entries(AREAS).flatMap(([a, nome]) => { const chave = "calu-mestrado-gloss-" + a;
    return lista(chave).map(([en, pt, fr], i) => ({ en, pt, fr, chave, i, origem: "Leitura: " + nome })); });
  return [...meus, ...leitura].sort((a, b) => simples(a.en).localeCompare(simples(b.en)));
}
function remover({ chave, i }) { const l = lista(chave); l.splice(i, 1); ls.set(chave, l); }

export function telaGlossario(vista) {
  if (!vista.dataset.pronta) {
    vista.dataset.pronta = "1";
    const $ = (s) => vista.querySelector(s);
    $("form").addEventListener("submit", (e) => {
      e.preventDefault();
      const [en, pt, fr] = ["en", "pt", "fr"].map((n) => e.target.elements[n].value.trim());
      if (!en || !pt) return;
      ls.set(CHAVE, [...lista(CHAVE), { en, pt, fr, t: Date.now() }]);
      const salvou = lista(CHAVE).some((x) => x.en === en && x.pt === pt);
      $("#gAviso").textContent = salvou ? `“${en}” entrou no seu glossário.` : "Não deu para salvar neste navegador.";
      if (!salvou) return;
      e.target.reset(); $("#gBusca").value = ""; e.target.elements.en.focus(); listar();
    });
    $("#gBusca").addEventListener("input", () => listar());
    $("#gCopiar").onclick = async () => {
      const limpa = (c) => { const s = String(c || "").replace(/\s+/g, " "); return /^[=+\-@]/.test(s) ? "'" + s : s; };
      const linhas = [["Inglês", "Português", "Frase"], ...termos().map((x) => [x.en, x.pt, x.fr])].map((r) => r.map(limpa).join("\t")).join("\n");
      try { await navigator.clipboard.writeText(linhas); $("#gAviso").textContent = "Copiado. Cole numa planilha para guardar."; }
      catch { $("#gAviso").textContent = "Não deu para copiar neste navegador."; }
    };
  }
  const ul = vista.querySelector("#gLista");
  function listar() {
    const todos = termos(), q = simples(vista.querySelector("#gBusca").value.trim());
    const achados = todos.filter((x) => !q || simples([x.en, x.pt, x.fr].join(" ")).includes(q));
    vista.querySelector("#gConta").textContent = `${todos.length} ${todos.length === 1 ? "palavra" : "palavras"}`;
    vista.querySelector("#gFerramentas").hidden = !todos.length;
    ul.textContent = "";
    if (!achados.length) ul.append(el("li", "card muted", todos.length ? "Nada encontrado. Tente outra palavra." : "Seu glossário está vazio. Anote a primeira palavra acima."));
    for (const x of achados) {
      const li = el("li", "ap-termo"), texto = el("div"), en = el("b", "", x.en), fora = el("button", "chip", "Remover");
      en.lang = "en"; fora.type = "button"; fora.setAttribute("aria-label", "Remover " + x.en);
      fora.onclick = () => { remover(x); listar(); vista.querySelector("#gAviso").textContent = `“${x.en}” saiu do seu glossário.`; };
      texto.append(en, el("span", "", x.pt));
      if (x.fr) { const f = el("i", "small muted", x.fr); f.lang = "en"; texto.append(f); }
      if (x.origem) texto.append(el("small", "muted", x.origem));
      li.append(texto, fora); ul.append(li);
    }
  }
  listar();
}
