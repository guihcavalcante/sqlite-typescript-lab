import db from './database';

const tabelas = db.prepare(`
    SELECT name FROM sqlite_master
    WHERE type = 'table'    
`).all();

const inserir = db.prepare(
    'INSERT OR IGNORE INTO alunos (nome, email) VALUES (?, ?);'
)

inserir.run('Ana Souza', 'ana@gmail.com');

const itensTabelas = db.prepare('SELECT * FROM alunos;');

console.log('Tabelas encontradas: ', tabelas);
console.log(itensTabelas.all());