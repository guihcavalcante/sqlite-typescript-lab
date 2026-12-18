import express, { Request, Response } from "express";
import path from "path";
import db from "./database/conexao";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;
const STATUS_VALIDOS = ["Pendente", "Em andamento", "Concluída"];

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "public")));

interface TarefaRow {
  id: number;
  titulo: string;
  descricao: string;
  data_limite: string;
  status: string;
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
  <title>Sistema de Tarefas</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Nova tarefa</a> | <a href="/tarefas">Ver tarefas</a></p>
</body>
</html>`;
}

app.post("/tarefas", (req: Request, res: Response) => {
  const titulo = String(req.body.titulo ?? "").trim();
  const descricao = String(req.body.descricao ?? "").trim();
  const dataLimite = String(req.body.data_limite ?? "").trim();
  const status = String(req.body.status ?? "Pendente").trim();

  if (titulo.length === 0) {
    return res.status(400).send(paginaMensagem("O título da tarefa é obrigatório."));
  }

  if (!STATUS_VALIDOS.includes(status)) {
    return res.status(400).send(paginaMensagem("Status inválido."));
  }

  db.prepare(
    "INSERT INTO tarefas (titulo, descricao, data_limite, status) VALUES (?, ?, ?, ?)"
  ).run(titulo, descricao, dataLimite, status);

  return res.send(paginaMensagem("Tarefa cadastrada com sucesso!", true));
});

app.get("/tarefas", (req: Request, res: Response) => {
  const filtro = String(req.query.status ?? "").trim();

  const tarefas = STATUS_VALIDOS.includes(filtro)
    ? (db
        .prepare("SELECT id, titulo, descricao, data_limite, status FROM tarefas WHERE status = ? ORDER BY id DESC")
        .all(filtro) as TarefaRow[])
    : (db
        .prepare("SELECT id, titulo, descricao, data_limite, status FROM tarefas ORDER BY id DESC")
        .all() as TarefaRow[]);

  const linhas = tarefas
    .map(
      (t) => `<tr>
        <td>${escapeHtml(t.id)}</td>
        <td>${escapeHtml(t.titulo)}</td>
        <td>${escapeHtml(t.descricao)}</td>
        <td>${escapeHtml(t.data_limite)}</td>
        <td>${escapeHtml(t.status)}</td>
        <td>
          <form action="/tarefas/${t.id}/status" method="POST">
            <select name="status">
              <option value="Pendente" ${t.status === "Pendente" ? "selected" : ""}>Pendente</option>
              <option value="Em andamento" ${t.status === "Em andamento" ? "selected" : ""}>Em andamento</option>
              <option value="Concluída" ${t.status === "Concluída" ? "selected" : ""}>Concluída</option>
            </select>
            <button type="submit">Alterar status</button>
          </form>
          <form action="/tarefas/${t.id}/excluir" method="POST">
            <button type="submit">Excluir</button>
          </form>
        </td>
      </tr>`
    )
    .join("");

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Lista de Tarefas</title>
</head>
<body>
  <h1>Tarefas</h1>
  <p>
    <a href="/">Nova tarefa</a> |
    <a href="/tarefas">Todas</a> |
    <a href="/tarefas?status=Pendente">Pendentes</a> |
    <a href="/tarefas?status=Em%20andamento">Em andamento</a> |
    <a href="/tarefas?status=Conclu%C3%ADda">Concluídas</a>
  </p>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Título</th>
        <th>Descrição</th>
        <th>Data limite</th>
        <th>Status</th>
        <th>Ações</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="6">Nenhuma tarefa encontrada.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.post("/tarefas/:id/status", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const status = String(req.body.status ?? "").trim();

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("ID inválido."));
  }

  if (!STATUS_VALIDOS.includes(status)) {
    return res.status(400).send(paginaMensagem("Status inválido."));
  }

  const resultado = db.prepare("UPDATE tarefas SET status = ? WHERE id = ?").run(status, id);
  if (resultado.changes === 0) {
    return res.status(404).send(paginaMensagem("Tarefa não encontrada."));
  }

  return res.redirect("/tarefas");
});

app.post("/tarefas/:id/excluir", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("ID inválido."));
  }

  const resultado = db.prepare("DELETE FROM tarefas WHERE id = ?").run(id);
  if (resultado.changes === 0) {
    return res.status(404).send(paginaMensagem("Tarefa não encontrada."));
  }

  return res.redirect("/tarefas");
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
