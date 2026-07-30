package com.ordertracker.service;

import com.ordertracker.dto.order.OrderItemResponse;
import com.ordertracker.dto.order.OrderResponse;
import com.ordertracker.entity.Order;
import org.springframework.stereotype.Component;

@Component
public class OrderMapper {

    public OrderResponse toResponse(Order order) {
        return new OrderResponse(
                order.getId(),
                order.getCustomer(),
                order.getItems().stream()
                        .map(item -> new OrderItemResponse(item.getId(), item.getName(), item.getQuantity()))
                        .toList(),
                order.getDeliveryAddress(),
                order.getStatus(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }
}
