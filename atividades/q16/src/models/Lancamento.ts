export const TIPOS_VALIDOS = ["Despesa", "Receita"];

export default class Lancamento {
  private _id?: number;
  private _descricao!: string;
  private _categoria!: string;
  private _valor!: number;
  private _data!: string;
  private _tipo!: string;

  constructor(
    descricao: string,
    categoria: string,
    valor: number,
    data: string,
    tipo: string,
    id?: number
  ) {
    this._id = id;
    this.descricao = descricao;
    this.categoria = categoria;
    this.valor = valor;
    this.data = data;
    this.tipo = tipo;
  }

  get id(): number | undefined {
    return this._id;
  }

  get descricao(): string {
    return this._descricao;
  }

  set descricao(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("A descrição é obrigatória.");
    }
    this._descricao = tratado;
  }

  get categoria(): string {
    return this._categoria;
  }

  set categoria(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("A categoria é obrigatória.");
    }
    this._categoria = tratado;
  }

  get valor(): number {
    return this._valor;
  }

  set valor(val: number) {
    const numero = Number(val);
    if (!Number.isFinite(numero) || numero <= 0) {
      throw new Error("O valor deve ser maior que zero.");
    }
    this._valor = numero;
  }

  get data(): string {
    return this._data;
  }

  set data(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("A data é obrigatória.");
    }
    this._data = tratado;
  }

  get tipo(): string {
    return this._tipo;
  }

  set tipo(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (!TIPOS_VALIDOS.includes(tratado)) {
      throw new Error("Tipo inválido. Use Despesa ou Receita.");
    }
    this._tipo = tratado;
  }
}
