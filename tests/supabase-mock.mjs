// Supabase de mentira para os testes: sessão no localStorage e respostas da API interceptadas.
export const REF = "svtustblqazammfpbgdw";
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");

export function sessaoFalsa(email, nome = "Pessoa Teste") {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const user = { id: "00000000-0000-0000-0000-000000000001", aud: "authenticated", role: "authenticated", email,
    app_metadata: { provider: "google" }, user_metadata: { full_name: nome } };
  const access_token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, email, exp, role: "authenticated" })}.assinatura`;
  return { access_token, refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: exp, user };
}

// situacao: o que minha_situacao() devolve; lista: linhas da tabela acessos.
export async function prepararSupabase(context, { email, situacao = "estudante", lista = [] } = {}) {
  if (email) {
    const s = sessaoFalsa(email);
    await context.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); },
      [`sb-${REF}-auth-token`, JSON.stringify(s)]);
  }
  await context.route(`https://${REF}.supabase.co/**`, (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/rest/v1/rpc/minha_situacao") return route.fulfill({ json: situacao });
    if (url.pathname === "/rest/v1/acessos") return route.fulfill({ json: route.request().method() === "GET" ? lista : [] });
    if (url.pathname === "/auth/v1/logout") return route.fulfill({ status: 204, body: "" });
    if (url.pathname === "/auth/v1/authorize") return route.fulfill({ contentType: "text/html", body: "<h1>google</h1>" });
    return route.fulfill({ status: 404, json: {} });
  });
}
