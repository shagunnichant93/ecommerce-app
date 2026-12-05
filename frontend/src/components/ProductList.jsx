
import { Link } from "react-router-dom";

function ProductList({
  products,
  onAddToCart,
  searchTerm,
  selectedCategory,
}) {
  const filteredProducts = products.filter((product) => {
    const matchesSearch = (product.name || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="product-list" id="products">
      {filteredProducts.length > 0 ? (
        filteredProducts.map((product) => {
          const productId = product._id || product.id;

          return (
            <div
              className="product-card"
              key={productId}
            >
              <Link to={`/product/${productId}`}>
                <img
                  src={product.image}
                  alt={product.name}
                />
              </Link>

              <p className="product-category">
                {product.category}
              </p>

              <h3>
                <Link to={`/product/${productId}`}>
                  {product.name}
                </Link>
              </h3>

              <p>₹{product.price}</p>

              <button onClick={() => onAddToCart(product)}>
                Add to Cart
              </button>
            </div>
          );
        })
      ) : (
        <p className="no-products">
          No products found!
        </p>
      )}
    </div>
  );
}

export default ProductList;
