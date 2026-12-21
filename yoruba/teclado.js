// Teclado yorùbá: letras com ponto embaixo e botões de tom que vão para a letra anterior.
// Tom alto = acento agudo (U+0301), tom baixo = grave (U+0300), tom médio = sem sinal.
// Funciona com combinações que não existem prontas no Unicode (ex.: ẹ́, ọ̀).

const AGUDO = "\u0301";
const GRAVE = "\u0300";
const MARCA = /[\u0300-\u036f]/;
const LEVA_TOM = /^[aeiouAEIOUnNmM]$/;

const LETRAS = ["ẹ", "ọ", "ṣ", "Ẹ", "Ọ", "Ṣ"];

// Aplica (ou tira, se já estiver) o tom na letra que termina em `fim`.
// Devolve { texto, cursor } ou null quando a letra anterior não leva tom.
export function aplicarTom(texto, fim, tom) {
  const antes = texto.slice(0, fim).normalize("NFD");
  let i = antes.length;
  while (i > 0 && MARCA.test(antes[i - 1])) i--;
  if (i === 0) return null;
  const base = antes[i - 1];
  if (!LEVA_TOM.test(base)) return null;
  const marcas = antes.slice(i);
  const tinha = marcas.includes(tom);
  const semTom = marcas.replace(/[\u0300\u0301]/g, "");
  const grupo = (base + semTom + (tinha ? "" : tom)).normalize("NFC");
  const novoAntes = (antes.slice(0, i - 1) + grupo).normalize("NFC");
  return { texto: novoAntes + texto.slice(fim), cursor: novoAntes.length };
}

// Para busca: "e" acha "ẹ́", "o" acha "ọ̀" etc.
export function semMarcas(s) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function criarTeclado(campo) {
  const caixa = document.createElement("div");
  caixa.className = "yo-teclado";
  caixa.setAttribute("role", "group");
  caixa.setAttribute("aria-label", "Teclado yorùbá");
  const botoes = [
    ...LETRAS.map((l) => ({ rot: l, titulo: `Inserir ${l}`, acao: () => inserir(l) })),
    { rot: "´ alto", titulo: "Tom alto na letra anterior", tom: AGUDO, acao: () => tom(AGUDO) },
    { rot: "` baixo", titulo: "Tom baixo na letra anterior", tom: GRAVE, acao: () => tom(GRAVE) },
  ];
  const dica = document.createElement("span");
  dica.className = "yo-dica";
  dica.setAttribute("aria-live", "polite");

  for (const b of botoes) {
    const el = document.createElement("button");
    el.type = "button";
    el.textContent = b.rot;
    el.title = b.titulo;
    el.setAttribute("aria-label", b.titulo);
    if (b.tom) el.className = "tom";
    // mousedown sem foco: o cursor continua no campo de texto.
    el.addEventListener("mousedown", (e) => e.preventDefault());
    el.addEventListener("click", b.acao);
    caixa.append(el);
  }
  caixa.append(dica);

  function avisar(t) { dica.textContent = t; }
  function mudou() { campo.dispatchEvent(new Event("input", { bubbles: true })); }

  function inserir(l) {
    const { selectionStart: a, selectionEnd: b } = campo;
    campo.setRangeText(l, a, b, "end");
    campo.focus();
    avisar("");
    mudou();
  }

  function tom(t) {
    const fim = campo.selectionStart;
    const r = aplicarTom(campo.value, fim, t);
    campo.focus();
    if (!r) return avisar("Digite primeiro uma vogal (ou n, m) e depois toque no tom.");
    campo.value = r.texto;
    campo.setSelectionRange(r.cursor, r.cursor);
    avisar("");
    mudou();
  }

  return caixa;
}
