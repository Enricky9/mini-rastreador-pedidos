# Documentacao da API

A API usa Springdoc OpenAPI e Swagger UI para documentacao interativa.

## Como acessar o Swagger

1. Inicie a API:

```bash
cd backend
./mvnw spring-boot:run
```

No Windows:

```bash
cd backend
mvnw.cmd spring-boot:run
```

2. Acesse:

```text
http://localhost:8080/swagger-ui.html
```

O JSON OpenAPI fica em:

```text
http://localhost:8080/v3/api-docs
```

As rotas do Swagger e do OpenAPI sao publicas. As rotas de pedidos continuam exigindo JWT.

## Como cadastrar um usuario

No Swagger, abra `POST /api/auth/register`, clique em `Try it out` e envie:

```json
{
  "name": "Joao da Silva",
  "email": "joao@email.com",
  "password": "senha123"
}
```

Resposta esperada: `201 Created`, com os dados basicos do usuario.

## Como fazer login

Abra `POST /api/auth/login`, clique em `Try it out` e envie:

```json
{
  "email": "joao@email.com",
  "password": "senha123"
}
```

Resposta esperada: `200 OK`, com um corpo parecido com:

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "expiresIn": 3600
}
```

## Como usar o token JWT

Clique em `Authorize` no topo do Swagger UI e informe apenas o valor do campo `token` retornado no login. A configuracao HTTP Bearer do OpenAPI adiciona o prefixo `Bearer` automaticamente ao header `Authorization`.

Equivalente em HTTP:

```http
Authorization: Bearer <token>
```

## Como testar endpoints protegidos

Depois de autorizar no Swagger:

1. Use `POST /api/orders` para criar um pedido.
2. Use `GET /api/orders` para listar pedidos.
3. Use `GET /api/orders/{id}` para buscar um pedido.
4. Use `PATCH /api/orders/{id}/status` para alterar o status.

Status aceitos:

- `RECEBIDO`
- `EM_PREPARO`
- `SAIU_PARA_ENTREGA`
- `ENTREGUE`
- `CANCELADO`

Sem token JWT valido, os endpoints `/api/orders/**` retornam `401 Unauthorized`.

## Codigos HTTP

| Fluxo | Sucesso | Erros esperados |
| --- | --- | --- |
| Cadastro | `201 Created` | `400 Bad Request` para dados invalidos; `409 Conflict` para e-mail ja cadastrado |
| Login | `200 OK` | `400 Bad Request` para corpo/formato invalido; `401 Unauthorized` para credenciais invalidas |
| Criar pedido | `201 Created` | `400 Bad Request` para dados invalidos; `401 Unauthorized` sem JWT valido |
| Listar pedidos | `200 OK` | `401 Unauthorized` sem JWT valido |
| Buscar pedido por ID | `200 OK` | `401 Unauthorized` sem JWT valido; `404 Not Found` quando nao encontrado |
| Atualizar status | `200 OK` | `400 Bad Request` para status/transicao invalida; `401 Unauthorized` sem JWT valido; `404 Not Found` quando nao encontrado |

Uma listagem sem pedidos retorna `200 OK` com corpo:

```json
[]
```

`403 Forbidden` fica reservado para usuarios autenticados que nao tenham permissao em futuras regras de autorizacao.
