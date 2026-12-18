export default class Veiculo {
  public id?: number;
  public marca: string;
  public modelo: string;
  public ano: number;
  public valorDiaria: number;

  constructor(
    marca: string,
    modelo: string,
    ano: number,
    valorDiaria: number,
    id?: number
  ) {
    this.id = id;
    this.marca = marca;
    this.modelo = modelo;
    this.ano = ano;
    this.valorDiaria = valorDiaria;
  }

  getTipo(): string {
    return "Veículo";
  }

  exibirDetalhes(): string {
    return `${this.marca} ${this.modelo} (${this.ano}) - Diária: R$ ${this.valorDiaria.toFixed(2)}`;
  }
}
