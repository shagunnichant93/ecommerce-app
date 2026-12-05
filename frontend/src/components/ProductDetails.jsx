
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getProducts } from "../services/productService";

const ProductDetails = ({ onAddToCart }) => {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const products = await getProducts();

        const foundProduct = products.find(
          (item) =>
            String(item._id || item.id) === String(id)
        );

        if (!foundProduct) {
          setError("Product not found.");
        } else {
          setProduct(foundProduct);
        }
      } catch (err) {
        setError(err.message || "Failed to load product.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;

    onAddToCart(product);
    setAdded(true);

    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return <p>Loading product details...</p>;

  if (error) {
    return (
      <div className="product-details">
        <p className="error-message">{error}</p>
        <Link to="/">Back to Shop</Link>
      </div>
    );
  }

  return (
    <div className="product-details">
      <Link to="/">← Back to Shop</Link>

      <h1>{product.name}</h1>

      {product.image && (
        <img
          src={product.image}
          alt={product.name}
          className="product-details-image"
        />
      )}

      <h2>₹{product.price}</h2>

      <p>{product.description}</p>

      <p>Category: {product.category}</p>

      <p className="stock-status">
        {product.stock > 0
          ? `In Stock: ${product.stock} available`
          : "Out of Stock"}
      </p>

      <button
        onClick={handleAddToCart}
        disabled={product.stock <= 0}
      >
        {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
      </button>

      {added && (
        <p className="success-message">
          Product added to cart!
        </p>
      )}
    </div>
  );
};

export default ProductDetails;
