export default class Livro {
  public id?: number;
  public titulo: string;
  public autor: string;
  public editora: string;
  public ano: number;
  public categoria: string;

  constructor(
    titulo: string,
    autor: string,
    editora: string,
    ano: number,
    categoria: string,
    id?: number
  ) {
    this.id = id;
    this.titulo = titulo;
    this.autor = autor;
    this.editora = editora;
    this.ano = ano;
    this.categoria = categoria;
  }
}
