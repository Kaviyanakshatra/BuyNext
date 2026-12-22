
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ShoppingBag,
    Eye,
    EyeOff,
    ArrowRight,
} from "lucide-react";
import API from "../services/api";
import "./Login.css";

function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setIsSuccess(false);
        setLoading(true);

        try {
            const response = await API.post("/auth/login", formData);

            setIsSuccess(true);
            setMessage(`Welcome back, ${response.data.name}!`);

            // Save logged-in user details
            localStorage.setItem(
                "buyNextUser",
                JSON.stringify(response.data)
            );

            setTimeout(() => {
                navigate("/");
            }, 1200);

        } catch (error) {
            const errorMessage = error.response?.data;

            setMessage(
                typeof errorMessage === "string"
                    ? errorMessage
                    : "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-left">
                <Link to="/" className="login-logo">
                    <ShoppingBag size={28} />
                    <span>Buy<span>Next.</span></span>
                </Link>

                <div className="login-content">
                    <p className="login-tagline">WELCOME BACK</p>
                    <h1>Good to see you <span>again.</span></h1>
                    <p className="login-description">
                        Your next favourite find is just a few clicks away.
                        Sign in and continue exploring.
                    </p>
                </div>

                <p className="login-left-footer">
                    Shop Smart. Shop Next.
                </p>
            </div>

            <div className="login-right">
                <div className="login-form-container">
                    <Link to="/" className="back-home">
                        ← Back to Home
                    </Link>

                    <div className="login-heading">
                        <h2>Welcome Back!</h2>
                        <p>Enter your details to access your account.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="login-field">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="login-field">
                            <label>Password</label>
                            <div className="password-input">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="password-toggle"
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />}
                                </button>
                            </div>
                        </div>

                        <div className="login-options">
                            <label className="remember-option">
                                <input type="checkbox" />
                                Remember me
                            </label>

                            <a href="#forgot-password">Forgot password?</a>
                        </div>

                        {message && (
                            <p
                                style={{
                                    color: isSuccess ? "green" : "#DC2626",
                                    marginBottom: "15px",
                                    fontSize: "14px",
                                }}
                            >
                                {message}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={loading}
                        >
                            {loading ? "Signing In..." : "Sign In"}
                            {!loading && <ArrowRight size={18} />}
                        </button>
                    </form>

                    <p className="login-register">
                        Don't have an account?{" "}
                        <Link to="/register">Create Account</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;
