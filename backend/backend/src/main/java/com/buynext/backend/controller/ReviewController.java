
package com.buynext.backend.controller;

import com.buynext.backend.dto.ReviewRequest;
import com.buynext.backend.dto.ReviewResponse;
import com.buynext.backend.entity.Review;
import com.buynext.backend.service.ReviewService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(
        origins = "http://localhost:5173",
        allowCredentials = "true"
)
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping("/{productId}")
    public ResponseEntity<?> addReview(
            @PathVariable Long productId,
            @RequestBody ReviewRequest request,
            HttpSession session) {

        Long userId = (Long) session.getAttribute("CUSTOMER_USER_ID");

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login first!"));
        }

        try {
            Review review = reviewService.addReview(
                    productId, userId, request);

            return ResponseEntity.status(HttpStatus.CREATED).body(
                    Map.of("message", "Review submitted successfully!")
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{productId}")
    public ResponseEntity<List<ReviewResponse>> getReviews(
            @PathVariable Long productId) {

        List<ReviewResponse> reviews = reviewService
                .getReviews(productId)
                .stream()
                .map(review -> new ReviewResponse(
                        review.getId(),
                        review.getUser().getName(),
                        review.getRating(),
                        review.getComment(),
                        review.getCreatedAt()
                ))
                .toList();

        return ResponseEntity.ok(reviews);
    }
    @GetMapping("/{productId}/check")
    public ResponseEntity<?> checkReview(
            @PathVariable Long productId,
            HttpSession session) {

        Long userId = (Long) session.getAttribute("CUSTOMER_USER_ID");

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login first!"));
        }

        boolean reviewed = reviewService.hasUserReviewed(
                productId,
                userId
        );

        return ResponseEntity.ok(
                Map.of("hasReviewed", reviewed)
        );
    }
}
