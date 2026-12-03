
import { useState } from "react";
import Navbar from "./components/Navbar";
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import ShoppingCart from "./components/ShoppingCart";
import "./App.css";

function App() {
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Add product to cart
  const handleAddToCart = (product) => {
    setCart((currentCart) => {
      const existingProduct = currentCart.find(
        (item) => item.id === product.id
      );

      if (existingProduct) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentCart, { ...product, quantity: 1 }];
    });
  };

  // Remove product
  const handleRemove = (productId) => {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== productId)
    );
  };

  // Update quantity
  const handleUpdateQuantity = (productId, change) => {
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.id === productId
          ? {
              ...item,
              quantity: Math.max(1, item.quantity + change),
            }
          : item
      )
    );
  };

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <div>
      <Navbar />

      <main>
        <section className="hero">
          <h1>Welcome to ShopEasy</h1>
          <p>Find everything you need, all in one place.</p>
        </section>

        <p className="cart-summary">
          Cart: {cartCount} items
        </p>

        <h2 className="section-title">Explore Products</h2>

        <SearchBar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        <div className="category-filters">
          {["All", "Electronics", "Fashion", "Accessories"].map(
            (category) => (
              <button
                key={category}
                className={
                  selectedCategory === category ? "active-category" : ""
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            )
          )}
        </div>

        <ProductList
          onAddToCart={handleAddToCart}
          searchTerm={searchTerm}
          selectedCategory={selectedCategory}
        />

        <ShoppingCart
          cart={cart}
          onRemove={handleRemove}
          onUpdateQuantity={handleUpdateQuantity}
        />
      </main>
    </div>
  );
}

export default App;
