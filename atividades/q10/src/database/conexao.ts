// ARQUIVO DE CONEXÃO: centraliza a abertura do banco SQLite e a criação da tabela.
import Database from "better-sqlite3";
import path from "path";

// O arquivo loja.db será criado na pasta em que o projeto for iniciado,
// caso ainda não exista.
const caminhoBanco = path.join(process.cwd(), "loja.db");
const db = new Database(caminhoBanco);

// exec() executa instruções SQL. Aqui usamos CREATE TABLE IF NOT EXISTS
// para criar a tabela apenas quando ela ainda não existe.
db.exec(`
    CREATE TABLE IF NOT EXISTS produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        preco REAL NOT NULL,
        quantidade INTEGER NOT NULL
    );
`);

// Exportamos a conexão para que o repositório possa executar consultas SQL.
export default db;
