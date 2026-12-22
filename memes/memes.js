// Trilha de memes: um módulo por vez, escolhido pelo endereço (memes.html#phrasal).
// Progresso em calu-mm-<módulo>, no formato das outras trilhas extras: { results, right, total, answered, t }.
// A nota conta só a primeira tentativa; depois dá para trocar a resposta e ler as outras explicações.
import { MODULOS, MOLDES } from "./dados.js";
import { desenho } from "./desenho.js";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const botao = (cls, txt, fn) => { const b = el("button", cls, txt); b.type = "button"; b.onclick = fn; return b; };
const ler = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const norm = (s) => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?"]/g, "").replace(/\s+/g, " ").trim();
const embaralhar = (lista) => { const l = [...lista]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

let modulo, results, total;
const chave = () => "calu-mm-" + modulo;

// ---------- voz: a camada VOZ-CALU da página escolhe a voz americana e a velocidade
function falar(texto) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  const v = window.bestVoice && window.bestVoice();
  if (v) u.voice = v;
  u.lang = "en-US"; u.rate = 0.95;
  speechSynthesis.speak(u);
}
// Letras todas maiúsculas podem ser soletradas pela voz.
const paraFala = (s) => s.replace(/[“”*]/g, "").replace(/\n/g, " ").replace(/\b[A-Z’]{2,}\b/g, (w) => w.toLowerCase()).replace(/\bi\b/g, "I");
const ouvir = (texto) => botao("play", "Ouvir", () => falar(texto));

// ---------- placar
function placar() {
  const feitas = Object.keys(results).length, certas = Object.values(results).filter(Boolean).length;
  $("scoreText").textContent = `${certas} ${certas === 1 ? "certa" : "certas"} · ${feitas} de ${total}`;
  $("scoreFill").style.width = (feitas / total) * 100 + "%";
  const fim = $("resultado");
  if (fim) {
    fim.hidden = feitas < total;
    const pct = Math.round((certas / total) * 100);
    fim.querySelector("h2").textContent = `Módulo terminado: ${pct}% de primeira`;
    fim.querySelector("p").textContent = pct >= 90 ? "Você já pode mandar meme em inglês no grupo da família." : pct >= 60 ? "Muito bem. Releia as explicações das que você errou e tente o próximo módulo." : "Vale refazer: agora que você leu as explicações, a segunda vez rende mais.";
  }
}
function registrar(id, certo) {
  if (id in results) return;
  results[id] = certo;
  gravar(chave(), { results, right: Object.values(results).filter(Boolean).length, total, answered: Object.keys(results).length, t: Date.now() });
  const hoje = new Date().toLocaleDateString("sv"), dias = ler("calu-days", []);
  if (!dias.includes(hoje)) gravar("calu-days", [...dias, hoje].slice(-400));
  placar();
}

// ---------- peças
function figura({ cena, topo, base }) {
  const f = el("figure", "meme");
  if (topo) { const p = el("p", "", topo); p.lang = "en"; f.append(p); }
  f.insertAdjacentHTML("beforeend", desenho(cena));
  if (base) { const p = el("p", "", base); p.lang = "en"; f.append(p); }
  return f;
}
function traducao(texto) {
  const d = el("details", "tr"); d.append(el("summary", "", "🇧🇷 Ver tradução"), el("p", "", texto)); return d;
}
function nota({ origem, link }) {
  if (!origem) return null;
  const p = el("p", "origem", origem + " ");
  if (link) { const a = el("a", "", "Ler mais no Dictionary.com"); a.href = link; a.target = "_blank"; a.rel = "noopener"; p.append(a); }
  p.hidden = true;
  return p;
}
const feita = (id) => (id in results ? el("p", "muted fim", results[id] ? "✓ Você já acertou esta de primeira." : "Você já respondeu esta. Refaça para rever a explicação.") : null);

function escolha(id, { q, ops }, aoAcertar) {
  const box = el("div", "perg"), lista = el("div", "opts"), fb = el("p", "fb");
  fb.setAttribute("aria-live", "polite");
  for (const [texto, porque, certa] of embaralhar(ops)) {
    const b = botao("opt", texto, () => {
      lista.querySelectorAll("button").forEach((x) => x.classList.remove("right", "wrong"));
      b.classList.add(certa ? "right" : "wrong");
      fb.className = "fb " + (certa ? "ok" : "no");
      fb.textContent = (certa ? "Isso! " : "Essa não serve. ") + porque;
      registrar(id, !!certa);
      if (certa && aoAcertar) aoAcertar();
    });
    lista.append(b);
  }
  box.append(...[el("p", "", q), feita(id), lista, fb].filter(Boolean));
  return box;
}

function lacunas(m, significado) {
  const card = el("article", "card"), partes = m.frase.split("___"), campos = [];
  const p = el("p"); p.lang = "en";
  partes.forEach((t, i) => {
    p.append(t);
    if (i === partes.length - 1) return;
    const c = el("input", "slot"); c.type = "text"; c.autocomplete = "off"; c.spellcheck = false; c.setAttribute("autocapitalize", "off"); c.setAttribute("aria-label", `Palavra ${i + 1} de ${partes.length - 1}`);
    c.onkeydown = (e) => { if (e.key === "Enter") conferir(); };
    campos.push(c); p.append(c);
  });
  const fig = figura({ cena: m.cena }); fig.append(p);
  const fb = el("p", "fb"), extra = nota(m), acoes = el("div", "acoes");
  fb.setAttribute("aria-live", "polite");
  let erros = 0;
  function conferir() {
    const v = campos.map((c) => norm(c.value));
    if (v.some((x) => !x)) { fb.className = "fb"; fb.textContent = "Complete todas as lacunas: uma palavra em cada."; return; }
    const alvo = [m.resp, ...(m.aceita || [])].find((r) => r.every((w, i) => w === v[i]));
    campos.forEach((c, i) => { const ok = !!alvo || v[i] === m.resp[i]; c.classList.toggle("right", ok); c.classList.toggle("wrong", !ok); });
    registrar(m.id, !!alvo);
    if (alvo) {
      let i = 0; const frase = m.frase.replace(/___/g, () => alvo[i++]);
      fb.className = "fb ok"; fb.textContent = `Isso! ${alvo.join(" ")}: ${significado}.`;
      if (extra) extra.hidden = false;
      if (!acoes.querySelector(".play")) acoes.append(ouvir(paraFala(frase)));
      return;
    }
    erros++;
    const ruins = v.map((x, i) => (x === m.resp[i] ? null : i)).filter((i) => i !== null);
    const dica = ruins.map((i) => m.dicas[v[i]]).filter(Boolean)[0];
    fb.className = "fb no";
    fb.textContent = (dica || `A frase pede a ideia de “${significado}”. Procure no banco e confira o tempo do verbo.`)
      + (erros > 1 ? ` Começa assim: ${m.resp.map((w) => w[0] + "…").join(" ")}` : "");
  }
  acoes.append(botao("btn", "Conferir", conferir), traducao(m.tr));
  card.append(...[fig, feita(m.id), acoes, fb, extra].filter(Boolean));
  return card;
}

function conserto(c) {
  const box = el("div", "perg"), frase = el("p", "conserto"); frase.lang = "en";
  frase.append(c.antes, el("mark", "", c.errada), c.depois);
  const inp = el("input", "slot"); inp.type = "text"; inp.autocomplete = "off"; inp.spellcheck = false; inp.setAttribute("autocapitalize", "off"); inp.setAttribute("aria-label", `Palavra certa no lugar de ${c.errada}`);
  const fb = el("p", "fb"), acoes = el("div", "acoes"); fb.setAttribute("aria-live", "polite");
  const conferir = () => {
    const v = norm(inp.value); if (!v) return;
    const ok = [...c.resp, ...(c.aceita || [])].includes(v);
    inp.classList.toggle("right", ok); inp.classList.toggle("wrong", !ok);
    fb.className = "fb " + (ok ? "ok" : "no");
    fb.textContent = ok ? "Isso! " + c.por : v === norm(c.errada) ? "Essa é a palavra que está errada. O som é parecido, mas a escrita muda. " + c.por : "Ainda não. " + c.por;
    registrar(c.id, ok);
    if (ok && !acoes.querySelector(".play")) acoes.append(ouvir(paraFala(c.antes + inp.value.trim() + c.depois)));
  };
  inp.onkeydown = (e) => { if (e.key === "Enter") conferir(); };
  acoes.append(inp, botao("btn small", "Conferir", conferir), traducao(c.tr));
  box.append(...[frase, feita(c.id), acoes, fb].filter(Boolean));
  return box;
}

// ---------- montar o módulo
function montar() {
  const pedido = location.hash.slice(1);
  modulo = MODULOS[pedido] ? pedido : "frases";
  const M = MODULOS[modulo];
  results = ler(chave(), {}).results || {};
  total = M.memes.reduce((n, m) => n + (m.pergs ? m.pergs.length : 1), 0) + (M.perguntas || []).length + (M.consertos || []).length;
  $("modulos").replaceChildren(...Object.entries(MODULOS).map(([k, x], i) => { const a = el("a", "chip", `${i + 1}. ${x.nome}`); a.href = "#" + k; if (k === modulo) a.setAttribute("aria-current", "page"); return a; }));

  const abre = el("section", "card"); abre.append(el("h2", "", M.nome), el("p", "", M.intro));
  if (M.banco) {
    const ul = el("ul", "banco");
    for (const [v, s] of [...M.banco].sort()) { const li = el("li"); const b = el("b", "", v); b.lang = "en"; li.append(b, " = " + s); ul.append(li); }
    abre.append(ul);
  }
  const cards = M.memes.map((m, i) => {
    if (m.frase) return lacunas(m, M.banco[i][1]);
    const card = el("article", "card"), acoes = el("div", "acoes"), extra = nota(m);
    acoes.append(ouvir(m.fala || paraFala(`${m.topo} ${m.base}`)), traducao(m.tr));
    const perguntas = m.pergs || [{ q: m.q, ops: m.ops }];
    card.append(figura(m), acoes, ...perguntas.map((p, n) => escolha(m.pergs ? `${m.id}-${n}` : m.id, p, n === perguntas.length - 1 && extra ? () => { extra.hidden = false; } : null)));
    if (extra) card.append(extra);
    return card;
  });
  const partes = [abre, ...cards];
  if (M.titulo2) {
    const s = el("section", "card"); s.append(el("h2", "", M.titulo2), el("p", "", M.intro2));
    s.append(...(M.perguntas || []).map((p) => escolha(p.id, p)), ...(M.consertos || []).map(conserto));
    partes.push(s);
  }
  const fim = el("section", "card"); fim.id = "resultado"; fim.hidden = true; fim.append(el("h2"), el("p"));
  const chaves = Object.keys(MODULOS), prox = chaves[chaves.indexOf(modulo) + 1];
  if (prox) { const a = el("a", "", `Próximo módulo: ${MODULOS[prox].nome}`); a.href = "#" + prox; fim.append(a); }
  partes.push(fim);
  $("modulo").replaceChildren(...partes);
  placar();
}
window.addEventListener("hashchange", () => { montar(); window.scrollTo({ top: 0 }); });
$("resetAll").onclick = () => { try { localStorage.removeItem(chave()); } catch {} montar(); window.scrollTo({ top: 0 }); };

// ---------- crie o seu meme
const MEU = "calu-mm-meu"; // não é um módulo: guarda só o rascunho
let meu = ler(MEU, null);
if (!meu || !MOLDES[meu.molde]) meu = { molde: 0, topo: MOLDES[0].topo, base: MOLDES[0].base };
function previa() {
  $("previa").replaceChildren(...figura({ cena: MOLDES[meu.molde].cena, topo: meu.topo || " ", base: meu.base || " " }).childNodes);
}
function mostrarMolde() {
  $("moldes").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", i === meu.molde));
  $("moldeDica").textContent = MOLDES[meu.molde].dica;
  $("mTopo").value = meu.topo; $("mBase").value = meu.base;
  previa();
}
$("moldes").append(...MOLDES.map((m, i) => botao("chip", m.nome, () => { meu = { molde: i, topo: m.topo, base: m.base }; gravar(MEU, meu); mostrarMolde(); })));
$("mTopo").oninput = $("mBase").oninput = () => { meu.topo = $("mTopo").value; meu.base = $("mBase").value; gravar(MEU, meu); previa(); };
$("ouvirMeu").onclick = () => falar(paraFala(`${meu.topo} ${meu.base}`));

function linhas(ctx, texto, largura) {
  const saida = [];
  for (const paragrafo of texto.split("\n")) {
    let atual = "";
    for (const palavra of paragrafo.split(" ")) {
      const teste = atual ? atual + " " + palavra : palavra;
      if (atual && ctx.measureText(teste).width > largura) { saida.push(atual); atual = palavra; } else atual = teste;
    }
    saida.push(atual);
  }
  return saida;
}
$("baixar").onclick = async () => {
  const L = 1080, margem = 48, alt = 675, lh = 66;
  await document.fonts.load("700 50px 'Bricolage Grotesque'").catch(() => {});
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(desenho(MOLDES[meu.molde].cena));
  await img.decode();
  const c = document.createElement("canvas"), ctx = c.getContext("2d"), fonte = "700 50px 'Bricolage Grotesque', 'Segoe UI', sans-serif";
  ctx.font = fonte;
  const cima = meu.topo.trim() ? linhas(ctx, meu.topo.trim(), L - 2 * margem) : [], baixo = meu.base.trim() ? linhas(ctx, meu.base.trim(), L - 2 * margem) : [];
  const faixa = (l) => (l.length ? l.length * lh + 56 : 0);
  c.width = L; c.height = faixa(cima) + alt + faixa(baixo);
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, faixa(cima), L, alt);
  ctx.fillStyle = "#111"; ctx.font = fonte; ctx.textBaseline = "middle";
  cima.forEach((t, i) => ctx.fillText(t, margem, 28 + lh * (i + 0.5)));
  baixo.forEach((t, i) => ctx.fillText(t, margem, faixa(cima) + alt + 28 + lh * (i + 0.5)));
  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "meu-meme.png"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

montar();
mostrarMolde();
