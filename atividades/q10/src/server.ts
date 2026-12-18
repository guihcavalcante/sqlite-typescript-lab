import express, { Request, Response } from "express";
import path from "path";
import Livro from "./models/Livro";
import LivroRepository from "./repositories/LivroRepository";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;
const repository = new LivroRepository();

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
  <title>Cadastro de Livros</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Cadastrar livro</a> | <a href="/livros">Ver livros</a></p>
</body>
</html>`;
}

function lerLivroDoFormulario(req: Request): Livro {
  const titulo = String(req.body.titulo ?? "").trim();
  const autor = String(req.body.autor ?? "").trim();
  const editora = String(req.body.editora ?? "").trim();
  const ano = Number(req.body.ano);
  const categoria = String(req.body.categoria ?? "").trim();

  if (!titulo || !autor || !editora || !categoria) {
    throw new Error("Todos os campos de texto são obrigatórios.");
  }

  if (!Number.isInteger(ano) || ano <= 0) {
    throw new Error("Informe um ano de publicação válido.");
  }

  return new Livro(titulo, autor, editora, ano, categoria);
}

app.post("/livros/cadastrar", (req: Request, res: Response) => {
  try {
    const livro = lerLivroDoFormulario(req);
    repository.cadastrar(livro);
    return res.send(paginaMensagem("Livro cadastrado com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao cadastrar livro."));
  }
});

app.get("/livros", (req: Request, res: Response) => {
  const busca = String(req.query.busca ?? "").trim();
  const livros = repository.listar(busca);

  const linhas = livros
    .map(
      (l) => `<tr>
        <td>${escapeHtml(l.id)}</td>
        <td>${escapeHtml(l.titulo)}</td>
        <td>${escapeHtml(l.autor)}</td>
        <td>${escapeHtml(l.editora)}</td>
        <td>${escapeHtml(l.ano)}</td>
        <td>${escapeHtml(l.categoria)}</td>
        <td>
          <a href="/livros/${l.id}/editar">Editar</a>
          <form action="/livros/${l.id}/excluir" method="POST">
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
  <title>Acervo de Livros</title>
</head>
<body>
  <h1>Livros Cadastrados</h1>
  <p><a href="/">Cadastrar novo livro</a></p>

  <form action="/livros" method="GET">
    <label for="busca">Pesquisar por título ou autor:</label>
    <input type="text" id="busca" name="busca" value="${escapeHtml(busca)}">
    <button type="submit">Pesquisar</button>
    <a href="/livros">Limpar</a>
  </form>
  <br>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Título</th>
        <th>Autor</th>
        <th>Editora</th>
        <th>Ano</th>
        <th>Categoria</th>
        <th>Ações</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="7">Nenhum livro encontrado.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.get("/livros/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  const livro = repository.buscarPorId(id);
  if (!livro) {
    return res.status(404).send(paginaMensagem("Livro não encontrado."));
  }

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Editar Livro</title>
</head>
<body>
  <h1>Editar Livro</h1>

  <form action="/livros/${id}/editar" method="POST">
    <label for="titulo">Título:</label>
    <input type="text" id="titulo" name="titulo" value="${escapeHtml(livro.titulo)}" required>
    <br><br>

    <label for="autor">Autor:</label>
    <input type="text" id="autor" name="autor" value="${escapeHtml(livro.autor)}" required>
    <br><br>

    <label for="editora">Editora:</label>
    <input type="text" id="editora" name="editora" value="${escapeHtml(livro.editora)}" required>
    <br><br>

    <label for="ano">Ano:</label>
    <input type="number" id="ano" name="ano" min="1" step="1" value="${escapeHtml(livro.ano)}" required>
    <br><br>

    <label for="categoria">Categoria:</label>
    <input type="text" id="categoria" name="categoria" value="${escapeHtml(livro.categoria)}" required>
    <br><br>

    <button type="submit">Salvar alterações</button>
  </form>

  <p><a href="/livros">Voltar à lista</a></p>
</body>
</html>`);
});

app.post("/livros/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  try {
    const livro = lerLivroDoFormulario(req);
    const atualizado = repository.atualizar(id, livro);
    if (!atualizado) {
      return res.status(404).send(paginaMensagem("Livro não encontrado."));
    }
    return res.send(paginaMensagem("Livro atualizado com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao atualizar livro."));
  }
});

app.post("/livros/:id/excluir", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  if (!repository.excluir(id)) {
    return res.status(404).send(paginaMensagem("Livro não encontrado."));
  }

  return res.redirect("/livros");
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
