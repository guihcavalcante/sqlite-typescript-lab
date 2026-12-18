import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "locadora.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS veiculos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo TEXT NOT NULL,
    marca TEXT NOT NULL,
    modelo TEXT NOT NULL,
    ano INTEGER NOT NULL,
    valor_diaria REAL NOT NULL,
    quantidade_portas INTEGER,
    cilindradas INTEGER
  );
`);

export default db;
