// Junta as respostas erradas em tipos de erro, a partir da dica que o exercício mostrou.
// A ordem importa: primeiro o erro específico, depois o tempo verbal que a frase pedia.
// Mudar um tipo aqui vale também para as respostas antigas: o banco guarda a dica, não o tipo.
const TIPOS = [
  ["Achar o erro na frase", /está certa( aqui)?\. O (erro|problema) está/],
  ["Ordem das palavras na frase", /^Até .+ está certo|^A pergunta começa pela|^Sem palavra de pergunta|^A frase começa com|^Na posição \d|^Na pergunta.*(vem antes|vai para o começo)/],
  ["Condicionais (if)", /Condicional|If \+ had|lado do if|começa com If/],
  ["Wish e arrependimento", /\bWish\b/i],
  ["Should have, must have, might have", /(should|must|might|can't|could)( \/ [\w' /]+)? have|Depois de must/i],
  ["Inversão e ênfase", /inver[st]|clivada|no começo|No sooner|Hardly/i],
  ["Did + verbo no passado (didn't went)", /Depois de did|Depois de didn't|Did só acompanha|did, o verbo fica/],
  ["Particípio depois de have e had", /vem o particípio|vem a 3ª forma|é o passado \(2ª coluna\)\. Aqui é o particípio|sempre o particípio/],
  ["Have ou has", /has é só para|Com (he|she|it) é has|nunca must has/i],
  ["Was ou were", /(Was|Were|Wasn't|Weren't) é para/],
  ["Do, does e o -s de he, she, it", /verbo com -s|verbo sem -s|falta o -s|pôr o -s|entra -es|por -ies|: (do|does|don't|doesn't)\.|auxiliar é (do|does)|do com plural/],
  ["To be no lugar errado (I am work)", /não se usa am\/is\/are|não é o verbo to be|Aqui não entra outro verbo/],
  ["To be: am, is, are", /verbo é to be|com I é am|Falta o verbo to be|Mantenha o tempo da frase original/i],
  ["Will + verbo", /Depois de will|Will não muda|negativa de will/],
  ["Will ou going to", /going to|decisão (é )?na hora/],
  ["Passado contínuo (was/were + -ing)", /was\/were|em andamento|-ing/],
  ["Present perfect ou passado simples", /Você usou present perfect|isso vai até agora|have\/has \+ particípio/],
  ["Past perfect (had + particípio)", /had \+ particípio|não precisa do had|auxiliar também vai para o passado/],
  ["Passado e particípio dos verbos (go, went, gone)", /irregular|\(3ª coluna\)|repetiu a forma normal/],
  ["Escrita do verbo (-ed, -ing)", /dobra a última|troca o y|já termina em e|é regular/],
  ["Grafia", /confira a grafia/],
  ["Negativa e pergunta", /^Na (negativa|pergunta)|auxiliar é/],
  ["Passado simples", /passado simples/],
  ["Presente simples", /presente simples/],
  ["Vocabulário", /^Vocabulário/],
  ["Conectivos", /conectivo/],
];
// Nas trilhas extras (e quando a dica não diz o tipo), o nome do exercício explica melhor que uma categoria.
const PELO_EXERCICIO = new Set(["ls", "mes", "wr", "ts", "ap"]);

export function tipoDeErro(r) {
  if (r.dica === "Forma do verbo.") {
    if (/will ou going to|^(Already planned|Deciding now)/.test(r.pergunta)) return "Will ou going to";
    if (r.unidade === "u1") return "Do, does e o -s de he, she, it";
    if (r.unidade === "u4b") return "Escrita do verbo (-ed, -ing)";
    return "Passado e particípio dos verbos (go, went, gone)";
  }
  if (/· particípio\]/.test(r.pergunta)) return "Particípio depois de have e had";
  if (/· past perfect\]/.test(r.pergunta)) return "Past perfect (had + particípio)";
  const tipo = TIPOS.find(([, re]) => re.test(r.dica))?.[0];
  if (tipo && (!PELO_EXERCICIO.has(r.unidade) || ["Achar o erro na frase", "Vocabulário", "Conectivos"].includes(tipo))) return tipo;
  return r.exercicio || "Outros";
}
