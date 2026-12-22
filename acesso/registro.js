// Registro do que cada estudante treina: manda respostas e notas ao Supabase para o painel de Calú.
// As páginas de exercício não precisam mudar: este módulo observa o "Conferir" e as opções tocadas e lê
// o que a página já mostra (.fb.ok / .fb.no). Página nova só precisa seguir as mesmas classes.
// Sem rede (ou sem as tabelas de supabase/progresso.sql), tudo fica na fila deste navegador e vai depois.
import { cliente } from "./config.js";
import { UNITS } from "../layout/trilha.js";

const FILA = "calu-fila", ENVIADO = "calu-enviado", DONO = "calu-dono", APARELHO = "calu-aparelho";
const MAX_FILA = 800;
const ler = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const corta = (s, n) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);
// crypto.randomUUID só existe em https; o site é https, mas em teste local por IP não.
const novoId = () => crypto.randomUUID?.() || "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));

const arquivo = location.pathname.split("/").pop() || "index.html";
const unidade = UNITS.find((u) => u.file === arquivo || u.file === arquivo + ".html");
let email = null, espera = null, enviando = false;

// ---------- o que a página mostra
function temaAtual() {
  const ficha = document.querySelector("#themes [aria-pressed=true], #areas [aria-pressed=true]");
  if (ficha) return ficha.dataset.theme || ficha.dataset.k || "";
  if (unidade.id === "ts") return ler("calu-3s-last", "");
  return Object.keys(unidade.themes)[0];
}
const tituloDe = (sec) => corta(sec?.querySelector("h2")?.textContent, 160);
function textoDaPergunta(no) {
  if (!no) return "";
  const c = no.cloneNode(true);
  c.querySelectorAll("button, .pt, .rp-who").forEach((x) => x.remove());
  c.querySelectorAll("input").forEach((x) => x.replaceWith(" ___ "));
  c.querySelectorAll(".ctx").forEach((x) => x.replaceWith(`[${x.textContent}] `));
  return corta(c.textContent, 500);
}
const LIMPA = [/^(Ainda não|Essa não serve|Essa não é a melhor|Essa não|Não é essa|Quase)\.\s*/, /^Resposta: .*?[.?!]\s+(?=\S)/, /\s*(Tente de novo|Tente mais uma vez|Ouça de novo, devagar)\.$/, /\s*Pode tocar nas outras opções para comparar\.$/];
const limparDica = (s) => corta(LIMPA.reduce((t, re) => t.replace(re, ""), corta(s, 900)), 600);

const vistos = new Map();     // item → última resposta registrada (tocar duas vezes não conta em dobro)
const resolvidos = new Set(); // depois do acerto, tocar nas outras opções é curiosidade, não erro
function anotar(sec, n, { pergunta, resposta, certo, dica }) {
  const secoes = [...document.querySelectorAll("section")];
  const tema = temaAtual(), item = `${secoes.indexOf(sec)}.${n}`, chave = tema + "|" + item, valor = resposta + "|" + certo;
  if (resolvidos.has(chave) || vistos.get(chave) === valor) return;
  vistos.set(chave, valor);
  if (certo) resolvidos.add(chave);
  const fila = ler(FILA, []);
  fila.push({ dono: email, id: novoId(), unidade: unidade.id, tema: corta(tema, 40), exercicio: tituloDe(sec), item,
    pergunta: corta(pergunta, 500), resposta: corta(resposta, 500), certo, dica: certo ? "" : limparDica(dica), feito_em: new Date().toISOString() });
  gravar(FILA, fila.slice(-MAX_FILA));
  agendar();
}

let ligar = null; // jogo de ligar: último item tocado na coluna da esquerda
function conferir(alvo) {
  const sec = alvo.closest("section");
  if (!sec) return;
  if (alvo.id === "resetAll") { vistos.clear(); resolvidos.clear(); return; }

  // Listas conferidas de uma vez: verbos irregulares, verbos do setor e conectivos do mestrado.
  const lista = alvo.id === "exFcheck" ? [".verb", 0] : alvo.closest(".vsetor") && alvo.matches(".btn") ? [".vs-item", 100] : null;
  if (lista) {
    const dicas = alvo.closest(".row")?.querySelector(".fb")?.textContent || document.getElementById("exFfb")?.textContent || "";
    sec.querySelectorAll(lista[0]).forEach((d, i) => {
      const inp = d.querySelector("input"), certo = inp.classList.contains("right");
      if (!certo && !inp.classList.contains("wrong")) return;
      const rotulo = textoDaPergunta(d.querySelector("label")), base = lista[1] ? textoDaPergunta(d.querySelector("small")) : rotulo.split(" ")[0];
      const verbo = base.split(" ")[0];
      // A dica do verbo vem no texto geral ("go é irregular: …"); sem ela, vale a forma do verbo.
      const dica = dicas.split(/(?<=\.)\s+/).find((f) => f.startsWith(verbo + " ") || f.startsWith(verbo + ":")) || "Forma do verbo.";
      anotar(sec, lista[1] + i, { pergunta: lista[1] && !rotulo.includes(`(${verbo})`) ? `${rotulo} (${verbo})` : rotulo, resposta: inp.value, certo, dica });
    });
    return;
  }
  if (alvo.id === "linksBtn") {
    sec.querySelectorAll(".linkrow").forEach((r, i) => {
      const s = r.querySelector("select");
      if (s.value) anotar(sec, i, { pergunta: `${s.options[0].text} ${r.querySelector("p").textContent}`, resposta: s.selectedOptions[0].text, certo: r.classList.contains("ok"), dica: "O que o conectivo indica." });
    });
    return;
  }
  if (alvo.matches(".mt")) {
    if (alvo.dataset.i !== undefined) { if (!alvo.classList.contains("done")) ligar = alvo; return; }
    const fb = alvo.closest(".match")?.parentElement.querySelector(":scope > .fb") || sec.querySelector(".fb.ok, .fb.no");
    if (!ligar || !fb?.matches(".ok, .no")) return;
    const certo = fb.matches(".ok");
    anotar(sec, +ligar.dataset.i, { pergunta: ligar.textContent, resposta: alvo.textContent, certo, dica: "Vocabulário: ligar com o significado." });
    if (certo) ligar = null;
    return;
  }

  const frase = alvo.closest("#scan .sent");
  if (frase) {
    const atual = sec.querySelector(".scanq .cur"), fb = sec.querySelector(".fb.ok, .fb.no");
    if (atual && fb) anotar(sec, +atual.dataset.q, { pergunta: atual.textContent, resposta: frase.textContent, certo: fb.matches(".ok"), dica: "Achar no texto a frase que responde." });
    return;
  }

  const opcao = alvo.matches(".opt"), botao = alvo.matches(".btn") && /^Conferir/.test(alvo.textContent.trim());
  if (!opcao && !botao) return;
  const caixa = alvo.closest(".item, .qblock") || sec;
  const fb = alvo.closest(".row")?.querySelector(".fb.ok, .fb.no") || caixa.querySelector(".fb.ok, .fb.no");
  if (!fb) return;
  const caixas = [...sec.querySelectorAll(".item, .qblock")], n = Math.max(0, caixas.indexOf(caixa));
  let pergunta = textoDaPergunta(caixa.querySelector(".prompt, .q, .rw-from")), resposta;
  const pecas = caixa.querySelector(".built:not([hidden])");
  if (opcao) {
    resposta = alvo.textContent;
    if (!pergunta) {
      const irmas = [...alvo.parentElement.querySelectorAll(".opt")].map((b) => b.textContent);
      const caca = alvo.parentElement.matches(".words") || sec.dataset.ex === "D";
      pergunta = caca ? irmas.join(" ") : "Opções: " + irmas.join(" / ");
    }
  } else if (caixa.querySelector(".toks")) {
    pergunta = [...caixa.querySelectorAll(".tok")].map((t) => t.textContent).join(" ");
    resposta = [...caixa.querySelectorAll(".tok[aria-pressed=true]")].map((t) => t.textContent).join(", ");
  } else if (caixa.querySelector(".chunk")) {
    pergunta = [...caixa.querySelectorAll(".chunk q")].map((t) => t.textContent).join(" ");
    resposta = [...caixa.querySelectorAll(".chunk select")].map((s) => s.selectedOptions[0].text).join(" + ");
  } else if (pecas) {
    resposta = [...pecas.children].map((t) => { const c = t.cloneNode(true); c.querySelectorAll("b, .tr-line").forEach((x) => x.remove()); return c.textContent; }).join(" ");
    pergunta ||= "Montar na ordem certa";
  } else {
    resposta = [...caixa.querySelectorAll("input:not([type=checkbox]), textarea")].map((x) => x.value.trim()).filter(Boolean).join(" ");
    pergunta ||= "Ditado, frase " + (n + 1);
  }
  if (resposta) anotar(sec, n, { pergunta, resposta, certo: fb.matches(".ok"), dica: fb.textContent });
}
// No documento, o evento chega depois que a página já corrigiu a resposta.
function ouvir() {
  document.addEventListener("click", (e) => { const b = e.target.closest?.("button, .sent"); if (b) conferir(b); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    if (e.target.matches?.(".sent")) return conferir(e.target);
    if (!e.target.matches?.(".item input, .qblock input")) return;
    const b = [...e.target.closest(".item, .qblock").querySelectorAll(".btn")].find((x) => /^Conferir/.test(x.textContent.trim()));
    if (b) conferir(b);
  });
}

// ---------- notas por tema (inclui o que já estava salvo neste navegador antes do painel existir)
// Textos livres (história, e-mail, apresentação, anotações) não saem do navegador.
function notas() {
  const saida = {};
  for (const u of UNITS) for (const t of Object.keys(u.themes)) {
    const d = ler(u.key + t, null);
    if (!d || !d.total) continue;
    const r = Object.values(d.results || {});
    saida[u.key + t] = u.extra ? { right: d.right || 0, answered: d.answered || 0, total: d.total, t: d.t || 0 }
      : { right: r.filter(Boolean).length, answered: r.length, total: d.total, t: d.t || 0 };
  }
  const nivel = ler("calu-nivel", null), niv = ler("calu-nivelamento", null), lei = ler("calu-leitura", null);
  if (nivel) saida["calu-nivel"] = { nivel };
  if (niv) saida["calu-nivelamento"] = { data: niv.data, nivel: niv.nivel, acertos: niv.acertos, total: niv.total, temasComErro: niv.temasComErro };
  if (lei) saida["calu-leitura"] = { data: lei.data, nivel: lei.nivel, mapa: lei.mapa };
  return saida;
}
async function mandarNotas() {
  // Navegador compartilhado: o progresso salvo é de quem entrou primeiro, e não vai para a conta de outra pessoa.
  const dono = ler(DONO, null);
  if (!dono) gravar(DONO, email); else if (dono !== email) return;
  let aparelho = ler(APARELHO, null);
  if (!aparelho) gravar(APARELHO, aparelho = novoId());
  const antes = ler(ENVIADO, {}), linhas = [], novo = { ...antes };
  for (const [chave, dados] of Object.entries(notas())) {
    const s = JSON.stringify(dados);
    if (antes[chave] === s) continue;
    novo[chave] = s;
    linhas.push({ aparelho, chave, dados, atualizado_em: new Date().toISOString() });
  }
  if (!linhas.length) return;
  const { error } = await cliente.from("progresso").upsert(linhas, { onConflict: "email,aparelho,chave" });
  if (!error) gravar(ENVIADO, novo);
}
async function mandarFila() {
  const lote = ler(FILA, []).filter((x) => x.dono === email).slice(0, 200);
  if (!lote.length) return;
  const { error } = await cliente.from("respostas").upsert(lote.map(({ dono, ...r }) => r), { onConflict: "id", ignoreDuplicates: true });
  // 22xxx e 23514: o banco nunca vai aceitar esse lote; guardar travaria a fila para sempre.
  if (error && !/^(22|23514)/.test(error.code || "")) return;
  const idos = new Set(lote.map((x) => x.id));
  gravar(FILA, ler(FILA, []).filter((x) => !idos.has(x.id)));
  if (lote.length === 200) agendar();
}
async function enviar() {
  clearTimeout(espera); espera = null;
  if (enviando) return agendar();
  enviando = true;
  try { await mandarFila(); await mandarNotas(); } catch {} finally { enviando = false; }
}
function agendar() { if (!espera) espera = setTimeout(enviar, 2500); }

export async function iniciar(conta, situacao) {
  if (email) return;
  // Conta docente só registra se também estiver na lista de estudantes (para Calú testar).
  if (situacao === "docente") {
    const { data } = await cliente.from("acessos").select("ativo").eq("email", conta.toLowerCase()).maybeSingle();
    if (!data?.ativo) { if (!ler(DONO, null)) gravar(DONO, conta.toLowerCase()); return; }
  }
  email = conta.toLowerCase();
  if (unidade) ouvir();
  document.addEventListener("visibilitychange", () => { if (document.hidden) enviar(); });
  window.addEventListener("online", enviar);
  enviar();
}
