import express, { Request, Response } from "express";
import path from "path";
import Funcionario from "./models/Funcionario";
import FuncionarioRepository from "./repositories/FuncionarioRepository";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;
const repository = new FuncionarioRepository();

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
  <title>Funcionários</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/funcionarios">Voltar à lista de funcionários</a></p>
</body>
</html>`;
}

app.get("/funcionarios", (_req: Request, res: Response) => {
  const funcionarios = repository.listar();

  const linhas = funcionarios
    .map(
      (f) => `<tr>
        <td>${escapeHtml(f.id)}</td>
        <td>${escapeHtml(f.nome)}</td>
        <td>${escapeHtml(f.cargo)}</td>
        <td>R$ ${f.salario.toFixed(2)}</td>
        <td>${escapeHtml(f.setor)}</td>
        <td><a href="/funcionarios/${f.id}/editar"><button type="button">Editar</button></a></td>
      </tr>`
    )
    .join("");

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Funcionários</title>
</head>
<body>
  <h1>Funcionários Cadastrados</h1>
  <p><a href="/">Voltar ao início</a></p>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Nome</th>
        <th>Cargo</th>
        <th>Salário</th>
        <th>Setor</th>
        <th>Ação</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="6">Nenhum funcionário cadastrado.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.get("/funcionarios/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  const funcionario = repository.buscarPorId(id);
  if (!funcionario) {
    return res.status(404).send(paginaMensagem("Funcionário não encontrado."));
  }

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Editar Funcionário</title>
</head>
<body>
  <h1>Editar Funcionário #${escapeHtml(funcionario.id)}</h1>

  <form action="/funcionarios/${funcionario.id}/editar" method="POST">
    <label for="nome">Nome:</label>
    <input type="text" id="nome" name="nome" value="${escapeHtml(funcionario.nome)}" required>
    <br><br>

    <label for="cargo">Cargo:</label>
    <input type="text" id="cargo" name="cargo" value="${escapeHtml(funcionario.cargo)}" required>
    <br><br>

    <label for="salario">Salário (R$):</label>
    <input type="number" id="salario" name="salario" step="0.01" min="0.01" value="${escapeHtml(funcionario.salario)}" required>
    <br><br>

    <label for="setor">Setor:</label>
    <input type="text" id="setor" name="setor" value="${escapeHtml(funcionario.setor)}" required>
    <br><br>

    <button type="submit">Salvar alterações</button>
  </form>

  <p><a href="/funcionarios">Cancelar</a></p>
</body>
</html>`);
});

app.post("/funcionarios/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  const nome = String(req.body.nome ?? "").trim();
  const cargo = String(req.body.cargo ?? "").trim();
  const salario = Number(req.body.salario);
  const setor = String(req.body.setor ?? "").trim();

  if (!nome || !cargo || !setor) {
    return res.status(400).send(paginaMensagem("Nome, cargo e setor são obrigatórios."));
  }

  if (!Number.isFinite(salario) || salario <= 0) {
    return res.status(400).send(paginaMensagem("Informe um salário válido maior que zero."));
  }

  const funcionario = new Funcionario(nome, cargo, salario, setor, id);
  const atualizado = repository.atualizar(id, funcionario);

  if (!atualizado) {
    return res.status(404).send(paginaMensagem("Funcionário não encontrado."));
  }

  return res.send(paginaMensagem("Dados do funcionário atualizados com sucesso!", true));
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
