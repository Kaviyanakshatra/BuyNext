
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle, ShoppingBag } from "lucide-react";
import "./OrderSuccess.css";

function OrderSuccess() {
    const navigate = useNavigate();
    const location = useLocation();

    const order = location.state?.order;

    return (
        <div className="order-success-page">
            <div className="success-card">
                <CheckCircle size={75} className="success-icon" />

                <h1>Order Placed Successfully!</h1>

                <p>
                    Thank you for shopping with BuyNext.
                    Your order has been received.
                </p>

                {order && (
                    <div className="order-details">
                        <p>
                            Order ID: <strong>#{order.id}</strong>
                        </p>

                        <p>
                            Status: <strong>{order.status}</strong>
                        </p>

                        <p>
                            Total Amount: <strong>
                            ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                        </strong>
                        </p>
                    </div>
                )}

                <button onClick={() => navigate("/")}>
                    <ShoppingBag size={18} />
                    Continue Shopping
                </button>
            </div>
        </div>
    );
}

export default OrderSuccess;
