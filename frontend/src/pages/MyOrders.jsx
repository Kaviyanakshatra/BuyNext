
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, ArrowLeft } from "lucide-react";
import API from "../services/api";
import "./MyOrders.css";

function MyOrders() {
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await API.get("/orders");
                setOrders(response.data);

            } catch (err) {
                console.error("Orders error:", err);

                if (err.response?.status === 401) {
                    setError("Please login to view your orders.");
                    localStorage.removeItem("buyNextUser");
                    navigate("/login");
                } else {
                    setError("Unable to load orders. Please try again.");
                }

            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [navigate]);

    return (
        <div className="my-orders-page">

            <div className="my-orders-header">
                <button onClick={() => navigate("/")}>
                    <ArrowLeft size={18} />
                    Back to Home
                </button>

                <h1>My Orders</h1>
                <p>View your recent orders and their status.</p>
            </div>

            {loading ? (
                <p className="orders-message">
                    Loading orders...
                </p>

            ) : error ? (
                <p className="orders-error">{error}</p>

            ) : orders.length === 0 ? (
                <div className="no-orders">
                    <Package size={55} />

                    <h2>No Orders Yet</h2>

                    <p>Your placed orders will appear here.</p>

                    <button onClick={() => navigate("/")}>
                        Start Shopping
                    </button>
                </div>

            ) : (
                <div className="orders-list">

                    {orders.map(order => (
                        <div className="order-card" key={order.id}>

                            <div className="order-card-header">
                                <div>
                                    <span>Order ID</span>
                                    <h3>#{order.id}</h3>
                                </div>

                                <span className="order-status">
                                    {order.status}
                                </span>
                            </div>

                            <div className="order-card-details">

                                <p>
                                    <span>Customer</span>
                                    <strong>{order.customerName}</strong>
                                </p>

                                <p>
                                    <span>Email</span>
                                    <strong>{order.email}</strong>
                                </p>

                                <p>
                                    <span>Phone</span>
                                    <strong>{order.phone}</strong>
                                </p>

                                <p>
                                    <span>Address</span>
                                    <strong>{order.address}</strong>
                                </p>

                                <p>
                                    <span>Total Amount</span>
                                    <strong>
                                        ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                                    </strong>
                                </p>

                                <p>
                                    <span>Order Date</span>
                                    <strong>
                                        {order.createdAt
                                            ? new Date(order.createdAt).toLocaleDateString("en-IN")
                                            : "Not available"}
                                    </strong>
                                </p>

                            </div>

                            {/* Purchased Products */}

                            <div className="order-items-section">
                                <h3>Ordered Products</h3>

                                {order.items && order.items.length > 0 ? (

                                    order.items.map(item => (
                                        <div
                                            className="order-item"
                                            key={item.id}
                                        >
                                            <div>
                                                <strong>
                                                    {item.product?.name || "Product"}
                                                </strong>

                                                <p>
                                                    Quantity: {item.quantity}
                                                </p>

                                                <p>
                                                    Unit Price: ₹
                                                    {Number(item.price).toLocaleString("en-IN")}
                                                </p>
                                            </div>

                                            <strong>
                                                ₹{(
                                                Number(item.price) * item.quantity
                                            ).toLocaleString("en-IN")}
                                            </strong>
                                        </div>
                                    ))

                                ) : (
                                    <p>No product details available.</p>
                                )}
                            </div>

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default MyOrders;
