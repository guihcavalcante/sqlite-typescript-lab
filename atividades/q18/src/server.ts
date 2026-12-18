import express, { Request, Response } from "express";
import path from "path";
import Produto from "./models/Produto";
import Funcionario from "./models/Funcionario";
import ProdutoRepository from "./repositories/ProdutoRepository";
import FuncionarioRepository from "./repositories/FuncionarioRepository";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;
const produtoRepo = new ProdutoRepository();
const funcionarioRepo = new FuncionarioRepository();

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

function paginaMensagem(mensagem: string, voltarHref: string, sucesso = false): string {
  const cor = sucesso ? "green" : "red";
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Sistema da Empresa</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Início</a> | <a href="${voltarHref}">Voltar</a></p>
</body>
</html>`;
}

// Página inicial com resumo calculado direto do banco + 5 produtos com menor estoque
app.get("/", (_req: Request, res: Response) => {
  const produtos = produtoRepo.listar();
  const funcionarios = funcionarioRepo.listar();
  const menorEstoque = produtoRepo.listarMenorEstoque(5);

  const totalProdutos = produtos.length;
  const totalUnidades = produtos.reduce((soma, p) => soma + p.quantidade, 0);
  const valorTotalEstoque = produtos.reduce((soma, p) => soma + p.valorTotalEstoque(), 0);
  const totalFuncionarios = funcionarios.length;

  const linhasMenorEstoque = menorEstoque
    .map(
      (p) => `<tr>
        <td>${escapeHtml(p.nome)}</td>
        <td>${escapeHtml(p.quantidade)}</td>
        <td>R$ ${p.preco.toFixed(2)}</td>
      </tr>`
    )
    .join("");

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sistema de Gerenciamento da Empresa</title>
</head>
<body>
  <h1>Sistema de Gerenciamento da Empresa</h1>
  <nav>
    <a href="/">Início</a> |
    <a href="/produtos">Gerenciar Produtos</a> |
    <a href="/funcionarios">Gerenciar Funcionários</a>
  </nav>
  <hr>

  <h2>Resumo Geral</h2>
  <ul>
    <li><strong>Quantidade de produtos cadastrados:</strong> ${totalProdutos}</li>
    <li><strong>Quantidade total de unidades em estoque:</strong> ${totalUnidades}</li>
    <li><strong>Quantidade de funcionários cadastrados:</strong> ${totalFuncionarios}</li>
    <li><strong>Valor total estimado do estoque:</strong> R$ ${valorTotalEstoque.toFixed(2)}</li>
  </ul>

  <h2>Relatório: 5 Produtos com Menor Quantidade em Estoque</h2>
  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>Produto</th>
        <th>Quantidade</th>
        <th>Preço Unitário</th>
      </tr>
    </thead>
    <tbody>
      ${linhasMenorEstoque || '<tr><td colspan="3">Nenhum produto cadastrado.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

// ================= PRODUTOS =================

app.get("/produtos", (req: Request, res: Response) => {
  const busca = String(req.query.busca ?? "").trim();
  const estoqueBaixo = req.query.estoqueBaixo === "1";

  const todos = produtoRepo.listar(busca);
  const produtos = estoqueBaixo ? todos.filter((p) => p.estoqueBaixo()) : todos;

  const linhas = produtos
    .map(
      (p) => `<tr>
        <td>${escapeHtml(p.id)}</td>
        <td>${escapeHtml(p.nome)}</td>
        <td>${escapeHtml(p.descricao)}</td>
        <td>R$ ${p.preco.toFixed(2)}</td>
        <td>
          ${escapeHtml(p.quantidade)}
          ${p.estoqueBaixo() ? '<strong style="color:red"> (Estoque baixo)</strong>' : ""}
        </td>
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
  <title>Gerenciamento de Produtos</title>
</head>
<body>
  <h1>Gerenciamento de Produtos</h1>
  <p>
    <a href="/">Início</a> |
    <a href="/produtos.html">Novo produto</a> |
    <a href="/produtos">Todos</a> |
    <a href="/produtos?estoqueBaixo=1">Estoque baixo (&le; 5)</a> |
    <a href="/funcionarios">Funcionários</a>
  </p>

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
        <th>Descrição</th>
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

app.post("/produtos/cadastrar", (req: Request, res: Response) => {
  try {
    const produto = new Produto(
      String(req.body.nome ?? ""),
      String(req.body.descricao ?? ""),
      Number(req.body.preco),
      Number(req.body.quantidade)
    );
    produtoRepo.cadastrar(produto);
    return res.send(paginaMensagem("Produto cadastrado com sucesso!", "/produtos", true));
  } catch (erro) {
    return res
      .status(400)
      .send(
        paginaMensagem(
          erro instanceof Error ? erro.message : "Erro ao cadastrar produto.",
          "/produtos.html"
        )
      );
  }
});

app.get("/produtos/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido.", "/produtos"));
  }

  const p = produtoRepo.buscarPorId(id);
  if (!p) {
    return res.status(404).send(paginaMensagem("Produto não encontrado.", "/produtos"));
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
    <input type="text" id="nome" name="nome" value="${escapeHtml(p.nome)}" required>
    <br><br>

    <label for="descricao">Descrição:</label>
    <input type="text" id="descricao" name="descricao" value="${escapeHtml(p.descricao)}" required>
    <br><br>

    <label for="preco">Preço (R$):</label>
    <input type="number" id="preco" name="preco" step="0.01" min="0.01" value="${escapeHtml(p.preco)}" required>
    <br><br>

    <label for="quantidade">Quantidade:</label>
    <input type="number" id="quantidade" name="quantidade" step="1" min="0" value="${escapeHtml(p.quantidade)}" required>
    <br><br>

    <button type="submit">Salvar alterações</button>
  </form>
  <p><a href="/produtos">Voltar aos produtos</a></p>
</body>
</html>`);
});

app.post("/produtos/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido.", "/produtos"));
  }

  try {
    const produto = new Produto(
      String(req.body.nome ?? ""),
      String(req.body.descricao ?? ""),
      Number(req.body.preco),
      Number(req.body.quantidade),
      id
    );
    if (!produtoRepo.atualizar(id, produto)) {
      return res.status(404).send(paginaMensagem("Produto não encontrado.", "/produtos"));
    }
    return res.send(paginaMensagem("Produto atualizado com sucesso!", "/produtos", true));
  } catch (erro) {
    return res
      .status(400)
      .send(
        paginaMensagem(
          erro instanceof Error ? erro.message : "Erro ao atualizar produto.",
          `/produtos/${id}/editar`
        )
      );
  }
});

app.post("/produtos/:id/excluir", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido.", "/produtos"));
  }

  if (!produtoRepo.excluir(id)) {
    return res.status(404).send(paginaMensagem("Produto não encontrado.", "/produtos"));
  }

  return res.redirect("/produtos");
});

// ================= FUNCIONÁRIOS =================

app.get("/funcionarios", (req: Request, res: Response) => {
  const buscaNome = String(req.query.nome ?? "").trim();
  const buscaCargo = String(req.query.cargo ?? "").trim();

  const funcionarios = funcionarioRepo.listar(buscaNome, buscaCargo);

  const linhas = funcionarios
    .map(
      (f) => `<tr>
        <td>${escapeHtml(f.id)}</td>
        <td>${escapeHtml(f.nome)}</td>
        <td>${escapeHtml(f.cpf)}</td>
        <td>${escapeHtml(f.email)}</td>
        <td>${escapeHtml(f.cargo)}</td>
        <td>R$ ${f.salario.toFixed(2)}</td>
        <td>
          <a href="/funcionarios/${f.id}/editar">Editar</a>
          <form action="/funcionarios/${f.id}/excluir" method="POST">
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
  <title>Gerenciamento de Funcionários</title>
</head>
<body>
  <h1>Gerenciamento de Funcionários</h1>
  <p>
    <a href="/">Início</a> |
    <a href="/funcionarios.html">Novo funcionário</a> |
    <a href="/produtos">Produtos</a>
  </p>

  <form action="/funcionarios" method="GET">
    <label for="nome">Pesquisar por nome:</label>
    <input type="text" id="nome" name="nome" value="${escapeHtml(buscaNome)}">

    <label for="cargo">Filtrar por cargo:</label>
    <input type="text" id="cargo" name="cargo" value="${escapeHtml(buscaCargo)}">

    <button type="submit">Buscar</button>
    <a href="/funcionarios">Limpar</a>
  </form>
  <br>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Nome</th>
        <th>CPF</th>
        <th>E-mail</th>
        <th>Cargo</th>
        <th>Salário</th>
        <th>Ações</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="7">Nenhum funcionário encontrado.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.post("/funcionarios/cadastrar", (req: Request, res: Response) => {
  try {
    const funcionario = new Funcionario(
      String(req.body.nome ?? ""),
      String(req.body.cpf ?? ""),
      String(req.body.email ?? ""),
      String(req.body.cargo ?? ""),
      Number(req.body.salario)
    );
    funcionarioRepo.cadastrar(funcionario);
    return res.send(paginaMensagem("Funcionário cadastrado com sucesso!", "/funcionarios", true));
  } catch (erro: unknown) {
    if (
      erro &&
      typeof erro === "object" &&
      "code" in erro &&
      erro.code === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      return res
        .status(400)
        .send(paginaMensagem("Já existe um funcionário com esse CPF.", "/funcionarios.html"));
    }
    return res
      .status(400)
      .send(
        paginaMensagem(
          erro instanceof Error ? erro.message : "Erro ao cadastrar funcionário.",
          "/funcionarios.html"
        )
      );
  }
});

app.get("/funcionarios/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido.", "/funcionarios"));
  }

  const f = funcionarioRepo.buscarPorId(id);
  if (!f) {
    return res.status(404).send(paginaMensagem("Funcionário não encontrado.", "/funcionarios"));
  }

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Editar Funcionário</title>
</head>
<body>
  <h1>Editar Funcionário</h1>
  <form action="/funcionarios/${id}/editar" method="POST">
    <label for="nome">Nome:</label>
    <input type="text" id="nome" name="nome" value="${escapeHtml(f.nome)}" required>
    <br><br>

    <label for="cpf">CPF:</label>
    <input type="text" id="cpf" name="cpf" value="${escapeHtml(f.cpf)}" required>
    <br><br>

    <label for="email">E-mail:</label>
    <input type="email" id="email" name="email" value="${escapeHtml(f.email)}" required>
    <br><br>

    <label for="cargo">Cargo:</label>
    <input type="text" id="cargo" name="cargo" value="${escapeHtml(f.cargo)}" required>
    <br><br>

    <label for="salario">Salário (R$):</label>
    <input type="number" id="salario" name="salario" step="0.01" min="0.01" value="${escapeHtml(f.salario)}" required>
    <br><br>

    <button type="submit">Salvar alterações</button>
  </form>
  <p><a href="/funcionarios">Voltar aos funcionários</a></p>
</body>
</html>`);
});

app.post("/funcionarios/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido.", "/funcionarios"));
  }

  try {
    const funcionario = new Funcionario(
      String(req.body.nome ?? ""),
      String(req.body.cpf ?? ""),
      String(req.body.email ?? ""),
      String(req.body.cargo ?? ""),
      Number(req.body.salario),
      id
    );
    if (!funcionarioRepo.atualizar(id, funcionario)) {
      return res.status(404).send(paginaMensagem("Funcionário não encontrado.", "/funcionarios"));
    }
    return res.send(paginaMensagem("Funcionário atualizado com sucesso!", "/funcionarios", true));
  } catch (erro: unknown) {
    if (
      erro &&
      typeof erro === "object" &&
      "code" in erro &&
      erro.code === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      return res
        .status(400)
        .send(
          paginaMensagem("Já existe outro funcionário com esse CPF.", `/funcionarios/${id}/editar`)
        );
    }
    return res
      .status(400)
      .send(
        paginaMensagem(
          erro instanceof Error ? erro.message : "Erro ao atualizar funcionário.",
          `/funcionarios/${id}/editar`
        )
      );
  }
});

app.post("/funcionarios/:id/excluir", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido.", "/funcionarios"));
  }

  if (!funcionarioRepo.excluir(id)) {
    return res.status(404).send(paginaMensagem("Funcionário não encontrado.", "/funcionarios"));
  }

  return res.redirect("/funcionarios");
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
