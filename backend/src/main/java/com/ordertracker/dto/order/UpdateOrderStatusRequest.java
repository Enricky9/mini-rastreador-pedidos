package com.ordertracker.dto.order;

import jakarta.validation.constraints.NotBlank;

public record UpdateOrderStatusRequest(
        @NotBlank(message = "O status é obrigatório")
        String status
) {
}
