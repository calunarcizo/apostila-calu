// Dados da trilha e contas de progresso, usados pela página inicial e pelo menu lateral.
// As chaves do localStorage (calu-*) são as mesmas de sempre: mudar uma delas apaga o progresso de quem estuda.
export const THEMES = { geral: "Geral", porto: "Porto e logística", saude: "Saúde", terceiro: "Terceiro setor", viagem: "Viagem e hotelaria", tecnologia: "Tecnologia", academico: "Vida acadêmica", comex: "Comércio exterior", atendimento: "Atendimento e entrevista", clima: "Clima e território", cultura: "Séries, música e memes", politicas: "Políticas públicas", pilates: "Pilates e massagem" };
export const AREAS = { ri: "Relações internacionais", saude: "Saúde e odontologia", clima: "Clima e meio ambiente", territorio: "Território e sociedade", gestao: "Administração e economia" };
export const UNITS = [
  { id: "u1", level: 1, short: "PR", name: "Presente simples", sub: "Rotina, hábitos e o que é sempre verdade", file: "u1.html", key: "calu-pr-u1-", themes: THEMES },
  { id: "ap", level: 1, extra: true, short: "AP", name: "Apresentação pessoal", sub: "Se apresentar numa reunião, em 6 etapas", file: "apresentacao.html", key: "calu-ap-", themes: { trilha: "Trilha da apresentação" } },
  { id: "u3", level: 2, short: "FU", name: "Futuro: will ou going to?", sub: "Planos, previsões e decisões na hora", file: "u3.html", key: "calu-fu-u3-", themes: THEMES },
  { id: "u4", level: 2, short: "PS", name: "Passado simples", sub: "Contar o que aconteceu", file: "u4.html", key: "calu-ps-u4-", themes: THEMES },
  { id: "u4b", level: 2, short: "PC", name: "Passado contínuo", sub: "O que estava acontecendo: was/were + -ing", file: "u4b.html", key: "calu-pc-u4b-", themes: THEMES },
  { id: "u5", level: 3, short: "PP", name: "Present perfect ou passado?", sub: "Experiências e o que continua até hoje", file: "u5.html", key: "calu-pp-u5-", themes: THEMES },
  { id: "u6", level: 4, short: "PF", name: "Past perfect", sub: "O passado antes do passado", file: "u6.html", key: "calu-pf-u6-", themes: THEMES },
  { id: "c1", level: 5, short: "CA", name: "Condicionais e arrependimentos", sub: "If I had known…, I wish I had…, should have…", file: "c1.html", key: "calu-ca-c1-", themes: THEMES },
  { id: "wr", hab: "writing", level: 5, extra: true, short: "WR", name: "Writing: cold emails", sub: "Escrever para quem ainda não conhece você", file: "writing.html", key: "calu-wr-", themes: { cold: "Cold emails" } },
  { id: "c2", level: 6, short: "IV", name: "Inversão e ênfase", sub: "Never have I…, Not only did…, Had I known…", file: "c2.html", key: "calu-iv-c2-", themes: THEMES },
  { id: "ls", hab: "listening", level: 7, extra: true, short: "LS", name: "Listening", sub: "Pronúncia, ditado e escuta por setor", file: "listening.html", key: "calu-ls-", themes: { terceiro: "Terceiro setor" } },
  { id: "mm", hab: "reading", level: 9, extra: true, short: "MM", name: "Inglês com memes", sub: "Frases do dia a dia, interpretação, phrasal verbs e trocadilhos", file: "memes.html", key: "calu-mm-", themes: { frases: "Frases que todo mundo usa", interpretacao: "Entender a piada", phrasal: "Phrasal verbs em memes", trocadilhos: "Trocadilhos e spelling" } },
  { id: "ts", hab: "speaking", level: 8, extra: true, short: "3S", name: "Trilha do terceiro setor", sub: "Do acolhimento de visitantes ao grant writing C2: 19 módulos com role-play", file: "terceiro.html", key: "calu-3s-", themes: { recepcao: "Receber visitantes", fazemos: "O que nós fazemos", voluntarios: "Voluntários e parceiros", eventos: "Viagens e eventos", pitch: "Pitch de 2 minutos", termos: "NGO, nonprofit ou charity?", raca: "Raça e território", reuniao: "Reunião internacional", pessoas: "Linguagem people-first", officer: "Program Officer", captacao: "Captação e prazos", politica: "Política brasileira", perfis: "Perfis e liderança", palestra: "Palestra (lecture)", grant: "Grant e logframe", contas: "Prestação de contas", c2escrita: "C2 · Escrita persuasiva", c2negocia: "C2 · Negociação", c2painel: "C2 · Painéis e advocacy" } },
  { id: "mes", hab: "reading", level: 0, extra: true, short: "MS", name: "Trilha mestrado", sub: "Leitura para a prova de proficiência", file: "mestrado.html", key: "calu-mestrado-score-", themes: AREAS }
];
export const LEVELS = { 1: "Nível 1 · A1", 2: "Nível 2 · A2", 3: "Nível 3 · B1", 4: "Nível 4 · B2", 5: "Nível 5 · C1", 6: "Nível 6 · C2" };
// Categorias do menu. O campo hab das unidades diz onde cada página fica; o que aparece em cada tela está em habilidades.js.
export const HABILIDADES = {
  grammar: { icone: "🧩", nome: "Grammar", sub: "Os tempos verbais e as estruturas, do nível 1 ao 6" },
  listening: { icone: "🔊", nome: "Listening", sub: "Treinar o ouvido: sons, ditado e escuta" },
  speaking: { icone: "👄", nome: "Speaking", sub: "Roteiros e role-plays para falar em situações reais" },
  reading: { icone: "📖", nome: "Reading", sub: "Ler com estratégia: skimming, scanning e interpretação" },
  writing: { icone: "✍️", nome: "Writing", sub: "Escrever e-mails, propostas e relatórios" },
};
export const PASS = 0.6;
export const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

export function themeStats(u, t) {
  const s = ls.get(u.key + t, null); if (!s) return null;
  if (u.extra) return s.total ? { right: s.right, total: s.total, t: s.t || 0, done: s.answered || 0 } : null;
  const res = s.results || {}; const total = s.total || 0; if (!total) return null;
  const right = Object.values(res).filter(Boolean).length; return { right, total, t: s.t || 0, done: Object.keys(res).length };
}
export function unitStats(u) {
  if (u.soon) return { best: 0, done: 0, list: {} };
  const list = {}; let best = 0, done = 0, xp = 0;
  for (const t of Object.keys(u.themes)) { const s = themeStats(u, t); if (!s) continue; const pct = s.right / s.total; list[t] = { ...s, pct }; best = Math.max(best, pct); if (pct >= PASS) done++; xp += s.right; }
  return { best, done, list, xp, started: Object.keys(list).length > 0 };
}

// Situação de cada unidade: aberta (60% na anterior, nível declarado ou já começada), concluída e qual é a atual.
export function situacao() {
  const nivel = +ls.get("calu-nivel", 0);
  let prevOk = true, current = null;
  const lista = UNITS.map(u => {
    const st = unitStats(u);
    const unlocked = u.extra || u.soon ? !u.soon : (prevOk || nivel >= u.level || st.started);
    if (!u.extra && !u.soon) prevOk = st.best >= PASS || nivel > u.level || (unlocked && UNITS.slice(UNITS.indexOf(u) + 1).some(x => x.key && !x.extra && unitStats(x).started));
    const finished = st.best >= PASS;
    if (!current && unlocked && !finished && !u.extra) current = u.id;
    return { u, st, unlocked, finished };
  });
  return { lista, current };
}
// Temas terminados com menos de 70%.
export function paraRevisar() {
  return UNITS.flatMap(u => Object.entries(unitStats(u).list)
    .filter(([, s]) => s.done >= s.total && s.pct < 0.7).map(([t, s]) => ({ u, t, s })));
}
