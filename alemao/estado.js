// Progresso do workbook de alemão, salvo neste navegador.
// Chave própria (calu-de-progresso): não mexe nas chaves da apostila de inglês nem da área Yorùbá.
// O estado inteiro é um objeto JSON só. Para levar ao Supabase, basta gravar este objeto numa coluna jsonb.
export const CHAVE = "calu-de-progresso";

export function vazio() {
  return {
    v: 1,
    atualizado_em: null,
    preferencias: { profissao: "verbo", pronome: "nome", velocidade: 0.85 },
    itens: {},      // id do exercício -> { vezes, certoDePrimeira, rever, ultima }
    textos: {},     // id do campo -> texto escrito por Calú
    dicas: {},      // id da escrita -> maior nível de dica aberto (0 a 3)
    glossario: {},  // id da palavra -> "vista" | "ativa"
    palavras: [],   // palavras adicionadas à mão
    frases: {},     // id da palavra -> [{ id, texto, em }]: frases de teste escritas por Calú
    transcricoes: [], // textos trazidos para shadowing: { id, titulo, linhas: [{ quem?, de, pt }], em }
    sessao: null,   // { rota, passo, notas, titulo, em }: onde parou
  };
}

// Junta um objeto salvo (ou importado) com o formato atual, sem confiar no que vem de fora.
export function completar(d) {
  const base = vazio();
  if (!d || typeof d !== "object" || d.v !== 1) return null;
  const mapa = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  return {
    ...base,
    atualizado_em: typeof d.atualizado_em === "string" ? d.atualizado_em : null,
    preferencias: { ...base.preferencias, ...mapa(d.preferencias) },
    itens: mapa(d.itens), textos: mapa(d.textos), dicas: mapa(d.dicas), glossario: mapa(d.glossario),
    palavras: Array.isArray(d.palavras) ? d.palavras.filter((p) => p && typeof p.palavra === "string" && typeof p.id === "string") : [],
    frases: Object.fromEntries(Object.entries(mapa(d.frases)).filter(([, l]) => Array.isArray(l))
      .map(([k, l]) => [k, l.filter((f) => f && typeof f.texto === "string" && typeof f.id === "string")])),
    transcricoes: (Array.isArray(d.transcricoes) ? d.transcricoes : []).filter((t) => t && typeof t.id === "string" && typeof t.titulo === "string" && Array.isArray(t.linhas))
      .map((t) => ({ ...t, linhas: t.linhas.filter((l) => l && typeof l.de === "string") })),
    sessao: d.sessao && typeof d.sessao.rota === "string" ? d.sessao : null,
  };
}

export function ler() {
  try {
    return completar(JSON.parse(localStorage.getItem(CHAVE) || "null")) || vazio();
  } catch {
    return vazio();
  }
}

export function mudar(fn) {
  const d = ler();
  fn(d);
  d.atualizado_em = new Date().toISOString();
  localStorage.setItem(CHAVE, JSON.stringify(d));
  return d;
}

// Registra um exercício feito. Errou de primeira? Ele volta antes dos outros.
export const registrar = (id, certoDePrimeira) => mudar((d) => {
  const a = d.itens[id] || { vezes: 0 };
  d.itens[id] = { vezes: a.vezes + 1, certoDePrimeira, rever: !certoDePrimeira, ultima: new Date().toISOString() };
});

export const verPalavra = (id) => mudar((d) => { d.glossario[id] = d.glossario[id] || "vista"; });
export const alternarAtiva = (id) => mudar((d) => { d.glossario[id] = d.glossario[id] === "ativa" ? "vista" : "ativa"; });

// Escolhe n itens para uma série: errados, nunca feitos, depois os mais antigos.
export function escolherItens(chaves, n, itens = ler().itens) {
  const peso = (k) => (itens[k]?.rever ? 0 : itens[k] ? 2 : 1);
  const sorte = new Map(chaves.map((k) => [k, Math.random()]));
  return [...chaves].sort((a, b) => peso(a) - peso(b) || (peso(a) === 2 ? itens[a].ultima.localeCompare(itens[b].ultima) : sorte.get(a) - sorte.get(b)))
    .slice(0, n).sort((a, b) => sorte.get(a) - sorte.get(b));
}

// Próximo micro: primeiro o que errou, depois o que nunca fez, depois o mais antigo.
export function proximoMicro(ids, itens = ler().itens) {
  const antigo = (a, b) => itens[a].ultima.localeCompare(itens[b].ultima);
  const rever = ids.filter((i) => itens[i]?.rever).sort(antigo);
  const novo = ids.find((i) => !itens[i]);
  const velhos = ids.filter((i) => itens[i]).sort(antigo);
  // Alterna: não repete na hora o exercício que acabou de errar.
  const ultimo = velhos.at(-1);
  return rever.find((i) => i !== ultimo) || novo || velhos[0];
}
