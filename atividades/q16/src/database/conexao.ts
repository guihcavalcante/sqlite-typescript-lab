import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "financas.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS lancamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    descricao TEXT NOT NULL,
    categoria TEXT NOT NULL,
    valor REAL NOT NULL,
    data TEXT NOT NULL,
    tipo TEXT NOT NULL
  );
`);

export default db;
