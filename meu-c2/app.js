// Área pessoal de C2: quatro habilidades, áreas de trabalho e o banco de palavras que liga tudo.
import { AREAS, HABILIDADES, LEITURAS, ESCUTAS, PODCASTS, ESCRITAS, FALAS, CRITERIOS_FALA, REESCRITAS, LEXICO } from "./dados.js";
import * as E from "./estado.js";
import * as P from "./palavras.js";
import { falar, calar } from "./voz.js";

const { esc } = P;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const vista = $("#vista");
const nomeArea = (id) => AREAS.find((a) => a.id === id)?.nome || "Sem área";
const LISTAS = { ler: LEITURAS, ouvir: ESCUTAS, escrever: ESCRITAS, falar: FALAS, reescrever: REESCRITAS };
const ESTAGIOS = { nova: "nova", treino: "em treino", minha: "minha" };
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const capa = (sobre, titulo, texto, en) => `<header class="c2-capa"><p class="eyebrow">${esc(sobre)}</p><h1${en ? ' lang="en"' : ""}>${esc(titulo)}</h1>${texto ? `<p class="lead">${esc(texto)}</p>` : ""}</header>`;
const botaoVoz = (t, rotulo = "Ouvir") => `<button type="button" class="c2-voz" data-falar="${esc(t)}" aria-label="${esc(rotulo)}: ${esc(t)}">▶ ${esc(rotulo)}</button>`;
const retorno = (ok, titulo, texto) => `<div class="c2-retorno ${ok ? "ok" : "nao"}" role="status"><b>${esc(titulo)}</b> ${esc(texto)}</div>`;
const selo = (p) => `<span class="c2-selo ${P.estagio(p)}">${ESTAGIOS[P.estagio(p)]}</span>`;

// Tudo que precisa parar quando a tela muda (voz, cronômetro, gravação).
let parar = [];
const aoSair = (fn) => parar.push(fn);

$("#nav").innerHTML = `<a href="#inicio">Início</a><a href="#palavras">Minhas palavras</a>${HABILIDADES.map((h) => `<a href="#${h.id}">${h.nome}</a>`).join("")}<a href="#areas">Áreas</a><a href="#ajustes">Ajustes</a>`;

function rota() {
  calar();
  for (const f of parar) f();
  parar = [];
  let h = "inicio";
  try { h = decodeURIComponent(location.hash.slice(1)) || "inicio"; } catch { /* endereço quebrado: início */ }
  const [tipo, id] = h.split("/");
  const x = LISTAS[tipo]?.find((e) => e.id === id);
  if (x) ({ ler: telaLer, ouvir: telaOuvir, escrever: telaEscrever, falar: telaFalar, reescrever: telaReescrever })[tipo](x);
  else if (HABILIDADES.some((k) => k.id === tipo)) telaHabilidade(tipo);
  else if (tipo === "palavras") telaPalavras(id);
  else if (tipo === "praticar") telaPraticar();
  else if (tipo === "areas" && AREAS.some((a) => a.id === id)) telaArea(id);
  else if (tipo === "areas") telaAreas();
  else if (tipo === "ajustes") telaAjustes();
  else telaInicio();
  const base = { reescrever: "escrever", praticar: "palavras" }[tipo] || tipo;
  for (const a of $$("#nav a")) a.getAttribute("href") === "#" + base ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  $("#guardarSel").hidden = true;
  vista.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

// ---------- início ----------
const chaves = (hab) => [...LISTAS[hab].map((x) => `${hab}/${x.id}`), ...(hab === "escrever" ? REESCRITAS.map((x) => "reescrever/" + x.id) : [])];
// O próximo é o que nunca foi feito; depois, o feito há mais tempo.
function proximo(hab) {
  const f = E.ler().feitos;
  const k = chaves(hab).filter((c) => c.startsWith(hab + "/"));
  return k.find((c) => !f[c]) || [...k].sort((a, b) => f[a].ultima.localeCompare(f[b].ultima))[0];
}
const doItem = (chave) => { const [t, id] = chave.split("/"); return LISTAS[t].find((x) => x.id === id); };

function telaInicio() {
  const d = E.ler();
  const devidas = d.palavras.filter((p) => P.vencida(p)).length;
  const minhas = d.palavras.filter((p) => P.estagio(p) === "minha").length;
  vista.innerHTML = `${capa("Área pessoal", "Meu C2", "Quatro habilidades, as suas áreas de trabalho e um lugar para as palavras novas entrarem em uso.")}
    <section class="c2-bloco c2-rapido"><h2>Encontrou uma palavra?</h2>
      <form id="rapido" class="c2-linha" autocomplete="off"><label class="c2-cresce">Palavra ou expressão em inglês<input name="termo" required lang="en" autocapitalize="off"></label><button class="btn prim">Guardar</button></form>
      <p class="muted">${d.palavras.length ? `${plural(d.palavras.length, "palavra guardada", "palavras guardadas")}, ${plural(minhas, "já é sua", "já são suas")}.` : "Uma palavra vira sua depois de três usos em frases suas, pelo menos um deles falando."}</p>
      ${d.palavras.length ? `<div class="c2-linha">${devidas ? `<a class="btn" href="#praticar">Praticar ${plural(Math.min(devidas, 8), "palavra", "palavras")}</a>` : `<p>Nada para praticar hoje. As palavras voltam sozinhas no dia certo.</p>`}<a class="btn" href="#palavras">Ver todas</a></div>` : ""}</section>
    <h2>As quatro habilidades</h2>
    <div class="c2-cartoes">${HABILIDADES.map((h) => {
      const k = chaves(h.id), n = k.filter((c) => d.feitos[c]).length, p = proximo(h.id), x = doItem(p);
      return `<div class="c2-cartao"><h3><a href="#${h.id}">${h.nome}</a></h3><p class="muted">${esc(h.pede)}</p><p class="small muted">${n} de ${k.length} feitos</p><p class="small muted">A seguir</p><a class="btn" href="#${p}">${esc(x.titulo)}</a></div>`;
    }).join("")}</div>
    <h2>Por área de trabalho</h2><ul class="c2-lista">${AREAS.map(linhaArea).join("")}</ul>`;
  $("#rapido").onsubmit = (e) => { e.preventDefault(); abrirForm({ termo: e.target.termo.value.trim() }, null, (id) => { location.hash = "palavras/" + id; }); };
}

function linhaArea(a) {
  const n = E.ler().palavras.filter((p) => p.area === a.id).length;
  return `<li><a href="#areas/${a.id}"><b>${esc(a.nome)}</b><span>${esc(a.resumo)}</span><span class="muted">${n ? plural(n, "palavra sua", "palavras suas") : ""}</span></a></li>`;
}

function linha(chave, comArea) {
  const x = doItem(chave), f = E.ler().feitos[chave];
  const hab = { ler: "Leitura", ouvir: "Escuta", escrever: "Escrita", falar: "Fala", reescrever: "Reescrita" }[chave.split("/")[0]];
  return `<li><a href="#${chave}"><b>${esc(x.titulo)}</b><span>${esc(comArea ? nomeArea(x.area) : hab)}</span><span class="muted">${f ? (f.total ? `${f.acertos} de ${f.total}` : "Feito") : ""}</span></a></li>`;
}

function telaHabilidade(hab) {
  const h = HABILIDADES.find((x) => x.id === hab);
  vista.innerHTML = `${capa(h.rotulo, h.nome, h.pede)}
    <ul class="c2-lista">${LISTAS[hab].map((x) => linha(`${hab}/${x.id}`, true)).join("")}</ul>
    ${hab === "escrever" ? `<h2>Reescrita</h2><p class="muted">Dizer o mesmo com outra estrutura, usando a palavra dada. É o exercício que mais solta a escrita, e também aparece na <a href="https://www.cambridgeenglish.org/exams-and-tests/qualifications/proficiency/format/" target="_blank" rel="noopener">prova C2 Proficiency</a>.</p><ul class="c2-lista">${REESCRITAS.map((x) => linha("reescrever/" + x.id, true)).join("")}</ul>` : ""}
    ${hab === "ouvir" ? telaPodcasts() : ""}`;
  if (hab === "ouvir") ligarNotas("#diario", "diario-escuta");
}

const linhaPod = (p) => `<li><a href="${esc(p.url)}" target="_blank" rel="noopener"><b>${esc(p.nome)}</b><span>${esc(p.sobre)}</span><span class="muted">${esc(p.quem)}</span></a></li>`;
const telaPodcasts = () => `<h2>Escuta com gente de verdade</h2>
  <p>A voz do navegador é limpa demais para o C2. Para sotaque, pressa e gente falando junto, escolha um episódio e ouça dez minutos em três voltas:</p>
  <ol class="c2-passos"><li>Sem pausar. Escreva em uma frase o que a pessoa defende.</li><li>De novo, parando onde ela muda de ideia, ironiza ou recua.</li><li>Só dois minutos, anotando três expressões que você quer para si.</li></ol>
  <ul class="c2-lista">${PODCASTS.map(linhaPod).join("")}</ul>
  <label>Diário de escuta<textarea id="diario" placeholder="Episódio, a ideia em uma frase, três expressões"></textarea></label><p class="small muted">Fica guardado enquanto você escreve. As expressões podem ir para as suas palavras: selecione no texto e toque em Guardar, ou use o botão abaixo.</p><p><button type="button" class="btn" data-nova>Guardar uma expressão</button></p>`;

function ligarNotas(sel, chave) {
  const el = $(sel);
  el.value = E.ler().textos[chave] || "";
  el.addEventListener("input", () => E.mudar((d) => { d.textos[chave] = el.value; }));
  return el;
}

// ---------- áreas ----------
function telaAreas() {
  vista.innerHTML = `${capa("Áreas", "O inglês de cada trabalho", "Leitura, escuta, escrita, fala, reescrita e palavras reunidas por assunto.")}<ul class="c2-lista">${AREAS.map(linhaArea).join("")}</ul>`;
}

function telaArea(id) {
  const a = AREAS.find((x) => x.id === id);
  const itens = Object.keys(LISTAS).flatMap((t) => LISTAS[t].filter((x) => x.area === id).map((x) => `${t}/${x.id}`));
  const desenhar = () => {
    const tem = new Set(E.ler().palavras.map((p) => P.normal(p.termo)));
    const suas = E.ler().palavras.filter((p) => p.area === id && !LEXICO[id].some((l) => P.normal(l[0]) === P.normal(p.termo)));
    vista.innerHTML = `${capa("Área", a.nome, a.resumo)}
      <h2>Praticar</h2><ul class="c2-lista">${itens.map((c) => linha(c)).join("")}${PODCASTS.filter((p) => p.area === id).map(linhaPod).join("")}</ul>
      <h2>Palavras desta área</h2><p class="muted">Escolha só as que você quer usar. Elas entram em Minhas palavras.</p>
      <ul class="c2-gloss">${LEXICO[id].map(([t, s, ex, n], i) => `<li><div class="c2-linha"><b class="c2-verbete" lang="en">${esc(t)}</b>${botaoVoz(ex)}<button type="button" class="btn c2-fim" data-levar="${i}" ${tem.has(P.normal(t)) ? "disabled" : ""}>${tem.has(P.normal(t)) ? "Guardada" : "Guardar"}</button></div><p lang="en">${esc(s)}</p><p lang="en" class="c2-ex">${esc(ex)}</p><p class="small muted">${esc(n)}</p></li>`).join("")}</ul>
      ${suas.length ? `<h2>Que você trouxe</h2><ul class="c2-lista">${suas.map((p) => `<li><a href="#palavras/${esc(p.id)}"><b lang="en">${esc(p.termo)}</b><span lang="en">${esc(p.sentido)}</span><span>${selo(p)}</span></a></li>`).join("")}</ul>` : ""}
      <p><button type="button" class="btn" data-nova="${id}">Adicionar uma palavra minha</button></p>`;
  };
  desenhar();
  vista.onclick = (e) => {
    const b = e.target.closest("[data-levar]");
    if (!b) return;
    const [termo, sentido, exemplo, nota, formas = ""] = LEXICO[id][b.dataset.levar];
    E.guardar({ termo, sentido, exemplo, nota, formas, area: id, fonte: "Lista da área" });
    b.textContent = "Guardada"; b.disabled = true;
  };
  aoSair(() => { vista.onclick = null; });
}

// ---------- formulário de palavra (um só, usado em toda a página) ----------
const dialogo = document.createElement("dialog");
dialogo.className = "c2-dialogo";
document.body.append(dialogo);
function abrirForm(p = {}, id = null, depois = null) {
  const campo = (k, rotulo, extra = "") => `<label>${rotulo}<input name="${k}" value="${esc(p[k] || "")}" ${extra}></label>`;
  dialogo.innerHTML = `<form method="dialog" autocomplete="off"><h2>${id ? "Editar palavra" : "Palavra nova"}</h2>
    ${campo("termo", "Palavra ou expressão", 'required lang="en" autocapitalize="off"')}
    ${campo("sentido", "O que quer dizer (em inglês, com as suas palavras)", 'lang="en"')}
    <label>Frase em que você encontrou<textarea name="exemplo" lang="en">${esc(p.exemplo || "")}</textarea></label>
    <label>Área<select name="area"><option value="">Sem área</option>${AREAS.map((a) => `<option value="${a.id}" ${p.area === a.id ? "selected" : ""}>${esc(a.nome)}</option>`).join("")}</select></label>
    <details ${p.combina || p.formas || p.nota || p.fonte ? "open" : ""}><summary>Mais detalhes</summary>
      ${campo("combina", "Anda junto com (collocations)", 'lang="en"')}
      ${campo("formas", "Formas irregulares, separadas por vírgula (ex.: bore, borne)", 'lang="en" autocapitalize="off"')}
      ${campo("fonte", "De onde veio")}${campo("nota", "Anotação")}</details>
    <p class="aviso" id="repetida" hidden></p>
    <div class="c2-linha"><button class="btn prim">Guardar</button><button type="button" class="btn" data-fechar>Cancelar</button></div></form>`;
  const f = $("form", dialogo);
  f.onsubmit = (e) => {
    e.preventDefault();
    const x = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]));
    if (!x.termo) return f.termo.focus();
    const outra = E.ler().palavras.find((q) => q.id !== id && P.normal(q.termo) === P.normal(x.termo));
    if (outra) { const r = $("#repetida"); r.hidden = false; r.innerHTML = `Você já guardou essa. <a href="#palavras/${esc(outra.id)}">Abrir a que existe</a>`; $("a", r).onclick = () => dialogo.close(); return; }
    const novo = E.guardar(x, id);
    dialogo.close();
    depois ? depois(novo) : avisar(`“${x.termo}” guardada.`);
  };
  $("[data-fechar]", dialogo).onclick = () => dialogo.close();
  dialogo.showModal();
  (p.termo ? f.sentido : f.termo).focus();
}

let sumir;
function avisar(texto) {
  let a = $("#avisoC2");
  if (!a) { a = document.createElement("p"); a.id = "avisoC2"; a.className = "c2-toast"; a.setAttribute("role", "status"); document.body.append(a); }
  a.textContent = texto; a.hidden = false;
  clearTimeout(sumir);
  sumir = setTimeout(() => { a.hidden = true; }, 3000);
}

// Selecionou um trecho curto num texto? Aparece o botão para guardar, com a frase inteira junto.
let selecao = null;
document.addEventListener("selectionchange", () => {
  const b = $("#guardarSel");
  const s = getSelection();
  const campo = document.activeElement?.id === "diario" ? document.activeElement : null;
  const t = (campo ? campo.value.slice(campo.selectionStart, campo.selectionEnd) : s.toString()).replace(/\s+/g, " ").replace(/^[\s.,;:!?“”"()]+|[\s.,;:!?“”"()]+$/g, "");
  const alvo = campo || (s.anchorNode && s.anchorNode.parentElement?.closest("[data-texto]"));
  if (!t || !alvo || t.length > 60 || P.pedacos(t).length > 6) { b.hidden = true; return; }
  const paragrafo = campo ? campo.value : (s.anchorNode.parentElement.closest("p,li")?.textContent || "");
  selecao = { termo: t, exemplo: P.frases(paragrafo).find((f) => f.includes(t)) || "", area: alvo.dataset.area || "", fonte: alvo.dataset.texto || "Diário de escuta" };
  b.textContent = `Guardar “${t}”`;
  b.hidden = false;
});
$("#guardarSel").addEventListener("pointerdown", (e) => e.preventDefault());
$("#guardarSel").onclick = () => { const s = selecao; $("#guardarSel").hidden = true; getSelection().removeAllRanges(); abrirForm(s); };

// ---------- minhas palavras ----------
function telaPalavras(id) {
  if (id && E.palavra(id)) return telaPalavra(id);
  const f = { busca: "", area: "", estagio: "" };
  vista.innerHTML = `${capa("Minhas palavras", "Palavras para usar, não para colecionar", "Cada uma vira sua depois de três usos em frases suas, pelo menos um deles falando.")}
    <div class="c2-linha"><button type="button" class="btn prim" data-nova>Adicionar palavra</button><a class="btn" href="#praticar">Praticar</a></div>
    <div class="c2-filtros"><label>Buscar<input type="search" id="busca" autocomplete="off"></label>
      <label>Área<select id="area"><option value="">Todas</option>${AREAS.map((a) => `<option value="${a.id}">${esc(a.nome)}</option>`).join("")}</select></label>
      <label>Estágio<select id="estagio"><option value="">Todos</option>${Object.entries(ESTAGIOS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label></div>
    <p class="muted" id="conta" role="status"></p><ul class="c2-lista" id="lista"></ul>`;
  const desenhar = () => {
    const todas = E.ler().palavras, b = P.normal(f.busca);
    const l = todas.filter((p) => (!b || P.normal(`${p.termo} ${p.sentido} ${p.exemplo} ${p.nota}`).includes(b)) && (!f.area || p.area === f.area) && (!f.estagio || P.estagio(p) === f.estagio)).reverse();
    $("#conta").textContent = plural(l.length, "palavra", "palavras");
    $("#lista").innerHTML = l.map((p) => `<li><a href="#palavras/${esc(p.id)}"><b lang="en">${esc(p.termo)}</b><span lang="en">${esc(p.sentido || p.exemplo)}</span><span>${selo(p)}</span></a></li>`).join("")
      || `<li class="c2-vazio">${todas.length ? "Nada com esse filtro." : `Ainda não há palavras. Adicione uma, selecione um trecho em qualquer <a href="#ler">leitura</a> ou escolha das listas de cada <a href="#areas">área</a>.`}</li>`;
  };
  for (const k of Object.keys(f)) $("#" + k).addEventListener("input", (e) => { f[k] = e.target.value; desenhar(); });
  aoGuardarNova = desenhar;
  aoSair(() => { aoGuardarNova = null; });
  desenhar();
}
let aoGuardarNova = null;

function telaPalavra(id) {
  const p = E.palavra(id);
  const dl = [["Anda junto com", p.combina], ["Outras formas", p.formas], ["Área", p.area && nomeArea(p.area)], ["De onde veio", p.fonte], ["Anotação", p.nota]].filter(([, v]) => v);
  vista.innerHTML = `<p><a href="#palavras">← Minhas palavras</a></p>
    <header class="c2-capa"><h1 lang="en">${esc(p.termo)}</h1><div class="c2-linha">${selo(p)}<span class="muted">${esc(P.falta(p))}</span>${botaoVoz(p.termo)}</div></header>
    ${p.sentido ? `<p class="c2-frase" lang="en">${esc(p.sentido)}</p>` : `<p class="muted">Ainda sem sentido anotado. Use Editar para escrever com as suas palavras.</p>`}
    ${p.exemplo ? `<blockquote lang="en">${esc(p.exemplo)} ${botaoVoz(p.exemplo, "Frase")}</blockquote>` : ""}
    ${dl.length ? `<dl class="c2-ficha">${dl.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
    <section class="c2-bloco"><h2>Usar agora</h2><div id="uso"></div></section>
    <h2>Onde você já usou</h2><ul class="c2-usos" id="usos">${p.usos.map((u) => `<li><p lang="en">${esc(u.texto)}</p><p class="small muted">${u.onde === "fala" ? "Falando" : "Escrevendo"}, ${new Date(u.em).toLocaleDateString("pt-BR")} <button type="button" class="c2-link" data-copiar="${esc(P.perguntaFrase(u.texto, p))}">Copiar pergunta para o Claude</button> <button type="button" class="c2-link" data-tirar="${esc(u.id)}">Remover</button></p></li>`).join("") || `<li class="c2-vazio">Nenhum uso ainda.</li>`}</ul>
    <div class="c2-linha"><button type="button" class="btn" id="editar">Editar</button><button type="button" class="btn" id="apagar">Apagar palavra</button><button type="button" class="btn" id="apagarSim" hidden>Apagar de vez, com os usos</button></div>`;
  formUso($("#uso"), p, () => telaPalavra(id));
  $("#editar").onclick = () => abrirForm(p, id, () => telaPalavra(id));
  $("#apagar").onclick = () => { $("#apagar").hidden = true; $("#apagarSim").hidden = false; $("#apagarSim").focus(); };
  $("#apagarSim").onclick = () => { E.mudar((d) => { d.palavras = d.palavras.filter((x) => x.id !== id); }); location.hash = "palavras"; };
  $("#usos").onclick = (e) => { const t = e.target.dataset?.tirar; if (t) { E.mudar((d) => { const x = d.palavras.find((y) => y.id === id); x.usos = x.usos.filter((u) => u.id !== t); }); telaPalavra(id); } };
}

// Campo "escreva uma frase sua". Só guarda se a palavra estiver na frase; não diz que a frase está certa.
function formUso(el, p, depois) {
  el.innerHTML = `<form class="c2-uso" autocomplete="off"><label>Uma frase sua, de algo que você poderia mesmo dizer<textarea name="frase" lang="en" required></textarea></label>
    <div class="c2-linha"><button class="btn prim" value="escrita">Guardar frase escrita</button><button class="btn" value="fala">Eu disse isso em voz alta</button></div><div class="c2-lugar"></div></form>`;
  $("form", el).onsubmit = (e) => {
    e.preventDefault();
    const frase = e.target.frase.value.trim(), onde = e.submitter?.value === "fala" ? "fala" : "escrita";
    const lugar = $(".c2-lugar", el);
    if (!P.achar(frase, p.termo, p.formas)) { lugar.innerHTML = retorno(false, "Não achei a palavra na frase.", `Procurei por “${p.termo}”. Se for uma forma irregular, anote em Editar, em Mais detalhes.`); return; }
    if (P.normal(frase) === P.normal(p.exemplo)) { lugar.innerHTML = retorno(false, "Essa é a frase de exemplo.", "Escreva uma sua: outro assunto, outra pessoa, outro tempo verbal."); return; }
    if (!E.usar(p.id, frase, onde)) { lugar.innerHTML = retorno(false, "Essa frase já está guardada.", "Tente a palavra em outro contexto."); return; }
    depois(frase);
  };
}

// ---------- praticar palavras: lembrar, depois usar ----------
function telaPraticar() {
  const fila = E.ler().palavras.filter((p) => P.vencida(p)).sort((a, b) => (a.proxima || "").localeCompare(b.proxima || "")).slice(0, 8).map((p) => p.id);
  if (!fila.length) {
    vista.innerHTML = `${capa("Praticar", "Nada para hoje", E.ler().palavras.length ? "As palavras voltam sozinhas no dia certo. Se quiser, use uma delas num texto ou numa fala." : "Guarde algumas palavras primeiro.")}<div class="c2-linha"><a class="btn prim" href="#palavras">Minhas palavras</a><a class="btn" href="#escrever">Escrever</a><a class="btn" href="#falar">Falar</a></div>`;
    return;
  }
  let i = 0, certas = 0, usadas = 0;
  const passo = () => {
    if (i >= fila.length) {
      vista.innerHTML = `${capa("Praticar", "Feito", `Você lembrou ${certas} de ${fila.length} de primeira e escreveu ${plural(usadas, "frase nova", "frases novas")}.`)}<div class="c2-linha"><a class="btn" href="#inicio">Parar por aqui</a><a class="btn prim" href="#${proximo("falar")}">Usar falando</a></div>`;
      window.scrollTo(0, 0);
      return;
    }
    const p = E.palavra(fila[i]);
    const partes = P.abrirLacuna(p.exemplo, p.termo, p.formas);
    const alvo = partes || P.pedacos(p.termo).flatMap((x, k) => [...(k ? [{ texto: " " }] : []), { lacuna: [p.termo.slice(x.i, x.f)] }]);
    vista.innerHTML = `<div class="c2-sessao"><p class="eyebrow">Palavra ${i + 1} de ${fila.length}</p><h1 class="c2-titulo">Lembrar</h1>
      ${p.sentido ? `<p class="c2-frase" lang="en">${esc(p.sentido)}</p>` : `<p class="muted">Sem sentido anotado. Começa com “${esc(p.termo[0])}”.</p>`}<div id="corpo"></div><section id="depois" hidden><h2>Agora use</h2><div id="uso"></div></section>
      <div class="c2-linha"><button type="button" class="btn" id="seguir" hidden>${i === fila.length - 1 ? "Concluir" : "Próxima palavra"}</button></div></div>`;
    campos($("#corpo"), alvo, { porque: p.nota, ingles: p.exemplo || p.termo }, (ok) => {
      E.lembrar(p.id, ok);
      if (ok) certas++;
      $("#depois").hidden = $("#seguir").hidden = false;
      formUso($("#uso"), p, (frase) => { usadas++; $("#uso").innerHTML = `${retorno(true, "Guardada.", P.falta(E.palavra(p.id)) || "Esta palavra é sua.")}<p lang="en">${esc(frase)}</p><button type="button" class="c2-link" data-copiar="${esc(P.perguntaFrase(frase, p))}">Copiar pergunta para o Claude</button>`; $("#seguir").focus(); });
    });
    $("#seguir").onclick = () => { i++; passo(); vista.focus({ preventScroll: true }); };
    window.scrollTo(0, 0);
  };
  passo();
}

// Frase com lacunas, um campo por palavra. Chama aoAcertar(certoDePrimeira).
function campos(el, partes, { porque, pt, ingles, trava = true }, aoAcertar) {
  let tentativas = 0, mostrou = false, n = 0;
  el.innerHTML = `<form class="c2-cloze" autocomplete="off"><p class="c2-frase" lang="en">${partes.map((x) => (x.lacuna ? `<input data-n="${n++}" size="${Math.max(4, x.lacuna[0].length + 1)}" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Palavra ${n}">` : esc(x.texto))).join("")}</p>
    <div class="c2-linha"><button class="btn prim">Conferir</button><button type="button" class="btn" data-mostrar hidden>Mostrar resposta</button></div><div class="c2-lugar"></div></form>`;
  const certas = partes.filter((x) => x.lacuna).map((x) => x.lacuna);
  const ins = $$("input", el), lugar = $(".c2-lugar", el);
  $("form", el).onsubmit = (e) => {
    e.preventDefault();
    const vazio = ins.find((x) => !x.value.trim());
    if (vazio) { vazio.focus(); lugar.innerHTML = retorno(false, "Falta uma palavra.", "Cada campo leva uma palavra só."); $("[data-mostrar]", el).hidden = false; return; }
    tentativas++;
    const ok = ins.map((x, k) => certas[k].some((c) => P.normal(c) === P.normal(x.value)));
    ins.forEach((x, k) => { x.classList.toggle("certa", ok[k]); x.classList.toggle("errada", !ok[k]); x.setAttribute("aria-invalid", String(!ok[k])); });
    if (ok.every(Boolean)) {
      if (trava) { ins.forEach((x) => { x.readOnly = true; }); $("form > .c2-linha", el).hidden = true; }
      lugar.innerHTML = retorno(true, mostrou ? "Agora leia em voz alta." : "Isso.", porque || "") + (pt ? `<p class="muted">${esc(pt)}</p>` : "") + botaoVoz(ingles);
      aoAcertar(tentativas === 1 && !mostrou);
      return;
    }
    const erradas = ins.filter((_, k) => !ok[k]).map((x) => `“${x.value.trim()}”`).join(", ");
    lugar.innerHTML = retorno(false, "Ainda não.", `${erradas} não ${ok.filter((x) => !x).length === 1 ? "encaixa" : "encaixam"} aqui. ${porque || ""}`);
    $("[data-mostrar]", el).hidden = false;
  };
  $("[data-mostrar]", el).onclick = () => { mostrou = true; ins.forEach((x, k) => { x.value = certas[k][0]; }); $("form", el).requestSubmit(); };
}

// ---------- perguntas ----------
function perguntas(el, lista, semente, aoFim) {
  const notas = new Array(lista.length).fill(null), certasJa = new Set();
  el.innerHTML = lista.map((q, i) => `<section class="c2-pergunta" data-i="${i}"><h3 lang="en">${i + 1}. ${esc(q.p)}</h3><div class="c2-opcoes" lang="en">${P.embaralhar(q.o.map((_, k) => k), semente + i).map((k) => `<button type="button" class="btn c2-opcao" data-k="${k}">${esc(q.o[k][0])}</button>`).join("")}</div><div class="c2-lugar"></div></section>`).join("");
  el.onclick = (e) => {
    const b = e.target.closest(".c2-opcao");
    if (!b) return;
    const s = b.closest(".c2-pergunta"), i = Number(s.dataset.i), k = Number(b.dataset.k), ok = k === 0;
    notas[i] ??= ok;
    for (const x of $$(".c2-opcao", s)) x.classList.remove("certa", "errada");
    b.classList.add(ok ? "certa" : "errada");
    $(".c2-lugar", s).innerHTML = retorno(ok, ok ? "Isso." : "Não é essa.", lista[i].o[k][1]);
    if (ok) certasJa.add(i);
    if (certasJa.size === lista.length && aoFim) { const f = aoFim; aoFim = null; f(notas.filter(Boolean).length); }
  };
}
const topo = (hab, x) => `<p><a href="#${hab}">← ${HABILIDADES.find((h) => h.id === hab).nome}</a> <span class="muted">· ${esc(nomeArea(x.area))}</span></p>`;
const fecho = (hab) => { const p = proximo(hab); return `<div class="c2-linha"><a class="btn" href="#inicio">Parar por aqui</a><a class="btn prim" href="#${p}">${esc(doItem(p).titulo)}</a></div>`; };

// ---------- leitura ----------
function telaLer(x) {
  vista.innerHTML = `${topo("ler", x)}<div class="c2-dupla"><div><h1 lang="en">${esc(x.titulo)}</h1>
    <article class="c2-texto" lang="en" data-texto="${esc(x.titulo)}" data-area="${x.area}">${x.texto.map((p) => `<p>${esc(p)}</p>`).join("")}</article>
    <p class="small muted">Selecione uma palavra no texto para guardar com a frase.</p></div>
    <div><h2>O que está por trás</h2><div id="qs"></div><div id="fim"></div></div></div>`;
  perguntas($("#qs"), x.perguntas, x.id, (n) => {
    E.feito("ler/" + x.id, n, x.perguntas.length);
    $("#fim").innerHTML = `<section class="c2-bloco"><h2>Para fechar</h2><label>Resuma a posição do texto em uma frase, sem repetir as palavras dele<textarea id="resumo" lang="en"></textarea></label>${fecho("ler")}</section>`;
    ligarNotas("#resumo", "resumo/" + x.id);
  });
}

// ---------- escuta ----------
function telaOuvir(x) {
  vista.innerHTML = `${topo("ouvir", x)}<div class="c2-sessao"><h1 lang="en">${esc(x.titulo)}</h1><p class="lead">${esc(x.cena)}</p>
    <section class="c2-bloco"><div class="c2-linha"><button type="button" class="btn prim" id="tocar">▶ Ouvir</button><button type="button" class="btn" id="rapido">▶ Mais rápido</button><button type="button" class="btn" id="calar">Parar</button></div><p class="muted" id="estadoVoz" role="status">Ouça uma vez inteira antes de olhar as perguntas.</p></section>
    <div id="qs"></div><div id="ditado"></div>
    <details class="c2-detalhe" id="transcricao"><summary>Transcrição</summary><div lang="en" class="c2-texto" data-texto="${esc(x.titulo)}" data-area="${x.area}">${x.fala.map((f) => `<p>${esc(f)} <button type="button" class="c2-voz" data-falar="${esc(f)}" aria-label="Ouvir esta frase">▶</button></p>`).join("")}</div></details></div>`;
  const tocar = async (v) => {
    const st = $("#estadoVoz");
    st.textContent = "Tocando…";
    const r = await falar(x.fala, v);
    if (!st.isConnected) return;
    if (r === "sem-voz") { st.textContent = "Este navegador não tem voz em inglês americano. Leia a transcrição em voz alta ou abra em outro navegador."; $("#transcricao").open = true; }
    else if (r === "fim") st.textContent = "Fim. Responda e ouça de novo se quiser.";
    else if (st.textContent === "Tocando…") st.textContent = "Parado.";
  };
  $("#tocar").onclick = () => tocar(1);
  $("#rapido").onclick = () => tocar(1.2);
  $("#calar").onclick = calar;
  perguntas($("#qs"), x.perguntas, x.id, (n) => {
    E.feito("ouvir/" + x.id, n, x.perguntas.length);
    $("#ditado").innerHTML = `<h2>Ditado</h2><p class="muted">Três frases da fala. Escreva o que ouvir, com as palavras pequenas.</p>${x.ditado.map((k, i) => `<form class="c2-ditado" data-k="${k}" autocomplete="off"><div class="c2-linha"><button type="button" class="c2-voz" data-falar="${esc(x.fala[k])}">▶ Frase ${i + 1}</button><button type="button" class="c2-voz" data-falar="${esc(x.fala[k])}" data-fator="0.75">▶ Devagar</button></div><textarea name="t" lang="en" aria-label="Frase ${i + 1}" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><div class="c2-linha"><button class="btn">Conferir</button></div><div class="c2-lugar"></div></form>`).join("")}${fecho("ouvir")}`;
    for (const f of $$(".c2-ditado")) f.onsubmit = (e) => {
      e.preventDefault();
      if (!f.t.value.trim()) return f.t.focus();
      const r = P.comparar(f.t.value, x.fala[f.dataset.k]);
      const tudo = r.certas === r.total && !r.sobra;
      $(".c2-lugar", f).innerHTML = `${retorno(tudo, tudo ? "Tudo certo." : `${r.certas} de ${r.total} palavras.`, tudo ? "" : `O que está marcado faltou ou saiu diferente.${r.sobra ? ` ${plural(r.sobra, "palavra sua não está", "palavras suas não estão")} na frase.` : ""}`)}<p class="c2-frase" lang="en">${r.palavras.map((w) => (w.ok ? esc(w.texto) : `<mark>${esc(w.texto)}</mark>`)).join(" ")}</p>`;
    };
  });
}

// ---------- palavras-alvo, comuns à escrita e à fala ----------
function alvos(area) {
  const l = P.sugerir(E.ler().palavras, area, 3);
  return { ids: l.map((p) => p.id), html: l.length ? `<section class="c2-alvos"><h2>Use estas palavras suas</h2><ul>${l.map((p) => `<li data-alvo="${esc(p.id)}"><b lang="en">${esc(p.termo)}</b> <span class="muted" lang="en">${esc(p.sentido)}</span></li>`).join("")}</ul></section>`
    : `<section class="c2-alvos"><h2>Palavras para usar</h2><p class="muted">Quando você guardar palavras, três delas aparecem aqui para entrar no texto. <a href="#areas/${area}">Ver a lista desta área</a></p></section>` };
}

// ---------- escrita ----------
function telaEscrever(x) {
  const a = alvos(x.area), chave = "escrever/" + x.id;
  vista.innerHTML = `${topo("escrever", x)}<h1>${esc(x.titulo)}</h1><div class="c2-dupla c2-escrita"><div><p class="c2-frase" lang="en">${esc(x.tarefa)}</p><dl class="c2-ficha"><div><dt>Tamanho</dt><dd lang="en">${esc(x.palavras)}</dd></div><div><dt>Quem lê</dt><dd>${esc(x.leitor)}</dd></div></dl>
      <label>Seu texto<textarea id="texto" class="c2-longo" lang="en" spellcheck="true"></textarea></label><p class="muted" id="conta" role="status"></p>
      <div class="c2-linha"><button type="button" class="btn prim" id="concluir">Concluir</button><button type="button" class="btn" id="copiar">Copiar com pergunta para o Claude</button></div><div id="fim"></div></div>
    <div>${a.html}<h2>Antes de concluir</h2><div class="c2-criterios">${x.confere.map((c) => `<label><input type="checkbox"> <span>${esc(c)}</span></label>`).join("")}</div>
      <details class="c2-detalhe" id="modelo"><summary>Um modelo possível</summary><div class="c2-texto" lang="en" data-texto="${esc(x.titulo)}" data-area="${x.area}">${x.modelo.split("\n\n").map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("")}</div></details></div></div>`;
  const t = ligarNotas("#texto", chave);
  const contar = () => {
    const n = P.contar(t.value);
    $("#conta").textContent = plural(n, "palavra", "palavras");
    $("#modelo").hidden = n < 60;
    for (const id of a.ids) { const p = E.palavra(id); $(`[data-alvo="${CSS.escape(id)}"]`)?.classList.toggle("usada", !!P.achar(t.value, p.termo, p.formas)); }
    return n;
  };
  t.addEventListener("input", contar);
  contar();
  $("#copiar").onclick = () => (t.value.trim() ? copiar(P.perguntaTexto(t.value.trim(), x)) : t.focus());
  $("#concluir").onclick = () => {
    if (P.contar(t.value) < 60) { $("#fim").innerHTML = retorno(false, "Ainda é cedo.", "Escreva pelo menos 60 palavras. O texto fica guardado se você sair agora."); return; }
    const novas = [];
    for (const p of E.ler().palavras) { const f = P.fraseCom(t.value, p.termo, p.formas); if (f && P.normal(f) !== P.normal(p.exemplo) && E.usar(p.id, f, "escrita")) novas.push(p.termo); }
    E.feito(chave);
    $("#modelo").open = true;
    $("#fim").innerHTML = `${retorno(true, "Texto guardado.", novas.length ? `Contei o uso de: ${novas.join(", ")}.` : "Compare com o modelo e troque uma frase sua por uma melhor.")}<p class="small muted">Esta página não corrige o texto. Para uma revisão, copie a pergunta e cole no Claude.</p>${fecho("escrever")}`;
  };
}

function telaReescrever(x) {
  vista.innerHTML = `<p><a href="#escrever">← Escrita</a> <span class="muted">· ${esc(nomeArea(x.area))}</span></p><div class="c2-sessao">${capa("Reescrita", x.titulo, "Diga o mesmo de outro jeito, usando a palavra dada sem mudar nada nela.")}<ol class="c2-itens">${x.itens.map(() => "<li></li>").join("")}</ol><div id="fim"></div></div>`;
  const notas = [];
  $$(".c2-itens > li").forEach((li, i) => {
    const q = x.itens[i];
    li.innerHTML = `<p lang="en">${esc(q.de)}</p><p><b class="c2-chave" lang="en">${esc(q.chave)}</b></p><div></div>`;
    campos($("div", li), P.lacunas(q.para), { porque: q.porque, pt: q.pt, ingles: P.semChaves(q.para) }, (ok) => {
      notas[i] = ok;
      if (Object.keys(notas).length === x.itens.length) { const n = notas.filter(Boolean).length; E.feito("reescrever/" + x.id, n, x.itens.length); $("#fim").innerHTML = `${retorno(true, "Feito.", `${n} de ${x.itens.length} de primeira. Escolha uma estrutura e use no próximo texto.`)}${fecho("escrever")}`; }
    });
  });
}

// ---------- fala ----------
function telaFalar(x) {
  const a = alvos(x.area), podeGravar = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  vista.innerHTML = `${topo("falar", x)}<div class="c2-sessao"><h1>${esc(x.titulo)}</h1><p class="c2-frase" lang="en">${esc(x.tarefa)}</p><ul class="c2-apoio" lang="en">${x.apoio.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>${a.html}
    <section class="c2-bloco"><output id="relogio" class="c2-relogio">1:00</output><p class="muted" id="fase" role="status">Um minuto para pensar, dois para falar.</p>
      <div class="c2-linha"><button type="button" class="btn" id="pensar">Começar a pensar</button><button type="button" class="btn prim" id="gravar">${podeGravar ? "Gravar minha fala" : "Falar agora"}</button><button type="button" class="btn" id="chega" hidden>Terminei</button></div>
      <div id="audio"></div>${podeGravar ? `<p class="small muted">A gravação não sai deste aparelho e some quando você deixa a tela.</p>` : ""}</section>
    <div id="depois" hidden><h2>Ouça e marque</h2><div class="c2-criterios">${CRITERIOS_FALA.map((c) => `<label><input type="checkbox"> <span>${esc(c)}</span></label>`).join("")}</div>
      ${a.ids.length ? `<h3>Palavras suas que saíram na fala</h3><p class="muted">Escreva a frase como você disse. Ela conta como uso falando.</p>${a.ids.map((id) => { const p = E.palavra(id); return `<form class="c2-dita" data-id="${esc(id)}" autocomplete="off"><label><span lang="en">${esc(p.termo)}</span><input name="t" lang="en"></label><button class="btn">Guardar</button><div class="c2-lugar"></div></form>`; }).join("")}` : ""}
      <label>O que eu diria diferente<textarea id="nota"></textarea></label>${fecho("falar")}</div></div>`;
  ligarNotas("#nota", "falar/" + x.id);
  let tique = null, gravador = null, fluxo = null, url = null, viva = true;
  const mostrar = (s) => { $("#relogio").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const contar = (s, fim) => { clearInterval(tique); const ate = Date.now() + s * 1000; mostrar(s); tique = setInterval(() => { const r = Math.max(0, Math.ceil((ate - Date.now()) / 1000)); mostrar(r); if (!r) { clearInterval(tique); fim(); } }, 250); };
  const soltar = () => { fluxo?.getTracks().forEach((f) => f.stop()); fluxo = null; };
  const terminar = () => {
    clearInterval(tique);
    if (gravador?.state === "recording") gravador.stop();
    $("#chega").hidden = true; $("#gravar").hidden = false; $("#gravar").textContent = "Tentar de novo";
    $("#fase").textContent = "Fim. Ouça antes de julgar.";
    if ($("#depois").hidden) { $("#depois").hidden = false; E.feito("falar/" + x.id); }
  };
  $("#pensar").onclick = () => { $("#fase").textContent = "Pensando. Anote três palavras, não frases."; $("#pensar").hidden = true; contar(60, () => { $("#fase").textContent = "Hora de falar."; }); };
  $("#gravar").onclick = async () => {
    $("#gravar").disabled = true;
    let aviso = "";
    if (podeGravar) {
      try {
        const f = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!viva) { f.getTracks().forEach((k) => k.stop()); return; }
        fluxo = f;
        const partes = [];
        gravador = new MediaRecorder(f);
        gravador.ondataavailable = (e) => { if (e.data.size) partes.push(e.data); };
        gravador.onstop = () => {
          soltar();
          if (!viva) return;
          if (url) URL.revokeObjectURL(url);
          url = URL.createObjectURL(new Blob(partes, { type: gravador.mimeType }));
          $("#audio").innerHTML = `<audio controls src="${url}"></audio>`;
        };
        gravador.start();
      } catch { aviso = " Sem acesso ao microfone, então só o relógio está valendo."; }
    }
    if (!viva) return;
    $("#gravar").disabled = false; $("#gravar").hidden = true; $("#pensar").hidden = true; $("#chega").hidden = false;
    $("#fase").textContent = "Falando. Se travar, reformule e siga." + aviso;
    contar(120, terminar);
  };
  $("#chega").onclick = terminar;
  for (const f of $$(".c2-dita")) f.onsubmit = (e) => {
    e.preventDefault();
    const p = E.palavra(f.dataset.id), t = f.t.value.trim();
    if (!t) return f.t.focus();
    const ok = !!P.achar(t, p.termo, p.formas) && E.usar(p.id, t, "fala");
    $(".c2-lugar", f).innerHTML = ok ? retorno(true, "Guardada.", P.falta(E.palavra(p.id)) || "Esta palavra é sua.") : retorno(false, "Não guardei.", P.achar(t, p.termo, p.formas) ? "Essa frase já estava guardada." : `Não achei “${p.termo}” na frase.`);
  };
  aoSair(() => { viva = false; clearInterval(tique); if (gravador?.state === "recording") gravador.stop(); soltar(); if (url) URL.revokeObjectURL(url); });
}

// ---------- ajustes ----------
function telaAjustes() {
  vista.innerHTML = `${capa("Ajustes", "Voz e cópia de segurança", "Suas palavras e textos ficam só neste navegador. Para levar a outro aparelho, baixe o arquivo aqui e abra lá.")}
    <section class="c2-bloco"><h2>Velocidade da voz</h2><label>Mais devagar ou mais rápido<input type="range" id="vel" min="0.7" max="1.3" step="0.05" value="${esc(E.ler().velocidade)}"></label><div>${botaoVoz("Speed was achieved at the expense of safety.", "Testar")}</div></section>
    <section class="c2-bloco"><h2>Levar palavras e textos</h2><div class="c2-linha"><button type="button" class="btn" id="baixar">Baixar tudo</button><label class="btn">Abrir arquivo<input type="file" id="abrir" accept="application/json" class="c2-oculto"></label></div><p class="muted" id="msg" role="status"></p></section>`;
  $("#vel").onchange = (e) => E.mudar((d) => { d.velocidade = Number(e.target.value); });
  $("#baixar").onclick = () => {
    const l = document.createElement("a");
    l.href = URL.createObjectURL(new Blob([JSON.stringify(E.ler(), null, 2)], { type: "application/json" }));
    l.download = `meu-c2-${new Date().toISOString().slice(0, 10)}.json`;
    l.click();
    setTimeout(() => URL.revokeObjectURL(l.href), 1000);
  };
  $("#abrir").onchange = async (e) => {
    let d = null;
    try { d = E.completar(JSON.parse(await e.target.files[0].text())); } catch { /* não é JSON */ }
    if (!d) { $("#msg").textContent = "Esse arquivo não é desta área. Nada mudou."; return; }
    // Substitui o que está aqui, então pede um segundo toque.
    $("#msg").innerHTML = `O arquivo tem ${plural(d.palavras.length, "palavra", "palavras")}; aqui há ${E.ler().palavras.length}. Abrir troca tudo o que está neste navegador. <button type="button" class="c2-link" id="trocar">Trocar</button>`;
    $("#trocar").onclick = () => { localStorage.setItem(E.CHAVE, JSON.stringify(d)); telaAjustes(); $("#msg").textContent = "Arquivo aberto."; };
  };
}

async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); avisar("Pergunta copiada. Cole no Claude."); } catch { avisar("Este navegador não deixou copiar."); }
}

document.addEventListener("click", async (e) => {
  const v = e.target.closest("[data-falar]"), c = e.target.closest("[data-copiar]"), n = e.target.closest("[data-nova]");
  if (v && await falar(v.dataset.falar, Number(v.dataset.fator) || 1) === "sem-voz") avisar("Este navegador não tem voz em inglês americano.");
  if (c) copiar(c.dataset.copiar);
  if (n) abrirForm({ area: n.dataset.nova }, null, (id) => { avisar(`“${E.palavra(id).termo}” guardada.`); if (aoGuardarNova) aoGuardarNova(); else if (location.hash.startsWith("#areas/")) rota(); });
});

// A barra da conta (nome, Painel, Sair) entra no topo do <body>; aqui ela vai para a coluna principal.
new MutationObserver((_, obs) => {
  const barra = $("body > .calu-conta");
  if (barra) { $("#main").prepend(barra); obs.disconnect(); }
}).observe(document.body, { childList: true });

window.addEventListener("hashchange", rota);
rota();
