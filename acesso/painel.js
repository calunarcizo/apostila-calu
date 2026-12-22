// Telas de progresso do painel docente. Só lê; quem grava é acesso/registro.js.
// Tudo o que vem de estudante entra por textContent, nunca por innerHTML.
import { cliente } from "./config.js";
import { UNITS } from "../layout/trilha.js";
import { tipoDeErro } from "./tipos-erro.js";

const DIA = 86400000;
const el = (tag, cls, ...filhos) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...filhos.filter((f) => f != null)); return e; };
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const nomeUnidade = (id) => UNITS.find((u) => u.id === id)?.name || id;
const nomeTema = (id, t) => UNITS.find((u) => u.id === id)?.themes[t] || t;
const diaDe = (d) => new Date(d).toLocaleDateString("sv");
function quando(d) {
  const n = Math.round((new Date(diaDe(Date.now())) - new Date(diaDe(d))) / DIA);
  return n <= 0 ? "hoje" : n === 1 ? "ontem" : n < 7 ? `há ${n} dias` : new Date(d).toLocaleDateString("pt-BR");
}
const semTabela = (error) => ["PGRST205", "42P01"].includes(error?.code);

// O Supabase devolve no máximo 1000 linhas por vez.
async function buscarTudo(montar, max) {
  const linhas = [];
  for (let de = 0; de < max; de += 1000) {
    const { data, error } = await montar().range(de, de + 999);
    if (error) throw error;
    linhas.push(...data);
    if (data.length < 1000) break;
  }
  return linhas;
}

export async function resumos() {
  const { data, error } = await cliente.from("resumo_estudantes").select("*");
  const por = new Map((data || []).map((r) => [r.email, r]));
  return { texto(email) {
    if (error) return semTabela(error) ? "Falta rodar o SQL do progresso no Supabase" : "Não deu para carregar o treino";
    const r = por.get(email);
    return r ? `Último treino: ${quando(r.ultima)} · ${plural(r.respostas, "resposta", "respostas")}` : "Ainda sem treino registrado";
  } };
}

// ---------- contas
const chaveItem = (r) => [r.unidade, r.tema, r.item, r.pergunta].join("|");
// Primeira tentativa de cada exercício em cada dia: refazer depois conta de novo e mostra evolução.
function primeirasTentativas(respostas) {
  const vistas = new Set(), saida = [];
  for (const r of [...respostas].sort((a, b) => new Date(a.feito_em) - new Date(b.feito_em))) {
    const k = [r.email, diaDe(r.feito_em), chaveItem(r)].join("|");
    if (!vistas.has(k)) { vistas.add(k); saida.push(r); }
  }
  return saida;
}
function agrupar(lista, chave) { const m = new Map(); for (const x of lista) { const k = chave(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; }

export function errosComuns(respostas) {
  const certas = new Map(respostas.filter((r) => r.certo).map((r) => [chaveItem(r), r.resposta]));
  // Duas tentativas erradas na mesma frase, no mesmo dia, são um erro só (fica a primeira).
  const unicos = new Map();
  for (const r of [...respostas].filter((x) => !x.certo).sort((a, b) => new Date(a.feito_em) - new Date(b.feito_em))) {
    const k = [r.email, diaDe(r.feito_em), chaveItem(r)].join("|");
    if (!unicos.has(k)) unicos.set(k, { ...r, certa: certas.get(chaveItem(r)) });
  }
  return [...agrupar(unicos.values(), tipoDeErro)].map(([tipo, erros]) => ({ tipo, erros: erros.reverse(), pessoas: new Set(erros.map((e) => e.email)) }))
    .sort((a, b) => b.erros.length - a.erros.length);
}
export function acertos(respostas) {
  return [...agrupar(primeirasTentativas(respostas), (r) => r.unidade + "|" + r.exercicio)]
    .map(([, l]) => ({ unidade: l[0].unidade, exercicio: l[0].exercicio, total: l.length, certos: l.filter((r) => r.certo).length }))
    .map((x) => ({ ...x, pct: x.certos / x.total }))
    .filter((x) => x.total >= 4 && x.pct >= 0.8)
    .sort((a, b) => b.pct - a.pct || b.total - a.total);
}
// Junta as notas salvas (de cada aparelho) com as respostas registradas.
export function treinos(respostas, progresso) {
  const m = new Map();
  for (const u of UNITS) for (const t of Object.keys(u.themes))
    for (const p of progresso.filter((x) => x.chave === u.key + t)) {
      const d = p.dados, k = u.id + "|" + t, atual = m.get(k);
      if (!atual || d.answered > atual.feitos) m.set(k, { unidade: u.id, tema: t, certos: d.right, feitos: d.answered, total: d.total, em: d.t || p.atualizado_em });
    }
  for (const [k, l] of agrupar(respostas, (r) => r.unidade + "|" + r.tema)) {
    const ultima = Math.max(...l.map((r) => +new Date(r.feito_em))), x = m.get(k);
    if (x) { x.em = Math.max(+new Date(x.em), ultima); continue; }
    const itens = [...agrupar(primeirasTentativas(l), chaveItem).values()];
    m.set(k, { unidade: l[0].unidade, tema: l[0].tema, certos: itens.filter((i) => i[0].certo).length, feitos: itens.length, total: 0, em: ultima });
  }
  return [...m.values()].sort((a, b) => new Date(b.em) - new Date(a.em));
}

// ---------- desenho
function barra(parte) { const i = el("i"); i.style.width = Math.max(2, Math.round(parte * 100)) + "%"; const t = el("div", "trilho", i); t.setAttribute("aria-hidden", "true"); return t; }
const topo = (a, b) => el("div", "topo", el("span", "", a), el("span", "", b));

function listaDeErros(grupos, nomes) {
  const maior = grupos[0].erros.length;
  return el("ul", "barras", ...grupos.map(({ tipo, erros, pessoas }) => {
    const conta = plural(erros.length, "vez", "vezes") + (nomes ? ` · ${plural(pessoas.size, "pessoa", "pessoas")}` : "");
    const exemplos = el("ul", "exemplos", ...erros.slice(0, 6).map((e) => el("li", "",
      el("span", "", e.pergunta),
      el("span", "err", e.resposta),
      e.certa ? el("span", "cer", e.certa) : null,
      el("span", "muted small", `${nomes ? nomes(e.email) + " · " : ""}${nomeUnidade(e.unidade)} · ${quando(e.feito_em)}`))));
    return el("li", "", el("details", "", el("summary", "", topo(tipo, conta), barra(erros.length / maior)), exemplos));
  }));
}
function cartao(titulo, explica, corpo) { return el("section", "card", el("h2", "", titulo), explica ? el("p", "muted small", explica) : null, corpo); }
const vazio = (t) => el("p", "muted", t);

export async function mostrarTurma(caixa, pessoas) {
  try {
    const desde = new Date(Date.now() - 60 * DIA).toISOString();
    const respostas = await buscarTudo(() => cliente.from("respostas").select("*").eq("certo", false).gte("feito_em", desde).order("feito_em", { ascending: false }).order("id"), 5000);
    const grupos = errosComuns(respostas).slice(0, 8);
    if (!grupos.length) return;
    const nome = (email) => pessoas.find((p) => p.email === email)?.nome || email;
    caixa.replaceChildren(...cartao("Erros mais comuns da turma", "Últimos 60 dias. Toque num erro para ver as frases.", listaDeErros(grupos, nome)).childNodes);
    caixa.hidden = false;
  } catch { /* sem dados da turma, o resto do painel continua */ }
}

let pedido = 0;
export async function mostrarPessoa(tela, pessoa) {
  const meu = ++pedido;
  const voltar = el("a", "", "← Voltar para a lista"); voltar.href = "#lista";
  const h1 = el("h1", "", pessoa.nome || pessoa.email); h1.tabIndex = -1;
  const cabeca = el("header", "", voltar, el("p", "eyebrow", "Progresso"), h1, el("p", "muted", pessoa.email));
  cabeca.style.cssText = "display:grid;gap:8px";
  const corpo = el("div", "", vazio("Carregando…")); corpo.style.cssText = "display:grid;gap:18px";
  tela.replaceChildren(cabeca, corpo);
  h1.focus({ preventScroll: true });
  let respostas, progresso;
  try {
    [respostas, progresso] = await Promise.all([
      buscarTudo(() => cliente.from("respostas").select("*").eq("email", pessoa.email).order("feito_em", { ascending: false }).order("id"), 10000),
      buscarTudo(() => cliente.from("progresso").select("*").eq("email", pessoa.email).order("chave").order("aparelho"), 2000),
    ]);
  } catch (error) {
    if (meu === pedido) corpo.replaceChildren(vazio(semTabela(error) ? "Falta rodar o SQL do progresso (supabase/progresso.sql) no Supabase." : "Não deu para carregar o progresso agora. Recarregue a página."));
    return;
  }
  if (meu !== pedido) return;
  const feitos = treinos(respostas, progresso);
  if (!feitos.length && !progresso.length) return corpo.replaceChildren(vazio("Ainda sem treino registrado. O registro começa na próxima vez que a pessoa abrir a apostila."));

  const primeiras = primeirasTentativas(respostas), certas = primeiras.filter((r) => r.certo).length;
  const dias = new Set(respostas.filter((r) => Date.now() - new Date(r.feito_em) < 30 * DIA).map((r) => diaDe(r.feito_em))).size;
  const dado = (chave) => progresso.filter((p) => p.chave === chave).sort((a, b) => new Date(b.atualizado_em) - new Date(a.atualizado_em))[0]?.dados;
  const nivelamento = dado("calu-nivelamento"), nivel = nivelamento?.nivel || dado("calu-nivel")?.nivel;
  const numero = (valor, texto) => el("div", "", el("b", "", String(valor)), el("span", "muted small", texto));
  const numeros = el("div", "numeros",
    primeiras.length ? numero(Math.round(certas / primeiras.length * 100) + "%", "de acerto na 1ª tentativa") : null,
    primeiras.length ? numero(primeiras.length, "exercícios respondidos") : null,
    numero(dias, dias === 1 ? "dia de treino nos últimos 30" : "dias de treino nos últimos 30"),
    nivel ? numero("Nível " + nivel, nivelamento ? "pelo teste de nivelamento" : "escolhido por quem estuda") : null);

  const grupos = errosComuns(respostas).slice(0, 10), bons = acertos(respostas).slice(0, 8);
  corpo.replaceChildren(numeros,
    cartao("Erros mais comuns", grupos.length ? "Toque num erro para ver as frases e o que a pessoa respondeu." : "", grupos.length ? listaDeErros(grupos) : vazio("Nenhum erro registrado ainda.")),
    cartao("O que já sai certo", "Exercícios com 80% ou mais de acerto na 1ª tentativa.", bons.length
      ? el("ul", "barras", ...bons.map((b) => el("li", "", topo(`${nomeUnidade(b.unidade)} · ${b.exercicio}`, `${b.certos} de ${b.total}`))))
      : vazio("Aparece aqui depois de pelo menos 4 respostas no mesmo tipo de exercício.")),
    cartao("O que treinou", "Do mais recente para o mais antigo.", feitos.length
      ? el("ul", "barras", ...feitos.map((f) => el("li", "",
        topo(`${nomeUnidade(f.unidade)} · ${nomeTema(f.unidade, f.tema)}`, quando(f.em)),
        f.total ? barra(f.feitos / f.total) : null,
        el("p", "muted small", f.total ? `Fez ${f.feitos} de ${f.total} exercícios, ${plural(f.certos, "certo", "certos")}` : `Fez ${plural(f.feitos, "exercício", "exercícios")}, ${plural(f.certos, "certo", "certos")}`))))
      : vazio("Nenhuma unidade começada.")));
}
