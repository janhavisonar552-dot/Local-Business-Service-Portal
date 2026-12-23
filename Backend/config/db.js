const mongoose = require("mongoose");

// Function to connect MongoDB
const connectDB = async () => {
    try {
        // Connect to MongoDB using the URL from .env
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Connected Successfully!");
    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
        process.exit(1);
    }
};

// Export the connection function
module.exports = connectDB;