import express, { Request, Response } from "express";
import path from "path";
import db from "./database/conexao";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "public")));

interface AlunoMediaRow {
  id: number;
  nome: string;
  email: string;
  media: number | null;
}

interface NotaJoinRow {
  id: number;
  aluno_nome: string;
  disciplina: string;
  nota: number;
}

function escapeHtml(valor: string | number | undefined): string {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function paginaMensagem(mensagem: string, sucesso = false): string {
  const cor = sucesso ? "green" : "red";
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Alunos e Notas</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Voltar</a> | <a href="/alunos">Ver alunos</a> | <a href="/notas">Ver notas</a></p>
</body>
</html>`;
}

app.post("/alunos", (req: Request, res: Response) => {
  const nome = String(req.body.nome ?? "").trim();
  const email = String(req.body.email ?? "").trim().toLowerCase();

  if (nome.length === 0 || email.length === 0) {
    return res.status(400).send(paginaMensagem("Nome e e-mail são obrigatórios."));
  }

  try {
    const info = db
      .prepare("INSERT INTO alunos (nome, email) VALUES (?, ?)")
      .run(nome, email);
    return res.send(paginaMensagem(`Aluno cadastrado com sucesso! ID: ${info.lastInsertRowid}`, true));
  } catch (erro: unknown) {
    if (
      erro &&
      typeof erro === "object" &&
      "code" in erro &&
      erro.code === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      return res.status(400).send(paginaMensagem("Já existe um aluno cadastrado com esse e-mail."));
    }
    return res.status(500).send(paginaMensagem("Erro ao cadastrar aluno."));
  }
});

app.post("/notas", (req: Request, res: Response) => {
  const alunoId = Number(req.body.aluno_id);
  const disciplina = String(req.body.disciplina ?? "").trim();
  const nota = Number(req.body.nota);

  if (!Number.isInteger(alunoId) || alunoId <= 0) {
    return res.status(400).send(paginaMensagem("Informe um ID de aluno válido."));
  }

  if (disciplina.length === 0) {
    return res.status(400).send(paginaMensagem("Informe o nome da disciplina."));
  }

  if (!Number.isFinite(nota) || nota < 0 || nota > 10) {
    return res.status(400).send(paginaMensagem("A nota deve estar entre 0 e 10."));
  }

  const alunoExiste = db.prepare("SELECT id FROM alunos WHERE id = ?").get(alunoId);
  if (!alunoExiste) {
    return res.status(404).send(paginaMensagem("Aluno não encontrado. Cadastre o aluno primeiro."));
  }

  db.prepare("INSERT INTO notas (aluno_id, disciplina, nota) VALUES (?, ?, ?)").run(
    alunoId,
    disciplina,
    nota
  );

  return res.send(paginaMensagem("Nota registrada com sucesso!", true));
});

app.get("/alunos", (_req: Request, res: Response) => {
  const alunos = db
    .prepare(`
      SELECT a.id, a.nome, a.email, AVG(n.nota) AS media
      FROM alunos a
      LEFT JOIN notas n ON n.aluno_id = a.id
      GROUP BY a.id, a.nome, a.email
      ORDER BY a.nome
    `)
    .all() as AlunoMediaRow[];

  const linhas = alunos
    .map(
      (a) => `<tr>
        <td>${escapeHtml(a.id)}</td>
        <td>${escapeHtml(a.nome)}</td>
        <td>${escapeHtml(a.email)}</td>
        <td>${a.media !== null ? a.media.toFixed(2) : "Sem notas"}</td>
      </tr>`
    )
    .join("");

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Alunos e Médias</title>
</head>
<body>
  <h1>Alunos Cadastrados e Médias</h1>
  <p><a href="/">Cadastrar aluno / nota</a> | <a href="/notas">Ver notas</a></p>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Nome</th>
        <th>E-mail</th>
        <th>Média das Notas</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="4">Nenhum aluno cadastrado.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.get("/notas", (_req: Request, res: Response) => {
  const notas = db
    .prepare(`
      SELECT n.id, a.nome AS aluno_nome, n.disciplina, n.nota
      FROM notas n
      INNER JOIN alunos a ON a.id = n.aluno_id
      ORDER BY a.nome, n.disciplina
    `)
    .all() as NotaJoinRow[];

  const linhas = notas
    .map(
      (n) => `<tr>
        <td>${escapeHtml(n.aluno_nome)}</td>
        <td>${escapeHtml(n.disciplina)}</td>
        <td>${n.nota.toFixed(1)}</td>
      </tr>`
    )
    .join("");

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Boletim de Notas</title>
</head>
<body>
  <h1>Boletim de Notas</h1>
  <p><a href="/">Cadastrar aluno / nota</a> | <a href="/alunos">Ver alunos e médias</a></p>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>Aluno</th>
        <th>Disciplina</th>
        <th>Nota</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="3">Nenhuma nota registrada.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
