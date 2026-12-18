export default class Produto {
  private _id?: number;
  private _nome!: string;
  private _descricao!: string;
  private _preco!: number;
  private _quantidade!: number;

  constructor(
    nome: string,
    descricao: string,
    preco: number,
    quantidade: number,
    id?: number
  ) {
    this._id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.preco = preco;
    this.quantidade = quantidade;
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
      throw new Error("O nome do produto deve ter pelo menos 2 caracteres.");
    }
    this._nome = tratado;
  }

  get descricao(): string {
    return this._descricao;
  }

  set descricao(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("A descrição do produto é obrigatória.");
    }
    this._descricao = tratado;
  }

  get preco(): number {
    return this._preco;
  }

  set preco(valor: number) {
    const numero = Number(valor);
    if (!Number.isFinite(numero) || numero <= 0) {
      throw new Error("O preço deve ser maior que zero.");
    }
    this._preco = numero;
  }

  get quantidade(): number {
    return this._quantidade;
  }

  set quantidade(valor: number) {
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero < 0) {
      throw new Error("A quantidade deve ser um número inteiro não negativo.");
    }
    this._quantidade = numero;
  }

  valorTotalEstoque(): number {
    return this._preco * this._quantidade;
  }

  estoqueBaixo(): boolean {
    return this._quantidade <= 5;
  }
}
