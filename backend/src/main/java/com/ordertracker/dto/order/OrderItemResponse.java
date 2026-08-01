package com.ordertracker.dto.order;

public record OrderItemResponse(
        Long id,
        String name,
        Integer quantity
) {
}
