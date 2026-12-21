// Conteúdo da área Yorùbá & Nigeria.
// Regras de curadoria (combinadas com Calú):
// - Nenhuma frase em yorùbá é criada aqui: o yorùbá entra só a partir de textos-fonte validados.
// - Diacríticos nunca são retirados; nomes ainda não conferidos aparecem na grafia comum, sem tons.
// - Cada afirmação diz o tipo: fato documentado, tradição oral, interpretação acadêmica ou opinião.

export const TIPOS = {
  fato: "Fato documentado",
  oral: "Tradição oral",
  academica: "Interpretação acadêmica",
  opiniao: "Opinião",
};

export const TRILHAS = [
  {
    id: "historia",
    num: 1,
    titulo: "História e antropologia",
    gancho: "De Ifẹ̀ à diáspora: como se organizaram, mudaram e circularam os povos iorubás.",
    conteudos: [
      "História dos povos iorubás",
      "Ifẹ̀ e outros centros históricos",
      "Organização social e política",
      "Parentesco e organização familiar",
      "Colonização e transformações culturais",
      "Diáspora africana",
      "Antropologia das religiões tradicionais",
    ],
  },
  {
    id: "literatura",
    num: 2,
    titulo: "Literatura e pensamento",
    gancho: "Soyinka, Achebe, Emecheta, Adichie, a literatura oral e a filosofia que pensa com provérbios.",
    conteudos: [
      "Wole Soyinka",
      "Chinua Achebe",
      "Buchi Emecheta",
      "Chimamanda Ngozi Adichie",
      "Literatura oral e escrita",
      "Filosofia africana",
      "Pensamento iorubá",
      "Identidade, tradição e modernidade",
    ],
  },
  {
    id: "contemporanea",
    num: 3,
    titulo: "Nigéria contemporânea",
    gancho: "Lagos, juventude, religião, política, desigualdade e quem sai e volta.",
    conteudos: [
      "Vida cotidiana",
      "Juventude e gerações",
      "Relações de gênero",
      "Sexualidade e diversidade",
      "Religião e sociedade",
      "Política e economia",
      "Trabalho e desigualdade",
      "Lagos e outras cidades",
      "Migração e diáspora",
    ],
  },
  {
    id: "cultura",
    num: 4,
    titulo: "Cultura e entretenimento",
    gancho: "Afrobeats, fuji, juju, Nollywood, humor de internet e moda.",
    conteudos: [
      "Música nigeriana",
      "Afrobeats, fuji, juju e outros gêneros",
      "Cinema e Nollywood",
      "Humor e internet",
      "Moda e estética",
      "Artistas e personalidades",
      "Cultura digital",
    ],
  },
  {
    id: "lingua",
    num: 5,
    titulo: "Língua yorùbá",
    gancho: "Sons, tons, saudações e provérbios, sempre com fonte, áudio real e contexto.",
    aviso: "Yorùbá é uma das centenas de línguas da Nigéria, não a língua do país inteiro.",
    conteudos: [
      "Alfabeto e sons",
      "Tons e pronúncia",
      "Saudações",
      "Apresentações pessoais",
      "Vocabulário cotidiano",
      "Verbos e estruturas gramaticais",
      "Compreensão auditiva",
      "Leitura",
      "Escrita",
      "Conversação",
      "Provérbios e expressões idiomáticas",
    ],
  },
];

// Atividades. "trilha" liga a atividade a uma trilha; "inicio" = comece por aqui.
export const ATIVIDADES = [
  {
    id: "boas-vindas",
    trilha: "inicio",
    titulo: "Antes de aprender a língua, vamos conhecer o mundo.",
    resumo: "A diversidade da Nigéria e a relação entre a língua yorùbá e os povos iorubás.",
    minutos: "8 a 10 min",
    conquista: "Primeira exploração",
    seguinte: ["historia", "lingua"],
  },
];

export const REFERENCIAS = {
  ethnologue: {
    texto: "Ethnologue: Languages of the World, verbete “Nigeria”. SIL International (edição anual).",
    url: "https://www.ethnologue.com/country/NG/",
  },
  constituicao: {
    texto: "Constitution of the Federal Republic of Nigeria, 1999, seção 3 e Primeiro Anexo (estados e Território da Capital Federal).",
  },
  britannicaNg: {
    texto: "Encyclopaedia Britannica, verbete “Nigeria”.",
    url: "https://www.britannica.com/place/Nigeria",
  },
  britannicaYo: {
    texto: "Encyclopaedia Britannica, verbete “Yoruba”.",
    url: "https://www.britannica.com/topic/Yoruba",
  },
  peel: {
    texto: "J. D. Y. Peel, Religious Encounter and the Making of the Yoruba. Bloomington: Indiana University Press, 2000.",
  },
  reis: {
    texto: "João José Reis, Rebelião escrava no Brasil: a história do levante dos malês em 1835. São Paulo: Companhia das Letras, 2003.",
  },
  falola: {
    texto: "Toyin Falola e Akintunde Akinyemi (orgs.), Encyclopedia of the Yoruba. Bloomington: Indiana University Press, 2016.",
  },
};
