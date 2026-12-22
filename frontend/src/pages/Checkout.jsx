
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Checkout.css";

function Checkout() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        customerName: "",
        email: "",
        phone: "",
        address: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const cartItems = (() => {
        try {
            return JSON.parse(localStorage.getItem("buyNextCart")) || [];
        } catch {
            return [];
        }
    })();

    const total = cartItems.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0
    );

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!localStorage.getItem("buyNextUser")) {
            navigate("/login");
            return;
        }

        if (cartItems.length === 0) {
            setError("Your cart is empty!");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const orderData = {
                ...formData,
                items: cartItems.map(item => ({
                    productId: item.id,
                    quantity: item.quantity
                }))
            };

            const response = await API.post("/orders", orderData);

            localStorage.removeItem("buyNextCart");

            navigate("/order-success", {
                state: {
                    order: response.data
                }
            });

        } catch (err) {
            console.error("Order error:", err);

            if (err.response?.status === 401) {
                setError("Please login again to place your order.");
                localStorage.removeItem("buyNextUser");

                setTimeout(() => {
                    navigate("/login");
                }, 1500);
            } else {
                setError(
                    err.response?.data?.message ||
                    err.response?.data ||
                    "Unable to place your order. Please try again."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="checkout-empty">
                <h2>Your cart is empty!</h2>
                <button onClick={() => navigate("/")}>
                    Continue Shopping
                </button>
            </div>
        );
    }

    return (
        <div className="checkout-page">

            <div className="checkout-heading">
                <h1>Checkout</h1>
                <p>Complete your delivery details below.</p>
            </div>

            <div className="checkout-container">

                <form
                    className="checkout-form"
                    onSubmit={handleSubmit}
                >
                    <h2>Delivery Information</h2>

                    <label>Full Name</label>
                    <input
                        type="text"
                        name="customerName"
                        value={formData.customerName}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        required
                    />

                    <label>Email Address</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        required
                    />

                    <label>Phone Number</label>
                    <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="Enter your phone number"
                        pattern="[0-9]{10}"
                        maxLength="10"
                        required
                    />

                    <label>Delivery Address</label>
                    <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Enter your complete delivery address"
                        rows="4"
                        required
                    />

                    {error && (
                        <p className="checkout-error">{error}</p>
                    )}

                    <button
                        type="submit"
                        className="place-order-btn"
                        disabled={loading}
                    >
                        {loading ? "Placing Order..." : "Place Order"}
                    </button>

                </form>

                <div className="checkout-summary">
                    <h2>Order Summary</h2>

                    {cartItems.map(item => (
                        <div
                            className="checkout-product"
                            key={item.id}
                        >
                            <span>
                                {item.name} × {item.quantity}
                            </span>

                            <strong>
                                ₹{(
                                Number(item.price) * item.quantity
                            ).toLocaleString("en-IN")}
                            </strong>
                        </div>
                    ))}

                    <div className="checkout-total">
                        <span>Total Amount</span>
                        <strong>
                            ₹{total.toLocaleString("en-IN")}
                        </strong>
                    </div>

                    <p className="payment-note">
                        Payment method: Cash on Delivery (Demo)
                    </p>
                </div>

            </div>
        </div>
    );
}

export default Checkout;
