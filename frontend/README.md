# Mini Rastreador de Pedidos

Front-end React do teste tecnico Mini Rastreador de Pedidos. A aplicacao permite cadastrar usuario, fazer login, manter sessao local, listar pedidos, criar pedidos, visualizar detalhes e atualizar status consumindo uma API Spring Boot em `http://localhost:8080`.

## Tecnologias

- React
- TypeScript
- Vite
- React Router
- Axios
- React Hook Form
- Vitest
- React Testing Library
- CSS convencional

## Pre-requisitos

- Node.js
- npm
- Back-end Spring Boot executando em `http://localhost:8080`

## Como abrir no VS Code

Abra a pasta `teste-web` no Visual Studio Code:

```bash
code teste-web
```

## Instalar dependencias

```bash
npm install
```

## Executar em desenvolvimento

```bash
npm run dev
```

A aplicacao roda em `http://localhost:5173`.

## Executar testes

```bash
npm run test:run
```

## Lint

```bash
npm run lint
```

## Build

```bash
npm run build
```

## Variaveis de ambiente

Crie um arquivo `.env` baseado em `.env.example`:

```env
VITE_API_URL=http://localhost:8080
```

## Rotas

- `/login`: login
- `/register`: cadastro
- `/orders`: listagem de pedidos
- `/orders/new`: criacao de pedido
- `/orders/:id`: detalhes do pedido

## Estrutura de pastas

```text
src/
  api/
  components/
  contexts/
  hooks/
  pages/
  routes/
  test/
  types/
  utils/
```

## Estrategia de autenticacao

O token JWT e salvo em `localStorage` com a chave `order-tracker-token`, uma escolha simples para o escopo do teste tecnico. Em producao, cookies `HttpOnly`, `Secure` e `SameSite` poderiam ser avaliados para reduzir exposicao a scripts no navegador.

O cliente Axios adiciona automaticamente o header:

```http
Authorization: Bearer TOKEN
```

Respostas HTTP 401 removem o token, disparam a limpeza do estado de autenticacao e redirecionam para `/login`.

## Contrato esperado da API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/orders`
- `GET /api/orders/{id}`
- `POST /api/orders`
- `PATCH /api/orders/{id}/status`

Os status suportados sao `RECEBIDO`, `EM_PREPARO`, `SAIU_PARA_ENTREGA`, `ENTREGUE` e `CANCELADO`.

## Decisoes tecnicas

- Context API foi usada para autenticacao porque o estado global e pequeno.
- React Hook Form foi usado para formularios e listas dinamicas de itens.
- As transicoes validas de status ficam centralizadas em `src/utils/orderStatus.ts`.
- Erros de API sao normalizados antes de aparecerem para o usuario.
- A interface usa CSS simples, HTML semantico, labels visiveis e estados de foco.

## Limitacoes

- O front-end nao decodifica o JWT.
- Nao ha renovacao automatica de token.
- Os testes usam mocks da API e nao substituem testes integrados com o back-end real.

## Melhorias futuras

- Adicionar refresh token caso o back-end suporte.
- Exibir dados do usuario autenticado quando houver endpoint proprio.
- Adicionar filtros por status e busca por cliente.
- Criar notificacoes persistentes para sucesso e erro.
