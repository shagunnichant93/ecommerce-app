# ShopEasy – Full-Stack E-Commerce Application

ShopEasy is a full-stack online shopping app. Visitors can browse products, add them to a cart, register, log in and place orders. Admins can manage products and update order statuses. The React frontend talks to a Node.js/Express backend through REST APIs, and all data is stored in MongoDB Atlas.

## Live Demo

| What | Link |
|---|---|
| Live app (frontend) | https://e-commerce-app-sars13.vercel.app |
| Backend API | https://ecommerce-app-cpvr.onrender.com |
| Source code | https://github.com/shagunnichant93/ecommerce-app |

> **Note:** The backend runs on Render's free plan and sleeps when idle. The first request can take up to ~50 seconds. Please wait and refresh once.

**Test accounts** (add your own before submitting):

| Role | Email | Password |
|---|---|---|
| Admin | shagun@gmail.com | Prisha@2022 |
| User | prisha@gmail.com | Prisha@2022 |

## Features

- **Product listing:** product grid, search by name, category filter, product details page
- **Cart:** add, remove, change quantity; saved in the browser (localStorage)
- **Authentication:** register and login, bcrypt-hashed passwords, JWT tokens, protected routes, user/admin roles
- **Order management:** place orders (stock is checked and reduced), view order history
- **Admin panel:** add, edit and delete products; view all orders; update order status (Pending → Processing → Shipped → Delivered, or Cancelled, which restores stock)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, HTML, CSS |
| Backend | Node.js, Express, JSON Web Token, bcryptjs, CORS |
| Database | MongoDB Atlas, Mongoose |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## Project Structure

```
ecommerce-app/
├── backend/
│   ├── config/          # db.js (MongoDB connection), seed.js (sample products)
│   ├── middleware/      # authMiddleware.js (JWT), adminMiddleware.js (role check)
│   ├── models/          # User.js, Product.js, Order.js
│   ├── routes/          # authRoutes.js, productRoutes.js, orderRoutes.js
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/  # Navbar, ProductList, ShoppingCart, Login, Register, ...
    │   ├── services/    # productService.js (all API calls)
    │   ├── App.jsx
    │   └── main.jsx
    └── vercel.json      # makes page refresh work on Vercel
```

## REST API

| Method | Route | Purpose | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | Public |
| POST | `/api/auth/login` | Log in, get JWT | Public |
| GET | `/api/auth/me` | Current user | Logged in |
| GET | `/api/products` | List products | Public |
| GET | `/api/products/:id` | One product | Public |
| POST | `/api/products` | Add product | Admin |
| PUT | `/api/products/:id` | Update product | Admin |
| DELETE | `/api/products/:id` | Delete product | Admin |
| POST | `/api/orders` | Place order | Logged in |
| GET | `/api/orders` | My orders | Logged in |
| GET | `/api/orders/:id` | One order | Owner or admin |
| GET | `/api/orders/admin/all` | All orders | Admin |
| PATCH | `/api/orders/:id/status` | Update order status | Admin |

Protected routes need the header `Authorization: Bearer <token>`.

## Run Locally

**Requirements:** Node.js 18+ and a MongoDB Atlas connection string.

### 1. Backend

```bash
cd backend
npm install
```

Create a file named `backend/.env`:

```
MONGO_URI=mongodb://nichant:Y1lZrcFnuvuMG7ro@ac-51zlk2v-shard-00-00.qpn9nb9.mongodb.net:27017,ac-51zlk2v-shard-00-01.qpn9nb9.mongodb.net:27017,ac-51zlk2v-shard-00-02.qpn9nb9.mongodb.net:27017/ShopEasyDB?authSource=admin&replicaSet=atlas-ihwg7g-shard-0&tls=true
JWT_SECRET=any_long_random_text
PORT=5000
```

Start it:

```bash
npm run dev
```

You should see "MongoDB connected successfully!" and "Server running on port 5000".

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the address shown in the terminal (usually http://localhost:5173). The frontend uses `http://localhost:5000` by default. To use another backend, create `frontend/.env` with:

```
VITE_API_URL=http://localhost:5000
```

### 3. Create an admin

1. Register a normal account in the app.
2. In MongoDB Atlas, open **Browse Collections → users**, edit your user, and change `role` from `user` to `admin`.
3. Log out and log in again. An **Admin Dashboard** link appears.

> The first time the server starts with an empty database, sample products are added only if an admin user exists. If it logs "No admin user found", create an admin as above and restart.

## Environment Variables

| Where | Name | Meaning |
|---|---|---|
| Backend | `MONGO_URI` | MongoDB Atlas connection string |
| Backend | `JWT_SECRET` | Secret used to sign login tokens |
| Backend | `PORT` | Port number (set automatically by Render) |
| Frontend | `VITE_API_URL` | Backend URL, no trailing slash |

Never commit `.env` files to GitHub.

## Deployment

### 1. Database – MongoDB Atlas
1. Create a cluster and a database user.
2. Go to **Network Access → Add IP Address → Allow access from anywhere** (`0.0.0.0/0`).
3. Copy the connection string and put your password in it.

### 2. Backend – Render
1. Go to render.com and choose **New → Web Service**, then select this GitHub repo.
2. Set:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Add environment variables `MONGO_URI` and `JWT_SECRET`.
4. Click **Deploy**. Open the Render URL and check it shows "ShopEasy Backend is running!". Also check `/api/products` returns JSON.

### 3. Frontend – Vercel
1. Go to vercel.com and choose **Add New → Project**, then import this repo.
2. Choose the **frontend** directory (Root Directory `frontend`, Framework **Vite**).
3. Add the environment variable `VITE_API_URL` with your Render URL (no `/` at the end).
4. Click **Deploy**.

### 4. After deployment
- Register on the live site and make the account an admin in Atlas (see above).
- Every `git push` to the main branch redeploys both services automatically.
- If you change `VITE_API_URL` in Vercel, click **Redeploy** for it to apply.

## Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| Products don't load | `VITE_API_URL` is wrong or missing in Vercel. Fix it and redeploy. Wait if Render is asleep |
| Console shows `localhost:5000` | Old build. Make sure the latest code is pushed, then redeploy |
| "Login failed" | `JWT_SECRET` is missing in Render. Add it and wait for the redeploy |
| Render build fails: `Missing script: "build"` | Set Build Command to `npm install` and Root Directory to `backend` |
| Page refresh gives a 404 on Vercel | `frontend/vercel.json` is missing |
| Backend fails to connect to MongoDB | Atlas Network Access doesn't allow `0.0.0.0/0`, or `MONGO_URI` is wrong |

## Future Improvements

- Online payments (Razorpay or Stripe)
- Product pagination
- Cart saved in the database
- Product image upload
- Email notifications
- Limit CORS to the frontend domain and add login rate limiting

## Author

Built by Shagun.