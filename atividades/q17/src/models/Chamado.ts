export const STATUS_CHAMADO = ["Aberto", "Em atendimento", "Finalizado"];

export default class Chamado {
  private _id?: number;
  private _cliente!: string;
  private _descricaoProblema!: string;
  private _tecnicoResponsavel!: string;
  private _dataAbertura!: string;
  private _status!: string;

  constructor(
    cliente: string,
    descricaoProblema: string,
    tecnicoResponsavel: string,
    dataAbertura: string,
    status = "Aberto",
    id?: number
  ) {
    this._id = id;
    this.cliente = cliente;
    this.descricaoProblema = descricaoProblema;
    this.tecnicoResponsavel = tecnicoResponsavel;
    this.dataAbertura = dataAbertura;
    this.status = status;
  }

  get id(): number | undefined {
    return this._id;
  }

  get cliente(): string {
    return this._cliente;
  }

  set cliente(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("O nome do cliente é obrigatório.");
    }
    this._cliente = tratado;
  }

  get descricaoProblema(): string {
    return this._descricaoProblema;
  }

  set descricaoProblema(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("A descrição do problema é obrigatória.");
    }
    this._descricaoProblema = tratado;
  }

  get tecnicoResponsavel(): string {
    return this._tecnicoResponsavel;
  }

  set tecnicoResponsavel(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("Informe o técnico responsável.");
    }
    this._tecnicoResponsavel = tratado;
  }

  get dataAbertura(): string {
    return this._dataAbertura;
  }

  set dataAbertura(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("Informe a data de abertura.");
    }
    this._dataAbertura = tratado;
  }

  get status(): string {
    return this._status;
  }

  set status(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (!STATUS_CHAMADO.includes(tratado)) {
      throw new Error("Status inválido. Use Aberto, Em atendimento ou Finalizado.");
    }
    this._status = tratado;
  }
}
