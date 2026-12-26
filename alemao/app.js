// Workbook de alemão: navegação por endereço (#), telas e sessões nos três modos de tempo.
import modulos from "./dados/modulos.json";
import unidade from "./dados/identidade-6m.json";
import glossario from "./dados/glossario.json";
import estantes from "./dados/estantes.json";
import treino from "./dados/genero-casos.json";
import sit from "./dados/situacoes.json";
import * as E from "./estado.js";
import * as C from "./componentes.js";
import * as T from "./situacoes.js";
import { esc, dobrar } from "./texto.js";

const { $, $$, artigo, botaoVoz, selo } = C;
const vista = $("#vista");
const G = new Map(glossario.entradas.map((g) => [g.id, g]));
const CHUNKS = unidade.estacoes.flatMap((e) => e.chunks.map((c) => ({ ...c, estacao: e.id })));
const estacao = (id) => unidade.estacoes.find((e) => e.id === id);
const fds = (id) => unidade.fins_de_semana.find((f) => f.id === id);
const situacao = (id) => sit.situacoes.find((s) => s.id === id);
const microId = (id) => "micro/" + id;
const opcaoNeutra = (grupo) => {
  const g = estantes.neutra.grupos.find((x) => x.id === grupo);
  const pref = E.ler().preferencias[grupo];
  return g.opcoes.find((o) => o.id === pref) || g.opcoes.find((o) => o.id === g.padrao);
};
const capa = (sobre, titulo, texto, de) => `<header class="de-capa"><p class="eyebrow">${esc(sobre)}</p><h1${de ? ' lang="de"' : ""}>${esc(titulo)}</h1><p class="lead">${esc(texto)}</p></header>`;

// ---------- menu ----------
$("#nav").innerHTML = `
  <a href="#inicio">Início</a><a href="#situacoes">Situações</a><a href="#textos">Textos para shadowing</a><a href="#unidade">Identidade</a><a href="#treino">Gênero &amp; casos</a><a href="#glossario">Glossário vivo</a>
  ${modulos.estantes.map((e) => `<a href="#estante/${e.id}">${esc(e.nome)}</a>`).join("")}<a href="#ajustes">Ajustes</a>`;

function marcarMenu(h) {
  const base = /^(situac|sessao\/situacao)/.test(h) ? "situacoes" : /^texto/.test(h) ? "textos" : /^(treino|sessao\/treino)/.test(h) ? "treino" : /^(estacao|sessao)/.test(h) ? "unidade" : h;
  for (const a of $$("#nav a")) a.getAttribute("href") === "#" + base ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
}

// ---------- rotas ----------
function rota() {
  T.pararTudo();
  let h = "inicio";
  try { h = decodeURIComponent(location.hash.slice(1)) || "inicio"; } catch { /* endereço quebrado: início */ }
  const [tipo, id, sub] = h.split("/");
  if (tipo === "sessao" && montarSessao(id, sub)) telaSessao(h, montarSessao(id, sub));
  else if (tipo === "situacoes") telaSituacoes();
  else if (tipo === "situacao" && situacao(id)) telaSituacao(situacao(id));
  else if (tipo === "textos") telaTextos();
  else if (tipo === "texto" && textoDe(id)) telaTexto(textoDe(id));
  else if (tipo === "unidade") telaUnidade();
  else if (tipo === "estacao" && estacao(id)) telaEstacao(estacao(id));
  else if (tipo === "treino") licao(id) ? telaLicao(licao(id)) : telaTreino();
  else if (tipo === "glossario") telaGlossario();
  else if (tipo === "estante" && id === "queer-identidade") telaQueer();
  else if (tipo === "estante" && id === "radar-girias-memes") telaGirias();
  else if (tipo === "estante" && id === "linguagem-neutra") telaNeutra();
  else if (tipo === "ajustes") telaAjustes();
  else telaInicio();
  marcarMenu(h);
  vista.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

// ---------- início: a pergunta é quanto tempo você tem ----------
function proximas() {
  const it = E.ler().itens;
  const micro = E.proximoMicro(CHUNKS.map((c) => microId(c.id)), it);
  const prox = (lista, pref) => lista.find((x) => !it[pref + x.id]) || [...lista].sort((a, b) => it[pref + a.id].ultima.localeCompare(it[pref + b.id].ultima))[0];
  const j = prox(unidade.estacoes, "janela/");
  const f = prox(unidade.fins_de_semana, "fds/");
  const c = CHUNKS.find((x) => microId(x.id) === micro);
  return { micro: ["#sessao/" + micro, c.chunk], janela: ["#sessao/janela/" + j.id, j.titulo], fds: ["#sessao/fds/" + f.id, f.titulo] };
}

function telaInicio() {
  const d = E.ler();
  const p = proximas();
  const agora = proximaSituacao();
  const feitos = CHUNKS.filter((c) => d.itens[microId(c.id)]).length;
  const ativas = Object.values(d.glossario).filter((x) => x === "ativa").length;
  vista.innerHTML = `${capa("Workbook pessoal", "Deutsch mit Calú", "O que você quer resolver em alemão hoje?", true).replace('<p class="lead">', '<p class="lead" lang="pt-BR">')}
    ${d.sessao ? `<p class="de-continuar"><a class="btn" href="#${esc(d.sessao.rota)}">Continuar: ${esc(d.sessao.titulo)}, passo ${Number(d.sessao.passo) + 1}</a></p>` : ""}
    <a class="de-agora" href="#situacao/${agora.id}"><span>${d.itens[sitId(agora.id)] ? "Fazer de novo" : "Próxima situação"}</span><b lang="de">${esc(agora.titulo)}</b><span>${esc(agora.onde)}</span><span><b>Tarefa:</b> ${esc(agora.meta)}</span></a>
    <h2>Outras situações</h2>
    ${listaSituacoes(sit.situacoes.filter((s) => s !== agora))}
    <h2>Só alguns minutos?</h2>
    <p class="muted">Peças curtas para chegar à próxima situação com mais recursos.</p>
    <div class="de-modos">${modulos.modos.map((m) => `<a class="de-modo" href="${p[m.id][0]}" data-modo="${m.id}"><b>${esc(m.nome)}</b><span class="de-tempo">${esc(m.tempo)}</span><span class="muted">${esc(m.faz)}</span><span class="de-prox">A seguir: <span lang="de">${esc(p[m.id][1])}</span></span></a>`).join("")}</div>
    <section class="de-metas"><div><b>6 meses</b><p>${esc(modulos.metas.seis_meses)}</p></div><div><b>1 ano</b><p>${esc(modulos.metas.um_ano)}</p></div></section>
    <h2>Tudo o que há aqui</h2>
    <ul class="de-lista">${modulos.modulos.map((m) => m.estado === "pronto"
      ? `<li><a href="#${m.rota || "unidade"}"><b>${esc(m.nome)}</b><span>${esc(m.resumo)}</span><span class="muted">${{ [unidade.id]: `${feitos} de ${CHUNKS.length} chunks`, [treino.id]: `${treino.licoes.length} lições`, situacoes: `${sit.situacoes.filter((s) => d.itens[sitId(s.id)]).length} de ${sit.situacoes.length}`, textos: `${sit.situacoes.length * 2 + d.transcricoes.length} textos` }[m.id] || `${ativas} em uso`}</span></a></li>`
      : `<li class="off"><div><b>${esc(m.nome)}</b><span>${esc(m.resumo)}</span><span class="muted">Em preparação</span></div></li>`).join("")}</ul>`;
}

// ---------- situações ----------
const sitId = (id) => "situacao/" + id;
function proximaSituacao() {
  const it = E.ler().itens;
  return situacao(E.proximoMicro(sit.situacoes.map((s) => sitId(s.id)), it).slice("situacao/".length));
}
const listaSituacoes = (lista) => {
  const it = E.ler().itens;
  return `<ul class="de-lista">${lista.map((s) => `<li><a href="#situacao/${s.id}"><b lang="de">${esc(s.titulo)}</b><span>${esc(s.titulo_pt)}. ${esc(s.meta)}</span><span class="muted">${it[sitId(s.id)] ? `Feita ${it[sitId(s.id)].vezes}×` : "20–30 min"}</span></a></li>`).join("")}</ul>`;
};
function telaSituacoes() {
  vista.innerHTML = `${capa("Módulo", "Situações", "Cada uma termina com uma tarefa que você cumpre falando. A gramática aparece no fim, a partir do que a cena pediu.")}${listaSituacoes(sit.situacoes)}`;
}
function telaSituacao(s) {
  vista.innerHTML = `${capa(s.titulo_pt, s.titulo, s.onde, true).replace('<p class="lead">', '<p class="lead" lang="pt-BR">')}
    <p class="de-dica"><b>Sua tarefa:</b> ${esc(s.meta)}</p>
    <ol class="de-caminho"><li><b>Situação</b> Entre na cena e pegue as frases que resolvem.</li><li><b>Ouvir</b> A conversa inteira, sem ler.</li><li><b>Shadowing</b> Transcrição com tradução, frase a frase.</li><li><b>Tarefa</b> Resolva a situação falando.</li><li><b>De novo</b> A mesma tarefa, com uma condição nova.</li></ol>
    <p><a class="btn prim" href="#sessao/situacao/${s.id}">Entrar na situação</a></p>
    <h2>Ir direto ao shadowing</h2>
    <ul class="de-lista">${textosDa(s).map(itemTexto).join("")}</ul>
    <p><a href="#situacoes">← Todas as situações</a></p>`;
}

// ---------- textos para shadowing ----------
const textosDa = (s) => [
  { id: s.id + "-conversa", titulo: s.titulo, titulo_pt: "Conversa: " + s.titulo_pt, linhas: s.dialogo, fonte: sit.fonte, volta: "#situacao/" + s.id },
  { id: s.id + "-texto", titulo: s.texto.titulo, titulo_pt: "Relato: " + s.texto.titulo_pt, linhas: s.texto.linhas, fonte: sit.fonte, volta: "#situacao/" + s.id }];
const textoDe = (id) => sit.situacoes.flatMap(textosDa).find((t) => t.id === id) || E.ler().transcricoes.find((t) => t.id === id);
const itemTexto = (t) => `<li><a href="#texto/${esc(t.id)}"><b lang="de">${esc(t.titulo)}</b><span>${esc(t.titulo_pt || "Texto seu")}</span><span class="muted">${t.linhas.length} ${t.linhas.length === 1 ? "frase" : "frases"}</span></a></li>`;

function telaTextos() {
  const meus = E.ler().transcricoes;
  vista.innerHTML = `${capa("Módulo", "Textos para shadowing", "Alemão de um lado, português do outro. Ouça tudo, repita frase a frase ou faça uma das partes da conversa.")}
    <h2>Meus textos</h2>
    ${meus.length ? `<ul class="de-lista">${meus.map(itemTexto).join("")}</ul>` : '<p class="muted">Traga a transcrição de um vídeo ou podcast, ou um texto seu em português.</p>'}
    <details class="de-kasus" id="trazer"${meus.length ? "" : " open"}><summary>Trazer um texto</summary>
      <form id="formTexto"><label>1. Cole aqui o texto ou a transcrição, em qualquer língua<textarea name="origem" rows="4"></textarea></label>
        <div class="de-linha"><button type="button" class="btn" id="pedir">Copiar pedido de tradução para o Claude</button></div><p class="muted small" id="avisoPedido" role="status">O Claude devolve uma frase por linha: alemão | português.</p>
        <label>2. Cole aqui a resposta<textarea name="linhas" rows="6" placeholder="Ich komme gleich. | Já vou."></textarea></label>
        <label>3. Dê um título<input name="titulo"></label>
        <div class="de-linha"><button class="btn prim">Guardar e abrir</button></div><p class="muted small" id="avisoTexto" role="status">O texto fica só neste navegador e entra no arquivo de progresso.</p></form></details>
    <h2>Prontos</h2>
    <ul class="de-lista">${sit.situacoes.flatMap(textosDa).map(itemTexto).join("")}</ul>`;
  const c = $("#formTexto").elements;
  $("#pedir").onclick = () => {
    if (!c.origem.value.trim()) { $("#avisoPedido").textContent = "Cole o texto primeiro."; c.origem.focus(); return; }
    T.copiar(T.pedidoTraducao(c.origem.value.trim()), $("#avisoPedido"), "Pedido copiado.");
  };
  $("#formTexto").onsubmit = (e) => {
    e.preventDefault();
    const linhas = T.lerLinhas(c.linhas.value);
    if (!linhas.length) { $("#avisoTexto").textContent = "Falta o texto em alemão no passo 2."; c.linhas.focus(); return; }
    const t = { id: "t" + Date.now().toString(36), titulo: c.titulo.value.trim() || linhas[0].de.slice(0, 40), linhas, em: new Date().toISOString() };
    E.mudar((d) => { d.transcricoes.unshift(t); });
    location.hash = "texto/" + t.id;
  };
}

function telaTexto(t) {
  const meu = !t.volta;
  vista.innerHTML = `${capa(t.titulo_pt || "Texto seu", t.titulo, "Escolha um jeito de treinar. Não precisa entender cada palavra.", true).replace('<p class="lead">', '<p class="lead" lang="pt-BR">')}
    <div id="corpo"></div>
    <div class="de-linha"><a href="${t.volta || "#textos"}">← Voltar</a>${meu ? '<button type="button" class="de-link" id="tirarTexto">Remover este texto</button>' : ""}</div>`;
  T.transcricao($("#corpo"), t, { pronto() {} });
  // Remover pede um segundo toque, porque não dá para desfazer.
  if (meu) $("#tirarTexto").onclick = (e) => {
    if (!e.target.dataset.certeza) { e.target.dataset.certeza = "1"; e.target.textContent = "Remover de vez?"; return; }
    E.mudar((d) => { d.transcricoes = d.transcricoes.filter((x) => x.id !== t.id); });
    location.hash = "textos";
  };
}

function telaUnidade() {
  const it = E.ler().itens;
  vista.innerHTML = `${capa("Módulo", unidade.nome, unidade.meta)}
    <ul class="de-lista">${unidade.estacoes.map((e) => {
      const n = e.chunks.filter((c) => it[microId(c.id)]).length;
      return `<li><a href="#estacao/${e.id}"><b lang="de">${esc(e.titulo)}</b><span>${esc(e.titulo_pt)}. ${esc(e.gancho)}</span><span class="muted">${n} de ${e.chunks.length} chunks</span></a></li>`;
    }).join("")}</ul>
    <h2>Fim de semana</h2>
    <ul class="de-lista">${unidade.fins_de_semana.map((f) => `<li><a href="#sessao/fds/${f.id}"><b lang="de">${esc(f.titulo)}</b><span>${esc(f.titulo_pt)}</span><span class="muted">${it["fds/" + f.id] ? "Feito" : "25–35 min"}</span></a></li>`).join("")}</ul>
    <h2>Começos de frase para ligar trabalho e interesses</h2>
    <p class="muted">Encaixe o assunto e fale. Nenhum deles exige declinação.</p>
    <ul class="de-stems">${unidade.stems.map((s) => `<li><p class="de-frase" lang="de">${esc(s.de)}</p><p class="muted">${esc(s.pt)}</p><div class="de-linha">${s.encaixes.map((x) => botaoVoz(s.de.replace("…", x) + ".", x)).join("")}</div><p class="small muted">${esc(s.porque)}</p></li>`).join("")}</ul>`;
}

function telaEstacao(e) {
  const it = E.ler().itens;
  const feito = (k) => (it[k] ? (it[k].rever ? "Rever" : "Feito") : "");
  vista.innerHTML = `${capa(e.titulo_pt, e.titulo, e.gancho, true).replace('<p class="lead">', '<p class="lead" lang="pt-BR">')}
    <h2>Micro</h2>
    <ul class="de-lista">${e.chunks.map((c) => `<li><a href="#sessao/micro/${c.id}"><b lang="de">${esc(c.chunk)}</b><span>${esc(c.frase_pt)}${G.get(c.glossario).separavel ? " " + C.seloTrennbar : ""}</span><span class="muted">${feito(microId(c.id)) || "3–5 min"}</span></a></li>`).join("")}</ul>
    <h2>Mais tempo</h2>
    <ul class="de-lista">
      <li><a href="#sessao/janela/${e.id}"><b>Janela</b><span>${esc(e.janela.cena.titulo)}</span><span class="muted">${feito("janela/" + e.id) || "10–15 min"}</span></a></li>
      <li><a href="#sessao/escrita/${e.id}"><b>Escrita sem muleta</b><span>${esc(e.escrita.tarefa)}</span><span class="muted">${feito("escrita/" + e.id)}</span></a></li>
    </ul>
    <p><a href="#unidade">← Todas as estações</a></p>`;
}

// ---------- treino de gênero e casos ----------
const licao = (id) => treino.licoes.find((l) => l.id === id);
const PALAVRAS = treino.palavras.map((p) => {
  const g = p.glossario ? G.get(p.glossario) : p;
  // A dica do erro não entrega o artigo.
  const dica = /^(-|Termina|Muitas|Palavra composta|Composta)/.test(p.pista) ? "Aqui há uma pista na forma." : "Esta é de memória.";
  return { tipo: "genero", chave: "genero/" + (p.glossario || p.id), artigo: g.artigo, palavra: g.palavra, pt: g.pt, pista: p.pista, dica };
});
const ITENS = treino.licoes.flatMap((l) => (l.itens || []).map((x) => ({ ...x, chave: "caso/" + x.id })));
const itensDa = (l) => (l.id === "genero" ? PALAVRAS : l.mistura ? ITENS : ITENS.filter((x) => l.itens.some((y) => y.id === x.id)));

function telaTreino() {
  const it = E.ler().itens;
  vista.innerHTML = `${capa("Módulo", treino.nome, "Cada lição tem uma teoria curta e um treino de até 10 itens. O que você errar volta primeiro.")}
    <ul class="de-lista">${treino.licoes.map((l) => {
      const todos = itensDa(l);
      const rever = todos.filter((x) => it[x.chave]?.rever).length;
      const feitos = todos.filter((x) => it[x.chave]).length;
      return `<li><a href="#treino/${l.id}"><b lang="de">${esc(l.titulo)}</b><span>${esc(l.titulo_pt)}. ${esc(l.resumo)}</span><span class="muted">${rever ? `${rever} para rever` : `${feitos} de ${todos.length}`}</span></a></li>`;
    }).join("")}</ul>
    <h2>Palavras minhas</h2><p class="muted">Os substantivos que você adiciona no glossário também entram no treino de gênero.</p>`;
}

const COR = { Nominativ: "nom", Akkusativ: "akk", Dativ: "dat", Genitiv: "gen" };
function telaLicao(l) {
  const frase = (t) => esc(t).replace(/\[([^|\]]+)\|([^\]]+)\]/g, (_, p, c) => `<span class="de-caso ${COR[c]}">${p}<small>${c}</small></span>`);
  vista.innerHTML = `${capa(l.titulo_pt, l.titulo, l.resumo, true).replace('<p class="lead">', '<p class="lead" lang="pt-BR">')}
    <p><a class="btn prim" href="#sessao/treino/${l.id}">Treinar</a></p>
    ${l.teoria.map((t) => `<section class="de-teoria"><h2>${esc(t.titulo)}</h2>
      ${t.frase ? `<p class="de-frase" lang="de">${frase(t.frase)}</p>` : ""}<p>${esc(t.texto)}</p>
      ${t.lista ? `<ul class="de-finais">${t.lista.map(([a, f, ex]) => `<li><span class="de-art ${a}" lang="de">${a}</span><b lang="de">${esc(f)}</b><span class="muted" lang="de">${esc(ex)}</span></li>`).join("")}</ul>` : ""}
      ${t.casos ? `<ul class="de-finais">${treino.casos.map((c) => `<li><b lang="de">${c.caso}</b><span><span lang="de">${esc(c.pergunta)}</span> ${esc(c.papel)}</span><span class="muted"><span lang="de">${esc(c.exemplo)}</span> ${esc(c.exemplo_pt)}</span></li>`).join("")}</ul>` : ""}
      ${t.tabela ? C.tabela(treino.tabelas, t.tabela) : ""}</section>`).join("")}
    <div class="de-rodape"><a class="btn" href="#treino">Todas as lições</a><a class="btn prim" href="#sessao/treino/${l.id}">Treinar</a></div>`;
}

function serieDa(l) {
  let todos = itensDa(l);
  if (l.id === "genero") todos = [...todos, ...E.ler().palavras.filter((p) => ["der", "die", "das"].includes(p.artigo)).map((p) => ({ tipo: "genero", chave: "genero/" + p.id, artigo: p.artigo, palavra: p.palavra, pt: p.pt, pista: "Palavra sua do glossário.", dica: "Esta é uma palavra sua." }))];
  return E.escolherItens(todos.map((x) => x.chave), 10).map((k) => todos.find((x) => x.chave === k));
}

// ---------- sessões ----------
function montarSessao(modo, id) {
  if (modo === "situacao") {
    const s = situacao(id);
    return s && { titulo: s.titulo, volta: "#situacao/" + id, palavras: s.palavras, passos: [["Situação", T.abertura, { s }], ["Ouvir", T.ouvir, { s }], ["Shadowing", T.transcricao, { linhas: s.dialogo, fonte: sit.fonte }], ["Tarefa", T.tarefa, { s }], ["De novo", T.tarefa, { s, repetir: true }]] };
  }
  if (modo === "micro") {
    const c = CHUNKS.find((x) => x.id === id);
    if (!c) return null;
    const g = G.get(c.glossario);
    const dados = { c, g };
    return { titulo: c.chunk, volta: "#estacao/" + c.estacao, palavras: [g.id], passos: [["Chunk", C.chunk, dados], [c.checagem.tipo === "genero" ? "Gênero" : "Prefixo", C.checagem, dados], ["Cloze", C.cloze, dados]] };
  }
  if (modo === "janela") {
    const e = estacao(id);
    if (!e) return null;
    const verbos = e.janela.ditado.map((v) => G.get(v));
    return { titulo: e.titulo, volta: "#estacao/" + id, palavras: e.janela.ditado, passos: [["Cena", C.cena, { cena: e.janela.cena, id }], ["Montagem", C.montagem, { itens: e.janela.montagem, id }], ["Ditado", C.ditado, { verbos }]] };
  }
  if (modo === "escrita") {
    const e = estacao(id);
    return e && { titulo: "Escrita: " + e.titulo, volta: "#estacao/" + id, palavras: [], passos: [["Escrita", C.escrita, { e: e.escrita, id }]] };
  }
  if (modo === "fds") {
    const f = fds(id);
    if (!f) return null;
    const p = opcaoNeutra("profissao");
    return { titulo: f.titulo, volta: "#unidade", palavras: f.shadowing.anker, passos: [
      ["Roteiro", C.roteiro, { r: f.roteiro, id, frases: { profissao: p.exemplo, fundacao: p.exemplo2 } }],
      ["Leitura", C.leitura, { l: f.leitura, id }],
      ["Shadowing", C.shadowing, { s: f.shadowing, ancoras: f.shadowing.anker.map((a) => G.get(a)) }]] };
  }
  if (modo === "treino") {
    const l = licao(id);
    return l && { titulo: l.titulo, volta: "#treino/" + id, palavras: [], passos: [["Treino", C.serie, { itens: serieDa(l), registrar: E.registrar }]] };
  }
  return null;
}

function telaSessao(h, s) {
  const id = h.slice("sessao/".length);
  const salvo = E.ler().sessao;
  let passo = salvo?.rota === h ? Math.min(Math.max(0, Number(salvo.passo) || 0), s.passos.length - 1) : 0;
  // Nota de cada passo: true, false (errou de primeira) ou "livre" (passo sem certo e errado). Vazio = pulado.
  // Fica salva junto com o passo, para uma interrupção no meio não perder o que já foi feito.
  const notas = salvo?.rota === h && Array.isArray(salvo.notas) ? [...salvo.notas] : [];

  const desenhar = () => {
    T.pararTudo();
    E.mudar((d) => { d.sessao = { rota: h, passo, notas, titulo: s.titulo, em: new Date().toISOString() }; });
    const [nome, comp, dados] = s.passos[passo];
    vista.innerHTML = `<div class="de-sessao">
      <div class="de-topo"><a href="${s.volta}">Sair</a><ol>${s.passos.map(([n], i) => `<li ${i === passo ? 'aria-current="step"' : ""} class="${i < passo ? "feito" : ""}">${esc(n)}</li>`).join("")}</ol></div>
      <h1 class="de-titulo">${esc(nome)}</h1>
      <div id="corpo"></div>
      <div class="de-rodape"><button type="button" class="btn" id="pular">Pular</button><button type="button" class="btn prim" id="seguir" hidden>${passo === s.passos.length - 1 ? "Concluir" : "Continuar"}</button></div></div>`;
    const ctx = {
      pronto: (certo) => { notas[passo] = certo ?? "livre"; $("#seguir").hidden = false; $("#pular").hidden = true; },
      palavra: (g) => E.verPalavra(g),
      entradas: todas,
    };
    comp($("#corpo"), dados, ctx);
    $("#seguir").onclick = () => avancar(true);
    $("#pular").onclick = () => avancar(false);
  };

  const avancar = (feito) => {
    if (!feito) notas[passo] = null;
    if (passo < s.passos.length - 1) { passo++; desenhar(); window.scrollTo(0, 0); vista.focus({ preventScroll: true }); return; }
    fim();
  };

  const fim = () => {
    T.pararTudo();
    const pulou = s.passos.some((_, i) => (notas[i] ?? null) === null);
    if (!pulou) {
      E.registrar(id, notas.every((n) => n !== false));
      for (const g of s.palavras) E.verPalavra(g);
    }
    E.mudar((d) => { d.sessao = null; });
    const p = proximas();
    vista.innerHTML = `<div class="de-sessao">${capa(s.titulo, pulou ? "Fica para depois" : "Feito", pulou ? "Você pulou uma parte. Este exercício continua na fila." : notas.includes(false) ? (s.volta.startsWith("#treino") ? "O que você errou de primeira volta antes no próximo treino." : "Teve erro de primeira, então ele volta antes dos outros.") : s.volta.startsWith("#treino") ? "Tudo certo de primeira." : id.startsWith("situacao/") ? "Você resolveu a situação duas vezes. Ela volta depois das outras." : "Guarde a frase e use hoje, em voz alta.")}
      ${!pulou && s.palavras.length ? `<h2>No seu glossário</h2><ul class="de-ancoras">${s.palavras.map((x) => G.get(x)).map((g) => `<li><span lang="de">${g.artigo ? artigo(g) : esc(g.palavra)}</span> <span class="muted">${esc(g.pt)}</span></li>`).join("")}</ul>` : ""}
      <div class="de-rodape"><a class="btn" href="#inicio">Parar por aqui</a>${s.volta.startsWith("#treino") ? `<a class="btn" href="${s.volta}">Rever a teoria</a><a class="btn prim" href="#treino">Escolher outra lição</a>` : id.startsWith("situacao/") ? `<a class="btn" href="#texto/${id.slice(9)}-texto">Mais um shadowing desta cena</a><a class="btn prim" href="#situacao/${proximaSituacao().id}">Próxima situação</a>` : `<a class="btn prim" href="${p.micro[0]}">Mais um micro</a>`}</div></div>`;
    vista.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
  desenhar();
}

// ---------- glossário vivo ----------
const todas = () => [...glossario.entradas, ...E.ler().palavras];
function telaGlossario() {
  const f = { busca: "", genero: "", estado: "" };
  vista.innerHTML = `${capa("Glossário vivo", "Palavras com artigo, exemplo e voz", "Busque em alemão ou português, com ou sem trema. Marque “em uso” quando a palavra sair da sua boca numa conversa ou gravação.")}
    <div class="de-filtros"><label>Buscar<input id="busca" type="search" autocomplete="off"></label>
      <label>Tipo<select id="genero"><option value="">Todos</option><option>der</option><option>die</option><option>das</option><option value="separavel">verbos separáveis</option><option value="verbo">todos os verbos</option></select></label>
      <label>Estado<select id="estado"><option value="">Todas</option><option value="vista">já vistas</option><option value="ativa">em uso</option></select></label></div>
    <p class="muted" id="conta" role="status"></p><ul class="de-gloss" id="lista"></ul>
    <details class="de-kasus" id="nova"><summary id="novaTitulo">Adicionar uma palavra minha</summary>
      <form id="form"><label>Tipo<select name="artigo" required><option value="">Escolha</option><option value="der">substantivo: der</option><option value="die">substantivo: die</option><option value="das">substantivo: das</option><option value="outro">verbo ou outra palavra</option></select></label>
        <label>Palavra em alemão<input name="palavra" required autocapitalize="off"></label><label>Em português<input name="pt" required></label>
        <label>Uma frase em que você ouviu ou leu<input name="exemplo" required autocapitalize="off"></label>
        <label>Tradução da frase (opcional)<input name="exemplo_pt"></label>
        <div class="de-linha"><button class="btn prim" id="guardar">Guardar</button><button type="button" class="btn" id="cancelar" hidden>Cancelar</button></div></form></details>`;
  const desenhar = () => {
    const st = E.ler().glossario;
    const b = dobrar(f.busca.trim());
    const n = (id) => { const t = E.ler().frases[id]?.length; return t ? ` (${t})` : ""; };
    const lista = todas().filter((g) => (!b || dobrar(`${g.artigo || ""} ${g.palavra} ${g.pt} ${g.tema || ""}`).includes(b))
      && (!f.genero || (f.genero === "verbo" ? g.classe === "verbo" : f.genero === "separavel" ? !!g.separavel : g.artigo === f.genero))
      && (!f.estado || (f.estado === "vista" ? !!st[g.id] : st[g.id] === "ativa"))).sort((x, y) => x.palavra.replace("sich ", "").localeCompare(y.palavra.replace("sich ", ""), "de"));
    $("#conta").textContent = `${lista.length} ${lista.length === 1 ? "palavra" : "palavras"}`;
    $("#lista").innerHTML = lista.map((g) => `<li id="g-${esc(g.id)}"><div class="de-linha"><b class="de-verbete" lang="de">${g.artigo ? artigo(g) : esc(g.palavra)}</b>${botaoVoz(g.artigo ? `${g.artigo} ${g.palavra}` : g.palavra)}<button type="button" class="de-uso" data-uso="${esc(g.id)}" aria-pressed="${st[g.id] === "ativa"}">em uso</button></div>
      <p>${esc(g.pt)}${g.plural ? ` <span class="muted" lang="de">· ${esc(g.plural)}</span>` : ""}</p>
      <p lang="de">${esc(g.exemplo)} ${botaoVoz(g.exemplo, "Frase")}</p>${g.exemplo_pt ? `<p class="muted">${esc(g.exemplo_pt)}</p>` : ""}
      ${g.separavel ? `<p>${C.seloTrennbar}</p><p class="small" lang="de">${["praesens", "nebensatz", "perfekt"].map((k) => esc(g.separavel[k]).replace(/\{([^}]+)\}/g, '<b class="de-prefixo">$1</b>')).join("<br>")}</p>` : ""}
      ${g.pronuncia ? `<p class="small muted">${esc(g.pronuncia)}</p>` : ""}${g.nota ? `<p class="small muted">${esc(g.nota)}</p>` : ""}
      <p>${g.registro === "umgang" ? selo("umgang") : ""}${g.emprestimo ? `<span class="de-selo">empréstimo: ${esc(g.emprestimo)}</span>` : ""}${g.minha ? `<span class="de-selo">minha</span> <button type="button" class="de-link" data-editar="${esc(g.id)}">Editar</button> <button type="button" class="de-link" data-tirar="${esc(g.id)}">Remover</button>` : ""}</p>
      <details class="de-kasus de-lab" data-lab="${esc(g.id)}"><summary>Testar uma frase minha${n(g.id)}</summary><div></div></details></li>`).join("") || `<li>Nada com esse filtro. Limpe a busca ou adicione a palavra logo abaixo.</li>`;
  };
  for (const k of Object.keys(f)) $("#" + k).addEventListener("input", (e) => { f[k] = e.target.value; desenhar(); });
  // O espaço de frases só é montado quando abre: são dezenas de palavras na lista.
  $("#lista").addEventListener("toggle", (e) => {
    const id = e.target.dataset?.lab;
    if (id && e.target.open && !$("form", e.target)) C.laboratorio($("div", e.target), todas().find((g) => g.id === id), todas());
  }, true);
  $("#lista").onclick = (e) => {
    const uso = e.target.closest("[data-uso]");
    const tirar = e.target.closest("[data-tirar]");
    const editar = e.target.closest("[data-editar]");
    if (editar) abrirEdicao(E.ler().palavras.find((p) => p.id === editar.dataset.editar));
    if (uso) { const id = uso.dataset.uso; E.alternarAtiva(id); desenhar(); $(`[data-uso="${CSS.escape(id)}"]`)?.focus(); }
    if (tirar) { if (tirar.dataset.tirar === editando) fecharEdicao(); E.mudar((d) => { d.palavras = d.palavras.filter((p) => p.id !== tirar.dataset.tirar); delete d.glossario[tirar.dataset.tirar]; delete d.frases[tirar.dataset.tirar]; }); desenhar(); }
  };
  // O mesmo formulário adiciona e edita. "editando" guarda o id da palavra aberta.
  let editando = null;
  const abrirEdicao = (p) => {
    if (!p) return;
    editando = p.id;
    const c = $("#form").elements;
    c.artigo.value = p.artigo || "outro";
    for (const k of ["palavra", "pt", "exemplo", "exemplo_pt"]) c[k].value = p[k] || "";
    $("#novaTitulo").textContent = `Editar: ${p.palavra}`;
    $("#guardar").textContent = "Guardar mudanças";
    $("#cancelar").hidden = false;
    $("#nova").open = true;
    $("#nova").scrollIntoView({ block: "center" });
    (p.exemplo_pt ? c.palavra : c.exemplo_pt).focus({ preventScroll: true });
  };
  const fecharEdicao = () => {
    editando = null;
    $("#form").reset();
    $("#novaTitulo").textContent = "Adicionar uma palavra minha";
    $("#guardar").textContent = "Guardar";
    $("#cancelar").hidden = true;
  };
  $("#cancelar").onclick = () => { const id = editando; fecharEdicao(); $("#nova").open = false; $("#g-" + id)?.scrollIntoView({ block: "center" }); };
  $("#form").onsubmit = (e) => {
    e.preventDefault();
    const x = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
    const subst = x.artigo !== "outro";
    const id = editando || "m" + Date.now().toString(36);
    E.mudar((d) => {
      const nova = { id, minha: true, classe: subst ? "substantivo" : "outra", ...(subst ? { artigo: x.artigo } : {}), palavra: x.palavra, pt: x.pt, exemplo: x.exemplo, ...(x.exemplo_pt ? { exemplo_pt: x.exemplo_pt } : {}), registro: "standard" };
      const i = d.palavras.findIndex((p) => p.id === id);
      if (i >= 0) d.palavras[i] = nova; else d.palavras.push(nova);
      d.glossario[id] = d.glossario[id] || "vista";
    });
    fecharEdicao();
    $("#nova").open = false;
    f.busca = f.genero = f.estado = "";
    for (const k of Object.keys(f)) $("#" + k).value = "";
    desenhar();
    $("#g-" + id).scrollIntoView({ block: "center" });
  };
  desenhar();
}

// ---------- estantes ----------
const fonte = (f) => (f ? `<p class="small"><a href="${esc(f.url)}" target="_blank" rel="noopener">Fonte: ${esc(f.nome)}</a></p>` : "");
function telaQueer() {
  const grupos = [...new Set(estantes.queer.map((q) => q.grupo))];
  vista.innerHTML = `${capa("Estante", "Queer & identidade", "Palavras para falar de si, das relações e dos lugares. Fica fora da trilha de gramática: entre quando quiser.")}
    ${grupos.map((n) => `<h2>${esc(n)}</h2><ul class="de-gloss">${estantes.queer.filter((q) => q.grupo === n).map((q) => `<li><div class="de-linha"><b class="de-verbete" lang="de">${q.artigo ? artigo({ artigo: q.artigo, palavra: q.termo }) : esc(q.termo)}</b>${botaoVoz(`${q.artigo || ""} ${q.termo}`.trim())}</div>
      <p>${esc(q.pt)}${q.plural ? ` <span class="muted" lang="de">· ${esc(q.plural)}</span>` : ""}</p><p lang="de">${esc(q.exemplo)} ${botaoVoz(q.exemplo, "Frase")}</p><p class="muted">${esc(q.exemplo_pt)}</p><p class="small">${esc(q.nota)}</p>${fonte(q.fonte)}</li>`).join("")}</ul>`).join("")}`;
}

function telaGirias() {
  const RISCO = { baixo: "baixo", medio: "médio", alto: "alto" };
  vista.innerHTML = `${capa("Estante", "Gírias & memes", "Primeiro reconhecer, depois decidir se combina com você. O risco de cringe é uma avaliação deste workbook, não um dado da fonte.")}
    <ul class="de-gloss" id="girias">${estantes.girias.map((g) => `<li><div class="de-linha"><b class="de-verbete" lang="de">${g.artigo ? artigo({ artigo: g.artigo, palavra: g.termo }) : esc(g.termo)}</b>${botaoVoz(g.exemplo, "Frase")}</div>
      <p>${esc(g.significado)}</p><p lang="de">${esc(g.exemplo)}</p><p class="muted">${esc(g.exemplo_pt)}</p>
      <dl class="de-ficha"><div><dt>Ano ou onda</dt><dd>${esc(g.ano_ou_onda)}</dd></div><div><dt>Registro</dt><dd>${esc(g.registro)}</dd></div><div><dt>Risco de cringe</dt><dd><span class="de-risco ${g.risco_de_cringe}">${RISCO[g.risco_de_cringe]}</span></dd></div><div><dt>Não usar em</dt><dd>${esc(g.nao_usar_em.join("; "))}</dd></div></dl>
      <p class="small">${esc(g.nota)}${g.artigo_nota ? " " + esc(g.artigo_nota) : ""}</p>${fonte(g.fonte)}</li>`).join("")}</ul>`;
}

function telaNeutra() {
  const n = estantes.neutra;
  const pref = E.ler().preferencias;
  vista.innerHTML = `${capa("Estante", "Linguagem neutra", n.aviso)}
    <p>Em português, este workbook usa <b>${n.em_portugues.map(esc).join("</b> e <b>")}</b>.</p>
    ${n.grupos.map((g) => `<fieldset class="de-neutra"><legend>${esc(g.pergunta)}</legend>${g.opcoes.map((o) => `<label><input type="radio" name="${g.id}" value="${o.id}" ${(pref[g.id] || g.padrao) === o.id ? "checked" : ""}><span><b>${esc(o.forma)}</b><span lang="de">${esc(o.exemplo)} ${esc(o.exemplo2)}</span><span class="muted small">${esc(o.nota)}</span></span></label>${fonte(o.fonte)}`).join("")}</fieldset>`).join("")}
    <p class="muted" id="salvo" role="status"></p>`;
  for (const r of $$("input[type=radio]", vista)) r.onchange = () => { E.mudar((d) => { d.preferencias[r.name] = r.value; }); $("#salvo").textContent = r.name === "profissao" ? "Guardado. O roteiro de fala já usa essa forma." : "Guardado."; };
}

// ---------- ajustes ----------
function telaAjustes() {
  const v = E.ler().preferencias.velocidade;
  vista.innerHTML = `${capa("Ajustes", "Voz e progresso", "O progresso fica só neste navegador. Para levar a outro aparelho, baixe o arquivo aqui e abra lá.")}
    <section class="card"><h2>Velocidade da voz</h2><label>Mais devagar ou mais rápido<input type="range" id="vel" min="0.6" max="1.1" step="0.05" value="${esc(v)}"></label><div class="de-linha">${botaoVoz("Ich stelle mich kurz vor.", "Testar")}</div></section>
    <section class="card"><h2>Levar o progresso</h2><div class="de-linha"><button type="button" class="btn" id="baixar">Baixar progresso</button><label class="btn">Abrir arquivo<input type="file" id="abrir" accept="application/json" class="de-oculto"></label></div><p class="muted" id="msg" role="status"></p></section>`;
  $("#vel").onchange = (e) => E.mudar((d) => { d.preferencias.velocidade = Number(e.target.value); });
  $("#baixar").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(E.ler(), null, 2)], { type: "application/json" }));
    a.download = `alemao-progresso-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("#abrir").onchange = async (e) => {
    let d = null;
    try { d = E.completar(JSON.parse(await e.target.files[0].text())); } catch { /* não é JSON */ }
    if (!d) { $("#msg").textContent = "Esse arquivo não é um progresso deste workbook. Nada mudou."; return; }
    // Substitui o que está aqui, então pede um segundo toque.
    $("#msg").innerHTML = `Isto troca o progresso deste navegador pelo do arquivo. <button type="button" class="de-link" id="trocar">Trocar</button>`;
    $("#trocar").onclick = () => { localStorage.setItem(E.CHAVE, JSON.stringify(d)); telaAjustes(); $("#msg").textContent = "Progresso aberto."; };
  };
}

// A barra da conta (nome, Painel, Sair) entra no topo do <body>; aqui ela vai para a coluna principal.
new MutationObserver((_, obs) => {
  const barra = document.querySelector("body > .calu-conta");
  if (barra) { $("#main").prepend(barra); obs.disconnect(); }
}).observe(document.body, { childList: true });

C.ligarVoz($("#main"));
window.addEventListener("hashchange", rota);
rota();
