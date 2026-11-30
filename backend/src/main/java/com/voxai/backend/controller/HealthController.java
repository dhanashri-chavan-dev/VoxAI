
package com.voxai.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

// =========================================
// HEALTH CHECK REST CONTROLLER
// =========================================

@RestController
public class HealthController {

    // =========================================
    // HEALTH CHECK API
    // =========================================

    @GetMapping("/api/health")
    public String healthCheck() {
        return "VoxAI Backend is running successfully!";
    }
}
