# Esquema de dados do workbook de alemão

O conteúdo mora em `alemao/dados/*.json` e as telas só leem. Para criar uma estação nova, acrescente dados; o código não muda.
As regras abaixo são conferidas por `validar()` em `alemao/texto.js`, dentro de `npm run test:alemao`.

| Arquivo | O que guarda |
| --- | --- |
| `modulos.json` | Metas, três modos de tempo, módulos (`pronto` ou `em-preparacao`) e estantes |
| `glossario.json` | Fonte única das palavras. Os exercícios apontam para cá pelo `id` |
| `identidade-6m.json` | Primeira unidade: estações, começos de frase e fins de semana |
| `genero-casos.json` | Treino de gênero e casos: tabelas, `palavras` (com `pista`) e `licoes` (teoria e itens) |
| `situacoes.json` | Situações: diálogo, relato, tarefa e foco. É o caminho principal do workbook |
| `estantes.json` | `queer`, `girias` e `neutra`, fora do núcleo gramatical |

## Lacunas

Escreva a resposta entre chaves, uma palavra por chave: `Ich {stelle} mich kurz {vor}.`
Alternativas usam barra: `{Mein|Unser}`. Cada chave vira um campo.

## Glossário

```json
{ "id": "stadt", "classe": "substantivo", "artigo": "die", "palavra": "Stadt", "plural": "die Städte",
  "pt": "a cidade", "tema": "identidade", "exemplo": "…", "exemplo_pt": "…", "registro": "standard", "pronuncia": "…" }
```

- Substantivo sem `artigo` não passa no teste.
- `registro`: `standard` ou `umgang`. `emprestimo` diz de onde veio a palavra (ex.: die Orixás).
- Verbo sempre diz se separa: `"separavel": null` ou `{ prefixo, praesens, nebensatz, perfekt }`, com lacunas nas três posições.

## Estação (`estacoes[]`)

- `chunks[]`: cada um é uma sessão **Micro**. Tem `frase`, `chunk`, `glossario`, `checagem` e `cloze` (`texto`, `porque`, `erros`).
  - `checagem.tipo`: `genero`, `prefixo` ou `separa`.
  - `cloze.erros`: resposta errada provável → explicação.
  - `kasus` é opcional e aparece fechado. Use só quando o card pedir contraste.
- `janela`: `cena` (falas com registro, contraste Umgangssprache × Standardsprache, perguntas), `montagem[]` e `ditado[]` (ids de verbos separáveis).
- `escrita`: `andaime` (`alto`, `medio`, `baixo`), três `dicas` (1 função e caso, 2 início da frase, 3 estrutura), `verificacoes` e `modelos`.
  O modelo só aparece depois das três dicas e de uma tentativa conferida.

## Fim de semana (`fins_de_semana[]`)

- `roteiro.blocos[]`: `[[campo|ideias]]` vira campo; `<<profissao>>` e `<<fundacao>>` usam a preferência de linguagem neutra.
- `leitura`: `[[nota|texto]]` marca o trecho e `notas` explica. As duas partes de um verbo separável usam a mesma nota.
- `shadowing`: `klang` (som e pausas com `|`), `anker` (3 a 5 ids com artigo) e `mini` (uma frase A1/A2). `fonte` é obrigatória.
  Só entram textos próprios ou em domínio público.

## Lição de gênero e casos (`licoes[]`)

- `teoria[]`: `titulo` e `texto`; opcionais `frase` (`[den Text|Akkusativ]` marca o caso), `lista`, `tabela` (casos a mostrar) e `casos`.
- `itens[]`: `tipo: "caso"` (trecho entre colchetes e `certa`) ou `tipo: "lacuna"` (mesmas chaves das outras lacunas, `porque` e `erros`).
- `mistura: true` usa os itens de todas as lições. O treino sorteia 10, com os errados primeiro.

## Gíria ou meme (`girias[]`)

Obrigatórios: `ano_ou_onda`, `registro` (`ironia`, `afeto`, `internet`, `regional`), `risco_de_cringe` (`baixo`, `medio`, `alto`),
`nao_usar_em` (lista) e `fonte`. Sem fonte, a gíria não entra.

## Progresso

Um objeto JSON só em `localStorage["calu-de-progresso"]` (formato em `vazio()`, em `alemao/estado.js`).
Para sincronizar depois com o Supabase, o objeto inteiro cabe numa coluna `jsonb`, uma linha por pessoa; `atualizado_em` diz qual versão é a mais nova.

## Frases de teste e conferência

`conferir.js` lê a frase no próprio navegador, sem internet, e devolve `erro`, `olhe` ou `ok` por ponto.

- `erro` só entra quando a regra não tem exceção plausível. Na dúvida, use `olhe` ou não diga nada.
- A tela sempre diz que não sabe se a frase inteira está certa. Não troque isso por "frase correta".
- O teste passa todas as frases alemãs do workbook pela conferência: nenhuma pode virar `erro`.
- Verbos precisam de `formas`: presente sem o prefixo, na ordem ich, du, er, wir, ihr, sie.
- `avisos` (opcional): `[{ palavra, texto }]`, um alerta quando aquela palavra aparece na frase.
- As frases ficam em `frases` no progresso: id da palavra -> `[{ id, texto, em }]`.

## Situação (`situacoes[]`)

O caminho é por tarefa: entrar na cena, ouvir sem ler, shadowing, cumprir a tarefa falando e repetir com uma condição nova. A gramática (`foco`) só aparece no fim.

- `dialogo[]` e `texto.linhas[]`: uma frase curta por linha, `{ quem, de, pt }`. As falas de `Calú` viram a parte que Calú faz.
- `tarefa`: `missao`, `criterios` (o que dá para marcar depois de falar), `de_novo` (condição da repetição) e `papel` (quem o Claude faz na conversa copiada). `jogo` é opcional: 9 perguntas para o tic-tac-toe.
- `foco.links[]`: `[endereço, nome]` de uma estação, micro ou lição que existe.
- Só entram textos próprios. Textos trazidos por Calú ficam em `transcricoes`, no progresso, nunca no repositório.
