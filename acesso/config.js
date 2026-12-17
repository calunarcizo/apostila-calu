// Conexão com o Supabase (Auth com Google + lista de quem pode entrar).
// O endereço e a chave publicável são públicos por natureza: a proteção dos dados
// está nas regras (RLS) de supabase/acesso.sql.
import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = "https://svtustblqazammfpbgdw.supabase.co";
export const SUPABASE_KEY = "sb_publishable_VndBwKWZP0NS4SsP7qWNSw_Vas2Zdv9";

// false = o site abre para todo mundo, sem pedir login (útil enquanto o Google não estiver configurado).
export const LOGIN_OBRIGATORIO = false;

export const cliente = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
});

// Situação da pessoa logada: "docente" | "estudante" | "pausado" | "sem_acesso" | "sem_login".
export async function minhaSituacao() {
  const { data, error } = await cliente.rpc("minha_situacao");
  if (error) throw error;
  return data;
}

export const PODE_ENTRAR = new Set(["docente", "estudante"]);

// Lembra por 12 h que esta conta foi liberada, para a página abrir sem esperar a rede.
const CHAVE = "calu-acesso";
export function lembrar(email, situacao) {
  localStorage.setItem(CHAVE, JSON.stringify({ email, situacao, em: Date.now() }));
}
export function lembrado(email) {
  try {
    const c = JSON.parse(localStorage.getItem(CHAVE) || "null");
    return c && c.email === email ? c : null;
  } catch { return null; }
}
export function esquecer() { localStorage.removeItem(CHAVE); }
export const VALIDADE = 12 * 60 * 60 * 1000;
