package com.knowledgeplatform.service;

import com.knowledgeplatform.dto.auth.AuthResponse;
import com.knowledgeplatform.dto.auth.LoginRequest;
import com.knowledgeplatform.dto.auth.SignupRequest;
import com.knowledgeplatform.exception.UnauthorizedException;
import com.knowledgeplatform.model.User;
import com.knowledgeplatform.repository.UserRepository;
import com.knowledgeplatform.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Transactional
    public AuthResponse signup(SignupRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered.");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username is already taken.");
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.user)
                .build();

        user = userRepository.save(user);

        String token = jwtUtil.generateToken(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole().name()
        );

        return AuthResponse.builder()
                .success(true)
                .message("Account created successfully!")
                .token(token)
                .user(AuthResponse.UserInfo.from(user))
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid email or password.");
        }

        String token = jwtUtil.generateToken(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole().name()
        );

        return AuthResponse.builder()
                .success(true)
                .message("Login successful!")
                .token(token)
                .user(AuthResponse.UserInfo.from(user))
                .build();
    }
}
