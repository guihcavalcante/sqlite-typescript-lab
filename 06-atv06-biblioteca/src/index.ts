import Database from "better-sqlite3";
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

async function main(){
  const terminal = createInterface({ input, output });
  const db = new Database('biblioteca.db');

    db.exec(`
        CREATE TABLE IF NOT EXISTS livros(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            autor TEXT NOT NULL,
            ano_publicacao INTEGER NOT NULL,
            quantidade INTEGER NOT NULL
        ); 
    `)

    try {
        const inserir = db.prepare(`
            INSERT INTO livros(titulo,autos,ano_publicacao,quantidade)
            VALUES (?,?,?,?)  
        `);

        let contador = 0

        while(true){
            const titulo = (await terminal.question(`Qual é titulo: `));
            const autor = (await terminal.question(`Qual é o autor: `));
            const ano_publicacao = (await terminal.question(`Qual o ano de publicação: `)).trim();
            const quantidade = (await terminal.question(`Qual a quantidade: `)).trim();
        
            if(titulo.length===0 || autor.length===0){
                console.log(`O não pode está vazio`);
                return;
            }
            if(!Number.isInteger(ano_publicacao)||Number(ano_publicacao)<=0){
                console.log(`Informe um ano de publicação válido!`);
                return;
            }
            if(!Number.isInteger(quantidade)||Number(quantidade)<0){
                console.log(`Informe uma quantidade válida!`);
                return;
            }

            inserir.run(titulo, autor, ano_publicacao, quantidade)
            contador++

            if(contador === 3) {
                break
            }
        }
    }

}