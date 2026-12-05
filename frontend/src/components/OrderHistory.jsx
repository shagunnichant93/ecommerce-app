
function OrderHistory({ orders, loading, error }) {
  if (loading) {
    return <p>Loading order history...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  return (
    <section className="order-history" id="orders">
      <h2>My Orders</h2>

      {orders.length === 0 ? (
        <p className="empty-orders">
          You haven't placed any orders yet.
        </p>
      ) : (
        orders.map((order) => {
          const status = order.status || "Pending";

          return (
            <div className="order-card" key={order._id}>
              <div className="order-card-header">
                <h3>Order #{order._id}</h3>

                <span
                  className={`order-status ${status.toLowerCase()}`}
                >
                  {status}
                </span>
              </div>

              <p className="order-date">
                <strong>Order Date:</strong>{" "}
                {new Date(order.createdAt).toLocaleString()}
              </p>

              <div className="order-products">
                <h4>Order Items</h4>

                {order.items.map((item, index) => (
                  <div
                    className="order-product"
                    key={item._id || index}
                  >
                    <span>
                      {item.name} × {item.quantity}
                    </span>

                    <span>
                      ₹
                      {(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="order-total">
                <strong>Order Total</strong>

                <strong>
                  ₹{order.totalAmount?.toFixed(2)}
                </strong>
              </div>
            </div>
          );
        })
      )}
    </section>
  );
}

export default OrderHistory;
