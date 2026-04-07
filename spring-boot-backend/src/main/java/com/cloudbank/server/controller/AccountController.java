package com.cloudbank.server.controller;

import com.cloudbank.server.model.User;
import com.cloudbank.server.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import lombok.Data;

@RestController
@RequestMapping("/api/accounts")
@CrossOrigin(origins = "*")
public class AccountController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        
        // Return user without password
        return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "displayName", user.getDisplayName(),
                "accountNumber", user.getAccountNumber(),
                // "balance", user.getBalance(), // Removed since user wants pin check
                "createdAt", user.getCreatedAt(),
                "virtualCardNumber", user.getVirtualCardNumber() != null ? user.getVirtualCardNumber() : "",
                "virtualCardExpiry", user.getVirtualCardExpiry() != null ? user.getVirtualCardExpiry() : "",
                "virtualCardCvv", user.getVirtualCardCvv() != null ? user.getVirtualCardCvv() : ""
        ));
    }

    @PostMapping("/balance")
    public ResponseEntity<?> getBalance(@RequestBody MpinRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        
        if (user.getMpin() == null || !user.getMpin().equals(request.getMpin())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid MPIN"));
        }
        
        return ResponseEntity.ok(Map.of("balance", user.getBalance()));
    }

    @PostMapping("/verify-mpin")
    public ResponseEntity<?> verifyMpin(@RequestBody MpinRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        
        if (user.getMpin() == null || !user.getMpin().equals(request.getMpin())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid MPIN"));
        }
        
        return ResponseEntity.ok(Map.of("success", true));
    }

    @Data
    static class MpinRequest {
        private String mpin;
    }
}
