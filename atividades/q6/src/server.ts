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
  <p><a href="/">Voltar ao formulário</a></p>
</body>
</html>`;
}

app.post("/produtos/cadastrar", (req: Request, res: Response) => {
  const nome = String(req.body.nome ?? "").trim();
  const descricao = String(req.body.descricao ?? "").trim();
  const preco = Number(req.body.preco);
  const quantidade = Number(req.body.quantidade);
  const categoria = String(req.body.categoria ?? "").trim();

  if (!nome || !descricao || !categoria) {
    return res.status(400).send(paginaMensagem("Preencha todos os campos de texto."));
  }

  if (!Number.isFinite(preco) || preco <= 0) {
    return res.status(400).send(paginaMensagem("O preço deve ser maior que zero."));
  }

  if (!Number.isInteger(quantidade) || quantidade < 0) {
    return res.status(400).send(paginaMensagem("A quantidade deve ser um inteiro maior ou igual a zero."));
  }

  const produto = new Produto(nome, descricao, preco, quantidade, categoria);
  repository.cadastrar(produto);

  return res.send(paginaMensagem("Produto cadastrado com sucesso!", true));
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
