import express, { Request, Response } from "express";
import path from "path";
import AlunoRepository from "./repositories/AlunoRepository";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;
const repository = new AlunoRepository();

app.use(express.static(path.join(process.cwd(), "public")));

function escapeHtml(valor: string | number | undefined): string {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

app.get("/alunos", (_req: Request, res: Response) => {
  const alunos = repository.listar();

  const conteudo =
    alunos.length === 0
      ? "<p>Não há alunos cadastrados no momento.</p>"
      : `<table border="1" cellpadding="6">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Matrícula</th>
              <th>E-mail</th>
              <th>Curso</th>
            </tr>
          </thead>
          <tbody>
            ${alunos
              .map(
                (a) => `<tr>
                  <td>${escapeHtml(a.id)}</td>
                  <td>${escapeHtml(a.nome)}</td>
                  <td>${escapeHtml(a.matricula)}</td>
                  <td>${escapeHtml(a.email)}</td>
                  <td>${escapeHtml(a.curso)}</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>`;

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Alunos Matriculados</title>
</head>
<body>
  <h1>Alunos Matriculados</h1>
  <p><a href="/">Voltar ao início</a></p>
  ${conteudo}
</body>
</html>`);
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
