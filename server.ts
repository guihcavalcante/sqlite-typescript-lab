import express, { Request, Response } from "express";
import { spawn, ChildProcess } from "child_process";
import path from "path";

const app = express();
const PORTA = 3000;
const PORTA_ATIVIDADE = 3001;

interface AtividadeInfo {
  id: string;
  titulo: string;
  etapa: string;
  tipo: "web" | "terminal";
}

const ATIVIDADES: AtividadeInfo[] = [
  { id: "q1", titulo: "Biblioteca: cadastro de livros", etapa: "Etapa 1", tipo: "terminal" },
  { id: "q2", titulo: "Agenda de contatos", etapa: "Etapa 1", tipo: "web" },
  { id: "q3", titulo: "Controle de estoque", etapa: "Etapa 1", tipo: "web" },
  { id: "q4", titulo: "Cadastro de alunos e notas", etapa: "Etapa 1", tipo: "web" },
  { id: "q5", titulo: "Sistema de tarefas", etapa: "Etapa 1", tipo: "web" },
  { id: "q6", titulo: "Cadastro de produtos (CREATE)", etapa: "Etapa 1 - CRUD", tipo: "web" },
  { id: "q7", titulo: "Consulta de alunos (READ)", etapa: "Etapa 1 - CRUD", tipo: "web" },
  { id: "q8", titulo: "Exclusão de contatos (DELETE)", etapa: "Etapa 1 - CRUD", tipo: "web" },
  { id: "q9", titulo: "Atualização de funcionários (UPDATE)", etapa: "Etapa 1 - CRUD", tipo: "web" },
  { id: "q10", titulo: "Sistema de cadastro de livros", etapa: "Etapa 2", tipo: "web" },
  { id: "q11", titulo: "Controle de estoque de papelaria", etapa: "Etapa 2", tipo: "web" },
  { id: "q12", titulo: "Sistema de gerenciamento de tarefas", etapa: "Etapa 2", tipo: "web" },
  { id: "q13", titulo: "Cadastro e gerenciamento de cursos", etapa: "Etapa 2", tipo: "web" },
  { id: "q14", titulo: "Sistema de cadastro de veículos (Herança/Polimorfismo)", etapa: "Etapa 3", tipo: "web" },
  { id: "q15", titulo: "Cadastro de produtos com validação e encapsulamento", etapa: "Etapa 3", tipo: "web" },
  { id: "q16", titulo: "Sistema de gerenciamento de despesas pessoais", etapa: "Etapa 3", tipo: "web" },
  { id: "q17", titulo: "Sistema de gerenciamento de chamados técnicos", etapa: "Etapa 3", tipo: "web" },
  { id: "q18", titulo: "Sistema de gerenciamento de pequena empresa (Integrador)", etapa: "Etapa 4", tipo: "web" },
];

let processoAtivo: ChildProcess | null = null;
let atividadeAtiva: AtividadeInfo | null = null;

function escapeHtml(valor: string): string {
  return valor
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function encerrarAtividadeAtiva(): Promise<void> {
  if (!processoAtivo) {
    atividadeAtiva = null;
    return;
  }

  const proc = processoAtivo;
  processoAtivo = null;
  atividadeAtiva = null;

  await new Promise<void>((resolve) => {
    proc.once("exit", () => resolve());
    proc.kill("SIGTERM");
    setTimeout(() => {
      try {
        proc.kill("SIGKILL");
      } catch {
        // processo já encerrado
      }
      resolve();
    }, 1000);
  });
}

async function iniciarAtividade(info: AtividadeInfo): Promise<void> {
  await encerrarAtividadeAtiva();

  const pasta = path.join(process.cwd(), "atividades", info.id);
  const tsxBin = path.join(process.cwd(), "node_modules", ".bin", "tsx");

  const proc = spawn(tsxBin, ["src/server.ts"], {
    cwd: pasta,
    env: {
      ...process.env,
      PORT: String(PORTA_ATIVIDADE),
      NODE_PATH: path.join(process.cwd(), "node_modules"),
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let erroSaida = "";
  proc.stderr.on("data", (chunk) => {
    erroSaida += String(chunk);
  });

  processoAtivo = proc;
  atividadeAtiva = info;

  const limite = Date.now() + 6000;
  while (Date.now() < limite) {
    if (proc.exitCode !== null) {
      processoAtivo = null;
      atividadeAtiva = null;
      throw new Error(`Falha ao iniciar ${info.id}: ${erroSaida || "processo encerrado"}`);
    }
    try {
      await fetch(`http://127.0.0.1:${PORTA_ATIVIDADE}/`);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 120));
    }
  }

  await encerrarAtividadeAtiva();
  throw new Error(`Tempo esgotado ao iniciar ${info.id}.`);
}

function renderizarHub(erro = ""): string {
  const linhas = ATIVIDADES.map((a) => {
    const acao =
      a.tipo === "web"
        ? `<form action="/_hub/abrir/${a.id}" method="POST" style="display:inline">
             <button type="submit">Abrir ${a.id.toUpperCase()}</button>
           </form>`
        : `<span>Terminal: <code>cd atividades/${a.id} && npm run dev</code></span>`;

    const destaque = atividadeAtiva?.id === a.id ? " <strong>(Ativa)</strong>" : "";

    return `<tr>
      <td><strong>${escapeHtml(a.id.toUpperCase())}</strong>${destaque}</td>
      <td>${escapeHtml(a.etapa)}</td>
      <td>${escapeHtml(a.titulo)}</td>
      <td>${acao}</td>
    </tr>`;
  }).join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Atividades SQLite + TypeScript</title>
</head>
<body>
  <h1>Atividades de Banco de Dados (q1 a q18)</h1>
  <p>Escolha uma atividade web abaixo para testar diretamente no navegador.</p>
  ${
    atividadeAtiva
      ? `<p>Atividade ativa no momento: <strong>${escapeHtml(atividadeAtiva.id.toUpperCase())} - ${escapeHtml(atividadeAtiva.titulo)}</strong> | <a href="/">Ir para a atividade</a></p>`
      : ""
  }
  ${erro ? `<p style="color:red"><strong>${escapeHtml(erro)}</strong></p>` : ""}

  <table border="1" cellpadding="6">
    <thead>
      <tr>
        <th>Pasta</th>
        <th>Etapa</th>
        <th>Atividade</th>
        <th>Ação</th>
      </tr>
    </thead>
    <tbody>
      ${linhas}
    </tbody>
  </table>
</body>
</html>`;
}

app.get("/_hub", (_req: Request, res: Response) => {
  return res.send(renderizarHub());
});

app.post("/_hub/abrir/:id", async (req: Request, res: Response) => {
  const info = ATIVIDADES.find((a) => a.id === req.params.id && a.tipo === "web");
  if (!info) {
    return res.status(404).send(renderizarHub("Atividade não encontrada."));
  }

  try {
    await iniciarAtividade(info);
    return res.redirect("/");
  } catch (erro) {
    return res
      .status(500)
      .send(renderizarHub(erro instanceof Error ? erro.message : "Erro ao abrir atividade."));
  }
});

app.post("/_hub/parar", async (_req: Request, res: Response) => {
  await encerrarAtividadeAtiva();
  return res.redirect("/_hub");
});

// Proxy para a atividade ativa (ou exibe o hub se nenhuma estiver selecionada)
app.use(express.raw({ type: "*/*", limit: "2mb" }), async (req: Request, res: Response) => {
  if (!atividadeAtiva || !processoAtivo) {
    return res.send(renderizarHub());
  }

  try {
    const destino = `http://127.0.0.1:${PORTA_ATIVIDADE}${req.originalUrl}`;
    const headers: Record<string, string> = {};
    if (req.headers["content-type"]) {
      headers["content-type"] = String(req.headers["content-type"]);
    }

    const temCorpo = req.method !== "GET" && req.method !== "HEAD";
    const resposta = await fetch(destino, {
      method: req.method,
      headers,
      body: temCorpo && Buffer.isBuffer(req.body) ? new Uint8Array(req.body) : undefined,
      redirect: "manual",
    });

    res.status(resposta.status);

    const location = resposta.headers.get("location");
    if (location) {
      res.setHeader("location", location);
    }

    const contentType = resposta.headers.get("content-type") || "";
    if (contentType) {
      res.setHeader("content-type", contentType);
    }

    if (contentType.includes("text/html")) {
      let html = await resposta.text();
      const barra = `<div style="background:#f2f2f2;padding:8px 12px;border-bottom:1px solid #ccc;margin-bottom:12px;font-family:sans-serif;font-size:14px;">
        <strong>${escapeHtml(atividadeAtiva.id.toUpperCase())}</strong> - ${escapeHtml(atividadeAtiva.titulo)}
        | <a href="/_hub">Trocar atividade</a>
      </div>`;
      html = html.includes("<body>") ? html.replace("<body>", `<body>${barra}`) : barra + html;
      return res.send(html);
    }

    const buffer = Buffer.from(await resposta.arrayBuffer());
    return res.send(buffer);
  } catch {
    await encerrarAtividadeAtiva();
    return res.status(502).send(renderizarHub("A atividade foi encerrada. Selecione novamente."));
  }
});

process.on("SIGTERM", () => {
  void encerrarAtividadeAtiva().finally(() => process.exit(0));
});
process.on("SIGINT", () => {
  void encerrarAtividadeAtiva().finally(() => process.exit(0));
});

app.listen(PORTA, "0.0.0.0", () => {
  console.log(`Hub de atividades rodando em http://localhost:${PORTA}`);
});
