package com.ordertracker.dto.order;

import com.ordertracker.entity.OrderStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        @Schema(description = "Identificador do pedido.", example = "1")
        Long id,

        @Schema(description = "Nome do cliente.", example = "Maria Oliveira")
        String customer,

        @Schema(description = "Itens do pedido.")
        List<OrderItemResponse> items,

        @Schema(description = "Endereco de entrega.", example = "Rua das Flores, 100 - Sao Paulo/SP")
        String deliveryAddress,

        @Schema(description = "Status atual do pedido.", example = "RECEBIDO")
        OrderStatus status,

        @Schema(description = "Data de criacao.", example = "2026-07-30T16:00:00")
        LocalDateTime createdAt,

        @Schema(description = "Data da ultima atualizacao.", example = "2026-07-30T16:05:00")
        LocalDateTime updatedAt
) {
}
