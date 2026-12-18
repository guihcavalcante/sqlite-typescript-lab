import db from "../database/conexao";
import Produto from "../models/Produto";

interface ProdutoRow {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  quantidade: number;
}

export default class ProdutoRepository {
  listar(buscaNome = ""): Produto[] {
    const termo = buscaNome.trim();
    const registros = termo
      ? (db
          .prepare(
            "SELECT id, nome, descricao, preco, quantidade FROM produtos WHERE nome LIKE ? ORDER BY nome"
          )
          .all(`%${termo}%`) as ProdutoRow[])
      : (db
          .prepare("SELECT id, nome, descricao, preco, quantidade FROM produtos ORDER BY nome")
          .all() as ProdutoRow[]);

    return registros.map(
      (r) => new Produto(r.nome, r.descricao, r.preco, r.quantidade, r.id)
    );
  }

  listarMenorEstoque(limite = 5): Produto[] {
    const registros = db
      .prepare(
        "SELECT id, nome, descricao, preco, quantidade FROM produtos ORDER BY quantidade ASC, nome ASC LIMIT ?"
      )
      .all(limite) as ProdutoRow[];

    return registros.map(
      (r) => new Produto(r.nome, r.descricao, r.preco, r.quantidade, r.id)
    );
  }

  buscarPorId(id: number): Produto | undefined {
    const r = db
      .prepare("SELECT id, nome, descricao, preco, quantidade FROM produtos WHERE id = ?")
      .get(id) as ProdutoRow | undefined;

    return r ? new Produto(r.nome, r.descricao, r.preco, r.quantidade, r.id) : undefined;
  }

  cadastrar(produto: Produto): void {
    db.prepare(
      "INSERT INTO produtos (nome, descricao, preco, quantidade) VALUES (?, ?, ?, ?)"
    ).run(produto.nome, produto.descricao, produto.preco, produto.quantidade);
  }

  atualizar(id: number, produto: Produto): boolean {
    const resultado = db
      .prepare("UPDATE produtos SET nome = ?, descricao = ?, preco = ?, quantidade = ? WHERE id = ?")
      .run(produto.nome, produto.descricao, produto.preco, produto.quantidade, id);

    return resultado.changes > 0;
  }

  excluir(id: number): boolean {
    const resultado = db.prepare("DELETE FROM produtos WHERE id = ?").run(id);
    return resultado.changes > 0;
  }
}
