package com.ordertracker.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErrorResponse(
        @Schema(description = "Data e hora do erro.", example = "2026-07-30T16:00:00")
        LocalDateTime timestamp,

        @Schema(description = "Codigo HTTP.", example = "400")
        int status,

        @Schema(description = "Resumo do erro.", example = "Bad Request")
        String error,

        @Schema(description = "Mensagem legivel do erro.", example = "Dados invalidos")
        String message,

        @Schema(description = "Caminho solicitado.", example = "/api/orders")
        String path,

        @Schema(description = "Erros por campo em falhas de validacao.", example = "{\"customer\":\"O cliente e obrigatorio\"}")
        Map<String, String> fields
) {
    public static ErrorResponse of(int status, String error, String message, String path) {
        return new ErrorResponse(LocalDateTime.now(), status, error, message, path, null);
    }

    public static ErrorResponse validation(int status, String error, String message, String path, Map<String, String> fields) {
        return new ErrorResponse(LocalDateTime.now(), status, error, message, path, fields);
    }
}
