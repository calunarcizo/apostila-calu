// Componentes de exercício. Cada um recebe (el, dados, ctx) e chama ctx.pronto(certoDePrimeira) quando termina.
import { esc, lacunas, semChaves, comparar, motivo, limpar, nomeGenero } from "./texto.js";
import { ler, mudar } from "./estado.js";
import { falar } from "./voz.js";
import { conferir, perguntaClaude } from "./conferir.js";

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const REGISTRO = { standard: "Standardsprache", umgang: "Umgangssprache" };
export const selo = (r) => `<span class="de-selo ${r}" title="${r === "umgang" ? "Fala natural, entre pessoas próximas" : "Serve em qualquer situação"}">${REGISTRO[r]}</span>`;
export const artigo = (g) => `<span class="de-art ${g.artigo}">${g.artigo}</span> ${esc(g.palavra)}`;
export const botaoVoz = (texto, rotulo = "Ouvir") => `<button type="button" class="de-voz" data-falar="${esc(texto)}" lang="pt-BR" aria-label="${esc(rotulo)}: ${esc(texto)}">▶<span>${esc(rotulo)}</span></button>`;

// Um ouvinte só para todos os botões de voz da página.
export function ligarVoz(raiz) {
  raiz.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-falar]");
    if (!b) return;
    if (await falar(b.dataset.falar, Number(b.dataset.fator) || 1)) return;
    if (!$("#semVoz")) {
      const p = document.createElement("p");
      p.id = "semVoz";
      p.className = "aviso";
      p.setAttribute("role", "status");
      p.textContent = "Este navegador não tem voz em alemão. Dá para instalar nas configurações de voz do aparelho ou seguir sem áudio.";
      raiz.prepend(p);
    }
  });
}

// Ordem embaralhada, mas sempre igual para o mesmo exercício.
export function embaralhar(lista, semente) {
  let h = 7;
  for (const c of semente) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = (h >>> 8) % (i + 1);
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

const retorno = (ok, titulo, texto) => `<div class="de-retorno ${ok ? "ok" : "nao"}" role="status"><b>${esc(titulo)}</b> ${esc(texto || "")}</div>`;

// Letras alemãs para o campo que estava em uso.
export function teclas(el) {
  const caixa = document.createElement("div");
  caixa.className = "de-teclas";
  let campo = null;
  el.addEventListener("focusin", (e) => { if (e.target.matches("input,textarea")) campo = e.target; });
  for (const l of ["ä", "ö", "ü", "ß"]) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = l;
    b.setAttribute("aria-label", `Inserir ${l}`);
    b.addEventListener("mousedown", (e) => e.preventDefault());
    b.addEventListener("click", () => {
      campo ||= $("input,textarea", el);
      campo.focus();
      campo.setRangeText(l, campo.selectionStart, campo.selectionEnd, "end");
      campo.dispatchEvent(new Event("input", { bubbles: true }));
    });
    caixa.append(b);
  }
  return caixa;
}

// ---------- pergunta de escolha: dá para trocar a resposta e ler as outras explicações ----------
export function escolha(el, { pergunta, opcoes, certa, porque, porqueErrada }, aoAcertar) {
  let primeira = null;
  el.innerHTML = `<p class="de-pergunta">${pergunta}</p><div class="de-opcoes">${opcoes.map((o) => `<button type="button" class="btn de-opcao" data-v="${esc(o.valor)}">${o.html}</button>`).join("")}</div><div class="de-lugar"></div>`;
  for (const b of $$(".de-opcao", el)) b.onclick = () => {
    const ok = b.dataset.v === String(certa);
    primeira ??= ok;
    for (const x of $$(".de-opcao", el)) x.classList.remove("certa", "errada");
    b.classList.add(ok ? "certa" : "errada");
    $(".de-lugar", el).innerHTML = ok ? retorno(true, "Isso.", porque) : retorno(false, "Essa não serve aqui.", porqueErrada?.(b.dataset.v) || "Leia a frase de novo e tente outra opção.");
    if (ok) aoAcertar(primeira);
  };
}

// ---------- frase com lacunas: um campo por palavra ----------
export function campos(el, { texto, pt, erros, porque, dica }, aoAcertar) {
  const partes = lacunas(texto);
  let tentativas = 0;
  let mostrou = false;
  let n = 0;
  el.innerHTML = `<form class="de-cloze" autocomplete="off">
    <p class="de-frase" lang="de">${partes.map((p) => (p.lacuna ? `<input data-n="${n++}" size="${Math.max(4, p.lacuna[0].length + 1)}" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Palavra ${n}">` : esc(p.texto))).join("").replace(/(<input[^>]*>)([.,?!]+)/g, '<span class="de-junto">$1$2</span>')}</p>
    ${pt ? `<p class="muted">${esc(pt)}</p>` : ""}${dica ? `<p class="de-dica">${dica}</p>` : ""}
    <div class="de-linha"><button class="btn prim" type="submit">Conferir</button><button class="btn de-mostrar" type="button" hidden>Mostrar resposta</button></div>
    <div class="de-lugar"></div></form>`;
  const certas = partes.filter((p) => p.lacuna).map((p) => p.lacuna);
  const ins = $$("input", el);
  $("form", el).insertBefore(teclas(el), $(".de-linha", el));
  const frase = semChaves(texto);
  const lugar = $(".de-lugar", el);
  $("form", el).onsubmit = (e) => {
    e.preventDefault();
    const rs = ins.map((x, i) => comparar(x.value, certas[i]));
    const vazio = ins.find((x) => !x.value.trim());
    if (vazio) { vazio.focus(); lugar.innerHTML = retorno(false, "Falta uma palavra.", "Cada campo leva uma palavra só."); return; }
    tentativas++;
    ins.forEach((x, i) => { x.classList.toggle("certa", rs[i].ok); x.classList.toggle("errada", !rs[i].ok); x.setAttribute("aria-invalid", String(!rs[i].ok)); });
    if (rs.every((r) => r.ok)) {
      lugar.innerHTML = retorno(true, "Isso.", [...rs.map((r) => r.nota).filter(Boolean), porque].join(" ")) + `<p class="de-inteira" lang="de">${esc(frase)} ${botaoVoz(frase)}</p>`;
      aoAcertar(tentativas === 1 && !mostrou);
      return;
    }
    const motivos = ins.map((x, i) => (rs[i].ok ? null : motivo(x.value, certas[i][0], erros)));
    const msgs = ins.map((x, i) => (rs[i].ok ? null : `“${x.value.trim()}”: ${motivos[i] || "não é a palavra que a frase pede."}`)).filter(Boolean);
    // Com explicação própria para o erro, a regra geral só repetiria.
    lugar.innerHTML = retorno(false, "Quase lá.", msgs.join(" ") + (motivos.some(Boolean) ? "" : ` ${porque || ""}`));
    if (tentativas >= 2) $(".de-mostrar", el).hidden = false;
  };
  $(".de-mostrar", el).onclick = () => { mostrou = true; ins.forEach((x, i) => { x.value = certas[i][0]; }); $("form", el).requestSubmit(); };
}

// ---------- dica de verbo separável ----------
export const seloTrennbar = '<span class="de-selo trennbar" lang="de" title="Verbo separável">trennbares Verb</span>';
const destacar = (t) => esc(t).replace(/\{([^}]+)\}/g, '<b class="de-prefixo">$1</b>');

function dicaTrennbar(g) {
  const p = g.separavel.prefixo;
  const reflexivo = g.palavra.startsWith("sich ");
  const inf = g.palavra.replace("sich ", "");
  return `<section class="de-trennbar"><h2><span lang="de">Trennbares Verb</span>: verbo separável</h2>
    <p class="de-soma" lang="de"><b class="de-prefixo">${esc(p)}</b> + ${esc(inf.slice(p.length))} = <b>${esc(inf)}</b></p>
    <p><b>Como perceber:</b> leia até o fim da frase. Sobrou “${esc(p)}” sozinho lá? Junte com o verbo e procure <span lang="de">${esc(inf)}</span>, ${esc(g.pt)}.</p>
    <dl class="de-ficha">
      <div><dt>Separado</dt><dd lang="de">${destacar(g.separavel.praesens)}</dd></div>
      ${g.sem_moechte ? "" : `<div><dt>Junto, com möchte</dt><dd lang="de">Ich möchte ${reflexivo ? "mich " : "… "}<b class="de-prefixo">${esc(inf)}</b>.</dd></div>`}
      <div><dt>Junto, no Nebensatz</dt><dd lang="de">${destacar(g.separavel.nebensatz)}</dd></div>
      <div><dt>Com -ge- no meio</dt><dd lang="de">${destacar(g.separavel.perfekt)}</dd></div>
    </dl>${g.nota ? `<p class="small">${esc(g.nota)}</p>` : ""}</section>`;
}

// ---------- chunk ----------
export function chunk(el, { c, g }, ctx) {
  const sep = g.separavel;
  el.innerHTML = `<div class="de-com-lab"><div class="de-ficha-chunk">
    <div class="de-chunk">
      <p class="de-grande" lang="de">${esc(c.chunk)}</p>
      <p class="de-frase" lang="de">${sep ? destacar(c.cloze.texto) : esc(c.frase)}</p>
      <p class="muted">${esc(c.frase_pt)}</p>
      <div class="de-linha">${botaoVoz(c.frase)}${botaoVoz(c.frase, "Devagar").replace("<button", '<button data-fator="0.75"')}${selo(c.registro)}${sep ? seloTrennbar : ""}</div>
    </div>
    ${sep ? dicaTrennbar(g) : ""}
    <dl class="de-ficha">
      <div><dt>${g.artigo ? "Com artigo" : "Verbo"}</dt><dd lang="de">${g.artigo ? artigo(g) + (g.plural ? ` · <span class="muted">${esc(g.plural)}</span>` : "") : esc(g.palavra)}</dd></div>
      ${g.classe === "verbo" && !sep ? `<div><dt>Separa?</dt><dd>Não. ${esc((g.nota || "").replace(/^Não separa\.? ?/, "Fica inteiro "))}</dd></div>` : ""}
      <div><dt>Pronúncia</dt><dd>${esc(g.pronuncia)}</dd></div>
      ${g.emprestimo ? `<div><dt>Empréstimo</dt><dd>${esc(g.emprestimo)}</dd></div>` : ""}
      ${c.nota ? `<div><dt>Uso</dt><dd>${esc(c.nota)}</dd></div>` : ""}
    </dl>
    ${c.kasus ? `<details class="de-kasus"><summary>Abrir a regra, se quiser</summary><p>${esc(c.kasus)}</p></details>` : ""}
    <p class="de-instrucao">Fale a frase em voz alta duas vezes antes de seguir.</p></div>
    <section class="de-lab" aria-labelledby="labTitulo"><h2 id="labTitulo">Testar uma frase minha</h2><div></div></section></div>`;
  laboratorio($(".de-lab div", el), g, ctx.entradas());
  ctx.pronto(null);
}

// ---------- frases de teste ----------
// Espaço livre para escrever com uma palavra. Mostra só o que a conferência sabe e diz o que ela não sabe.
const TIPOS = { erro: ["Corrija", "nao"], olhe: ["Olhe de novo", "olhe"], ok: ["Conferido", "ok"] };
export function laboratorio(el, g, entradas) {
  let editando = null;
  const minhas = () => ler().frases[g.id] || [];
  const guardar = (fn) => mudar((d) => { const l = fn(d.frases[g.id] || []); if (l.length) d.frases[g.id] = l; else delete d.frases[g.id]; });
  el.innerHTML = `
    <form class="de-lab-form"><label><span>Escreva uma frase com <b lang="de">${esc(g.palavra)}</b></span>
      <textarea lang="de" rows="2" spellcheck="false" autocapitalize="off" autocorrect="off"></textarea></label>
      <div class="de-linha"><button class="btn">Conferir e guardar</button><button type="button" class="btn" data-cancelar hidden>Cancelar</button></div></form>
    <p class="muted small" role="status" data-aviso></p>
    <ul class="de-frases"></ul>`;
  const campo = $("textarea", el), aviso = $("[data-aviso]", el);
  campo.after(teclas(el));
  const desenhar = () => {
    $(".de-frases", el).innerHTML = minhas().map((f) => {
      const r = conferir(f.texto, g, entradas);
      const erro = r.some((x) => x.tipo === "erro");
      return `<li data-frase="${esc(f.id)}"><p class="de-frase" lang="de">${esc(f.texto)}</p>
        ${r.length ? `<ul class="de-checagens">${r.map((x) => `<li class="${TIPOS[x.tipo][1]}"><b>${TIPOS[x.tipo][0]}:</b> ${esc(x.texto)}</li>`).join("")}</ul>` : ""}
        <p class="de-naosei"><b>Não sei</b> dizer se ${erro ? "o resto da frase está certo" : "a frase inteira está certa"}. Aqui só confiro algumas regras fixas.</p>
        <div class="de-linha">${botaoVoz(f.texto)}<button type="button" class="de-link" data-acao="editar">Editar</button><button type="button" class="de-link" data-acao="copiar">Copiar pergunta para o Claude</button><button type="button" class="de-link" data-acao="remover">Remover</button></div></li>`;
    }).join("");
  };
  const fechar = () => { editando = null; campo.value = ""; $("[data-cancelar]", el).hidden = true; };
  $("[data-cancelar]", el).onclick = fechar;
  campo.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("form", el).requestSubmit(); } };
  $("form", el).onsubmit = (e) => {
    e.preventDefault();
    const texto = campo.value.trim().normalize("NFC");
    if (texto.split(/\s+/).length < 2) { aviso.textContent = "Escreva uma frase com pelo menos duas palavras."; return; }
    const nova = { id: editando || "f" + Date.now().toString(36), texto, em: new Date().toISOString() };
    guardar((l) => (l.some((f) => f.id === nova.id) ? l.map((f) => (f.id === nova.id ? nova : f)) : [nova, ...l]));
    fechar();
    desenhar();
    aviso.textContent = "Frase guardada. O resultado está logo abaixo.";
  };
  $(".de-frases", el).onclick = async (e) => {
    const b = e.target.closest("[data-acao]");
    if (!b) return;
    const f = minhas().find((x) => x.id === b.closest("[data-frase]").dataset.frase);
    if (b.dataset.acao === "editar") { editando = f.id; campo.value = f.texto; $("[data-cancelar]", el).hidden = false; campo.focus(); }
    if (b.dataset.acao === "remover") { if (editando === f.id) fechar(); guardar((l) => l.filter((x) => x.id !== f.id)); desenhar(); aviso.textContent = "Frase removida."; }
    if (b.dataset.acao === "copiar") {
      try { await navigator.clipboard.writeText(perguntaClaude(f.texto, g)); aviso.innerHTML = 'Pergunta copiada. <a href="https://claude.ai/new" target="_blank" rel="noopener">Abra o Claude</a> e cole lá.'; }
      catch { aviso.textContent = "Este navegador não deixou copiar."; }
    }
  };
  desenhar();
}

// ---------- checagem de gênero ou prefixo ----------
export function checagem(el, { c, g }, ctx) {
  const k = c.checagem;
  if (k.tipo === "genero") {
    const plural = g.plural?.includes("(Plural)");
    return escolha(el, {
      pergunta: `Qual artigo anda com <b lang="de">${esc(g.palavra)}</b>${plural ? " (plural)" : ""}?`,
      opcoes: ["der", "die", "das"].map((a) => ({ valor: a, html: `<span class="de-art ${a}" lang="de">${a}</span> <small>${nomeGenero(a, plural && a === "die")}</small>` })),
      certa: g.artigo, porque: k.porque,
      porqueErrada: () => `Para guardar a palavra, o artigo é outro. Lembre do chunk: ${c.chunk}.`,
    }, ctx.pronto);
  }
  if (k.tipo === "separa") {
    return escolha(el, {
      pergunta: `<b lang="de">${esc(g.palavra)}</b> (${esc(g.pt)}): o prefixo se separa?`,
      opcoes: k.opcoes.map((o, i) => ({ valor: i, html: esc(o) })), certa: k.certa, porque: k.porque,
      porqueErrada: () => `Veja a frase: ${c.frase} Alguma parte do verbo foi para o fim?`,
    }, ctx.pronto);
  }
  escolha(el, {
    pergunta: `Que prefixo fecha a frase? <span class="de-frase" lang="de">${esc(semChaves(c.cloze.texto).replace(new RegExp(` ${k.certa}([.?!])$`), " ___$1"))}</span><small class="muted">${esc(c.frase_pt)}</small>`,
    opcoes: k.opcoes.map((o) => ({ valor: o, html: `<b lang="de">${esc(o)}</b>` })), certa: k.certa, porque: k.porque,
    porqueErrada: (v) => `Com ${v}, o sentido muda ou o verbo não existe. Aqui a ideia é “${g.pt}”.`,
  }, ctx.pronto);
}

export function cloze(el, { c }, ctx) {
  campos(el, { texto: c.cloze.texto, pt: c.frase_pt, erros: c.cloze.erros, porque: c.cloze.porque }, ctx.pronto);
}

// ---------- cena ----------
export function cena(el, { cena: s, id }, ctx) {
  el.innerHTML = `
    <p class="de-instrucao">Ouça primeiro. Abra a tradução só das falas que travarem.</p>
    <ol class="de-falas">${s.falas.map((f, i) => `<li class="${f.quem === "Calú" ? "eu" : ""}">
      <span class="de-quem">${esc(f.quem)}</span>
      <p lang="de">${esc(f.de)}</p>
      <div class="de-linha">${botaoVoz(f.de)}<button type="button" class="de-link" data-pt="${i}" aria-expanded="false">Tradução</button>${f.registro === "umgang" ? selo("umgang") : ""}</div>
      <p class="muted" id="pt${i}" hidden>${esc(f.pt)}</p></li>`).join("")}</ol>
    <div class="de-contraste">
      <div>${selo("umgang")}<p lang="de">${esc(s.contraste.umgang)}</p></div>
      <div>${selo("standard")}<p lang="de">${esc(s.contraste.standard)}</p></div>
      <p class="muted">${esc(s.contraste.nota)}</p>
    </div>
    <div class="de-perguntas"></div>`;
  for (const b of $$("[data-pt]", el)) b.onclick = () => {
    const p = $("#pt" + b.dataset.pt, el);
    p.hidden = !p.hidden;
    b.setAttribute("aria-expanded", String(!p.hidden));
  };
  perguntas($(".de-perguntas", el), s.perguntas, id, ctx);
}

export function perguntas(el, lista, id, ctx) {
  const certos = new Map();
  lista.forEach((q, i) => {
    const d = document.createElement("section");
    d.className = "card";
    el.append(d);
    escolha(d, { pergunta: esc(q.pergunta), certa: q.certa, porque: q.porque, porqueErrada: () => "Volte ao texto e procure a pista.",
      opcoes: embaralhar(q.opcoes.map((o, j) => ({ valor: j, html: esc(o) })), id + i) },
    (ok) => { certos.set(i, ok); if (certos.size === lista.length) ctx.pronto([...certos.values()].every(Boolean)); });
  });
}

// ---------- montagem de frase ----------
export function montagem(el, { itens, id }, ctx) {
  const certos = new Map();
  itens.forEach((it, n) => {
    const fim = it.ordens[0].slice(-1);
    const palavras = embaralhar(it.ordens[0].slice(0, -1).split(" "), id + n + "m");
    let ordem = [];
    let primeira = null;
    const d = document.createElement("section");
    d.className = "card";
    el.append(d);
    const desenhar = (msg = "") => {
      d.innerHTML = `<p class="de-pergunta">${esc(it.pt)}</p>
        <div class="de-montada" lang="de" aria-label="Sua frase">${ordem.map((i, k) => `<button type="button" class="de-peca" data-tirar="${k}">${esc(palavras[i])}</button>`).join("") || '<span class="muted" lang="pt-BR">Toque nas palavras na ordem</span>'}${ordem.length === palavras.length ? `<span>${fim}</span>` : ""}</div>
        <div class="de-pecas" lang="de">${palavras.map((p, i) => `<button type="button" class="de-peca" data-por="${i}" ${ordem.includes(i) ? "disabled" : ""}>${esc(p)}</button>`).join("")}</div>${msg}`;
      for (const b of $$("[data-por]", d)) b.onclick = () => { ordem.push(Number(b.dataset.por)); ordem.length === palavras.length ? conferir() : desenhar(); };
      for (const b of $$("[data-tirar]", d)) b.onclick = () => { ordem.splice(Number(b.dataset.tirar), 1); desenhar(); };
    };
    const conferir = () => {
      const frase = ordem.map((i) => palavras[i]).join(" ");
      const ok = it.ordens.some((o) => limpar(o) === limpar(frase));
      primeira ??= ok;
      desenhar(ok ? retorno(true, "Isso.", it.porque) + `<div class="de-linha">${botaoVoz(frase + fim)}</div>` : retorno(false, "A ordem ainda não fecha.", `${it.porque} Toque numa palavra da sua frase para tirar.`));
      if (ok) { certos.set(n, primeira); if (certos.size === itens.length) ctx.pronto([...certos.values()].every(Boolean)); }
    };
    desenhar();
  });
}

// ---------- ditado e reconstrução do verbo separável nas três posições ----------
const POSICOES = [
  ["praesens", "Presente", "O verbo fica na posição 2 e o prefixo vai para o fim."],
  ["nebensatz", "Nebensatz", "Depois de wenn, dass, weil, bis ou de um was e warum no meio da frase, o verbo vai para o fim e o prefixo gruda de novo."],
  ["perfekt", "Perfekt", "O -ge- entra entre o prefixo e o verbo, e o particípio fecha a frase."],
];
export function ditado(el, { verbos }, ctx) {
  const total = verbos.length * POSICOES.length;
  const certos = new Map();
  for (const g of verbos) {
    const bloco = document.createElement("section");
    bloco.className = "de-ditado";
    const base = g.palavra.replace("sich ", "").slice(g.separavel.prefixo.length);
    bloco.innerHTML = `<h2 lang="de"><b class="de-prefixo">${esc(g.separavel.prefixo)}</b>·${esc(base)} <small lang="pt-BR">${esc(g.pt)}</small></h2>${g.nota ? `<p class="de-dica">${esc(g.nota)}</p>` : ""}`;
    el.append(bloco);
    for (const [k, nome, regra] of POSICOES) {
      const d = document.createElement("div");
      d.className = "card";
      d.innerHTML = `<div class="de-linha"><h3 lang="de">${nome}</h3>${botaoVoz(semChaves(g.separavel[k]), "Ouvir o ditado")}</div><div class="c"></div>`;
      bloco.append(d);
      campos($(".c", d), { texto: g.separavel[k], porque: g.id === "vorbereiten" && k === "perfekt" ? g.nota : regra }, (ok) => {
        certos.set(g.id + k, ok);
        if (certos.size === total) ctx.pronto([...certos.values()].every(Boolean));
      });
    }
  }
}

// ---------- escrita sem muleta: três níveis de dica antes de qualquer modelo ----------
const ANDAIME = { alto: "Com banco de palavras", medio: "Com palavras-âncora", baixo: "Só a tarefa" };
export function escrita(el, { e, id }, ctx) {
  const chave = "escrita/" + id;
  let nivel = ler().dicas[id] || 0;
  let conferiu = false;
  el.innerHTML = `
    <p class="de-pergunta">${esc(e.tarefa)}</p>
    <p><span class="de-selo">${ANDAIME[e.andaime]}</span></p>
    ${e.palavras.length ? `<p class="de-banco" lang="de">${e.palavras.map((p) => `<span>${esc(p)}</span>`).join("")}</p>` : ""}
    <label class="de-rotulo" for="escrita">Escreva do seu jeito</label>
    <textarea id="escrita" lang="de" spellcheck="false" autocapitalize="off" autocorrect="off"></textarea>
    <p class="muted small" id="colar" role="status"></p>
    <div class="de-dicas"></div>
    <div class="de-linha"><button type="button" class="btn" id="dica"></button><button type="button" class="btn prim" id="conferir">Conferir a estrutura</button></div>
    <div class="de-lugar"></div>
    <div id="modelo"></div>`;
  const campo = $("#escrita", el);
  campo.value = ler().textos[chave] || "";
  campo.after(teclas(el));
  campo.addEventListener("input", () => mudar((d) => { d.textos[chave] = campo.value; }));
  campo.addEventListener("paste", (ev) => { ev.preventDefault(); $("#colar", el).textContent = "Aqui não dá para colar. Escreva com o que você já tem e abra uma dica se travar."; });

  const desenharDicas = () => {
    $(".de-dicas", el).innerHTML = e.dicas.slice(0, nivel).map((d) => `<div class="de-nivel"><b>${d.nivel}. ${esc(d.rotulo)}</b><p>${esc(d.texto)}</p></div>`).join("");
    const b = $("#dica", el);
    b.hidden = nivel >= 3;
    if (nivel < 3) b.textContent = `Dica ${nivel + 1}: ${e.dicas[nivel].rotulo.toLowerCase()}`;
    desenharModelo();
  };
  // O modelo só aparece depois das três dicas e de uma tentativa conferida.
  const desenharModelo = () => {
    const m = $("#modelo", el);
    if (nivel < 3 || !conferiu) { m.innerHTML = ""; return; }
    if (m.innerHTML) return;
    m.innerHTML = `<details class="de-kasus"><summary>Comparar com um caminho possível</summary>${e.modelos.map((t) => `<p lang="de">${esc(t)} ${botaoVoz(t)}</p>`).join("")}<p class="muted small">É um exemplo. O seu texto pode ser outro e estar certo.</p></details>`;
  };
  $("#dica", el).onclick = () => { nivel++; mudar((d) => { d.dicas[id] = Math.max(d.dicas[id] || 0, nivel); }); desenharDicas(); };
  $("#conferir", el).onclick = () => {
    const t = campo.value.trim().normalize("NFC");
    if (t.split(/\s+/).length < 4) { $(".de-lugar", el).innerHTML = retorno(false, "Escreva um pouco mais.", "Uma tentativa imperfeita já serve para conferir."); return; }
    conferiu = true;
    const rs = e.verificacoes.map((v) => ({ v, ok: new RegExp(v.regex, v.maiusculas ? "u" : "iu").test(t) }));
    const tudo = rs.every((r) => r.ok);
    $(".de-lugar", el).innerHTML = `<ul class="de-checagens" role="status">${rs.map((r) => `<li class="${r.ok ? "ok" : "nao"}">${r.ok ? "✓" : "→"} ${esc(r.ok ? r.v.ok : r.v.falta)}</li>`).join("")}</ul>
      <p class="muted small">Esta conferência olha só a estrutura pedida. Ela não corrige o texto inteiro.</p>`;
    desenharModelo();
    ctx.pronto(tudo);
  };
  desenharDicas();
}

// ---------- roteiro de fala e teleprompter ----------
export function roteiro(el, { r, id, frases }, ctx) {
  const chave = (i) => `roteiro/${id}/${i}`;
  const blocos = r.blocos.map((b, i) => ({ ...b, i, texto: b.texto.replace(/<<(\w+)>>/g, (_, k) => frases[k]) }));
  const partes = (t) => t.split(/(\[\[[^\]]+\]\])/).filter(Boolean);
  el.innerHTML = `<p>${esc(r.tarefa)}</p>
    <ol class="de-roteiro">${blocos.map((b) => `<li><span class="de-rotulo">${esc(b.rotulo)}</span><p class="de-frase" lang="de">${partes(b.texto).map((p) => {
      const m = p.match(/^\[\[([^|]+)\|(.+)\]\]$/);
      return m ? `<input data-b="${b.i}" aria-label="${esc(m[1])}" placeholder="${esc(m[1])}">` : esc(p);
    }).join("")}</p>${partes(b.texto).map((p) => p.match(/^\[\[[^|]+\|(.+)\]\]$/)).filter(Boolean).map((m) => `<p class="muted small">Ideias: <span lang="de">${esc(m[1])}</span></p>`).join("")}</li>`).join("")}</ol>
    <p class="muted small">Sua profissão aparece do jeito escolhido em <a href="#estante/linguagem-neutra">Linguagem neutra</a>.</p>
    <div class="de-linha"><button type="button" class="btn prim" id="tele">Abrir teleprompter</button></div>
    <div class="de-lugar"></div>`;
  $(".de-roteiro", el).after(teclas(el));
  for (const x of $$("[data-b]", el)) {
    x.value = ler().textos[chave(x.dataset.b)] || "";
    x.addEventListener("input", () => mudar((d) => { d.textos[chave(x.dataset.b)] = x.value; }));
  }
  $("#tele", el).onclick = () => {
    const falta = $$("[data-b]", el).find((x) => !x.value.trim());
    if (falta) { falta.focus(); $(".de-lugar", el).innerHTML = retorno(false, "Falta um pedaço seu.", "Complete os campos para a frase soar inteira na gravação."); return; }
    $(".de-lugar", el).innerHTML = "";
    const linhas = blocos.map((b) => partes(b.texto).map((p) => (p.startsWith("[[") ? $(`[data-b="${b.i}"]`, el).value.trim() : p)).join(""));
    teleprompter(linhas);
    ctx.pronto(null);
  };
}

function teleprompter(linhas) {
  const d = document.createElement("dialog");
  d.className = "de-tele";
  d.setAttribute("aria-label", "Teleprompter");
  d.innerHTML = `<div class="de-linha"><button type="button" class="btn prim" id="tempo">Começar</button><output id="relogio">0:00</output><button type="button" class="btn" id="fechar">Fechar</button></div>
    <p class="muted small">Deixe a câmera do celular gravando e leia. Um take só.</p>
    <div class="de-tele-texto" lang="de">${linhas.map((l) => `<p>${esc(l)}</p>`).join("")}</div>`;
  let t = null;
  let ini = 0;
  $("#tempo", d).onclick = (e) => {
    if (t) { clearInterval(t); t = null; e.target.textContent = "De novo"; return; }
    ini = Date.now();
    $("#relogio", d).textContent = "0:00";
    e.target.textContent = "Parar";
    t = setInterval(() => { const s = Math.floor((Date.now() - ini) / 1000); $("#relogio", d).textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }, 250);
  };
  d.addEventListener("close", () => { clearInterval(t); d.remove(); });
  $("#fechar", d).onclick = () => d.close();
  document.body.append(d);
  d.showModal();
}

// ---------- leitura anotada ----------
export function leitura(el, { l, id }, ctx) {
  const marcado = (p) => p.split(/(\[\[[^\]]+\]\])/).map((x) => {
    const m = x.match(/^\[\[([^\]|]+)(?:\|(.+))?\]\]$/);
    return m ? `<button type="button" class="de-nota" data-nota="${m[1]}">${esc(m[2] || m[1])}</button>` : esc(x);
  }).join("").replace(/(<button[^>]*>[^<]*<\/button>)([.,“]+)/g, '<span class="de-junto">$1$2</span>'); // pontuação não cai sozinha na linha de baixo
  const corrido = l.paragrafos.join(" ").replace(/\[\[(?:([^\]|]+)\|)?([^\]]+)\]\]/g, "$2");
  el.innerHTML = `<h2 lang="de">${esc(l.titulo)}</h2><p class="muted small">${esc(l.aviso)} Toque no que está sublinhado para abrir a nota.</p>
    <div class="de-linha">${botaoVoz(corrido, "Ouvir o texto")}</div>
    <div class="de-texto" lang="de">${l.paragrafos.map((p) => `<p>${marcado(p)}</p>`).join("")}</div>
    <div class="de-anotacao" role="status"><p class="muted">As notas aparecem aqui.</p></div>
    <p class="de-dica">${esc(l.nota_neutra)}</p><div class="de-perguntas"></div>`;
  for (const b of $$("[data-nota]", el)) b.onclick = () => {
    const n = l.notas[b.dataset.nota];
    // Verbo separável: acende as duas partes juntas.
    for (const x of $$("[data-nota]", el)) x.classList.toggle("ativa", x.dataset.nota === b.dataset.nota);
    $(".de-anotacao", el).innerHTML = `<p><b lang="de">${esc(n.titulo)}</b> ${selo(n.registro)}</p><p>${esc(n.texto)}</p>${n.fonte ? `<p class="small"><a href="${esc(n.fonte.url)}" target="_blank" rel="noopener">${esc(n.fonte.nome)}</a></p>` : ""}`;
    if (n.glossario) ctx.palavra(n.glossario);
  };
  perguntas($(".de-perguntas", el), l.perguntas, id + "l", ctx);
}

// ---------- shadowing com densidade: três camadas, sem exigir 100% ----------
export function shadowing(el, { s, ancoras }, ctx) {
  const limpa = (t) => t.replace(/ \|/g, "").replace("… ", "");
  el.innerHTML = `<h2 lang="de">${esc(s.titulo)}</h2>
    <p class="muted small">Fonte: ${s.fonte.url ? `<a href="${esc(s.fonte.url)}" target="_blank" rel="noopener">${esc(s.fonte.nome)}</a>` : esc(s.fonte.nome)}</p>
    <p class="de-dica">Você não precisa entender tudo. A ideia geral: ${esc(s.ideia)}</p>
    <section class="card"><h3><span lang="de">Klang &amp; Rhythmus</span></h3><p class="muted small">${esc(s.klang.nota)} Cada | é uma pausa.</p>
      <ol class="de-klang" lang="de">${s.klang.linhas.map((x) => `<li><span>${esc(x).replace(/\|/g, '<i aria-hidden="true">|</i>')}</span>${botaoVoz(limpa(x)).replace("<button", '<button data-fator="0.85"')}</li>`).join("")}</ol></section>
    <section class="card"><h3><span lang="de">Anker-Wörter</span></h3><ul class="de-ancoras">${ancoras.map((g) => `<li><span lang="de">${artigo(g)}</span> <span class="muted">${esc(g.pt)}</span> ${botaoVoz(`${g.artigo} ${g.palavra}`)}</li>`).join("")}</ul></section>
    <section class="card"><h3><span lang="de">Mini-Satz</span></h3><p class="de-frase" lang="de">${esc(s.mini.de)}</p><p class="muted">${esc(s.mini.pt)}</p><div class="de-linha">${botaoVoz(s.mini.de)}</div></section>`;
  ctx.pronto(null);
}

// ---------- série de treino: um item por vez ----------
export const CASOS = ["Nominativ", "Akkusativ", "Dativ", "Genitiv"];
export function serie(el, { itens, registrar }, ctx) {
  let i = 0;
  let limpo = true;
  const desenhar = () => {
    const x = itens[i];
    el.innerHTML = `<p class="muted small" id="conta">${i + 1} de ${itens.length}</p><section class="card" id="item"></section><div class="de-linha"><button type="button" class="btn prim" id="proxima" hidden>Próxima</button></div>`;
    const acertou = (deCara) => {
      if (!$("#proxima", el).hidden || $("#proxima", el).dataset.feito) return;
      registrar(x.chave, deCara);
      limpo &&= deCara;
      const b = $("#proxima", el);
      b.dataset.feito = "1";
      if (i === itens.length - 1) return ctx.pronto(limpo);
      b.hidden = false;
      b.onclick = () => { i++; desenhar(); $("#item input, #item button", el)?.focus({ preventScroll: true }); };
    };
    const alvo = $("#item", el);
    if (x.tipo === "genero") return escolha(alvo, {
      pergunta: `<span class="de-frase" lang="de">___ <b>${esc(x.palavra)}</b></span><small class="muted">${esc(x.pt.replace(/^(o|a|os|as) /, ""))}</small>`,
      opcoes: ["der", "die", "das"].map((a) => ({ valor: a, html: `<span class="de-art ${a}" lang="de">${a}</span>` })),
      certa: x.artigo, porque: `${x.artigo} ${x.palavra}. ${x.pista}`, porqueErrada: () => `Olhe o final da palavra ou lembre de um chunk. ${x.dica}`,
    }, acertou);
    if (x.tipo === "caso") return escolha(alvo, {
      pergunta: `<span class="de-frase" lang="de">${esc(x.frase).replace(/\[([^\]]+)\]/, "<mark>$1</mark>")}</span><small class="muted">${esc(x.pt)}</small>`,
      opcoes: CASOS.map((c) => ({ valor: c, html: `<span lang="de">${c}</span>` })), certa: x.certa, porque: x.porque,
      porqueErrada: () => "Tem preposição antes? Ela decide. Se não tem, pergunte: quem faz, o que recebe a ação, para quem ou de quem?",
    }, acertou);
    campos(alvo, { texto: x.texto, pt: x.pt, erros: x.erros, porque: x.porque }, acertou);
  };
  desenhar();
}

// ---------- tabela de artigos ----------
export function tabela(t, casos) {
  const linha = (caso, formas, base) => `<tr><th scope="row" lang="de">${caso}</th>${formas.map((f, i) => `<td lang="de" class="${f !== base[i] ? "mudou" : ""}">${f}</td>`).join("")}</tr>`;
  const uma = (nome, d, cab) => `<table class="de-tabela"><caption>${nome}</caption><thead><tr><td></td>${cab.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${casos.map((c) => linha(c, d[c], d.Nominativ)).join("")}</tbody></table>`;
  const cab = ["der", "die", "das"].map((a) => `<span class="de-art ${a}" lang="de">${a}</span>`);
  return `<div class="de-tabelas">${uma("o, a, os, as", t.definido, [...cab, "plural"])}${uma("um, uma (no plural: meus, minhas)", t.indefinido, [...cab, "plural"])}</div><p class="muted small">Em destaque, o que muda em relação ao Nominativ.</p>`;
}
