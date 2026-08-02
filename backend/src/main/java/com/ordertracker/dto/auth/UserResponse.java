package com.ordertracker.dto.auth;

import io.swagger.v3.oas.annotations.media.Schema;

public record UserResponse(
        @Schema(description = "Identificador do usuario.", example = "1")
        Long id,

        @Schema(description = "Nome do usuario.", example = "Joao da Silva")
        String name,

        @Schema(description = "E-mail do usuario.", example = "joao@email.com")
        String email
) {
}
