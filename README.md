# Apostila de Calú

App de prática de inglês para estudantes de Calú: trilha por níveis, unidades em 11 temas, trilha de leitura para mestrado e índice remissivo.

## Estado atual (etapa 1)

Cópia fiel do app que estava publicado como artifact no claude.ai, agora como site próprio. O progresso ainda fica no navegador (`localStorage`). As próximas etapas trazem login, sincronização e memória pedagógica com Supabase.

A correção da escrita por IA não aparece fora do claude.ai: o botão só surge quando a IA está disponível. Ela volta na etapa 8, por uma função no servidor.

## Site com login (estudantes)

O site fica no Cloudflare Pages e só abre com login e senha. Antes de qualquer página, o porteiro
`functions/_middleware.js` confere o passe de login (Supabase Auth) guardado num cookie protegido.
Sem passe válido, o servidor não entrega a página: vai para `/login`. Abertos ficam só `/login` e o
teste de nivelamento (`/nivelamento`).

- Só entra quem foi cadastrado pelo painel `/docente` (marca `papel: estudante`, gravada com a chave secreta)
  ou a conta docente (`DOCENTE_EMAIL`). Um cadastro feito por fora do painel não entra.
- `/docente`: Calú cria contas (login pode ser apelido ou e-mail; nenhum e-mail é enviado), gera nova senha,
  pausa, reativa e apaga. O painel monta o recado com link, login e senha para mandar pelo WhatsApp.
- `/conta`: a pessoa troca a própria senha.
- `wrangler.toml` tem o endereço e a chave pública do Supabase. No painel do Cloudflare ficam, como *Secret*,
  `SUPABASE_SECRET_KEY` (chave secreta do Supabase) e `DOCENTE_EMAIL`.

O build (`npm run build`) roda `scripts/versao-publica.mjs`, que troca nomes reais de clientes usados
como exemplo no writing por nomes fictícios. Nada de entrevistas ou dados de estudantes vai para o site.

Teste do login, com um Supabase de mentira (`tests/supabase-falso.mjs`):
`npm run build && NODE_PATH=$(npm root -g) npm run test:login` (precisa de `wrangler` e Playwright instalados).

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
| `index.html` | Trilha e índice remissivo (`#indice`) |
| `nivelamento.html` | Teste de nivelamento (resultado vai por WhatsApp ou cópia) |
| `u1.html` | Presente simples (Nível 1) |
| `u3.html` | Futuro: will × going to (Nível 2) |
| `u4.html` | Passado simples (Nível 2) |
| `u5.html` | Present perfect ou passado simples? (Nível 3) |
| `u6.html` | Past perfect (Nível 4) |
| `c1.html` | Condicionais e arrependimentos (Nível 5) |
| `c2.html` | Inversão e ênfase (Nível 6) |
| `terceiro.html` | Trilha do terceiro setor |
| `apresentacao.html` | Apresentação pessoal (speaking) |
| `mestrado.html` | Trilha mestrado (leitura instrumental) |
| `writing.html` | Writing: cold emails |
| `listening.html` | Listening (voz do navegador) |

Cada unidade abre direto num tema pelo endereço, por exemplo `u4.html#porto`.
