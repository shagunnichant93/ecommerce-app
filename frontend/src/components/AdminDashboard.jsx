
import AdminOrders from "./AdminOrders";
import "./AdminDashboard.css";
import { useCallback, useEffect, useState } from "react";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../services/productService";

const initialForm = {
  name: "",
  price: "",
  image: "",
  category: "",
  description: "",
  stock: "",
};

const AdminDashboard = ({ user }) => {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch products
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load products only for admins
  useEffect(() => {
    if (user?.role === "admin") {
      fetchProducts();
    }
  }, [user?.role, fetchProducts]);

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
  };

  // Add or update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    const price = Number(formData.price);
    const stock = Number(formData.stock);

    if (!Number.isFinite(price) || price < 0) {
      setError("Please enter a valid product price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a whole number greater than or equal to zero.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const productData = {
        ...formData,
        price,
        stock,
      };

      if (editingId) {
        await updateProduct(editingId, productData);
        setSuccess("Product updated successfully!");
      } else {
        await createProduct(productData);
        setSuccess("Product added successfully!");
      }

      resetForm();
      await fetchProducts();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  // Load product into form for editing
  const handleEdit = (product) => {
    setEditingId(product._id);

    setFormData({
      name: product.name || "",
      price: product.price ?? "",
      image: product.image || "",
      category: product.category || "",
      description: product.description || "",
      stock: product.stock ?? "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete product
  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteProduct(productId);

      setProducts((prev) =>
        prev.filter((product) => product._id !== productId)
      );

      if (editingId === productId) {
        resetForm();
      }

      setSuccess("Product deleted successfully!");
    } catch (err) {
      setError(err.message || "Failed to delete product");
    }
  };

  // Access check comes after all hooks
  if (!user || user.role !== "admin") {
    return <h2>Access denied. Admin only.</h2>;
  }

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      <p>Welcome, {user.name}. Manage your store here.</p>

      <section className="admin-form-section">
        <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

        <form onSubmit={handleSubmit} className="admin-product-form">
          <input
            type="text"
            name="name"
            placeholder="Product name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="price"
            placeholder="Price"
            min="0"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="image"
            placeholder="Product image URL"
            value={formData.image}
            onChange={handleChange}
          />

          <input
            type="text"
            name="category"
            placeholder="Category"
            value={formData.category}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Product description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
          />

          <input
            type="number"
            name="stock"
            placeholder="Available stock"
            min="0"
            step="1"
            value={formData.stock}
            onChange={handleChange}
            required
          />

          <div className="admin-form-buttons">
            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                ? "Update Product"
                : "Add Product"}
            </button>

            {editingId && (
              <button type="button" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      {error && <p className="admin-error">{error}</p>}
      {success && <p className="admin-success">{success}</p>}

      <section className="admin-products-section">
        <h2>Manage Products ({products.length})</h2>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products found. Add your first product above.</p>
        ) : (
          <div className="admin-products-grid">
            {products.map((product) => (
              <div className="admin-product-card" key={product._id}>
                {product.image && (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="admin-product-image"
                  />
                )}

                <h3>{product.name}</h3>
                <p>Price: ₹{product.price}</p>
                <p>Category: {product.category}</p>
                <p>Stock: {product.stock}</p>
                <p>{product.description}</p>

                <div className="admin-product-actions">
                  <button onClick={() => handleEdit(product)}>
                    Edit
                  </button>

                  <button
                    className="admin-delete-button"
                    onClick={() => handleDelete(product._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="admin-orders-section">
        <AdminOrders />
      </section>
    </div>
  );
};

export default AdminDashboard;
