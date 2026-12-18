export default class Produto {
  public id?: number;
  public nome: string;
  public descricao: string;
  public preco: number;
  public quantidade: number;
  public categoria: string;

  constructor(
    nome: string,
    descricao: string,
    preco: number,
    quantidade: number,
    categoria: string,
    id?: number
  ) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.preco = preco;
    this.quantidade = quantidade;
    this.categoria = categoria;
  }
}
