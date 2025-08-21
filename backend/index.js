const express = require("express");
require("dotenv").config(); // Load .env file
const mongoose = require("mongoose"); // Import Mongoose

const app = express();
const PORT = process.env.PORT || 5000;
const DB_URL = process.env.DB_URL;

// Middleware to parse JSON
app.use(express.json());

// Connect to MongoDB
mongoose.connect(DB_URL)
.then(() => console.log("✅ Connected to MongoDB"))
.catch((err) => console.error("❌ MongoDB connection error:", err));

// Routes
app.get("/", (req, res) => {
  res.send("Hello from Node + Express + MongoDB!");
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
