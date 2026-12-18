import db from "../database/conexao";
import Lancamento from "../models/Lancamento";

interface LancamentoRow {
  id: number;
  descricao: string;
  categoria: string;
  valor: number;
  data: string;
  tipo: string;
}

export default class LancamentoRepository {
  listar(): Lancamento[] {
    const registros = db
      .prepare("SELECT id, descricao, categoria, valor, data, tipo FROM lancamentos ORDER BY data DESC, id DESC")
      .all() as LancamentoRow[];

    return registros.map(
      (r) => new Lancamento(r.descricao, r.categoria, r.valor, r.data, r.tipo, r.id)
    );
  }

  buscarPorId(id: number): Lancamento | undefined {
    const r = db
      .prepare("SELECT id, descricao, categoria, valor, data, tipo FROM lancamentos WHERE id = ?")
      .get(id) as LancamentoRow | undefined;

    return r
      ? new Lancamento(r.descricao, r.categoria, r.valor, r.data, r.tipo, r.id)
      : undefined;
  }

  cadastrar(lancamento: Lancamento): void {
    db.prepare(
      "INSERT INTO lancamentos (descricao, categoria, valor, data, tipo) VALUES (?, ?, ?, ?, ?)"
    ).run(
      lancamento.descricao,
      lancamento.categoria,
      lancamento.valor,
      lancamento.data,
      lancamento.tipo
    );
  }

  atualizar(id: number, lancamento: Lancamento): boolean {
    const resultado = db
      .prepare(
        "UPDATE lancamentos SET descricao = ?, categoria = ?, valor = ?, data = ?, tipo = ? WHERE id = ?"
      )
      .run(
        lancamento.descricao,
        lancamento.categoria,
        lancamento.valor,
        lancamento.data,
        lancamento.tipo,
        id
      );

    return resultado.changes > 0;
  }

  excluir(id: number): boolean {
    const resultado = db.prepare("DELETE FROM lancamentos WHERE id = ?").run(id);
    return resultado.changes > 0;
  }
}
