import { paraEmail, entrarComSenha, conferirPasse, podeEntrar, cookiesDaSessao, destinoSeguro, redirecionar } from "../../lib/sessao.js";

export async function onRequestPost({ request, env }) {
  const form = await request.formData();
  const volta = destinoSeguro(form.get("volta"));
  const erro = (cod) => redirecionar(`/login?erro=${cod}&volta=${encodeURIComponent(volta)}`);

  const login = String(form.get("login") || "").trim();
  const senha = String(form.get("senha") || "");
  if (!login || !senha) return erro("vazio");

  const r = await entrarComSenha(env, paraEmail(login), senha);
  if (!r.ok || !r.dados?.access_token) return erro(r.status === 429 ? "muitas" : "senha");

  const dados = await conferirPasse(env, r.dados.access_token);
  if (!dados || !podeEntrar(env, dados)) return erro("sem-acesso");

  return redirecionar(volta, cookiesDaSessao(r.dados));
}
