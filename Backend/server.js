// Load environment variables FIRST
require("dotenv").config();

// Import required packages
const express = require("express");
const cors = require("cors");

// Import database connection
const connectDB = require("./config/db");

// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Default route
app.get("/", (req, res) => {
    res.send("ServiceHub Backend is Running Successfully!");
});

// API Routes
app.use("/api/requests", require("./routes/serviceRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));

// Server Port
const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

// Start application
startServer();