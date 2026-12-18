import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "tarefas.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS tarefas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    descricao TEXT NOT NULL,
    responsavel TEXT NOT NULL,
    prioridade TEXT NOT NULL,
    status TEXT NOT NULL
  );
`);

export default db;
