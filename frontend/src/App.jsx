import ProductDetails from "./components/ProductDetails";
import { useState, useEffect } from "react";
import {
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import ShoppingCart from "./components/ShoppingCart";
import Login from "./components/Login";
import Register from "./components/Register";
import OrderHistory from "./components/OrderHistory";
import AdminDashboard from "./components/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./components/NotFound";

import {
  getProducts,
  createOrder,
  getOrders,
  getCurrentUser,
} from "./services/productService";

import "./App.css";

// Supports MongoDB _id and regular id
const getProductId = (product) =>
  product._id || product.id || product.productId;

// Home / Shopping Page
function HomePage({
  products,
  loading,
  error,
  cart,
  cartCount,
  searchTerm,
  setSearchTerm,
  selectedCategory,
  setSelectedCategory,
  handleAddToCart,
  handleRemove,
  handleUpdateQuantity,
  handleCheckout,
  checkoutLoading,
  checkoutError,
  orderPlaced,
  lastOrder,
}) {
  return (
    <>
      <section className="hero">
        <h1>Welcome to ShopEasy</h1>
        <p>Find everything you need, all in one place.</p>
      </section>

      {orderPlaced && lastOrder && (
  <div className="order-success">
    <h2>Order placed successfully!</h2>
    <p>Thank you for shopping with ShopEasy.</p>

    <p>
      <strong>Order ID:</strong> {lastOrder._id}
    </p>

    <p>
      <strong>Date:</strong>{" "}
      {new Date(lastOrder.createdAt).toLocaleString()}
    </p>

    <h3>Order Summary</h3>

    {lastOrder.items.map((item, index) => (
      <p key={item._id || index}>
        {item.name} × {item.quantity} — ₹
        {(item.price * item.quantity).toFixed(2)}
      </p>
    ))}

    <h3>
      Total: ₹{lastOrder.totalAmount?.toFixed(2)}
    </h3>
  </div>
)}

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
                selectedCategory === category
                  ? "active-category"
                  : ""
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          )
        )}
      </div>

      {loading ? (
        <p className="loading-message">
          Loading products...
        </p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : products.length === 0 ? (
        <p className="empty-message">
          No products available right now.
        </p>
      ) : (
        <ProductList
          products={products}
          onAddToCart={handleAddToCart}
          searchTerm={searchTerm}
          selectedCategory={selectedCategory}
        />
      )}

      <ShoppingCart
        cart={cart}
        onRemove={handleRemove}
        onUpdateQuantity={handleUpdateQuantity}
        onCheckout={handleCheckout}
        checkoutLoading={checkoutLoading}
        checkoutError={checkoutError}
      />
    </>
  );
}

function App() {
  const navigate = useNavigate();

  // Cart state with localStorage persistence
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem("cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Failed to load cart:", error);
      return [];
    }
  });

  const [products, setProducts] = useState([]);

  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);
const [lastOrder, setLastOrder] = useState(null);
  // Login success
  const handleLoginSuccess = async (data) => {
    localStorage.setItem("token", data.token);
    setUser(data.user);

    setOrdersLoading(true);
    setOrdersError("");

    navigate("/");

    try {
      const userOrders = await getOrders();
      setOrders(userOrders);
    } catch (error) {
      setOrdersError(error.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");

    setUser(null);
    setOrders([]);
    setOrdersError("");
    setOrdersLoading(false);

    navigate("/");
  };

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        setError(error.message || "Failed to load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Restore user session
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setAuthLoading(false);
        setOrdersLoading(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);

        const userOrders = await getOrders();
        setOrders(userOrders);
      } catch (error) {
        localStorage.removeItem("token");
        setUser(null);
        setOrders([]);
        setOrdersError("");
      } finally {
        setAuthLoading(false);
        setOrdersLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Add product to cart
  const handleAddToCart = (product) => {
    setOrderPlaced(false);

    setCart((currentCart) => {
      const productId = getProductId(product);

      const existingProduct = currentCart.find(
        (item) => getProductId(item) === productId
      );

      if (existingProduct) {
        return currentCart.map((item) =>
          getProductId(item) === productId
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
      currentCart.filter(
        (item) => getProductId(item) !== productId
      )
    );
  };

  // Update quantity
  const handleUpdateQuantity = (productId, change) => {
    setCart((currentCart) =>
      currentCart.map((item) =>
        getProductId(item) === productId
          ? {
              ...item,
              quantity: Math.max(1, item.quantity + change),
            }
          : item
      )
    );
  };

  // Place order
  const handleCheckout = async () => {
    if (cart.length === 0 || checkoutLoading) return;

    const token = localStorage.getItem("token");

    if (!token) {
      setCheckoutError("Please log in before placing an order.");
      navigate("/login");
      return;
    }

    try {
      setCheckoutLoading(true);
      setCheckoutError("");
      setOrderPlaced(false);

      const createdOrder = await createOrder(cart);
setLastOrder(createdOrder.order);

      const updatedOrders = await getOrders();
      setOrders(updatedOrders);

      setCart([]);
      setOrderPlaced(true);
    } catch (error) {
      setCheckoutError(error.message || "Failed to place order.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  const cartCount = cart.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );

  // Wait for authentication restoration
  if (authLoading) {
    return <p>Restoring your session...</p>;
  }

  return (
    <div>
      <Navbar />

      {/* Authentication Navigation */}
      <div className="auth-navigation">
        {user ? (
          <>
            <span>Welcome, {user.name}</span>

            <Link to="/">Shop</Link>

            <Link to="/orders">My Orders</Link>

            {user.role === "admin" && (
              <Link to="/admin">Admin Dashboard</Link>
            )}

            <button onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>

      <main>
        <Routes>
          {/* Home Route */}
          <Route
            path="/"
            element={
              <HomePage
                products={products}
                loading={loading}
                error={error}
                cart={cart}
                cartCount={cartCount}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                handleAddToCart={handleAddToCart}
                handleRemove={handleRemove}
                handleUpdateQuantity={handleUpdateQuantity}
                handleCheckout={handleCheckout}
                checkoutLoading={checkoutLoading}
                checkoutError={checkoutError}
                orderPlaced={orderPlaced}
                lastOrder={lastOrder}
              />
            }
          />

          {/* Login Route */}
          <Route
            path="/login"
            element={
              user ? (
                <Navigate to="/" replace />
              ) : (
                <Login
                  onLoginSuccess={handleLoginSuccess}
                  onSwitchToRegister={() => navigate("/register")}
                />
              )
            }
          />

          {/* Register Route */}
          <Route
            path="/register"
            element={
              user ? (
                <Navigate to="/" replace />
              ) : (
                <Register
                  onRegisterSuccess={() => navigate("/login")}
                  onSwitchToLogin={() => navigate("/login")}
                />
              )
            }
          />

          {/* Protected User Routes */}
          <Route
            element={
              <ProtectedRoute
                user={user}
                authLoading={authLoading}
              />
            }
          >
            <Route
              path="/orders"
              element={
                <OrderHistory
                  orders={orders}
                  loading={ordersLoading}
                  error={ordersError}
                />
              }
            />
          </Route>

          {/* Admin Only Route */}
          <Route
            element={
              <ProtectedRoute
                user={user}
                authLoading={authLoading}
                requiredRole="admin"
              />
            }
          >
            <Route
              path="/admin"
              element={<AdminDashboard user={user} />}
            />
          </Route>
          <Route
  path="/product/:id"
  element={
    <ProductDetails
      onAddToCart={handleAddToCart}
    />
  }
/>

          {/* 404 Route - Keep this last */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
