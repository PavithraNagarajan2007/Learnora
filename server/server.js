
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
console.log("MongoDB URI loaded:", !!process.env.MONGO_URI);

const app = express();

app.use(cors());
app.use(express.json());
const authRoutes = require("./routes/authRoutes");
const sessionRoutes = require("./routes/sessionRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/sessions", sessionRoutes);

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB connected successfully!");
})
.catch((error) => {
    console.log("MongoDB connection failed:", error.message);
});

// Test route
app.get("/", (req, res) => {
    res.send("Welcome to Learnora API!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Learnora server running on port ${PORT}`);
});
