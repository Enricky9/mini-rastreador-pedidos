package com.ordertracker.dto.auth;

public record UserResponse(
        Long id,
        String name,
        String email
) {
}
