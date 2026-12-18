import express, { Request, Response } from "express";
import path from "path";
import Produto from "./models/Produto";
import ProdutoRepository from "./repositories/ProdutoRepository";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;
const repository = new ProdutoRepository();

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
  <title>Papelaria</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Voltar ao cadastro</a> | <a href="/produtos">Ver produtos</a></p>
</body>
</html>`;
}

app.post("/produtos/cadastrar", (req: Request, res: Response) => {
  try {
    const produto = new Produto(
      String(req.body.nome ?? ""),
      String(req.body.categoria ?? ""),
      Number(req.body.preco),
      Number(req.body.quantidade)
    );
    repository.cadastrar(produto);
    return res.send(paginaMensagem("Produto cadastrado com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao cadastrar produto."));
  }
});

app.get("/produtos", (req: Request, res: Response) => {
  const busca = String(req.query.busca ?? "").trim();
  const somenteEstoqueBaixo = req.query.estoqueBaixo === "1";

  const todosProdutos = repository.listar(busca);
  // Desafio adicional: usa filter() para filtrar produtos com estoque baixo (<= 5)
  const produtosExibidos = somenteEstoqueBaixo
    ? todosProdutos.filter((p) => p.estoqueBaixo())
    : todosProdutos;

  const linhas = produtosExibidos
    .map(
      (p) => `<tr>
        <td>${escapeHtml(p.id)}</td>
        <td>${escapeHtml(p.nome)}</td>
        <td>${escapeHtml(p.categoria)}</td>
        <td>R$ ${p.preco.toFixed(2)}</td>
        <td>
          ${escapeHtml(p.quantidade)}
          ${p.estoqueBaixo() ? '<strong style="color:red"> (Estoque baixo!)</strong>' : ""}
        </td>
        <td>
          <a href="/produtos/${p.id}/editar">Editar preço/estoque</a>
          <form action="/produtos/${p.id}/excluir" method="POST">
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
  <title>Estoque da Papelaria</title>
</head>
<body>
  <h1>Produtos da Papelaria</h1>
  <p>
    <a href="/">Cadastrar produto</a> |
    <a href="/produtos">Todos os produtos</a> |
    <a href="/produtos?estoqueBaixo=1">Somente estoque baixo (&le; 5)</a>
  </p>

  <p><strong>Total de itens cadastrados:</strong> ${produtosExibidos.length}</p>

  <form action="/produtos" method="GET">
    <label for="busca">Pesquisar por nome:</label>
    <input type="text" id="busca" name="busca" value="${escapeHtml(busca)}">
    <button type="submit">Pesquisar</button>
    <a href="/produtos">Limpar</a>
  </form>
  <br>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Nome</th>
        <th>Categoria</th>
        <th>Preço</th>
        <th>Quantidade</th>
        <th>Ações</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="6">Nenhum produto encontrado.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.get("/produtos/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  const produto = repository.buscarPorId(id);
  if (!produto) {
    return res.status(404).send(paginaMensagem("Produto não encontrado."));
  }

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Atualizar Estoque</title>
</head>
<body>
  <h1>Atualizar Preço e Estoque - ${escapeHtml(produto.nome)}</h1>

  <form action="/produtos/${id}/editar" method="POST">
    <label for="preco">Preço (R$):</label>
    <input type="number" id="preco" name="preco" step="0.01" min="0.01" value="${escapeHtml(produto.preco)}" required>
    <br><br>

    <label for="quantidade">Quantidade em estoque:</label>
    <input type="number" id="quantidade" name="quantidade" step="1" min="0" value="${escapeHtml(produto.quantidade)}" required>
    <br><br>

    <button type="submit">Salvar</button>
  </form>

  <p><a href="/produtos">Voltar à lista</a></p>
</body>
</html>`);
});

app.post("/produtos/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  const produto = repository.buscarPorId(id);
  if (!produto) {
    return res.status(404).send(paginaMensagem("Produto não encontrado."));
  }

  try {
    produto.preco = Number(req.body.preco);
    produto.quantidade = Number(req.body.quantidade);
    repository.atualizarPrecoEQuantidade(id, produto.preco, produto.quantidade);
    return res.send(paginaMensagem("Preço e quantidade atualizados com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao atualizar produto."));
  }
});

app.post("/produtos/:id/excluir", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  if (!repository.excluir(id)) {
    return res.status(404).send(paginaMensagem("Produto não encontrado."));
  }

  return res.redirect("/produtos");
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
