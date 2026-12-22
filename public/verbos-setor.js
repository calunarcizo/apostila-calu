// Verbos comuns de cada setor, usados junto com os verbos gerais em todas as unidades de gramática.
// Cada tema tem 18 verbos em dois grupos de 9 (A e B). As unidades alternam os grupos, para que a
// mesma pessoa veja verbos diferentes de uma unidade para a outra.
// Formato: "verbo | tradução | complemento". O complemento precisa fazer sentido com she/he e em todos os tempos.
// Script comum (sem módulo): as unidades são scripts comuns e usam `VerbosSetor` ao montar a página.
const VerbosSetor = (() => {
  const DADOS = {
    geral: {
      A: ["wake|acordar (alguém)|the children", "cook|cozinhar|dinner", "clean|limpar|the house", "call|ligar para|a friend", "buy|comprar|some bread", "drive|dirigir|to work", "read|ler|the news", "lose|perder|the keys", "watch|assistir a|a movie"],
      B: ["wear|vestir, usar (roupa)|a jacket", "bring|trazer|some food", "send|enviar|a message", "drink|beber|some water", "run|correr|in the park", "write|escrever|a note", "wash|lavar|the dishes", "meet|encontrar (pessoas)|some friends", "open|abrir|the window"],
    },
    porto: {
      A: ["load|carregar (o navio, o caminhão)|the container", "unload|descarregar|the ship", "move|mover|the cargo", "check|conferir|the documents", "lift|içar, levantar|the cargo", "drive|dirigir|the truck", "hold|reter, segurar|the shipment", "weigh|pesar|the truck", "keep|guardar, manter|the receipt"],
      B: ["store|armazenar|the goods", "ship|despachar|the order", "track|rastrear|the container", "pack|embalar|the boxes", "deliver|entregar|the cargo", "seal|lacrar|the container", "send|enviar|the report", "inspect|inspecionar|the cargo", "sign|assinar|the delivery form"],
    },
    saude: {
      A: ["examine|examinar|the patient", "treat|tratar|the infection", "prescribe|receitar|the medicine", "clean|limpar|the wound", "give|dar, aplicar|the injection", "draw|tirar (sangue)|some blood", "remove|remover, extrair|the tooth", "explain|explicar|the procedure", "schedule|agendar|the appointment"],
      B: ["diagnose|diagnosticar|the problem", "monitor|monitorar|the patient", "measure|medir|the blood pressure", "wear|usar (luvas, máscara)|a mask", "choose|escolher|the treatment", "wash|lavar|the instruments", "fill|obturar, preencher|the tooth", "rinse|enxaguar|the wound", "put|colocar|a bandage on the cut"],
    },
    terceiro: {
      A: ["raise|arrecadar|some money", "support|apoiar|the community", "organize|organizar|the event", "lead|liderar|the project", "write|escrever|the proposal", "teach|ensinar|the children", "donate|doar|some clothes", "train|capacitar|the volunteers", "plan|planejar|the campaign"],
      B: ["fund|financiar|the project", "build|construir|a partnership", "seek|buscar|new partners", "hold|realizar (um evento)|a workshop", "report|relatar|the results", "welcome|acolher|the families", "distribute|distribuir|the food", "manage|administrar, gerir|the budget", "involve|envolver|the residents"],
    },
    viagem: {
      A: ["book|reservar|the room", "pack|arrumar (a mala)|the suitcase", "cancel|cancelar|the reservation", "catch|pegar (transporte)|the train", "fly|viajar de avião|to Lisbon", "rent|alugar|the car", "show|mostrar|the passport", "lose|perder|the ticket", "find|encontrar|the hotel"],
      B: ["greet|cumprimentar, receber|the guests", "clean|limpar|the room", "serve|servir|breakfast", "leave|deixar|the keys at the desk", "carry|carregar (a bagagem)|the bags", "change|mudar, trocar|the date", "recommend|recomendar|a restaurant", "confirm|confirmar|the booking", "visit|visitar|the museum"],
    },
    tecnologia: {
      A: ["write|escrever|the code", "build|construir, desenvolver|the app", "test|testar|the new feature", "run|executar, rodar|the script", "fix|consertar, corrigir|the bug", "install|instalar|the software", "update|atualizar|the system", "find|encontrar|the error", "share|compartilhar|the screen"],
      B: ["delete|apagar|the file", "download|baixar|the report", "upload|subir (um arquivo)|the photos", "design|projetar|the interface", "deploy|colocar no ar|the new version", "send|enviar|the link", "set|definir, configurar|the password", "debug|depurar|the code", "save|salvar|the file"],
    },
    academico: {
      A: ["read|ler|the article", "write|escrever|the thesis", "cite|citar|the author", "analyze|analisar|the data", "choose|escolher|the topic", "compare|comparar|the results", "collect|coletar|the data", "find|encontrar, descobrir|a new source", "present|apresentar|the paper"],
      B: ["publish|publicar|the article", "draw|tirar (conclusões)|some conclusions", "review|revisar|the chapter", "submit|submeter|the abstract", "summarize|resumir|the text", "teach|ensinar, dar aula de|a course", "interview|entrevistar|the participants", "discuss|discutir|the findings", "define|definir|the concept"],
    },
    comex: {
      A: ["export|exportar|coffee", "import|importar|machines", "buy|comprar|raw materials", "sell|vender|the products", "negotiate|negociar|the price", "sign|assinar|the contract", "ship|despachar|the order", "quote|cotar, orçar|the freight", "win|ganhar, conquistar|a new client"],
      B: ["clear|desembaraçar, liberar|the cargo", "declare|declarar|the goods", "send|enviar|the invoice", "calculate|calcular|the taxes", "choose|escolher|the supplier", "meet|encontrar-se com|the buyer", "insure|fazer seguro de|the shipment", "issue|emitir|the certificate", "cut|cortar, reduzir|the costs"],
    },
    atendimento: {
      A: ["answer|atender, responder|the phone", "solve|resolver|the problem", "apologize|pedir desculpas|for the delay", "listen|escutar|to the customer", "tell|contar, avisar|the manager", "give|dar|a refund", "transfer|transferir|the call", "thank|agradecer|the customer", "keep|cumprir, manter|the promise"],
      B: ["describe|descrever|the experience", "bring|trazer|the résumé", "lead|liderar|the team", "hire|contratar|a new employee", "ask|perguntar|a question", "wear|vestir|a suit", "complain|reclamar|about the service", "improve|melhorar|the process", "offer|oferecer|a discount"],
    },
    clima: {
      A: ["plant|plantar|some trees", "protect|proteger|the forest", "measure|medir|the temperature", "map|mapear|the risk area", "grow|cultivar|vegetables", "burn|queimar|the trash", "save|economizar|water", "reduce|reduzir|the emissions", "build|construir|a shelter"],
      B: ["recycle|reciclar|the plastic", "monitor|monitorar|the river", "warn|alertar|the residents", "evacuate|evacuar|the area", "restore|restaurar, recuperar|the wetland", "cut|cortar|the grass", "rebuild|reconstruir|the house", "pollute|poluir|the lake", "lead|liderar|the protest"],
    },
    cultura: {
      A: ["watch|assistir a|the series", "sing|cantar|the song", "play|tocar (instrumento)|the guitar", "dance|dançar|at the party", "draw|desenhar|the character", "post|postar|the meme", "share|compartilhar|the video", "hear|ouvir|the new song", "win|ganhar, vencer|the award"],
      B: ["release|lançar|the single", "write|escrever, compor|the lyrics", "shoot|filmar|the scene", "direct|dirigir (um filme)|the film", "act|atuar|in the play", "record|gravar|the album", "download|baixar|the episode", "edit|editar|the video", "follow|seguir|the artist"],
    },
    politicas: {
      A: ["approve|aprovar|the budget", "vote|votar|for the bill", "draft|redigir|the bill", "implement|implementar|the program", "spend|gastar|the money", "lead|liderar|the meeting", "cut|cortar|the costs", "evaluate|avaliar|the policy", "propose|propor|the reform"],
      B: ["fund|financiar|the program", "regulate|regulamentar|the market", "set|definir, estabelecer|the goals", "hold|realizar (uma audiência)|a public hearing", "monitor|monitorar|the results", "enforce|fazer cumprir|the law", "consult|consultar|the community", "write|escrever|the report", "withdraw|retirar|the proposal"],
    },
    pilates: {
      A: ["stretch|alongar|the leg muscles", "breathe|respirar|through the nose", "bend|dobrar, flexionar|the knees", "lift|levantar|the arms", "hold|manter, segurar|the position", "relax|relaxar|the shoulders", "teach|dar aula de, ensinar|the class", "massage|massagear|the back", "press|pressionar|the muscle"],
      B: ["roll|rolar|the ball", "stand|ficar em pé|on one leg", "lie|deitar-se|on the mat", "sit|sentar-se|on the table", "strengthen|fortalecer|the core", "correct|corrigir|the posture", "align|alinhar|the spine", "release|soltar, liberar|the tension", "apply|aplicar|the oil"],
    },
  };

  // ---------- formas do verbo: [passados aceitos, particípios aceitos]
  const IRREG = {
    bend: "bent bent", bring: "brought brought", build: "built built", burn: "burned/burnt burned/burnt", buy: "bought bought", catch: "caught caught",
    choose: "chose chosen", cut: "cut cut", draw: "drew drawn", drink: "drank drunk", drive: "drove driven", find: "found found", fly: "flew flown",
    give: "gave given", grow: "grew grown", hear: "heard heard", hold: "held held", keep: "kept kept", lead: "led led", leave: "left left",
    lie: "lay lain", lose: "lost lost", meet: "met met", put: "put put", read: "read read", rebuild: "rebuilt rebuilt", run: "ran run",
    seek: "sought sought", sell: "sold sold", send: "sent sent", set: "set set", shoot: "shot shot", show: "showed shown/showed", sing: "sang sung",
    sit: "sat sat", spend: "spent spent", stand: "stood stood", teach: "taught taught", tell: "told told", wake: "woke woken", wear: "wore worn",
    win: "won won", withdraw: "withdrew withdrawn", write: "wrote written",
  };
  const DOBRA = new Set(["ship", "plan", "map", "submit", "transfer", "debug", "run", "cut", "put", "set", "sit", "win"]);
  const DOBRA_UK = new Set(["cancel"]); // canceled (EUA) e cancelled (Reino Unido)
  const dobra = b => b + b.slice(-1);
  const comS = b => /(ch|sh|x|ss|z|o)$/.test(b) ? b + "es" : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + "ies" : b + "s";
  const comEd = b => DOBRA.has(b) ? [dobra(b) + "ed"] : DOBRA_UK.has(b) ? [b + "ed", dobra(b) + "ed"] : /e$/.test(b) ? [b + "d"] : /[^aeiou]y$/.test(b) ? [b.slice(0, -1) + "ied"] : [b + "ed"];
  const comIng = b => b === "lie" ? ["lying"] : DOBRA.has(b) ? [dobra(b) + "ing"] : DOBRA_UK.has(b) ? [b + "ing", dobra(b) + "ing"] : /[^e]e$/.test(b) ? [b.slice(0, -1) + "ing"] : [b + "ing"];
  // analyze/analyse, organize/organise...: as duas grafias contam como certas
  const grafias = l => l.flatMap(w => /(organi|summari|apologi|analy)z/.test(w) ? [w, w.replace("z", "s")] : [w]);
  function formas(b) {
    const irr = IRREG[b] && IRREG[b].split(" ").map(x => x.split("/"));
    return { s: grafias([comS(b)]), past: irr ? irr[0] : grafias(comEd(b)), pp: irr ? irr[1] : grafias(comEd(b)), ing: grafias(comIng(b)), irr: !!irr };
  }

  // ---------- como cada unidade usa os verbos
  const PLANO = [0, 1, 1, 0, 1, 0, 0, 1, 0]; // unidade 3: 0 = will, 1 = going to
  const DO_IRR = (b, f) => f.irr ? `${b} é irregular: ${b}, ${f.past.join(" ou ")}, ${f.pp.join(" ou ")}.` : "";
  const REGRA_ED = (b, certo) => DOBRA.has(b) || DOBRA_UK.has(b) ? `${b} dobra a última letra: ${certo.join(" ou ")}.` : /[^aeiou]y$/.test(b) ? `${b} troca o y por -ied: ${certo[0]}.` : /e$/.test(b) ? `${b} já termina em e: só entra o -d (${certo[0]}).` : `${b} é regular: ${b} + -ed.`;
  const UNIDADES = {
    u1: {
      grupo: "A", instrucao: "Complete com o verbo entre parênteses. Com he e she, ele leva -s.",
      item: (v, f, i) => ({ q: `${pessoa(i)} usually ___ (${v.b}) ${v.c}.`, ans: f.s }),
      dica: (v, f, val) => /(ch|sh|x|ss|z|o)$/.test(v.b) ? `${v.b}: depois desse som entra -es (${f.s[0]}).` : /[^aeiou]y$/.test(v.b) ? `${v.b} troca o y por -ies: ${f.s[0]}.` : val === v.b ? `${v.b}: com he e she falta o -s.` : `${v.b}: com he e she é só pôr o -s no final.`,
    },
    u3: {
      grupo: "B", instrucao: "Escreva só will ou going to. Olhe se a decisão é de agora ou se o plano já existia.",
      item: (v, f, i) => PLANO[i] ? { q: `Already planned: I'm ___ ${v.b} ${v.c}.`, ans: ["going to", "gonna"], plano: true } : { q: `Deciding now: I ___ ${v.b} ${v.c}.`, ans: ["will", "'ll"] },
      dica: (v, f, val, it) => it.plano ? `${v.b}: o plano já existia e a frase já tem o I'm, então é going to.` : `${v.b}: a decisão é na hora, então é will.`,
    },
    u4: {
      grupo: "A", instrucao: "Complete com o passado do verbo entre parênteses. Tem regular (-ed) e irregular.",
      item: (v, f, i) => ({ q: `Yesterday ${pessoa(i).toLowerCase()} ___ (${v.b}) ${v.c}.`, ans: f.past }),
      dica: (v, f, val) => f.irr ? DO_IRR(v.b, f) + (f.pp.includes(val) ? " Aqui é a 2ª forma." : "") : REGRA_ED(v.b, f.past),
    },
    u4b: {
      grupo: "B", instrucao: "Complete com a forma -ing do verbo entre parênteses.",
      item: (v, f, i) => ({ q: `${pessoa(i)} was ___ (${v.b}) ${v.c} when I called.`, ans: f.ing }),
      dica: (v, f, val) => val === v.b ? `${v.b}: depois de was falta o -ing.` : v.b === "lie" ? "lie troca o ie por y: lying." : DOBRA.has(v.b) || DOBRA_UK.has(v.b) ? `${v.b} dobra a última letra: ${f.ing.join(" ou ")}.` : /[^e]e$/.test(v.b) ? `${v.b} perde o e: ${f.ing[0]}.` : `${v.b}: é só pôr -ing no final.`,
    },
    u5: {
      grupo: "A", instrucao: "Complete com o particípio (a 3ª forma) do verbo entre parênteses.",
      item: (v, f, i) => ({ q: `${pessoa(i)} has already ___ (${v.b}) ${v.c}.`, ans: f.pp }), dica: dicaPp,
    },
    u6: {
      grupo: "B", instrucao: "Complete com o particípio (a 3ª forma) do verbo entre parênteses.",
      item: (v, f, i) => ({ q: `${pessoa(i)} had ___ (${v.b}) ${v.c} before I arrived.`, ans: f.pp }), dica: dicaPp,
    },
  };
  function pessoa(i) { return i % 2 ? "He" : "She"; }
  function dicaPp(v, f, val) { return f.irr ? DO_IRR(v.b, f) + (f.past.includes(val) ? " Depois de have, has e had vem a 3ª forma." : "") : REGRA_ED(v.b, f.pp); }

  const ler = s => { const [b, t, c] = s.split("|"); return { b, t, c }; };
  const tema = t => DADOS[t] || DADOS.geral;
  // Os 18 verbos do tema, no formato do jogo de ligar: [verbo, tradução, forma com she].
  const paraJogo = t => [...tema(t).A, ...tema(t).B].map(ler).map(v => [v.b, v.t, formas(v.b).s[0]]);
  // 9 frases da unidade. Verbo que já está na lista geral da unidade fica de fora e entra outro do tema.
  function frases(unidade, t, jaVistos = []) {
    const u = UNIDADES[unidade], d = tema(t), outro = u.grupo === "A" ? "B" : "A";
    return [...d[u.grupo], ...d[outro]].map(ler).filter(v => !jaVistos.includes(v.b)).slice(0, 9).map((v, i) => { const f = formas(v.b); return { ...v, f, ...u.item(v, f, i) }; });
  }

  // ---------- bloco dentro do passo 3
  // Devolve quantos itens entram na conta da unidade. Quem já tinha concluído o tema antes deste bloco
  // existir mantém a nota: as frases aparecem como treino, sem mudar o total.
  function montar({ unidade, tema: t, rotulo, base, totalBase, salvo }) {
    const u = UNIDADES[unidade], lista = frases(unidade, t, base);
    const certos = Object.values((salvo && salvo.results) || {}).filter(Boolean).length;
    const conta = !(salvo && salvo.total === totalBase && certos / totalBase >= 0.6);
    const sec = document.querySelector('[data-ex="F"]');
    sec.querySelector(".vsetor")?.remove();
    const cx = el("div", "vsetor");
    const h = el("h3", null, t === "geral" ? "Mais verbos do dia a dia" : "Verbos do setor: " + rotulo);
    const grade = el("div", "vs-grade"), linha = el("div", "row"), fb = el("span", "fb"), bt = el("button", "btn", `Conferir os ${lista.length}`);
    fb.setAttribute("aria-live", "polite"); bt.type = "button";
    lista.forEach((it, i) => {
      const d = el("div", "vs-item"), id = "setor-" + i, lab = el("label"), [antes, depois] = it.q.split("___");
      lab.htmlFor = id; lab.append(antes, el("b", null, "___"), depois);
      const inp = el("input"); inp.type = "text"; inp.id = id; inp.autocomplete = "off"; inp.spellcheck = false; inp.setAttribute("autocapitalize", "off");
      d.append(lab, el("small", "muted", `${it.b} = ${it.t}`), inp); grade.appendChild(d);
    });
    bt.onclick = () => {
      let certas = 0, feitas = 0; const dicas = [];
      lista.forEach((it, i) => {
        const inp = document.getElementById("setor-" + i), val = norm(inp.value);
        if (!val) { inp.classList.remove("right", "wrong"); return; }
        feitas++;
        const ok = it.ans.includes(val);
        inp.classList.toggle("right", ok); inp.classList.toggle("wrong", !ok);
        if (ok) certas++; else dicas.push(u.dica(it, it.f, val, it));
        if (conta) mark("S" + i, ok);
      });
      fb.className = "fb " + (certas === lista.length ? "ok" : "no");
      fb.textContent = !feitas ? "Preencha algumas frases primeiro." : certas === lista.length ? `As ${certas} certas. Excelente.` : `${certas} de ${lista.length} certas. ${dicas.slice(0, 4).join(" ")}`;
    };
    linha.append(fb, bt);
    cx.append(h, el("p", "muted", u.instrucao), grade, linha);
    sec.appendChild(cx);
    return conta ? lista.length : 0;
  }

  const css = document.createElement("style");
  css.textContent = `.vsetor { margin-top: 22px; padding-top: 16px; border-top: 1px solid var(--line); }
.vsetor h3 { margin: 0 0 4px; }
.vsetor > p { margin: 0 0 12px; }
.vsetor .row { margin-top: 12px; }
.vs-grade { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: 8px; }
.vs-item { border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; display: grid; gap: 6px; align-content: space-between; min-width: 0; }
.vs-item label { overflow-wrap: anywhere; }
.vs-item input { width: 100%; padding: 6px 8px; }`;
  document.head.appendChild(css);

  return { DADOS, UNIDADES, formas, paraJogo, frases, montar };
})();
