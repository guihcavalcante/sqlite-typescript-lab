export const MODALIDADES_VALIDAS = ["Presencial", "EAD", "Híbrida"];
export const SITUACOES_VALIDAS = ["Ativo", "Inativo"];

export default class Curso {
  private _id?: number;
  private _nome!: string;
  private _descricao!: string;
  private _cargaHoraria!: number;
  private _modalidade!: string;
  private _situacao!: string;

  constructor(
    nome: string,
    descricao: string,
    cargaHoraria: number,
    modalidade: string,
    situacao = "Ativo",
    id?: number
  ) {
    this._id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.cargaHoraria = cargaHoraria;
    this.modalidade = modalidade;
    this.situacao = situacao;
  }

  get id(): number | undefined {
    return this._id;
  }

  get nome(): string {
    return this._nome;
  }

  set nome(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("O nome do curso é obrigatório.");
    }
    this._nome = tratado;
  }

  get descricao(): string {
    return this._descricao;
  }

  set descricao(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("A descrição do curso é obrigatória.");
    }
    this._descricao = tratado;
  }

  get cargaHoraria(): number {
    return this._cargaHoraria;
  }

  set cargaHoraria(valor: number) {
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero <= 0) {
      throw new Error("A carga horária deve ser um número inteiro maior que zero.");
    }
    this._cargaHoraria = numero;
  }

  get modalidade(): string {
    return this._modalidade;
  }

  set modalidade(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (!MODALIDADES_VALIDAS.includes(tratado)) {
      throw new Error("Modalidade inválida. Use Presencial, EAD ou Híbrida.");
    }
    this._modalidade = tratado;
  }

  get situacao(): string {
    return this._situacao;
  }

  set situacao(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (!SITUACOES_VALIDAS.includes(tratado)) {
      throw new Error("Situação inválida. Use Ativo ou Inativo.");
    }
    this._situacao = tratado;
  }
}
