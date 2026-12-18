import express, { Request, Response } from "express";
import path from "path";
import Curso, { SITUACOES_VALIDAS } from "./models/Curso";
import CursoRepository from "./repositories/CursoRepository";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;
const repository = new CursoRepository();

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
  <title>Cursos</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Cadastrar curso</a> | <a href="/cursos">Ver cursos</a></p>
</body>
</html>`;
}

app.post("/cursos/cadastrar", (req: Request, res: Response) => {
  try {
    const curso = new Curso(
      String(req.body.nome ?? ""),
      String(req.body.descricao ?? ""),
      Number(req.body.cargaHoraria),
      String(req.body.modalidade ?? ""),
      String(req.body.situacao ?? "Ativo")
    );
    repository.cadastrar(curso);
    return res.send(paginaMensagem("Curso cadastrado com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao cadastrar curso."));
  }
});

app.get("/cursos", (req: Request, res: Response) => {
  const busca = String(req.query.busca ?? "").trim();
  const filtroSituacao = String(req.query.situacao ?? "").trim();

  const todosCursos = repository.listar(busca);
  // Desafio adicional: usa filter() para separar ativos e inativos e mostrar as quantidades
  const ativos = todosCursos.filter((c) => c.situacao === "Ativo");
  const inativos = todosCursos.filter((c) => c.situacao === "Inativo");

  const cursos =
    filtroSituacao === "Ativo"
      ? ativos
      : filtroSituacao === "Inativo"
      ? inativos
      : todosCursos;

  const linhas = cursos
    .map((c) => {
      const proximaSituacao = c.situacao === "Ativo" ? "Inativo" : "Ativo";
      return `<tr>
        <td>${escapeHtml(c.id)}</td>
        <td>${escapeHtml(c.nome)}</td>
        <td>${escapeHtml(c.descricao)}</td>
        <td>${escapeHtml(c.cargaHoraria)}h</td>
        <td>${escapeHtml(c.modalidade)}</td>
        <td>${escapeHtml(c.situacao)}</td>
        <td>
          <form action="/cursos/${c.id}/situacao" method="POST">
            <input type="hidden" name="situacao" value="${proximaSituacao}">
            <button type="submit">Marcar como ${proximaSituacao}</button>
          </form>
          <a href="/cursos/${c.id}/editar">Editar</a>
          <form action="/cursos/${c.id}/excluir" method="POST">
            <button type="submit">Excluir</button>
          </form>
        </td>
      </tr>`;
    })
    .join("");

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Lista de Cursos</title>
</head>
<body>
  <h1>Cursos Cadastrados</h1>
  <p>
    <a href="/">Cadastrar curso</a> |
    <a href="/cursos">Todos (${todosCursos.length})</a> |
    <a href="/cursos?situacao=Ativo">Ativos (${ativos.length})</a> |
    <a href="/cursos?situacao=Inativo">Inativos (${inativos.length})</a>
  </p>

  <form action="/cursos" method="GET">
    <label for="busca">Pesquisar por nome:</label>
    <input type="text" id="busca" name="busca" value="${escapeHtml(busca)}">
    <button type="submit">Pesquisar</button>
    <a href="/cursos">Limpar</a>
  </form>
  <br>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Nome</th>
        <th>Descrição</th>
        <th>Carga Horária</th>
        <th>Modalidade</th>
        <th>Situação</th>
        <th>Ações</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="7">Nenhum curso encontrado.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.get("/cursos/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  const curso = repository.buscarPorId(id);
  if (!curso) {
    return res.status(404).send(paginaMensagem("Curso não encontrado."));
  }

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Editar Curso</title>
</head>
<body>
  <h1>Editar Curso</h1>

  <form action="/cursos/${id}/editar" method="POST">
    <label for="nome">Nome:</label>
    <input type="text" id="nome" name="nome" value="${escapeHtml(curso.nome)}" required>
    <br><br>

    <label for="descricao">Descrição:</label>
    <input type="text" id="descricao" name="descricao" value="${escapeHtml(curso.descricao)}" required>
    <br><br>

    <label for="cargaHoraria">Carga horária:</label>
    <input type="number" id="cargaHoraria" name="cargaHoraria" min="1" step="1" value="${escapeHtml(curso.cargaHoraria)}" required>
    <br><br>

    <label for="modalidade">Modalidade:</label>
    <select id="modalidade" name="modalidade" required>
      <option value="Presencial" ${curso.modalidade === "Presencial" ? "selected" : ""}>Presencial</option>
      <option value="EAD" ${curso.modalidade === "EAD" ? "selected" : ""}>EAD</option>
      <option value="Híbrida" ${curso.modalidade === "Híbrida" ? "selected" : ""}>Híbrida</option>
    </select>
    <br><br>

    <label for="situacao">Situação:</label>
    <select id="situacao" name="situacao" required>
      <option value="Ativo" ${curso.situacao === "Ativo" ? "selected" : ""}>Ativo</option>
      <option value="Inativo" ${curso.situacao === "Inativo" ? "selected" : ""}>Inativo</option>
    </select>
    <br><br>

    <button type="submit">Salvar alterações</button>
  </form>

  <p><a href="/cursos">Voltar à lista</a></p>
</body>
</html>`);
});

app.post("/cursos/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  try {
    const curso = new Curso(
      String(req.body.nome ?? ""),
      String(req.body.descricao ?? ""),
      Number(req.body.cargaHoraria),
      String(req.body.modalidade ?? ""),
      String(req.body.situacao ?? "Ativo"),
      id
    );
    if (!repository.atualizar(id, curso)) {
      return res.status(404).send(paginaMensagem("Curso não encontrado."));
    }
    return res.send(paginaMensagem("Curso atualizado com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao atualizar curso."));
  }
});

app.post("/cursos/:id/situacao", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const situacao = String(req.body.situacao ?? "").trim();

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  if (!SITUACOES_VALIDAS.includes(situacao)) {
    return res.status(400).send(paginaMensagem("Situação inválida."));
  }

  if (!repository.atualizarSituacao(id, situacao)) {
    return res.status(404).send(paginaMensagem("Curso não encontrado."));
  }

  return res.redirect("/cursos");
});

app.post("/cursos/:id/excluir", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  if (!repository.excluir(id)) {
    return res.status(404).send(paginaMensagem("Curso não encontrado."));
  }

  return res.redirect("/cursos");
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
