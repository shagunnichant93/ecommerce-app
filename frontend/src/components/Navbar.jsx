import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="logo">ShopEasy</div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <a href="/#products">Products</a>
        <a href="/#cart">Cart</a>
        <Link to="/login">Login</Link>
        <Link to="/register">Register</Link>
      </div>
    </nav>
  );
}

export default Navbar;