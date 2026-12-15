// REPOSITÓRIO: concentra o acesso ao banco de dados.
// Estude a relação entre cada método daqui e os comandos SQL utilizados.
import db from "../database/conexao";
import Produto from "../models/Produto";

// Interface que descreve o formato de cada linha retornada pelo SQLite.
interface ProdutoRow { id: number; nome: string; preco: number; quantidade: number; }

export default class ProdutoRepository {
    // READ (listar): all() retorna todos os registros encontrados em um array.
    listar(): Produto[] {
        const registros = db.prepare(`SELECT id, nome, preco, quantidade FROM produtos ORDER BY nome`).all() as ProdutoRow[];
        // map() percorre as linhas e transforma cada uma em um objeto Produto.
        return registros.map(r => new Produto(r.nome, r.preco, r.quantidade, r.id));
    }

    // READ (buscar um): get() retorna um registro ou undefined se não encontrar.
    // O ? é um parâmetro; o valor é enviado separadamente para evitar concatenação SQL.
    buscarPorId(id: number): Produto | undefined {
        const r = db.prepare(`SELECT id, nome, preco, quantidade FROM produtos WHERE id = ?`).get(id) as ProdutoRow | undefined;
        return r ? new Produto(r.nome, r.preco, r.quantidade, r.id) : undefined;
    }

    // CREATE: INSERT adiciona um novo registro. run() executa a alteração no banco.
    cadastrar(produto: Produto): void {
        db.prepare(`INSERT INTO produtos (nome, preco, quantidade) VALUES (?, ?, ?)`).run(produto.nome, produto.preco, produto.quantidade);
    }

    // UPDATE: altera os campos do produto cujo ID corresponde ao informado.
    // changes informa quantas linhas foram afetadas; maior que zero indica sucesso.
    atualizar(id: number, produto: Produto): boolean {
        const r = db.prepare(`UPDATE produtos SET nome = ?, preco = ?, quantidade = ? WHERE id = ?`).run(produto.nome, produto.preco, produto.quantidade, id);
        return r.changes > 0;
    }

    // DELETE: remove o registro pelo ID e informa se alguma linha foi removida.
    excluir(id: number): boolean {
        const r = db.prepare(`DELETE FROM produtos WHERE id = ?`).run(id);
        return r.changes > 0;
    }
}
