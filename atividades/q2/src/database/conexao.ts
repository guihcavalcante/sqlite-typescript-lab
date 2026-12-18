import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "contatos.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS contatos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    telefone TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
  );
`);

export default db;
