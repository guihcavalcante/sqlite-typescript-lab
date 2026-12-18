export default class Contato {
  public id?: number;
  public nome: string;
  public telefone: string;
  public email: string;
  public empresa: string;

  constructor(
    nome: string,
    telefone: string,
    email: string,
    empresa: string,
    id?: number
  ) {
    this.id = id;
    this.nome = nome;
    this.telefone = telefone;
    this.email = email;
    this.empresa = empresa;
  }
}
