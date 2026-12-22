
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Profile.css";

function Profile() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await API.get("/profile");

                setProfile({
                    name: response.data.name || "",
                    email: response.data.email || "",
                    phone: response.data.phone || ""
                });
            } catch {
                setError("Please login to view your profile.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);
    const handleChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const response = await API.put("/profile", {
                name: profile.name,
                phone: profile.phone
            });

            setProfile({
                name: response.data.name,
                email: response.data.email,
                phone: response.data.phone
            });

            const storedUser = JSON.parse(
                localStorage.getItem("buyNextUser") || "{}"
            );

            localStorage.setItem(
                "buyNextUser",
                JSON.stringify({
                    ...storedUser,
                    name: response.data.name,
                    phone: response.data.phone
                })
            );

            setMessage("Profile updated successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="profile-loading">Loading profile...</div>;
    }

    return (
        <div className="profile-page">
            <div className="profile-card">

                <button
                    className="profile-back-btn"
                    onClick={() => navigate("/")}
                >
                    ← Back to Home
                </button>

                <h1>My Profile</h1>
                <p className="profile-subtitle">
                    View and update your personal information.
                </p>

                {message && (
                    <p className="profile-success">{message}</p>
                )}

                {error && (
                    <p className="profile-error">{error}</p>
                )}

                <form onSubmit={handleSubmit}>

                    <label>Full Name</label>
                    <input
                        type="text"
                        name="name"
                        value={profile.name}
                        onChange={handleChange}
                        required
                    />

                    <label>Email Address</label>
                    <input
                        type="email"
                        value={profile.email}
                        readOnly
                    />

                    <label>Phone Number</label>
                    <input
                        type="tel"
                        name="phone"
                        value={profile.phone}
                        onChange={handleChange}
                        pattern="[0-9]{10}"
                        maxLength="10"
                        required
                    />

                    <button
                        type="submit"
                        className="profile-save-btn"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default Profile;
