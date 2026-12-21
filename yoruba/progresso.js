// Progresso pessoal da área Yorùbá & Nigeria, salvo neste navegador.
// Chave própria (calu-yo-progresso): não mexe em nenhuma chave da apostila de inglês (calu-*).
export const CHAVE = "calu-yo-progresso";

function vazio() {
  return { v: 1, atividades: {}, ultima: null, descobertas: [], conquistas: [], interesses: {}, historico: [] };
}

export function ler() {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE) || "null");
    return d && d.v === 1 ? { ...vazio(), ...d } : vazio();
  } catch {
    return vazio();
  }
}

function gravar(d) {
  localStorage.setItem(CHAVE, JSON.stringify(d));
  return d;
}

const hoje = () => new Date().toISOString().slice(0, 10);

function registrar(d, texto) {
  d.historico.unshift({ em: new Date().toISOString(), texto });
  d.historico = d.historico.slice(0, 200);
}

export function atividade(id) {
  return ler().atividades[id] || { passo: 0, respostas: {}, concluida: null };
}

// Guarda o passo atual e as respostas, e marca a atividade como "onde parei".
export function salvarPasso(id, passo, respostas) {
  const d = ler();
  const a = d.atividades[id] || { passo: 0, respostas: {}, concluida: null, iniciada: hoje() };
  if (!d.atividades[id]) registrar(d, `Começou “${id}”`);
  a.passo = passo;
  a.respostas = { ...a.respostas, ...respostas };
  d.atividades[id] = a;
  d.ultima = { id, passo, em: new Date().toISOString() };
  return gravar(d);
}

export function anotarDescoberta(id, texto) {
  if (!texto) return;
  const d = ler();
  if (d.descobertas.some((x) => x.texto === texto)) return;
  d.descobertas.unshift({ id, texto, em: hoje() });
  gravar(d);
}

export function concluir(id, conquista, titulo) {
  const d = ler();
  const a = d.atividades[id] || { passo: 0, respostas: {} };
  const primeiraVez = !a.concluida;
  a.concluida = a.concluida || hoje();
  d.atividades[id] = a;
  if (conquista && !d.conquistas.some((c) => c.nome === conquista)) d.conquistas.push({ nome: conquista, em: hoje() });
  if (primeiraVez) registrar(d, `Concluiu “${titulo || id}”`);
  return gravar(d);
}

// Interesse por tema: conta as visitas a cada trilha (para sugerir o que retomar).
export function marcarInteresse(trilha) {
  const d = ler();
  d.interesses[trilha] = (d.interesses[trilha] || 0) + 1;
  gravar(d);
}
