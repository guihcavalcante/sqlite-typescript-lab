import express, { Request, Response } from "express";
import path from "path";
import db from "./database/conexao";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "public")));

interface ContatoRow {
  id: number;
  nome: string;
  telefone: string;
  email: string;
}

function escapeHtml(valor: string | number | undefined): string {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function emailValido(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function paginaMensagem(mensagem: string, sucesso = false): string {
  const cor = sucesso ? "green" : "red";
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Agenda de Contatos</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Voltar ao cadastro</a> | <a href="/contatos">Ver contatos</a></p>
</body>
</html>`;
}

app.post("/contatos", (req: Request, res: Response) => {
  const nome = String(req.body.nome ?? "").trim();
  const telefone = String(req.body.telefone ?? "").trim();
  const email = String(req.body.email ?? "").trim().toLowerCase();

  if (nome.length === 0) {
    return res.status(400).send(paginaMensagem("Informe o nome do contato."));
  }

  if (telefone.length < 8) {
    return res.status(400).send(paginaMensagem("Informe um telefone válido."));
  }

  if (!emailValido(email)) {
    return res.status(400).send(paginaMensagem("Informe um e-mail com formato válido."));
  }

  try {
    db.prepare("INSERT INTO contatos (nome, telefone, email) VALUES (?, ?, ?)").run(
      nome,
      telefone,
      email
    );
    return res.send(paginaMensagem("Contato cadastrado com sucesso!", true));
  } catch (erro: unknown) {
    if (
      erro &&
      typeof erro === "object" &&
      "code" in erro &&
      erro.code === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      return res.status(400).send(paginaMensagem("Já existe um contato cadastrado com esse e-mail."));
    }
    return res.status(500).send(paginaMensagem("Erro ao cadastrar contato."));
  }
});

app.get("/contatos", (req: Request, res: Response) => {
  const busca = String(req.query.busca ?? "").trim();

  const contatos = busca
    ? (db
        .prepare("SELECT id, nome, telefone, email FROM contatos WHERE nome LIKE ? ORDER BY nome")
        .all(`%${busca}%`) as ContatoRow[])
    : (db
        .prepare("SELECT id, nome, telefone, email FROM contatos ORDER BY nome")
        .all() as ContatoRow[]);

  const linhas = contatos
    .map(
      (c) => `<tr>
        <td>${escapeHtml(c.id)}</td>
        <td>${escapeHtml(c.nome)}</td>
        <td>${escapeHtml(c.telefone)}</td>
        <td>${escapeHtml(c.email)}</td>
      </tr>`
    )
    .join("");

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Contatos Cadastrados</title>
</head>
<body>
  <h1>Contatos Cadastrados</h1>
  <p><a href="/">Cadastrar novo contato</a></p>

  <form action="/contatos" method="GET">
    <label for="busca">Buscar por nome:</label>
    <input type="text" id="busca" name="busca" value="${escapeHtml(busca)}">
    <button type="submit">Buscar</button>
    <a href="/contatos">Limpar</a>
  </form>
  <br>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Nome</th>
        <th>Telefone</th>
        <th>E-mail</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="4">Nenhum contato encontrado.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});