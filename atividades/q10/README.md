# Cadastro de Produtos — Questão 10

Projeto didático com TypeScript, Express e SQLite (`better-sqlite3`). O foco é praticar encapsulamento, atributos privados, getters, setters e validação no servidor.

## Requisitos
- Node.js instalado (versão LTS recomendada).
- Visual Studio Code.

## Instalação
1. Extraia o ZIP e abra a pasta `cadastro-produtos-questao-10` no VS Code.
2. Abra o terminal integrado na pasta do projeto.
3. Execute `npm install`.

## Execução
Execute `npm run dev` e acesse http://localhost:3000.

O banco `loja.db` e a tabela `produtos` serão criados automaticamente.

## Testes sugeridos
1. Cadastre um produto válido.
2. Tente cadastrar um nome com menos de três caracteres.
3. Tente informar preço igual a zero ou negativo.
4. Tente informar quantidade negativa ou decimal.
5. Liste os produtos, edite um registro e exclua outro.

As validações são realizadas no servidor e centralizadas nos setters da classe `Produto`. Os atributos privados não podem ser modificados diretamente de fora da classe.

## Estrutura
- `src/models/Produto.ts`: classe com atributos privados, getters, setters e validações.
- `src/database/conexao.ts`: conexão e criação da tabela SQLite.
- `src/repositories/ProdutoRepository.ts`: operações SQL de cadastro, consulta, atualização e exclusão.
- `src/server.ts`: rotas Express e validação dos dados recebidos.
- `public/index.html`: formulário de cadastro.

O terminal é utilizado apenas para instalar dependências e iniciar o servidor. A interação com a aplicação é feita pelo navegador.

## Guia para estudo

Consulte também o arquivo `GUIA_DE_ESTUDO.md`. Ele apresenta o fluxo dos dados e os arquivos que merecem maior atenção. Os comentários inseridos nos códigos explicam as partes centrais sem substituir a leitura e a compreensão do projeto.
