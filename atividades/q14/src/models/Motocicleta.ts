import Veiculo from "./Veiculo";

export default class Motocicleta extends Veiculo {
  public cilindradas: number;

  constructor(
    marca: string,
    modelo: string,
    ano: number,
    valorDiaria: number,
    cilindradas: number,
    id?: number
  ) {
    super(marca, modelo, ano, valorDiaria, id);
    this.cilindradas = cilindradas;
  }

  override getTipo(): string {
    return "Motocicleta";
  }

  override exibirDetalhes(): string {
    return `${super.exibirDetalhes()} | ${this.cilindradas} cc`;
  }
}
