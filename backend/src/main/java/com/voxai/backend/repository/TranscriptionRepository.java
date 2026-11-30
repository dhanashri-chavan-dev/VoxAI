
package com.voxai.backend.repository;

import com.voxai.backend.entity.Transcription;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

// =========================================
// TRANSCRIPTION REPOSITORY
// =========================================

@Repository
public interface TranscriptionRepository
        extends JpaRepository<Transcription, Long> {

    // =========================================
    // SEARCH TRANSCRIPTIONS BY TITLE
    // =========================================

    List<Transcription> findByTitleContainingIgnoreCase(String title);

    // =========================================
    // SEARCH TRANSCRIPTIONS BY TRANSCRIPT TEXT
    // =========================================

    List<Transcription> findByTranscriptContainingIgnoreCase(String transcript);
    // =========================================
    // GET ALL FAVORITE TRANSCRIPTIONS
    // =========================================

    List<Transcription> findByFavoriteTrue();
}
