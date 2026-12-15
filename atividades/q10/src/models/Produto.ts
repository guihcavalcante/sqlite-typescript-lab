// MODELO: representa um produto e concentra as regras básicas de validação.
// Este arquivo é um dos mais importantes para estudar POO e encapsulamento.
export default class Produto {
    // "private" impede o acesso direto a esses atributos fora da classe.
    // O ? indica que o ID pode não existir ainda (por exemplo, antes do cadastro).
    private _id?: number;
    // O ! informa ao TypeScript que esses atributos serão inicializados
    // pelo construtor/setters, mesmo sem valor atribuído nesta linha.
    private _nome!: string;
    private _preco!: number;
    private _quantidade!: number;

    // O construtor é chamado quando fazemos new Produto(...).
    // O ID é opcional porque normalmente é gerado pelo SQLite no INSERT.
    constructor(nome: string, preco: number, quantidade: number, id?: number) {
        this._id = id;
        // Atribuir por meio dos setters faz com que as validações sejam executadas.
        this.nome = nome;
        this.preco = preco;
        this.quantidade = quantidade;
    }

    // Getter: permite consultar o ID sem liberar sua alteração externa.
    get id(): number | undefined { return this._id; }

    // Getter retorna o valor; setter recebe um novo valor e valida antes de guardar.
    get nome(): string { return this._nome; }
    set nome(valor: string) {
        const nomeTratado = String(valor).trim(); // remove espaços no início e no fim
        if (nomeTratado.length < 3) throw new Error("O nome do produto deve possuir pelo menos três caracteres.");
        this._nome = nomeTratado; // só chega aqui se a regra for respeitada
    }

    get preco(): number { return this._preco; }
    set preco(valor: number) {
        const numero = Number(valor); // garante a conversão para número
        // Number.isFinite também rejeita NaN e valores infinitos.
        if (!Number.isFinite(numero) || numero <= 0) throw new Error("O preço deve ser um número maior que zero.");
        this._preco = numero;
    }

    get quantidade(): number { return this._quantidade; }
    set quantidade(valor: number) {
        const numero = Number(valor);
        // Quantidade precisa ser inteira e não pode ser negativa.
        if (!Number.isInteger(numero) || numero < 0) throw new Error("A quantidade deve ser um número inteiro igual ou superior a zero.");
        this._quantidade = numero;
    }
}
