import db from "../database/conexao";
import Aluno from "../models/Aluno";

interface AlunoRow {
  id: number;
  nome: string;
  matricula: string;
  email: string;
  curso: string;
}

export default class AlunoRepository {
  listar(): Aluno[] {
    const registros = db
      .prepare("SELECT id, nome, matricula, email, curso FROM alunos ORDER BY nome")
      .all() as AlunoRow[];

    return registros.map(
      (r) => new Aluno(r.nome, r.matricula, r.email, r.curso, r.id)
    );
  }
}
