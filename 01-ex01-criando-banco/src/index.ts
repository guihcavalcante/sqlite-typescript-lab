import Database from 'better-sqlite3';

const db = new Database('escola.db');

db.exec(`
    CREATE TABLE IF NOT EXISTS cursos(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        carga_horaria INTEGER NOT NULL
    );
`);

console.log("Banco e tabela cursos criados/verificados!");

const tabelas = db.prepare(`
    SELECT name FROM sqlite_master
    WHERE type = 'table';
`).all();

console.log(tabelas);
db.close();