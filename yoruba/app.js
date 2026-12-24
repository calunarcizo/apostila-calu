// Área pessoal Yorùbá & Nigeria: navegação por endereço (#), telas e atividades.
import { TRILHAS, ATIVIDADES, REFERENCIAS, LEITURA, TIPOS } from "./dados.js";
import { PASSOS as BOAS_VINDAS } from "./boas-vindas.js";
import { HISTORIA } from "./historia.js";
import * as P from "./progresso.js";
import { criarTeclado } from "./teclado.js";

const PASSOS = { "boas-vindas": BOAS_VINDAS, ...HISTORIA };
const CURTO = { historia: "História", literatura: "Literatura", contemporanea: "Nigéria hoje", cultura: "Cultura", lingua: "Língua" };
const META_GLOSSARIO = 100;

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// A fonte dos títulos não posiciona o tom sobre letras com ponto embaixo (ẹ̀, ọ́): o sinal sai solto, ao lado.
// Nos títulos, as palavras com essas marcas usam a fonte do texto, que posiciona certo.
const escTitulo = (s) => esc(s).replace(/[^\s<>]*[\u0300-\u036f][^\s<>]*/g, '<span class="yo-tom">$&</span>');
const vista = $("#vista");
const dataBR = (iso) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");

// ---------- menu lateral ----------
function montarMenu() {
  $("#nav").innerHTML = `
    <a href="#inicio" data-r="inicio"><span>◎</span>Início</a>
    <p>Trilhas</p>
    ${TRILHAS.map((t) => `<a href="#trilha/${t.id}" data-r="trilha/${t.id}"><span>${t.num}</span><b class="l">${esc(t.titulo)}</b><b class="c">${esc(CURTO[t.id])}</b></a>`).join("")}
    <p>Seu caminho</p>
    <a href="#glossario" data-r="glossario"><span>✎</span>Meu glossário</a>
    <a href="#historico" data-r="historico"><span>↺</span>Histórico</a>`;
}

function marcarMenu(rota) {
  for (const a of document.querySelectorAll("#nav a")) {
    if (rota.startsWith(a.dataset.r)) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}

// ---------- rotas ----------
function rota() {
  const h = decodeURIComponent(location.hash.slice(1)) || "inicio";
  const [tipo, id, passo] = h.split("/");
  if (tipo === "trilha" && TRILHAS.some((t) => t.id === id)) telaTrilha(id);
  else if (tipo === "atividade" && PASSOS[id]) telaAtividade(id, passo === undefined ? null : Number(passo));
  else if (tipo === "glossario") telaGlossario();
  else if (tipo === "historico") telaHistorico();
  else telaInicio();
  const trilhaAtiv = tipo === "atividade" && ATIVIDADES.find((a) => a.id === id)?.trilha;
  marcarMenu(!trilhaAtiv ? h : trilhaAtiv === "inicio" ? "inicio" : `trilha/${trilhaAtiv}`);
  vista.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

// ---------- telas ----------
function cardAtividade(a, destaque) {
  const st = P.atividade(a.id);
  const total = PASSOS[a.id].length;
  const estado = st.concluida ? `<span class="yo-pilula ok">Concluída em ${dataBR(st.concluida)}</span>`
    : st.passo > 0 ? `<span class="yo-pilula">Passo ${st.passo + 1} de ${total}</span>` : `<span class="yo-pilula">Nova</span>`;
  return `<a class="yo-card ${destaque ? "destaque" : ""}" href="#atividade/${a.id}">
    ${a.trilha === "inicio" ? `<span class="yo-tag">Comece por aqui</span>` : ""}
    <h3>${escTitulo(a.titulo)}</h3><p>${esc(a.resumo)}</p>
    <div class="meta"><span>${esc(a.minutos)}</span>${estado}</div></a>`;
}

// "2 de 7 concluídas" quando a trilha já tem atividades; senão, "Em preparação".
function andamento(trilha) {
  const lista = ATIVIDADES.filter((a) => a.trilha === trilha);
  if (!lista.length) return "Em preparação";
  return `${lista.filter((a) => P.atividade(a.id).concluida).length} de ${lista.length} concluídas`;
}

function telaInicio() {
  const d = P.ler();
  const feitas = Object.values(d.atividades).filter((a) => a.concluida).length;
  const ultima = d.ultima && !d.atividades[d.ultima.id]?.concluida ? ATIVIDADES.find((a) => a.id === d.ultima.id) : null;
  const continuar = ultima ? `
    <h2 class="yo-sec">Continuar de onde parou</h2>
    <a class="yo-card destaque" href="#atividade/${ultima.id}/${d.ultima.passo}">
      <span class="yo-tag">Última visita em ${dataBR(d.ultima.em)}</span>
      <h3>${escTitulo(ultima.titulo)}</h3>
      <div class="meta"><span>Passo ${d.ultima.passo + 1} de ${PASSOS[ultima.id].length}</span></div></a>` : "";

  vista.innerHTML = `
    <header class="yo-capa">
      <p class="eyebrow">Área pessoal de estudos</p>
      <h1>Yorùbá &amp; Nigeria</h1>
      <p class="yo-sub">Uma língua. Muitas maneiras de conhecer um mundo.</p>
      <p class="lead">Descobrir primeiro. Estudar depois. Praticar ao longo do caminho. Cada trilha abre uma porta diferente: história, literatura, a Nigéria de hoje, a cultura e a própria língua.</p>
    </header>
    ${continuar}
    ${!ultima ? `<h2 class="yo-sec">Primeira experiência</h2><div class="yo-grade">${ATIVIDADES.filter((a) => a.trilha === "inicio").map((a) => cardAtividade(a, true)).join("")}</div>` : ""}
    <h2 class="yo-sec">Cinco trilhas</h2>
    <div class="yo-grade" id="trilhas">
      ${TRILHAS.map((t) => `<a class="yo-card" href="#trilha/${t.id}" data-trilha="${t.id}">
        <span class="num">${t.num}</span><h3>${esc(t.titulo)}</h3><p>${esc(t.gancho)}</p>
        <div class="meta"><span>${t.conteudos.length} temas</span><span>${andamento(t.id)}</span></div></a>`).join("")}
    </div>
    <h2 class="yo-sec">Seu caminho até aqui</h2>
    <div class="yo-numeros">
      <div><b>${feitas}</b><span>atividades concluídas</span></div>
      <div><b>${d.descobertas.length}</b><span>descobertas registradas</span></div>
      <div><b>0 / ${META_GLOSSARIO}</b><span>palavras no glossário</span></div>
    </div>
    ${ultima ? `<h2 class="yo-sec">Primeira experiência</h2><div class="yo-grade">${cardAtividade(ATIVIDADES[0])}</div>` : ""}`;
}

function telaTrilha(id) {
  const t = TRILHAS.find((x) => x.id === id);
  P.marcarInteresse(id);
  const atividades = ATIVIDADES.filter((a) => a.trilha === id);
  vista.innerHTML = `
    <header class="yo-capa">
      <p class="eyebrow">Trilha ${t.num}</p>
      <h1>${esc(t.titulo)}</h1>
      <p class="lead">${esc(t.gancho)}</p>
      ${t.aviso ? `<p class="aviso">${esc(t.aviso)}</p>` : ""}
    </header>
    <h2 class="yo-sec">Temas desta trilha</h2>
    <div class="yo-grade">
      ${t.conteudos.map((c) => {
        const a = atividades.find((x) => x.titulo === c);
        return a ? cardAtividade(a) : `<div class="yo-card"><h3>${escTitulo(c)}</h3><div class="meta"><span class="yo-pilula">Em preparação</span></div></div>`;
      }).join("")}
    </div>
    ${atividades.length ? `<p class="muted" style="margin-top:24px">A ordem é uma sugestão: comece pelo tema que der mais curiosidade.</p>` : `<p class="muted" style="margin-top:24px">As atividades desta trilha chegam nas próximas etapas. Se ainda não fez, comece por <a href="#atividade/boas-vindas">“Antes de aprender a língua, vamos conhecer o mundo.”</a></p>`}`;
}

function telaGlossario() {
  vista.innerHTML = `
    <header class="yo-capa">
      <p class="eyebrow">Seu caminho</p>
      <h1>Meu glossário</h1>
      <p class="lead">Meta de longo prazo: 100 palavras em yorùbá, cada uma com significado, contexto, exemplo, fonte e áudio real quando houver.</p>
    </header>
    <div class="card">
      <h2>Chega na próxima etapa</h2>
      <p>Você vai poder adicionar palavras à mão ou salvar direto das atividades, organizar por categoria, marcar como aprendida ou em revisão e buscar mesmo sem digitar os tons.</p>
      <p class="muted small">Enquanto isso, teste o teclado yorùbá:</p>
      <textarea id="testeTeclado" style="min-height:90px" placeholder="Digite uma vogal e toque num tom"></textarea>
      <div id="tecladoGlossario"></div>
    </div>`;
  $("#tecladoGlossario").append(criarTeclado($("#testeTeclado")));
}

function telaHistorico() {
  const d = P.ler();
  vista.innerHTML = `
    <header class="yo-capa">
      <p class="eyebrow">Seu caminho</p>
      <h1>Histórico</h1>
      <p class="lead">O que você já explorou, no seu ritmo. Sem sequência para manter e sem metas diárias.</p>
    </header>
    <div class="yo-grade">
      <section class="card"><h2>Pequenas conquistas</h2>
        ${d.conquistas.length ? `<ul class="yo-lista">${d.conquistas.map((c) => `<li><b>${esc(c.nome)}</b> <span class="muted small">${dataBR(c.em)}</span></li>`).join("")}</ul>` : `<p class="yo-vazio">Aparecem aqui ao concluir atividades.</p>`}
      </section>
      <section class="card"><h2>Descobertas</h2>
        ${d.descobertas.length ? `<ul class="yo-lista" id="descobertas">${d.descobertas.map((x) => `<li>${esc(x.texto)}</li>`).join("")}</ul>` : `<p class="yo-vazio">Cada passo concluído registra o que você descobriu.</p>`}
      </section>
      <section class="card"><h2>Linha do tempo</h2>
        ${d.historico.length ? `<ul class="yo-lista">${d.historico.slice(0, 30).map((h) => `<li>${esc(h.texto)} <span class="muted small">${dataBR(h.em)}</span></li>`).join("")}</ul>` : `<p class="yo-vazio">Ainda vazia.</p>`}
      </section>
    </div>`;
}

// ---------- atividade ----------
function fontes(ids) {
  return (ids || []).map((id) => {
    const r = REFERENCIAS[id];
    const aviso = r.leitura ? ` <span class="yo-conferir">${esc(LEITURA[r.leitura])}</span>` : "";
    return (r.url ? `<a href="${r.url}" target="_blank" rel="noopener">${esc(r.texto)}</a>` : esc(r.texto)) + aviso;
  }).join("<br>");
}

const tipoTag = (p) => (p.tipoInfo ? `<span class="yo-tag" style="display:block;margin-top:8px">${TIPOS[p.tipoInfo]}</span>` : "");

function retorno(ok, texto, extra = "") {
  return `<div class="yo-retorno" role="status"><b>${ok === null ? "Para saber mais" : ok ? "Isso mesmo." : "Não foi dessa vez, e tudo bem."}</b>${esc(texto)}${extra}</div>`;
}

function telaAtividade(id, passoPedido) {
  const passos = PASSOS[id];
  const ativ = ATIVIDADES.find((a) => a.id === id);
  const st = P.atividade(id);
  const voltar = ativ.trilha === "inicio" ? { href: "#inicio", rot: "Início" } : { href: `#trilha/${ativ.trilha}`, rot: "Trilha" };
  const fim = passoPedido === passos.length;
  const passo = fim ? passos.length : Math.min(Math.max(passoPedido ?? st.passo ?? 0, 0), passos.length - 1);
  if (!fim) P.salvarPasso(id, passo, {});
  const resp = P.atividade(id).respostas;

  const trilho = `<ol class="yo-passos" aria-label="Passos">${passos.map((p, i) => {
    const cls = i === passo ? "agora" : i < Math.max(passo, st.passo) || st.concluida ? "feito" : "";
    return `<li class="${cls}"><button data-ir="${i}">${i + 1}. ${esc(p.rotulo)}</button></li>`;
  }).join("")}</ol>`;

  if (fim) return telaFim(id, ativ, trilho, voltar);

  const p = passos[passo];
  vista.innerHTML = `
    <div class="yo-ativ">
      <article class="yo-leitura">
        <div><p class="eyebrow">${esc(ativ.titulo)}</p>${trilho}<h1>${escTitulo(p.titulo)}</h1></div>
        ${(p.texto || []).map((t) => `<p>${esc(t)}</p>`).join("")}
        <div id="corpo" style="display:grid;gap:18px"></div>
        <div class="yo-acoes">
          ${passo > 0 ? `<a class="btn" href="#atividade/${id}/${passo - 1}">← Voltar</a>` : `<a class="btn" href="${voltar.href}">← ${voltar.rot}</a>`}
          <a class="btn prim" id="avancar" href="#atividade/${id}/${passo + 1}">${passo === passos.length - 1 ? "Concluir atividade" : "Continuar →"}</a>
        </div>
      </article>
      <aside class="yo-aside">
        <section class="card"><h2>Fontes deste passo</h2><div class="yo-fonte" id="fontesPasso">${fontes(p.fontes || (p.blocos || []).flatMap((b) => b.fontes).filter((v, i, a) => a.indexOf(v) === i)) || "Sem fontes externas neste passo."}</div></section>
        <section class="card"><h2>Como ler as marcações</h2>
          <p class="small"><b style="color:var(--teal)">▌</b> ${TIPOS.fato}<br><b style="color:var(--signal)">▌</b> ${TIPOS.oral}<br><b style="color:var(--accent)">▌</b> ${TIPOS.academica}</p></section>
        <section class="card"><h2>Por que sem tons?</h2>
          <p class="small muted">Nomes de cidades e grupos aparecem na grafia comum até a forma com tons ser conferida nas fontes. Nada aqui tem tom inventado.</p></section>
      </aside>
    </div>`;

  for (const b of vista.querySelectorAll("[data-ir]")) b.onclick = () => (location.hash = `atividade/${id}/${b.dataset.ir}`);
  const corpo = $("#corpo");
  const avancar = $("#avancar");
  const guardar = (r) => P.salvarPasso(id, passo, { [passo]: { ...(resp[passo] || {}), ...r } });
  const terminouPasso = () => P.anotarDescoberta(id, p.descoberta);
  const r = resp[passo] || {};

  if (p.tipo === "texto") {
    corpo.innerHTML = p.blocos.map((b) => `<div class="yo-bloco" data-tipo="${b.tipoInfo}"><span class="yo-tag">${TIPOS[b.tipoInfo]}</span><p>${esc(b.texto)}</p></div>`).join("");
  }

  if (p.tipo === "estimativa") {
    const desenhar = () => {
      const escolha = r.escolha;
      corpo.innerHTML = `<p><b>${esc(p.pergunta)}</b></p>
        <div class="yo-opcoes">${p.opcoes.map((o, i) => `<button class="btn yo-opcao ${escolha === undefined ? "" : i === p.certa ? "certa" : i === escolha ? "errada" : ""}" data-i="${i}" ${escolha !== undefined ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>
        ${escolha === undefined ? "" : retorno(escolha === p.certa, " " + p.explicacao, tipoTag(p))}`;
      for (const b of corpo.querySelectorAll("[data-i]")) b.onclick = () => { r.escolha = Number(b.dataset.i); guardar({ escolha: r.escolha }); desenhar(); };
      avancar.toggleAttribute("aria-disabled", escolha === undefined);
    };
    desenhar();
  }

  if (p.tipo === "associar") {
    const ligados = new Set(r.ligados || []);
    let erros = r.erros || 0;
    let sel = null;
    const direita = p.pares.map((x) => x.b).sort((a, b) => a.localeCompare(b));
    const desenhar = (msg = "") => {
      const pronto = ligados.size === p.pares.length;
      corpo.innerHTML = `<div class="yo-par">
          <div class="yo-col">${p.pares.map((x) => `<button class="btn ${ligados.has(x.a) ? "ligado" : ""}" data-a="${esc(x.a)}" aria-pressed="${sel === x.a}">${ligados.has(x.a) ? "✓ " : ""}${esc(x.a)}</button>`).join("")}</div>
          <div class="yo-col">${direita.map((b) => { const usado = p.pares.some((x) => x.b === b && ligados.has(x.a)); return `<button class="btn ${usado ? "ligado" : ""}" data-b="${esc(b)}">${esc(b)}</button>`; }).join("")}</div>
        </div>
        ${msg ? `<div class="yo-retorno" role="status">${msg}</div>` : ""}
        ${pronto ? retorno(erros === 0 ? true : null, " " + p.explicacao, tipoTag(p)) : `<p class="small muted">${esc(p.dica || "Toque numa língua e depois na região.")}</p>`}`;
      for (const b of corpo.querySelectorAll("[data-a]")) b.onclick = () => { if (!ligados.has(b.dataset.a)) { sel = b.dataset.a; desenhar(); } };
      for (const b of corpo.querySelectorAll("[data-b]")) b.onclick = () => {
        if (!sel) return desenhar("Escolha primeiro uma opção na coluna da esquerda.");
        const par = p.pares.find((x) => x.a === sel);
        if (par.b === b.dataset.b) { ligados.add(sel); sel = null; guardar({ ligados: [...ligados], erros }); desenhar(); }
        else { erros++; guardar({ ligados: [...ligados], erros }); const s = sel; sel = null; desenhar(`<b>Ainda não.</b> ${esc(s)} não combina com “${esc(b.dataset.b)}”. Tente outra opção.`); }
      };
      avancar.toggleAttribute("aria-disabled", !pronto);
    };
    desenhar();
  }

  if (p.tipo === "vf") {
    const marc = { ...(r.marcadas || {}) };
    const desenhar = () => {
      corpo.innerHTML = `<ul class="yo-vf">${p.itens.map((it, i) => {
        const m = marc[i];
        const btn = (v, rot) => `<button class="btn yo-opcao ${m === undefined ? "" : v === it.certo ? "certa" : m === v ? "errada" : ""}" data-i="${i}" data-v="${v}" ${m !== undefined ? "disabled" : ""}>${rot}</button>`;
        return `<li><p><b>${esc(it.frase)}</b></p><div class="row">${btn(true, "Verdadeiro")}${btn(false, "Falso")}</div>${m === undefined ? "" : retorno(m === it.certo, " " + it.explicacao)}</li>`;
      }).join("")}</ul>`;
      for (const b of corpo.querySelectorAll("[data-v]")) b.onclick = () => { marc[b.dataset.i] = b.dataset.v === "true"; guardar({ marcadas: marc }); desenhar(); };
      avancar.toggleAttribute("aria-disabled", Object.keys(marc).length < p.itens.length);
    };
    desenhar();
  }

  // Escolher uma categoria para cada frase, com explicação na hora.
  if (p.tipo === "classificar") {
    const marc = { ...(r.marcadas || {}) };
    const desenhar = () => {
      corpo.innerHTML = `<ul class="yo-vf">${p.itens.map((it, i) => {
        const m = marc[i];
        return `<li><p><b>${esc(it.frase)}</b></p><div class="row">${p.categorias.map((c, k) =>
          `<button class="btn yo-opcao ${m === undefined ? "" : k === it.certa ? "certa" : k === m ? "errada" : ""}" data-i="${i}" data-k="${k}" ${m !== undefined ? "disabled" : ""}>${esc(c)}</button>`).join("")}</div>${m === undefined ? "" : retorno(m === it.certa, " " + it.explicacao)}</li>`;
      }).join("")}</ul>`;
      for (const b of corpo.querySelectorAll("[data-k]")) b.onclick = () => { marc[b.dataset.i] = Number(b.dataset.k); guardar({ marcadas: marc }); desenhar(); };
      avancar.toggleAttribute("aria-disabled", Object.keys(marc).length < p.itens.length);
    };
    desenhar();
  }

  // Tocar nos acontecimentos em ordem; a data só aparece depois do acerto.
  if (p.tipo === "ordenar") {
    let feitos = r.feitos || 0;
    let erros = r.erros || 0;
    const opcoes = p.itens.map((it, i) => ({ ...it, i })).sort((a, b) => a.texto.localeCompare(b.texto));
    const desenhar = (msg = "") => {
      const pronto = feitos === p.itens.length;
      corpo.innerHTML = `${feitos ? `<ol class="yo-linha">${p.itens.slice(0, feitos).map((it) => `<li><b>${esc(it.quando)}</b><span>${esc(it.texto)}</span></li>`).join("")}</ol>` : ""}
        ${pronto ? "" : `<div class="yo-opcoes">${opcoes.filter((o) => o.i >= feitos).map((o) => `<button class="btn yo-opcao" data-o="${o.i}">${esc(o.texto)}</button>`).join("")}</div>`}
        ${msg ? `<div class="yo-retorno" role="status">${msg}</div>` : ""}
        ${pronto ? retorno(erros === 0 ? true : null, " " + p.explicacao, tipoTag(p)) : ""}`;
      for (const b of corpo.querySelectorAll("[data-o]")) b.onclick = () => {
        const i = Number(b.dataset.o);
        if (i === feitos) { feitos++; guardar({ feitos, erros }); desenhar(); }
        else { erros++; guardar({ feitos, erros }); desenhar(`<b>Ainda não.</b> Algo aconteceu antes de “${esc(p.itens[i].texto)}”.`); }
      };
      avancar.toggleAttribute("aria-disabled", !pronto);
    };
    desenhar();
  }

  if (p.tipo === "reflexao") {
    corpo.innerHTML = `<label for="reflexao" class="yo-tag">Sua reflexão (fica salva neste navegador)</label>
      <textarea id="reflexao" placeholder="Escreva com calma. Não existe resposta certa."></textarea>
      <div id="teclado"></div><p class="small muted" id="salvo" aria-live="polite"></p>`;
    const campo = $("#reflexao");
    campo.value = r.texto || "";
    $("#teclado").append(criarTeclado(campo));
    let t;
    campo.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { guardar({ texto: campo.value }); $("#salvo").textContent = "Salvo."; }, 400); });
  }

  // Passos com exercício só avançam depois de respondidos.
  avancar.addEventListener("click", (e) => {
    if (avancar.hasAttribute("aria-disabled")) { e.preventDefault(); avancar.textContent = "Responda primeiro ↑"; return; }
    terminouPasso();
    if (p.tipo === "reflexao") guardar({ texto: $("#reflexao").value });
    if (passo === passos.length - 1) P.concluir(id, ativ.conquista, ativ.titulo);
  });
}

function telaFim(id, ativ, trilho, voltar) {
  const d = P.ler();
  const minhas = d.descobertas.filter((x) => x.id === id);
  const seguintes = TRILHAS.filter((t) => (ativ.seguinte || []).includes(t.id));
  const proxima = ATIVIDADES.find((a) => a.id === ativ.proxima);
  const refs = [...new Set(PASSOS[id].flatMap((p) => [...(p.fontes || []), ...(p.blocos || []).flatMap((b) => b.fontes || [])]))];
  vista.innerHTML = `
    <div class="yo-ativ"><article class="yo-leitura">
      <div><p class="eyebrow">${esc(ativ.titulo)}</p>${trilho}<h1>Atividade concluída</h1></div>
      <p><span class="yo-pilula ok">Pequena conquista: ${esc(ativ.conquista)}</span></p>
      <h2>O que você descobriu</h2>
      <ul class="yo-lista">${minhas.map((x) => `<li>${esc(x.texto)}</li>`).join("")}</ul>
      <h2>Para continuar</h2>
      <div class="yo-grade">${proxima ? cardAtividade(proxima, true) : ""}${seguintes.map((t) => `<a class="yo-card" href="#trilha/${t.id}"><span class="num">${t.num}</span><h3>${esc(t.titulo)}</h3><p>${esc(t.gancho)}</p></a>`).join("")}</div>
      <div class="yo-acoes"><a class="btn" href="#atividade/${id}/0">Rever desde o início</a><a class="btn prim" href="${voltar.href}">${ativ.trilha === "inicio" ? "Voltar ao início" : "Voltar à trilha"}</a></div>
    </article>
    <aside class="yo-aside"><section class="card"><h2>Referências da atividade</h2>
      <div class="yo-fonte">${fontes(refs)}</div></section></aside></div>`;
  for (const b of vista.querySelectorAll("[data-ir]")) b.onclick = () => (location.hash = `atividade/${id}/${b.dataset.ir}`);
}

// A barra da conta (nome, Painel, Sair) entra no topo do <body>; aqui ela vai para a coluna principal.
new MutationObserver((_, obs) => {
  const barra = document.querySelector("body > .calu-conta");
  if (barra) { $("#main").prepend(barra); obs.disconnect(); }
}).observe(document.body, { childList: true });

montarMenu();
window.addEventListener("hashchange", rota);
rota();
