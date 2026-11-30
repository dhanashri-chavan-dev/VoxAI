
package com.voxai.backend.service;

import com.voxai.backend.entity.Transcription;
import com.voxai.backend.repository.TranscriptionRepository;

import org.springframework.stereotype.Service;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

// =========================================
// TRANSCRIPTION SERVICE
// =========================================

@Service
public class TranscriptionService {

    // =========================================
    // REPOSITORY INJECTION
    // =========================================

    private final TranscriptionRepository transcriptionRepository;

    public TranscriptionService(
            TranscriptionRepository transcriptionRepository) {

        this.transcriptionRepository = transcriptionRepository;
    }

    // =========================================
    // SAVE TRANSCRIPTION
    // =========================================

    public Transcription saveTranscription(Transcription transcription) {

        return transcriptionRepository.save(transcription);
    }

    // =========================================
    // GET ALL TRANSCRIPTIONS
    // =========================================

    public List<Transcription> getAllTranscriptions() {

        return transcriptionRepository.findAll();
    }

   // =========================================
// GET TRANSCRIPTION BY ID
// =========================================

public Transcription getTranscriptionById(Long id) {

    return transcriptionRepository.findById(id)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Transcription not found with ID: " + id
                    ));
}
// =========================================
// DELETE TRANSCRIPTION
// =========================================

public void deleteTranscription(Long id) {

    if (!transcriptionRepository.existsById(id)) {
        throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Transcription not found with ID: " + id
        );
    }

    transcriptionRepository.deleteById(id);
}


// =========================================
// UPDATE TRANSCRIPTION
// =========================================

public Transcription updateTranscription(
        Long id, Transcription updatedTranscription) {

    Transcription existingTranscription = getTranscriptionById(id);

    existingTranscription.setTitle(updatedTranscription.getTitle());
    existingTranscription.setTranscript(updatedTranscription.getTranscript());
    existingTranscription.setLanguage(updatedTranscription.getLanguage());
    existingTranscription.setDuration(updatedTranscription.getDuration());

    return transcriptionRepository.save(existingTranscription);
}
// =========================================
// SEARCH TRANSCRIPTIONS
// =========================================

public List<Transcription> searchTranscriptions(String keyword) {

    List<Transcription> titleResults =
            transcriptionRepository.findByTitleContainingIgnoreCase(keyword);

    List<Transcription> transcriptResults =
            transcriptionRepository.findByTranscriptContainingIgnoreCase(keyword);

    return java.util.stream.Stream.concat(
            titleResults.stream(),
            transcriptResults.stream()
    )
    .distinct()
    .toList();
}
// =========================================
// GET TRANSCRIPTIONS WITH PAGINATION
// =========================================

public Page<Transcription> getTranscriptionsWithPagination(
        int page, int size, String sortBy, String direction) {

    // Determine sorting direction
    Sort.Direction sortDirection =
            direction.equalsIgnoreCase("desc")
                    ? Sort.Direction.DESC
                    : Sort.Direction.ASC;

    // Create pagination and sorting configuration
    Pageable pageable = PageRequest.of(
            page,
            size,
            Sort.by(sortDirection, sortBy)
    );

    // Fetch paginated transcription records
    return transcriptionRepository.findAll(pageable);
}
// =========================================
// GET ALL FAVORITE TRANSCRIPTIONS
// =========================================

public List<Transcription> getFavoriteTranscriptions() {

    return transcriptionRepository.findByFavoriteTrue();
}

// =========================================
// TOGGLE TRANSCRIPTION FAVORITE STATUS
// =========================================

public Transcription toggleFavorite(Long id) {

    Transcription transcription = getTranscriptionById(id);

    transcription.setFavorite(
            !Boolean.TRUE.equals(transcription.getFavorite())
    );

    return transcriptionRepository.save(transcription);
}
}