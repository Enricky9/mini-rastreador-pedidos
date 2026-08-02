package com.ordertracker.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ordertracker.repository.OrderRepository;
import com.ordertracker.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OrderControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    private String token;

    @BeforeEach
    void setUp() throws Exception {
        orderRepository.deleteAll();
        userRepository.deleteAll();
        token = registerAndLogin();
    }

    @Test
    void shouldCreateValidOrderWithReceivedStatus() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .header("Authorization", bearerToken())
                        .contentType("application/json")
                        .content(validOrderJson("Maria Oliveira")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.customer").value("Maria Oliveira"))
                .andExpect(jsonPath("$.items[0].name").value("Hambúrguer"))
                .andExpect(jsonPath("$.items[0].quantity").value(2))
                .andExpect(jsonPath("$.deliveryAddress").value("Rua das Flores, 100 - São Paulo/SP"))
                .andExpect(jsonPath("$.status").value("RECEBIDO"))
                .andExpect(jsonPath("$.createdAt").exists())
                .andExpect(jsonPath("$.updatedAt").exists());
    }

    @Test
    void shouldRejectOrderWithoutItems() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .header("Authorization", bearerToken())
                        .contentType("application/json")
                        .content("""
                                {
                                  "customer": "Maria Oliveira",
                                  "items": [],
                                  "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.items").value("O pedido deve possuir pelo menos um item"));
    }

    @Test
    void shouldRejectOrderWithInvalidQuantity() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .header("Authorization", bearerToken())
                        .contentType("application/json")
                        .content("""
                                {
                                  "customer": "Maria Oliveira",
                                  "items": [
                                    {
                                      "name": "Hambúrguer",
                                      "quantity": 0
                                    }
                                  ],
                                  "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields['items[0].quantity']").value("A quantidade deve ser maior que zero"));
    }

    @Test
    void shouldFindExistingOrder() throws Exception {
        long orderId = createOrder("Maria Oliveira");

        mockMvc.perform(get("/api/orders/{id}", orderId)
                        .header("Authorization", bearerToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(orderId))
                .andExpect(jsonPath("$.customer").value("Maria Oliveira"));
    }

    @Test
    void shouldReturnNotFoundForMissingOrder() throws Exception {
        mockMvc.perform(get("/api/orders/{id}", 999)
                        .header("Authorization", bearerToken()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Pedido não encontrado"));
    }

    @Test
    void shouldListOrdersFromNewestToOldest() throws Exception {
        long firstOrderId = createOrder("Primeiro");
        Thread.sleep(10);
        long secondOrderId = createOrder("Segundo");

        mockMvc.perform(get("/api/orders")
                        .header("Authorization", bearerToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(secondOrderId))
                .andExpect(jsonPath("$[1].id").value(firstOrderId));
    }

    @Test
    void shouldUpdateStatusWithValidTransitionAndUpdatedAt() throws Exception {
        long orderId = createOrder("Maria Oliveira");
        JsonNode createdOrder = objectMapper.readTree(mockMvc.perform(get("/api/orders/{id}", orderId)
                        .header("Authorization", bearerToken()))
                .andReturn()
                .getResponse()
                .getContentAsString());
        LocalDateTime originalUpdatedAt = LocalDateTime.parse(createdOrder.get("updatedAt").asText());
        Thread.sleep(10);

        JsonNode updatedOrder = objectMapper.readTree(mockMvc.perform(patch("/api/orders/{id}/status", orderId)
                        .header("Authorization", bearerToken())
                        .contentType("application/json")
                        .content("""
                                {
                                  "status": "EM_PREPARO"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_PREPARO"))
                .andReturn()
                .getResponse()
                .getContentAsString());

        LocalDateTime newUpdatedAt = LocalDateTime.parse(updatedOrder.get("updatedAt").asText());
        assertThat(newUpdatedAt).isAfter(originalUpdatedAt);
    }

    @Test
    void shouldRejectSkippingStatusStep() throws Exception {
        long orderId = createOrder("Maria Oliveira");

        mockMvc.perform(patch("/api/orders/{id}/status", orderId)
                        .header("Authorization", bearerToken())
                        .contentType("application/json")
                        .content("""
                                {
                                  "status": "ENTREGUE"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Transição de status inválida"));
    }

    @Test
    void shouldRejectChangingDeliveredOrder() throws Exception {
        long orderId = createOrder("Maria Oliveira");
        updateStatus(orderId, "EM_PREPARO");
        updateStatus(orderId, "SAIU_PARA_ENTREGA");
        updateStatus(orderId, "ENTREGUE");

        mockMvc.perform(patch("/api/orders/{id}/status", orderId)
                        .header("Authorization", bearerToken())
                        .contentType("application/json")
                        .content("""
                                {
                                  "status": "CANCELADO"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Não é possível alterar pedido em estado final"));
    }

    @Test
    void shouldRejectChangingCanceledOrder() throws Exception {
        long orderId = createOrder("Maria Oliveira");
        updateStatus(orderId, "CANCELADO");

        mockMvc.perform(patch("/api/orders/{id}/status", orderId)
                        .header("Authorization", bearerToken())
                        .contentType("application/json")
                        .content("""
                                {
                                  "status": "EM_PREPARO"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Não é possível alterar pedido em estado final"));
    }

    @Test
    void shouldRejectCreateOrderWithMalformedBody() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .header("Authorization", bearerToken())
                        .contentType("application/json")
                        .content("{"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Corpo da requisição inválido"))
                .andExpect(jsonPath("$.path").value("/api/orders"));
    }

    @Test
    void shouldReturnOkWithEmptyArrayWhenThereAreNoOrders() throws Exception {
        mockMvc.perform(get("/api/orders")
                        .header("Authorization", bearerToken()))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }

    @Test
    void shouldRejectInvalidStatusValue() throws Exception {
        long orderId = createOrder("Maria Oliveira");

        mockMvc.perform(patch("/api/orders/{id}/status", orderId)
                        .header("Authorization", bearerToken())
                        .contentType("application/json")
                        .content("""
                                {
                                  "status": "DESCONHECIDO"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Status informado é inválido"));
    }

    @Test
    void shouldReturnNotFoundWhenUpdatingMissingOrderStatus() throws Exception {
        mockMvc.perform(patch("/api/orders/{id}/status", 999)
                        .header("Authorization", bearerToken())
                        .contentType("application/json")
                        .content("""
                                {
                                  "status": "EM_PREPARO"
                                }
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Pedido não encontrado"));
    }

    private long createOrder(String customer) throws Exception {
        String response = mockMvc.perform(post("/api/orders")
                        .header("Authorization", bearerToken())
                        .contentType("application/json")
                        .content(validOrderJson(customer)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return objectMapper.readTree(response).get("id").asLong();
    }

    private void updateStatus(long orderId, String status) throws Exception {
        mockMvc.perform(patch("/api/orders/{id}/status", orderId)
                        .header("Authorization", bearerToken())
                        .contentType("application/json")
                        .content("""
                                {
                                  "status": "%s"
                                }
                                """.formatted(status)))
                .andExpect(status().isOk());
    }

    private String registerAndLogin() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType("application/json")
                        .content("""
                                {
                                  "name": "João da Silva",
                                  "email": "joao@email.com",
                                  "password": "senha123"
                                }
                                """))
                .andExpect(status().isCreated());

        String response = mockMvc.perform(post("/api/auth/login")
                        .contentType("application/json")
                        .content("""
                                {
                                  "email": "joao@email.com",
                                  "password": "senha123"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return objectMapper.readTree(response).get("token").asText();
    }

    private String bearerToken() {
        return "Bearer " + token;
    }

    private String validOrderJson(String customer) {
        return """
                {
                  "customer": "%s",
                  "items": [
                    {
                      "name": "Hambúrguer",
                      "quantity": 2
                    },
                    {
                      "name": "Refrigerante",
                      "quantity": 1
                    }
                  ],
                  "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP"
                }
                """.formatted(customer);
    }
}
