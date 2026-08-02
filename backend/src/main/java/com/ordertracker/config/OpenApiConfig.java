package com.ordertracker.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    public static final String BEARER_AUTH = "bearerAuth";

    @Bean
    public OpenAPI miniOrderTrackerOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Mini Order Tracker API")
                        .description("API REST para cadastro de usuarios, autenticacao JWT e rastreamento simplificado de pedidos de delivery.")
                        .version("0.0.1-SNAPSHOT")
                        .contact(new Contact()
                                .name("Mini Order Tracker")
                                .url("https://github.com"))
                        .license(new License()
                                .name("Projeto de estudo")))
                .components(new Components()
                        .addSecuritySchemes(BEARER_AUTH, new SecurityScheme()
                                .name(BEARER_AUTH)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Informe apenas o token JWT retornado no login. O Swagger envia o prefixo Bearer automaticamente.")));
    }
}
