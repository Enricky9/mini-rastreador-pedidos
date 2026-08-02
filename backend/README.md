# Mini Order Tracker API

API REST para um mini rastreador de pedidos de delivery. O projeto cobre cadastro, login com JWT, criação/listagem/busca de pedidos, atualização controlada de status, persistência local, validação e respostas padronizadas de erro.

## Tecnologias

- Java 17
- Spring Boot 3.3.2
- Maven
- Spring Web
- Spring Data JPA
- Spring Security
- JWT com `jjwt`
- BCrypt
- Bean Validation
- SQLite no ambiente local
- H2 em memória nos testes
- JUnit 5
- Mockito
- MockMvc

## Requisitos

- JDK 17 instalado
- IntelliJ IDEA
- Acesso à internet na primeira execução do Maven Wrapper para baixar dependências

## Como abrir no IntelliJ

1. Abra a pasta `backend/` como projeto Maven.
2. Aguarde o IntelliJ importar as dependências.
3. Confirme que o SDK do projeto está configurado para Java 17.
4. Execute a classe `com.ordertracker.MiniOrderTrackerApplication`.

## Como executar

Linux/macOS:

```bash
./mvnw spring-boot:run
```

Windows:

```bash
mvnw.cmd spring-boot:run
```

A API sobe em:

```text
http://localhost:8080
```

## Como executar testes

Linux/macOS:

```bash
./mvnw test
```

Windows:

```bash
mvnw.cmd test
```

## Documentação OpenAPI/Swagger

Com a API em execução, acesse o Swagger UI em:

```text
http://localhost:8080/swagger-ui.html
```

O JSON OpenAPI fica em:

```text
http://localhost:8080/v3/api-docs
```

Para testar endpoints autenticados no Swagger, faça login em `POST /api/auth/login`, copie o campo `token`, clique em `Authorize` e informe apenas o token JWT. O Swagger envia o header `Authorization: Bearer <token>`.

## Configuração do banco

O ambiente local usa SQLite:

```properties
spring.datasource.url=${DB_URL:jdbc:sqlite:mini-order-tracker.sqlite}
spring.jpa.hibernate.ddl-auto=${JPA_DDL_AUTO:update}
spring.jpa.database-platform=${JPA_DIALECT:org.hibernate.community.dialect.SQLiteDialect}
```

O arquivo `mini-order-tracker.sqlite` é criado automaticamente na execução e está ignorado pelo Git.

Nos testes, a API usa H2 em memória com `ddl-auto=create-drop`. A decisão evita persistência residual entre testes e mantém a suíte rápida.

## Variáveis de ambiente

- `DB_URL`: URL JDBC do banco. Padrão: `jdbc:sqlite:mini-order-tracker.sqlite`
- `JPA_DDL_AUTO`: estratégia de DDL. Padrão: `update`
- `JPA_DIALECT`: dialeto do Hibernate. Padrão: `org.hibernate.community.dialect.SQLiteDialect`
- `JWT_SECRET`: chave de assinatura JWT. Deve ser longa em produção.
- `JWT_EXPIRATION`: expiração do token em milissegundos. Padrão: `3600000`
- `CORS_ALLOWED_ORIGIN`: origem permitida. Padrão: `http://localhost:5173`

## Endpoints

Públicos:

- `POST /api/auth/register`
- `POST /api/auth/login`

Autenticados:

- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/{id}`
- `PATCH /api/orders/{id}/status`

## Exemplos de requisição

Cadastro:

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "João da Silva",
  "email": "joao@email.com",
  "password": "senha123"
}
```

Login:

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "joao@email.com",
  "password": "senha123"
}
```

Criar pedido:

```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "customer": "Maria Oliveira",
  "items": [
    {
      "name": "Hambúrguer",
      "quantity": 2
    }
  ],
  "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP"
}
```

Atualizar status:

```http
PATCH /api/orders/1/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "EM_PREPARO"
}
```

## Fluxo de autenticação

1. Cadastre um usuário em `POST /api/auth/register`.
2. Faça login em `POST /api/auth/login`.
3. Use o token retornado no header:

```http
Authorization: Bearer <token>
```

## Regras de status

Status disponíveis:

- `RECEBIDO`
- `EM_PREPARO`
- `SAIU_PARA_ENTREGA`
- `ENTREGUE`
- `CANCELADO`

Transições permitidas:

- `RECEBIDO -> EM_PREPARO`
- `RECEBIDO -> CANCELADO`
- `EM_PREPARO -> SAIU_PARA_ENTREGA`
- `EM_PREPARO -> CANCELADO`
- `SAIU_PARA_ENTREGA -> ENTREGUE`
- `SAIU_PARA_ENTREGA -> CANCELADO`

`ENTREGUE` e `CANCELADO` são estados finais.

## Decisões técnicas

- Sem Lombok, para facilitar execução no IntelliJ sem plugins/configuração extra.
- SQLite no ambiente local, conforme preferência do desafio.
- H2 apenas nos testes, porque isola melhor os cenários e evita arquivos temporários versionáveis.
- JWT stateless com Spring Security e `SessionCreationPolicy.STATELESS`.
- Controllers usam services; repositories não são acessados diretamente nos controllers.
- Entidades JPA não são expostas nas respostas; a API retorna DTOs.
- Senhas são salvas com BCrypt e nunca retornadas pela API.

## Tratamento de erros

Erros seguem o formato:

```json
{
  "timestamp": "2026-07-30T16:00:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Transição de status inválida",
  "path": "/api/orders/1/status"
}
```

Erros de validação incluem `fields`.

Status HTTP esperados:

- `201 Created`: cadastro realizado ou pedido criado.
- `200 OK`: login, consultas e atualização de status bem-sucedidos.
- `400 Bad Request`: dados, corpo, status ou transição inválidos.
- `401 Unauthorized`: credenciais inválidas, JWT ausente, expirado ou inválido.
- `403 Forbidden`: reservado para usuários autenticados sem permissão em regras futuras.
- `404 Not Found`: pedido inexistente.
- `409 Conflict`: e-mail já cadastrado.

A listagem de pedidos sem registros retorna `200 OK` com `[]`.

## Limitações

- A listagem de pedidos não possui paginação.
- Não há perfis de usuário ou autorização por papel.
- A busca/listagem retorna todos os pedidos cadastrados, conforme pedido no desafio.
- O segredo JWT padrão é apenas para desenvolvimento local.

## Melhorias futuras

- Paginação e filtros por status/data.
- Refresh token.
- Controle de acesso por dono do pedido, caso o produto exija isolamento por usuário.
- Migrações com Flyway ou Liquibase.
