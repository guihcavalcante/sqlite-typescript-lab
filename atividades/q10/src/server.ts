import express, { Request, Response } from "express";
import path from "path";
import Produto from "./models/Produto";
import ProdutoRepository from "./repositories/ProdutoRepository";

// SERVIDOR: recebe as requisições do navegador e conecta formulário, regras e repositório.
const app = express();
const PORTA = 3000;
const repository = new ProdutoRepository();
// Permite ler os dados enviados por formulários HTML com method="POST".
app.use(express.urlencoded({ extended: true }));
// Disponibiliza os arquivos estáticos da pasta public (incluindo index.html).
app.use(express.static(path.join(process.cwd(), "public")));

// Converte caracteres especiais antes de inserir dados em HTML.
// Isso ajuda a impedir que um texto cadastrado seja interpretado como código HTML.
function escapeHTML(valor: string | number | undefined): string {
    return String(valor ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
// Gera uma página simples para apresentar mensagens de sucesso ou erro.
function pagina(mensagem: string, sucesso = false): string {
    const cor = sucesso ? "green" : "red";
    return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Cadastro de produtos</title></head><body><p><strong style="color:${cor}">${escapeHTML(mensagem)}</strong></p><p><a href="/">Voltar ao cadastro</a> | <a href="/produtos">Ver produtos</a></p></body></html>`;
}
// Lê os campos recebidos no formulário, verifica se foram preenchidos
// e cria uma instância de Produto. Os setters da classe também validam os valores.
function criarProduto(req: Request): Produto {
    const { nome, preco, quantidade } = req.body as Record<string, string>;
    if (typeof nome !== "string" || !nome.trim()) throw new Error("Informe o nome do produto.");
    if (typeof preco !== "string" || !preco.trim()) throw new Error("Informe o preço do produto.");
    if (typeof quantidade !== "string" || !quantidade.trim()) throw new Error("Informe a quantidade em estoque.");
    return new Produto(nome, Number(preco), Number(quantidade));
}

// CREATE: rota acionada quando o formulário envia os dados para cadastrar.
app.post("/produtos/cadastrar", (req: Request, res: Response) => {
    try { repository.cadastrar(criarProduto(req)); return res.send(pagina("Produto cadastrado com sucesso!", true)); }
    catch (e) { return res.status(400).send(pagina(e instanceof Error ? e.message : "Erro ao cadastrar produto.")); }
});

// READ: consulta o repositório e monta uma tabela HTML com os produtos.
app.get("/produtos", (_req: Request, res: Response) => {
    const produtos = repository.listar();
    const linhas = produtos.map(p => `<tr><td>${escapeHTML(p.id)}</td><td>${escapeHTML(p.nome)}</td><td>R$ ${escapeHTML(p.preco.toFixed(2))}</td><td>${escapeHTML(p.quantidade)}</td><td><a href="/produtos/${p.id}/editar">Editar</a><form action="/produtos/${p.id}/excluir" method="POST"><button type="submit">Excluir</button></form></td></tr>`).join("");
    return res.send(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Produtos</title></head><body><h1>Produtos cadastrados</h1><p><a href="/">Cadastrar produto</a></p><table border="1" cellpadding="8"><thead><tr><th>ID</th><th>Nome</th><th>Preço</th><th>Quantidade</th><th>Ações</th></tr></thead><tbody>${linhas || '<tr><td colspan="5">Nenhum produto cadastrado.</td></tr>'}</tbody></table></body></html>`);
});

// Exibe o formulário de edição já preenchido com os dados do produto escolhido.
app.get("/produtos/:id/editar", (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).send(pagina("Identificador inválido."));
    const p = repository.buscarPorId(id);
    if (!p) return res.status(404).send(pagina("Produto não encontrado."));
    return res.send(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Editar produto</title></head><body><h1>Editar produto</h1><form action="/produtos/${id}/editar" method="POST"><label for="nome">Nome:</label><input id="nome" name="nome" type="text" minlength="3" required value="${escapeHTML(p.nome)}"><br><br><label for="preco">Preço:</label><input id="preco" name="preco" type="number" min="0.01" step="0.01" required value="${escapeHTML(p.preco)}"><br><br><label for="quantidade">Quantidade:</label><input id="quantidade" name="quantidade" type="number" min="0" step="1" required value="${escapeHTML(p.quantidade)}"><br><br><button type="submit">Salvar alterações</button></form><p><a href="/produtos">Voltar à lista</a></p></body></html>`);
});

// UPDATE: recebe os novos dados do formulário e solicita a atualização ao repositório.
app.post("/produtos/:id/editar", (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).send(pagina("Identificador inválido."));
    try {
        const atualizado = repository.atualizar(id, criarProduto(req));
        if (!atualizado) return res.status(404).send(pagina("Produto não encontrado."));
        return res.send(pagina("Produto atualizado com sucesso!", true));
    } catch (e) { return res.status(400).send(pagina(e instanceof Error ? e.message : "Erro ao atualizar produto.")); }
});

// DELETE: remove o produto indicado pelo ID e redireciona para a listagem.
app.post("/produtos/:id/excluir", (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).send(pagina("Identificador inválido."));
    if (!repository.excluir(id)) return res.status(404).send(pagina("Produto não encontrado."));
    return res.redirect("/produtos");
});

// Inicia o servidor para que o navegador possa acessar a aplicação.
app.listen(PORTA, () => console.log(`Servidor iniciado em http://localhost:${PORTA}`));
