import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "biblioteca.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS livros (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    autor TEXT NOT NULL,
    editora TEXT NOT NULL,
    ano INTEGER NOT NULL,
    categoria TEXT NOT NULL
  );
`);

export default db;
