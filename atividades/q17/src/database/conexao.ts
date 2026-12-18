import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "suporte.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS chamados (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente TEXT NOT NULL,
    descricao_problema TEXT NOT NULL,
    tecnico_responsavel TEXT NOT NULL,
    data_abertura TEXT NOT NULL,
    status TEXT NOT NULL
  );
`);

export default db;
