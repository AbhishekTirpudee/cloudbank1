package com.cloudbank.server.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "transactions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Transaction {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID userId;

    @Column(nullable = false)
    private String type; // deposit, withdraw, transfer_in, transfer_out

    @Column(nullable = false)
    private Double amount;

    @Column(nullable = false)
    private String description;

    private UUID relatedUserId;

    private String relatedUserName;

    @Column(nullable = false)
    private LocalDateTime timestamp;
}
