// Supabase de mentira para testar o login localmente (sem internet): imita só as rotas de Auth que o site usa.
import { createServer } from "node:http";
import { webcrypto as crypto } from "node:crypto";

const PORT = Number(process.env.PORTA_SUPABASE || 54329);
const URL_BASE = `http://127.0.0.1:${PORT}`;
const SECRETA = "sb_secret_teste";
const par = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", par.publicKey)), kid: "k1", alg: "ES256", use: "sig" };
const b64 = (buf) => Buffer.from(buf).toString("base64url");
const VIDA = Number(process.env.VIDA_PASSE || 3600);

const usuarios = new Map(); // id -> {id,email,password,app_metadata,user_metadata,banned_until,...}
const renovacoes = new Map(); // refresh -> id
let n = 0;
function criar(u) {
  const id = `u${++n}`;
  const novo = { id, created_at: new Date().toISOString(), last_sign_in_at: null, banned_until: null, app_metadata: {}, user_metadata: {}, ...u };
  usuarios.set(id, novo);
  return novo;
}
criar({ email: "calu@teste.com", password: "senha-docente" });
criar({ email: "ana@estudantes.example.com", password: "senha-ana1", app_metadata: { papel: "estudante" }, user_metadata: { nome: "Ana" } });
criar({ email: "intrusa@teste.com", password: "senha-intrusa" }); // conta sem papel (como um cadastro aberto)

async function passe(u) {
  const agora = Math.floor(Date.now() / 1000);
  const cab = b64(JSON.stringify({ alg: "ES256", kid: "k1", typ: "JWT" }));
  const dados = b64(JSON.stringify({ iss: `${URL_BASE}/auth/v1`, sub: u.id, email: u.email, role: "authenticated", aud: "authenticated", exp: agora + VIDA, iat: agora, app_metadata: u.app_metadata, user_metadata: u.user_metadata }));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, par.privateKey, Buffer.from(`${cab}.${dados}`));
  const refresh = `r${Math.random().toString(36).slice(2)}`;
  renovacoes.set(refresh, u.id);
  return { access_token: `${cab}.${dados}.${b64(sig)}`, refresh_token: refresh, token_type: "bearer", expires_in: VIDA, user: publico(u) };
}
const publico = ({ password, ...u }) => u;
const banido = (u) => u.banned_until && new Date(u.banned_until) > new Date();
async function quem(req) {
  const t = (req.headers.authorization || "").replace("Bearer ", "");
  const [c, d, s] = t.split(".");
  if (!s) return null;
  const ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, par.publicKey, Buffer.from(s, "base64url"), Buffer.from(`${c}.${d}`));
  const dados = JSON.parse(Buffer.from(d, "base64url"));
  return ok && dados.exp * 1000 > Date.now() ? usuarios.get(dados.sub) : null;
}

createServer(async (req, res) => {
  let corpo = "";
  for await (const ch of req) corpo += ch;
  const b = corpo ? JSON.parse(corpo) : {};
  const u = new URL(req.url, URL_BASE);
  const responder = (status, dados) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(dados)); };
  const p = u.pathname.replace(/^\/auth\/v1/, "");
  const admin = req.headers.apikey === SECRETA;

  if (p === "/.well-known/jwks.json") return responder(200, { keys: [jwk] });
  if (p === "/token" && u.searchParams.get("grant_type") === "password") {
    const x = [...usuarios.values()].find((z) => z.email === b.email && z.password === b.password);
    if (!x) return responder(400, { error: "invalid_grant", error_description: "Invalid login credentials" });
    if (banido(x)) return responder(400, { msg: "User is banned" });
    x.last_sign_in_at = new Date().toISOString();
    return responder(200, await passe(x));
  }
  if (p === "/token" && u.searchParams.get("grant_type") === "refresh_token") {
    const id = renovacoes.get(b.refresh_token);
    renovacoes.delete(b.refresh_token);
    const x = usuarios.get(id);
    if (!x || banido(x)) return responder(400, { error: "invalid_grant" });
    return responder(200, await passe(x));
  }
  if (p === "/user" && req.method === "GET") { const x = await quem(req); return x ? responder(200, publico(x)) : responder(401, {}); }
  if (p === "/user" && req.method === "PUT") { const x = await quem(req); if (!x) return responder(401, {}); x.password = b.password; return responder(200, publico(x)); }
  if (p === "/logout") return responder(204, {});
  if (p.startsWith("/admin/users")) {
    if (!admin) return responder(401, { msg: "Unauthorized" });
    const id = p.split("/")[3];
    if (!id && req.method === "GET") return responder(200, { users: [...usuarios.values()].map(publico) });
    if (!id && req.method === "POST") {
      if ([...usuarios.values()].some((z) => z.email === b.email)) return responder(422, { msg: "A user with this email address has already been registered" });
      return responder(200, publico(criar({ email: b.email, password: b.password, app_metadata: b.app_metadata, user_metadata: b.user_metadata })));
    }
    const x = usuarios.get(id);
    if (!x) return responder(404, { msg: "User not found" });
    if (req.method === "GET") return responder(200, publico(x));
    if (req.method === "DELETE") { usuarios.delete(id); return responder(200, {}); }
    if (req.method === "PUT") {
      if (b.password) x.password = b.password;
      if (b.user_metadata) x.user_metadata = { ...x.user_metadata, ...b.user_metadata };
      if (b.ban_duration) x.banned_until = b.ban_duration === "none" ? null : new Date(Date.now() + 1e12).toISOString();
      return responder(200, publico(x));
    }
  }
  responder(404, { msg: "rota falsa não existe: " + p });
}).listen(PORT, () => console.log("supabase falso em " + URL_BASE));
