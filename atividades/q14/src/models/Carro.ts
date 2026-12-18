import Veiculo from "./Veiculo";

export default class Carro extends Veiculo {
  public quantidadePortas: number;

  constructor(
    marca: string,
    modelo: string,
    ano: number,
    valorDiaria: number,
    quantidadePortas: number,
    id?: number
  ) {
    super(marca, modelo, ano, valorDiaria, id);
    this.quantidadePortas = quantidadePortas;
  }

  override getTipo(): string {
    return "Carro";
  }

  override exibirDetalhes(): string {
    return `${super.exibirDetalhes()} | ${this.quantidadePortas} portas`;
  }
}
