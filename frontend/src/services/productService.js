const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API_URL = `${BASE}/api/products`;
const AUTH_URL = `${BASE}/api/auth`;
const ORDER_URL = `${BASE}/api/orders`;

// Get authentication headers
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in first.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

// Handle API responses
const handleResponse = async (response, defaultMessage) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || defaultMessage);
  }

  return data;
};

// GET all products
export const getProducts = async () => {
  const response = await fetch(API_URL);
  return handleResponse(response, "Failed to fetch products");
};

// CREATE product — Admin only
export const createProduct = async (productData) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(productData),
  });

  return handleResponse(response, "Failed to create product");
};

// UPDATE product — Admin only
export const updateProduct = async (productId, productData) => {
  const response = await fetch(`${API_URL}/${productId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(productData),
  });

  return handleResponse(response, "Failed to update product");
};

// DELETE product — Admin only
export const deleteProduct = async (productId) => {
  const response = await fetch(`${API_URL}/${productId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse(response, "Failed to delete product");
};

// CREATE order
export const createOrder = async (cart) => {
  const items = cart.map((item) => ({
    productId: item._id || item.id || item.productId,
    quantity: Number(item.quantity),
  }));

  // TEMPORARY DEBUG LOGS
  console.log("Original cart:", cart);
  console.log("Order items being sent:", items);

  const response = await fetch(ORDER_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ items }),
  });

  return handleResponse(response, "Failed to place order");
};
// GET logged-in user's orders
export const getOrders = async () => {
  const response = await fetch(ORDER_URL, {
    headers: getAuthHeaders(),
  });

  return handleResponse(response, "Failed to fetch orders");
};

// REGISTER user
export const registerUser = async (userData) => {
  const response = await fetch(`${AUTH_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  return handleResponse(response, "Registration failed");
};

// LOGIN user
export const loginUser = async (credentials) => {
  const response = await fetch(`${AUTH_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  return handleResponse(response, "Login failed");
};

// RESTORE current user session
export const getCurrentUser = async () => {
  const response = await fetch(`${AUTH_URL}/me`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(response, "Session expired");
};

// GET ALL ORDERS — Admin only
export const getAllOrders = async () => {
  const response = await fetch(`${ORDER_URL}/admin/all`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(response, "Failed to fetch all orders");
};

// UPDATE ORDER STATUS — Admin only
export const updateOrderStatus = async (orderId, status) => {
  const response = await fetch(`${ORDER_URL}/${orderId}/status`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ status }),
  });

  return handleResponse(response, "Failed to update order status");
};
