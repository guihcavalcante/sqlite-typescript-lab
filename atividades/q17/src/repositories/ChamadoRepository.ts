import db from "../database/conexao";
import Chamado from "../models/Chamado";

interface ChamadoRow {
  id: number;
  cliente: string;
  descricao_problema: string;
  tecnico_responsavel: string;
  data_abertura: string;
  status: string;
}

export default class ChamadoRepository {
  listar(): Chamado[] {
    const registros = db
      .prepare(
        `SELECT id, cliente, descricao_problema, tecnico_responsavel, data_abertura, status
         FROM chamados
         ORDER BY id DESC`
      )
      .all() as ChamadoRow[];

    return registros.map(
      (r) =>
        new Chamado(
          r.cliente,
          r.descricao_problema,
          r.tecnico_responsavel,
          r.data_abertura,
          r.status,
          r.id
        )
    );
  }

  buscarPorId(id: number): Chamado | undefined {
    const r = db
      .prepare(
        `SELECT id, cliente, descricao_problema, tecnico_responsavel, data_abertura, status
         FROM chamados
         WHERE id = ?`
      )
      .get(id) as ChamadoRow | undefined;

    return r
      ? new Chamado(
          r.cliente,
          r.descricao_problema,
          r.tecnico_responsavel,
          r.data_abertura,
          r.status,
          r.id
        )
      : undefined;
  }

  cadastrar(chamado: Chamado): void {
    db.prepare(
      `INSERT INTO chamados (cliente, descricao_problema, tecnico_responsavel, data_abertura, status)
       VALUES (?, ?, ?, ?, ?)`
    ).run(
      chamado.cliente,
      chamado.descricaoProblema,
      chamado.tecnicoResponsavel,
      chamado.dataAbertura,
      chamado.status
    );
  }

  atualizar(id: number, chamado: Chamado): boolean {
    const resultado = db
      .prepare(
        `UPDATE chamados
         SET cliente = ?, descricao_problema = ?, tecnico_responsavel = ?, data_abertura = ?, status = ?
         WHERE id = ?`
      )
      .run(
        chamado.cliente,
        chamado.descricaoProblema,
        chamado.tecnicoResponsavel,
        chamado.dataAbertura,
        chamado.status,
        id
      );

    return resultado.changes > 0;
  }

  atualizarStatus(id: number, status: string): boolean {
    const resultado = db
      .prepare("UPDATE chamados SET status = ? WHERE id = ?")
      .run(status, id);

    return resultado.changes > 0;
  }

  excluir(id: number): boolean {
    const resultado = db.prepare("DELETE FROM chamados WHERE id = ?").run(id);
    return resultado.changes > 0;
  }
}
