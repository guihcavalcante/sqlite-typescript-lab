import db from "../database/conexao";
import Funcionario from "../models/Funcionario";

interface FuncionarioRow {
  id: number;
  nome: string;
  cargo: string;
  salario: number;
  setor: string;
}

export default class FuncionarioRepository {
  listar(): Funcionario[] {
    const registros = db
      .prepare("SELECT id, nome, cargo, salario, setor FROM funcionarios ORDER BY nome")
      .all() as FuncionarioRow[];

    return registros.map(
      (r) => new Funcionario(r.nome, r.cargo, r.salario, r.setor, r.id)
    );
  }

  buscarPorId(id: number): Funcionario | undefined {
    const r = db
      .prepare("SELECT id, nome, cargo, salario, setor FROM funcionarios WHERE id = ?")
      .get(id) as FuncionarioRow | undefined;

    return r ? new Funcionario(r.nome, r.cargo, r.salario, r.setor, r.id) : undefined;
  }

  atualizar(id: number, funcionario: Funcionario): boolean {
    const resultado = db
      .prepare("UPDATE funcionarios SET nome = ?, cargo = ?, salario = ?, setor = ? WHERE id = ?")
      .run(funcionario.nome, funcionario.cargo, funcionario.salario, funcionario.setor, id);

    return resultado.changes > 0;
  }
}
