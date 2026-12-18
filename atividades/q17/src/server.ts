import express, { Request, Response } from "express";
import path from "path";
import Chamado, { STATUS_CHAMADO } from "./models/Chamado";
import ChamadoRepository from "./repositories/ChamadoRepository";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;
const repository = new ChamadoRepository();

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
  <title>Chamados Técnicos</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Novo chamado</a> | <a href="/chamados">Ver chamados</a></p>
</body>
</html>`;
}

app.post("/chamados/cadastrar", (req: Request, res: Response) => {
  try {
    const chamado = new Chamado(
      String(req.body.cliente ?? ""),
      String(req.body.descricaoProblema ?? ""),
      String(req.body.tecnicoResponsavel ?? ""),
      String(req.body.dataAbertura ?? ""),
      String(req.body.status ?? "Aberto")
    );
    repository.cadastrar(chamado);
    return res.send(paginaMensagem("Chamado registrado com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao registrar chamado."));
  }
});

app.get("/chamados", (req: Request, res: Response) => {
  const buscaCliente = String(req.query.cliente ?? "").trim();
  const filtroStatus = String(req.query.status ?? "").trim();

  const todosChamados = repository.listar();

  // Desafio adicional: percorre os chamados com for...of para contar cada situação
  let qtdAberto = 0;
  let qtdEmAtendimento = 0;
  let qtdFinalizado = 0;

  for (const chamado of todosChamados) {
    if (chamado.status === "Aberto") qtdAberto++;
    else if (chamado.status === "Em atendimento") qtdEmAtendimento++;
    else if (chamado.status === "Finalizado") qtdFinalizado++;
  }

  let chamadosFiltrados = todosChamados;
  if (buscaCliente) {
    chamadosFiltrados = chamadosFiltrados.filter((c) =>
      c.cliente.toLowerCase().includes(buscaCliente.toLowerCase())
    );
  }
  if (STATUS_CHAMADO.includes(filtroStatus)) {
    chamadosFiltrados = chamadosFiltrados.filter((c) => c.status === filtroStatus);
  }

  const linhas = chamadosFiltrados
    .map(
      (c) => `<tr>
        <td>${escapeHtml(c.id)}</td>
        <td>${escapeHtml(c.cliente)}</td>
        <td>${escapeHtml(c.descricaoProblema)}</td>
        <td>${escapeHtml(c.tecnicoResponsavel)}</td>
        <td>${escapeHtml(c.dataAbertura)}</td>
        <td>${escapeHtml(c.status)}</td>
        <td>
          <form action="/chamados/${c.id}/status" method="POST">
            <select name="status">
              <option value="Aberto" ${c.status === "Aberto" ? "selected" : ""}>Aberto</option>
              <option value="Em atendimento" ${c.status === "Em atendimento" ? "selected" : ""}>Em atendimento</option>
              <option value="Finalizado" ${c.status === "Finalizado" ? "selected" : ""}>Finalizado</option>
            </select>
            <button type="submit">Alterar status</button>
          </form>
          <a href="/chamados/${c.id}/editar">Editar</a>
          <form action="/chamados/${c.id}/excluir" method="POST">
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
  <title>Chamados Técnicos</title>
</head>
<body>
  <h1>Chamados Técnicos</h1>
  <p>
    <a href="/">Novo chamado</a> |
    <a href="/chamados">Todos (${todosChamados.length})</a> |
    <a href="/chamados?status=Aberto">Abertos (${qtdAberto})</a> |
    <a href="/chamados?status=Em%20atendimento">Em atendimento (${qtdEmAtendimento})</a> |
    <a href="/chamados?status=Finalizado">Finalizados (${qtdFinalizado})</a>
  </p>

  <form action="/chamados" method="GET">
    <label for="cliente">Pesquisar por cliente:</label>
    <input type="text" id="cliente" name="cliente" value="${escapeHtml(buscaCliente)}">
    <button type="submit">Pesquisar</button>
    <a href="/chamados">Limpar</a>
  </form>
  <br>

  ${
    chamadosFiltrados.length === 0
      ? "<p>Nenhum chamado cadastrado para os critérios informados.</p>"
      : `<table border="1" cellpadding="6">
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Problema</th>
              <th>Técnico</th>
              <th>Data</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            ${linhas}
          </tbody>
        </table>`
  }
</body>
</html>`);
});

app.get("/chamados/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  const c = repository.buscarPorId(id);
  if (!c) {
    return res.status(404).send(paginaMensagem("Chamado não encontrado."));
  }

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Editar Chamado</title>
</head>
<body>
  <h1>Editar Chamado #${escapeHtml(id)}</h1>

  <form action="/chamados/${id}/editar" method="POST">
    <label for="cliente">Cliente:</label>
    <input type="text" id="cliente" name="cliente" value="${escapeHtml(c.cliente)}" required>
    <br><br>

    <label for="descricaoProblema">Descrição do problema:</label>
    <input type="text" id="descricaoProblema" name="descricaoProblema" value="${escapeHtml(c.descricaoProblema)}" required>
    <br><br>

    <label for="tecnicoResponsavel">Técnico responsável:</label>
    <input type="text" id="tecnicoResponsavel" name="tecnicoResponsavel" value="${escapeHtml(c.tecnicoResponsavel)}" required>
    <br><br>

    <label for="dataAbertura">Data de abertura:</label>
    <input type="date" id="dataAbertura" name="dataAbertura" value="${escapeHtml(c.dataAbertura)}" required>
    <br><br>

    <label for="status">Status:</label>
    <select id="status" name="status" required>
      <option value="Aberto" ${c.status === "Aberto" ? "selected" : ""}>Aberto</option>
      <option value="Em atendimento" ${c.status === "Em atendimento" ? "selected" : ""}>Em atendimento</option>
      <option value="Finalizado" ${c.status === "Finalizado" ? "selected" : ""}>Finalizado</option>
    </select>
    <br><br>

    <button type="submit">Salvar alterações</button>
  </form>

  <p><a href="/chamados">Voltar à lista</a></p>
</body>
</html>`);
});

app.post("/chamados/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  try {
    const chamado = new Chamado(
      String(req.body.cliente ?? ""),
      String(req.body.descricaoProblema ?? ""),
      String(req.body.tecnicoResponsavel ?? ""),
      String(req.body.dataAbertura ?? ""),
      String(req.body.status ?? "Aberto"),
      id
    );
    if (!repository.atualizar(id, chamado)) {
      return res.status(404).send(paginaMensagem("Chamado não encontrado."));
    }
    return res.send(paginaMensagem("Chamado atualizado com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao atualizar chamado."));
  }
});

app.post("/chamados/:id/status", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const status = String(req.body.status ?? "").trim();

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  if (!STATUS_CHAMADO.includes(status)) {
    return res.status(400).send(paginaMensagem("Status inválido."));
  }

  if (!repository.atualizarStatus(id, status)) {
    return res.status(404).send(paginaMensagem("Chamado não encontrado."));
  }

  return res.redirect("/chamados");
});

app.post("/chamados/:id/excluir", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  if (!repository.excluir(id)) {
    return res.status(404).send(paginaMensagem("Chamado não encontrado."));
  }

  return res.redirect("/chamados");
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
