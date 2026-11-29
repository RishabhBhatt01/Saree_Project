const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

// Route Imports
const authRoutes = require("../src/routes/auth.routes");
const userRoutes = require("../src/routes/user.routes");
const adminRoutes = require("../src/routes/admin.routes");
const sareeRoutes = require("../src/routes/saree.routes");
const cartRoutes = require("../src/routes/cart.routes");
const orderRoutes = require("../src/routes/order.routes");
const addressRoutes = require("../src/routes/address.routes");
const adminDashboardRoutes = require("../src/routes/dashboard.routes");
const adminOrderRoutes = require("../src/routes/adminOrders.routes");

const app = express();

// Behind Render's proxy: needed so rate limiting sees real client IPs
app.set("trust proxy", 1);

// Middlewares
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

// Health check (also handy for waking the server up)
app.get("/", (req, res) => res.send("Thread Sutra API is running"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/fetch", userRoutes);
app.use("/api/fetch", adminRoutes);
app.use("/api/submit-get", sareeRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/address", addressRoutes);
app.use("/api/dashboard-data", adminDashboardRoutes);
app.use("/api/admin-order", adminOrderRoutes);

module.exports = app;