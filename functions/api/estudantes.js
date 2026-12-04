// Painel docente: listar, criar, trocar senha, pausar e apagar contas de estudantes.
// O porteiro (_middleware.js) só deixa chegar aqui a conta docente.
import { admin, paraEmail, paraLogin, jsonResp } from "../../lib/sessao.js";

const PAUSA = "876000h"; // ~100 anos

function resumo(u) {
  return {
    id: u.id,
    login: paraLogin(u.email),
    nome: u.user_metadata?.nome || "",
    criado: u.created_at,
    ultimoAcesso: u.last_sign_in_at || null,
    pausado: !!(u.banned_until && new Date(u.banned_until) > new Date()),
  };
}

const erroDe = (r, padrao) => jsonResp({ erro: traduzir(r.dados?.msg || r.dados?.message || r.dados?.error_description || padrao) }, r.status >= 400 && r.status < 500 ? r.status : 500);

function traduzir(msg) {
  if (/already (been )?registered|already exists/i.test(msg)) return "Já existe uma conta com esse login.";
  if (/password/i.test(msg) && /(short|least|weak)/i.test(msg)) return "Senha fraca demais: use pelo menos 8 caracteres.";
  if (/invalid.*email|email.*invalid/i.test(msg)) return "Esse login não serve. Use só letras, números, ponto ou hífen, ou um e-mail.";
  return msg;
}

async function corpo(request) {
  if (!(request.headers.get("Content-Type") || "").includes("application/json")) return null;
  return request.json().catch(() => null);
}

export async function onRequestGet({ env }) {
  const todos = [];
  for (let pagina = 1; pagina <= 20; pagina++) {
    const r = await admin(env, `/users?page=${pagina}&per_page=200`);
    if (!r.ok) return erroDe(r, "Não deu para ler as contas.");
    const lote = r.dados?.users || [];
    todos.push(...lote);
    if (lote.length < 200) break;
  }
  const estudantes = todos.filter((u) => u.app_metadata?.papel === "estudante").map(resumo);
  estudantes.sort((a, b) => a.nome.localeCompare(b.nome, "pt") || a.login.localeCompare(b.login));
  return jsonResp({ estudantes });
}

export async function onRequestPost({ request, env }) {
  const b = await corpo(request);
  if (!b) return jsonResp({ erro: "Pedido inválido." }, 400);
  const login = String(b.login || "").trim().toLowerCase();
  const senha = String(b.senha || "");
  if (!/^[a-z0-9._@+-]{3,}$/.test(login)) return jsonResp({ erro: "Login precisa ter 3 caracteres ou mais: letras sem acento, números, ponto ou hífen (ou um e-mail)." }, 400);
  if (senha.length < 8) return jsonResp({ erro: "A senha precisa ter pelo menos 8 caracteres." }, 400);
  const r = await admin(env, "/users", {
    method: "POST",
    body: { email: paraEmail(login), password: senha, email_confirm: true, app_metadata: { papel: "estudante" }, user_metadata: { nome: String(b.nome || "").trim() } },
  });
  if (!r.ok) return erroDe(r, "Não deu para criar a conta.");
  return jsonResp({ estudante: resumo(r.dados) }, 201);
}

export async function onRequestPatch({ request, env }) {
  const b = await corpo(request);
  if (!b?.id) return jsonResp({ erro: "Pedido inválido." }, 400);
  const mudanca = {};
  if (b.senha !== undefined) {
    if (String(b.senha).length < 8) return jsonResp({ erro: "A senha precisa ter pelo menos 8 caracteres." }, 400);
    mudanca.password = String(b.senha);
  }
  if (b.pausar !== undefined) mudanca.ban_duration = b.pausar ? PAUSA : "none";
  if (b.nome !== undefined) mudanca.user_metadata = { nome: String(b.nome).trim() };
  const atual = await admin(env, `/users/${encodeURIComponent(b.id)}`);
  if (!atual.ok || atual.dados?.app_metadata?.papel !== "estudante") return jsonResp({ erro: "Conta não encontrada." }, 404);
  const r = await admin(env, `/users/${encodeURIComponent(b.id)}`, { method: "PUT", body: mudanca });
  if (!r.ok) return erroDe(r, "Não deu para salvar.");
  return jsonResp({ estudante: resumo(r.dados) });
}

export async function onRequestDelete({ request, env }) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id || request.headers.get("X-Confirmar") !== "apagar") return jsonResp({ erro: "Pedido inválido." }, 400);
  const atual = await admin(env, `/users/${encodeURIComponent(id)}`);
  if (!atual.ok || atual.dados?.app_metadata?.papel !== "estudante") return jsonResp({ erro: "Conta não encontrada." }, 404);
  const r = await admin(env, `/users/${encodeURIComponent(id)}`, { method: "DELETE" });
  if (!r.ok) return erroDe(r, "Não deu para apagar.");
  return jsonResp({ ok: true });
}
