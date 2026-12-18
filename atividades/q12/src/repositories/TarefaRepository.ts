import db from "../database/conexao";
import Tarefa from "../models/Tarefa";

interface TarefaRow {
  id: number;
  titulo: string;
  descricao: string;
  responsavel: string;
  prioridade: string;
  status: string;
}

export default class TarefaRepository {
  listar(): Tarefa[] {
    const registros = db
      .prepare("SELECT id, titulo, descricao, responsavel, prioridade, status FROM tarefas ORDER BY id DESC")
      .all() as TarefaRow[];

    return registros.map(
      (r) => new Tarefa(r.titulo, r.descricao, r.responsavel, r.prioridade, r.status, r.id)
    );
  }

  buscarPorId(id: number): Tarefa | undefined {
    const r = db
      .prepare("SELECT id, titulo, descricao, responsavel, prioridade, status FROM tarefas WHERE id = ?")
      .get(id) as TarefaRow | undefined;

    return r
      ? new Tarefa(r.titulo, r.descricao, r.responsavel, r.prioridade, r.status, r.id)
      : undefined;
  }

  cadastrar(tarefa: Tarefa): void {
    db.prepare(
      "INSERT INTO tarefas (titulo, descricao, responsavel, prioridade, status) VALUES (?, ?, ?, ?, ?)"
    ).run(tarefa.titulo, tarefa.descricao, tarefa.responsavel, tarefa.prioridade, tarefa.status);
  }

  atualizar(id: number, tarefa: Tarefa): boolean {
    const resultado = db
      .prepare(
        "UPDATE tarefas SET titulo = ?, descricao = ?, responsavel = ?, prioridade = ?, status = ? WHERE id = ?"
      )
      .run(
        tarefa.titulo,
        tarefa.descricao,
        tarefa.responsavel,
        tarefa.prioridade,
        tarefa.status,
        id
      );

    return resultado.changes > 0;
  }

  atualizarStatus(id: number, status: string): boolean {
    const resultado = db
      .prepare("UPDATE tarefas SET status = ? WHERE id = ?")
      .run(status, id);

    return resultado.changes > 0;
  }

  excluir(id: number): boolean {
    const resultado = db.prepare("DELETE FROM tarefas WHERE id = ?").run(id);
    return resultado.changes > 0;
  }
}
