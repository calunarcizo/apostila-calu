// Progresso pessoal da área de terceiro setor, salvo só neste navegador, em chave própria.
export const CHAVE = "calu-terceiro-progresso";
const vazio = () => ({ v: 1, estudos: {}, prazos: {} });

export function ler() {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE) || "null");
    return d && d.v === 1 ? { ...vazio(), ...d } : vazio();
  } catch {
    return vazio();
  }
}
const gravar = (d) => localStorage.setItem(CHAVE, JSON.stringify(d));

export const estudo = (id) => ({ lido: null, concluido: null, texto: "", notas: "", checagem: [], treinos: {}, ...ler().estudos[id] });

export function salvar(id, mudancas) {
  const d = ler();
  d.estudos[id] = { ...estudo(id), ...mudancas };
  gravar(d);
}

export function salvarTreino(id, n, estado) {
  salvar(id, { treinos: { ...estudo(id).treinos, [n]: estado } });
}

export function salvarPrazo(bloco, data) {
  const d = ler();
  if (data) d.prazos[bloco] = data; else delete d.prazos[bloco];
  gravar(d);
}

// Data de hoje no fuso de quem usa (toISOString viraria o dia às 21h no Brasil).
export function hoje() {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}
