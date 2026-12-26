// Área pessoal de terceiro setor: navegação por endereço (#), estudos e treinos.
import { BLOCOS, ESTUDOS } from "./dados.js";
import * as P from "./progresso.js";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const dataBR = (iso) => (iso ? iso.split("-").reverse().join("/") : "");
const normal = (s) => s.trim().toLowerCase();
const vista = $("#vista");

function montarMenu() {
  $("#nav").innerHTML = `<a href="#inicio" data-r="inicio"><span>◎</span>Início</a>
    ${BLOCOS.map((b) => `<p>${esc(b.titulo)}</p>${ESTUDOS.filter((e) => e.bloco === b.id).map((e) =>
      `<a href="#estudo/${e.id}" data-r="estudo/${e.id}"><span>${ESTUDOS.indexOf(e) + 1}</span>${esc(e.curto)}</a>`).join("")}`).join("")}
    <p>Consulta</p>
    <a href="#vocabulario" data-r="vocabulario"><span>Aa</span>Vocabulário</a>
    <a href="#textos" data-r="textos"><span>✎</span>Meus textos</a>`;
}

function rota() {
  const h = location.hash.slice(1) || "inicio";
  const estudo = h.startsWith("estudo/") && ESTUDOS.find((e) => e.id === h.slice(7));
  if (estudo) telaEstudo(estudo);
  else if (h === "vocabulario") telaVocabulario();
  else if (h === "textos") telaTextos();
  else telaInicio();
  const atual = estudo || h === "vocabulario" || h === "textos" ? h : "inicio";
  for (const a of document.querySelectorAll("#nav a")) {
    if (a.dataset.r === atual) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  vista.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function pilula(id) {
  const s = P.estudo(id);
  if (s.concluido) return `<span class="yo-pilula ok">Concluído em ${dataBR(s.concluido)}</span>`;
  if (s.lido) return `<span class="yo-pilula">Lido, falta praticar</span>`;
  return `<span class="yo-pilula">${s.texto || s.notas || Object.keys(s.treinos).length ? "Em andamento" : "Novo"}</span>`;
}

const card = (e, destaque) => `<a class="yo-card ${destaque ? "destaque" : ""}" href="#estudo/${e.id}">
  <span class="num">${ESTUDOS.indexOf(e) + 1}</span><h3 lang="en">${esc(e.titulo)}</h3><p>${esc(e.resumo)}</p>
  <div class="meta">${pilula(e.id)}</div></a>`;

function telaInicio() {
  const proximo = ESTUDOS.find((e) => !P.estudo(e.id).concluido);
  const prazos = P.ler().prazos;
  vista.innerHTML = `
    <header class="yo-capa">
      <p class="eyebrow">Área pessoal de estudos</p>
      <h1>Terceiro setor</h1>
      <p class="lead">Ler o material, guardar as ideias principais e treinar em inglês. Cada estudo tem resumo, vocabulário, exercícios e um texto seu no final.</p>
    </header>
    ${BLOCOS.map((b) => {
      const lista = ESTUDOS.filter((e) => e.bloco === b.id);
      return `<section data-bloco="${b.id}"><h2 class="yo-sec">${esc(b.titulo)}</h2>
        <div class="ts-prazo" style="margin-bottom:14px"><p class="muted">Leitura: ${esc(b.tempo)}. Data do plano: ${dataBR(b.prazo)}.</p>
          <label>Minha data<input type="date" data-prazo="${b.id}" value="${esc(prazos[b.id] || "")}"></label></div>
        <div class="yo-grade">${lista.map((e) => card(e, e === proximo)).join("")}</div></section>`;
    }).join("")}
    <p class="muted small" style="margin-top:28px">O que você escreve e marca aqui fica salvo só neste navegador.</p>`;
  for (const i of vista.querySelectorAll("[data-prazo]")) i.onchange = () => P.salvarPrazo(i.dataset.prazo, i.value);
}

const listaVocab = (v) => `<dl class="ts-vocab">${v.map(([en, pt]) => `<div><dt lang="en">${esc(en)}</dt><dd>${esc(pt)}</dd></div>`).join("")}</dl>`;

function telaVocabulario() {
  vista.innerHTML = `<header class="yo-capa"><p class="eyebrow">Consulta</p><h1>Vocabulário</h1>
      <label>Buscar em inglês ou português<input id="busca" type="search" autocomplete="off"></label></header><div id="lista"></div>`;
  const desenhar = () => {
    const q = normal($("#busca").value);
    const partes = ESTUDOS.map((e) => [e, e.vocab.filter((v) => v.join(" ").toLowerCase().includes(q))]).filter(([, v]) => v.length);
    $("#lista").innerHTML = partes.map(([e, v]) => `<h2 class="yo-sec"><a href="#estudo/${e.id}">${esc(e.curto)}</a></h2>${listaVocab(v)}`).join("") || `<p class="yo-vazio">Nenhum termo encontrado.</p>`;
  };
  $("#busca").oninput = desenhar;
  desenhar();
}

function telaTextos() {
  const com = ESTUDOS.map((e) => [e, P.estudo(e.id)]).filter(([, s]) => s.texto.trim() || s.notas.trim());
  vista.innerHTML = `<header class="yo-capa"><p class="eyebrow">Consulta</p><h1>Meus textos</h1>
      <p class="lead">Tudo o que você escreveu nos estudos, em um lugar só.</p></header>
    <div class="yo-leitura">${com.map(([e, s]) => `<section class="card"><h2><a href="#estudo/${e.id}">${esc(e.curto)}</a></h2>
      ${s.texto.trim() ? `<span class="yo-tag">Texto</span><p class="ts-nota">${esc(s.texto)}</p>` : ""}
      ${s.notas.trim() ? `<span class="yo-tag">Anotações</span><p class="ts-nota">${esc(s.notas)}</p>` : ""}</section>`).join("") || `<p class="yo-vazio">Ainda não há textos. Eles aparecem aqui quando você escreve em um estudo.</p>`}</div>`;
}

function telaEstudo(e) {
  const s = P.estudo(e.id);
  const n = ESTUDOS.indexOf(e);
  const w = e.escrita;
  vista.innerHTML = `<div class="yo-ativ">
    <article class="yo-leitura">
      <div><p class="eyebrow">Estudo ${n + 1} de ${ESTUDOS.length}</p><h1 lang="en">${esc(e.titulo)}</h1><p class="muted small">${esc(e.fonte)}</p></div>
      <p>${esc(e.resumo)}</p>
      <section class="ts-bloco"><h2>Antes de ler</h2><p>${esc(e.antes)}</p></section>
      <section class="card ts-fonte"><h2>Ler o original</h2><p>${esc(e.leitura)}</p>
        <div class="yo-acoes" style="justify-content:flex-start">${e.links.map(([t, u], i) => `<a class="btn ${i ? "" : "prim"}" href="${u}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join("")}</div>
        <ul class="ts-check"><li><label><input type="checkbox" id="lido" ${s.lido ? "checked" : ""}>Já li o original</label></li></ul></section>
      <section class="ts-bloco"><h2>Ideias principais</h2><ul class="ts-ideias">${e.ideias.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
        ${(e.pares || []).map(([a, d]) => `<div class="ts-dupla"><div class="antes"><span class="yo-tag">Antes</span><span lang="en">${esc(a)}</span></div><div class="depois"><span class="yo-tag">Depois</span><span lang="en">${esc(d)}</span></div></div>`).join("")}
        ${e.pares ? `<p class="small muted">Exemplos da própria fonte.</p>` : ""}
        ${e.observacao ? `<div class="yo-retorno"><b>Para pensar</b>${esc(e.observacao)}</div>` : ""}</section>
      <section class="ts-bloco"><h2>Vocabulário</h2>${listaVocab(e.vocab)}</section>
      ${e.treinos.map((t, i) => `<section class="ts-bloco" data-treino="${i}"><h2>${esc(t.titulo)}</h2><p class="muted">${esc(t.texto)}</p><div class="corpo" style="display:grid;gap:14px"></div></section>`).join("")}
      <section class="ts-bloco"><h2>${esc(w.titulo)}</h2><label for="texto" style="font-size:17px;color:var(--ink)">${esc(w.pedido)}</label>
        <textarea id="texto" lang="en">${esc(s.texto)}</textarea><p class="small muted" id="salvo" aria-live="polite"></p>
        <p><b>Confira o seu texto</b></p>
        <ul class="ts-check">${w.checagem.map((c, i) => `<li><label><input type="checkbox" data-c="${i}" ${s.checagem.includes(i) ? "checked" : ""}>${esc(c)}</label></li>`).join("")}</ul>
        <details class="ts-modelo"><summary>Ver um exemplo de resposta</summary><p lang="en">${esc(w.modelo)}</p><p class="small muted">${esc(w.nota)}</p></details></section>
      <div class="yo-acoes"><a class="btn" href="#inicio">← Início</a><button class="btn prim" id="concluir" type="button"></button></div>
      <div id="fim"></div>
    </article>
    <aside class="yo-aside"><section class="card"><h2>Minhas anotações</h2>
      <textarea id="notas" aria-label="Minhas anotações" placeholder="O que quero lembrar, usar em aula ou perguntar">${esc(s.notas)}</textarea></section></aside>
  </div>`;

  $("#lido").onchange = (ev) => P.salvar(e.id, { lido: ev.target.checked ? P.hoje() : null });
  $("#texto").oninput = (ev) => { P.salvar(e.id, { texto: ev.target.value }); $("#salvo").textContent = "Salvo neste navegador."; };
  $("#notas").oninput = (ev) => P.salvar(e.id, { notas: ev.target.value });
  for (const c of vista.querySelectorAll("[data-c]")) c.onchange = () =>
    P.salvar(e.id, { checagem: [...vista.querySelectorAll("[data-c]:checked")].map((x) => Number(x.dataset.c)) });
  e.treinos.forEach((t, i) => TREINOS[t.tipo]($(`[data-treino="${i}"] .corpo`), t, s.treinos[i] || {}, (est) => P.salvarTreino(e.id, i, est)));

  const fim = () => {
    const feito = P.estudo(e.id).concluido;
    $("#concluir").textContent = feito ? "Marcar como não concluído" : "Concluir estudo";
    const prox = ESTUDOS[n + 1];
    $("#fim").innerHTML = feito ? `<div class="yo-retorno" role="status"><b>Estudo concluído em ${dataBR(feito)}.</b>${prox ? `Próximo: <a href="#estudo/${prox.id}">${esc(prox.curto)}</a>` : `<a href="#textos">Ver os meus textos</a>`}</div>` : "";
  };
  $("#concluir").onclick = () => { P.salvar(e.id, { concluido: P.estudo(e.id).concluido ? null : P.hoje() }); fim(); };
  fim();
}

const retorno = (titulo, texto) => `<div class="yo-retorno" role="status"><b>${esc(titulo)}</b>${esc(texto)}</div>`;

const TREINOS = {
  // As opções não travam: dá para trocar e ler a explicação das outras.
  escolha(el, t, est, guardar) {
    const marc = { ...est.marcadas };
    const desenhar = (foco) => {
      el.innerHTML = `<ul class="yo-vf">${t.itens.map((it, i) => {
        const m = marc[i];
        return `<li><p><b>${esc(it.pergunta)}</b></p><div class="yo-opcoes">${it.opcoes.map(([o], k) =>
          `<button type="button" class="btn yo-opcao ${k !== m ? "" : k === it.certa ? "certa" : "errada"}" aria-pressed="${k === m}" data-i="${i}" data-k="${k}">${esc(o)}</button>`).join("")}</div>
          ${m === undefined ? "" : retorno(m === it.certa ? "Isso mesmo." : "Essa não serve aqui.", it.opcoes[m][1])}</li>`;
      }).join("")}</ul>`;
      for (const b of el.querySelectorAll("[data-k]")) b.onclick = () => { marc[b.dataset.i] = Number(b.dataset.k); guardar({ marcadas: marc }); desenhar(`[data-i="${b.dataset.i}"][data-k="${b.dataset.k}"]`); };
      if (foco) $(foco, el).focus({ preventScroll: true });
    };
    desenhar();
  },

  ligar(el, t, est, guardar) {
    const feitos = new Set(est.feitos || []);
    let sel = null;
    const direita = t.pares.map(([, b], i) => ({ b, i })).sort((x, y) => x.b.localeCompare(y.b));
    const desenhar = (msg = "") => {
      const pronto = feitos.size === t.pares.length;
      const bt = (lado, i, texto) => `<button type="button" lang="en" class="btn ${feitos.has(i) ? "ligado" : ""}" data-${lado}="${i}" ${feitos.has(i) ? "disabled" : ""} ${lado === "a" ? `aria-pressed="${sel === i}"` : ""}>${feitos.has(i) ? "✓ " : ""}${esc(texto)}</button>`;
      el.innerHTML = `<div class="yo-par"><div class="yo-col">${t.pares.map(([a], i) => bt("a", i, a)).join("")}</div>
        <div class="yo-col">${direita.map(({ b, i }) => bt("b", i, b)).join("")}</div></div>${msg}
        ${pronto ? `${retorno("Tudo ligado.", t.fim)}<button type="button" class="btn" data-refazer style="justify-self:start">Refazer</button>` : ""}`;
      for (const b of el.querySelectorAll("[data-a]")) b.onclick = () => { sel = Number(b.dataset.a); desenhar(); };
      for (const b of el.querySelectorAll("[data-b]")) b.onclick = () => {
        if (sel === null) return desenhar(retorno("Comece pela esquerda.", "Toque primeiro em um termo da primeira coluna."));
        const alvo = Number(b.dataset.b), termo = sel;
        sel = null;
        if (alvo !== termo) return desenhar(retorno("Ainda não.", `“${t.pares[alvo][1]}” substitui outro termo, e não “${t.pares[termo][0]}”. Pense no sentido de “${t.pares[termo][0]}”.`));
        feitos.add(termo); guardar({ feitos: [...feitos] }); desenhar();
      };
      const r = $("[data-refazer]", el);
      if (r) r.onclick = () => { feitos.clear(); guardar({}); desenhar(); };
    };
    desenhar();
  },

  ordenar(el, t, est, guardar) {
    let feitos = est.feitos || 0;
    const opcoes = t.itens.map(([, x], i) => ({ x, i })).sort((a, b) => a.x.localeCompare(b.x));
    const desenhar = (msg = "") => {
      const pronto = feitos === t.itens.length;
      el.innerHTML = `${feitos ? `<ol class="yo-linha">${t.itens.slice(0, feitos).map(([q, x]) => `<li><b>${esc(q)}</b><span lang="en">${esc(x)}</span></li>`).join("")}</ol>` : ""}
        ${pronto ? `${retorno("Ordem completa.", t.fim)}<button type="button" class="btn" data-refazer style="justify-self:start">Refazer</button>`
          : `<div class="yo-opcoes">${opcoes.filter((o) => o.i >= feitos).map((o) => `<button type="button" lang="en" class="btn yo-opcao" data-o="${o.i}">${esc(o.x)}</button>`).join("")}</div>`}${msg}`;
      for (const b of el.querySelectorAll("[data-o]")) b.onclick = () => {
        const i = Number(b.dataset.o);
        if (i !== feitos) return desenhar(retorno("Algo vem antes.", `“${t.itens[i][1]}” ainda não é a próxima parte. ${t.errou}`));
        feitos++; guardar({ feitos }); desenhar();
      };
      const r = $("[data-refazer]", el);
      if (r) r.onclick = () => { feitos = 0; guardar({}); desenhar(); };
    };
    desenhar();
  },

  // Uma palavra por campo: {palavra} na frase vira um campo.
  lacuna(el, t, est, guardar) {
    const resp = { ...est.respostas };
    el.innerHTML = `<ul class="yo-vf">${t.itens.map((it, i) => {
      let k = -1;
      const frase = it.frase.split(/(\{[^}]+\})/).map((p) => (p[0] === "{" ? (k++, `<input data-k="${k}" aria-label="Palavra ${k + 1}, começa com ${it.pistas[k]}" placeholder="${it.pistas[k]}…" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(resp[i]?.[k] || "")}">`) : esc(p))).join("");
      return `<li data-item="${i}"><p class="ts-lacuna" lang="en">${frase}</p><button type="button" class="btn" style="justify-self:start">Conferir</button><div class="res"></div></li>`;
    }).join("")}</ul>`;
    t.itens.forEach((it, i) => {
      const li = $(`[data-item="${i}"]`, el);
      const certas = [...it.frase.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
      const campos = [...li.querySelectorAll("input")];
      const conferir = () => {
        const vazios = campos.some((c) => !c.value.trim());
        const oks = campos.map((c, k) => normal(c.value) === certas[k]);
        campos.forEach((c, k) => { c.className = !c.value.trim() ? "" : oks[k] ? "certa" : "errada"; });
        resp[i] = campos.map((c) => c.value); guardar({ respostas: resp });
        const ruim = campos.find((c, k) => c.value.trim() && !oks[k]);
        $(".res", li).innerHTML = oks.every(Boolean) ? retorno("Isso mesmo.", it.dica)
          : ruim ? retorno(`“${ruim.value.trim()}” não completa a frase.`, it.dica) : vazios ? retorno("Falta preencher.", it.dica) : "";
      };
      $("button", li).onclick = conferir;
      campos.forEach((c) => (c.onkeydown = (ev) => { if (ev.key === "Enter") conferir(); }));
      if (resp[i]?.some((x) => x.trim())) conferir();
    });
  },
};

// A barra da conta (nome, Painel, Sair) entra no topo do <body>; aqui ela vai para a coluna principal.
new MutationObserver((_, obs) => {
  const barra = document.querySelector("body > .calu-conta");
  if (barra) { $("#main").prepend(barra); obs.disconnect(); }
}).observe(document.body, { childList: true });

montarMenu();
window.addEventListener("hashchange", rota);
rota();
