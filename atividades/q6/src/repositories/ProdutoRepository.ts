import db from "../database/conexao";
import Produto from "../models/Produto";

export default class ProdutoRepository {
  cadastrar(produto: Produto): void {
    const stmt = db.prepare(`
      INSERT INTO produtos (nome, descricao, preco, quantidade, categoria)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(
      produto.nome,
      produto.descricao,
      produto.preco,
      produto.quantidade,
      produto.categoria
    );
  }
}
