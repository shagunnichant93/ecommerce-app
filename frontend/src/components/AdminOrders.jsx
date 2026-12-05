
import { useCallback, useEffect, useState } from "react";

import {
  getAllOrders,
  updateOrderStatus,
} from "../services/productService";

import "./AdminOrders.css";

const statuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch all customer orders
  const fetchOrders = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      setSuccess("");

      const data = await getAllOrders();
      setOrders(data);
    } catch (err) {
      setError(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Update order status
  const handleStatusChange = async (orderId, status) => {
    try {
      setUpdatingId(orderId);
      setError("");
      setSuccess("");

      const result = await updateOrderStatus(orderId, status);

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId ? result.order : order
        )
      );

      setSuccess("Order status updated successfully!");
    } catch (err) {
      setError(err.message || "Failed to update order status");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <p className="admin-orders-message">
        Loading orders...
      </p>
    );
  }

  return (
    <div className="admin-orders">
      <div className="admin-orders-header">
        <h2>Manage Customer Orders</h2>

        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "Refresh Orders"}
        </button>
      </div>

      {error && (
        <p className="admin-orders-error">{error}</p>
      )}

      {success && (
        <p className="admin-orders-success">{success}</p>
      )}

      {orders.length === 0 ? (
        <p>No customer orders found.</p>
      ) : (
        <div className="admin-orders-list">
          {orders.map((order) => (
            <div className="admin-order-card" key={order._id}>
              <div className="admin-order-top">
                <div>
                  <h3>Order #{order._id.slice(-8)}</h3>

                  <p>
                    Customer: {order.user?.name || "Unknown"}
                  </p>

                  <p>
                    Email: {order.user?.email || "Unavailable"}
                  </p>

                  <p>
                    Date:{" "}
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="admin-order-total">
                  <strong>
                    ₹{Number(order.totalAmount).toFixed(2)}
                  </strong>
                  <span>{order.status || "Pending"}</span>
                </div>
              </div>

              <div className="admin-order-items">
                <h4>Ordered Products</h4>

                {(order.items || []).map((item, index) => (
                  <div
                    className="admin-order-item"
                    key={item._id || index}
                  >
                    <span>{item.name}</span>

                    <span>
                      {item.quantity} × ₹
                      {Number(item.price).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="admin-order-status">
                <label htmlFor={`status-${order._id}`}>
                  Update Order Status:
                </label>

                <select
                  id={`status-${order._id}`}
                  value={order.status || "Pending"}
                  disabled={
                    updatingId !== null ||
                    order.status === "Cancelled"
                  }
                  onChange={(e) =>
                    handleStatusChange(order._id, e.target.value)
                  }
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {updatingId === order._id && (
                  <span>Updating...</span>
                )}

                {order.status === "Cancelled" && (
                  <span>This order has been cancelled.</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
