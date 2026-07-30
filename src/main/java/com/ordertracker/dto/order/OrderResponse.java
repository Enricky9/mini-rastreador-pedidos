package com.ordertracker.dto.order;

import com.ordertracker.entity.OrderStatus;

import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        String customer,
        List<OrderItemResponse> items,
        String deliveryAddress,
        OrderStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
