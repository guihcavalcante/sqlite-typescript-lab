import db from "../database/conexao";
import Livro from "../models/Livro";

interface LivroRow {
  id: number;
  titulo: string;
  autor: string;
  editora: string;
  ano: number;
  categoria: string;
}

export default class LivroRepository {
  listar(termoBusca = ""): Livro[] {
    const busca = termoBusca.trim();

    const registros = busca
      ? (db
          .prepare(
            `SELECT id, titulo, autor, editora, ano, categoria
             FROM livros
             WHERE titulo LIKE ? OR autor LIKE ?
             ORDER BY titulo`
          )
          .all(`%${busca}%`, `%${busca}%`) as LivroRow[])
      : (db
          .prepare(
            `SELECT id, titulo, autor, editora, ano, categoria
             FROM livros
             ORDER BY titulo`
          )
          .all() as LivroRow[]);

    return registros.map(
      (r) => new Livro(r.titulo, r.autor, r.editora, r.ano, r.categoria, r.id)
    );
  }

  buscarPorId(id: number): Livro | undefined {
    const r = db
      .prepare("SELECT id, titulo, autor, editora, ano, categoria FROM livros WHERE id = ?")
      .get(id) as LivroRow | undefined;

    return r
      ? new Livro(r.titulo, r.autor, r.editora, r.ano, r.categoria, r.id)
      : undefined;
  }

  cadastrar(livro: Livro): void {
    db.prepare(
      "INSERT INTO livros (titulo, autor, editora, ano, categoria) VALUES (?, ?, ?, ?, ?)"
    ).run(livro.titulo, livro.autor, livro.editora, livro.ano, livro.categoria);
  }

  atualizar(id: number, livro: Livro): boolean {
    const resultado = db
      .prepare(
        "UPDATE livros SET titulo = ?, autor = ?, editora = ?, ano = ?, categoria = ? WHERE id = ?"
      )
      .run(livro.titulo, livro.autor, livro.editora, livro.ano, livro.categoria, id);

    return resultado.changes > 0;
  }

  excluir(id: number): boolean {
    const resultado = db.prepare("DELETE FROM livros WHERE id = ?").run(id);
    return resultado.changes > 0;
  }
}
