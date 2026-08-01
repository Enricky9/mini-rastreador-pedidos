package com.ordertracker.service;

import com.ordertracker.dto.order.CreateOrderRequest;
import com.ordertracker.dto.order.OrderItemRequest;
import com.ordertracker.dto.order.UpdateOrderStatusRequest;
import com.ordertracker.entity.Order;
import com.ordertracker.entity.OrderStatus;
import com.ordertracker.entity.User;
import com.ordertracker.exception.InvalidStatusTransitionException;
import com.ordertracker.exception.OrderNotFoundException;
import com.ordertracker.repository.OrderRepository;
import com.ordertracker.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private UserRepository userRepository;

    private OrderService orderService;

    @BeforeEach
    void setUp() {
        orderService = new OrderService(orderRepository, userRepository, new OrderMapper());
    }

    @Test
    void shouldCreateOrderWithReceivedStatus() {
        User user = new User("João", "joao@email.com", "hash");
        CreateOrderRequest request = new CreateOrderRequest(
                "Maria Oliveira",
                List.of(new OrderItemRequest("Hambúrguer", 2)),
                "Rua das Flores, 100"
        );
        when(userRepository.findByEmail("joao@email.com")).thenReturn(Optional.of(user));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> {
            Order order = invocation.getArgument(0);
            order.prePersist();
            return order;
        });

        var response = orderService.create(request, "joao@email.com");

        assertThat(response.status()).isEqualTo(OrderStatus.RECEBIDO);
        assertThat(response.items()).hasSize(1);
    }

    @Test
    void shouldFindExistingOrder() {
        Order order = new Order("Maria", "Rua 1", new User("João", "joao@email.com", "hash"));
        order.prePersist();
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        var response = orderService.findById(1L);

        assertThat(response.customer()).isEqualTo("Maria");
    }

    @Test
    void shouldRejectMissingOrder() {
        when(orderRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.findById(99L))
                .isInstanceOf(OrderNotFoundException.class)
                .hasMessage("Pedido não encontrado");
    }

    @Test
    void shouldAllowValidStatusUpdate() {
        Order order = new Order("Maria", "Rua 1", new User("João", "joao@email.com", "hash"));
        order.prePersist();
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenAnswer(invocation -> invocation.getArgument(0));

        var response = orderService.updateStatus(1L, new UpdateOrderStatusRequest("EM_PREPARO"));

        assertThat(response.status()).isEqualTo(OrderStatus.EM_PREPARO);
    }

    @Test
    void shouldRejectSkippingStatusStep() {
        Order order = new Order("Maria", "Rua 1", new User("João", "joao@email.com", "hash"));
        order.prePersist();
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.updateStatus(1L, new UpdateOrderStatusRequest("ENTREGUE")))
                .isInstanceOf(InvalidStatusTransitionException.class)
                .hasMessage("Transição de status inválida");
    }

    @Test
    void shouldRejectChangingDeliveredOrder() {
        Order order = new Order("Maria", "Rua 1", new User("João", "joao@email.com", "hash"));
        order.updateStatus(OrderStatus.ENTREGUE);
        order.prePersist();
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.updateStatus(1L, new UpdateOrderStatusRequest("CANCELADO")))
                .isInstanceOf(InvalidStatusTransitionException.class)
                .hasMessage("Não é possível alterar pedido em estado final");
    }

    @Test
    void shouldRejectChangingCanceledOrder() {
        Order order = new Order("Maria", "Rua 1", new User("João", "joao@email.com", "hash"));
        order.updateStatus(OrderStatus.CANCELADO);
        order.prePersist();
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.updateStatus(1L, new UpdateOrderStatusRequest("EM_PREPARO")))
                .isInstanceOf(InvalidStatusTransitionException.class)
                .hasMessage("Não é possível alterar pedido em estado final");
    }
}
