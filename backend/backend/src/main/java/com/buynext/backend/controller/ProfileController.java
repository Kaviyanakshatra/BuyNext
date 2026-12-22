
package com.buynext.backend.controller;

import com.buynext.backend.dto.ProfileUpdateRequest;
import com.buynext.backend.entity.User;
import com.buynext.backend.service.UserService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(
        origins = "http://localhost:5173",
        allowCredentials = "true"
)
public class ProfileController {

    private final UserService userService;

    public ProfileController(UserService userService) {
        this.userService = userService;
    }

    // Get logged-in customer profile
    @GetMapping
    public ResponseEntity<?> getProfile(HttpSession session) {

        Long userId = (Long) session.getAttribute("CUSTOMER_USER_ID");

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first!");
        }

        User user = userService.getProfile(userId);
        user.setPassword(null);

        return ResponseEntity.ok(user);
    }

    // Update logged-in customer profile
    @PutMapping
    public ResponseEntity<?> updateProfile(
            @RequestBody ProfileUpdateRequest request,
            HttpSession session) {

        Long userId = (Long) session.getAttribute("CUSTOMER_USER_ID");

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first!");
        }

        try {
            User updatedUser = userService.updateProfile(userId, request);
            updatedUser.setPassword(null);

            return ResponseEntity.ok(updatedUser);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }
}
