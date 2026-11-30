
package com.voxai.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

// =========================================
// TRANSCRIPTION ENTITY
// =========================================

@Entity
@Table(name = "transcriptions")
@Data
public class Transcription {

    // =========================================
    // PRIMARY KEY
    // =========================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // =========================================
    // TRANSCRIPTION DETAILS
    // =========================================

    @NotBlank(message = "Transcription text cannot be empty")
    @Size(max = 10000, message = "Transcription cannot exceed 10000 characters")
    @Column(nullable = false, length = 10000)
    private String transcript;

    @NotBlank(message = "Language is required")
    @Size(max = 50, message = "Language cannot exceed 50 characters")
    @Column(length = 50)
    private String language;

    @NotBlank(message = "Title cannot be empty")
    @Size(max = 255, message = "Title cannot exceed 255 characters")
    @Column(length = 255)
    private String title;

    // =========================================
    // RECORDING DETAILS
    // =========================================

    @NotNull(message = "Recording duration is required")
    @PositiveOrZero(message = "Recording duration cannot be negative")
    private Double duration;

   
    // =========================================
    // TIMESTAMP
    // =========================================

    private LocalDateTime createdAt;

    // =========================================
    // AUTOMATICALLY SET CREATION TIME
    // =========================================

    @PrePersist
    public void setCreationTime() {
        createdAt = LocalDateTime.now();
    }
// =========================================
// FAVORITE RECORDING
// =========================================

@Column(nullable = false)
private Boolean favorite = false;
}
