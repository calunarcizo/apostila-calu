// Categorias do menu (Grammar, Listening, Speaking, Reading, Writing) e o que aparece em cada uma.
// Para publicar um material novo (vídeo, música, TED Talk, roteiro, PDF…), basta acrescentar uma linha em ATIVIDADES:
//   { hab: "listening", tipo: "TED Talks", nome: "…", sub: "…", nivel: 3, temas: ["saude"], href: "https://…" }
// nivel (1 a 6) e temas (chaves de THEMES) alimentam os filtros; sem eles, o material aparece em qualquer filtro.
import { UNITS, THEMES, PASS, ls, themeStats, HABILIDADES } from "./trilha.js";

// Tipos de cada habilidade, na ordem da tela. Tipo ainda sem material entra na linha "Em breve".
export const TIPOS = {
  listening: ["Exercícios", "Vídeos", "Músicas", "Palestras", "TED Talks"],
  speaking: ["Roteiros", "Role-plays", "Dinâmicas de conversação"],
  reading: ["Teste de leitura", "Skimming e scanning", "Exercícios", "Memes", "Textos e PDFs"],
  writing: ["Exercícios", "Escrita profissional"],
};

const temasDe = (id) => UNITS.find((u) => u.id === id).themes;
const NIVEL_TS = { recepcao: 1, fazemos: 1, voluntarios: 2, eventos: 2, pitch: 3, termos: 3, raca: 3, reuniao: 3, pessoas: 4, officer: 4, captacao: 4, politica: 4, perfis: 4, palestra: 4, grant: 5, contas: 5, c2escrita: 6, c2negocia: 6, c2painel: 6 };
const ROTEIROS_TS = ["pitch", "palestra", "c2painel"], ESCRITA_TS = ["grant", "contas", "c2escrita"];
const TEMAS_MES = { ri: ["academico", "politicas"], saude: ["academico", "saude"], clima: ["academico", "clima"], territorio: ["academico", "clima"], gestao: ["academico"] };

// Apresentação pessoal e Listening são uma página só, com um progresso só: cada parte conta os itens que começam com estes prefixos.
const ap = (hab, tipo, sub, prefixos, total) => ({ hab, tipo, nome: "Apresentação pessoal", sub, nivel: 1, u: "ap", t: "trilha", prefixos, total, href: `apresentacao.html#${hab}` });
const escuta = (nome, sub, ancora, prefixos, total) => ({ hab: "listening", tipo: "Exercícios", nome, sub, temas: ["terceiro"], u: "ls", t: "terceiro", prefixos, total, href: `listening.html#${ancora}` });

export const ATIVIDADES = [
  ap("grammar", "Exercícios", "a / an, presente, passado, conectores e números", ["aan", "adj", "find", "s", "neg", "conn", "can", "past", "plan"], 55),
  ap("listening", "Exercícios", "Modelos para ouvir, -teen ou -ty e o som do -ed", ["num", "ed"], 11),
  escuta("Pronúncia: reconhecer os sons", "Magic -e, vogais, linking e números", "sons", ["m", "t", "r", "l", "n"], 31),
  escuta("Ditado", "Ouvir e escrever a frase", "ditado", ["d"], 6),
  escuta("Escuta longa: uma ONG em Recife", "Ideia geral primeiro, detalhes depois", "escuta", ["q"], 4),
  { hab: "listening", tipo: "Exercícios", nome: "Shadowing", sub: "Repetir junto com a voz, no mesmo ritmo", temas: ["terceiro"], href: "listening.html#shadowing" },
  ap("speaking", "Roteiros", "Perguntas da reunião, a sua apresentação e o cronômetro", ["v2", "surv", "sit"], 15),
  ...Object.entries(temasDe("ts")).map(([t, nome]) => ({
    hab: ESCRITA_TS.includes(t) ? "writing" : "speaking", tipo: ESCRITA_TS.includes(t) ? "Escrita profissional" : ROTEIROS_TS.includes(t) ? "Roteiros" : "Role-plays",
    nome: nome.replace(/^C2 · /, ""), sub: "Terceiro setor", nivel: NIVEL_TS[t], temas: ["terceiro"], u: "ts", t, href: `terceiro.html#${t}` })),
  { hab: "reading", tipo: "Teste de leitura", nome: "Teste de nível de leitura", sub: "Textos curtos do A1 ao C2, com perguntas em português", teste: "calu-leitura", href: "leitura.html" },
  ...Object.entries(temasDe("mes")).map(([t, nome]) => ({ hab: "reading", tipo: "Skimming e scanning", nome, sub: "Leitura para a prova de proficiência do mestrado", temas: TEMAS_MES[t], u: "mes", t, href: `mestrado.html#${t}` })),
  ap("reading", "Exercícios", "Pôr as frases em ordem e ligar o vocabulário", ["o1", "o2", "v1"], 9),
  ...Object.entries(temasDe("mm")).map(([t, nome]) => ({ hab: "reading", tipo: "Memes", nome, temas: ["cultura"], u: "mm", t, href: `memes.html#${t}` })),
  { hab: "writing", tipo: "Exercícios", nome: "Cold emails", sub: "Escrever para quem ainda não conhece você", nivel: 5, u: "wr", t: "cold", href: "writing.html" },
];

const NIVEIS = { 1: "A1", 2: "A2", 3: "B1", 4: "B2", 5: "C1", 6: "C2" };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const pilula = (texto, ok) => `<span class="ap-pilula${ok ? " ok" : ""}">${esc(texto)}</span>`;

// { right, total, done } de uma atividade, ou null se ainda não começou.
export function progresso(a) {
  if (!a.u) return null;
  const u = UNITS.find((x) => x.id === a.u);
  if (!a.prefixos) return themeStats(u, a.t);
  const feitos = Object.entries(ls.get(u.key + a.t, null)?.results || {}).filter(([id]) => a.prefixos.includes(id.replace(/-?\d+$/, "")) || a.prefixos.includes(id));
  return feitos.length ? { right: feitos.filter(([, v]) => v > 0).length, total: a.total, done: feitos.length } : null;
}

export function cardAtividade(a) {
  const s = progresso(a), pct = s ? Math.round((s.right / s.total) * 100) : 0;
  const fora = /^https?:/.test(a.href), teste = a.teste && ls.get(a.teste, null);
  const estado = a.teste ? (teste ? pilula(`Último resultado: ${teste.nivel || "nenhum nível"}`, true) : pilula("Não feito"))
    : !a.u ? "" : !s ? pilula("Não começado") : pct >= PASS * 100 ? pilula("Concluído", true) : s.done >= s.total ? pilula("Para revisar") : pilula("Em andamento");
  return `<a class="ap-card" href="${esc(a.href)}"${fora ? ' target="_blank" rel="noopener"' : ""}><h3>${esc(a.nome)}${fora ? ' <span aria-hidden="true">↗</span><span class="so-leitor"> (abre em outra aba)</span>' : ""}</h3>${a.sub ? `<p>${esc(a.sub)}</p>` : ""}
    ${s ? `<span class="ap-barra"><i style="width:${pct}%"></i></span>` : ""}<span class="meta">${a.nivel ? `<span>${NIVEIS[a.nivel]}</span>` : ""}${estado}${s ? `<span>${s.right} de ${s.total}</span>` : ""}</span></a>`;
}

// Tela de uma habilidade: filtros por nível e assunto, e as atividades separadas por tipo.
const filtro = { nivel: "", tema: "" };
export function telaHabilidade(vista, hab) {
  const h = HABILIDADES[hab], todas = ATIVIDADES.filter((a) => a.hab === hab);
  const niveis = Object.keys(NIVEIS).filter((n) => todas.some((a) => a.nivel === +n));
  const temas = Object.keys(THEMES).filter((t) => todas.some((a) => a.temas?.includes(t)));
  if (!niveis.includes(filtro.nivel)) filtro.nivel = "";
  if (!temas.includes(filtro.tema)) filtro.tema = "";
  const opcoes = (lista, nome, atual) => `<option value="">Todos</option>` + lista.map((v) => `<option value="${v}"${v === atual ? " selected" : ""}>${esc(nome(v))}</option>`).join("");
  const breve = TIPOS[hab].filter((t) => !todas.some((a) => a.tipo === t));
  vista.innerHTML = `<header class="ap-capa"><p class="eyebrow">Habilidades</p><h1><span aria-hidden="true">${h.icone}</span> ${h.nome}</h1><p class="lead">${esc(h.sub)}</p></header>
    <div class="ap-filtros"><label>Nível <select data-f="nivel">${opcoes(niveis, (n) => `Nível ${n} (${NIVEIS[n]})`, filtro.nivel)}</select></label>
    <label>Assunto <select data-f="tema">${opcoes(temas, (t) => THEMES[t], filtro.tema)}</select></label></div>
    <div class="ap-vista" data-lista></div>${breve.length ? `<p class="small muted">Em breve: ${esc(breve.join(", "))}.</p>` : ""}`;
  const listar = () => {
    const ok = todas.filter((a) => (!filtro.nivel || !a.nivel || a.nivel === +filtro.nivel) && (!filtro.tema || !a.temas || a.temas.includes(filtro.tema)));
    vista.querySelector("[data-lista]").innerHTML = TIPOS[hab].map((t) => [t, ok.filter((a) => a.tipo === t)]).filter(([, l]) => l.length)
      .map(([t, l]) => `<h2 class="ap-sec">${esc(t)}</h2><div class="ap-grade">${l.map(cardAtividade).join("")}</div>`).join("") || `<p class="card">Nada com esse nível e assunto ainda. Troque um dos filtros.</p>`;
  };
  vista.querySelectorAll("select").forEach((s) => { s.onchange = () => { filtro[s.dataset.f] = s.value; listar(); }; });
  listar();
}
