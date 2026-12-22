
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import "./ProductDetails.css";

function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [reviewMessage, setReviewMessage] = useState("");
    const [reviewError, setReviewError] = useState("");
    const [hasReviewed, setHasReviewed] = useState(false);

    // FETCH REVIEWS
    const fetchReviews = async () => {
        try {
            const response = await API.get(`/reviews/${id}`);
            setReviews(response.data);
        } catch (err) {
            console.error("Error fetching reviews:", err);
        }
    };

    // FETCH REVIEW STATUS
    const checkReviewStatus = async () => {
        try {
            const response = await API.get(`/reviews/${id}/check`);
            setHasReviewed(response.data.hasReviewed);
        } catch (err) {
            if (err.response?.status === 401) {
                setHasReviewed(false);
            } else {
                console.error("Error checking review status:", err);
            }
        }
    };

    // FETCH PRODUCT AND REVIEW DETAILS
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await API.get(`/products/${id}`);
                setProduct(response.data);

                const reviewResponse = await API.get(`/reviews/${id}`);
                setReviews(reviewResponse.data);

                await checkReviewStatus();

            } catch (err) {
                console.error("Error fetching product:", err);
                setError("Unable to load product details.");
            } finally {
                setLoading(false);
            }
        };

        void fetchProduct();
    }, [id]);

    // ADD TO CART
    const handleAddToCart = () => {
        const savedCart = JSON.parse(
            localStorage.getItem("buyNextCart") || "[]"
        );

        const existingItem = savedCart.find(
            item => item.id === product.id
        );

        let updatedCart;

        if (existingItem) {
            updatedCart = savedCart.map(item =>
                item.id === product.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            );
        } else {
            updatedCart = [
                ...savedCart,
                { ...product, quantity: 1 }
            ];
        }

        localStorage.setItem(
            "buyNextCart",
            JSON.stringify(updatedCart)
        );

        alert("Product added to cart successfully!");
    };

    // SUBMIT REVIEW
    const handleSubmitReview = async (e) => {
        e.preventDefault();

        setSubmitting(true);
        setReviewMessage("");
        setReviewError("");

        try {
            await API.post(`/reviews/${id}`, {
                rating,
                comment
            });

            setReviewMessage("Review submitted successfully!");
            setHasReviewed(true);
            setComment("");
            setRating(5);

            await fetchReviews();

            const response = await API.get(`/products/${id}`);
            setProduct(response.data);

        } catch (err) {
            if (err.response?.status === 401) {
                setReviewError("Please login before submitting a review.");
            } else {
                setReviewError(
                    err.response?.data?.message ||
                    "Unable to submit review."
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    // LOADING
    if (loading) {
        return (
            <div className="details-message">
                Loading product...
            </div>
        );
    }

    // ERROR
    if (error || !product) {
        return (
            <div className="details-message">
                <h2>{error || "Product not found!"}</h2>

                <button onClick={() => navigate("/")}>
                    Back to Home
                </button>
            </div>
        );
    }

    return (
        <div className="product-details-page">

            {/* BACK BUTTON */}

            <button
                className="back-btn"
                onClick={() => navigate("/")}
            >
                ← Back to Home
            </button>

            {/* PRODUCT DETAILS */}

            <div className="product-details-container">

                <div className="details-image">
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                    />
                </div>

                <div className="details-info">

                    <span className="details-category">
                        {product.category}
                    </span>

                    <h1>{product.name}</h1>

                    <div className="details-rating">
                        {"★".repeat(Math.round(product.rating || 0))}
                        {"☆".repeat(5 - Math.round(product.rating || 0))}

                        <span>
                            {Number(product.rating || 0).toFixed(1)} / 5
                            ({reviews.length} reviews)
                        </span>
                    </div>

                    <h2 className="details-price">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                    </h2>

                    <p className="details-description">
                        {product.description}
                    </p>

                    <button
                        className="details-cart-btn"
                        onClick={handleAddToCart}
                    >
                        Add to Cart
                    </button>

                </div>

            </div>

            {/* CUSTOMER REVIEWS */}

            <section className="reviews-section">

                <h2>Customer Reviews</h2>

                {/* RATING SUMMARY */}

                <div className="review-summary">

                    <span className="review-average">
                        {Number(product.rating || 0).toFixed(1)}
                    </span>

                    <span className="review-stars">
                        ★★★★★
                    </span>

                    <p>
                        Based on {reviews.length} customer reviews
                    </p>

                </div>

                {/* WRITE REVIEW */}

                <div className="write-review-card">

                    {hasReviewed ? (

                        <div className="review-success">
                            You have already submitted a review
                            for this product. Thank you!
                        </div>

                    ) : (

                        <>
                            <h3>Write a Review</h3>

                            {reviewMessage && (
                                <p className="review-success">
                                    {reviewMessage}
                                </p>
                            )}

                            {reviewError && (
                                <p className="review-error">
                                    {reviewError}
                                </p>
                            )}

                            <form onSubmit={handleSubmitReview}>

                                <label>Your Rating</label>

                                <div className="rating-selector">

                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button
                                            type="button"
                                            key={star}
                                            className={
                                                star <= rating
                                                    ? "rating-star active"
                                                    : "rating-star"
                                            }
                                            onClick={() => setRating(star)}
                                            aria-label={`${star} stars`}
                                        >
                                            ★
                                        </button>
                                    ))}

                                </div>

                                <label htmlFor="review-comment">
                                    Your Review
                                </label>

                                <textarea
                                    id="review-comment"
                                    value={comment}
                                    onChange={e => setComment(e.target.value)}
                                    placeholder="Share your experience with this product..."
                                    maxLength={1000}
                                    rows={4}
                                />

                                <button
                                    type="submit"
                                    className="submit-review-btn"
                                    disabled={submitting}
                                >
                                    {submitting
                                        ? "Submitting..."
                                        : "Submit Review"}
                                </button>

                            </form>
                        </>

                    )}

                </div>

                {/* DISPLAY REVIEWS */}

                <div className="reviews-list">

                    <h3>What Customers Say</h3>

                    {reviews.length === 0 ? (

                        <p className="no-reviews">
                            No reviews yet. Be the first to review this product!
                        </p>

                    ) : (

                        reviews.map(review => (
                            <div
                                className="review-item"
                                key={review.id}
                            >

                                <div className="review-item-header">

                                    <h4>{review.customerName}</h4>

                                    <span className="review-item-stars">
                                        {"★".repeat(review.rating)}
                                        {"☆".repeat(5 - review.rating)}
                                    </span>

                                </div>

                                <p>
                                    {review.comment || "No written comment."}
                                </p>

                                <small>
                                    {review.createdAt
                                        ? new Date(review.createdAt).toLocaleDateString("en-IN")
                                        : ""}
                                </small>

                            </div>
                        ))

                    )}

                </div>

            </section>

        </div>
    );
}

export default ProductDetails;
