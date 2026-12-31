# Apostila de Calú

App de prática de inglês para estudantes de Calú: trilha por níveis, unidades em 11 temas, trilha de leitura para mestrado e índice remissivo.

## Estado atual (etapa 1)

Cópia fiel do app que estava publicado como artifact no claude.ai, agora como site próprio. O progresso ainda fica no navegador (`localStorage`). As próximas etapas trazem login, sincronização e memória pedagógica com Supabase.

A correção da escrita por IA não aparece fora do claude.ai: o botão só surge quando a IA está disponível. Ela volta na etapa 8, por uma função no servidor.

## Site público (alunas e alunos)

O site é publicado no GitHub Pages a cada push na `main` (`.github/workflows/pages.yml`), em
`https://calunarcizo.github.io/apostila-calu/`. Quem estuda abre o link direto, sem conta no Claude.
O build (`npm run build`) roda `scripts/versao-publica.mjs`, que troca nomes reais de clientes usados
como exemplo no writing por nomes fictícios. Nada de entrevistas, dados de estudantes ou chaves vai para o site.

## Login com Google

As páginas da apostila só abrem para quem entrou com uma conta Google liberada por Calú.
Abertos para todo mundo: `entrar.html` e o teste de nivelamento.

- `acesso/porteiro.js` roda em cada página: sem sessão do Supabase, manda para `entrar.html`;
  com sessão, pergunta `minha_situacao()` ao Supabase e só abre para `docente` ou `estudante`.
- `docente.html`: Calú cadastra o Gmail de cada estudante, pausa, reativa, remove e manda o link pelo WhatsApp.
- `supabase/acesso.sql`: tabelas `acessos` e `docentes`, regras (RLS) e a função `minha_situacao()`.
- `acesso/config.js`: endereço e chave pública do Supabase. `LOGIN_OBRIGATORIO = false` abre o site sem login.
- A trava é na tela: o site continua estático no GitHub Pages, então quem souber mexer no código ainda acha as páginas.
  Para trava no servidor, ver o PR do Cloudflare.

Teste (Supabase de mentira): `npm run build && NODE_PATH=$(npm root -g) npm run test:login`.

## Progresso no painel

O painel docente mostra, por estudante, os erros mais comuns (com exemplos), o que já sai certo e o que foi treinado.

- `supabase/progresso.sql`: tabelas `respostas` e `progresso` com as regras (cada pessoa grava e lê só o que é seu; docente lê tudo). Rodar uma vez, depois de `acesso.sql`.
- `acesso/registro.js`: carregado pelo porteiro, observa as correções (`.fb.ok` / `.fb.no`) e manda ao Supabase. Sem rede, guarda na fila do navegador. Textos livres não são enviados.
- `acesso/tipos-erro.js`: agrupa os erros em tipos a partir da dica mostrada. `acesso/painel.js`: contas e telas.

Teste: `npm run build && NODE_PATH=$(npm root -g) npm run test:progresso`.

## Rodar localmente

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm run build      # gera dist/
npm run test:e2e   # teste de fumaça das páginas (precisa do Playwright instalado)
```

## Páginas

| Arquivo | Conteúdo |
| --- | --- |
| `index.html` | Página inicial: níveis, tela de cada unidade (`#unidade/u4`), revisão, irregulares, índice (`#indice`) e ajustes |
| `nivelamento.html` | Teste de nivelamento (resultado vai por WhatsApp ou cópia) |
| `u1.html` | Presente simples (Nível 1) |
| `u3.html` | Futuro: will × going to (Nível 2) |
| `u4.html` | Passado simples (Nível 2) |
| `u4b.html` | Passado contínuo (Nível 2) |
| `u5.html` | Present perfect ou passado simples? (Nível 3) |
| `u6.html` | Past perfect (Nível 4) |
| `c1.html` | Condicionais e arrependimentos (Nível 5) |
| `c2.html` | Inversão e ênfase (Nível 6) |
| `terceiro.html` | Trilha do terceiro setor |
| `apresentacao.html` | Apresentação pessoal (speaking) |
| `mestrado.html` | Trilha mestrado (leitura instrumental) |
| `writing.html` | Writing: cold emails |
| `listening.html` | Listening (voz do navegador) |
| `memes.html` | Inglês com memes: frases do dia a dia, interpretação, phrasal verbs, trocadilhos (código em `memes/`) |
| `yoruba.html` | Área pessoal Yorùbá & Nigeria (só conta docente; código em `yoruba/`) |
| `alemao.html` | Workbook pessoal de alemão (só conta docente; código em `alemao/`) |
| `meu-terceiro.html` | Área pessoal de estudos do terceiro setor (só conta docente; código em `meu-terceiro/`) |
| `meu-c2.html` | Área pessoal de C2: quatro habilidades, áreas de trabalho e banco de palavras (só conta docente; código em `meu-c2/`, conteúdo em `meu-c2/dados.js`; teste `npm run test:c2`) |

## Categorias do menu

O menu separa a apostila em Grammar (lista que abre com os tópicos), Listening, Speaking, Reading e Writing, mais Materiais
(glossário pessoal, Para revisar e índice). `layout/habilidades.js` diz o que aparece em cada categoria: para publicar um vídeo,
uma música, um TED Talk, um roteiro ou um PDF, acrescente uma linha em `ATIVIDADES` com habilidade, tipo, nível, assunto e link.
`apresentacao.html` abre inteira ou só com a parte de uma habilidade (`apresentacao.html#listening`), com um progresso só.
O glossário (`layout/glossario.js`) fica em `calu-glossario`, neste navegador. A escolha antiga de trilhas (`calu-trilhas`) não é mais lida.

## Layout com menu lateral

`layout/` guarda o que é comum às páginas: `trilha.js` (lista de unidades, temas e contas de progresso),
`menu.js` (menu lateral; no celular abre pelo botão Menu) e `layout.css`. Por enquanto usam o menu a página inicial
e a `u4.html`. Para levar a outra unidade: carregar `layout.css` e `menu.js` no `<head>`, pôr
`<body class="com-menu" data-unidade="…">` e trocar o cabeçalho para `class="ap-capa"`.
Teste: `npm run build && NODE_PATH=$(npm root -g) npm run test:layout`.

## Trilha do terceiro setor

Cada módulo de `terceiro.html` abre só com a meta, "O que você vai aprender" (`APRENDE`, três linhas por módulo) e as etapas.
A troca de módulo é um dropdown com os módulos do nível da pessoa (`calu-nivel`) e os que ela já começou; o nível seguinte
aparece quando todos os do atual chegam a 60%. Sem nível salvo, vale o do módulo aberto. Módulo novo precisa de uma linha em `APRENDE`.
Teste: `npm run build && NODE_PATH=$(npm root -g) npm run test:terceiro`.

## Trilha de memes

Textos e perguntas em `memes/dados.js`; os desenhos são próprios (`memes/desenho.js`), porque imagens de meme costumam ter dono.
Nada pornográfico, de conteúdo adulto, de violência sexual ou de crimes, e os links externos vão só para páginas
do Dictionary.com já conferidas. Teste: `npm run build && NODE_PATH=$(npm root -g) npm run test:memes`.

## Área pessoal Yorùbá & Nigeria

Separada da apostila de inglês: só a conta docente abre (`data-acesso="docente"`), o link fica só no painel
e o progresso usa uma chave própria (`calu-yo-progresso`). Regras de conteúdo: nenhuma frase em yorùbá é criada
sem texto-fonte validado, diacríticos nunca são retirados e cada afirmação diz se é fato documentado, tradição oral
ou interpretação acadêmica. Teste: `npm run build && NODE_PATH=$(npm root -g) npm run test:yoruba`.

## Workbook pessoal de alemão

Mesma separação: só a conta docente abre, link só no painel, progresso em `calu-de-progresso`. O conteúdo fica em
`alemao/dados/*.json` e o formato está descrito em [`alemao/ESQUEMA.md`](alemao/ESQUEMA.md).
Teste: `npm run build && NODE_PATH=$(npm root -g) npm run test:alemao` (também confere as regras de conteúdo).

## Área pessoal de terceiro setor

Mesma separação: só a conta docente abre, link só no painel, progresso e textos em `calu-terceiro-progresso`, neste navegador.
Não confundir com `terceiro.html`, que é a trilha de estudantes. Os materiais ficam em `meu-terceiro/dados.js`: resumos em palavras
próprias, citações curtas e link para o original. O layout reaproveita `yoruba/yoruba.css`.
Teste: `npm run build && NODE_PATH=$(npm root -g) npm run test:meu-terceiro`.

Cada unidade abre direto num tema pelo endereço, por exemplo `u4.html#porto`.
