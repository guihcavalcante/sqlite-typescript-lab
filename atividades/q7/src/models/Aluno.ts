export default class Aluno {
  public id?: number;
  public nome: string;
  public matricula: string;
  public email: string;
  public curso: string;

  constructor(
    nome: string,
    matricula: string,
    email: string,
    curso: string,
    id?: number
  ) {
    this.id = id;
    this.nome = nome;
    this.matricula = matricula;
    this.email = email;
    this.curso = curso;
  }
}
