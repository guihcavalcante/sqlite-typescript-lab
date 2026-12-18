import express, { Request, Response } from "express";
import path from "path";
import Veiculo from "./models/Veiculo";
import Carro from "./models/Carro";
import Motocicleta from "./models/Motocicleta";
import VeiculoRepository from "./repositories/VeiculoRepository";

const app = express();
const PORTA = Number(process.env.PORT) || 3000;
const repository = new VeiculoRepository();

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
  <title>Cadastro de Veículos</title>
</head>
<body>
  <p><strong style="color:${cor}">${escapeHtml(mensagem)}</strong></p>
  <p><a href="/">Cadastrar veículo</a> | <a href="/veiculos">Ver veículos</a></p>
</body>
</html>`;
}

function criarVeiculoDoFormulario(req: Request): Veiculo {
  const tipo = String(req.body.tipo ?? "").trim();
  const marca = String(req.body.marca ?? "").trim();
  const modelo = String(req.body.modelo ?? "").trim();
  const ano = Number(req.body.ano);
  const valorDiaria = Number(req.body.valorDiaria);

  if (!marca || !modelo) {
    throw new Error("Marca e modelo são obrigatórios.");
  }

  if (!Number.isInteger(ano) || ano < 1950) {
    throw new Error("Informe um ano válido.");
  }

  if (!Number.isFinite(valorDiaria) || valorDiaria <= 0) {
    throw new Error("O valor da diária deve ser maior que zero.");
  }

  if (tipo === "Carro") {
    const quantidadePortas = Number(req.body.quantidadePortas);
    if (!Number.isInteger(quantidadePortas) || quantidadePortas < 2 || quantidadePortas > 5) {
      throw new Error("Para carros, informe a quantidade de portas (entre 2 e 5).");
    }
    return new Carro(marca, modelo, ano, valorDiaria, quantidadePortas);
  }

  if (tipo === "Motocicleta") {
    const cilindradas = Number(req.body.cilindradas);
    if (!Number.isInteger(cilindradas) || cilindradas < 50) {
      throw new Error("Para motocicletas, informe as cilindradas (mínimo 50).");
    }
    return new Motocicleta(marca, modelo, ano, valorDiaria, cilindradas);
  }

  throw new Error("Tipo de veículo inválido. Escolha Carro ou Motocicleta.");
}

app.post("/veiculos/cadastrar", (req: Request, res: Response) => {
  try {
    const veiculo = criarVeiculoDoFormulario(req);
    repository.cadastrar(veiculo);
    return res.send(paginaMensagem("Veículo cadastrado com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao cadastrar veículo."));
  }
});

app.get("/veiculos", (_req: Request, res: Response) => {
  const veiculos = repository.listar();

  const linhas = veiculos
    .map(
      (v) => `<tr>
        <td>${escapeHtml(v.id)}</td>
        <td>${escapeHtml(v.getTipo())}</td>
        <td>${escapeHtml(v.marca)}</td>
        <td>${escapeHtml(v.modelo)}</td>
        <td>${escapeHtml(v.ano)}</td>
        <td>R$ ${v.valorDiaria.toFixed(2)}</td>
        <td>${escapeHtml(v.exibirDetalhes())}</td>
        <td>
          <a href="/veiculos/${v.id}/editar">Editar</a>
          <form action="/veiculos/${v.id}/excluir" method="POST">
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
  <title>Frota de Veículos</title>
</head>
<body>
  <h1>Veículos Cadastrados</h1>
  <p><a href="/">Cadastrar novo veículo</a></p>

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>ID</th>
        <th>Tipo</th>
        <th>Marca</th>
        <th>Modelo</th>
        <th>Ano</th>
        <th>Diária</th>
        <th>Detalhes (Polimorfismo)</th>
        <th>Ações</th>
      </tr>
    </thead>
    <tbody>
      ${linhas || '<tr><td colspan="8">Nenhum veículo cadastrado.</td></tr>'}
    </tbody>
  </table>
</body>
</html>`);
});

app.get("/veiculos/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  const v = repository.buscarPorId(id);
  if (!v) {
    return res.status(404).send(paginaMensagem("Veículo não encontrado."));
  }

  const tipo = v.getTipo();
  const portas = v instanceof Carro ? v.quantidadePortas : "";
  const cilindradas = v instanceof Motocicleta ? v.cilindradas : "";

  return res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Editar Veículo</title>
</head>
<body>
  <h1>Editar Veículo</h1>

  <form action="/veiculos/${id}/editar" method="POST">
    <label for="tipo">Tipo:</label>
    <select id="tipo" name="tipo" required>
      <option value="Carro" ${tipo === "Carro" ? "selected" : ""}>Carro</option>
      <option value="Motocicleta" ${tipo === "Motocicleta" ? "selected" : ""}>Motocicleta</option>
    </select>
    <br><br>

    <label for="marca">Marca:</label>
    <input type="text" id="marca" name="marca" value="${escapeHtml(v.marca)}" required>
    <br><br>

    <label for="modelo">Modelo:</label>
    <input type="text" id="modelo" name="modelo" value="${escapeHtml(v.modelo)}" required>
    <br><br>

    <label for="ano">Ano:</label>
    <input type="number" id="ano" name="ano" min="1950" step="1" value="${escapeHtml(v.ano)}" required>
    <br><br>

    <label for="valorDiaria">Valor da diária (R$):</label>
    <input type="number" id="valorDiaria" name="valorDiaria" min="0.01" step="0.01" value="${escapeHtml(v.valorDiaria)}" required>
    <br><br>

    <label for="quantidadePortas">Quantidade de portas (Carro):</label>
    <input type="number" id="quantidadePortas" name="quantidadePortas" min="2" max="5" step="1" value="${escapeHtml(portas)}">
    <br><br>

    <label for="cilindradas">Cilindradas (Motocicleta):</label>
    <input type="number" id="cilindradas" name="cilindradas" min="50" step="1" value="${escapeHtml(cilindradas)}">
    <br><br>

    <button type="submit">Salvar alterações</button>
  </form>

  <p><a href="/veiculos">Voltar à lista</a></p>
</body>
</html>`);
});

app.post("/veiculos/:id/editar", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  try {
    const veiculo = criarVeiculoDoFormulario(req);
    if (!repository.atualizar(id, veiculo)) {
      return res.status(404).send(paginaMensagem("Veículo não encontrado."));
    }
    return res.send(paginaMensagem("Veículo atualizado com sucesso!", true));
  } catch (erro) {
    return res
      .status(400)
      .send(paginaMensagem(erro instanceof Error ? erro.message : "Erro ao atualizar veículo."));
  }
});

app.post("/veiculos/:id/excluir", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).send(paginaMensagem("Identificador inválido."));
  }

  if (!repository.excluir(id)) {
    return res.status(404).send(paginaMensagem("Veículo não encontrado."));
  }

  return res.redirect("/veiculos");
});

app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});
