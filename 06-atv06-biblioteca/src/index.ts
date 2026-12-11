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
            quantidade INTEGER NOT NULL,
            UNIQUE(titulo, autor)
        ); 
    `);

    try {
        const inserir = db.prepare(`
            INSERT INTO livros(titulo,autor,ano_publicacao,quantidade)
            VALUES (?,?,?,?)  
        `);

        let contador = 0

        while(contador < 3){
            const titulo = (await terminal.question(`Qual é titulo: `)).trim();
            const autor = (await terminal.question(`Qual é o autor: `)).trim();
            const anoTexto = (await terminal.question(`Qual o ano de publicação: `)).trim();
            const qtdTexto = (await terminal.question(`Qual a quantidade: `)).trim();
            
            const anoPublicacao = Number(anoTexto)
            const quantidade = Number(qtdTexto)

            if(titulo.length===0 || autor.length===0){
                console.log(`Título e autor não podem ficar vazios.`);
                continue;
            }
            // '' vira 0 em número
            if(anoTexto === '' || !Number.isInteger(anoPublicacao)||Number(anoPublicacao)<=0){
                console.log(`Informe um ano de publicação válido!`);
                continue;
            }
            if(qtdTexto === '' || !Number.isInteger(quantidade)||Number(quantidade)<0){
                console.log(`Informe uma quantidade válida!`);
                continue;
            }

            try {
                inserir.run(titulo, autor, anoPublicacao, quantidade);
                contador++;
            } catch(erro) {
                if(
                    erro &&
                    typeof erro === 'object' &&
                    'code' in erro &&
                    erro.code === 'SQLITE_CONSTRAINT_UNIQUE'
                ) {
                    console.log('Esse livro já está cadastrado.')
                    continue
                }
                throw erro;
            }
        }

        const livros = db.prepare(`
            SELECT * FROM livros
            ORDER BY titulo    
        `).all();

        console.table(livros);

    } finally {
        terminal.close();
        db.close();
    }

}

main().catch((erro) => {
    console.error(`Ocorreu um erro: ${erro}`)
})