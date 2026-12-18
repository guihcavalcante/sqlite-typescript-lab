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
  <title>Cadastro de Produtos</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Voltar ao cadastro</a> | <a href="/produtos">Ver produtos</a></p>
</body>
</html>`;
}

function criarProduto(req: Request): Produto {
  const nome = String(req.body.nome ?? "");
  const precoTexto = String(req.body.preco ?? "").trim();
  const quantidadeTexto = String(req.body.quantidade ?? "").trim();

  if (!nome.trim()) {
    throw new Error("Informe o nome do produto.");
  }
  if (!precoTexto) {
    throw new Error("Informe o preço do produto.");
  }
  if (!quantidadeTexto) {
    throw new Error("Informe a quantidade em estoque.");
  }

  return new Produto(nome, Number(precoTexto), Number(quantidadeTexto));
}

app.post("/produtos/cadastrar", (req: Request, res: Response) => {
  try {
    const produto = criarProduto(req);
    repository.cadastrar(produto);
    return res.send(paginaMensagem("Produto cadastrado com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao cadastrar produto."));
  }
});

app.get("/produtos", (_req: Request, res: Response) => {
  const produtos = repository.listar();

  const linhas = produtos
    .map(
      (p) => `<tr>
        <td>${escapeHtml(p.id)}</td>
        <td>${escapeHtml(p.nome)}</td>
        <td>R$ ${p.preco.toFixed(2)}</td>
        <td>${escapeHtml(p.quantidade)}</td>
        <td>
          <a href="/produtos/${p.id}/editar">Editar</a>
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
  <title>Produtos</title>
</head>
<body>
  <h1>Produtos Cadastrados</h1>
  <p><a href="/">Cadastrar produto</a></p>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Nome</th>
        <th>Preço</th>
        <th>Quantidade</th>
        <th>Ações</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="5">Nenhum produto cadastrado.</td></tr>'}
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
  <title>Editar Produto</title>
</head>
<body>
  <h1>Editar Produto</h1>

  <form action="/produtos/${id}/editar" method="POST">
    <label for="nome">Nome:</label>
    <input type="text" id="nome" name="nome" minlength="3" value="${escapeHtml(produto.nome)}" required>
    <br><br>

    <label for="preco">Preço (R$):</label>
    <input type="number" id="preco" name="preco" step="0.01" min="0.01" value="${escapeHtml(produto.preco)}" required>
    <br><br>

    <label for="quantidade">Quantidade:</label>
    <input type="number" id="quantidade" name="quantidade" step="1" min="0" value="${escapeHtml(produto.quantidade)}" required>
    <br><br>

    <button type="submit">Salvar alterações</button>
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

  try {
    const produto = criarProduto(req);
    if (!repository.atualizar(id, produto)) {
      return res.status(404).send(paginaMensagem("Produto não encontrado."));
    }
    return res.send(paginaMensagem("Produto atualizado com sucesso!", true));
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
