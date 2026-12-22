
import { useEffect, useState } from "react";
import { Heart, UserRound } from "lucide-react";
import "./Home.css";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function Home() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    const [wishlist, setWishlist] = useState(() => {
        return JSON.parse(
            localStorage.getItem("buyNextWishlist") || "[]"
        );
    });

    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem("buyNextUser") || "null"
    );

    // Fetch Products
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await API.get("/products");
                setProducts(response.data);
            } catch (error) {
                console.error("Error fetching products:", error);
                setError("Unable to load products. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        void fetchProducts();
    }, []);

    // Search and Category Filter
    const filteredProducts = products.filter((product) => {
        const matchesSearch = product.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // Add or Remove Wishlist Product
    const toggleWishlist = (product) => {
        const isSaved = wishlist.some(
            (item) => item.id === product.id
        );

        const updatedWishlist = isSaved
            ? wishlist.filter((item) => item.id !== product.id)
            : [...wishlist, product];

        setWishlist(updatedWishlist);

        localStorage.setItem(
            "buyNextWishlist",
            JSON.stringify(updatedWishlist)
        );
    };

    // Logout
    const handleLogout = async () => {
        try {
            await API.post("/auth/logout");
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            localStorage.removeItem("buyNextUser");
            navigate("/login");
        }
    };

    return (
        <div className="home-page">

            {/* Navbar */}
            <nav className="navbar">

                <div className="logo">
                    Buy<span>Next</span>.
                </div>

                <div className="nav-links">
                    <a href="#home">Home</a>
                    <a href="#categories">Categories</a>
                    <a href="#products">Products</a>
                    <a href="#about">About</a>

                    {user && (
                        <Link to="/my-orders">
                            My Orders
                        </Link>
                    )}
                </div>

                <div className="nav-actions">

                    {/* Wishlist */}
                    <button
                        className="icon-btn"
                        onClick={() => navigate("/wishlist")}
                        title="My Wishlist"
                    >
                        <Heart size={21} />
                    </button>

                    {/* Cart */}
                    <button
                        className="icon-btn"
                        onClick={() => navigate("/cart")}
                        title="My Cart"
                    >
                        🛒
                    </button>

                    {/* Profile */}
                    {user && (
                        <button
                            className="icon-btn"
                            onClick={() => navigate("/profile")}
                            title="My Profile"
                        >
                            <UserRound size={21} />
                        </button>
                    )}

                    {/* Login / Logout */}
                    {user ? (
                        <>
                            <span
                                style={{
                                    fontWeight: "600",
                                    color: "#292524",
                                    fontSize: "14px"
                                }}
                            >
                                Hi, {user.name}!
                            </span>

                            <button
                                className="login-btn"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="login-btn">
                            Login
                        </Link>
                    )}

                </div>
            </nav>

            {/* Hero Section */}
            <section className="hero" id="home">

                <div className="hero-content">

                    <span className="hero-tag">
                        WELCOME TO BUYNEXT
                    </span>

                    <h1>
                        Discover Your
                        <br />
                        Next <span>Favourite.</span>
                    </h1>

                    <p>
                        Explore a world of amazing products.
                        Shop smarter, live better and find
                        everything you love in one place.
                    </p>

                    <button
                        className="shop-btn"
                        onClick={() =>
                            document.getElementById("products")
                                ?.scrollIntoView({ behavior: "smooth" })
                        }
                    >
                        Explore Collection →
                    </button>

                    <div className="hero-stats">

                        <div>
                            <h3>500+</h3>
                            <span>Products</span>
                        </div>

                        <div>
                            <h3>50+</h3>
                            <span>Brands</span>
                        </div>

                        <div>
                            <h3>24/7</h3>
                            <span>Support</span>
                        </div>

                    </div>
                </div>

                <div className="hero-image">

                    <img
                        src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900"
                        alt="Modern shopping collection"
                    />

                    <div className="floating-card">
                        <span>✦</span>

                        <div>
                            <strong>New Arrivals</strong>
                            <p>Discover something new</p>
                        </div>
                    </div>

                </div>
            </section>

            {/* Categories */}
            <section className="categories" id="categories">

                <div className="section-heading">
                    <span>EXPLORE OUR COLLECTION</span>
                    <h2>Shop by Category</h2>
                    <p>Find exactly what you're looking for.</p>
                </div>

                <div className="category-grid">

                    <div
                        className="category-card"
                        onClick={() => {
                            setSelectedCategory("Fashion");
                            document.getElementById("products")
                                ?.scrollIntoView({ behavior: "smooth" });
                        }}
                    >
                        <img
                            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500"
                            alt="Fashion"
                        />
                        <h3>Fashion</h3>
                        <p>Style that speaks</p>
                    </div>

                    <div
                        className="category-card"
                        onClick={() => {
                            setSelectedCategory("Electronics");
                            document.getElementById("products")
                                ?.scrollIntoView({ behavior: "smooth" });
                        }}
                    >
                        <img
                            src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500"
                            alt="Electronics"
                        />
                        <h3>Electronics</h3>
                        <p>Technology made simple</p>
                    </div>

                    <div
                        className="category-card"
                        onClick={() => {
                            setSelectedCategory("Books");
                            document.getElementById("products")
                                ?.scrollIntoView({ behavior: "smooth" });
                        }}
                    >
                        <img
                            src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=500"
                            alt="Books"
                        />
                        <h3>Books</h3>
                        <p>Stories worth exploring</p>
                    </div>

                    <div
                        className="category-card"
                        onClick={() => {
                            setSelectedCategory("Home & Living");
                            document.getElementById("products")
                                ?.scrollIntoView({ behavior: "smooth" });
                        }}
                    >
                        <img
                            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=500"
                            alt="Home"
                        />
                        <h3>Home & Living</h3>
                        <p>Make it feel like home</p>
                    </div>

                </div>
            </section>

            {/* Products */}
            <section className="products" id="products">

                <div className="section-heading">
                    <span>OUR BEST PICKS</span>

                    <h2>
                        Trending Collection<span>.</span>
                    </h2>

                    <p>
                        Explore the products everyone is loving right now.
                    </p>
                </div>

                {/* Search and Category Filter */}
                <div className="product-search-filter">

                    <div className="product-search-box">

                        <span>⌕</span>

                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                    </div>

                    <div className="product-category-filter">

                        {[
                            "All",
                            "Fashion",
                            "Electronics",
                            "Books",
                            "Home & Living"
                        ].map((category) => (

                            <button
                                key={category}
                                type="button"
                                className={
                                    selectedCategory === category
                                        ? "active"
                                        : ""
                                }
                                onClick={() => setSelectedCategory(category)}
                            >
                                {category}
                            </button>

                        ))}

                    </div>
                </div>

                {/* Product Grid */}
                <div className="product-grid">

                    {loading ? (
                        <p>Loading products...</p>

                    ) : error ? (
                        <p>{error}</p>

                    ) : filteredProducts.length === 0 ? (
                        <p className="no-filtered-products">
                            No products found. Try another search or category.
                        </p>

                    ) : (

                        filteredProducts.map((product) => {

                            const isSaved = wishlist.some(
                                (item) => item.id === product.id
                            );

                            return (
                                <div
                                    className="product-card"
                                    key={product.id}
                                >

                                    <div className="product-image">

                                        <img
                                            src={product.imageUrl}
                                            alt={product.name}
                                        />

                                        <span className="product-tag">
                                            NEW ARRIVAL
                                        </span>

                                        {/* Wishlist Heart */}
                                        <button
                                            type="button"
                                            style={{
                                                position: "absolute",
                                                top: "15px",
                                                right: "15px",
                                                width: "40px",
                                                height: "40px",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                background: "white",
                                                color: "#EA580C",
                                                border: "1px solid #E7D8CA",
                                                borderRadius: "50%",
                                                zIndex: 20,
                                                cursor: "pointer"
                                            }}
                                            className={`wishlist-heart-btn ${
                                                isSaved ? "active" : ""
                                            }`}
                                            onClick={() =>
                                                toggleWishlist(product)
                                            }
                                            title={
                                                isSaved
                                                    ? "Remove from wishlist"
                                                    : "Add to wishlist"
                                            }
                                        >
                                            <Heart
                                                size={21}
                                                fill={
                                                    isSaved
                                                        ? "currentColor"
                                                        : "none"
                                                }
                                            />
                                        </button>

                                        <button
                                            className="product-view-btn"
                                            onClick={() =>
                                                navigate(`/product/${product.id}`)
                                            }
                                        >
                                            View Product →
                                        </button>

                                    </div>

                                    <div className="product-info">

                                        <span className="product-category">
                                            {product.category}
                                        </span>

                                        <h3>{product.name}</h3>

                                        <div className="product-rating">
                                            ★★★★★
                                            <span>{product.rating}</span>
                                        </div>

                                        <div className="product-bottom">

                                            <strong>
                                                ₹{Number(product.price).toLocaleString("en-IN")}
                                            </strong>

                                            <span className="view-label">
                                                Explore →
                                            </span>

                                        </div>

                                    </div>
                                </div>
                            );
                        })
                    )}

                </div>
            </section>

            {/* Footer */}
            <footer className="footer" id="about">

                <h2>
                    Buy<span>Next</span>.
                </h2>

                <p>Shop Smart. Shop Next.</p>

                <p className="copyright">
                    © 2026 BuyNext. All rights reserved.
                </p>

            </footer>

        </div>
    );
}

export default Home;
