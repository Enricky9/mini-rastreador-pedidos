package com.ordertracker.dto.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record CreateOrderRequest(
        @NotBlank(message = "O cliente é obrigatório")
        String customer,

        @NotEmpty(message = "O pedido deve possuir pelo menos um item")
        List<@Valid OrderItemRequest> items,

        @NotBlank(message = "O endereço é obrigatório")
        String deliveryAddress
) {
}
