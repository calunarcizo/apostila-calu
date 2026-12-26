// Voz do navegador, só em inglês americano (preferência de Calú). Sem voz en-US, a tela avisa e abre a transcrição.
import { ler } from "./estado.js";
const S = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
const nota = (v) => (/natural|neural|premium|enhanced|siri/i.test(v.name) ? 0 : /google/i.test(v.name) ? 1 : /samantha|aaron|ava|allison/i.test(v.name) ? 2 : 3);
const prontas = new Promise((ok) => {
  if (!S || S.getVoices().length) return ok();
  S.addEventListener("voiceschanged", () => ok(), { once: true });
  setTimeout(ok, 1500);
});
// "live with" é verbo (morar, conviver); algumas vozes leem como em "live music".
const pron = (t) => t.replace(/\blive with\b/gi, "liv with");
let vez = 0;
export const calar = () => { vez++; S?.cancel(); };

// Lê uma lista de frases em ordem. Devolve "fim", "parou" ou "sem-voz".
export async function falar(lista, fator = 1) {
  calar();
  const minha = vez;
  await prontas;
  const voz = S?.getVoices().filter((v) => /^en[-_]US/i.test(v.lang)).sort((a, b) => nota(a) - nota(b))[0];
  if (!voz) return "sem-voz";
  for (const t of [].concat(lista)) {
    if (minha !== vez) return "parou";
    await new Promise((ok) => {
      const u = new SpeechSynthesisUtterance(pron(t));
      u.voice = voz; u.lang = voz.lang; u.rate = Math.min(1.4, Math.max(0.5, ler().velocidade * fator));
      u.onend = u.onerror = ok;
      S.speak(u);
    });
  }
  return minha === vez ? "fim" : "parou";
}
