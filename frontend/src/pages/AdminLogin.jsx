
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "./AdminLogin.css";

function AdminLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            await API.post("/admin/auth/login", {
                email,
                password
            });

            localStorage.setItem("buyNextAdmin", "true");

            navigate("/admin");

        } catch (error) {
            if (error.response?.status === 401) {
                setError("Invalid admin email or password!");
            } else {
                setError("Login failed. Please check backend connection.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-page">
            <div className="admin-login-card">

                <h2>BuyNext Admin</h2>
                <p>Login to access the dashboard</p>

                <form onSubmit={handleLogin}>

                    <label>Email</label>
                    <input
                        type="email"
                        placeholder="Enter admin email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && (
                        <p className="admin-error">{error}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Admin Login"}
                    </button>

                </form>

                <Link to="/">Back to Home</Link>

            </div>
        </div>
    );
}

export default AdminLogin;
