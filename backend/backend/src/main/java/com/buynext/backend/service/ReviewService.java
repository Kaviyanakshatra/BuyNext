
package com.buynext.backend.service;

import com.buynext.backend.dto.ReviewRequest;
import com.buynext.backend.entity.Product;
import com.buynext.backend.entity.Review;
import com.buynext.backend.entity.User;
import com.buynext.backend.repository.ProductRepository;
import com.buynext.backend.repository.ReviewRepository;
import com.buynext.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Review addReview(
            Long productId,
            Long userId,
            ReviewRequest request) {

        if (request.getRating() == null ||
                request.getRating() < 1 ||
                request.getRating() > 5) {
            throw new RuntimeException("Rating must be between 1 and 5.");
        }

        if (reviewRepository.existsByProductIdAndUserId(productId, userId)) {
            throw new RuntimeException("You have already reviewed this product.");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found."));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found."));

        Review review = new Review();
        review.setProduct(product);
        review.setUser(user);
        review.setRating(request.getRating());
        review.setComment(
                request.getComment() == null
                        ? ""
                        : request.getComment().trim()
        );
        Review savedReview = reviewRepository.save(review);

        updateProductRating(product);

        return savedReview;
    }

    public List<Review> getReviews(Long productId) {
        return reviewRepository
                .findByProductIdOrderByCreatedAtDesc(productId);
    }

    private void updateProductRating(Product product) {
        List<Review> reviews =
                reviewRepository.findByProductIdOrderByCreatedAtDesc(
                        product.getId());

        double average = reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);

        product.setRating(Math.round(average * 10.0) / 10.0);
        productRepository.save(product);
    }
    public boolean hasUserReviewed(Long productId, Long userId) {
        return reviewRepository.existsByProductIdAndUserId(
                productId,
                userId
        );
    }

}
