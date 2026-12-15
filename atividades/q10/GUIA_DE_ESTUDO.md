# Guia de estudo – Questão 10 (Cadastro de Produtos)

Este projeto deve ser estudado como um conjunto de arquivos que trabalham em conjunto. Não basta memorizar um trecho: procure entender o caminho percorrido pelos dados, desde o formulário até o banco de dados.

## Arquivos que merecem sua atenção

1. **`src/models/Produto.ts` – prioridade alta**
   - Classe, atributos privados, construtor, getters e setters.
   - Regras de validação para nome, preço e quantidade.
   - Observe por que o construtor atribui valores usando `this.nome`, `this.preco` e `this.quantidade`, em vez de acessar diretamente os atributos privados.

2. **`src/repositories/ProdutoRepository.ts` – prioridade alta**
   - Separação entre regra/entidade e acesso ao banco.
   - Correspondência entre CRUD e SQL: `INSERT`, `SELECT`, `UPDATE` e `DELETE`.
   - Diferenças entre `all()`, `get()` e `run()`.
   - Uso de `?` como parâmetro e de `map()` para transformar linhas em objetos `Produto`.

3. **`src/server.ts` – prioridade alta**
   - Rotas HTTP e diferença entre `GET` e `POST`.
   - Como os dados do formulário chegam em `req.body`.
   - Como `criarProduto()` cria uma instância e aciona as validações.
   - Como `try/catch` trata erros e como o servidor chama o repositório.

4. **`src/database/conexao.ts` – prioridade média/alta**
   - Abertura da conexão SQLite.
   - Criação da tabela com `CREATE TABLE IF NOT EXISTS`.
   - Significado de chave primária, `AUTOINCREMENT`, `NOT NULL` e tipos de dados.

5. **`public/index.html` – prioridade média**
   - Relação entre `action`, `method` e `name` no formulário.
   - Os atributos HTML `required`, `min`, `minlength` e `step` ajudam na experiência do usuário, mas não substituem a validação no servidor.

## Caminho dos dados no cadastro

1. O usuário preenche o formulário em `public/index.html`.
2. O navegador envia os campos para `/produtos/cadastrar` usando POST.
3. O Express disponibiliza os campos em `req.body`.
4. A função `criarProduto()` verifica campos obrigatórios e instancia `Produto`.
5. O construtor utiliza os setters, que aplicam as regras de validação.
6. Se os dados forem válidos, `ProdutoRepository.cadastrar()` executa o INSERT no SQLite.
7. O servidor devolve uma mensagem ao navegador.

## O que você deve conseguir explicar sem consultar o código

- Qual a diferença entre classe, objeto, atributo e método?
- Por que os atributos de `Produto` são privados?
- Qual a diferença entre getter e setter?
- Em que momento o construtor é executado?
- Por que validar no servidor se o HTML já possui `required`, `min` e `minlength`?
- Qual arquivo abre a conexão e cria a tabela?
- Qual arquivo concentra as instruções SQL?
- Qual é a diferença entre `all()`, `get()` e `run()`?
- Como cada operação do CRUD aparece no código?
- Qual é o percurso de um dado desde o formulário até o banco?

**Orientação:** estude principalmente a responsabilidade de cada arquivo e como eles se comunicam. Uma aplicação semelhante pode manter os mesmos conceitos, mesmo que os nomes das classes, tabelas, campos ou rotas sejam diferentes.
