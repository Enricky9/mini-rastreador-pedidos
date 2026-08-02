package com.ordertracker.dto.auth;

import io.swagger.v3.oas.annotations.media.Schema;

public record LoginResponse(
        @Schema(description = "JWT usado para acessar rotas protegidas.", example = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJqb2FvQGVtYWlsLmNvbSJ9.signature")
        String token,

        @Schema(description = "Tipo do token.", example = "Bearer")
        String tokenType,

        @Schema(description = "Tempo de expiracao do token em segundos.", example = "3600")
        long expiresIn
) {
}
