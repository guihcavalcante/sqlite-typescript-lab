import express, { Request, Response } from "express";
import path from "path";
import ContatoRepository from "./repositories/ContatoRepository";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;
const repository = new ContatoRepository();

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

function paginaMensagem(mensagem: string): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Agenda de Contatos</title>
</head>
<body>
  <p><strong style="color:red">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/contatos">Voltar à lista de contatos</a></p>
</body>
</html>`;
}

app.get("/contatos", (_req: Request, res: Response) => {
  const contatos = repository.listar();

  const linhas = contatos
    .map(
      (c) => `<tr>
        <td>${escapeHtml(c.id)}</td>
        <td>${escapeHtml(c.nome)}</td>
        <td>${escapeHtml(c.telefone)}</td>
        <td>${escapeHtml(c.email)}</td>
        <td>${escapeHtml(c.empresa)}</td>
        <td>
          <form action="/contatos/${c.id}/excluir" method="POST">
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
  <title>Contatos</title>
</head>
<body>
  <h1>Contatos Cadastrados</h1>
  <p><a href="/">Voltar ao início</a></p>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Nome</th>
        <th>Telefone</th>
        <th>E-mail</th>
        <th>Empresa</th>
        <th>Ação</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="6">Nenhum contato cadastrado.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.post("/contatos/:id/excluir", (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  // Verifica se o contato existe antes de excluir
  const existente = repository.buscarPorId(id);
  if (!existente) {
    return res.status(404).send(paginaMensagem("Contato não encontrado."));
  }

  repository.excluir(id);
  return res.redirect("/contatos");
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
