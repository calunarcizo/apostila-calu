// Conteúdo da trilha de memes. Os desenhos são próprios (memes/desenho.js); nenhuma imagem é copiada de outros sites.
// Regra de Calú: nada pornográfico, de conteúdo adulto, de violência sexual ou de crimes. Os links vão só para o
// Dictionary.com, conferidos um a um: páginas do Know Your Meme podem trazer exemplos adultos nos comentários e na galeria.
//
// Meme: { id, cena, topo, base, tr (tradução), fala (texto do áudio, se for diferente do escrito), origem, link }
// Pergunta: { q, ops: [[texto, explicação, certa?], …] }
// Lacuna: em `frase`, cada ___ é uma palavra; `resp` tem as palavras na ordem e `dicas` explica os erros previstos.
const D = "https://www.dictionary.com/";

export const MODULOS = {
  frases: {
    nome: "Frases que todo mundo usa",
    intro: "São frases de meme que saíram da internet e entraram na conversa. Primeiro, o que cada uma quer dizer. Depois, em que situação usar.",
    memes: [
      { id: "money", cena: { cor: "#2f7d6b", humor: "animado", itens: [["💵", 258, 96, 44], ["📱", 48, 120, 54], ["💵", 262, 146, 36]] }, topo: "“It cleans the house AND makes coffee.”", base: "SHUT UP AND TAKE MY MONEY!",
        tr: "“Limpa a casa E faz café.” / Cala a boca e pega logo o meu dinheiro!",
        origem: "Fry grita isso num episódio de Futurama de 2010, tentando comprar um “eyePhone”. Entre amigos é brincadeira. Dito a sério, shut up é grosseiro.", link: D + "culture/memes/shut-up-and-take-my-money",
        q: "O que a pessoa quer dizer?", ops: [["Quero muito comprar isso, agora!", "A pessoa está tão animada que nem precisa ouvir o resto da propaganda.", 1], ["Pare de tentar me vender coisas.", "Shut up sozinho seria isso. Mas veja o resto: take my money, “pegue o meu dinheiro”. A pessoa quer comprar."], ["Devolva o meu dinheiro.", "Devolver seria give me my money back. Take é pegar: a pessoa está oferecendo o dinheiro."]] },
      { id: "fine", cena: { cor: "#c9642b", humor: "sorriso", itens: [["🔥", 36, 128, 58], ["☕", 240, 150, 40], ["🔥", 268, 118, 66], ["🔥", 254, 52, 34]] }, topo: "Three deadlines. No internet. It’s only Monday.", base: "THIS IS FINE.",
        tr: "Três prazos. Sem internet. E ainda é segunda. / Está tudo bem.",
        origem: "Vem do quadrinho Gunshow, de KC Green (2013): um cachorro toma café calmamente numa casa em chamas.", link: D + "culture/memes/this-is-fine",
        q: "Qual é o tom de “This is fine” aqui?", ops: [["Irônico: nada está bem.", "O texto de cima lista três problemas. Dizer que está tudo bem é ironia.", 1], ["Sincero: a semana começou bem.", "Olhe as pistas: três prazos, sem internet, segunda-feira. Não tem nada de bom aí."], ["Bravo: alguém vai levar bronca.", "Fine é uma palavra calma. A graça é justamente a calma no meio do desastre."]] },
      { id: "simply", cena: { cor: "#5b5f8c", humor: "serio", itens: [["🍪", 252, 142, 48], ["👌", 58, 130, 46]] }, topo: "ONE DOES NOT SIMPLY", base: "EAT JUST ONE COOKIE",
        tr: "Ninguém simplesmente come um biscoito só.",
        origem: "Em O Senhor dos Anéis (2001), Boromir avisa: “One does not simply walk into Mordor.” One, aqui, é “a gente, as pessoas”, bem formal. No dia a dia: You can’t just…", link: D + "culture/memes/one-does-not-simply",
        q: "O que o meme diz sobre comer um biscoito só?", ops: [["É quase impossível.", "One does not simply… = não é tão fácil assim.", 1], ["É simples.", "Cuidado com o not: does not simply nega a facilidade."], ["É proibido.", "Proibir seria You can’t ou You must not. Aqui a ideia é de dificuldade."]] },
      { id: "escalated", cena: { cor: "#8a4f7d", humor: "surpreso", itens: [["🐶", 40, 140, 44], ["🐶", 84, 160, 38], ["🐶", 248, 150, 46], ["🐶", 264, 124, 40], ["🐶", 250, 70, 30]] }, topo: "9 a.m.: “Let’s just look at the puppies.”\n11 a.m.: “We have five dogs.”", base: "WELL, THAT ESCALATED QUICKLY.",
        fala: "Nine a.m.: Let's just look at the puppies. Eleven a.m.: We have five dogs. Well, that escalated quickly.",
        tr: "9h: “Vamos só olhar os filhotes.” 11h: “Temos cinco cachorros.” / Bom, isso saiu do controle rápido.",
        origem: "Adaptada de uma fala do filme Anchorman (2004). No trabalho, escalate também é “levar um problema para a chefia”.", link: D + "culture/slang/that-escalated-quickly",
        q: "Quando se usa essa frase?", ops: [["Quando uma situação cresce muito em pouco tempo.", "De “só olhar” a cinco cachorros em duas horas.", 1], ["Quando alguém sobe a escada depressa.", "Escalate lembra “escada”, mas é uma situação que se intensifica."], ["Quando tudo termina bem rápido.", "Escalate é crescer, não terminar. O problema (ou a fofura) só aumentou."]] },
      { id: "business", cena: { cor: "#4d7a3a", humor: "ironico", itens: [["🍵", 248, 146, 48]] }, topo: "You say you have no money, but you order food every day.", base: "BUT THAT’S NONE OF MY BUSINESS.",
        tr: "Você diz que não tem dinheiro, mas pede comida todo dia. / Mas não é da minha conta.",
        origem: "Ficou famosa em 2014, com uma foto do sapo Caco (Kermit) tomando chá. Atenção: None of your business! (“não é da sua conta”) é uma resposta bem seca.",
        q: "A pessoa realmente não quer opinar?", ops: [["Quer, sim: já deu a opinião e agora finge que não.", "A crítica vem antes. O “não é da minha conta” é só a cereja irônica.", 1], ["Não quer: está mudando de assunto.", "Leia a primeira frase: ela já é uma crítica completa."], ["Está falando da própria empresa.", "Business também é negócio, mas none of my business é expressão fixa: não é da minha conta."]] },
      { id: "notsure", cena: { cor: "#b0483f", humor: "desconfiado", itens: [["❓", 254, 74, 44], ["🌡️", 50, 126, 48]] }, topo: "NOT SURE IF I’M SICK", base: "OR JUST TIRED OF WORKING",
        tr: "Não sei se estou doente ou só com cansaço de trabalhar.",
        origem: "Outra do Fry, de Futurama, com os olhos apertados. O molde é Not sure if… or just… O sujeito do começo some, como em mensagem rápida.",
        q: "Que palavra foi cortada do começo da frase?", ops: [["I’m", "I’m not sure if… Em meme e mensagem rápida, o sujeito some com frequência.", 1], ["It’s", "Quem tem dúvida é a pessoa: I’m not sure. It’s not sure não funciona aqui."], ["Don’t", "Sure é adjetivo e pede o verbo to be: I’m not sure, e não I don’t sure."]] },
      { id: "even", cena: { cor: "#3f7fa6", humor: "chocado", itens: [["🐱", 252, 140, 54], ["🎩", 256, 98, 38]] }, topo: "My friend sent me a photo of a cat in a tiny hat.", base: "I CAN’T EVEN.",
        tr: "Me mandaram uma foto de um gato de chapeuzinho. / Eu não aguento.",
        origem: "É uma frase cortada de propósito: a emoção é tanta que a pessoa nem termina. Muito informal, só com gente próxima.", link: D + "culture/slang/i-cant-even",
        q: "Por que a frase parece incompleta?", ops: [["De propósito: a pessoa ficou sem palavras.", "Vale para fofura, raiva ou vergonha alheia. O contexto diz qual é.", 1], ["É erro de digitação.", "A frase é usada assim mesmo, e o corte faz parte da graça."], ["Falta dizer que não pode ter gatos.", "Can’t aqui é “não consigo”. O que falta é algo como “nem consigo lidar com isso”."]] },
      { id: "plot", cena: { cor: "#6a5aa8", humor: "surpreso", itens: [["🎬", 48, 132, 50], ["🧊", 250, 144, 48]] }, topo: "I opened the fridge to find something healthy.", base: "PLOT TWIST: I FOUND PIZZA.",
        tr: "Abri a geladeira para achar algo saudável. / Reviravolta: achei pizza.",
        origem: "Plot é o enredo, twist é a virada. Vem do cinema e dos livros e hoje serve para qualquer surpresa.", link: D + "browse/plot-twist",
        q: "O que é um plot twist?", ops: [["Uma virada inesperada na história.", "A história ia para a salada e virou pizza.", 1], ["O fim da história.", "O fim é the ending. Twist é torcer, virar: a história muda de rumo."], ["Um plano que deu certo.", "Plano é plan. E aqui o plano (comer algo saudável) nem deu certo."]] }
    ],
    titulo2: "Qual frase combina?",
    intro2: "Agora é a vida real. Leia a situação e escolha o que dizer.",
    perguntas: [
      { id: "s1", q: "A loja lançou uma mochila que carrega o celular e não molha. Você amou.", ops: [["Shut up and take my money!", "Entusiasmo de compra: é essa.", 1], ["But that’s none of my business.", "Essa vem depois de uma crítica irônica. Aqui não tem crítica, tem vontade de comprar."], ["This is fine.", "Essa é para fingir calma num desastre. A mochila é uma notícia boa."]] },
      { id: "s2", q: "O sistema caiu, o telefone não para e a reunião começa em dois minutos.", ops: [["Plot twist!", "Plot twist é uma surpresa que muda a história. Aqui o que cabe é a calma irônica no meio do caos."], ["This is fine.", "Calma irônica no meio do caos.", 1], ["Shut up and take my money!", "Ninguém está comprando nada: a situação é um desastre."]] },
      { id: "s3", q: "O grupo combinava um café. Dez minutos depois, já era uma viagem de uma semana.", ops: [["That escalated quickly.", "O plano cresceu muito em pouco tempo.", 1], ["I can’t even.", "Expressa emoção sem palavras, mas não fala do plano que cresceu. Procure a frase com a ideia de crescer rápido."], ["Not sure if…", "Not sure if pede duas opções em dúvida, e aqui não há dúvida."]] },
      { id: "s4", q: "Seu primo jura que está de dieta, com um brigadeiro em cada mão. Você toma o seu chá e comenta:", ops: [["One does not simply diet.", "Diria que fazer dieta é difícil. A cena pede uma alfinetada seguida de “eu não disse nada”."], ["That escalated quickly.", "Nada cresceu de repente. É só uma contradição que você notou."], ["But that’s none of my business.", "Alfinetada feita, chá na mão.", 1]] },
      { id: "s5", q: "Alguém acha que vai aprender inglês em uma semana.", ops: [["One does not simply learn English in a week.", "É um jeito divertido de dizer que não é tão fácil.", 1], ["This is fine.", "Mostra falsa calma. Aqui você quer dizer que a tarefa é difícil."], ["Shut up and take my money!", "Só faria sentido se você quisesse comprar esse curso milagroso."]] },
      { id: "s6", q: "Você leu a mensagem “Interesting idea…” e não sabe se foi elogio.", ops: [["I can’t even.", "Mostra emoção forte. O que você sente aqui é dúvida entre duas leituras."], ["Not sure if they like it or just being polite.", "O molde da dúvida: not sure if A or just B. (Fora do meme: I’m not sure if they like it or if they’re just being polite.)", 1], ["Plot twist: I like it.", "Plot twist anuncia uma surpresa, e você ainda está na dúvida."]] }
    ]
  },

  interpretacao: {
    nome: "Entender a piada",
    intro: "Meme é texto curto com muita coisa nas entrelinhas. Em cada um há duas perguntas: uma sobre o que está escrito e outra sobre o que ficou subentendido.",
    memes: [
      { id: "sleep", cena: { cor: "#27365e", humor: "cansado", itens: [["🌙", 40, 58, 40], ["🐧", 254, 142, 50], ["📱", 60, 146, 40]] }, topo: "Me at 10 p.m.: I need to go to bed early.", base: "Me at 3 a.m.: So how do penguins sleep?",
        tr: "Eu às 22h: preciso dormir cedo. / Eu às 3h: mas e aí, como os pinguins dormem?",
        pergs: [
          { q: "O que a pessoa está fazendo às 3 da manhã?", ops: [["Pesquisando curiosidades em vez de dormir.", "A pergunta sobre pinguins às 3 a.m. mostra que o plano de dormir cedo falhou.", 1], ["Acordando cedo para estudar.", "O plano era go to bed early (deitar cedo), e às 3 a pessoa ainda não dormiu."], ["Cuidando de pinguins.", "How do penguins sleep? é uma curiosidade, não um trabalho."]] },
          { q: "O que faz o molde “Me at… / Me at…”?", ops: [["Compara duas pessoas diferentes.", "É Me nas duas linhas: a mesma pessoa em dois horários."], ["Mostra a mesma pessoa se contradizendo.", "O plano e a realidade, lado a lado.", 1], ["Dá um conselho.", "Conselho teria should ou um imperativo, como Go to bed. Aqui a pessoa ri de si."]] }] },
      { id: "email", cena: { cor: "#41697a", humor: "ironico", itens: [["💻", 240, 138, 62]] }, topo: "What I write: “As per my last email…”", base: "What I mean: “Can you read?”",
        tr: "O que eu escrevo: “Conforme o meu último e-mail…” / O que eu quero dizer: “Você sabe ler?”",
        origem: "As per my last email parece educado, mas muita gente lê como irritação. Para soar gentil: Just following up on my last email, ou I’m resending the details below.",
        pergs: [
          { q: "O que provavelmente aconteceu?", ops: [["A pessoa perguntou algo que já estava no e-mail anterior.", "As per my last email = isso eu já escrevi.", 1], ["O e-mail anterior não chegou.", "Se fosse isso, a frase seria You may not have received my email. Aqui a irritação é com quem não leu."], ["É o último dia no emprego.", "Last email aqui é o e-mail anterior, o mais recente, e não uma despedida."]] },
          { q: "“Can you read?” é uma pergunta de verdade?", ops: [["Sim: quer saber se a pessoa foi alfabetizada.", "Gramaticalmente, sim, mas o contexto é outro: a pessoa trabalha com e-mail, então sabe ler."], ["Não: é sarcasmo.", "É uma pergunta que não espera resposta. Ninguém escreveria isso no trabalho, e daí vem a graça.", 1], ["Não: é um pedido educado.", "Pedido educado seria Could you read it again, please?"]] }] },
      { id: "nobody", cena: { cor: "#7a6b3f", humor: "bravo", itens: [["🔨", 252, 120, 58], ["⏰", 54, 132, 48]] }, topo: "Nobody:\nAbsolutely nobody:", base: "My neighbor at 7 a.m. on a Sunday: *starts drilling*", fala: "Nobody. Absolutely nobody. My neighbor at seven a.m. on a Sunday: starts drilling.",
        tr: "Ninguém: / Absolutamente ninguém: / Quem mora ao lado, às 7h de domingo: *começa a usar a furadeira*",
        origem: "Neighbor é a grafia dos EUA. No Reino Unido, neighbour. Os asteriscos marcam uma ação, como numa peça de teatro.",
        pergs: [
          { q: "Por que não tem nada depois de “Nobody:”?", ops: [["Porque ninguém disse nada, ou seja, ninguém pediu aquilo.", "O silêncio é a piada: ninguém pediu, e a furadeira veio.", 1], ["Porque o meme está incompleto.", "O vazio é proposital: representa o silêncio."], ["Porque ninguém mora no prédio.", "Alguém mora: my neighbor. Nobody aqui é “ninguém disse nada”."]] },
          { q: "O que incomoda quem fez o meme?", ops: [["O preço da obra.", "O texto não fala de dinheiro. Olhe o horário e o dia."], ["O barulho cedo, num dia de descanso.", "7 a.m. + Sunday + drilling: três pistas.", 1], ["A solidão no domingo.", "Nobody parece tristeza, mas é só o molde do meme. A queixa está na segunda linha."]] }] },
      { id: "test", cena: { cor: "#8c4a5b", humor: "chocado", itens: [["📄", 252, 134, 54], ["✏️", 54, 136, 42]] }, topo: "Teacher: Don’t worry, the test is easy.", base: "The test: “Explain the universe. Give two examples.”",
        tr: "Docente: Calma, a prova é fácil. / A prova: “Explique o universo. Dê dois exemplos.”",
        pergs: [
          { q: "Como é a prova, na verdade?", ops: [["Fácil, como prometido.", "Quem promete é Teacher. A segunda linha mostra a prova, e ela é impossível."], ["Absurdamente difícil.", "Explicar o universo já seria impossível. “Dar dois exemplos” é o toque absurdo.", 1], ["Curta, mas sem sentido em inglês.", "O inglês está perfeito. O absurdo está no pedido."]] },
          { q: "Por que “Give two examples” é engraçado?", ops: [["Porque só existe um universo para dar de exemplo.", "É frase comum de prova num lugar onde ela não cabe.", 1], ["Porque give está no tempo errado.", "Give é imperativo, normal em instrução de prova: Explain, Give, Choose."], ["Porque dois é muito pouco.", "O problema não é a quantidade: não dá para dar exemplos do universo."]] }] },
      { id: "late", cena: { cor: "#2f6f8f", humor: "ironico", itens: [["⌚", 250, 140, 46], ["🏃", 46, 140, 46]] }, topo: "I’m not late.", base: "Everyone else is just very early.",
        tr: "Eu não me atrasei. / O resto do mundo é que chegou cedo demais.",
        pergs: [
          { q: "O que aconteceu de verdade?", ops: [["A pessoa chegou depois de todo mundo.", "Everyone else is early = todo mundo já estava lá. Ou seja: atraso.", 1], ["A pessoa chegou na hora.", "Se fosse on time, ninguém precisaria se explicar. O jeito de falar entrega o atraso."], ["Todo mundo se atrasou.", "Está escrito o contrário: everyone else is very early."]] },
          { q: "Que recurso faz a graça?", ops: [["Um trocadilho com late.", "Late tem um sentido só aqui: com atraso. A graça está na lógica."], ["Uma desculpa que inverte a culpa.", "Quem errou finge que o erro foi das outras pessoas.", 1], ["Um erro de gramática.", "As duas frases estão corretas."]] }] },
      { id: "bank", cena: { cor: "#3d7050", humor: "triste", itens: [["🛒", 248, 136, 56], ["💸", 60, 84, 44]] }, topo: "Went to the supermarket just for milk.", base: "My bank account has left the chat.",
        tr: "Fui ao mercado só para comprar leite. / Minha conta bancária saiu do grupo.",
        pergs: [
          { q: "O que a pessoa comprou, provavelmente?", ops: [["Só leite.", "Just for milk era o plano. A segunda linha mostra que a conta foi embora."], ["Muito mais do que leite.", "O texto não diz, mas o dinheiro sumiu: você deduz. Isso é inferência.", 1], ["Nada: o mercado estava fechado.", "Se não comprou nada, o dinheiro continuaria na conta."]] },
          { q: "“Has left the chat” vem de onde?", ops: [["Do aviso que o aplicativo mostra quando alguém sai de um grupo.", "Virou jeito de dizer que algo sumiu: My motivation has left the chat.", 1], ["De um e-mail do banco.", "Bank está na frase, mas left the chat é o aviso de aplicativo de mensagem."], ["De uma conversa com quem atende no caixa.", "Chat é bate-papo, mas aqui é o grupo de mensagens."]] }] }
    ]
  },

  phrasal: {
    nome: "Phrasal verbs em memes",
    intro: "Phrasal verb é verbo + palavrinha (up, off, out…), e a palavrinha muda o sentido. Complete com os verbos do banco. Cada lacuna é uma palavra, e às vezes o verbo muda de tempo.",
    banco: [["carry on", "seguir em frente"], ["give up", "desistir, abandonar"], ["put off", "adiar"], ["log off", "sair do sistema"], ["run out of", "ficar sem"], ["go off", "tocar (alarme)"], ["break down", "quebrar; desabar"], ["figure out", "descobrir, entender"], ["show up", "aparecer, chegar"], ["look forward to", "esperar com vontade"]],
    memes: [
      { id: "carry", cena: { cor: "#b3322c", humor: "sorriso", itens: [["👑", 160, 40, 46]] }, frase: "KEEP CALM AND ___ ___", resp: ["carry", "on"], tr: "Mantenha a calma e siga em frente.",
        dicas: { carries: "Depois de and vem outro imperativo, como keep: verbo na base, sem -s.", go: "Go on também é continuar, mas o cartaz usa outro verbo do banco.", carrying: "Keep calm é uma ordem. A segunda ordem também fica na base: carry.", up: "Carry up seria levar para cima. Para seguir em frente, a palavrinha é on." },
        origem: "Cartaz do governo britânico de 1939, quase não usado na época. Foi redescoberto numa livraria em 2000 e virou meme.", link: D + "culture/slang/keep-calm-and-carry-on" },
      { id: "rick", cena: { cor: "#6b4fa0", humor: "animado", itens: [["🎤", 244, 146, 46], ["🎶", 54, 80, 40]] }, frase: "“Click here for free concert tickets!” Never gonna ___ you ___.", resp: ["give", "up"], tr: "“Clique aqui para ganhar ingressos!” Nunca vou desistir de você.",
        dicas: { gave: "Gonna = going to, e pede o verbo na base: give.", giving: "Gonna = going to, e pede o verbo na base: give.", let: "Let you down (decepcionar) também está na música, mas o título usa o verbo do banco que é “desistir”.", in: "Give in é ceder. Desistir de alguém é give someone up." },
        origem: "É o título de uma música de Rick Astley, de 1987. Prometer um link e abrir esse clipe é o rickroll, a pegadinha mais famosa da internet. O you fica no meio: give you up.", link: D + "culture/slang/rickrolling" },
      { id: "putoff", cena: { cor: "#4a7c8c", humor: "cansado", itens: [["🛋️", 252, 146, 58], ["📅", 50, 128, 44]] }, frase: "I was going to stop procrastinating, but I decided to ___ it ___.", resp: ["put", "off"], tr: "Eu ia parar de procrastinar, mas resolvi adiar.",
        dicas: { putting: "Depois de decided to, verbo na base: put.", on: "Put on é vestir. Adiar é put off.", out: "Put out é apagar (fogo). Adiar é put off." }, origem: "Com pronome, o verbo se abre: put it off, e nunca put off it." },
      { id: "logoff", cena: { cor: "#c07a2c", humor: "animado", itens: [["💻", 244, 144, 54], ["🎉", 50, 90, 46]] }, frase: "Friday, 5:59 p.m. Time to ___ ___.", resp: ["log", "off"], aceita: [["log", "out"]], tr: "Sexta, 17h59. Hora de sair do sistema.",
        dicas: { logged: "Time to + verbo na base: log.", in: "Log in é entrar. Às 17h59 de sexta, a ideia é sair.", on: "Log on é entrar. Às 17h59 de sexta, a ideia é sair." }, origem: "Log out também vale para sair de uma conta. Log off dá a ideia de encerrar o dia no computador." },
      { id: "runout", cena: { cor: "#6f4a35", humor: "chocado", itens: [["☕", 250, 142, 50], ["🚨", 52, 82, 42]] }, frase: "We have ___ ___ ___ coffee. This is not a drill.", resp: ["run", "out", "of"], tr: "Ficamos sem café. Isto não é um treinamento.",
        dicas: { ran: "Com have, use o particípio, e o de run é igual à base: run, ran, run.", running: "We have + particípio: we have run. Running iria com we are.", off: "Run off é sair correndo. Ficar sem algo é run out of." }, origem: "This is not a drill (“não é um treinamento”) é frase de alarme de verdade. No meme, serve para exagerar." },
      { id: "goff", cena: { cor: "#35518a", humor: "cansado", itens: [["⏰", 248, 136, 54], ["💤", 62, 70, 40]] }, frase: "My alarm ___ ___ at six. I didn’t.", resp: ["went", "off"], tr: "Meu despertador tocou às seis. Eu não.",
        dicas: { go: "A segunda frase diz didn’t: é passado. O passado de go é went.", goes: "A segunda frase diz didn’t: é passado. O passado de go é went.", gone: "Gone é particípio e precisa de have ou had. Aqui é passado simples: went.", going: "Passado simples: went.", on: "Go on é continuar. Alarme que toca: go off." }, origem: "Parece ao contrário, mas alarme que toca é go off. Desligar é turn off." },
      { id: "bdown", cena: { cor: "#7b3f4c", humor: "triste", itens: [["🚗", 250, 142, 58], ["💨", 268, 104, 34]] }, frase: "My car ___ ___ this morning. So did I.", resp: ["broke", "down"], tr: "Meu carro quebrou hoje de manhã. Eu também (desabei).",
        dicas: { break: "So did I mostra que é passado: broke.", broken: "Broken é particípio e precisa de have ou had. Aqui é passado simples: broke.", breaks: "So did I mostra que é passado: broke.", up: "Break up é terminar um namoro. Carro que pifa: break down." }, origem: "É trocadilho: break down vale para máquina que pifa e para gente que desaba em choro." },
      { id: "figure", cena: { cor: "#4c6b45", humor: "ironico", itens: [["🖨️", 248, 138, 60], ["💡", 56, 76, 42]] }, frase: "I finally ___ ___ how the office printer works. Just kidding.", resp: ["figured", "out"], tr: "Finalmente entendi como funciona a impressora do escritório. Brincadeira.",
        dicas: { figure: "Finally conta algo que já aconteceu: passado, com -d.", figuring: "Finally conta algo que já aconteceu: passado simples, figured.", up: "Descobrir, entender: figure out." }, origem: "Figure out é descobrir pensando. Just kidding (jk nas mensagens) = brincadeira." },
      { id: "showup", cena: { cor: "#94632d", humor: "surpreso", itens: [["🕘", 52, 84, 42], ["🏆", 250, 138, 52]] }, frase: "I ___ ___ on time once. Nobody recognized me.", resp: ["showed", "up"], tr: "Uma vez eu cheguei na hora. Ninguém me reconheceu.",
        dicas: { show: "Once (uma vez) e recognized mostram passado: showed.", shown: "Shown é particípio e precisa de have ou had. Passado simples: showed.", shows: "Once (uma vez) e recognized mostram passado: showed.", off: "Show off é se exibir. Aparecer, chegar: show up." }, origem: "On time é na hora marcada. In time é a tempo, antes que seja tarde." },
      { id: "look", cena: { cor: "#2e7a78", humor: "sorriso", itens: [["🏖️", 252, 132, 58], ["📆", 50, 134, 44]] }, frase: "I’m already ___ ___ ___ the weekend. It’s Monday morning.", resp: ["looking", "forward", "to"], tr: "Já estou esperando ansiosamente o fim de semana. É segunda de manhã.",
        dicas: { look: "Depois de I’m already, o verbo vai com -ing: looking.", looked: "Depois de I’m already, o verbo vai com -ing: looking.", foward: "Quase: é forward, com r depois do o.", for: "Look for é procurar. Esperar com vontade é look forward to." }, origem: "Em e-mail: I look forward to hearing from you. Depois desse to vem substantivo ou -ing." }
    ],
    titulo2: "Onde vai o it?",
    intro2: "Alguns phrasal verbs se abrem e o pronome fica no meio. Outros não se separam nunca. Escolha a forma certa.",
    perguntas: [
      { id: "p1", q: "The report? I’ll…", ops: [["put it off", "Put off se separa, e o pronome vai no meio.", 1], ["put off it", "Com pronome (it, them), put off precisa se abrir: put it off. Com substantivo valem as duas: put off the report, put the report off."]] },
      { id: "p2", q: "This puzzle is hard, but I’ll…", ops: [["figure out it", "Com pronome, figure out precisa se abrir: figure it out."], ["figure it out", "Isso: verbo + it + out. We’ll figure it out é ótima frase de trabalho.", 1]] },
      { id: "p3", q: "The coffee? We…", ops: [["ran out of it", "Run out of não se separa: o it vem depois do of.", 1], ["ran it out of", "Run out of tem três partes e anda sempre em bloco: ran out of it."]] },
      { id: "p4", q: "The party is on Saturday. I’m…", ops: [["looking it forward to", "Look forward to tem três partes e não se separa: looking forward to it."], ["looking forward to it", "Look forward to anda em bloco, e o it vem no fim.", 1]] },
      { id: "p5", q: "The alarm is so loud! Please…", ops: [["turn it off", "Turn off se separa: turn it off, turn it on, turn it up, turn it down.", 1], ["turn off it", "Com pronome, turn off precisa se abrir: turn it off. Com substantivo valem as duas: turn off the alarm, turn the alarm off."]] }
    ]
  },

  trocadilhos: {
    nome: "Trocadilhos e spelling",
    intro: "Muitos memes brincam com palavras de som igual e escrita diferente. A dica é ler em voz alta, ou tocar em Ouvir: o ouvido pega o que o olho perde.",
    memes: [
      { id: "tired", cena: { cor: "#3a7d72", humor: "cansado", itens: [["🚲", 250, 140, 66]] }, topo: "Why did the bicycle fall over?", base: "Because it was two tired!",
        tr: "Por que a bicicleta caiu? Porque estava cansada demais (too tired) / tinha dois pneus (two-tired).",
        q: "Qual é o jogo de palavras?", ops: [["two tired soa como too tired (cansada demais)", "Two e too têm o mesmo som. E tire também é pneu: bicicleta tem dois.", 1], ["tired soa como tried (tentou)", "Tired soa TÁI-ãrd e tried soa TRÁID: não são iguais. Preste atenção no two."], ["fall soa como full (cheia)", "São sons diferentes, e a piada está na resposta, não na pergunta."]] },
      { id: "gravity", cena: { cor: "#4b4a86", humor: "animado", itens: [["📖", 252, 112, 56], ["✨", 60, 74, 36], ["🪐", 56, 142, 44]] }, topo: "I’m reading a book about anti-gravity.", base: "It’s impossible to put down.",
        tr: "Estou lendo um livro sobre antigravidade. É impossível largar / pôr no chão.",
        q: "Put down tem dois sentidos aqui. Quais?", ops: [["pôr no chão e parar de ler", "I can’t put this book down é elogio: não consigo parar de ler.", 1], ["adiar e cancelar", "Adiar é put off e cancelar é call off. Aqui a palavrinha é down."], ["comprar e vender", "Nada na frase fala de compra. Pense: o que a antigravidade impede?"]] },
      { id: "fsh", cena: { cor: "#2b6c99", humor: "surpreso", itens: [["🐟", 252, 138, 60], ["🫧", 60, 100, 40]] }, topo: "What do you call a fish with no eyes?", base: "Fsh.", fala: "What do you call a fish with no eyes? Fffsh.",
        tr: "Como se chama um peixe sem olhos? “Fsh” (peixe sem a letra i).",
        q: "Por que a resposta é “Fsh”?", ops: [["Porque no eyes soa como no i’s: sem a letra i", "Eye e a letra I têm o mesmo som. Tire o i de fish e sobra fsh.", 1], ["Porque é o som do peixe na água", "Parece, mas olhe a escrita: que letra sumiu de fish?"], ["Porque fsh é a abreviação de fish", "Não existe essa abreviação. A letra que falta é a pista."]] },
      { id: "nacho", cena: { cor: "#c28a1f", humor: "desconfiado", itens: [["🧀", 252, 138, 58]] }, topo: "What do you call cheese that isn’t yours?", base: "Nacho cheese!",
        tr: "Como se chama um queijo que não é seu? Queijo de nacho (= não é seu queijo).",
        q: "Nacho soa como o quê?", ops: [["not your", "Em not your, falado rápido, o t + y soa tch: fica quase igual a nacho.", 1], ["natural", "O começo é parecido, mas a pergunta fala de um queijo que isn’t yours."], ["no charge (de graça)", "Queijo de graça seria outra piada. A pista é isn’t yours."]] },
      { id: "banker", cena: { cor: "#4f6d3a", humor: "serio", itens: [["🏦", 252, 132, 58], ["📉", 52, 128, 46]] }, topo: "I used to be a banker,", base: "but I lost interest.",
        tr: "Eu trabalhava em banco, mas perdi o interesse / os juros.",
        q: "Que palavra tem dois sentidos?", ops: [["interest: interesse e juros", "Num banco, interest são os juros. Interest rate é a taxa de juros.", 1], ["used: usado e costumava", "Used tem mesmo esses sentidos, mas aqui used to be só diz “eu era”. A piada está no fim."], ["lost: perdido e último", "Último é last, e não lost."]] },
      { id: "alpaca", cena: { cor: "#a8596b", humor: "sorriso", itens: [["🦙", 250, 134, 62], ["🧳", 54, 140, 48]] }, topo: "Vacation starts tomorrow!", base: "Alpaca my bags.",
        tr: "As férias começam amanhã! Vou fazer as malas (I’ll pack a…).",
        q: "Alpaca está no lugar de quê?", ops: [["I’ll pack", "I’ll pack my bags = vou fazer as malas. Dito rápido, I’ll pack a… vira alpaca.", 1], ["I like", "Precisa combinar com my bags e com férias: o que se faz com as malas?"], ["All back", "Back lembra pack, mas a frase precisa de sujeito e verbo: I’ll pack."]] },
      { id: "seas", cena: { cor: "#1f7f9c", humor: "animado", itens: [["🌊", 252, 142, 60], ["☀️", 54, 64, 46]] }, topo: "Good morning, beach!", base: "Seas the day!",
        tr: "Bom dia, praia! Aproveite o dia (seize the day).",
        q: "Qual é a frase original?", ops: [["Seize the day (aproveite o dia)", "Seas (mares) e seize (agarrar) têm o mesmo som: síiz. É a versão inglesa do carpe diem.", 1], ["Sees the day (vê o dia)", "O som é o mesmo, mas a expressão que existe é “aproveite o dia”."], ["Size the day (meça o dia)", "Size soa SÁIZ, com ai, e seas soa SÍIZ."]] },
      { id: "flies", cena: { cor: "#8b6b2e", humor: "confuso", itens: [["🏹", 52, 126, 46], ["🍌", 252, 144, 50], ["🪰", 252, 102, 26], ["🪰", 232, 96, 22]] }, topo: "Time flies like an arrow.", base: "Fruit flies like a banana.",
        tr: "O tempo voa como uma flecha. As moscas-das-frutas gostam de banana.",
        q: "O que muda de uma frase para a outra?", ops: [["flies e like mudam de função", "Na primeira, flies = voa e like = como. Na segunda, fruit flies = moscas-das-frutas e like = gostam de.", 1], ["só a fruta", "Tente traduzir a segunda igual à primeira: “fruta voa como uma banana”. Não funciona, então a estrutura mudou."], ["a segunda está errada", "Está certa: fruit flies é o sujeito, e like é o verbo gostar."]] },
      { id: "stonks", cena: { cor: "#234e78", humor: "ironico", itens: [["📈", 252, 116, 66]] }, topo: "Bought a coffee for $5. Found $6 in my old jacket.", base: "STONKS", fala: "Bought a coffee for five dollars. Found six dollars in my old jacket. Stonks.",
        tr: "Comprei um café de US$ 5. Achei US$ 6 na minha jaqueta velha. / “Assões” (ações, escrito errado).",
        origem: "O erro de spelling faz parte da piada: quem escreve assim finge entender de dinheiro.", link: D + "culture/memes/stonks",
        q: "Stonks é a escrita errada, de propósito, de qual palavra?", ops: [["stocks (ações da bolsa)", "Escrever errado é fingir ser especialista sem ser.", 1], ["stones (pedras)", "Olhe o gráfico subindo: o assunto é dinheiro."], ["stinks (cheira mal)", "Muda a vogal e o sentido. O gráfico subindo é a pista: bolsa de valores."]] },
      { id: "grandma", cena: { cor: "#9a4d3c", humor: "chocado", itens: [["👵", 252, 130, 56], ["🍽️", 54, 138, 46]] }, topo: "Let’s eat Grandma!\nLet’s eat, Grandma!", base: "Commas save lives.", fala: "Let's eat Grandma! Let's eat, Grandma! Commas save lives.",
        tr: "Vamos comer a vovó! / Vamos comer, vovó! / Vírgulas salvam vidas.",
        q: "O que a vírgula muda?", ops: [["Com vírgula, a gente fala com a vovó. Sem vírgula, ela vira o prato.", "A vírgula separa a pessoa com quem você fala: Let’s go, Ana. Thanks, everyone.", 1], ["Nada: é só estilo.", "Compare: sem a vírgula, Grandma é o objeto de eat, ou seja, a comida."], ["Com vírgula, a frase vira pergunta.", "Pergunta teria ponto de interrogação: Shall we eat, Grandma?"]] }
    ],
    titulo2: "Conserte o comentário",
    intro2: "Estes comentários têm os erros de spelling mais comuns da internet, que até nativos cometem. Reescreva só a palavra destacada.",
    consertos: [
      { id: "c1", antes: "“Thank you!” “", errada: "Your", depois: " welcome!”", resp: ["you're", "you are"], por: "You’re = you are. Your é “seu, sua”. Teste: dá para trocar por you are? Então é you’re.", tr: "“Obrigado, obrigada!” “De nada!”" },
      { id: "c2", antes: "OMG, I love ", errada: "you're", depois: " cat!", resp: ["your"], por: "O gato é da pessoa: your. Teste: I love you are cat não funciona.", tr: "Ai, amei o seu gato!" },
      { id: "c3", antes: "Look at those penguins. ", errada: "Their", depois: " so cute.", resp: ["they're", "they are"], por: "They’re = they are. Their é “deles, delas”, e there é “lá”.", tr: "Olha aqueles pinguins. São tão fofos." },
      { id: "c4", antes: "My dog is afraid of ", errada: "it's", depois: " own tail.", resp: ["its"], por: "Its, sem apóstrofo, é posse. It’s = it is ou it has. (Para bicho de estimação, his ou her também é comum.)", aceita: ["his", "her"], tr: "Meu cachorro tem medo do próprio rabo." },
      { id: "c5", antes: "Coffee is better ", errada: "then", depois: " tea. Fight me.", resp: ["than"], por: "Comparação pede than. Then é “então, depois”. Fight me é brincadeira: “pode discordar”.", tr: "Café é melhor do que chá. Quero ver discordar." },
      { id: "c6", antes: "I’m ", errada: "to", depois: " tired to be an adult today.", resp: ["too"], por: "Too = demais (ou também). To vai antes de verbo ou de destino: to be, to work.", tr: "Tenho cansaço demais para ser gente grande hoje." },
      { id: "c7", antes: "Don’t ", errada: "loose", depois: " your keys again!", resp: ["lose"], por: "Lose (lúuz) é perder. Loose (lúus) é frouxo, solto.", tr: "Não vá perder as chaves de novo!" }
    ]
  }
};

// Moldes para "Crie o seu meme": texto pronto que a pessoa troca pelo próprio.
export const MOLDES = [
  { nome: "This is fine", topo: "Two exams tomorrow. I haven’t started.", base: "THIS IS FINE.", dica: "Em cima, os problemas. Embaixo, a calma irônica.", cena: { cor: "#c9642b", humor: "sorriso", itens: [["🔥", 36, 128, 58], ["🔥", 268, 118, 66]] } },
  { nome: "One does not simply", topo: "ONE DOES NOT SIMPLY", base: "WATCH ONLY ONE EPISODE", dica: "Embaixo, verbo na base: watch, eat, learn.", cena: { cor: "#5b5f8c", humor: "serio", itens: [["👌", 58, 130, 46]] } },
  { nome: "Not sure if… or just…", topo: "NOT SURE IF IT’S HOT", base: "OR JUST DECEMBER IN BRAZIL", dica: "Duas explicações para a mesma coisa.", cena: { cor: "#b0483f", humor: "desconfiado", itens: [["❓", 254, 74, 44]] } },
  { nome: "Me at… / Me at…", topo: "Me at 7 a.m.: I’ll go to the gym after work.", base: "Me at 7 p.m.: Hello, sofa.", dica: "O plano em cima, a realidade embaixo.", cena: { cor: "#27365e", humor: "cansado", itens: [["🌙", 40, 58, 40], ["🛋️", 254, 146, 56]] } },
  { nome: "…has left the chat", topo: "Someone said “quick meeting.”", base: "My motivation has left the chat.", dica: "O que sumiu? Motivation, money, energy…", cena: { cor: "#3d7050", humor: "triste", itens: [["👋", 252, 120, 50]] } }
];
