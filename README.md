# 📚 Agenda de Estudos

Aplicação web completa para organizar **provas, trabalhos, leituras e exercícios** por disciplina.
A interface roda no navegador e consome uma **API própria em Node.js/Express**, com dados guardados no **MySQL** e acesso protegido por **login com JWT**. Cada usuário vê e altera somente os próprios dados.

Projeto final da disciplina, reunindo o que foi desenvolvido nas Aulas 06 a 11.

## Integrante

- **Thamara Anselmo dos Santos** (trabalho individual)

## Tema e descrição

**Tema:** agenda de estudos.

O sistema permite que cada estudante crie a própria conta e cadastre suas **disciplinas** (nome, professor e uma cor) e suas **tarefas** (provas, trabalhos, leituras e exercícios), cada uma com data de entrega. As tarefas podem ser buscadas pelo título, filtradas por disciplina e por status (pendente/concluída), ordenadas pela data de entrega e marcadas como concluídas. Tarefas atrasadas aparecem em destaque. Todas as rotas de dados exigem login, e cada usuário só enxerga os próprios registros.

## Tecnologias

| Parte | Tecnologias |
|-------|-------------|
| Frontend | HTML5, CSS3 e JavaScript puro (Fetch API), sem framework e sem build |
| Backend | Node.js, Express 5, `cors`, `dotenv` |
| Banco de dados | MySQL, com o driver `mysql2/promise` |
| Autenticação | JWT, com o pacote `jsonwebtoken`; senhas com hash `scrypt` (módulo `crypto` do Node) |
| Desenvolvimento | `nodemon`, VS Code + Live Server, Git/GitHub |

## Autenticação escolhida: JWT

A autenticação escolhida foi **JWT**. O usuário se cadastra ou faz login em `/auth/cadastro` ou `/auth/login` e recebe um token válido por 2 horas. O frontend envia esse token em toda requisição, no header `Authorization: Bearer <token>`. Sem token, ou com token inválido, a API responde **401**.

![Tela principal](screenshot.png)

## O que foi usado de cada aula

| Aula | Conteúdo | Onde aparece no projeto |
|------|----------|-------------------------|
| 06 | Express, rotas GET/POST/PUT/DELETE, `express.json()`, status HTTP | CRUD de disciplinas e tarefas |
| 07 | Organização em `index.js` + `routes/` + `controllers/`, filtros e ordenação por query string (`?nome=&ordem=asc`) | Estrutura do backend; `GET /tarefas?busca=&status=&ordem=` |
| 08 | MySQL com `mysql2/promise`, pool de conexões, `.env` com `dotenv` | `backend/db/mysql.js`, `database.sql`, `.env.example` |
| 09 | Frontend HTML/CSS/JS consumindo a API com `fetch`, CORS | `frontend/` inteiro |
| 10 | Login com **JWT** (`jsonwebtoken`), middleware que valida o token, header `Authorization: Bearer` | `controllers/auth.js`, `middlewares/auth.js`, função `api()` do `main.js` |
| 11 | Middleware de autenticação que coloca o usuário em `req.user` | `req.usuario` usado para filtrar os dados de cada usuário |

**Por que JWT e não Firebase:** a aula 11 mostrou login com Google via Firebase. Neste projeto escolhi o **JWT da aula 10**, com cadastro e login próprios guardados no MySQL, porque o Firebase precisa de um projeto e de uma chave de serviço (`key.json`) que não podem ir para o repositório. A ideia do middleware da aula 11 (validar o token e guardar quem é o usuário na requisição) foi mantida.

### Melhorias em relação ao código feito em sala

- **Consultas com `?` (parâmetros)** em vez de montar o SQL com `${}`, o que evita SQL Injection.
- **Senha com hash** (`scrypt`, do módulo `crypto` que já vem no Node, sem instalar nada a mais). A senha nunca fica pura no banco.
- **`textContent` no lugar de `innerHTML`** ao mostrar o que o usuário digitou, o que evita que um título vire código HTML/JS.
- O middleware de token usa `return` e `try/catch`, então um token inválido ou vencido devolve `401` em vez de derrubar a requisição.
- Segredo do JWT e dados do banco ficam no `.env`, fora do código.

## Funcionalidades

- Criar conta, entrar e sair (o login continua ao recarregar a página até o token vencer, em 2 horas).
- CRUD de **disciplinas** (nome, professor, cor), com contador de tarefas pendentes.
- CRUD de **tarefas** (título, disciplina, tipo, data de entrega, descrição).
- Marcar/desmarcar tarefa como concluída.
- Busca pelo título, filtro por disciplina e por status, ordenação pela data de entrega.
- Tarefas atrasadas aparecem destacadas.
- Layout responsivo (no celular vira uma coluna).

## Estrutura

```
agenda-estudos/
├── backend/
│   ├── server.js              → cria o app Express (cors, json) e sobe o servidor
│   ├── index.js               → junta todas as rotas; protege /disciplinas e /tarefas
│   ├── db/mysql.js            → pool de conexões com o MySQL
│   ├── middlewares/auth.js    → valida o token JWT
│   ├── routes/                → auth.js, disciplinas.js, tarefas.js
│   ├── controllers/           → regras e consultas SQL de cada recurso
│   ├── database.sql           → cria o banco e as tabelas
│   ├── .env.example           → modelo do .env
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── main.css
│   └── main.js
├── .gitignore                 → impede que .env, key.json e node_modules vão para o GitHub
└── README.md
```

## Banco de dados

```
usuarios (id, nome, email [único], senha [hash], criado_em)
    │ 1
    ├──── N  disciplinas (id, usuario_id, nome, professor, cor)
    │                         │ 1
    └──── N  tarefas ─────────┘ N
             (id, usuario_id, disciplina_id, titulo, descricao,
              tipo, data_entrega, concluida)
```

- Apagar uma disciplina **não** apaga as tarefas: elas ficam “Sem disciplina” (`ON DELETE SET NULL`).
- Apagar um usuário apaga as disciplinas e tarefas dele (`ON DELETE CASCADE`).

## Como criar o banco e executar o projeto

**Pré-requisitos:** Node.js (versão 20 ou mais nova), MySQL e Git instalados.

0. Clonar o repositório:

   ```bash
   git clone https://github.com/SEU_USUARIO/agenda-estudos.git
   cd agenda-estudos
   ```

1. Criar o banco (o script cria o banco `agenda_estudos` e as tabelas):

   ```bash
   cd backend
   mysql -u root -p < database.sql
   ```

   No MySQL Workbench também funciona: abra o `backend/database.sql` e execute o script inteiro.

2. Configurar e subir a API:

   ```bash
   npm install
   cp .env.example .env      # no Windows: copy .env.example .env
   ```

   Edite o `.env` com o usuário/senha do seu MySQL e uma chave qualquer em `JWT_SECRET`. Depois:

   ```bash
   npm run dev               # http://localhost:3000
   ```

   O terminal deve mostrar `Servidor rodando em http://localhost:3000`. Para conferir, abra esse endereço no navegador: a resposta é `{"status":"API Agenda de Estudos no ar"}`.

3. Abrir o `frontend/index.html` com o **Live Server** do VS Code, criar uma conta e usar.

> Os dados ficam no MySQL. Se você parar o servidor com Ctrl+C e rodar `npm run dev` de novo, os dados continuam lá.

## Endpoints da API

Rotas marcadas com 🔒 exigem o header `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/` | Testa se a API está no ar |
| POST | `/auth/cadastro` | Cria conta. Body: `{ nome, email, senha }` → `{ token, usuario }` |
| POST | `/auth/login` | Login. Body: `{ email, senha }` → `{ token, usuario }` |
| GET 🔒 | `/auth/me` | Dados de quem está logado |
| GET 🔒 | `/disciplinas` | Lista as disciplinas (`?ordem=asc\|desc`) com o número de pendentes |
| GET 🔒 | `/disciplinas/:id` | Busca uma disciplina |
| POST 🔒 | `/disciplinas` | Cria. Body: `{ nome, professor, cor }` |
| PUT 🔒 | `/disciplinas/:id` | Atualiza. Body: `{ nome, professor, cor }` |
| DELETE 🔒 | `/disciplinas/:id` | Exclui |
| GET 🔒 | `/tarefas` | Lista. Filtros: `?busca=` `&disciplina=id` `&status=pendente\|concluida` `&ordem=asc\|desc` |
| GET 🔒 | `/tarefas/:id` | Busca uma tarefa |
| POST 🔒 | `/tarefas` | Cria. Body: `{ titulo, disciplina_id, tipo, data_entrega, descricao }` |
| PUT 🔒 | `/tarefas/:id` | Atualiza todos os campos |
| PATCH 🔒 | `/tarefas/:id/status` | Body: `{ concluida: true\|false }` |
| DELETE 🔒 | `/tarefas/:id` | Exclui |

Tipos de tarefa aceitos: `prova`, `trabalho`, `leitura`, `exercicio`, `outro`. Data no formato `AAAA-MM-DD`.

### Respostas de erro

| Status | Quando |
|--------|--------|
| 400 | Dados faltando ou inválidos |
| 401 | Sem token, token inválido/vencido, ou e-mail/senha errados |
| 404 | Registro não existe (ou é de outro usuário) |
| 409 | E-mail já cadastrado |
| 500 | Erro no servidor/banco |

### Testando pelo terminal

Sem token, um POST retorna **401**:

```bash
curl -i -X POST http://localhost:3000/tarefas \
  -H "Content-Type: application/json" -d '{"titulo":"x","data_entrega":"2026-12-20"}'
# HTTP/1.1 401 ... {"message":"Token não informado"}
```

Com dados vazios, a API responde **400** com uma mensagem clara (no frontend, o próprio formulário também avisa sobre os campos obrigatórios):

```bash
curl -i -X POST http://localhost:3000/auth/cadastro \
  -H "Content-Type: application/json" -d '{}'
# HTTP/1.1 400 ... {"message":"Nome, e-mail e senha são obrigatórios"}
```

Fluxo completo, com cadastro e uso do token:

```bash
# cadastrar e pegar o token
curl -X POST http://localhost:3000/auth/cadastro \
  -H "Content-Type: application/json" \
  -d '{"nome":"Teste","email":"teste@email.com","senha":"123456"}'

# usar o token
curl http://localhost:3000/tarefas -H "Authorization: Bearer COLE_O_TOKEN_AQUI"
```
