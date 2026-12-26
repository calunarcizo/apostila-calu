// Funções puras de texto: lacunas, comparação de respostas e validação. Sem DOM, para poder testar no Node.
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// "Ich {stelle} mich kurz {vor}." -> pedaços de texto e lacunas. Cada lacuna é uma palavra só.
export function lacunas(texto) {
  return texto.split(/(\{[^}]+\})/).filter(Boolean).map((p) =>
    p.startsWith("{") ? { lacuna: p.slice(1, -1).split("|") } : { texto: p });
}
export const semChaves = (t) => t.replace(/\{([^}|]+)[^}]*\}/g, "$1");

// Teclado sem trema: ae, oe, ue e ss valem, com aviso.
export const dobrar = (s) => s.normalize("NFC").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");

export function comparar(dada, certas) {
  const r = dada.trim().normalize("NFC");
  if (!r) return { ok: false, vazio: true };
  if (certas.includes(r)) return { ok: true };
  const maiuscula = certas.find((c) => c.toLowerCase() === r.toLowerCase());
  if (maiuscula) return { ok: true, nota: `Só a maiúscula: ${maiuscula}.` };
  const trema = certas.find((c) => dobrar(c) === dobrar(r));
  if (trema) return { ok: true, nota: `Vale. Com o teclado alemão: ${trema}.` };
  return { ok: false };
}

export function motivo(dada, certa, erros = {}) {
  const r = dada.trim().normalize("NFC").toLowerCase();
  const achou = Object.entries(erros).find(([k]) => k.toLowerCase() === r);
  if (achou) return achou[1];
  if (certa.length > 3 && certa.toLowerCase().startsWith(r.slice(0, 3))) return "A palavra é essa família mesmo. Confira a terminação e as letras.";
  return null;
}

export const limpar = (s) => s.normalize("NFC").toLowerCase().replace(/[.,!?;:„“”"]/g, "").replace(/\s+/g, " ").trim();

const NOMES_GENERO = { der: "masculino", die: "feminino", das: "neutro" };
export const nomeGenero = (a, plural) => (plural ? "plural" : NOMES_GENERO[a]);

// Regras das situações. "existe" diz se um endereço de foco leva a algum lugar.
export function validarSituacoes({ situacoes }, glossario, existe) {
  const erros = [];
  const falta = (cond, msg) => { if (!cond) erros.push(msg); };
  const ids = new Set(glossario.entradas.map((g) => g.id));
  falta(new Set(situacoes.map((s) => s.id)).size === situacoes.length, "situação com id repetido");
  for (const s of situacoes) {
    for (const k of ["titulo", "titulo_pt", "onde", "meta"]) falta(s[k], `${s.id}: falta ${k}`);
    falta(["du", "Sie"].includes(s.tratamento), `${s.id}: tratamento é du ou Sie`);
    for (const l of [...s.expressoes, ...s.dialogo, ...s.texto.linhas]) falta(l.de && l.pt, `${s.id}: “${l.de || l.pt}” sem par em alemão e português`);
    falta(new Set(s.dialogo.map((l) => l.quem)).size === 2 && s.dialogo.some((l) => l.quem === "Calú"), `${s.id}: o diálogo precisa de Calú e mais uma pessoa`);
    falta(s.perguntas.every((q) => q.opcoes[q.certa] && q.porque), `${s.id}: pergunta sem resposta ou explicação`);
    falta(s.tarefa.missao && s.tarefa.de_novo && s.tarefa.papel && s.tarefa.criterios.length >= 3, `${s.id}: tarefa incompleta`);
    falta(!s.tarefa.jogo || s.tarefa.jogo.length === 9, `${s.id}: o jogo precisa de 9 perguntas`);
    for (const [h] of s.foco.links) falta(existe(h), `${s.id}: o endereço ${h} não existe`);
    for (const p of s.palavras) falta(ids.has(p), `${s.id}: glossário “${p}” não existe`);
  }
  return erros;
}

// Regras de conteúdo do workbook. Devolve a lista de problemas (vazia = tudo certo).
export function validar({ glossario, unidade, estantes, treino }) {
  const erros = [];
  const falta = (cond, msg) => { if (!cond) erros.push(msg); };
  const ids = new Map(glossario.entradas.map((g) => [g.id, g]));
  falta(ids.size === glossario.entradas.length, "glossário com id repetido");

  const lacunaBoa = (t, onde) => {
    const l = lacunas(t).filter((p) => p.lacuna);
    falta(l.length > 0, `${onde}: sem lacuna`);
    for (const x of l) for (const r of x.lacuna) falta(!/\s/.test(r), `${onde}: “${r}” precisa de um campo por palavra`);
  };

  for (const g of glossario.entradas) {
    if (g.classe === "substantivo") falta(["der", "die", "das"].includes(g.artigo), `${g.id}: substantivo sem artigo`);
    if (g.classe === "verbo") falta("separavel" in g, `${g.id}: verbo sem dizer se separa`);
    if (g.classe === "verbo") {
      const f = (g.formas || "").split(" ");
      falta(f.length === 6, `${g.id}: “formas” precisa de ich, du, er, wir, ihr, sie`);
      if (g.separavel) {
        const [v] = lacunas(g.separavel.praesens).filter((x) => x.lacuna), [n] = lacunas(g.separavel.nebensatz).filter((x) => x.lacuna);
        falta(f.includes(v?.lacuna[0]) && f.includes(n?.lacuna[0].slice(g.separavel.prefixo.length)), `${g.id}: “formas” não bate com os exemplos`);
      }
    }
    if (g.separavel) {
      for (const k of ["praesens", "nebensatz", "perfekt"]) {
        falta(g.separavel[k], `${g.id}: falta ${k}`);
        lacunaBoa(g.separavel[k] || "", `${g.id}/${k}`);
      }
      const p = lacunas(g.separavel.praesens).filter((x) => x.lacuna).map((x) => x.lacuna[0]);
      falta(p.length === 2 && p[1] === g.separavel.prefixo, `${g.id}: prefixo não aparece destacado no presente`);
    }
    for (const k of ["pt", "exemplo", "pronuncia"]) falta(g[k], `${g.id}: falta ${k}`);
    falta(["standard", "umgang"].includes(g.registro), `${g.id}: registro inválido`);
  }

  const vistos = new Set();
  for (const e of unidade.estacoes) {
    for (const c of e.chunks) {
      falta(!vistos.has(c.id), `${c.id}: id repetido`);
      vistos.add(c.id);
      const g = ids.get(c.glossario);
      falta(g, `${c.id}: glossário “${c.glossario}” não existe`);
      lacunaBoa(c.cloze.texto, c.id);
      falta(semChaves(c.cloze.texto) === c.frase, `${c.id}: cloze diferente da frase`);
      const k = c.checagem;
      falta(k.porque, `${c.id}: checagem sem explicação`);
      if (k.tipo === "genero") falta(g?.artigo, `${c.id}: checagem de gênero sem artigo`);
      else falta(k.opcoes.includes(k.certa) || k.opcoes[k.certa], `${c.id}: resposta fora das opções`);
      if (k.tipo === "prefixo") falta(g?.separavel?.prefixo === k.certa, `${c.id}: prefixo diferente do glossário`);
    }
    for (const id of e.janela.ditado) falta(ids.get(id)?.separavel, `${e.id}: ditado “${id}” não é verbo separável`);
    falta(e.janela.cena.falas.every((f) => ["standard", "umgang"].includes(f.registro)), `${e.id}: fala sem registro`);
    const niveis = e.escrita.dicas.map((d) => d.nivel).join();
    falta(niveis === "1,2,3", `${e.id}: a escrita precisa de 3 níveis de dica`);
    for (const m of e.escrita.modelos) for (const v of e.escrita.verificacoes)
      falta(new RegExp(v.regex, v.maiusculas ? "u" : "iu").test(m), `${e.id}: o modelo “${m}” não passa em “${v.falta}”`);
  }

  for (const f of unidade.fins_de_semana) {
    const marcas = [...f.leitura.paragrafos.join(" ").matchAll(/\[\[([^\]|]+)/g)].map((m) => m[1]);
    for (const m of marcas) falta(f.leitura.notas[m], `${f.id}: nota “${m}” não existe`);
    for (const n of Object.keys(f.leitura.notas)) falta(marcas.includes(n), `${f.id}: nota “${n}” sem uso`);
    const a = f.shadowing.anker;
    falta(a.length >= 3 && a.length <= 5, `${f.id}: use de 3 a 5 palavras-âncora`);
    for (const id of a) falta(ids.get(id)?.artigo, `${f.id}: âncora “${id}” sem artigo`);
    falta(f.shadowing.fonte?.nome, `${f.id}: shadowing sem fonte`);
  }

  const casos = treino.casos.map((c) => c.caso);
  const unicos = new Set();
  const unico = (id) => { falta(!unicos.has(id), `treino: id “${id}” repetido`); unicos.add(id); };
  for (const p of treino.palavras) {
    unico("genero/" + (p.glossario || p.id));
    falta(["der", "die", "das"].includes(p.artigo || ids.get(p.glossario)?.artigo), `treino: ${p.id || p.glossario} sem artigo`);
    falta(p.pista, `treino: ${p.id || p.glossario} sem pista`);
  }
  for (const l of treino.licoes) {
    falta(l.teoria.length, `${l.id}: lição sem teoria`);
    for (const x of l.itens || []) {
      unico("caso/" + x.id);
      falta(x.pt && x.porque, `${x.id}: falta tradução ou explicação`);
      if (x.tipo === "caso") falta(casos.includes(x.certa) && /\[[^\]]+\]/.test(x.frase), `${x.id}: caso ou destaque inválido`);
      else {
        lacunaBoa(x.texto, x.id);
        const certas = lacunas(x.texto).filter((p) => p.lacuna).flatMap((p) => p.lacuna.map((r) => r.toLowerCase()));
        for (const e of Object.keys(x.erros)) falta(!certas.includes(e.toLowerCase()), `${x.id}: “${e}” é certa e errada ao mesmo tempo`);
      }
    }
  }

  for (const g of estantes.girias) {
    falta(g.ano_ou_onda, `${g.id}: falta ano_ou_onda`);
    falta(["ironia", "afeto", "internet", "regional"].includes(g.registro), `${g.id}: registro inválido`);
    falta(["baixo", "medio", "alto"].includes(g.risco_de_cringe), `${g.id}: risco_de_cringe inválido`);
    falta(g.nao_usar_em?.length, `${g.id}: falta nao_usar_em`);
    falta(g.fonte?.url, `${g.id}: gíria sem fonte`);
  }
  for (const q of estantes.queer)
    falta(q.artigo || /^\p{Ll}/u.test(q.termo), `${q.id}: substantivo sem artigo`);
  return erros;
}
