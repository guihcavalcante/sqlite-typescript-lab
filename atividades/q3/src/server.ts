import express, { Request, Response } from "express";
import path from "path";
import db from "./database/conexao";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "public")));

interface ProdutoRow {
  id: number;
  nome: string;
  categoria: string;
  preco: number;
  quantidade: number;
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
  <title>Controle de Estoque</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Voltar ao cadastro</a> | <a href="/produtos">Ver produtos</a></p>
</body>
</html>`;
}

function montarTabela(titulo: string, produtos: ProdutoRow[]): string {
  const linhas = produtos
    .map(
      (p) => `<tr>
        <td>${escapeHtml(p.id)}</td>
        <td>${escapeHtml(p.nome)}</td>
        <td>${escapeHtml(p.categoria)}</td>
        <td>R$ ${p.preco.toFixed(2)}</td>
        <td>${escapeHtml(p.quantidade)}${p.quantidade < 5 ? " (Estoque baixo!)" : ""}</td>
        <td>
          <form action="/produtos/${p.id}/quantidade" method="POST">
            <input type="number" name="quantidade" min="0" step="1" value="${escapeHtml(p.quantidade)}" required>
            <button type="submit">Atualizar</button>
          </form>
        </td>
      </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(titulo)}</title>
</head>
<body>
  <h1>${escapeHtml(titulo)}</h1>
  <p>
    <a href="/">Cadastrar produto</a> |
    <a href="/produtos">Todos os produtos</a> |
    <a href="/produtos/estoque-baixo">Estoque abaixo de 5</a>
  </p>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Nome</th>
        <th>Categoria</th>
        <th>Preço</th>
        <th>Quantidade</th>
        <th>Atualizar quantidade</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="6">Nenhum produto encontrado.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`;
}

app.post("/produtos", (req: Request, res: Response) => {
  const nome = String(req.body.nome ?? "").trim();
  const categoria = String(req.body.categoria ?? "").trim();
  const preco = Number(req.body.preco);
  const quantidade = Number(req.body.quantidade);

  if (nome.length === 0 || categoria.length === 0) {
    return res.status(400).send(paginaMensagem("Nome e categoria são obrigatórios."));
  }

  if (!Number.isFinite(preco) || preco <= 0) {
    return res.status(400).send(paginaMensagem("O preço deve ser maior que zero."));
  }

  if (!Number.isInteger(quantidade) || quantidade < 0) {
    return res.status(400).send(paginaMensagem("A quantidade deve ser um número inteiro não negativo."));
  }

  db.prepare(
    "INSERT INTO produtos (nome, categoria, preco, quantidade) VALUES (?, ?, ?, ?)"
  ).run(nome, categoria, preco, quantidade);

  return res.send(paginaMensagem("Produto cadastrado com sucesso!", true));
});

app.get("/produtos", (_req: Request, res: Response) => {
  const produtos = db
    .prepare("SELECT id, nome, categoria, preco, quantidade FROM produtos ORDER BY nome")
    .all() as ProdutoRow[];

  return res.send(montarTabela("Produtos em Estoque", produtos));
});

app.get("/produtos/estoque-baixo", (_req: Request, res: Response) => {
  const produtos = db
    .prepare(
      "SELECT id, nome, categoria, preco, quantidade FROM produtos WHERE quantidade < 5 ORDER BY quantidade"
    )
    .all() as ProdutoRow[];

  return res.send(montarTabela("Produtos com Estoque Abaixo de 5 Unidades", produtos));
});

app.post("/produtos/:id/quantidade", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const quantidade = Number(req.body.quantidade);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("ID inválido."));
  }

  if (!Number.isInteger(quantidade) || quantidade < 0) {
    return res.status(400).send(paginaMensagem("A quantidade deve ser um número inteiro não negativo."));
  }

  const resultado = db
    .prepare("UPDATE produtos SET quantidade = ? WHERE id = ?")
    .run(quantidade, id);

  if (resultado.changes === 0) {
    return res.status(404).send(paginaMensagem("Produto não encontrado."));
  }

  return res.redirect("/produtos");
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
