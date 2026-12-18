import db from "../database/conexao";
import Contato from "../models/Contato";

interface ContatoRow {
  id: number;
  nome: string;
  telefone: string;
  email: string;
  empresa: string;
}

export default class ContatoRepository {
  listar(): Contato[] {
    const registros = db
      .prepare("SELECT id, nome, telefone, email, empresa FROM contatos ORDER BY nome")
      .all() as ContatoRow[];

    return registros.map(
      (r) => new Contato(r.nome, r.telefone, r.email, r.empresa, r.id)
    );
  }

  buscarPorId(id: number): Contato | undefined {
    const r = db
      .prepare("SELECT id, nome, telefone, email, empresa FROM contatos WHERE id = ?")
      .get(id) as ContatoRow | undefined;

    return r ? new Contato(r.nome, r.telefone, r.email, r.empresa, r.id) : undefined;
  }

  excluir(id: number): boolean {
    const resultado = db.prepare("DELETE FROM contatos WHERE id = ?").run(id);
    return resultado.changes > 0;
  }
}
