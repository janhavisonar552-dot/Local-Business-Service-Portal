const mongoose = require("mongoose");

// Define the structure of a service request
const requestSchema = new mongoose.Schema(
    {
        customerName: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        service: {
            type: String,
            required: true,
            enum: ["Plumbing", "Electrical", "Cleaning", "Painting"]
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        status: {
            type: String,
            enum: ["Pending", "In Progress", "Completed"],
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
);

// Create and export the model
const Request = mongoose.model("Request", requestSchema);

module.exports = Request;