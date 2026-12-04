// Estudante troca a própria senha (página /conta).
import { trocarSenha, jsonResp } from "../../lib/sessao.js";

export async function onRequestPost({ request, env, data }) {
  if (!(request.headers.get("Content-Type") || "").includes("application/json")) return jsonResp({ erro: "Pedido inválido." }, 400);
  const { senha } = await request.json().catch(() => ({}));
  if (!senha || String(senha).length < 8) return jsonResp({ erro: "A senha precisa ter pelo menos 8 caracteres." }, 400);
  const r = await trocarSenha(env, data.usuario.passe, String(senha));
  if (!r.ok) return jsonResp({ erro: r.dados?.msg || r.dados?.message || "Não deu para trocar a senha agora." }, 400);
  return jsonResp({ ok: true });
}

export async function onRequestGet({ data }) {
  return jsonResp({ login: data.usuario.email, docente: data.usuario.docente });
}
