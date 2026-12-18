import db from "../database/conexao";
import Funcionario from "../models/Funcionario";

interface FuncionarioRow {
  id: number;
  nome: string;
  cpf: string;
  email: string;
  cargo: string;
  salario: number;
}

export default class FuncionarioRepository {
  listar(buscaNome = "", buscaCargo = ""): Funcionario[] {
    const nome = buscaNome.trim();
    const cargo = buscaCargo.trim();

    let registros: FuncionarioRow[];
    if (nome && cargo) {
      registros = db
        .prepare(
          "SELECT id, nome, cpf, email, cargo, salario FROM funcionarios WHERE nome LIKE ? AND cargo LIKE ? ORDER BY nome"
        )
        .all(`%${nome}%`, `%${cargo}%`) as FuncionarioRow[];
    } else if (nome) {
      registros = db
        .prepare(
          "SELECT id, nome, cpf, email, cargo, salario FROM funcionarios WHERE nome LIKE ? ORDER BY nome"
        )
        .all(`%${nome}%`) as FuncionarioRow[];
    } else if (cargo) {
      registros = db
        .prepare(
          "SELECT id, nome, cpf, email, cargo, salario FROM funcionarios WHERE cargo LIKE ? ORDER BY nome"
        )
        .all(`%${cargo}%`) as FuncionarioRow[];
    } else {
      registros = db
        .prepare("SELECT id, nome, cpf, email, cargo, salario FROM funcionarios ORDER BY nome")
        .all() as FuncionarioRow[];
    }

    return registros.map(
      (r) => new Funcionario(r.nome, r.cpf, r.email, r.cargo, r.salario, r.id)
    );
  }

  buscarPorId(id: number): Funcionario | undefined {
    const r = db
      .prepare("SELECT id, nome, cpf, email, cargo, salario FROM funcionarios WHERE id = ?")
      .get(id) as FuncionarioRow | undefined;

    return r
      ? new Funcionario(r.nome, r.cpf, r.email, r.cargo, r.salario, r.id)
      : undefined;
  }

  cadastrar(funcionario: Funcionario): void {
    db.prepare(
      "INSERT INTO funcionarios (nome, cpf, email, cargo, salario) VALUES (?, ?, ?, ?, ?)"
    ).run(
      funcionario.nome,
      funcionario.cpf,
      funcionario.email,
      funcionario.cargo,
      funcionario.salario
    );
  }

  atualizar(id: number, funcionario: Funcionario): boolean {
    const resultado = db
      .prepare(
        "UPDATE funcionarios SET nome = ?, cpf = ?, email = ?, cargo = ?, salario = ? WHERE id = ?"
      )
      .run(
        funcionario.nome,
        funcionario.cpf,
        funcionario.email,
        funcionario.cargo,
        funcionario.salario,
        id
      );

    return resultado.changes > 0;
  }

  excluir(id: number): boolean {
    const resultado = db.prepare("DELETE FROM funcionarios WHERE id = ?").run(id);
    return resultado.changes > 0;
  }
}
