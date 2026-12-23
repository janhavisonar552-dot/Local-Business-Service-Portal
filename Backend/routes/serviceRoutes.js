const express = require("express");

const router = express.Router();

// Import controller functions
const {
    createRequest,
    getAllRequests,
    getRequestById,
    updateRequestStatus
} = require("../controllers/requestController");

// API Routes

// Create a new service request
router.post("/", createRequest);

// Get all service requests
router.get("/", getAllRequests);

// Get a request by ID
router.get("/:id", getRequestById);

// Update request status
router.put("/:id/status", updateRequestStatus);

module.exports = router;