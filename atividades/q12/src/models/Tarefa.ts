export const PRIORIDADES_VALIDAS = ["Baixa", "Média", "Alta"];
export const STATUS_VALIDOS = ["Pendente", "Em andamento", "Concluída"];

export default class Tarefa {
  private _id?: number;
  private _titulo!: string;
  private _descricao!: string;
  private _responsavel!: string;
  private _prioridade!: string;
  private _status!: string;

  constructor(
    titulo: string,
    descricao: string,
    responsavel: string,
    prioridade: string,
    status = "Pendente",
    id?: number
  ) {
    this._id = id;
    this.titulo = titulo;
    this.descricao = descricao;
    this.responsavel = responsavel;
    this.prioridade = prioridade;
    this.status = status;
  }

  get id(): number | undefined {
    return this._id;
  }

  get titulo(): string {
    return this._titulo;
  }

  set titulo(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("O título da tarefa é obrigatório.");
    }
    this._titulo = tratado;
  }

  get descricao(): string {
    return this._descricao;
  }

  set descricao(valor: string) {
    this._descricao = String(valor ?? "").trim();
  }

  get responsavel(): string {
    return this._responsavel;
  }

  set responsavel(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (tratado.length === 0) {
      throw new Error("O responsável pela tarefa é obrigatório.");
    }
    this._responsavel = tratado;
  }

  get prioridade(): string {
    return this._prioridade;
  }

  set prioridade(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (!PRIORIDADES_VALIDAS.includes(tratado)) {
      throw new Error("Prioridade inválida. Use Baixa, Média ou Alta.");
    }
    this._prioridade = tratado;
  }

  get status(): string {
    return this._status;
  }

  set status(valor: string) {
    const tratado = String(valor ?? "").trim();
    if (!STATUS_VALIDOS.includes(tratado)) {
      throw new Error("Status inválido. Use Pendente, Em andamento ou Concluída.");
    }
    this._status = tratado;
  }
}
