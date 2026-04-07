package com.cloudbank.server.controller;

import com.cloudbank.server.model.User;
import com.cloudbank.server.repository.UserRepository;
import com.cloudbank.server.security.JwtUtils;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "User already exists"));
        }

        String accountNumber = "CB-" + (1000000000L + new Random().nextLong(9000000000L));
        
        String virtualCardNumber = "4" + String.format("%015d", Math.abs(new Random().nextLong() % 1000000000000000L));
        String virtualCardExpiry = String.format("%02d/%02d", LocalDateTime.now().getMonthValue(), (LocalDateTime.now().getYear() % 100) + 5);
        String virtualCardCvv = String.format("%03d", new Random().nextInt(1000));

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .displayName(request.getDisplayName())
                .accountNumber(accountNumber)
                .balance(1000.0)
                .createdAt(LocalDateTime.now())
                .aadhaarNumber(request.getAadhaarNumber())
                .panNumber(request.getPanNumber())
                .documentBase64(request.getDocumentBase64())
                .mpin(request.getMpin())
                .virtualCardNumber(virtualCardNumber)
                .virtualCardExpiry(virtualCardExpiry)
                .virtualCardCvv(virtualCardCvv)
                .build();

        user = userRepository.save(user);

        String token = jwtUtils.generateToken(user.getEmail());

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Registration successful.");
        response.put("token", token);
        response.put("user", Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "displayName", user.getDisplayName()
        ));

        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail()).orElseThrow();

        String token = jwtUtils.generateToken(user.getEmail());

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("user", Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "displayName", user.getDisplayName()
        ));

        return ResponseEntity.ok(response);
    }

    @Data
    static class RegisterRequest {
        private String email;
        private String password;
        private String displayName;
        private String aadhaarNumber;
        private String panNumber;
        private String documentBase64;
        private String mpin;
    }

    @Data
    static class LoginRequest {
        private String email;
        private String password;
    }
}
