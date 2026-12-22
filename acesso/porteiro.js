// Porteiro das páginas da apostila: sem login do Google liberado, manda para entrar.html.
// Cada página protegida carrega este módulo e, no <head>, esconde o conteúdo com a classe "trava".
import { cliente, LOGIN_OBRIGATORIO, minhaSituacao, PODE_ENTRAR, lembrar, lembrado, esquecer, VALIDADE } from "./config.js";

const raiz = document.documentElement;
const soDocente = raiz.dataset.acesso === "docente";
const abrir = () => raiz.classList.remove("trava");

function irParaEntrar(motivo) {
  const pagina = location.pathname.split("/").pop() || "index.html";
  sessionStorage.setItem("calu-volta", pagina + location.hash);
  location.replace("entrar.html" + (motivo ? "?motivo=" + motivo : ""));
}

function barraConta(user, situacao) {
  const nome = user.user_metadata?.full_name || user.user_metadata?.name || user.email;
  const barra = document.createElement("div");
  barra.className = "calu-conta";
  barra.innerHTML = `<span></span>${situacao === "docente" ? '<a href="docente.html">Painel</a>' : ""}<button type="button">Sair</button>`;
  barra.querySelector("span").textContent = nome;
  barra.querySelector("button").onclick = async () => { esquecer(); await cliente.auth.signOut(); location.replace("entrar.html?motivo=saiu"); };
  const css = document.createElement("style");
  css.textContent = `.calu-conta{display:flex;justify-content:flex-end;align-items:center;gap:12px;max-width:760px;margin:0 auto;padding:8px 16px 0;font:500 13px var(--body,system-ui,sans-serif);color:var(--muted,#586779)}
.calu-conta span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.calu-conta a,.calu-conta button{font:inherit;color:var(--accent,#1f5fa8);background:none;border:0;padding:4px 0;cursor:pointer;text-decoration:underline;flex:none}`;
  document.head.append(css);
  document.body.prepend(barra);
}

// Respostas e notas vão para o painel de Calú (acesso/registro.js). Se falhar, a apostila segue normal.
function registrar(user, situacao) {
  if (!soDocente) import("./registro.js").then((m) => m.iniciar(user.email, situacao)).catch(() => {});
}

async function conferir() {
  if (!LOGIN_OBRIGATORIO) return abrir();
  const { data: { session } } = await cliente.auth.getSession();
  if (!session) return irParaEntrar();
  const email = session.user.email;
  const ok = (s) => PODE_ENTRAR.has(s) && (!soDocente || s === "docente");

  // Abre na hora se esta conta já foi liberada há pouco; confere de novo em seguida.
  const cache = lembrado(email);
  const confiavel = cache && ok(cache.situacao) && Date.now() - cache.em < VALIDADE;
  if (confiavel) { abrir(); barraConta(session.user, cache.situacao); registrar(session.user, cache.situacao); }

  let situacao;
  try {
    situacao = await minhaSituacao();
  } catch {
    // Sem rede ou Supabase fora do ar: quem já foi liberado antes continua estudando.
    if (cache && ok(cache.situacao)) { if (!confiavel) { abrir(); barraConta(session.user, cache.situacao); registrar(session.user, cache.situacao); } return; }
    return irParaEntrar("erro");
  }
  lembrar(email, situacao);
  if (!ok(situacao)) return irParaEntrar(soDocente && PODE_ENTRAR.has(situacao) ? "so-docente" : situacao);
  if (!confiavel) { abrir(); barraConta(session.user, situacao); registrar(session.user, situacao); }
}

conferir();
