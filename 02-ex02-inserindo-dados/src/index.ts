import Database from 'better-sqlite3';

const db = new Database('escola.db');

db.exec(`
    CREATE TABLE IF NOT EXISTS cursos(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        carga_horaria INTEGER NOT NULL
    );
`);

const inserir = db.prepare(
    'INSERT INTO cursos (nome, carga_horaria) VALUES (?, ?)'
);

inserir.run('Análise e Desenvolvimento de Sistemas', 2000);
inserir.run('Redes de Computadores', 1200);
inserir.run('Informática Básica', 40);

const cursos = db.prepare('SELECT * FROM cursos').all();
console.log("Cursos cadastrados.")
console.table(cursos);
db.close();