import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "escola.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS alunos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    matricula TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL,
    curso TEXT NOT NULL
  );
`);

// Insere 5 alunos iniciais se a tabela estiver vazia
const total = db.prepare("SELECT COUNT(*) AS qtd FROM alunos").get() as { qtd: number };
if (total.qtd === 0) {
  const inserir = db.prepare(
    "INSERT INTO alunos (nome, matricula, email, curso) VALUES (?, ?, ?, ?)"
  );
  inserir.run("Ana Clara Silva", "2025001", "ana.clara@escola.edu.br", "Informática");
  inserir.run("Bruno Henrique Santos", "2025002", "bruno.santos@escola.edu.br", "Informática");
  inserir.run("Camila Oliveira", "2025003", "camila.oliveira@escola.edu.br", "Administração");
  inserir.run("Diego Ferreira", "2025004", "diego.ferreira@escola.edu.br", "Eletrotécnica");
  inserir.run("Eduarda Lima", "2025005", "eduarda.lima@escola.edu.br", "Informática");
}

export default db;
