import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "cursos.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS cursos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    descricao TEXT NOT NULL,
    carga_horaria INTEGER NOT NULL,
    modalidade TEXT NOT NULL,
    situacao TEXT NOT NULL
  );
`);

export default db;
