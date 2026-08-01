package com.ordertracker.service;

import com.ordertracker.dto.auth.LoginRequest;
import com.ordertracker.dto.auth.LoginResponse;
import com.ordertracker.dto.auth.RegisterRequest;
import com.ordertracker.dto.auth.UserResponse;
import com.ordertracker.entity.User;
import com.ordertracker.exception.DuplicateEmailException;
import com.ordertracker.exception.InvalidCredentialsException;
import com.ordertracker.repository.UserRepository;
import com.ordertracker.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    @Test
    void shouldRegisterValidUserWithNormalizedEmailAndHashedPassword() {
        RegisterRequest request = new RegisterRequest("João da Silva", "  JOAO@EMAIL.COM ", "senha123");
        when(userRepository.existsByEmail("joao@email.com")).thenReturn(false);
        when(passwordEncoder.encode("senha123")).thenReturn("hashed-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserResponse response = authService.register(request);

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        assertThat(captor.getValue().getEmail()).isEqualTo("joao@email.com");
        assertThat(captor.getValue().getPassword()).isEqualTo("hashed-password");
        assertThat(response.email()).isEqualTo("joao@email.com");
    }

    @Test
    void shouldRejectDuplicatedEmail() {
        RegisterRequest request = new RegisterRequest("João", "joao@email.com", "senha123");
        when(userRepository.existsByEmail("joao@email.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(DuplicateEmailException.class)
                .hasMessage("E-mail já cadastrado");
    }

    @Test
    void shouldLoginValidUser() {
        LoginRequest request = new LoginRequest("joao@email.com", "senha123");
        User user = new User("João", "joao@email.com", "hashed-password");
        when(userRepository.findByEmail("joao@email.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("senha123", "hashed-password")).thenReturn(true);
        when(jwtService.generateToken(user)).thenReturn("jwt-token");
        when(jwtService.getExpirationSeconds()).thenReturn(3600L);

        LoginResponse response = authService.login(request);

        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(response.tokenType()).isEqualTo("Bearer");
        assertThat(response.expiresIn()).isEqualTo(3600L);
    }

    @Test
    void shouldRejectInvalidPassword() {
        LoginRequest request = new LoginRequest("joao@email.com", "errada");
        User user = new User("João", "joao@email.com", "hashed-password");
        when(userRepository.findByEmail("joao@email.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("errada", "hashed-password")).thenReturn(false);

        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(InvalidCredentialsException.class)
                .hasMessage("Credenciais inválidas");
    }

    @Test
    void shouldRejectUnknownUser() {
        LoginRequest request = new LoginRequest("ninguem@email.com", "senha123");
        when(userRepository.findByEmail("ninguem@email.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(InvalidCredentialsException.class)
                .hasMessage("Credenciais inválidas");
    }
}
