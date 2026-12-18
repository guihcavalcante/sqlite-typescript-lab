import db from "../database/conexao";
import Produto from "../models/Produto";

interface ProdutoRow {
  id: number;
  nome: string;
  preco: number;
  quantidade: number;
}

export default class ProdutoRepository {
  listar(): Produto[] {
    const registros = db
      .prepare("SELECT id, nome, preco, quantidade FROM produtos ORDER BY nome")
      .all() as ProdutoRow[];

    return registros.map((r) => new Produto(r.nome, r.preco, r.quantidade, r.id));
  }

  buscarPorId(id: number): Produto | undefined {
    const r = db
      .prepare("SELECT id, nome, preco, quantidade FROM produtos WHERE id = ?")
      .get(id) as ProdutoRow | undefined;

    return r ? new Produto(r.nome, r.preco, r.quantidade, r.id) : undefined;
  }

  cadastrar(produto: Produto): void {
    db.prepare("INSERT INTO produtos (nome, preco, quantidade) VALUES (?, ?, ?)").run(
      produto.nome,
      produto.preco,
      produto.quantidade
    );
  }

  atualizar(id: number, produto: Produto): boolean {
    const resultado = db
      .prepare("UPDATE produtos SET nome = ?, preco = ?, quantidade = ? WHERE id = ?")
      .run(produto.nome, produto.preco, produto.quantidade, id);

    return resultado.changes > 0;
  }

  excluir(id: number): boolean {
    const resultado = db.prepare("DELETE FROM produtos WHERE id = ?").run(id);
    return resultado.changes > 0;
  }
}
