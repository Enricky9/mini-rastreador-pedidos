package com.ordertracker.dto.order;

import io.swagger.v3.oas.annotations.media.Schema;

public record OrderItemResponse(
        @Schema(description = "Identificador do item.", example = "1")
        Long id,

        @Schema(description = "Nome do item.", example = "Hamburguer")
        String name,

        @Schema(description = "Quantidade do item.", example = "2")
        Integer quantity
) {
}
