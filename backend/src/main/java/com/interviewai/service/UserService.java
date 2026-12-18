package com.interviewai.service;

import com.interviewai.dto.AuthRequest;
import com.interviewai.dto.AuthResponse;
import com.interviewai.dto.RegisterRequest;
import com.interviewai.entity.User;
import com.interviewai.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email is already registered: " + request.getEmail());
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail().toLowerCase().trim())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .targetRole("Software Engineer")
                .bio("Aspiring tech professional preparing for interviews.")
                .build();

        User savedUser = userRepository.save(user);

        return AuthResponse.builder()
                .token("jwt-token-" + savedUser.getId())
                .id(savedUser.getId())
                .name(savedUser.getName())
                .email(savedUser.getEmail())
                .targetRole(savedUser.getTargetRole())
                .message("User registered successfully with BCrypt encrypted credentials")
                .build();
    }

    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("Invalid email or password");
        }

        return AuthResponse.builder()
                .token("jwt-token-" + user.getId())
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .targetRole(user.getTargetRole())
                .message("Login successful")
                .build();
    }

    public User getProfile(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Transactional
    public User updateProfile(Long userId, String name, String targetRole, String bio) {
        User user = getProfile(userId);
        if (name != null && !name.isBlank()) user.setName(name);
        if (targetRole != null && !targetRole.isBlank()) user.setTargetRole(targetRole);
        if (bio != null) user.setBio(bio);
        return userRepository.save(user);
    }
}
