# Mini Rastreador de Pedidos

Monorepo com a API Spring Boot e o front-end React do Mini Rastreador de Pedidos.

## Estrutura

```text
backend/   API REST em Java + Spring Boot
frontend/  Aplicacao web em React + Vite
```

## Requisitos

- JDK 17
- Node.js
- npm

## Executar API

```bash
cd backend
.\mvnw.cmd spring-boot:run
```

A API roda em:

```text
http://localhost:8080
```

## Executar frontend

```bash
cd frontend
npm install
npm run dev
```

O frontend roda em:

```text
http://localhost:5173
```

## Documentação da API

A API possui documentação interativa com Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

O JSON OpenAPI fica em:

```text
http://localhost:8080/v3/api-docs
```

Veja o guia de uso em [docs/api.md](docs/api.md).

## Testes

API:

```bash
cd backend
.\mvnw.cmd test
```

Frontend:

```bash
cd frontend
npm run test:run
```

## Variaveis de ambiente

O frontend usa `VITE_API_URL` para apontar para a API. Crie `frontend/.env` a partir de `frontend/.env.example` quando precisar sobrescrever o padrao:

```env
VITE_API_URL=http://localhost:8080
```

## Endpoints principais

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/{id}`
- `PATCH /api/orders/{id}/status`
