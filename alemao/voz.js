// Voz alemã do navegador (speechSynthesis). Sem voz alemã instalada, devolve false e a tela avisa.
import { ler } from "./estado.js";

const S = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
const alemas = () => (S ? S.getVoices().filter((v) => /^de([-_]|$)/i.test(v.lang)) : []);
const nota = (v) => (/^de[-_]DE/i.test(v.lang) ? 0 : 2) + (/natural|neural|premium|enhanced|google/i.test(v.name) ? 0 : 1);

// As vozes podem demorar a carregar.
const prontas = new Promise((ok) => {
  if (!S || S.getVoices().length) return ok();
  S.addEventListener("voiceschanged", () => ok(), { once: true });
  setTimeout(ok, 1500);
});

export async function falar(texto, fator = 1) {
  await prontas;
  const v = alemas().sort((a, b) => nota(a) - nota(b))[0];
  if (!v) return false;
  S.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  u.voice = v;
  u.lang = v.lang;
  u.rate = Math.min(1.2, Math.max(0.5, (Number(ler().preferencias.velocidade) || 0.85) * fator));
  S.speak(u);
  return true;
}
export const calar = () => S?.cancel();
