import Database from "better-sqlite3";
import { createInterface } from "node:readline";
import { stdin as input, stdout as output } from "node:process";

async function main() {
    const terminal = createInterface({input, output});
    const db = new Database('agenda.db');

    db.exec(`
        CREATE TABLE IF NOT EXISTS contatos(
            
        )
    `)
}