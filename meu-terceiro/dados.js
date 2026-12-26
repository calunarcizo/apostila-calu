// Conteúdo da área pessoal de terceiro setor. Resumos em palavras próprias, com citações curtas entre aspas e link para a fonte.
// Para acrescentar um material: copie um objeto de ESTUDOS e troque o conteúdo (o menu e o progresso se ajustam sozinhos).
// Tipos de treino: "escolha" (itens com opções e o porquê de cada uma), "ligar", "ordenar" e "lacuna" (uma palavra por campo).

export const BLOCOS = [
  { id: "linguagem", titulo: "Linguagem que respeita", prazo: "2026-12-08", tempo: "50 min no total" },
  { id: "doacao", titulo: "Conversa com quem doa", prazo: "2026-12-15", tempo: "40 min no total" },
];

export const ESTUDOS = [
  {
    id: "guia-gfc", bloco: "linguagem", curto: "Guia GFC",
    titulo: "Inclusive Language Guide",
    fonte: "Global Fund for Children, maio de 2026",
    links: [
      ["Abrir o guia em PDF", "https://globalfundforchildren.org/wp-content/uploads/2026/05/GFC-Inclusive-Language-Guide.pdf"],
      ["Página do guia", "https://globalfundforchildren.org/resource/inclusive-language-guide/"],
    ],
    resumo: "Como falar de pessoas e comunidades em propostas, relatórios e redes sem reduzir ninguém à dificuldade que enfrenta.",
    leitura: "O PDF é longo. Para caber no seu tempo, leia os cinco princípios, o Guia A (propostas e comunicação com quem doa) e a tabela de alternativas do Apêndice B.",
    antes: "Pense em como uma organização que você conhece se apresenta em inglês. Quem age na frase: a comunidade ou a organização?",
    ideias: [
      "Cinco princípios: pessoas no centro, e não problemas; cada pessoa é dona da própria história; a organização é parceira, e não salvadora; a linguagem redistribui poder; proteção e dignidade andam juntas.",
      "A ordem do texto importa: primeiro o que é possível, depois as barreiras do sistema, por fim como o investimento fortalece o que já está em andamento.",
      "Asset framing não esconde a dificuldade. Ela aparece como resultado de sistemas, e não como defeito das pessoas.",
      "Se o edital pede “vulnerable populations”, o guia sugere usar o termo de quem financia onde for exigido e, em seguida, explicar a sua leitura.",
      "Antes de publicar uma história: houve consentimento? A pessoa teria orgulho e segurança ao ver o texto?",
    ],
    pares: [
      ["Vulnerable young people affected by conflict urgently need support.", "Young people affected by conflict are leading recovery efforts in their communities."],
      ["£10 feeds a child.", "£10 provides resources young leaders use to create safe learning spaces for children."],
    ],
    vocab: [
      ["asset framing", "apresentar pessoas primeiro por seus sonhos, forças e contribuições"],
      ["agency", "capacidade de fazer escolhas que importam. Falso cognato: aqui não é “agência”"],
      ["systemic barriers", "barreiras criadas por instituições e estruturas"],
      ["safeguarding", "proteção de crianças, jovens e adultos contra danos e abusos"],
      ["locally led", "criado e conduzido por pessoas da própria comunidade"],
      ["capacity strengthening", "fortalecimento de recursos, habilidades e estruturas"],
    ],
    treinos: [
      {
        tipo: "ligar", titulo: "Troque o termo", texto: "Toque no termo que o guia evita e depois na alternativa.",
        pares: [
          ["beneficiaries", "participants, community partners"],
          ["at-risk youth", "young people navigating risk"],
          ["giving voice to", "amplifying voices"],
          ["hard-to-reach", "overlooked by institutions"],
          ["victims", "people with lived experience"],
          ["empower", "partner with, support agency"],
        ],
        fim: "Repare no padrão: as alternativas mostram a pessoa agindo ou dizem quem criou a barreira.",
      },
      {
        tipo: "escolha", titulo: "Qual frase segue o guia?", texto: "Você pode trocar de resposta para ver as outras explicações.",
        itens: [
          { pergunta: "Abertura de uma proposta", certa: 1, opcoes: [
            ["Children in our region suffer from poverty and need your help.", "A frase começa pela falta e apresenta as crianças só como quem sofre. Falta dizer o que elas e a comunidade já fazem."],
            ["Young people in our region run peer-tutoring groups, even though public schools there are underfunded.", "Primeiro a ação das pessoas (run), depois a barreira, atribuída ao sistema (underfunded)."],
            ["Our organization saves children from poverty.", "O verbo “saves” põe a organização como salvadora, o contrário do terceiro princípio."],
          ] },
          { pergunta: "O edital exige o termo “vulnerable populations”", certa: 2, opcoes: [
            ["Ignorar o termo e usar só as suas palavras.", "A proposta pode não passar na triagem, que às vezes procura o termo exato."],
            ["Repetir “vulnerable populations” no texto inteiro.", "Atende a quem financia, mas a pessoa some atrás do rótulo."],
            ["Usar o termo onde for exigido e explicar como a sua organização entende a questão.", "É o caminho em dois passos do guia: reconhecer o termo e mostrar a sua leitura."],
          ] },
          { pergunta: "Legenda de foto de uma participante", certa: 0, opcoes: [
            ["Ana, who coordinates the community garden, shares the first harvest.", "Tem nome, papel e ação. Falta só confirmar que Ana autorizou a foto e a legenda."],
            ["A poor girl finally smiles thanks to our donors.", "“Poor girl” rotula, “thanks to our donors” tira dela o mérito, e não há nome nem contexto."],
            ["One of our beneficiaries.", "“Beneficiaries” mostra alguém que só recebe. O guia prefere “participants” ou “partners”."],
          ] },
        ],
      },
    ],
    escrita: {
      titulo: "Sua vez", pedido: "Escreva em inglês 3 frases sobre uma organização que você conhece: o que a comunidade já faz, qual barreira existe e como o apoio fortalece esse trabalho.",
      checagem: ["A primeira frase tem uma pessoa ou comunidade agindo.", "A barreira vem de um sistema, e não de um defeito das pessoas.", "A organização aparece como parceira.", "Não usei: beneficiaries, victims, at-risk, giving voice to."],
      modelo: "Women in Maré run a community kitchen that serves 200 meals a day. Public funding for food programs has not kept up with rising prices. Your support helps the kitchen buy directly from local producers and open on weekends.",
      nota: "Exemplo inventado para estudo.",
    },
  },
  {
    id: "asset-framing", bloco: "linguagem", curto: "Asset framing",
    titulo: "Asset-Framing for Nonprofits: Writing Toward Hope",
    fonte: "Dianna Benjamin, Friday",
    links: [["Abrir o artigo", "https://www.friday.us/post/asset-framing-for-nonprofits-writing-toward-hope"]],
    resumo: "Três hábitos de texto que diminuem as comunidades, e como reescrever cada um.",
    leitura: "Artigo curto. Leia uma vez inteiro e volte aos três exemplos de antes e depois.",
    antes: "Qual destes convites faria você se inscrever: um que fala do seu problema ou um que fala do que você quer construir?",
    ideias: [
      "Deficit language olha para lacunas e problemas. Asset language olha para sonhos, ferramentas e forças.",
      "Hábito 1: a organização como heroína da história. Troque por parceria.",
      "Hábito 2: a comunidade como o problema. Separe a pessoa da circunstância.",
      "Hábito 3: crise demais, gente de menos. Mostre quem está agindo e para onde vai.",
      "Não é negação: reconhece a realidade e oferece uma visão que dá vontade de alcançar.",
    ],
    pares: [
      ["We improve communities by facilitating youth engagement and developing entrepreneurs.", "We partner with communities in their efforts to engage young people and inspire entrepreneurship."],
      ["We empower at-risk youth to overcome high-crime environments.", "We help children navigate their circumstances to chase their dreams."],
    ],
    observacao: "Compare as duas fontes: o artigo usa “We help children…” como versão melhorada, e o guia do Global Fund prefere “partner with” a “help”. Não há uma lista única de palavras certas.",
    vocab: [
      ["deficit language", "linguagem centrada na falta"],
      ["to chase a dream", "correr atrás de um sonho"],
      ["to navigate (circumstances)", "lidar com uma situação difícil e achar caminho"],
      ["to oversell / undersell", "exagerar / valorizar de menos"],
      ["stakeholders", "todas as partes interessadas: equipe, comunidade, quem doa, governo"],
      ["grantee", "organização ou pessoa que recebe um financiamento (grant)"],
    ],
    treinos: [
      {
        tipo: "escolha", titulo: "Que hábito é este?", texto: "Cada frase tem um dos três hábitos do artigo.",
        itens: [
          { pergunta: "“We transform the lives of poor families.”", certa: 0, opcoes: [
            ["A organização como heroína", "O sujeito é “we” e as famílias só recebem a transformação."],
            ["A comunidade como o problema", "“Poor” é um rótulo ruim, mas a frase não diz que as famílias causam algo. O centro dela é o “we transform”."],
            ["Crise demais, gente de menos", "Não há descrição de crise aqui. O peso está na organização, que faz tudo."],
          ] },
          { pergunta: "“We keep dangerous teenagers off the streets.”", certa: 1, opcoes: [
            ["A organização como heroína", "O “we” está lá, mas o que mais pesa é “dangerous teenagers”: jovens descritos como ameaça."],
            ["A comunidade como o problema", "“Dangerous” cola o perigo nos jovens, e não na situação em que vivem."],
            ["Crise demais, gente de menos", "A frase fala de pessoas, só que as descreve como o perigo. Isso é o hábito 2."],
          ] },
          { pergunta: "“A devastating, unprecedented emergency is destroying education.”", certa: 2, opcoes: [
            ["A organização como heroína", "A organização nem aparece na frase."],
            ["A comunidade como o problema", "Ninguém é culpado pela crise aqui. O que falta é gente."],
            ["Crise demais, gente de menos", "Três palavras de alarme (devastating, unprecedented, destroying) e nenhuma pessoa agindo."],
          ] },
        ],
      },
      {
        tipo: "lacuna", titulo: "Complete a reescrita", texto: "Uma palavra por campo. A primeira letra ajuda.",
        itens: [
          { frase: "We {partner} {with} families who are building safer streets.", pistas: ["p", "w"], dica: "A organização fica ao lado das famílias. É o verbo de parceria mais a preposição, como no primeiro exemplo do artigo." },
          { frase: "Teenagers in our neighborhood {lead} the project, and we provide the space.", pistas: ["l"], dica: "Quem conduz o projeto? O sujeito é plural (teenagers), então o verbo fica sem -s." },
          { frase: "Our students are chasing their {dreams}.", pistas: ["d"], dica: "A expressão é “chase your…”. Depois de “their”, para várias pessoas, a palavra vai para o plural." },
        ],
      },
    ],
    escrita: {
      titulo: "Sua vez", pedido: "Reescreva em inglês: “We rescue vulnerable women from poverty by giving them jobs.” Depois, se quiser, reescreva uma frase real de um site.",
      checagem: ["As mulheres são o sujeito de pelo menos um verbo.", "Tirei “rescue” e “giving them”.", "A dificuldade aparece como circunstância, e não como identidade.", "A frase aponta para um futuro desejado."],
      modelo: "Women in our network are starting businesses and hiring their neighbors. We partner with them through training, childcare and seed funding.",
      nota: "Uma resposta possível entre várias.",
    },
  },
  {
    id: "primeira-reuniao", bloco: "doacao", curto: "Primeira reunião",
    titulo: "The Template for a First-Time Donor Meeting",
    fonte: "Lillian Bicchieri, EverTrue, abril de 2023",
    links: [["Abrir o artigo", "https://www.evertrue.com/the-template-for-a-first-time-donor-meeting/"]],
    resumo: "Uma primeira conversa de 30 minutos com quem já doa: escutar, mostrar o impacto e fazer um pedido claro.",
    leitura: "Leia com atenção a estrutura da reunião e o modelo do slide de impacto, que dá para baixar na página.",
    antes: "Em uma reunião de 30 minutos, em que minuto você falaria de dinheiro?",
    ideias: [
      "O exemplo é de Sam Arthur, da Universidade Tufts, que faz muitas primeiras reuniões com pessoas que nunca conversaram com alguém da captação.",
      "Antes da reunião: um link para a pessoa escolher o horário e um vídeo de menos de 30 segundos para ela reconhecer quem vai encontrar.",
      "A maioria aceita 30 minutos. Por isso cada parte tem o seu tempo.",
      "O slide de impacto mostra a história da pessoa com a causa: primeira doação, a maior, a mais recente, o total e o que elas tornaram possível.",
      "O pedido é direto: “Would you consider making a donation this year?”",
      "Toda reunião termina com um próximo passo claro.",
    ],
    observacao: "O contexto é uma universidade dos Estados Unidos falando com ex-estudantes. Em uma ONG brasileira, troque “sua experiência na universidade” por “como você conheceu o nosso trabalho”.",
    vocab: [
      ["donor", "quem doa. Serve para pessoa, empresa ou fundação"],
      ["fundraiser", "quem trabalha com captação, ou o evento de arrecadação"],
      ["the ask", "o pedido de doação (aqui “ask” é substantivo)"],
      ["to tee up", "preparar o terreno para algo"],
      ["lifetime giving", "soma de tudo o que a pessoa já doou"],
      ["outreach", "contato ativo com quem ainda não está perto"],
    ],
    treinos: [
      {
        tipo: "ordenar", titulo: "Monte os 30 minutos", texto: "Toque nas partes na ordem da reunião.",
        itens: [
          ["Minutos 1 a 5", "Introduce yourself"],
          ["Minutos 5 a 15", "Ask about the donor's experience"],
          ["Minutos 15 a 25", "Review the donor's impact slide"],
          ["Minutos 25 a 30", "Ask what impact they want to have and how to stay in touch"],
        ],
        errou: "Pense no caminho da conversa: apresentar, escutar, mostrar o impacto e só então falar do futuro.",
        fim: "Escutar vem antes de mostrar números, e a conversa sobre o futuro se apoia no impacto que a pessoa acabou de ver.",
      },
      {
        tipo: "escolha", titulo: "O que você diria?", texto: "Escolha a fala que melhor serve ao momento.",
        itens: [
          { pergunta: "Minuto 6. Você quer escutar a pessoa.", certa: 1, opcoes: [
            ["Do you like our organization?", "Pergunta de sim ou não: a conversa morre em “yes”. Aqui você quer uma história."],
            ["What first drew you to our work?", "Pergunta aberta (what) sobre a experiência da pessoa. “Drew you to” é “atraiu você para”."],
            ["Let me tell you about our budget.", "É a hora de escutar. Os dados entram depois, com o slide de impacto."],
          ] },
          { pergunta: "Minuto 26. Hora do pedido.", certa: 2, opcoes: [
            ["Sorry to bother you, but maybe you could give something, if it's not a problem?", "“Sorry”, “maybe” e “if it's not a problem” enfraquecem o pedido, e ninguém sabe o que responder."],
            ["You need to donate now.", "“You need to” soa como ordem. O pedido é direto, mas continua sendo um convite."],
            ["Would you consider making a donation this year?", "Direto e gentil: “would you consider” convida, e “this year” dá um prazo. Depois de consider, o verbo vai com -ing."],
          ] },
          { pergunta: "A pessoa pergunta: “Which areas need it the most right now?”", certa: 0, opcoes: [
            ["Right now, our evening classes have a waiting list. Could I send you a one-page summary tomorrow?", "Responde com uma necessidade concreta e já deixa um próximo passo com data."],
            ["Everything! We need everything.", "Mostra urgência, mas não ajuda a escolher. A pessoa pediu uma direção."],
            ["I don't know, I'll check.", "Tudo bem não saber, mas falta o próximo passo: o que você vai enviar e quando?"],
          ] },
        ],
      },
    ],
    escrita: {
      titulo: "Sua vez", pedido: "Escreva em inglês o seu roteiro de 30 minutos: uma frase para se apresentar, duas perguntas abertas, o pedido e o próximo passo.",
      checagem: ["As duas perguntas começam com what, how, when ou why.", "O pedido usa “Would you consider” + verbo com -ing.", "O próximo passo diz o que vou fazer e quando.", "Li em voz alta e coube no tempo."],
      modelo: "Hi, I'm Calú, and I work with our community partners. What first drew you to our work? How would you like to see it grow? … Would you consider making a donation this year? … I'll send you a one-page summary by Friday.",
      nota: "Modelo com frases criadas para estudo, menos o pedido, que é do artigo.",
    },
  },
  {
    id: "pitch-lisc", bloco: "doacao", curto: "Pitch",
    titulo: "Sample Donor Pitch",
    fonte: "LISC (Local Initiatives Support Corporation)",
    links: [["Abrir e baixar o PDF", "https://www.lisc.org/media/filer_public/ef/6e/ef6e94cd-250e-4347-8b4b-20128c097773/sample_donor_pitch.pdf"]],
    resumo: "Um roteiro em nove partes, com espaços para preencher, para apresentar a causa e pedir uma doação.",
    leitura: "Baixe o PDF, leia em voz alta uma vez e marque onde você trocaria as palavras pelas suas.",
    antes: "O que faria você doar: um número, uma história ou a motivação de quem está falando?",
    ideias: [
      "São nove partes: abertura, missão, história, o seu porquê, necessidade e oportunidade, pedido, pausa, agradecimento e fechamento.",
      "A abertura liga a missão aos valores de quem escuta.",
      "A história é sobre uma pessoa ou comunidade específica, e o porquê é seu.",
      "O pedido tem um valor e diz o que ele torna possível.",
      "Depois do pedido vem uma pausa. O silêncio faz parte do roteiro.",
      "O agradecimento vem qualquer que seja a resposta.",
    ],
    observacao: "O modelo diz “the hundreds of lives we've been able to touch”. Leia com os olhos dos dois primeiros estudos: quem é a heroína dessa frase? Você pode manter a estrutura do roteiro e trocar esse trecho.",
    vocab: [
      ["pitch", "apresentação curta para convencer"],
      ["gift", "doação. No setor é mais comum que “money” na hora do pedido"],
      ["general support", "recurso livre, sem projeto definido"],
      ["lived experience", "experiência vivida na própria pele"],
      ["the need", "a necessidade que a doação ajuda a atender"],
      ["to follow up", "retomar o contato depois da conversa"],
    ],
    treinos: [
      {
        tipo: "ordenar", titulo: "As partes do pitch", texto: "Toque nas partes na ordem do roteiro.",
        itens: [
          ["1. Opening", "Thank the donor for meeting with you"],
          ["2. Mission", "Say what your organization does"],
          ["3. Story", "Tell a story about one person or community"],
          ["4. Your why", "Explain why this work matters to you"],
          ["5. Need", "Present the need and the opportunity"],
          ["6. Ask", "Ask for a specific gift"],
          ["7. Pause", "Stop and listen"],
          ["8. Next steps", "Express gratitude and offer to follow up"],
          ["9. Close", "Say a final thank-you and goodbye"],
        ],
        errou: "Confira o caminho: primeiro a relação e a causa, depois a pessoa da história e você, só então a necessidade e o pedido.",
        fim: "O pedido só chega na sexta parte. Antes dele, quem escuta já sabe o que vocês fazem, para quem importa e por que você está ali.",
      },
      {
        tipo: "lacuna", titulo: "Complete as frases-chave", texto: "Uma palavra por campo. A primeira letra ajuda.",
        itens: [
          { frase: "Thank you so much for {taking} the time to meet with me today.", pistas: ["t"], dica: "A expressão é “take the time to…”. Depois de “for”, o verbo vai com -ing." },
          { frase: "The {demand} for our programs is growing.", pistas: ["d"], dica: "É a procura pelos programas. A palavra se parece com a do português." },
          { frase: "Would you {consider} {supporting} our work with a gift of $500?", pistas: ["c", "s"], dica: "Primeiro o verbo “considerar”, na forma base por causa de “would”. O verbo seguinte, “apoiar”, vai com -ing por causa dele." },
          { frase: "I hope you'll {join} us.", pistas: ["j"], dica: "É “juntar-se a nós”. Em inglês não leva preposição, e depois de “'ll” (will) o verbo fica na forma base." },
        ],
      },
      {
        tipo: "escolha", titulo: "Junte tudo", texto: "O roteiro da LISC com a linguagem dos dois primeiros estudos.",
        itens: [
          { pergunta: "Qual frase troca melhor “hundreds of lives we've been able to touch”?", certa: 1, opcoes: [
            ["We have saved hundreds of poor families.", "Ficou mais forte no lado errado: “saved” e “poor families” reforçam a ideia de salvação."],
            ["Joana is one of hundreds of neighbors leading this work with us.", "Mantém a escala (hundreds) e põe as pessoas agindo, com a organização ao lado (with us)."],
            ["Hundreds of beneficiaries received our services.", "“Beneficiaries received” mostra gente que só recebe. A escala está lá, a ação não."],
          ] },
          { pergunta: "Você fez o pedido e a pessoa ficou em silêncio. O que fazer?", certa: 0, opcoes: [
            ["Esperar e escutar.", "É a sétima parte do roteiro. A pessoa está pensando, e a próxima fala é dela."],
            ["Baixar o valor na hora: “Or maybe $50?”", "Você responde no lugar da pessoa, que talvez fosse dizer sim ao valor maior."],
            ["Contar mais uma história.", "A história já veio na terceira parte. Agora isso interrompe quem está decidindo."],
          ] },
        ],
      },
    ],
    escrita: {
      titulo: "Sua vez", pedido: "Escreva em inglês o seu pitch, uma ou duas frases por parte, para uma causa real. Depois grave no celular e escute.",
      checagem: ["A história tem uma pessoa específica, com consentimento para ser contada.", "O meu porquê é meu, e não uma frase pronta.", "O pedido tem um valor e diz o que ele torna possível.", "Marquei a pausa depois do pedido.", "A comunidade age no texto: não apareceu “lives we touched”."],
      modelo: "Thank you so much for taking the time to meet with me today. We partner with young people who teach coding in their own neighborhood. Joana, 19, started as a student and now runs the Saturday class. This work matters to me because a teacher once opened a door for me. Forty people are on the waiting list. Would you consider supporting our work with a gift of $500? It would fund a second class for one semester. (pause) Thank you for considering this. I'll send you the plan on Monday.",
      nota: "Pessoas e números inventados para estudo. O agradecimento e o pedido seguem o modelo da LISC.",
    },
  },
];
