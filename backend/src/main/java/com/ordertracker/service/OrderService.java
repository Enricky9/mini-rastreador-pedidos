package com.ordertracker.service;

import com.ordertracker.dto.order.CreateOrderRequest;
import com.ordertracker.dto.order.OrderResponse;
import com.ordertracker.dto.order.UpdateOrderStatusRequest;
import com.ordertracker.entity.Order;
import com.ordertracker.entity.OrderItem;
import com.ordertracker.entity.OrderStatus;
import com.ordertracker.entity.User;
import com.ordertracker.exception.InvalidOrderStatusException;
import com.ordertracker.exception.InvalidStatusTransitionException;
import com.ordertracker.exception.OrderNotFoundException;
import com.ordertracker.repository.OrderRepository;
import com.ordertracker.repository.UserRepository;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class OrderService {

    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED_TRANSITIONS = new EnumMap<>(OrderStatus.class);

    static {
        ALLOWED_TRANSITIONS.put(OrderStatus.RECEBIDO, Set.of(OrderStatus.EM_PREPARO, OrderStatus.CANCELADO));
        ALLOWED_TRANSITIONS.put(OrderStatus.EM_PREPARO, Set.of(OrderStatus.SAIU_PARA_ENTREGA, OrderStatus.CANCELADO));
        ALLOWED_TRANSITIONS.put(OrderStatus.SAIU_PARA_ENTREGA, Set.of(OrderStatus.ENTREGUE, OrderStatus.CANCELADO));
        ALLOWED_TRANSITIONS.put(OrderStatus.ENTREGUE, Set.of());
        ALLOWED_TRANSITIONS.put(OrderStatus.CANCELADO, Set.of());
    }

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final OrderMapper orderMapper;

    public OrderService(OrderRepository orderRepository, UserRepository userRepository, OrderMapper orderMapper) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.orderMapper = orderMapper;
    }

    @Transactional
    public OrderResponse create(CreateOrderRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Usuário autenticado não encontrado"));

        Order order = new Order(request.customer().trim(), request.deliveryAddress().trim(), user);
        request.items().forEach(item -> order.addItem(new OrderItem(item.name().trim(), item.quantity())));

        return orderMapper.toResponse(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> findAll() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(orderMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse findById(Long id) {
        return orderMapper.toResponse(findOrder(id));
    }

    @Transactional
    public OrderResponse updateStatus(Long id, UpdateOrderStatusRequest request) {
        Order order = findOrder(id);
        OrderStatus nextStatus = parseStatus(request.status());
        validateTransition(order.getStatus(), nextStatus);
        order.updateStatus(nextStatus);
        return orderMapper.toResponse(orderRepository.save(order));
    }

    private Order findOrder(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException("Pedido não encontrado"));
    }

    private OrderStatus parseStatus(String status) {
        try {
            return OrderStatus.valueOf(status.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new InvalidOrderStatusException("Status informado é inválido");
        }
    }

    private void validateTransition(OrderStatus currentStatus, OrderStatus nextStatus) {
        if (!ALLOWED_TRANSITIONS.getOrDefault(currentStatus, Set.of()).contains(nextStatus)) {
            if (currentStatus == OrderStatus.ENTREGUE || currentStatus == OrderStatus.CANCELADO) {
                throw new InvalidStatusTransitionException("Não é possível alterar pedido em estado final");
            }
            throw new InvalidStatusTransitionException("Transição de status inválida");
        }
    }
}
