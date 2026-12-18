export default class Funcionario {
  private _id?: number;
  private _nome!: string;
  private _cpf!: string;
  private _email!: string;
  private _cargo!: string;
  private _salario!: number;

  constructor(
    nome: string,
    cpf: string,
    email: string,
    cargo: string,
    salario: number,
    id?: number
  ) {
    this._id = id;
    this.nome = nome;
    this.cpf = cpf;
    this.email = email;
    this.cargo = cargo;
    this.salario = salario;
  }

  get id(): number | undefined {
    return this._id;
  }

  get nome(): string {
    return this._nome;
  }

  set nome(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length < 2) {
      throw new Error("O nome do funcionário é obrigatório.");
    }
    this._nome = tratado;
  }

  get cpf(): string {
    return this._cpf;
  }

  set cpf(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.replace(/\D/g, "").length !== 11) {
      throw new Error("Informe um CPF válido com 11 dígitos.");
    }
    this._cpf = tratado;
  }

  get email(): string {
    return this._email;
  }

  set email(valor: string) {
    const tratado = String(valor ?? "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tratado)) {
      throw new Error("Informe um e-mail válido.");
    }
    this._email = tratado;
  }

  get cargo(): string {
    return this._cargo;
  }

  set cargo(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("O cargo é obrigatório.");
    }
    this._cargo = tratado;
  }

  get salario(): number {
    return this._salario;
  }

  set salario(valor: number) {
    const numero = Number(valor);
    if (!Number.isFinite(numero) || numero <= 0) {
      throw new Error("O salário deve ser maior que zero.");
    }
    this._salario = numero;
  }
}
