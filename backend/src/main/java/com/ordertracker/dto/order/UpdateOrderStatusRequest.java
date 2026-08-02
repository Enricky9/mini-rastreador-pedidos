package com.ordertracker.dto.order;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

public record UpdateOrderStatusRequest(
        @Schema(
                description = "Novo status do pedido.",
                example = "EM_PREPARO",
                allowableValues = {"RECEBIDO", "EM_PREPARO", "SAIU_PARA_ENTREGA", "ENTREGUE", "CANCELADO"},
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        @NotBlank(message = "O status é obrigatório")
        String status
) {
}
