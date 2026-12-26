// Funções puras do banco de palavras: achar a palavra numa frase, abrir lacuna, estágio e agenda. Sem DOM, para testar no Node.
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const lacunas = (texto) => texto.split(/(\{[^}]+\})/).filter(Boolean).map((p) => (p.startsWith("{") ? { lacuna: p.slice(1, -1).split("|") } : { texto: p }));
export const semChaves = (t) => t.replace(/\{([^}|]+)[^}]*\}/g, "$1");
export const normal = (s) => String(s ?? "").normalize("NFC").replace(/[’‘]/g, "'").toLowerCase().trim();
export const contar = (t) => (t.match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu) || []).length;

const RE_PALAVRA = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
export const pedacos = (t) => [...String(t).matchAll(RE_PALAVRA)].map((m) => ({ p: normal(m[0]), i: m.index, f: m.index + m[0].length }));
// Lugares vagos de dicionário: "put someone on the spot" vale com qualquer pessoa no meio.
const VAGAS = /^(someone|somebody|something|sb|sth|one's|someone's|somebody's|your|oneself|yourself)$/;

// Aceita flexões regulares: water -> watered, hedge -> hedging, carry -> carried, plan -> planned.
function flexiona(base, dita) {
  if (base === dita) return true;
  if (base.length < 3) return false;
  const raizes = [base];
  if (base.endsWith("e")) raizes.push(base.slice(0, -1));
  if (/[^aeiou]y$/.test(base)) raizes.push(base.slice(0, -1) + "i");
  if (/[^aeiou][aeiou][bdfgklmnprtvz]$/.test(base)) raizes.push(base + base.at(-1));
  // A forma base não perde o "e" sozinha: "hedg" não existe, "hedging" sim.
  return raizes.some((r) => dita.startsWith(r) && /^(s|es|ed|d|ing|er|ers|ly|'s)$/.test(dita.slice(r.length)) && !(r !== base && /^(s|d)$/.test(dita.slice(r.length))));
}

function procurar(ps, alvo) {
  for (let i = 0; i < ps.length; i++) {
    const achados = [];
    let j = i, folga = 0;
    for (const a of alvo) {
      if (a === null) { folga = 5; continue; }
      const limite = achados.length ? j + Math.max(folga, 0) : j;
      let k = j;
      while (k < ps.length && k <= limite && !flexiona(a, ps[k].p)) k++;
      if (k >= ps.length || k > limite) { achados.length = 0; break; }
      achados.push(ps[k]);
      j = k + 1;
      folga = 0;
    }
    if (achados.length) return achados;
  }
  return null;
}

// Devolve os pedaços da frase que são a palavra (ou expressão), ou null.
export function achar(texto, termo, formas = "") {
  const ps = pedacos(texto);
  for (const t of [termo, ...String(formas || "").split(/[,;/]/)]) {
    let alvo = pedacos(t).map((x) => (VAGAS.test(x.p) ? null : x.p));
    while (alvo.length > 1 && (alvo[0] === null || alvo[0] === "to")) alvo.shift();
    while (alvo.length > 1 && alvo.at(-1) === null) alvo.pop();
    if (!alvo.length || alvo.every((x) => x === null)) continue;
    // Verbo com partícula pode ter o objeto no meio: "water the bill down".
    const r = procurar(ps, alvo) || (alvo.length === 2 && PARTICULA.test(alvo[1]) ? procurar(ps, [alvo[0], null, alvo[1]]) : null);
    if (r) return r;
  }
  return null;
}
const PARTICULA = /^(up|down|out|off|on|in|over|away|back|through|apart|aside|around)$/;

// Frase com a palavra trocada por lacunas, um campo por palavra. Sem a palavra na frase, devolve null.
export function abrirLacuna(texto, termo, formas) {
  const r = achar(texto, termo, formas);
  if (!r) return null;
  const partes = [];
  let i = 0;
  for (const x of r) { if (x.i > i) partes.push({ texto: texto.slice(i, x.i) }); partes.push({ lacuna: [texto.slice(x.i, x.f)] }); i = x.f; }
  if (i < texto.length) partes.push({ texto: texto.slice(i) });
  return partes;
}

// Frase do texto em volta de uma posição (para guardar a palavra com o contexto em que apareceu).
export const frases = (t) => String(t).match(/[^.!?\n]+(?:[.!?]+["”’)]*|\n|$)/g)?.map((x) => x.trim()).filter(Boolean) || [];
export const fraseCom = (texto, termo, formas) => frases(texto).find((f) => achar(f, termo, formas)) || null;

export const META_USOS = 3;
// nova: nunca usada. treino: já usada. minha: 3 usos ou mais, pelo menos um falando.
export function estagio(p) {
  const n = p.usos.length;
  if (!n) return "nova";
  return n >= META_USOS && p.usos.some((u) => u.onde === "fala") ? "minha" : "treino";
}
export function falta(p) {
  const n = Math.max(0, META_USOS - p.usos.length);
  const fala = !p.usos.some((u) => u.onde === "fala");
  if (!n && !fala) return "";
  if (!n) return "Falta usar falando.";
  return `${n === 1 ? "Falta 1 uso" : `Faltam ${n} usos`}${fala ? ", um deles falando" : ""}.`;
}

export const DIAS = [0, 1, 3, 7, 16, 35, 80];
export function agendar(p, lembrou, agora = new Date()) {
  p.caixa = lembrou ? Math.min((p.caixa || 0) + 1, DIAS.length - 1) : 0;
  const d = new Date(agora);
  d.setDate(d.getDate() + (lembrou ? DIAS[p.caixa] : 1));
  p.proxima = d.toISOString();
  return p;
}
export const vencida = (p, agora = new Date()) => !p.proxima || p.proxima.slice(0, 10) <= agora.toISOString().slice(0, 10);

// Palavras para usar agora numa escrita ou fala: da área primeiro, as menos usadas antes.
export function sugerir(palavras, area, n = 3) {
  const peso = (p) => (estagio(p) === "minha" ? 100 : 0) + (p.area === area ? 0 : 10) + p.usos.length;
  return [...palavras].sort((a, b) => peso(a) - peso(b) || String(a.proxima || "").localeCompare(String(b.proxima || ""))).slice(0, n);
}

// Compara o ditado palavra por palavra (maior sequência comum).
export function comparar(dita, certa) {
  const a = pedacos(dita).map((x) => x.p), b = pedacos(certa);
  const m = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) m[i][j] = a[i] === b[j].p ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1]);
  const ok = new Set();
  for (let i = 0, j = 0; i < a.length && j < b.length;) { if (a[i] === b[j].p) { ok.add(j); i++; j++; } else if (m[i + 1][j] >= m[i][j + 1]) i++; else j++; }
  return { palavras: b.map((x, j) => ({ texto: certa.slice(x.i, x.f), ok: ok.has(j) })), certas: ok.size, total: b.length, sobra: a.length - ok.size };
}

export function embaralhar(lista, semente) {
  let h = 7;
  for (const c of semente) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

export const perguntaFrase = (frase, p) => `I am working on my C2 English. I wrote this sentence to practise "${p.termo}"${p.sentido ? ` (${p.sentido})` : ""}:\n\n"${frase}"\n\nIs the word used correctly and idiomatically here (meaning, collocation, register, grammar)? If something is off, explain why and show the smallest possible fix. Then give me one alternative a careful writer might prefer. If you are not sure, say so.`;
export const perguntaTexto = (texto, e) => `I am working on my C2 English. Please review the text below as a demanding editor.\n\nTask: ${e.tarefa}\nLength: ${e.palavras}\n\nMy text:\n"""\n${texto}\n"""\n\n1. List real errors only, with the reason for each.\n2. Point out up to five phrases that are correct but not what a careful writer would choose, and suggest a replacement.\n3. Say whether the tone suits the reader and whether the argument holds.\n4. Do not rewrite the whole text. If you are not sure about something, say so.`;
