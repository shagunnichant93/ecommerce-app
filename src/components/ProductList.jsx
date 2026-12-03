function ProductList({
  onAddToCart,
  searchTerm,
  selectedCategory
}) {
  const products = [
    {
      id: 1,
      name: "Wireless Headphones",
      price: 1999,
      image: "https://placehold.co/300x300?text=Headphones",
      category: "Electronics",
    },
    {
      id: 2,
      name: "Smart Watch",
      price: 2499,
      image: "https://placehold.co/300x300?text=Smart+Watch",
      category: "Electronics",
    },
    {
      id: 3,
      name: "Running Shoes",
      price: 1799,
      image: "https://placehold.co/300x300?text=Shoes",
      category: "Fashion",
    },
    {
      id: 4,
      name: "Backpack",
      price: 1299,
      image: "https://placehold.co/300x300?text=Backpack",
      category: "Accessories",
    },
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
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
        filteredProducts.map((product) => (
          <div className="product-card" key={product.id}>
            <img src={product.image} alt={product.name} />

            <p className="product-category">{product.category}</p>

            <h3>{product.name}</h3>

            <p>₹{product.price}</p>

            <button onClick={() => onAddToCart(product)}>
              Add to Cart
            </button>
          </div>
        ))
      ) : (
        <p className="no-products">No products found!</p>
      )}
    </div>
  );
}

export default ProductList;