
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ShoppingCart,
    Trash2,
    ArrowLeft,
    Plus,
    Minus
} from "lucide-react";
import "./Cart.css";

function Cart() {
    const [cartItems, setCartItems] = useState(() => {
        try {
            const savedCart = JSON.parse(
                localStorage.getItem("buyNextCart")
            );
            return Array.isArray(savedCart) ? savedCart : [];
        } catch {
            return [];
        }
    });

    const navigate = useNavigate();

    // Save cart
    const saveCart = (updatedCart) => {
        setCartItems(updatedCart);
        localStorage.setItem(
            "buyNextCart",
            JSON.stringify(updatedCart)
        );
    };

    // Remove product
    const removeItem = (id) => {
        const updatedCart = cartItems.filter(
            item => item.id !== id
        );
        saveCart(updatedCart);
    };

    // Update quantity
    const updateQuantity = (id, change) => {
        const updatedCart = cartItems
            .map(item =>
                item.id === id
                    ? {
                        ...item,
                        quantity: item.quantity + change
                    }
                    : item
            )
            .filter(item => item.quantity > 0);

        saveCart(updatedCart);
    };

    // Calculate total
    const total = cartItems.reduce(
        (sum, item) =>
            sum + Number(item.price) * item.quantity,
        0
    );

    return (
        <div className="cart-page">

            <div className="cart-header">
                <button onClick={() => navigate("/")}>
                    <ArrowLeft size={18} />
                    Continue Shopping
                </button>

                <h1>My Shopping Cart</h1>
            </div>

            {cartItems.length === 0 ? (

                <div className="empty-cart">
                    <ShoppingCart size={65} />
                    <h2>Your cart is empty!</h2>
                    <p>Looks like you haven't added anything yet.</p>
                    <Link to="/">Explore Products</Link>
                </div>

            ) : (

                <div className="cart-container">

                    <div className="cart-items">

                        {cartItems.map(item => (

                            <div className="cart-item" key={item.id}>

                                <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                />

                                <div className="cart-item-info">
                                    <span>{item.category}</span>
                                    <h3>{item.name}</h3>

                                    <p>
                                        ₹{Number(item.price).toLocaleString("en-IN")}
                                    </p>

                                    <div className="quantity-control">

                                        <button
                                            onClick={() => updateQuantity(item.id, -1)}
                                            aria-label="Decrease quantity"
                                        >
                                            <Minus size={16} />
                                        </button>

                                        <span>{item.quantity}</span>

                                        <button
                                            onClick={() => updateQuantity(item.id, 1)}
                                            aria-label="Increase quantity"
                                        >
                                            <Plus size={16} />
                                        </button>

                                    </div>
                                </div>

                                <button
                                    className="remove-btn"
                                    onClick={() => removeItem(item.id)}
                                >
                                    <Trash2 size={18} />
                                    Remove
                                </button>

                            </div>

                        ))}

                    </div>

                    <div className="cart-summary">

                        <h2>Order Summary</h2>

                        <p>
                            Subtotal
                            <strong>
                                ₹{total.toLocaleString("en-IN")}
                            </strong>
                        </p>

                        <p>
                            Delivery

                            <strong>FREE</strong>
                        </p>

                        <div className="cart-total">
                            <span>Total</span>
                            <strong>
                                ₹{total.toLocaleString("en-IN")}
                            </strong>
                        </div>

                        <button
                            className="checkout-btn"
                            onClick={() => navigate("/checkout")}
                        >
                            Proceed to Checkout
                        </button>

                    </div>

                </div>
            )}

        </div>
    );
}

export default Cart;
