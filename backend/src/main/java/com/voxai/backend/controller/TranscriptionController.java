
package com.voxai.backend.controller;

import com.voxai.backend.entity.Transcription;
import com.voxai.backend.service.TranscriptionService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.util.List;

import org.springframework.data.domain.Page;

// =========================================
// TRANSCRIPTION REST CONTROLLER
// =========================================

@RestController
@RequestMapping("/api/transcriptions")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://voxai-frontend.vercel.app"
})
public class TranscriptionController {

    // =========================================
    // SERVICE INJECTION
    // =========================================

    private final TranscriptionService transcriptionService;

    public TranscriptionController(
            TranscriptionService transcriptionService) {

        this.transcriptionService = transcriptionService;
    }

    // =========================================
    // SAVE TRANSCRIPTION API
    // =========================================

    @PostMapping
    public Transcription saveTranscription(
            @Valid @RequestBody Transcription transcription) {

        return transcriptionService.saveTranscription(transcription);
    }

    // =========================================
    // GET ALL TRANSCRIPTIONS API
    // =========================================

    @GetMapping
    public List<Transcription> getAllTranscriptions() {

        return transcriptionService.getAllTranscriptions();
    }

    // =========================================
    // GET TRANSCRIPTION BY ID API
    // =========================================

    @GetMapping("/{id}")
    public Transcription getTranscriptionById(@PathVariable Long id) {

        return transcriptionService.getTranscriptionById(id);
    }

    // =========================================
    // DELETE TRANSCRIPTION API
    // =========================================

    @DeleteMapping("/{id}")
    public String deleteTranscription(@PathVariable Long id) {

        transcriptionService.deleteTranscription(id);

        return "Transcription deleted successfully!";
    }
    // =========================================
    // UPDATE TRANSCRIPTION API
    // =========================================

    @PutMapping("/{id}")
    public Transcription updateTranscription(
            @PathVariable Long id,
            @Valid @RequestBody Transcription transcription) {

        return transcriptionService.updateTranscription(id, transcription);
    }
    // =========================================
    // SEARCH TRANSCRIPTIONS API
    // =========================================

    @GetMapping("/search")
    public List<Transcription> searchTranscriptions(
            @RequestParam String keyword) {

        return transcriptionService.searchTranscriptions(keyword);
    }
    // =========================================
// PAGINATION AND SORTING API
// =========================================

@GetMapping("/page")
public Page<Transcription> getTranscriptionsWithPagination(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "5") int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String direction) {

    return transcriptionService.getTranscriptionsWithPagination(
            page, size, sortBy, direction
    );
}
// =========================================
// GET ALL FAVORITE TRANSCRIPTIONS API
// =========================================

@GetMapping("/favorites")
public List<Transcription> getFavoriteTranscriptions() {

    
    return transcriptionService.getFavoriteTranscriptions();
}
// =========================================
// TOGGLE FAVORITE STATUS API
// =========================================

@PatchMapping("/{id}/favorite")
public Transcription toggleFavorite(@PathVariable Long id) {

    return transcriptionService.toggleFavorite(id);
}
}
