import Database from "better-sqlite3";
import express, { Request, Response } from "express";

const app = express()
const PORTA = 3000
const db = new Database('contatos.db')

db.exec(`
    CREATE TABLE IF NOT EXISTS contatos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        telefone VARCHAR(14) NOT NULL,
        email TEXT NOT NULL UNIQUE
    );
`)

app.use(express.urlencoded({extended: false}))
app.use(express.static('public'))

app.post('/contatos', (req: Request, res: Response) => {
    const nome = String(req.body.nome ?? "").trim()
    const telefone = String(req.body.telefone ?? "").trim()
    const email = String(req.body.email ?? "").trim()

    if(nome.length === 0 || telefone.length === 0 || email.length === 0 || (!email.includes('@') && !email.includes('.com'))) {
        return res.status(400).send("Dados inválidos. Volte e confira o formulário.")
    }

    const inserir = db.prepare(`
        INSERT INTO contatos(nome, telefone, email) VALUES (?, ?, ?);
    `)

    inserir.run(nome, telefone, email)
    return res.send("Contato cadastrado!")
})