import express, { Request, Response } from "express";
import path from "path";
import Lancamento from "./models/Lancamento";
import LancamentoRepository from "./repositories/LancamentoRepository";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;
const repository = new LancamentoRepository();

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
  <title>Despesas Pessoais</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Novo lançamento</a> | <a href="/lancamentos">Ver lançamentos</a></p>
</body>
</html>`;
}

app.post("/lancamentos/cadastrar", (req: Request, res: Response) => {
  try {
    const lancamento = new Lancamento(
      String(req.body.descricao ?? ""),
      String(req.body.categoria ?? ""),
      Number(req.body.valor),
      String(req.body.data ?? ""),
      String(req.body.tipo ?? "")
    );
    repository.cadastrar(lancamento);
    return res.send(paginaMensagem("Lançamento cadastrado com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao cadastrar lançamento."));
  }
});

app.get("/lancamentos", (req: Request, res: Response) => {
  const filtroCategoria = String(req.query.categoria ?? "").trim();
  const todos = repository.listar();

  // Filtra por categoria se o usuário informou alguma
  const lancamentos = filtroCategoria
    ? todos.filter((l) => l.categoria.toLowerCase().includes(filtroCategoria.toLowerCase()))
    : todos;

  // Separa receitas e despesas com filter() e calcula totais com reduce()
  const receitas = lancamentos.filter((l) => l.tipo === "Receita");
  const despesas = lancamentos.filter((l) => l.tipo === "Despesa");

  const totalReceitas = receitas.reduce((soma, item) => soma + item.valor, 0);
  const totalDespesas = despesas.reduce((soma, item) => soma + item.valor, 0);
  const saldoFinal = totalReceitas - totalDespesas;

  const linhas = lancamentos
    .map(
      (l) => `<tr>
        <td>${escapeHtml(l.id)}</td>
        <td>${escapeHtml(l.descricao)}</td>
        <td>${escapeHtml(l.categoria)}</td>
        <td>R$ ${l.valor.toFixed(2)}</td>
        <td>${escapeHtml(l.data)}</td>
        <td>${escapeHtml(l.tipo)}</td>
        <td>
          <a href="/lancamentos/${l.id}/editar">Editar</a>
          <form action="/lancamentos/${l.id}/excluir" method="POST">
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
  <title>Lançamentos Financeiros</title>
</head>
<body>
  <h1>Lançamentos Financeiros</h1>
  <p><a href="/">Cadastrar novo lançamento</a></p>

  <form action="/lancamentos" method="GET">
    <label for="categoria">Filtrar por categoria:</label>
    <input type="text" id="categoria" name="categoria" value="${escapeHtml(filtroCategoria)}">
    <button type="submit">Filtrar</button>
    <a href="/lancamentos">Limpar</a>
  </form>

  <h3>Resumo Financeiro</h3>
  <ul>
    <li><strong>Total de Receitas:</strong> R$ ${totalReceitas.toFixed(2)}</li>
    <li><strong>Total de Despesas:</strong> R$ ${totalDespesas.toFixed(2)}</li>
    <li><strong>Saldo Final:</strong> R$ ${saldoFinal.toFixed(2)}</li>
  </ul>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Descrição</th>
        <th>Categoria</th>
        <th>Valor</th>
        <th>Data</th>
        <th>Tipo</th>
        <th>Ações</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="7">Nenhum lançamento encontrado.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.get("/lancamentos/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  const l = repository.buscarPorId(id);
  if (!l) {
    return res.status(404).send(paginaMensagem("Lançamento não encontrado."));
  }

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Editar Lançamento</title>
</head>
<body>
  <h1>Editar Lançamento</h1>

  <form action="/lancamentos/${id}/editar" method="POST">
    <label for="descricao">Descrição:</label>
    <input type="text" id="descricao" name="descricao" value="${escapeHtml(l.descricao)}" required>
    <br><br>

    <label for="categoria">Categoria:</label>
    <input type="text" id="categoria" name="categoria" value="${escapeHtml(l.categoria)}" required>
    <br><br>

    <label for="valor">Valor (R$):</label>
    <input type="number" id="valor" name="valor" step="0.01" min="0.01" value="${escapeHtml(l.valor)}" required>
    <br><br>

    <label for="data">Data:</label>
    <input type="date" id="data" name="data" value="${escapeHtml(l.data)}" required>
    <br><br>

    <label for="tipo">Tipo:</label>
    <select id="tipo" name="tipo" required>
      <option value="Despesa" ${l.tipo === "Despesa" ? "selected" : ""}>Despesa</option>
      <option value="Receita" ${l.tipo === "Receita" ? "selected" : ""}>Receita</option>
    </select>
    <br><br>

    <button type="submit">Salvar alterações</button>
  </form>

  <p><a href="/lancamentos">Voltar à lista</a></p>
</body>
</html>`);
});

app.post("/lancamentos/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  try {
    const lancamento = new Lancamento(
      String(req.body.descricao ?? ""),
      String(req.body.categoria ?? ""),
      Number(req.body.valor),
      String(req.body.data ?? ""),
      String(req.body.tipo ?? ""),
      id
    );
    if (!repository.atualizar(id, lancamento)) {
      return res.status(404).send(paginaMensagem("Lançamento não encontrado."));
    }
    return res.send(paginaMensagem("Lançamento atualizado com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao atualizar lançamento."));
  }
});

app.post("/lancamentos/:id/excluir", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  if (!repository.excluir(id)) {
    return res.status(404).send(paginaMensagem("Lançamento não encontrado."));
  }

  return res.redirect("/lancamentos");
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
