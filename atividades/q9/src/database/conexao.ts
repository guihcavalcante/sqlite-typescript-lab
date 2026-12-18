import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "empresa.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS funcionarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cargo TEXT NOT NULL,
    salario REAL NOT NULL,
    setor TEXT NOT NULL
  );
`);

// Insere 5 funcionários iniciais se a tabela estiver vazia
const total = db.prepare("SELECT COUNT(*) AS qtd FROM funcionarios").get() as { qtd: number };
if (total.qtd === 0) {
  const inserir = db.prepare(
    "INSERT INTO funcionarios (nome, cargo, salario, setor) VALUES (?, ?, ?, ?)"
  );
  inserir.run("João Pedro Lima", "Analista de Suporte", 3200, "TI");
  inserir.run("Larissa Souza", "Assistente Financeiro", 2800, "Financeiro");
  inserir.run("Marcos Vinicius", "Vendedor", 2400, "Comercial");
  inserir.run("Natália Ribeiro", "Coordenadora de RH", 4500, "Recursos Humanos");
  inserir.run("Rafael Gomes", "Desenvolvedor Júnior", 3800, "TI");
}

export default db;
