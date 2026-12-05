
function ShoppingCart({
  cart,
  onRemove,
  onUpdateQuantity,
  onCheckout,
  checkoutLoading,
  checkoutError,
}) {
  const totalPrice = cart.reduce(
    (total, product) =>
      total + product.price * product.quantity,
    0
  );

  return (
    <section className="shopping-cart" id="cart">
      <h2>Shopping Cart</h2>

      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          {cart.map((product) => (
            <div className="cart-item" key={product.id}>
              <img src={product.image} alt={product.name} />

              <div className="cart-item-details">
                <h3>{product.name}</h3>
                <p>₹{product.price}</p>

                <div className="quantity-controls">
                  <button
                    onClick={() => onUpdateQuantity(product.id, -1)}
                    disabled={checkoutLoading}
                  >
                    -
                  </button>

                  <span>{product.quantity}</span>

                  <button
                    onClick={() => onUpdateQuantity(product.id, 1)}
                    disabled={checkoutLoading}
                  >
                    +
                  </button>
                </div>

                <button
                  className="remove-button"
                  onClick={() => onRemove(product.id)}
                  disabled={checkoutLoading}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <h3 className="cart-total">
            Total: ₹{totalPrice}
          </h3>

          {checkoutError && (
            <p className="error-message">{checkoutError}</p>
          )}

          <button
            className="checkout-button"
            onClick={onCheckout}
            disabled={checkoutLoading}
          >
            {checkoutLoading ? "Placing Order..." : "Place Order"}
          </button>
        </>
      )}
    </section>
  );
}

export default ShoppingCart;
