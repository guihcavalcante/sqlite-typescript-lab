# sqlite-typescript-lab
Laboratório prático de SQLite, TypeScript e Express com Node.js — da conexão inicial às aplicações web com formulários HTML.

# 🗄️ SQLite + TypeScript Lab

Repositório dedicado aos meus estudos práticos de integração entre **Node.js**, **TypeScript**, **SQLite** (`better-sqlite3`) e **Express**. 

Cada pasta deste repositório funciona como um projeto independente, documentando a minha evolução desde as primeiras consultas SQL no terminal até aplicações web completas com formulários HTML, relacionamentos entre tabelas (`INNER JOIN`) e operações de CRUD.

---

## 🛠️ Tecnologias Utilizadas

* **Node.js** & **TypeScript**
* **SQLite** com **better-sqlite3** (queries síncronas e *Prepared Statements*)
* **Express** (servidor web, rotas `GET`/`POST` e arquivos estáticos)
* **HTML5** (formulários e tabelas dinâmicas)

---

## 📂 Estrutura do Repositório

| Pasta | Descrição | Conceitos Praticados |
| :--- | :--- | :--- |
| **`00-primeiro-teste`** | Configuração inicial e conexão com o banco | `Database()`, `CREATE TABLE`, `INSERT`, `SELECT` |
| **`01-ex01-criando-banco`** | Criação do banco `escola.db` e tabela `cursos` | Modelagem básica e chaves primárias (`AUTOINCREMENT`) |
| **`02-ex02-inserindo-dados`** | Inserção de registros fixos e exibição no terminal | *Prepared Statements* (`?`), `.run()`, `.all()`, `console.table()` |
| **`03-ex03-prompt-terminal`** | Cadastro interativo via linha de comando | Módulo nativo `readline/promises`, `async/await` |
| **`04-ex04-formulario-web`** | Servidor web com formulário HTML de cadastro | Express, `express.urlencoded()`, rotas `GET` e `POST` |
| **`05-ex05-crud-produtos`** | Sistema web completo de produtos | Listagem dinâmica em HTML e exclusão de registros (`DELETE`) |
| **`06-atv06-biblioteca`** | Sistema de biblioteca no terminal | Regras de negócio, status de disponibilidade e buscas |
| **`07-atv07-agenda-contatos`** | Agenda web com filtro de pesquisa | Query Params (`req.query`), operador SQL `LIKE` |
| **`08-atv08-controle-estoque`** | Gestão de estoque com alertas visuais | Atualização de dados (`UPDATE`) e renderização condicional |
| **`09-atv09-alunos-notas`** | Sistema escolar com tabelas relacionadas | Chaves estrangeiras (`FOREIGN KEY`), `PRAGMA`, `INNER JOIN` |
| **`10-atv10-sistema-tarefas`** | Gerenciador de tarefas (To-Do List) | Filtros por status, alteração de estado e exclusão |

---

## 🚀 Como Executar os Projetos

Como cada pasta é um projeto isolado e os arquivos de dependências (`node_modules`) e bancos de dados (`*.db`) são ignorados pelo Git, siga os passos abaixo para rodar qualquer exercício na sua máquina:

### 1. Clone o repositório
```bash
git clone https://github.com/guihcavalcante/sqlite-typescript-lab.git
cd sqlite-typescript-lab
```

### 2. Escolha uma pasta e instale as dependências
```bash
cd 04-ex04-formulario-web
npm install
```

### 3. Execute o código
* **Para exercícios de terminal (pastas `00` a `03` e `06`):**
  ```bash
  npx tsx src/index.ts
  ```

* **Para aplicações web (pastas `04`, `05` e `07` a `10`):**
  ```bash
  npx tsx src/server.ts
  ```
  *(Em seguida, abra o navegador em `http://localhost:3000`)*

> **Nota:** Os arquivos `.db` são gerados automaticamente na primeira execução de cada projeto através dos comandos `CREATE TABLE IF NOT EXISTS`.

---

## 📝 Licença

Este projeto está sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.
