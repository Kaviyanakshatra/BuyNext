import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Trash2, ArrowLeft } from "lucide-react";
import "./Wishlist.css";

function Wishlist() {
    const navigate = useNavigate();

    const [wishlist, setWishlist] = useState(() => {
        return JSON.parse(
            localStorage.getItem("buyNextWishlist") || "[]"
        );
    });

    const removeFromWishlist = (id) => {
        const updatedWishlist = wishlist.filter(
            (product) => product.id !== id
        );

        setWishlist(updatedWishlist);

        localStorage.setItem(
            "buyNextWishlist",
            JSON.stringify(updatedWishlist)
        );
    };

    return (
        <div className="wishlist-page">
            <div className="wishlist-container">

                <div className="wishlist-header">
                    <button onClick={() => navigate("/")}>
                        <ArrowLeft size={18} />
                        Continue Shopping
                    </button>

                    <h1>
                        <Heart size={27} />
                        My Wishlist
                    </h1>

                    <p>{wishlist.length} saved products</p>
                </div>

                {wishlist.length === 0 ? (
                    <div className="empty-wishlist">
                        <Heart size={55} />
                        <h2>Your wishlist is empty</h2>
                        <p>Save your favourite products here.</p>
                        <Link to="/">Explore Products</Link>
                    </div>
                ) : (
                    <div className="wishlist-grid">
                        {wishlist.map((product) => (
                            <div
                                className="wishlist-card"
                                key={product.id}
                            >
                                <img
                                    src={product.imageUrl}
                                    alt={product.name}
                                />

                                <div className="wishlist-card-info">
                                    <h3>{product.name}</h3>
                                    <p>{product.category}</p>

                                    <h4>
                                        ₹{Number(product.price).toLocaleString("en-IN")}
                                    </h4>

                                    <div className="wishlist-actions">
                                        <button
                                            className="view-wishlist-btn"
                                            onClick={() =>
                                                navigate(`/product/${product.id}`)
                                            }
                                        >
                                            View Product
                                        </button>

                                        <button
                                            className="remove-wishlist-btn"
                                            onClick={() =>
                                                removeFromWishlist(product.id)
                                            }
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
}

export default Wishlist;