// Funções compartilhadas pelo login (Cloudflare Pages Functions + Supabase Auth).
// Nada aqui guarda senha: o Supabase confere a senha e devolve um "passe" (token) que vai num cookie protegido.

export const COOKIE_ACESSO = "ap_at";
export const COOKIE_RENOVA = "ap_rt";
const TRINTA_DIAS = 60 * 60 * 24 * 30;

// Quem entra com um nome de usuário (sem @) vira um e-mail interno: o Supabase exige e-mail,
// mas nenhum e-mail é enviado para esse endereço.
export const DOMINIO_INTERNO = "estudantes.example.com";

export function paraEmail(login) {
  const l = String(login || "").trim().toLowerCase();
  return l.includes("@") ? l : `${l}@${DOMINIO_INTERNO}`;
}

export function paraLogin(email) {
  const e = String(email || "");
  return e.endsWith("@" + DOMINIO_INTERNO) ? e.slice(0, -DOMINIO_INTERNO.length - 1) : e;
}

export function config(env) {
  const url = String(env.SUPABASE_URL || "").replace(/\/$/, "");
  const chave = env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !chave) throw new Error("Faltam SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY nas variáveis do site.");
  return { url, chave };
}

export function lerCookies(request) {
  const out = {};
  for (const par of (request.headers.get("Cookie") || "").split(";")) {
    const i = par.indexOf("=");
    if (i > 0) out[par.slice(0, i).trim()] = decodeURIComponent(par.slice(i + 1).trim());
  }
  return out;
}

function cookie(nome, valor, maxAge) {
  return `${nome}=${encodeURIComponent(valor)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function cookiesDaSessao(sessao) {
  return [cookie(COOKIE_ACESSO, sessao.access_token, TRINTA_DIAS), cookie(COOKIE_RENOVA, sessao.refresh_token, TRINTA_DIAS)];
}

export function cookiesApagados() {
  return [cookie(COOKIE_ACESSO, "", 0), cookie(COOKIE_RENOVA, "", 0)];
}

// ---------- Supabase Auth (chamadas REST, sem biblioteca) ----------

async function auth(env, caminho, { method = "GET", body, token, chave } = {}) {
  const { url, chave: publica } = config(env);
  const k = chave || publica;
  const headers = { apikey: k, Authorization: `Bearer ${token || k}` };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const r = await fetch(`${url}/auth/v1${caminho}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  let dados = null;
  try { dados = await r.json(); } catch { /* resposta vazia */ }
  return { ok: r.ok, status: r.status, dados };
}

export const entrarComSenha = (env, email, password) =>
  auth(env, "/token?grant_type=password", { method: "POST", body: { email, password } });

export const renovar = (env, refresh_token) =>
  auth(env, "/token?grant_type=refresh_token", { method: "POST", body: { refresh_token } });

export const sairNoSupabase = (env, token) => auth(env, "/logout", { method: "POST", token });

export const trocarSenha = (env, token, password) => auth(env, "/user", { method: "PUT", token, body: { password } });

// Chamadas de administração: usam a chave secreta, que só existe nas variáveis do site (nunca no navegador).
export function admin(env, caminho, opcoes = {}) {
  if (!env.SUPABASE_SECRET_KEY) throw new Error("Falta SUPABASE_SECRET_KEY nas variáveis do site.");
  return auth(env, `/admin${caminho}`, { ...opcoes, chave: env.SUPABASE_SECRET_KEY });
}

// ---------- Conferir o passe (JWT) ----------

const b64url = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=")), (c) => c.charCodeAt(0));
const json64 = (s) => JSON.parse(new TextDecoder().decode(b64url(s)));

let chavesCache = { em: 0, chaves: [] };
const confirmados = new Map(); // passes HS256 já conferidos pelo Supabase

async function chavesPublicas(env, forcar) {
  if (!forcar && Date.now() - chavesCache.em < 10 * 60 * 1000) return chavesCache.chaves;
  const { url } = config(env);
  const r = await fetch(`${url}/auth/v1/.well-known/jwks.json`);
  const chaves = r.ok ? (await r.json()).keys || [] : [];
  chavesCache = { em: Date.now(), chaves };
  return chaves;
}

const ALGS = {
  ES256: { importar: { name: "ECDSA", namedCurve: "P-256" }, verificar: { name: "ECDSA", hash: "SHA-256" } },
  RS256: { importar: { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, verificar: { name: "RSASSA-PKCS1-v1_5" } },
};

// Devolve os dados do passe se ele for válido e não tiver vencido; senão, null.
export async function conferirPasse(env, token) {
  try {
    const partes = String(token || "").split(".");
    if (partes.length !== 3) return null;
    const cab = json64(partes[0]);
    const dados = json64(partes[1]);
    if (!dados.exp || dados.exp * 1000 <= Date.now()) return null;
    const { url } = config(env);
    if (dados.iss && dados.iss !== `${url}/auth/v1`) return null;
    if (dados.role !== "authenticated") return null;

    const alg = ALGS[cab.alg];
    if (alg) {
      let jwk = (await chavesPublicas(env)).find((k) => k.kid === cab.kid);
      if (!jwk) jwk = (await chavesPublicas(env, true)).find((k) => k.kid === cab.kid);
      if (!jwk) return null;
      const chave = await crypto.subtle.importKey("jwk", jwk, alg.importar, false, ["verify"]);
      const ok = await crypto.subtle.verify(alg.verificar, chave, b64url(partes[2]), new TextEncoder().encode(`${partes[0]}.${partes[1]}`));
      return ok ? dados : null;
    }

    // Projetos com a chave antiga (HS256): o próprio Supabase confere o passe.
    if (confirmados.get(token) > Date.now()) return dados;
    const r = await auth(env, "/user", { token });
    if (!r.ok) return null;
    if (confirmados.size > 500) confirmados.clear();
    confirmados.set(token, dados.exp * 1000);
    return dados;
  } catch {
    return null;
  }
}

export function ehDocente(env, dados) {
  const docente = String(env.DOCENTE_EMAIL || "").trim().toLowerCase();
  return !!docente && String(dados?.email || "").toLowerCase() === docente;
}

// Só entra quem Calú cadastrou (papel "estudante", gravado pela chave secreta) ou a conta docente.
export function podeEntrar(env, dados) {
  return dados?.app_metadata?.papel === "estudante" || ehDocente(env, dados);
}

export function destinoSeguro(volta) {
  const v = String(volta || "");
  return v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : "/";
}

export function redirecionar(para, cookies = []) {
  const h = new Headers({ Location: para, "Cache-Control": "no-store" });
  for (const c of cookies) h.append("Set-Cookie", c);
  return new Response(null, { status: 303, headers: h });
}

export function jsonResp(dados, status = 200) {
  return new Response(JSON.stringify(dados), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
