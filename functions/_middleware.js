// Porteiro do site: roda antes de qualquer página. Sem login válido, ninguém vê a apostila.
import {
  COOKIE_ACESSO, COOKIE_RENOVA, lerCookies, conferirPasse, renovar, cookiesDaSessao, cookiesApagados,
  podeEntrar, ehDocente, jsonResp,
} from "../lib/sessao.js";

// Páginas abertas: a tela de login e o teste de nivelamento (para quem ainda vai começar).
const ABERTAS = new Set(["/login", "/login.html", "/api/entrar", "/nivelamento", "/nivelamento.html", "/estilo-acesso.css", "/favicon.ico", "/robots.txt"]);
const SO_DOCENTE = ["/docente", "/api/estudantes"];

const BARRA = `<div id="ap-conta" style="position:fixed;right:10px;bottom:10px;z-index:99999;font:13px system-ui,sans-serif;background:#fff;border:1px solid #ddd;border-radius:999px;padding:6px 12px;box-shadow:0 2px 8px rgba(0,0,0,.12)">
<a href="/conta" style="color:#333;text-decoration:none">Minha conta</a> · <a href="/api/sair" style="color:#333;text-decoration:none">Sair</a></div>`;

function negar(request, url) {
  const pedePagina = request.method === "GET" && (request.headers.get("Accept") || "").includes("text/html");
  if (!pedePagina) return jsonResp({ erro: "É preciso entrar com login e senha." }, 401);
  const volta = encodeURIComponent(url.pathname + url.search + url.hash);
  return new Response(null, { status: 303, headers: { Location: `/login?volta=${volta}`, "Cache-Control": "no-store" } });
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const caminho = url.pathname.replace(/\/+$/, "") || "/";

  if (ABERTAS.has(caminho)) return next();

  const cookies = lerCookies(request);
  let dados = await conferirPasse(env, cookies[COOKIE_ACESSO]);
  let novosCookies = [];
  let passe = cookies[COOKIE_ACESSO];

  // Passe vencido: tenta renovar em silêncio com o cookie de renovação.
  if (!dados && cookies[COOKIE_RENOVA]) {
    const r = await renovar(env, cookies[COOKIE_RENOVA]);
    if (r.ok && r.dados?.access_token) {
      dados = await conferirPasse(env, r.dados.access_token);
      if (dados) { novosCookies = cookiesDaSessao(r.dados); passe = r.dados.access_token; }
    }
  }

  if (!dados || !podeEntrar(env, dados)) {
    const resp = negar(request, url);
    for (const c of cookiesApagados()) resp.headers.append("Set-Cookie", c);
    return resp;
  }
  if (SO_DOCENTE.some((p) => caminho === p || caminho === p + ".html") && !ehDocente(env, dados)) {
    return jsonResp({ erro: "Só Calú pode abrir esta área." }, 403);
  }

  context.data.usuario = { id: dados.sub, email: dados.email, docente: ehDocente(env, dados), passe };

  let resp = await next();
  resp = new Response(resp.body, resp);
  resp.headers.set("Cache-Control", "private, no-cache");
  for (const c of novosCookies) resp.headers.append("Set-Cookie", c);

  const ehHtml = (resp.headers.get("Content-Type") || "").includes("text/html");
  if (ehHtml && typeof HTMLRewriter !== "undefined" && !["/conta", "/docente"].some((p) => caminho.startsWith(p))) {
    resp = new HTMLRewriter().on("body", { element: (el) => el.append(BARRA, { html: true }) }).transform(resp);
  }
  return resp;
}
