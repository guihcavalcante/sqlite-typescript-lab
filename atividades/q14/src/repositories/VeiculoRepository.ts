import db from "../database/conexao";
import Veiculo from "../models/Veiculo";
import Carro from "../models/Carro";
import Motocicleta from "../models/Motocicleta";

interface VeiculoRow {
  id: number;
  tipo: string;
  marca: string;
  modelo: string;
  ano: number;
  valor_diaria: number;
  quantidade_portas: number | null;
  cilindradas: number | null;
}

function mapearLinhaParaVeiculo(r: VeiculoRow): Veiculo {
  if (r.tipo === "Carro") {
    return new Carro(
      r.marca,
      r.modelo,
      r.ano,
      r.valor_diaria,
      r.quantidade_portas ?? 4,
      r.id
    );
  }
  return new Motocicleta(
    r.marca,
    r.modelo,
    r.ano,
    r.valor_diaria,
    r.cilindradas ?? 150,
    r.id
  );
}

export default class VeiculoRepository {
  listar(): Veiculo[] {
    const registros = db
      .prepare(
        `SELECT id, tipo, marca, modelo, ano, valor_diaria, quantidade_portas, cilindradas
         FROM veiculos
         ORDER BY id DESC`
      )
      .all() as VeiculoRow[];

    return registros.map(mapearLinhaParaVeiculo);
  }

  buscarPorId(id: number): Veiculo | undefined {
    const r = db
      .prepare(
        `SELECT id, tipo, marca, modelo, ano, valor_diaria, quantidade_portas, cilindradas
         FROM veiculos
         WHERE id = ?`
      )
      .get(id) as VeiculoRow | undefined;

    return r ? mapearLinhaParaVeiculo(r) : undefined;
  }

  cadastrar(veiculo: Veiculo): void {
    const quantidadePortas = veiculo instanceof Carro ? veiculo.quantidadePortas : null;
    const cilindradas = veiculo instanceof Motocicleta ? veiculo.cilindradas : null;

    db.prepare(
      `INSERT INTO veiculos (tipo, marca, modelo, ano, valor_diaria, quantidade_portas, cilindradas)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      veiculo.getTipo(),
      veiculo.marca,
      veiculo.modelo,
      veiculo.ano,
      veiculo.valorDiaria,
      quantidadePortas,
      cilindradas
    );
  }

  atualizar(id: number, veiculo: Veiculo): boolean {
    const quantidadePortas = veiculo instanceof Carro ? veiculo.quantidadePortas : null;
    const cilindradas = veiculo instanceof Motocicleta ? veiculo.cilindradas : null;

    const resultado = db
      .prepare(
        `UPDATE veiculos
         SET tipo = ?, marca = ?, modelo = ?, ano = ?, valor_diaria = ?, quantidade_portas = ?, cilindradas = ?
         WHERE id = ?`
      )
      .run(
        veiculo.getTipo(),
        veiculo.marca,
        veiculo.modelo,
        veiculo.ano,
        veiculo.valorDiaria,
        quantidadePortas,
        cilindradas,
        id
      );

    return resultado.changes > 0;
  }

  excluir(id: number): boolean {
    const resultado = db.prepare("DELETE FROM veiculos WHERE id = ?").run(id);
    return resultado.changes > 0;
  }
}
