package com.ordertracker.dto.auth;

public record LoginResponse(
        String token,
        String tokenType,
        long expiresIn
) {
}
