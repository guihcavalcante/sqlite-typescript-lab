import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "escola.db"));

// Habilita a verificação de chaves estrangeiras no SQLite
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS alunos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS notas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    aluno_id INTEGER NOT NULL,
    disciplina TEXT NOT NULL,
    nota REAL NOT NULL,
    FOREIGN KEY (aluno_id) REFERENCES alunos(id)
  );
`);

export default db;
