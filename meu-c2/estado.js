// Progresso e palavras da área pessoal de C2, salvos neste navegador numa chave própria.
import { agendar } from "./palavras.js";
export const CHAVE = "calu-c2-pessoal";

export const vazio = () => ({ v: 1, atualizado_em: null, velocidade: 1,
  palavras: [],  // { id, termo, sentido, exemplo, combina, formas, nota, area, fonte, criada, caixa, proxima, usos: [{ id, texto, onde, em }] }
  feitos: {},    // "ler/terceiro-1" -> { vezes, acertos, total, ultima }
  textos: {},    // id do campo -> texto escrito por Calú
});

const mapa = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
const texto = (x) => (typeof x === "string" ? x : "");
// Junta o que foi salvo (ou veio de um arquivo) com o formato atual, sem confiar no que vem de fora.
export function completar(d) {
  if (!d || typeof d !== "object" || d.v !== 1) return null;
  const palavras = (Array.isArray(d.palavras) ? d.palavras : []).filter((p) => p && texto(p.id) && texto(p.termo)).map((p) => ({
    id: p.id, ...Object.fromEntries(["termo", "sentido", "exemplo", "combina", "formas", "nota", "area", "fonte", "criada", "proxima"].map((k) => [k, texto(p[k])])),
    caixa: Number(p.caixa) || 0,
    usos: (Array.isArray(p.usos) ? p.usos : []).filter((u) => u && texto(u.id) && typeof u.texto === "string").map((u) => ({ id: u.id, texto: u.texto, onde: u.onde === "fala" ? "fala" : "escrita", em: texto(u.em) })),
  }));
  return { ...vazio(), atualizado_em: texto(d.atualizado_em) || null, velocidade: Number(d.velocidade) || 1, palavras, feitos: mapa(d.feitos),
    textos: Object.fromEntries(Object.entries(mapa(d.textos)).filter(([, v]) => typeof v === "string")) };
}

export function ler() {
  try { return completar(JSON.parse(localStorage.getItem(CHAVE) || "null")) || vazio(); } catch { return vazio(); }
}
export function gravar(d) { d.atualizado_em = new Date().toISOString(); localStorage.setItem(CHAVE, JSON.stringify(d)); return d; }
export function mudar(fn) { const d = ler(); fn(d); return gravar(d); }

let n = 0;
export const novoId = (p) => p + Date.now().toString(36) + (n++).toString(36);
export const palavra = (id) => ler().palavras.find((p) => p.id === id);
export function guardar(dados, id) {
  const alvo = id || novoId("p");
  mudar((d) => {
    const velha = d.palavras.find((p) => p.id === alvo);
    if (velha) Object.assign(velha, dados);
    else d.palavras.push({ id: alvo, termo: "", sentido: "", exemplo: "", combina: "", formas: "", nota: "", area: "", fonte: "", criada: new Date().toISOString(), proxima: "", caixa: 0, usos: [], ...dados });
  });
  return alvo;
}
// A mesma frase não conta duas vezes para a mesma palavra.
export function usar(id, frase, onde) {
  let novo = false;
  mudar((d) => {
    const p = d.palavras.find((x) => x.id === id);
    if (!p || p.usos.some((u) => u.onde === onde && u.texto === frase)) return;
    p.usos.push({ id: novoId("u"), texto: frase, onde, em: new Date().toISOString() });
    novo = true;
  });
  return novo;
}
export const lembrar = (id, ok) => mudar((d) => { const p = d.palavras.find((x) => x.id === id); if (p) agendar(p, ok); });
export const feito = (chave, acertos = null, total = null) => mudar((d) => {
  d.feitos[chave] = { vezes: (d.feitos[chave]?.vezes || 0) + 1, acertos, total, ultima: new Date().toISOString() };
});
