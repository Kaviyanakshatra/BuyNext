
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Package,
    ShoppingBag,
    IndianRupee,
    RefreshCw,
    LogOut,
    Plus,
    Pencil,
    Trash2,
    X,
    Upload
} from "lucide-react";
import API from "../services/api";
import "./Admin.css";

const emptyProduct = {
    name: "",
    description: "",
    category: "",
    price: "",
    imageUrl: "",
    rating: "0"
};

function Admin() {
    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState({
        totalOrders: 0,
        totalProducts: 0,
        totalRevenue: 0,
        orders: []
    });

    const [products, setProducts] = useState([]);

    /** @type {[typeof emptyProduct, Function]} */
    const [productForm, setProductForm] = useState({ ...emptyProduct });

    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    /** @type {[File | null, Function]} */
    const [selectedImage, setSelectedImage] = useState(null);

    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [productError, setProductError] = useState("");

    const isAdmin = localStorage.getItem("buyNextAdmin") === "true";

    // Create image preview without setting state inside useEffect.
    const previewUrl = useMemo(() => {
        if (!selectedImage) return "";
        return URL.createObjectURL(selectedImage);
    }, [selectedImage]);

    // Clean up the generated preview URL.
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const fetchDashboard = useCallback(async () => {
        const response = await API.get("/admin/dashboard");
        setDashboard(response.data);
    }, []);

    const fetchProducts = useCallback(async () => {
        const response = await API.get("/products");
        setProducts(response.data);
    }, []);

    const refreshData = useCallback(async () => {
        try {
            setError("");

            await Promise.all([
                fetchDashboard(),
                fetchProducts()
            ]);

        } catch (err) {
            console.error("Admin data error:", err);

            if (
                err.response?.status === 401 ||
                err.response?.status === 403
            ) {
                localStorage.removeItem("buyNextAdmin");
                navigate("/admin-login", { replace: true });
                return;
            }

            setError("Unable to load dashboard data.");

        } finally {
            setLoading(false);
        }
    }, [fetchDashboard, fetchProducts, navigate]);

    useEffect(() => {
        if (!isAdmin) {
            navigate("/admin-login", { replace: true });
            return;
        }

        void refreshData();
    }, [isAdmin, navigate, refreshData]);

    // Admin logout
    const handleLogout = async () => {
        try {
            await API.post("/admin/auth/logout");

        } catch (err) {
            console.error("Admin logout error:", err);

        } finally {
            localStorage.removeItem("buyNextAdmin");
            navigate("/admin-login", { replace: true });
        }
    };

    // Update order status
    const updateStatus = async (id, status) => {
        try {
            await API.put(
                `/admin/orders/${id}/status?status=${status}`
            );

            await fetchDashboard();

        } catch (err) {
            console.error("Status update error:", err);
            alert("Unable to update order status.");
        }
    };

    // Open Add Product form
    const openAddForm = () => {
        setEditingId(null);
        setProductForm({ ...emptyProduct });
        setSelectedImage(null);
        setUploadError("");
        setProductError("");
        setShowForm(true);
    };

    // Open Edit Product form
    const openEditForm = (product) => {
        setEditingId(product.id);

        setProductForm({
            name: product.name || "",
            description: product.description || "",
            category: product.category || "",
            price: String(product.price ?? ""),
            imageUrl: product.imageUrl || "",
            rating: String(product.rating ?? 0)
        });

        setSelectedImage(null);
        setUploadError("");
        setProductError("");
        setShowForm(true);
    };

    // Handle form input changes
    const handleFormChange = (e) => {
        const { name, value } = e.target;

        setProductForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Select product image
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setUploadError("Please select a valid image file.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setUploadError("Image size must be 5 MB or less.");
            e.target.value = "";
            return;
        }

        setSelectedImage(file);
        setUploadError("");
        setProductError("");
    };

    // Upload image to Cloudinary
    const handleImageUpload = async () => {
        if (!selectedImage) {
            setUploadError("Please select an image first.");
            return;
        }

        const formData = new FormData();
        formData.append("file", selectedImage);

        try {
            setUploading(true);
            setUploadError("");

            const response = await API.post(
                "/images/upload",
                formData
            );

            const uploadedImageUrl = response.data.imageUrl;

            setProductForm(prev => ({
                ...prev,
                imageUrl: uploadedImageUrl
            }));

            setSelectedImage(null);

            alert("Image uploaded successfully!");

        } catch (err) {
            console.error("Image upload error:", err);

            if (
                err.response?.status === 401 ||
                err.response?.status === 403
            ) {
                setUploadError(
                    "Admin session expired. Please login again."
                );
            } else {
                setUploadError(
                    err.response?.data?.message ||
                    "Image upload failed. Please try again."
                );
            }

        } finally {
            setUploading(false);
        }
    };

    // Add or update product
    const handleProductSubmit = async (e) => {
        e.preventDefault();
        setProductError("");

        if (uploading) {
            setProductError("Please wait for image upload to finish.");
            return;
        }

        if (!productForm.imageUrl.trim()) {
            setProductError(
                "Please upload a product image or enter an image URL."
            );
            return;
        }

        const productData = {
            ...productForm,
            price: Number(productForm.price),
            rating: Number(productForm.rating)
        };

        try {
            if (editingId !== null) {
                await API.put(
                    `/products/${editingId}`,
                    productData
                );

                alert("Product updated successfully!");

            } else {
                await API.post("/products", productData);

                alert("Product added successfully!");
            }

            setShowForm(false);
            setEditingId(null);
            setProductForm({ ...emptyProduct });
            setSelectedImage(null);

            await refreshData();

        } catch (err) {
            console.error("Product save error:", err);

            setProductError(
                err.response?.data?.message ||
                "Unable to save product. Please try again."
            );
        }
    };

    // Delete product
    const handleDeleteProduct = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) return;

        try {
            await API.delete(`/products/${id}`);

            alert("Product deleted successfully!");

            await refreshData();

        } catch (err) {
            console.error("Delete product error:", err);
            alert("Unable to delete product.");
        }
    };

    if (!isAdmin) return null;

    if (loading) {
        return (
            <div className="admin-message">
                Loading dashboard...
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-message">
                <p>{error}</p>

                <button onClick={() => void refreshData()}>
                    Try Again
                </button>

                <button onClick={handleLogout}>
                    Logout
                </button>
            </div>
        );
    }

    return (
        <div className="admin-page">

            {/* Admin Header */}
            <div className="admin-header">

                <div>
                    <h1>Admin Dashboard</h1>
                    <p>Welcome to BuyNext administration.</p>
                </div>

                <div className="admin-actions">

                    <button onClick={() => void refreshData()}>
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button onClick={handleLogout}>
                        <LogOut size={17} />
                        Logout
                    </button>

                </div>
            </div>

            {/* Dashboard Statistics */}
            <div className="admin-stats">

                <div className="admin-stat-card">
                    <div className="stat-icon">
                        <ShoppingBag />
                    </div>
                    <p>Total Orders</p>
                    <h2>{dashboard.totalOrders}</h2>
                </div>

                <div className="admin-stat-card">
                    <div className="stat-icon">
                        <Package />
                    </div>
                    <p>Total Products</p>
                    <h2>{dashboard.totalProducts}</h2>
                </div>

                <div className="admin-stat-card">
                    <div className="stat-icon">
                        <IndianRupee />
                    </div>
                    <p>Total Revenue</p>
                    <h2>
                        ₹{Number(
                        dashboard.totalRevenue
                    ).toLocaleString("en-IN")}
                    </h2>
                </div>

            </div>

            {/* Product Management */}
            <div className="admin-products-section">

                <div className="admin-section-header">

                    <div>
                        <h2>Product Management</h2>
                        <p>Manage your BuyNext products.</p>
                    </div>

                    <button
                        className="admin-add-btn"
                        onClick={openAddForm}
                    >
                        <Plus size={18} />
                        Add Product
                    </button>

                </div>

                {/* Add / Edit Product Form */}
                {showForm && (
                    <div className="admin-product-form">

                        <div className="admin-form-header">

                            <h3>
                                {editingId !== null
                                    ? "Edit Product"
                                    : "Add New Product"}
                            </h3>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false);
                                    setSelectedImage(null);
                                }}
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <form onSubmit={handleProductSubmit}>

                            <label>Product Name</label>
                            <input
                                name="name"
                                value={productForm.name}
                                onChange={handleFormChange}
                                placeholder="Enter product name"
                                required
                            />

                            <label>Description</label>
                            <textarea
                                name="description"
                                value={productForm.description}
                                onChange={handleFormChange}
                                placeholder="Enter product description"
                                maxLength={1000}
                                required
                            />

                            <label>Category</label>
                            <input
                                name="category"
                                value={productForm.category}
                                onChange={handleFormChange}
                                placeholder="Example: Fashion"
                                required
                            />

                            <label>Price (₹)</label>
                            <input
                                type="number"
                                name="price"
                                value={productForm.price}
                                onChange={handleFormChange}
                                min="0.01"
                                step="0.01"
                                required
                            />

                            {/* Cloudinary Image Upload */}
                            <label>Product Image</label>

                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                            />

                            {previewUrl && (
                                <div className="admin-image-preview">
                                    <p>Selected Image Preview</p>
                                    <img
                                        src={previewUrl}
                                        alt="Selected product preview"
                                    />
                                </div>
                            )}

                            {selectedImage && (
                                <button
                                    type="button"
                                    onClick={handleImageUpload}
                                    disabled={uploading}
                                    className="admin-upload-btn"
                                >
                                    <Upload size={17} />
                                    {uploading
                                        ? "Uploading..."
                                        : "Upload Image"}
                                </button>
                            )}

                            {uploadError && (
                                <p className="admin-error">
                                    {uploadError}
                                </p>
                            )}

                            <label>Image URL</label>
                            <input
                                name="imageUrl"
                                value={productForm.imageUrl}
                                onChange={handleFormChange}
                                placeholder="Upload an image or enter image URL"
                                required
                            />

                            {productForm.imageUrl && (
                                <div className="admin-image-preview">
                                    <p>Current Product Image</p>
                                    <img
                                        src={productForm.imageUrl}
                                        alt="Product"
                                    />
                                </div>
                            )}

                            <label>Rating</label>
                            <input
                                type="number"
                                name="rating"
                                value={productForm.rating}
                                onChange={handleFormChange}
                                min="0"
                                max="5"
                                step="0.1"
                                required
                            />

                            {productError && (
                                <p className="admin-error">
                                    {productError}
                                </p>
                            )}

                            <div className="admin-form-actions">

                                <button
                                    type="submit"
                                    disabled={uploading}
                                >
                                    {editingId !== null
                                        ? "Update Product"
                                        : "Save Product"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        setSelectedImage(null);
                                    }}
                                >
                                    Cancel
                                </button>

                            </div>

                        </form>
                    </div>
                )}

                {/* Product Table */}
                {products.length === 0 ? (
                    <p className="admin-empty">
                        No products found.
                    </p>
                ) : (
                    <div className="admin-table-wrapper">

                        <table className="admin-table">

                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Rating</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>
                            {products.map(product => (
                                <tr key={product.id}>

                                    <td>#{product.id}</td>
                                    <td>{product.name}</td>
                                    <td>{product.category}</td>

                                    <td>
                                        ₹{Number(
                                        product.price
                                    ).toLocaleString("en-IN")}
                                    </td>

                                    <td>{product.rating} / 5</td>

                                    <td>
                                        <div className="admin-product-actions">

                                            <button
                                                onClick={() =>
                                                    openEditForm(product)
                                                }
                                                title="Edit Product"
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleDeleteProduct(
                                                        product.id
                                                    )
                                                }
                                                title="Delete Product"
                                            >
                                                <Trash2 size={17} />
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))}
                            </tbody>

                        </table>
                    </div>
                )}

            </div>

            {/* Recent Orders */}
            <div className="admin-orders-section">

                <h2>Recent Orders</h2>

                {dashboard.orders.length === 0 ? (
                    <p className="admin-empty">
                        No orders found.
                    </p>
                ) : (
                    <div className="admin-table-wrapper">

                        <table className="admin-table">

                            <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Update Status</th>
                            </tr>
                            </thead>

                            <tbody>
                            {dashboard.orders.map(order => (
                                <tr key={order.id}>

                                    <td>#{order.id}</td>
                                    <td>{order.customerName}</td>

                                    <td>
                                        ₹{Number(
                                        order.totalAmount
                                    ).toLocaleString("en-IN")}
                                    </td>

                                    <td>{order.status}</td>

                                    <td>
                                        <select
                                            value={order.status}
                                            onChange={e =>
                                                updateStatus(
                                                    order.id,
                                                    e.target.value
                                                )
                                            }
                                        >
                                            <option value="PLACED">
                                                PLACED
                                            </option>

                                            <option value="SHIPPED">
                                                SHIPPED
                                            </option>

                                            <option value="DELIVERED">
                                                DELIVERED
                                            </option>

                                            <option value="CANCELLED">
                                                CANCELLED
                                            </option>
                                        </select>
                                    </td>

                                </tr>
                            ))}
                            </tbody>

                        </table>
                    </div>
                )}

            </div>

            <button
                className="admin-home-btn"
                onClick={() => navigate("/")}
            >
                Back to Home
            </button>

        </div>
    );
}

export default Admin;
