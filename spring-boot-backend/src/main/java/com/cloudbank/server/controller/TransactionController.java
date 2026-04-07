package com.cloudbank.server.controller;

import com.cloudbank.server.model.Transaction;
import com.cloudbank.server.model.User;
import com.cloudbank.server.repository.TransactionRepository;
import com.cloudbank.server.repository.UserRepository;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")
public class TransactionController {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<Transaction>> getTransactions() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        return ResponseEntity.ok(transactionRepository.findByUserIdOrderByTimestampDesc(user.getId()));
    }

    @PostMapping("/deposit")
    @Transactional
    public ResponseEntity<?> deposit(@RequestBody AmountRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();

        // Normally we might require MPIN here, but typically deposits don't need MPIN, just withdrawals/transfers.
        // Let's add it anyway to be safe if the user wants it for "transactions" in general.
        if (user.getMpin() == null || !user.getMpin().equals(request.getMpin())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid MPIN"));
        }

        user.setBalance(user.getBalance() + request.getAmount());
        userRepository.save(user);

        Transaction tx = Transaction.builder()
                .userId(user.getId())
                .type("deposit")
                .amount(request.getAmount())
                .description("Cash Deposit")
                .timestamp(LocalDateTime.now())
                .build();
        
        transactionRepository.save(tx);

        return ResponseEntity.ok(Map.of("balance", user.getBalance(), "transaction", tx));
    }

    @PostMapping("/withdraw")
    @Transactional
    public ResponseEntity<?> withdraw(@RequestBody AmountRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElseThrow();

        if (user.getMpin() == null || !user.getMpin().equals(request.getMpin())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid MPIN"));
        }

        if (user.getBalance() < request.getAmount()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Insufficient funds"));
        }

        user.setBalance(user.getBalance() - request.getAmount());
        userRepository.save(user);

        Transaction tx = Transaction.builder()
                .userId(user.getId())
                .type("withdraw")
                .amount(request.getAmount())
                .description("Cash Withdrawal")
                .timestamp(LocalDateTime.now())
                .build();
        
        transactionRepository.save(tx);

        return ResponseEntity.ok(Map.of("balance", user.getBalance(), "transaction", tx));
    }

    @PostMapping("/transfer")
    @Transactional
    public ResponseEntity<?> transfer(@RequestBody TransferRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User sender = userRepository.findByEmail(email).orElseThrow();
        User recipient = userRepository.findByAccountNumber(request.getAccountNumber())
                .orElse(null);

        if (recipient == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Recipient account not found"));
        }
        if (sender.getId().equals(recipient.getId())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Cannot transfer to yourself"));
        }
        if (sender.getMpin() == null || !sender.getMpin().equals(request.getMpin())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid MPIN"));
        }
        if (sender.getBalance() < request.getAmount()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Insufficient funds"));
        }

        sender.setBalance(sender.getBalance() - request.getAmount());
        recipient.setBalance(recipient.getBalance() + request.getAmount());

        userRepository.save(sender);
        userRepository.save(recipient);

        Transaction txOut = Transaction.builder()
                .userId(sender.getId())
                .type("transfer_out")
                .amount(request.getAmount())
                .description(request.getDescription() != null ? request.getDescription() : "Transfer to " + recipient.getDisplayName())
                .relatedUserId(recipient.getId())
                .relatedUserName(recipient.getDisplayName())
                .timestamp(LocalDateTime.now())
                .build();

        Transaction txIn = Transaction.builder()
                .userId(recipient.getId())
                .type("transfer_in")
                .amount(request.getAmount())
                .description(request.getDescription() != null ? request.getDescription() : "Transfer from " + sender.getDisplayName())
                .relatedUserId(sender.getId())
                .relatedUserName(sender.getDisplayName())
                .timestamp(LocalDateTime.now())
                .build();

        transactionRepository.save(txOut);
        transactionRepository.save(txIn);

        return ResponseEntity.ok(Map.of("balance", sender.getBalance(), "transaction", txOut));
    }

    @Data
    static class AmountRequest {
        private Double amount;
        private String mpin;
    }

    @Data
    static class TransferRequest {
        private String accountNumber;
        private Double amount;
        private String description;
        private String mpin;
    }
}
