import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "papelaria.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    categoria TEXT NOT NULL,
    preco REAL NOT NULL,
    quantidade INTEGER NOT NULL
  );
`);

export default db;
