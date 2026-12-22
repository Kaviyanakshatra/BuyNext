
import { useState } from "react";
import { Link } from "react-router-dom";
import {
    ShoppingBag,
    Eye,
    EyeOff,
    ArrowRight,
    User,
    Mail,
    Phone,
    Lock,
} from "lucide-react";
import API from "../services/api";
import "./Register.css";

function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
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
            const response = await API.post("/auth/register", formData);

            setIsSuccess(true);
            setMessage("Account created successfully! You can now sign in.");

            setFormData({
                name: "",
                email: "",
                phone: "",
                password: "",
            });

        } catch (error) {
            const errorMessage = error.response?.data;

            setMessage(
                typeof errorMessage === "string"
                    ? errorMessage
                    : "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">
            <div className="register-left">
                <Link to="/" className="register-logo">
                    <ShoppingBag size={28} />
                    <span>Buy<span>Next.</span></span>
                </Link>

                <div className="register-content">
                    <p className="register-tagline">JOIN THE COMMUNITY</p>
                    <h1>Your next great find starts <span>here.</span></h1>
                    <p className="register-description">
                        Create your account and discover products you'll love.
                        A smarter shopping experience awaits you.
                    </p>
                </div>

                <p className="register-left-footer">
                    Shop Smart. Shop Next.
                </p>
            </div>

            <div className="register-right">
                <div className="register-form-container">
                    <Link to="/" className="register-back-home">
                        ← Back to Home
                    </Link>

                    <div className="register-heading">
                        <h2>Create Account</h2>
                        <p>Join BuyNext and start exploring today.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="register-field">
                            <label>Full Name</label>
                            <div className="register-input">
                                <User size={18} />
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="register-field">
                            <label>Email Address</label>
                            <div className="register-input">
                                <Mail size={18} />
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="register-field">
                            <label>Phone Number</label>
                            <div className="register-input">
                                <Phone size={18} />
                                <input
                                    type="tel"
                                    name="phone"
                                    placeholder="Enter your phone number"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="register-field">
                            <label>Password</label>
                            <div className="register-input register-password">
                                <Lock size={18} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Create a password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="register-password-toggle"
                                >
                                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                                </button>
                            </div>
                        </div>

                        <label className="register-terms">
                            <input type="checkbox" required />
                            <span>
                I agree to the <a href="#terms">Terms & Conditions</a>
              </span>
                        </label>

                        {message && (
                            <p
                                className="register-message"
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
                            className="register-submit"
                            disabled={loading}
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                            {!loading && <ArrowRight size={18} />}
                        </button>
                    </form>

                    <p className="register-login">
                        Already have an account? <Link to="/login">Sign In</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Register;
