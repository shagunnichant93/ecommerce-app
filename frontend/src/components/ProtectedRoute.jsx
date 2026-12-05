
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = ({ user, authLoading, requiredRole }) => {
  // Wait until authentication is checked
  if (authLoading) {
    return <p>Restoring your session...</p>;
  }

  // Redirect logged-out users
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check user role
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  // Allow access
  return <Outlet />;
};

export default ProtectedRoute;
