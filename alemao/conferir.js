// Confere uma frase escrita por Calú. Sem DOM e sem internet, para poder testar no Node.
// Só afirma "erro" quando a regra não tem exceção plausível. Na dúvida, devolve "olhe" ou não diz nada.
// Nunca diz que a frase inteira está certa: isso aqui não dá para saber.
import { dobrar } from "./texto.js";

const lista = (s) => new Set(s.split(" ").map(dobrar));
const PESSOA = { ich: 0, du: 1, er: 2, man: 2, wir: 3 }; // sie, es e ihr ficam fora: têm mais de uma leitura
const ADVERBIOS = lista("heute morgen gestern jetzt dann danach manchmal abends morgens");
const SUBORDINA = lista("weil dass wenn ob obwohl");
const MODAIS = lista("möchte möchtest möchten kann kannst können will willst wollen muss musst müssen soll sollst sollen darf darfst dürfen");
const COMUNS = lista("bin bist ist sind habe hast hat haben möchte kann muss will gehe lerne arbeite wohne spreche mache");
const AUXILIARES = lista("habe hast hat haben habt hatte hatten bin bist ist sind");
const DATIVO = lista("aus bei mit von zu seit nach");
const ACUSATIVO = lista("für durch ohne gegen");
const PREPOSICOES = new Set([...DATIVO, ...ACUSATIVO, ...lista("in an auf über unter vor hinter neben zwischen um")]);
const DEFINIDOS = { m: ["der", "den", "dem", "des"], f: ["die", "der"], n: ["das", "dem", "des"] };
const FINAIS = { m: ["", "en", "em", "es"], f: ["e", "er"], n: ["", "em", "es"] };
const GENERO = { der: "m", die: "f", das: "n" };

const frases = (t) => t.normalize("NFC").split(/(?<=[.!?])\s+/).filter((s) => /\p{L}/u.test(s));
// Palavra por palavra. "corta" diz que depois dela vem vírgula, ponto ou outro sinal.
const palavras = (s) => [...s.matchAll(/([\p{L}\p{M}]+)([^\p{L}\p{M}]*)/gu)].map((m) => ({ t: m[1], d: dobrar(m[1]), corta: /[^\s]/.test(m[2]) }));

function lerArtigo(t) {
  if (/^(der|die|das|den|dem|des)$/i.test(t)) return { definido: true, forma: t.toLowerCase() };
  const m = t.match(/^(k?ein|mein|dein)(e|er|en|em|es|)$/i);
  return m && { definido: false, raiz: m[1].toLowerCase(), final: m[2].toLowerCase() };
}
const combina = (a, g) => (a.definido ? DEFINIDOS[g].includes(a.forma) : FINAIS[g].includes(a.final));
const noCaso = (a, g, caso) => {
  const i = { m: 0, f: 1, n: 2 }[g];
  return a.definido ? { dat: ["dem", "der", "dem"], aku: ["den", "die", "das"] }[caso][i] : a.raiz + { dat: ["em", "er", "em"], aku: ["en", "e", ""] }[caso][i];
};

export function formasDe(g) {
  if (!g.formas) return null;
  const base = g.formas.split(" ");
  const p = g.separavel?.prefixo || "";
  const infinitivo = g.palavra.replace(/^sich /, "");
  const participio = g.separavel?.perfekt.match(/\{([^}]+)\}/)?.[1];
  return { p, base, juntas: base.map((f) => p + f), infinitivo, participio };
}

function conferirVerbo(g, ps, subst, diz) {
  const f = formasDe(g);
  const D = (x) => x.map(dobrar);
  const base = D(f.base), juntas = D(f.juntas), inf = dobrar(f.infinitivo), p = dobrar(f.p);
  const pessoaErrada = (pron, d) => base.includes(d) && base[PESSOA[pron]] !== d;
  const [a, b, c] = ps;
  const semVirgula = ps.slice(0, -1).every((x) => !x.corta);
  let achouErro = false;
  const erro = (t) => { achouErro = true; diz("erro", t); };

  if (a && b && !a.corta && a.d in PESSOA) {
    const certa = f.base[PESSOA[a.d]];
    if (p && (juntas.includes(b.d) || b.d === inf)) erro(`“${a.t} ${b.t}”: numa frase principal o verbo se separa. Fica “${a.t} ${certa} … ${f.p}”, com ${f.p} no fim.`);
    // "Er habe", "er bereite" existem no Konjunktiv I (discurso indireto), então aqui é só um alerta.
    else if (PESSOA[a.d] === 2 && b.d === base[0]) diz("olhe", `“${a.t} ${b.t}”: no presente comum, a forma para ${a.d} é “${certa}”. “${b.t}” com ${a.d} só aparece no Konjunktiv I, quando a gente conta o que alguém disse.`);
    else if (pessoaErrada(a.d, b.d)) erro(`“${a.t} ${b.t}”: a forma do presente para ${a.d} é “${certa}”.`);
  }
  if (a && b && c && !a.corta && !b.corta && ADVERBIOS.has(a.d) && b.d in PESSOA && (base.includes(c.d) || juntas.includes(c.d) || COMUNS.has(c.d))) {
    const verbo = juntas.includes(c.d) && p ? f.base[PESSOA[b.d]] : c.t;
    erro(`“${a.t} ${b.t} ${c.t}”: o verbo ocupa a segunda posição. Quando a frase começa com “${a.t}”, fica “${a.t} ${verbo} ${b.t} …”.`);
  }
  if (p && a && b && !a.corta) {
    const i = juntas.includes(a.d) ? 0 : ADVERBIOS.has(a.d) && juntas.includes(b.d) ? 1 : -1;
    if (i >= 0 && ps[i + 1]?.d in PESSOA) erro(`“${ps[i].t} ${ps[i + 1].t}”: aqui o verbo se separa. Fica “${f.base[PESSOA[ps[i + 1].d]]} ${ps[i + 1].t} … ${f.p}”.`);
  }
  ps.forEach((x, i) => {
    const [s, v, depois] = [ps[i + 1], ps[i + 2], ps[i + 3]];
    if (SUBORDINA.has(x.d) && s && v && depois && !x.corta && !s.corta && !v.corta && s.d in PESSOA && base.includes(v.d) && !AUXILIARES.has(v.d)
      && !["und", "oder", "aber"].includes(depois.d) && (!p || ps.slice(i + 3).some((y) => y.d === p)))
      erro(`“${x.t} ${s.t} ${v.t} …”: depois de ${x.d}, na Standardsprache, o verbo conjugado vai para o fim${p ? ` e fica inteiro: “… ${f.juntas[PESSOA[s.d]]}”` : ""}.`);
  });
  // "Ich bereite der Unterricht vor": o sujeito já é o pronome, então o masculino não pode estar no Nominativ.
  const obj = ps[3] && !a.corta && !b.corta && !ps[2].corta && a.d in PESSOA && (base.includes(b.d) || ["habe", "hast", "hat", "haben"].includes(b.d)) && subst.get(ps[3].d);
  if (obj && obj.g === "m" && !obj.ambiguo && ["der", "ein"].includes(ps[2].d))
    erro(`“${ps[2].t} ${ps[3].t}”: “${ps[2].t}” é Nominativ, o caso do sujeito, e aqui o sujeito já é “${a.t}”. No Akkusativ, ${ps[2].d} vira ${ps[2].d === "der" ? "den" : "einen"}.`);
  if (p && semVirgula && (MODAIS.has(a?.d) || MODAIS.has(b?.d)) && !ps.some((x) => ["und", "oder", "aber", "denn"].includes(x.d))) {
    const x = ps.slice(2).find((y) => juntas.includes(y.d) && y.d !== inf && y.d !== dobrar(f.participio));
    if (x) erro(`“${x.t}”: com ${MODAIS.has(a.d) ? a.t : b.t}, o outro verbo fica no infinitivo, no fim: “${f.infinitivo}”.`);
  }
  if (p && f.participio) {
    const P = dobrar(f.participio), resto = P.slice(p.length);
    const errados = resto.startsWith("ge") ? ["ge" + p + resto.slice(2), "ge" + P] : ["ge" + P, p + "ge" + resto];
    const x = ps.find((y) => errados.includes(y.d));
    if (x) erro(`“${x.t}” não existe. O Partizip é “${f.participio}”.`);
    else if (!achouErro && ps.some((y) => y.d === P) && ps.some((y) => AUXILIARES.has(y.d))) diz("ok", `“${f.participio}” é a forma certa do Partizip.`);
  }

  const usado = ps.findIndex((x) => base.includes(x.d));
  const inteiro = ps.some((x) => juntas.includes(x.d) || x.d === inf || x.d === dobrar(f.participio || "-") || (p && x.d === p + "zu" + inf.slice(p.length)));
  if (achouErro) return;
  if (!p) {
    if (usado < 0 && !inteiro) diz("olhe", `Não encontrei uma forma de “${f.infinitivo}” que eu conheça. Aqui conheço o presente e o infinitivo.`);
    return;
  }
  if (inteiro) {
    const i = ps.findIndex((x) => SUBORDINA.has(x.d));
    const x = i >= 0 && ps.slice(i + 2).find((y) => y.corta || y === ps.at(-1));
    if (x && juntas.includes(x.d)) diz("ok", `“${x.t}”: depois de ${ps[i].d}, o verbo ficou inteiro no fim.`);
    return;
  }
  if (usado < 0) { diz("olhe", `Não encontrei uma forma de “${f.infinitivo}” que eu conheça. Aqui conheço presente, infinitivo e Partizip.`); return; }
  const j = ps.findIndex((x, i) => i > usado && x.d === p);
  if (j < 0) diz("olhe", `Você usou “${ps[usado].t}” sem “${f.p}”. Se a ideia é ${f.infinitivo} (${g.pt}), falta o ${f.p} no fim. Se a ideia é outro verbo, eu não sei conferir.`);
  else if (j === ps.length - 1 || ps[j].corta) diz("ok", `“${ps[usado].t} … ${ps[j].t}”: o prefixo está no fim.`);
  else diz("olhe", `Depois de “${ps[j].t}” ainda vem “${ps[j + 1].t}”. O prefixo costuma fechar a frase. Aqui eu não sei dizer se é o prefixo do verbo ou uma preposição.`);
}

function conferirArtigos(ps, substantivos, alvo, diz) {
  const virgula = ps.slice(0, -1).some((x) => x.corta);
  ps.forEach((x, i) => {
    const antes = ps[i - 1];
    const s = !antes?.corta && substantivos.get(x.d);
    if (!antes || !s) return;
    const a = lerArtigo(antes.t);
    if (!a) return;
    const prep = i >= 2 && !ps[i - 2].corta ? ps[i - 2].d : "";
    // der, die, das também são pronomes ("Ist das Kaffee?"). Só conto como artigo onde não há dúvida.
    const seguro = a.definido ? (i === 1 && !virgula) || PREPOSICOES.has(prep) : !(antes.d === "meine" && prep === "ich");
    if (!seguro) return;
    const par = `“${antes.t} ${x.t}”`;
    const mudou = /^\p{Ll}/u.test(x.t);
    if (s.plural) {
      if (DATIVO.has(prep) && a.forma === "die") diz("erro", `“${ps[i - 2].t} ${antes.t} ${x.t}”: ${prep} pede Dativ. No plural, die vira den.`);
      return;
    }
    if (mudou && combina(a, s.g)) diz("erro", `${par}: substantivo em alemão leva maiúscula: “${s.palavra}”.`);
    const caso = DATIVO.has(prep) ? "dat" : ACUSATIVO.has(prep) ? "aku" : null;
    // Plural com a mesma forma (das Sternzeichen, die Sternzeichen): não dá para saber qual é.
    if (s.ambiguo) return;
    if (caso) {
      const certo = noCaso(a, s.g, caso);
      const dado = a.definido ? a.forma : a.raiz + a.final;
      if (dado !== certo) diz("erro", `“${ps[i - 2].t} ${antes.t} ${x.t}”: ${ps[i - 2].t.toLowerCase()} pede ${caso === "dat" ? "Dativ" : "Akkusativ"}. Com ${s.artigo} ${s.palavra}, fica “${ps[i - 2].t} ${certo} ${s.palavra}”.`);
      else if (s.id === alvo) diz("ok", `“${ps[i - 2].t} ${antes.t} ${x.t}”: gênero e caso combinam.`);
    } else if (!combina(a, s.g)) diz("erro", `${par}: o substantivo é ${s.artigo} ${s.palavra}, e “${antes.t}” não serve para esse gênero no singular.`);
    else if (s.id === alvo && !mudou) {
      if (a.forma === "der" && s.g === "f") diz("olhe", `${par}: com ${s.artigo} ${s.palavra}, “der” só aparece no Dativ ou no Genitiv. Não sei dizer se aqui é um deles.`);
      else diz("ok", `${par}: o artigo combina com ${s.artigo} ${s.palavra}. O caso eu não conferi.`);
    }
  });
}

// Tabela de substantivos conhecidos: singular e plural de cada entrada do glossário.
export function tabelaSubstantivos(entradas) {
  const t = new Map();
  for (const e of entradas) {
    if (!GENERO[e.artigo] || /\s/.test(e.palavra)) continue;
    const plural = e.plural?.replace(/^die /, "").replace(/ \(.*\)$/, "");
    const soPlural = /\(Plural\)/.test(e.plural || "");
    // Palavra adicionada à mão não traz o plural, então "die" pode ser plural.
    const ambiguo = plural === e.palavra || !("plural" in e);
    if (plural && plural !== e.palavra && !t.has(dobrar(plural))) t.set(dobrar(plural), { plural: true });
    t.set(dobrar(e.palavra), soPlural ? { plural: true } : { id: e.id, palavra: e.palavra, artigo: e.artigo, g: GENERO[e.artigo], ambiguo });
  }
  return t;
}

// Devolve [{ tipo: "erro" | "olhe" | "ok", texto }]. Lista vazia quer dizer "não sei", não "está certo".
export function conferir(texto, g, entradas) {
  const r = [];
  const diz = (tipo, t) => { if (!r.some((x) => x.texto === t)) r.push({ tipo, texto: t }); };
  const subst = tabelaSubstantivos(entradas);
  const partes = frases(texto);
  const comAlvo = g.formas ? partes.filter((s) => { const f = formasDe(g); return palavras(s).some((x) => [...f.base, ...f.juntas, f.infinitivo, f.participio || ""].some((y) => dobrar(y) === x.d)); }) : [];
  for (const s of partes) {
    const ps = palavras(s);
    if (/^\p{Ll}/u.test(ps[0].t) && /[.!?]\s*$/.test(s)) diz("erro", `“${ps[0].t}”: a frase começa com maiúscula.`);
    if (g.formas && (comAlvo.includes(s) || !comAlvo.length)) conferirVerbo(g, ps, subst, diz);
    conferirArtigos(ps, subst, g.id, diz);
    for (const av of g.avisos || []) if (ps.some((x) => x.d === dobrar(av.palavra))) diz("olhe", av.texto);
  }
  if (!g.formas) {
    const raiz = dobrar(g.palavra.replace(/^sich /, "")).slice(0, 4);
    if (!palavras(texto).some((x) => x.d.includes(raiz))) diz("olhe", `Não encontrei “${g.palavra}” na frase.`);
  }
  const ordem = { erro: 0, olhe: 1, ok: 2 };
  return r.sort((x, y) => ordem[x.tipo] - ordem[y.tipo]);
}

// Pergunta pronta para colar no Claude. Pede para dizer "não sei" em vez de inventar.
export const perguntaClaude = (frase, g) => `Escrevi esta frase em alemão para treinar “${g.artigo ? g.artigo + " " : ""}${g.palavra}” (${g.pt}):

${frase}

Corrija em português, sem reescrever o que já está certo:
1. Está correta, tem erro ou depende do contexto?
2. Se tiver erro, mostre a frase corrigida e diga qual regra explica cada mudança.
3. Se estiver correta mas pouco natural, diga isso separado do que é erro.
4. Se você não tiver certeza de algum ponto, escreva “não sei” e diga o que eu devo conferir. Não invente regra nem exemplo.`;
