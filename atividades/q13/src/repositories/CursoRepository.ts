import db from "../database/conexao";
import Curso from "../models/Curso";

interface CursoRow {
  id: number;
  nome: string;
  descricao: string;
  carga_horaria: number;
  modalidade: string;
  situacao: string;
}

export default class CursoRepository {
  listar(busca = ""): Curso[] {
    const termo = busca.trim();
    const registros = termo
      ? (db
          .prepare(
            "SELECT id, nome, descricao, carga_horaria, modalidade, situacao FROM cursos WHERE nome LIKE ? ORDER BY nome"
          )
          .all(`%${termo}%`) as CursoRow[])
      : (db
          .prepare(
            "SELECT id, nome, descricao, carga_horaria, modalidade, situacao FROM cursos ORDER BY nome"
          )
          .all() as CursoRow[]);

    return registros.map(
      (r) => new Curso(r.nome, r.descricao, r.carga_horaria, r.modalidade, r.situacao, r.id)
    );
  }

  buscarPorId(id: number): Curso | undefined {
    const r = db
      .prepare(
        "SELECT id, nome, descricao, carga_horaria, modalidade, situacao FROM cursos WHERE id = ?"
      )
      .get(id) as CursoRow | undefined;

    return r
      ? new Curso(r.nome, r.descricao, r.carga_horaria, r.modalidade, r.situacao, r.id)
      : undefined;
  }

  cadastrar(curso: Curso): void {
    db.prepare(
      "INSERT INTO cursos (nome, descricao, carga_horaria, modalidade, situacao) VALUES (?, ?, ?, ?, ?)"
    ).run(curso.nome, curso.descricao, curso.cargaHoraria, curso.modalidade, curso.situacao);
  }

  atualizar(id: number, curso: Curso): boolean {
    const resultado = db
      .prepare(
        "UPDATE cursos SET nome = ?, descricao = ?, carga_horaria = ?, modalidade = ?, situacao = ? WHERE id = ?"
      )
      .run(curso.nome, curso.descricao, curso.cargaHoraria, curso.modalidade, curso.situacao, id);

    return resultado.changes > 0;
  }

  atualizarSituacao(id: number, situacao: string): boolean {
    const resultado = db
      .prepare("UPDATE cursos SET situacao = ? WHERE id = ?")
      .run(situacao, id);

    return resultado.changes > 0;
  }

  excluir(id: number): boolean {
    const resultado = db.prepare("DELETE FROM cursos WHERE id = ?").run(id);
    return resultado.changes > 0;
  }
}
