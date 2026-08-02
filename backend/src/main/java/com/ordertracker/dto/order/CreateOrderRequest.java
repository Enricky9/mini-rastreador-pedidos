package com.ordertracker.dto.order;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record CreateOrderRequest(
        @Schema(description = "Nome do cliente do pedido.", example = "Maria Oliveira", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "O cliente é obrigatório")
        String customer,

        @Schema(description = "Itens do pedido. Deve conter pelo menos um item.", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotEmpty(message = "O pedido deve possuir pelo menos um item")
        List<@Valid OrderItemRequest> items,

        @Schema(description = "Endereco de entrega.", example = "Rua das Flores, 100 - Sao Paulo/SP", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank(message = "O endereço é obrigatório")
        String deliveryAddress
) {
}
