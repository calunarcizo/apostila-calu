// Situações: entrar na cena, ouvir, fazer shadowing, cumprir a tarefa e repetir com uma condição nova.
import { esc } from "./texto.js";
import { ler, mudar } from "./estado.js";
import { falarAte, calar } from "./voz.js";
import { $, $$, botaoVoz, embaralhar, teclas, perguntas } from "./componentes.js";

export const EU = "Calú";
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const semVoz = "Este navegador não tem voz em alemão. Dá para instalar nas configurações de voz do aparelho ou ler em voz alta sem áudio.";

// Toca linhas em sequência. "vez" troca a cada novo toque: quem ficou para trás para sozinho.
let vez = 0;
export const pararTudo = () => { vez++; calar(); };
async function tocarLinhas(raiz, linhas, { fator = 1, pausa = () => 250, pula = () => false, aoMudar = () => {} }) {
  pararTudo();
  const minha = vez;
  const ativa = () => minha === vez && raiz.isConnected;
  const vozes = [...new Set(linhas.map((l) => l.quem).filter(Boolean))];
  for (const [i, l] of linhas.entries()) {
    if (!ativa()) return "parou";
    const minhaFala = pula(l);
    aoMudar(i, minhaFala ? "sua" : "ouvir");
    let durou = l.de.length * 85 + 900; // tempo estimado para falar a linha
    if (!minhaFala) {
      const ini = Date.now();
      const r = await falarAte(l.de, fator, vozes.indexOf(l.quem) % 2 === 1 ? 0.85 : 1);
      if (r === "sem-voz") return r;
      durou = Date.now() - ini;
    }
    if (!ativa()) return "parou";
    const ms = minhaFala ? durou : pausa(durou);
    if (ms > 400 && !minhaFala) aoMudar(i, "sua");
    await espera(ms);
  }
  return ativa() ? "fim" : "parou";
}

// ---------- 1. entrar na situação ----------
export function abertura(el, { s }, ctx) {
  el.innerHTML = `
    <p class="lead">${esc(s.onde)}</p>
    <p class="de-dica"><b>Sua tarefa:</b> ${esc(s.meta)}</p>
    <p>Aqui as pessoas se tratam por <b lang="de">${esc(s.tratamento)}</b>.</p>
    <h2>Frases que resolvem</h2>
    <ul class="de-expressoes">${s.expressoes.map((x) => `<li><span><b lang="de">${esc(x.de)}</b><span class="muted">${esc(x.pt)}</span></span>${botaoVoz(x.de)}</li>`).join("")}</ul>`;
  ctx.pronto(null);
}

// ---------- 2. ouvir antes de ler ----------
export function ouvir(el, { s }, ctx) {
  el.innerHTML = `
    <p class="de-instrucao">Ouça a conversa inteira sem ler. Pegar a ideia geral já basta.</p>
    <div class="de-linha"><button type="button" class="btn prim" data-ouvir>Ouvir a conversa</button><button type="button" class="btn" data-parar hidden>Parar</button></div>
    <p class="muted small" role="status" data-aviso></p>
    <details class="de-kasus"><summary>Ler em alemão</summary>${s.dialogo.map((l) => `<p lang="de"><b>${esc(l.quem)}:</b> ${esc(l.de)}</p>`).join("")}</details>
    <div class="de-perguntas"></div>`;
  const ouvirB = $("[data-ouvir]", el), parar = $("[data-parar]", el), aviso = $("[data-aviso]", el);
  ouvirB.onclick = async () => {
    parar.hidden = false;
    const r = await tocarLinhas(el, s.dialogo, { aoMudar: (i) => { aviso.textContent = `Fala ${i + 1} de ${s.dialogo.length}: ${s.dialogo[i].quem}`; } });
    if (r === "parou") return;
    parar.hidden = true;
    aviso.textContent = r === "sem-voz" ? semVoz : "Fim da conversa. Ouça de novo ou responda.";
  };
  parar.onclick = () => { pararTudo(); parar.hidden = true; aviso.textContent = "Parado."; };
  perguntas($(".de-perguntas", el), s.perguntas, "situacao" + s.id, ctx);
}

// ---------- 3. transcrição com tradução e shadowing ----------
const MODOS = {
  tudo: ["Ouvir tudo", "A frase que está tocando fica marcada."],
  repetir: ["Frase a frase", "Depois de cada frase vem um silêncio. Repita nele, imitando o ritmo."],
  papel: ["Fazer a minha parte", "As falas de Calú ficam em silêncio. Fale você."],
};
export function transcricao(el, { linhas, fonte }, ctx) {
  const temEu = linhas.some((l) => l.quem === EU) && linhas.some((l) => l.quem !== EU);
  const temPt = linhas.some((l) => l.pt);
  let velocidade = 1;
  el.innerHTML = `
    <div class="de-shadow">
      <div class="de-linha">${Object.entries(MODOS).filter(([m]) => m !== "papel" || temEu).map(([m, [n]]) => `<button type="button" class="btn" data-modo="${m}" aria-pressed="false">${n}</button>`).join("")}<button type="button" class="btn" data-parar hidden>Parar</button></div>
      <div class="de-linha de-trocas"><label><input type="checkbox" data-ver="de" checked> Alemão</label>${temPt ? '<label><input type="checkbox" data-ver="pt" checked> Português</label>' : ""}<label><input type="checkbox" data-devagar> Devagar</label></div>
      <p class="muted small" role="status" data-aviso>Escolha como treinar. Toque em ▶ para ouvir uma frase só.</p>
      <ol class="de-linhas">${linhas.map((l, i) => `<li data-i="${i}" class="${l.quem === EU ? "eu" : ""}">${l.quem ? `<span class="de-quem">${esc(l.quem)}</span>` : ""}
        <p class="de-alemao" lang="de">${esc(l.de)}</p>${l.pt ? `<p class="de-traducao muted">${esc(l.pt)}</p>` : ""}<button type="button" class="de-voz" data-linha="${i}" aria-label="Ouvir: ${esc(l.de)}">▶</button></li>`).join("")}</ol>
      ${fonte ? `<p class="muted small">Fonte: ${esc(fonte)}</p>` : ""}
    </div>`;
  const aviso = $("[data-aviso]", el), parar = $("[data-parar]", el);
  const marcar = (i, estado) => {
    for (const li of $$(".de-linhas > li", el)) {
      li.classList.toggle("tocando", Number(li.dataset.i) === i && estado === "ouvir");
      li.classList.toggle("sua-vez", Number(li.dataset.i) === i && estado === "sua");
    }
    const li = $(`[data-i="${i}"]`, el);
    const r = li?.getBoundingClientRect();
    if (r && (r.top < 80 || r.bottom > innerHeight - 100)) li.scrollIntoView({ block: "center" });
  };
  const soltar = () => { marcar(-1); parar.hidden = true; for (const b of $$("[data-modo]", el)) b.setAttribute("aria-pressed", "false"); };
  const acabou = (r) => { if (r === "parou") return; soltar(); aviso.textContent = r === "sem-voz" ? semVoz : "Fim. Repita quantas vezes quiser."; };
  for (const b of $$("[data-modo]", el)) b.onclick = async () => {
    const m = b.dataset.modo;
    soltar();
    b.setAttribute("aria-pressed", "true");
    parar.hidden = false;
    aviso.textContent = MODOS[m][1];
    acabou(await tocarLinhas(el, linhas, { fator: velocidade, aoMudar: marcar,
      pausa: (d) => (m === "repetir" ? Math.max(1500, d * 1.3) : 250), pula: (l) => m === "papel" && l.quem === EU }));
  };
  for (const b of $$("[data-linha]", el)) b.onclick = async () => {
    const i = Number(b.dataset.linha);
    soltar();
    acabou(await tocarLinhas(el, [linhas[i]], { fator: velocidade, aoMudar: (_, e) => marcar(i, e), pausa: () => 0 }));
  };
  parar.onclick = () => { pararTudo(); soltar(); aviso.textContent = "Parado."; };
  for (const c of $$("[data-ver]", el)) c.onchange = () => $(".de-shadow", el).classList.toggle("sem-" + c.dataset.ver, !c.checked);
  $("[data-devagar]", el).onchange = (e) => { velocidade = e.target.checked ? 0.75 : 1; };
  ctx.pronto(null);
}

// ---------- 4. tarefa ----------
export const pedidoConversa = (s, condicao) => `Vamos treinar uma situação em alemão. Faça o papel de: ${s.tarefa.papel}.

Situação: ${s.onde}
Minha tarefa: ${s.tarefa.missao}${condicao ? `\nCondição extra: ${condicao}` : ""}

Regras:
1. Fale só em alemão, com frases curtas de conversa, e use ${s.tratamento}. Escreva uma fala por vez e espere a minha.
2. Não me corrija durante a conversa. Se eu escrever “fim”, pare e corrija em português só os erros que atrapalham ou se repetem, com a regra de cada um.
3. Se não tiver certeza de uma correção, escreva “não sei”. Não invente regra.
4. Me chame de Calú, sem er nem sie.

Comece com a primeira fala.`;

export function tarefa(el, { s, repetir }, ctx) {
  const chave = `situacao/${s.id}/notas`;
  el.innerHTML = `
    <p class="de-pergunta">${esc(repetir ? s.tarefa.de_novo : s.tarefa.missao)}</p>
    ${repetir ? `<p class="muted">A tarefa é a mesma: ${esc(s.meta)}</p>` : ""}
    ${s.tarefa.jogo ? '<div class="de-jogo"></div>' : ""}
    <div class="de-linha"><button type="button" class="btn" data-conversar>Copiar conversa para o Claude</button></div>
    <p class="muted small" role="status" data-aviso>Você pode falar em voz alta sem ajuda, gravar no celular ou fazer com o Claude no outro papel.</p>
    ${repetir ? "" : `<label class="de-rotulo">Palavras-chave para a hora de falar (sem escrever frases)<textarea lang="de" rows="2" spellcheck="false" autocapitalize="off"></textarea></label>
    <fieldset class="de-criterios"><legend>Depois de falar, marque o que conseguiu</legend>${s.tarefa.criterios.map((c) => `<label><input type="checkbox"> <span>${esc(c)}</span></label>`).join("")}</fieldset>`}
    ${repetir ? `<section class="de-foco"><h2>Um detalhe da língua</h2><p>${esc(s.foco.texto)}</p><p>Ligado a esta cena: ${s.foco.links.map(([h, n]) => `<a href="${esc(h)}">${esc(n)}</a>`).join(" · ")}</p></section>` : ""}
    <div class="de-linha"><button type="button" class="btn" data-fiz>${repetir ? "Fiz de novo" : "Fiz a tarefa"}</button><span class="muted small" role="status" data-fim></span></div>`;
  const campo = $("textarea", el);
  if (campo) {
    campo.value = ler().textos[chave] || "";
    campo.after(teclas(el));
    campo.oninput = () => mudar((d) => { d.textos[chave] = campo.value; });
  }
  if (s.tarefa.jogo) jogo($(".de-jogo", el), s.tarefa.jogo);
  $("[data-conversar]", el).onclick = async () => copiar(pedidoConversa(s, repetir ? s.tarefa.de_novo : ""), $("[data-aviso]", el), "Conversa copiada.");
  $("[data-fiz]", el).onclick = () => {
    const faltam = $$(".de-criterios input", el).filter((x) => !x.checked).length;
    $("[data-fim]", el).textContent = repetir || !faltam ? "Feito. Pode seguir." : `Pode seguir. ${faltam === 1 ? "O ponto que faltou serve" : "Os pontos que faltaram servem"} de meta para a repetição.`;
    ctx.pronto(null);
  };
}

export async function copiar(texto, aviso, feito) {
  try {
    await navigator.clipboard.writeText(texto);
    aviso.innerHTML = `${esc(feito)} <a href="https://claude.ai/new" target="_blank" rel="noopener">Abra o Claude</a> e cole lá.`;
  } catch { aviso.textContent = "Este navegador não deixou copiar."; }
}

// ---------- tic-tac-toe com pergunta em cada casa ----------
const CASAS = ["oben links", "oben in der Mitte", "oben rechts", "links in der Mitte", "die Mitte", "rechts in der Mitte", "unten links", "unten in der Mitte", "unten rechts"];
const TRIOS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const ganhou = (t) => TRIOS.find(([a, b, c]) => t[a] && t[a] === t[b] && t[a] === t[c]);
// Kim fecha ou bloqueia um trio; se não houver, joga numa casa livre qualquer.
export function jogadaKim(t, sorte = Math.random) {
  const livres = t.flatMap((x, i) => (x ? [] : [i]));
  for (const quem of ["O", "X"]) {
    const i = livres.find((c) => ganhou(t.map((x, j) => (j === c ? quem : x))));
    if (i !== undefined) return i;
  }
  return livres[Math.floor(sorte() * livres.length)];
}

function jogo(el, lista) {
  let t, perguntasDaVez, escolhida, acabou;
  const novo = () => { t = Array(9).fill(null); perguntasDaVez = embaralhar(lista, String(Date.now())); escolhida = null; acabou = false; desenhar("Você é X e começa. Escolha uma casa."); };
  const fim = () => {
    const g = ganhou(t);
    if (g) return t[g[0]] === "X" ? "Du hast gewonnen! Você ganhou." : "Kim hat gewonnen! Kim ganhou.";
    return t.every(Boolean) ? "Unentschieden! Empate." : null;
  };
  const desenhar = (msg) => {
    const p = escolhida === null ? null : perguntasDaVez[escolhida];
    el.innerHTML = `<div class="de-tabuleiro" role="group" aria-label="Tabuleiro">${t.map((x, i) => `<button type="button" data-casa="${i}" lang="de" aria-label="${CASAS[i]}${x ? ": " + x : ""}" class="${i === escolhida ? "ativa" : ""}" ${x || acabou ? "disabled" : ""}>${x || `<small>${CASAS[i]}</small>`}</button>`).join("")}</div>
      <div class="de-jogada"><p role="status">${esc(msg)}</p>${p ? `<p class="de-frase" lang="de">${esc(p.de)}</p><p class="muted">${esc(p.pt)}</p><div class="de-linha">${botaoVoz(p.de)}<button type="button" class="btn prim" data-respondi>Respondi em voz alta</button></div>` : ""}${acabou ? '<button type="button" class="btn" data-novo>Noch eine Runde</button>' : ""}</div>`;
  };
  el.onclick = (e) => {
    const casa = e.target.closest("[data-casa]");
    if (casa) { escolhida = Number(casa.dataset.casa); desenhar(`Ich nehme ${escolhida === 4 ? "die Mitte" : CASAS[escolhida]}. Kim pergunta:`); $("[data-respondi]", el).focus({ preventScroll: true }); return; }
    if (e.target.closest("[data-novo]")) { novo(); return; }
    if (!e.target.closest("[data-respondi]")) return;
    t[escolhida] = "X";
    escolhida = null;
    let msg = fim();
    if (!msg) { const k = jogadaKim(t); t[k] = "O"; msg = fim() || `Kim: „${k === 4 ? "Ich nehme die Mitte" : CASAS[k][0].toUpperCase() + CASAS[k].slice(1)}. Du bist dran!“`; }
    acabou = !!fim();
    desenhar(msg);
  };
  novo();
}

// ---------- textos trazidos por Calú ----------
// Uma frase por linha: "alemão | português". "Nome: " no começo vira quem fala.
export function lerLinhas(texto) {
  const linhas = texto.normalize("NFC").split("\n").map((l) => l.trim().replace(/^[-*•]\s+|^\d+[.)]\s+/, "")).filter((l) => l && !/^[|\s:-]+$|^```/.test(l)).map((l) => {
    const [de, ...pt] = l.replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
    const m = de.match(/^(\p{Lu}[\p{L}*.-]*(?: \p{Lu}[\p{L}.-]*)?): (.+)$/u);
    return { de, pt: pt.join(" ").trim(), nome: m?.[1], fala: m?.[2] };
  }).filter((l) => l.de);
  // "Also: los!" também tem dois-pontos. É conversa quando pelo menos metade das linhas começa com um nome.
  const conversa = linhas.length > 1 && linhas.filter((l) => l.nome).length * 2 >= linhas.length;
  return linhas.map((l) => (conversa && l.nome ? { quem: l.nome, de: l.fala, pt: l.pt } : { de: l.de, pt: l.pt }));
}
export const pedidoTraducao = (texto) => `Prepare este texto para eu fazer shadowing em alemão.

- Se estiver em outra língua, traduza para um alemão natural e falado, sem traduzir palavra por palavra.
- Se já estiver em alemão, não mude o texto. Só divida em frases curtas.
- Responda apenas com uma frase por linha, neste formato: alemão | tradução em português
- Se for conversa, comece a linha com o nome de quem fala e dois-pontos.
- Não use lista, tabela nem comentário. Se um trecho estiver ilegível ou ambíguo, escreva [não sei] no lugar da tradução.

Texto:
${texto}`;
