import { COOKIE_ACESSO, lerCookies, sairNoSupabase, cookiesApagados, redirecionar } from "../../lib/sessao.js";

export async function onRequest({ request, env }) {
  const passe = lerCookies(request)[COOKIE_ACESSO];
  if (passe) { try { await sairNoSupabase(env, passe); } catch { /* sai mesmo assim */ } }
  return redirecionar("/login?saiu=1", cookiesApagados());
}
