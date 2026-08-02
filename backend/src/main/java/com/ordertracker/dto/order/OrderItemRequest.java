package com.ordertracker.dto.order;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record OrderItemRequest(
        @Schema(description = "Nome do item.", example = "Hamburguer", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "O nome do item é obrigatório")
        String name,

        @Schema(description = "Quantidade solicitada.", example = "2", minimum = "1", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull(message = "A quantidade é obrigatória")
        @Min(value = 1, message = "A quantidade deve ser maior que zero")
        Integer quantity
) {
}
