import express, { Request, Response } from "express";
import path from "path";
import Tarefa, { STATUS_VALIDOS } from "./models/Tarefa";
import TarefaRepository from "./repositories/TarefaRepository";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;
const repository = new TarefaRepository();

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "public")));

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
  <title>Gerenciamento de Tarefas</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Nova tarefa</a> | <a href="/tarefas">Ver tarefas</a></p>
</body>
</html>`;
}

app.post("/tarefas/cadastrar", (req: Request, res: Response) => {
  try {
    const tarefa = new Tarefa(
      String(req.body.titulo ?? ""),
      String(req.body.descricao ?? ""),
      String(req.body.responsavel ?? ""),
      String(req.body.prioridade ?? ""),
      String(req.body.status ?? "Pendente")
    );
    repository.cadastrar(tarefa);
    return res.send(paginaMensagem("Tarefa cadastrada com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao cadastrar tarefa."));
  }
});

app.get("/tarefas", (req: Request, res: Response) => {
  const filtroStatus = String(req.query.status ?? "").trim();
  const todasTarefas = repository.listar();

  // Usa filter() para filtrar tarefas por situação
  const tarefas = STATUS_VALIDOS.includes(filtroStatus)
    ? todasTarefas.filter((t) => t.status === filtroStatus)
    : todasTarefas;

  const linhas = tarefas
    .map(
      (t) => `<tr>
        <td>${escapeHtml(t.id)}</td>
        <td>${escapeHtml(t.titulo)}</td>
        <td>${escapeHtml(t.descricao)}</td>
        <td>${escapeHtml(t.responsavel)}</td>
        <td>${escapeHtml(t.prioridade)}</td>
        <td>${escapeHtml(t.status)}</td>
        <td>
          <form action="/tarefas/${t.id}/status" method="POST">
            <select name="status">
              <option value="Pendente" ${t.status === "Pendente" ? "selected" : ""}>Pendente</option>
              <option value="Em andamento" ${t.status === "Em andamento" ? "selected" : ""}>Em andamento</option>
              <option value="Concluída" ${t.status === "Concluída" ? "selected" : ""}>Concluída</option>
            </select>
            <button type="submit">Alterar</button>
          </form>
          <a href="/tarefas/${t.id}/editar">Editar</a>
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
  <title>Tarefas</title>
</head>
<body>
  <h1>Lista de Tarefas</h1>
  <p>
    <a href="/">Nova tarefa</a> |
    <a href="/tarefas">Todas</a> |
    <a href="/tarefas?status=Pendente">Pendentes</a> |
    <a href="/tarefas?status=Em%20andamento">Em andamento</a> |
    <a href="/tarefas?status=Conclu%C3%ADda">Concluídas</a> |
    <a href="/tarefas/resumo">Resumo (título e status)</a>
  </p>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Título</th>
        <th>Descrição</th>
        <th>Responsável</th>
        <th>Prioridade</th>
        <th>Status</th>
        <th>Ações</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="7">Nenhuma tarefa encontrada.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

// Desafio adicional: usa map() para apresentar apenas os títulos e seus status
app.get("/tarefas/resumo", (_req: Request, res: Response) => {
  const tarefas = repository.listar();
  const itens = tarefas.map((t) => ({ titulo: t.titulo, status: t.status }));

  const linhas = itens
    .map(
      (item) => `<tr>
        <td>${escapeHtml(item.titulo)}</td>
        <td>${escapeHtml(item.status)}</td>
      </tr>`
    )
    .join("");

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Resumo das Tarefas</title>
</head>
<body>
  <h1>Resumo de Tarefas (Título e Status)</h1>
  <p><a href="/">Nova tarefa</a> | <a href="/tarefas">Voltar à lista completa</a></p>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>Título</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="2">Nenhuma tarefa cadastrada.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.get("/tarefas/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  const tarefa = repository.buscarPorId(id);
  if (!tarefa) {
    return res.status(404).send(paginaMensagem("Tarefa não encontrada."));
  }

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Editar Tarefa</title>
</head>
<body>
  <h1>Editar Tarefa</h1>

  <form action="/tarefas/${id}/editar" method="POST">
    <label for="titulo">Título:</label>
    <input type="text" id="titulo" name="titulo" value="${escapeHtml(tarefa.titulo)}" required>
    <br><br>

    <label for="descricao">Descrição:</label>
    <input type="text" id="descricao" name="descricao" value="${escapeHtml(tarefa.descricao)}">
    <br><br>

    <label for="responsavel">Responsável:</label>
    <input type="text" id="responsavel" name="responsavel" value="${escapeHtml(tarefa.responsavel)}" required>
    <br><br>

    <label for="prioridade">Prioridade:</label>
    <select id="prioridade" name="prioridade" required>
      <option value="Baixa" ${tarefa.prioridade === "Baixa" ? "selected" : ""}>Baixa</option>
      <option value="Média" ${tarefa.prioridade === "Média" ? "selected" : ""}>Média</option>
      <option value="Alta" ${tarefa.prioridade === "Alta" ? "selected" : ""}>Alta</option>
    </select>
    <br><br>

    <label for="status">Status:</label>
    <select id="status" name="status" required>
      <option value="Pendente" ${tarefa.status === "Pendente" ? "selected" : ""}>Pendente</option>
      <option value="Em andamento" ${tarefa.status === "Em andamento" ? "selected" : ""}>Em andamento</option>
      <option value="Concluída" ${tarefa.status === "Concluída" ? "selected" : ""}>Concluída</option>
    </select>
    <br><br>

    <button type="submit">Salvar alterações</button>
  </form>

  <p><a href="/tarefas">Voltar</a></p>
</body>
</html>`);
});

app.post("/tarefas/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  try {
    const tarefa = new Tarefa(
      String(req.body.titulo ?? ""),
      String(req.body.descricao ?? ""),
      String(req.body.responsavel ?? ""),
      String(req.body.prioridade ?? ""),
      String(req.body.status ?? "Pendente"),
      id
    );
    if (!repository.atualizar(id, tarefa)) {
      return res.status(404).send(paginaMensagem("Tarefa não encontrada."));
    }
    return res.send(paginaMensagem("Tarefa atualizada com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao atualizar tarefa."));
  }
});

app.post("/tarefas/:id/status", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const status = String(req.body.status ?? "").trim();

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  if (!STATUS_VALIDOS.includes(status)) {
    return res.status(400).send(paginaMensagem("Status inválido."));
  }

  if (!repository.atualizarStatus(id, status)) {
    return res.status(404).send(paginaMensagem("Tarefa não encontrada."));
  }

  return res.redirect("/tarefas");
});

app.post("/tarefas/:id/excluir", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  if (!repository.excluir(id)) {
    return res.status(404).send(paginaMensagem("Tarefa não encontrada."));
  }

  return res.redirect("/tarefas");
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
