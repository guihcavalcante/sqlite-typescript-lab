import db from "../database/conexao";
import Produto from "../models/Produto";

interface ProdutoRow {
  id: number;
  nome: string;
  categoria: string;
  preco: number;
  quantidade: number;
}

export default class ProdutoRepository {
  listar(busca = ""): Produto[] {
    const termo = busca.trim();
    const registros = termo
      ? (db
          .prepare(
            "SELECT id, nome, categoria, preco, quantidade FROM produtos WHERE nome LIKE ? ORDER BY nome"
          )
          .all(`%${termo}%`) as ProdutoRow[])
      : (db
          .prepare("SELECT id, nome, categoria, preco, quantidade FROM produtos ORDER BY nome")
          .all() as ProdutoRow[]);

    return registros.map(
      (r) => new Produto(r.nome, r.categoria, r.preco, r.quantidade, r.id)
    );
  }

  buscarPorId(id: number): Produto | undefined {
    const r = db
      .prepare("SELECT id, nome, categoria, preco, quantidade FROM produtos WHERE id = ?")
      .get(id) as ProdutoRow | undefined;

    return r ? new Produto(r.nome, r.categoria, r.preco, r.quantidade, r.id) : undefined;
  }

  cadastrar(produto: Produto): void {
    db.prepare(
      "INSERT INTO produtos (nome, categoria, preco, quantidade) VALUES (?, ?, ?, ?)"
    ).run(produto.nome, produto.categoria, produto.preco, produto.quantidade);
  }

  atualizarPrecoEQuantidade(id: number, preco: number, quantidade: number): boolean {
    const resultado = db
      .prepare("UPDATE produtos SET preco = ?, quantidade = ? WHERE id = ?")
      .run(preco, quantidade, id);

    return resultado.changes > 0;
  }

  excluir(id: number): boolean {
    const resultado = db.prepare("DELETE FROM produtos WHERE id = ?").run(id);
    return resultado.changes > 0;
  }
}
