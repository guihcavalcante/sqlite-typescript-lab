import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "agenda.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS contatos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    telefone TEXT NOT NULL,
    email TEXT NOT NULL,
    empresa TEXT NOT NULL
  );
`);

// Insere 5 contatos iniciais para teste se a tabela estiver vazia
const total = db.prepare("SELECT COUNT(*) AS qtd FROM contatos").get() as { qtd: number };
if (total.qtd === 0) {
  const inserir = db.prepare(
    "INSERT INTO contatos (nome, telefone, email, empresa) VALUES (?, ?, ?, ?)"
  );
  inserir.run("Carlos Mendes", "(79) 99911-2233", "carlos@techsol.com", "TechSol");
  inserir.run("Fernanda Costa", "(79) 99822-3344", "fernanda@nordestelog.com", "NordesteLog");
  inserir.run("Gabriel Rocha", "(79) 99733-4455", "gabriel@alphadev.com", "AlphaDev");
  inserir.run("Helena Alves", "(79) 99644-5566", "helena@contabilize.com", "Contabilize");
  inserir.run("Igor Nascimento", "(79) 99555-6677", "igor@mercadocentral.com", "Mercado Central");
}

export default db;
