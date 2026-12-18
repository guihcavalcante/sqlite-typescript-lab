export default class Funcionario {
  public id?: number;
  public nome: string;
  public cargo: string;
  public salario: number;
  public setor: string;

  constructor(
    nome: string,
    cargo: string,
    salario: number,
    setor: string,
    id?: number
  ) {
    this.id = id;
    this.nome = nome;
    this.cargo = cargo;
    this.salario = salario;
    this.setor = setor;
  }
}
