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
// O título de uma atividade de trilha é igual ao do tema em "conteudos": é assim que o card do tema abre a atividade.
// "proxima" = atividade sugerida no fim; "seguinte" = trilhas sugeridas no fim.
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
  {
    id: "historia-povos",
    trilha: "historia",
    titulo: "História dos povos iorubás",
    resumo: "De comunidades de 4.000 anos atrás aos impérios de Ifẹ̀ e Oyo.",
    minutos: "5 a 8 min",
    conquista: "Linha do tempo",
    proxima: "historia-ife",
  },
  {
    id: "historia-ife",
    trilha: "historia",
    titulo: "Ifẹ̀ e outros centros históricos",
    resumo: "Esculturas, contas de vidro e uma teoria absurda sobre Atlântida.",
    minutos: "5 a 8 min",
    conquista: "Olho de museu",
    proxima: "historia-politica",
  },
  {
    id: "historia-politica",
    trilha: "historia",
    titulo: "Organização social e política",
    resumo: "Como um conselho podia dizer “chega” a um rei.",
    minutos: "5 a 8 min",
    conquista: "Poder dividido",
    proxima: "historia-parentesco",
  },
  {
    id: "historia-parentesco",
    trilha: "historia",
    titulo: "Parentesco e organização familiar",
    resumo: "Casa, casamento, senioridade e um debate que continua aberto.",
    minutos: "5 a 8 min",
    conquista: "Gente da casa",
    proxima: "historia-colonizacao",
  },
  {
    id: "historia-colonizacao",
    trilha: "historia",
    titulo: "Colonização e transformações culturais",
    resumo: "De um porto bombardeado às mulheres que fizeram um rei deixar o trono.",
    minutos: "5 a 8 min",
    conquista: "Um século de mudanças",
    proxima: "historia-diaspora",
  },
  {
    id: "historia-diaspora",
    trilha: "historia",
    titulo: "Diáspora africana",
    resumo: "Nagô, Lucumí, Aku, Agudá: idas e voltas pelo Atlântico.",
    minutos: "5 a 8 min",
    conquista: "Travessias",
    proxima: "historia-religioes",
  },
  {
    id: "historia-religioes",
    trilha: "historia",
    titulo: "Antropologia das religiões tradicionais",
    resumo: "Ifá, os orixás e a arte de descrever sem julgar.",
    minutos: "5 a 8 min",
    conquista: "Outro olhar",
    proxima: null,
    seguinte: ["literatura", "lingua"],
  },
];

// "leitura" diz o que falta conferir em cada obra. Sem o campo, o texto da fonte foi consultado
// (exceção: ethnologue e constituicao, das boas-vindas, ainda sem registro de conferência).
export const LEITURA = {
  nao: "Obra ainda não aberta: conferir",
  resumo: "Lida só por resumo: conferir na obra",
  artigo: "Lido só um artigo sobre o livro: conferir na obra",
  verbete: "Lido só o verbete “Kinship”: conferir o resto",
};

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
    leitura: "nao",
  },
  britannicaYo: {
    texto: "Encyclopaedia Britannica, verbete “Yoruba”.",
    url: "https://www.britannica.com/topic/Yoruba",
    leitura: "nao",
  },
  peel: {
    texto: "J. D. Y. Peel, Religious Encounter and the Making of the Yoruba. Bloomington: Indiana University Press, 2000.",
    leitura: "nao",
  },
  reis: {
    texto: "João José Reis, Rebelião escrava no Brasil: a história do levante dos malês em 1835. São Paulo: Companhia das Letras, 2003.",
    leitura: "nao",
  },
  falola: {
    texto: "Toyin Falola e Akintunde Akinyemi (orgs.), Encyclopedia of the Yoruba. Bloomington: Indiana University Press, 2016.",
    leitura: "verbete",
  },
  ogundiran: {
    texto: "Akinwumi Ogundiran, The Yoruba: A New History. Bloomington: Indiana University Press, 2020.",
    url: "https://iupress.org/9780253051493/the-yoruba",
    leitura: "artigo",
  },
  ogundiranArtigo: {
    texto: "“A long view sheds fresh light on the history of the Yoruba people in West Africa”. The Conversation, 2021 (sobre o livro de Ogundiran).",
    url: "https://www.dailymaverick.co.za/article/2021-07-11-a-long-view-sheds-fresh-light-on-the-history-of-the-yoruba-people-in-west-africa",
  },
  alade: {
    texto: "A. D. Alade, “Stories of Migration and State Formation in Yorubaland”. Rosetta 17, 2015.",
    url: "https://rosetta.bham.ac.uk/wp-content/uploads/2024/02/Alade_Stories-of-Migration_Rosetta17.pdf",
  },
  oduduwaWiki: {
    texto: "Wikipedia (em inglês), verbete “Oduduwa”, que resume as versões e autores como Robin Law e Robin Horton.",
    url: "https://en.wikipedia.org/wiki/Oduduwa",
  },
  babalola: {
    texto: "A. B. Babalola, S. K. McIntosh, L. Dussubieux e T. Rehren, “Ile-Ife and Igbo Olokun in the history of glass in West Africa”. Antiquity, 2017.",
    url: "https://discovery.ucl.ac.uk/id/eprint/1558828/",
  },
  natgeo: {
    texto: "National Geographic History, reportagem sobre as cabeças de Ifẹ̀.",
    url: "https://www.nationalgeographic.com/history/history-magazine/article/nigerian-treasures-ife-heads-bronze",
  },
  oyoLumen: {
    texto: "Lumen Learning, World History, capítulo “The Yoruba States”.",
    url: "https://courses.lumenlearning.com/suny-worldhistory/chapter/the-yoruba-states/",
  },
  oyoWiki: {
    texto: "Wikipedia (em inglês), verbete “Oyo Empire”.",
    url: "https://en.wikipedia.org/wiki/Oyo_Empire",
  },
  oyoMesiWiki: {
    texto: "Wikipedia (em inglês), verbete “Oyo Mesi”.",
    url: "https://en.wikipedia.org/wiki/Oyo_Mesi",
  },
  johnson: {
    texto: "Samuel Johnson, The History of the Yorubas. Londres, 1921.",
    leitura: "nao",
  },
  ibadanWiki: {
    texto: "Wikipedia (em inglês), verbete “Ibadan Republic”, com base em Bolanle Awe, Toyin Falola e Ruth Watson, entre outros.",
    url: "https://en.wikipedia.org/wiki/Ibadan_Republic",
  },
  lagosWiki: {
    texto: "Wikipedia (em inglês), verbete “Lagos Colony”.",
    url: "https://en.wikipedia.org/wiki/Lagos_Colony",
  },
  nolte: {
    texto: "Insa Nolte, verbete “Kinship”, em Encyclopedia of the Yoruba (orgs. Falola e Akinyemi), 2016.",
    url: "https://research.birmingham.ac.uk/files/29697570/Entry_Kinship_in_2016_Encyclopedia_of_the_Yoruba_IUP_.pdf",
  },
  oyewumi: {
    texto: "Oyeronke Oyewumi, The Invention of Women: Making an African Sense of Western Gender Discourses. University of Minnesota Press, 1997.",
    url: "https://muse.jhu.edu/book/27704",
    leitura: "resumo",
  },
  bakare: {
    texto: "Bibi Bakare-Yusuf, “Yorubas Don’t Do Gender”, resenha crítica de The Invention of Women, 2003 (consultada pelo resumo na Wikipedia).",
    url: "https://en.wikipedia.org/wiki/Oy%C3%A8r%C3%B3nk%E1%BA%B9%CC%81_Oy%C4%9Bw%C3%B9m%C3%AD",
    leitura: "resumo",
  },
  kiriji: {
    texto: "Wikipedia (em inglês), verbete “Kiriji War”, com base em S. A. Akintoye e Samuel Johnson.",
    url: "https://en.wikipedia.org/wiki/Kiriji_War",
  },
  abeokuta: {
    texto: "Wikipedia (em inglês), verbete “Abeokuta Women’s Revolt”, com base em Judith Byfield, Cheryl Johnson-Odim e Nina Mba.",
    url: "https://en.wikipedia.org/wiki/Abeokuta_Women%27s_Revolt",
  },
  crowther: {
    texto: "Wikipedia (em inglês), verbete “Samuel Ajayi Crowther”.",
    url: "https://en.wikipedia.org/wiki/Samuel_Ajayi_Crowther",
  },
  dacb: {
    texto: "Dictionary of African Christian Biography, verbete sobre Samuel Ajayi Crowther.",
    url: "https://dacb.org/stories/nigeria/crowther-samwel/",
  },
  matoryArtigo: {
    texto: "J. Lorand Matory, “Yorubá: as rotas e as raízes da nação transatlântica, 1830-1950”. Horizontes Antropológicos 4(9), 1998.",
    url: "https://www.scielo.br/j/ha/a/gXdf3gXQczbgGVRzWPMjq7f/",
  },
  matoryLivro: {
    texto: "J. Lorand Matory, Black Atlantic Religion. Princeton University Press, 2005.",
    url: "https://press.princeton.edu/node/23071",
    leitura: "resumo",
  },
  lovejoy: {
    texto: "Henry B. Lovejoy e Olatunji Ojo, “‘Lucumí’, ‘Terranova’, and the Origins of the Yoruba Nation”. Journal of African History 56(3), 2015.",
    url: "https://www.cambridge.org/core/journals/journal-of-african-history/article/lucumi-terranova-and-the-origins-of-the-yoruba-nation/3D8942AFD0DC113AD1EB7800827F0D95",
    leitura: "resumo",
  },
  falolaChilds: {
    texto: "Toyin Falola e Matt D. Childs (orgs.), The Yoruba Diaspora in the Atlantic World. Indiana University Press, 2005.",
    url: "https://iupress.org/9780253217165/the-yoruba-diaspora-in-the-atlantic-world",
    leitura: "nao",
  },
  brasileirosWiki: {
    texto: "Wikipedia (em inglês), verbete “Brazilian Nigerians”.",
    url: "https://en.wikipedia.org/wiki/Brazilian_Nigerians",
  },
  smithsonian: {
    texto: "Smithsonian Folklife Festival, texto sobre a rebelião malê.",
    url: "https://festival.si.edu/blog/male-rebellion-african-muslim-brazilian-uprising",
  },
  reisArtigo: {
    texto: "João José Reis, “The Malê Revolt” (tradução de Molly Quinn), leitura da Universidade de Warwick.",
    url: "https://warwick.ac.uk/fac/arts/history/students/modules/am101/topics/w12/the_male_revolt.pdf",
  },
  unescoIfa: {
    texto: "Unesco, Patrimônio Cultural Imaterial: “Ifa divination system”, 2008.",
    url: "https://ich.unesco.org/en/RL/ifa-divination-system-00146",
  },
  unescoOsun: {
    texto: "Unesco, Patrimônio Mundial: “Osun-Osogbo Sacred Grove”, 2005.",
    url: "https://whc.unesco.org/en/list/1118",
  },
  peelTres: {
    texto: "J. D. Y. Peel, Christianity, Islam, and Orisa Religion: Three Traditions in Comparison and Interaction. University of California Press, 2015 (acesso aberto).",
    url: "https://www.ucpress.edu/books/christianity-islam-and-orisa-religion/paper",
    leitura: "resumo",
  },
  olupona: {
    texto: "Jacob K. Olupona, City of 201 Gods: Ile-Ife in Time, Space, and the Imagination. University of California Press, 2011.",
    url: "https://www.ucpress.edu/books/city-of-201-gods/paper",
    leitura: "resumo",
  },
  serra: {
    texto: "Ordep Serra, “Monumentos negros: uma experiência”. Afro-Ásia 33, 2005.",
    url: "https://www.redalyc.org/pdf/770/77003306.pdf",
  },
  casaBranca: {
    texto: "Wikipedia (em inglês), verbete “Ilê Axé Iyá Nassô Oká”.",
    url: "https://en.wikipedia.org/wiki/Il%C3%AA_Ax%C3%A9_Iy%C3%A1_Nass%C3%B4_Ok%C3%A1",
  },
  anderson: {
    texto: "Richard Peter Anderson, Abolition in Sierra Leone, cap. 6, “Religion, Return, and the Making of the Aku”. Cambridge University Press, 2020.",
    url: "https://cambridge.org/core/books/abolition-in-sierra-leone/religion-return-and-the-making-of-the-aku/E10C6813133ACC67D5128691867A1E4B",
    leitura: "resumo",
  },
};
