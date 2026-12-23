const mongoose = require("mongoose");
const Request = require("../models/Request");

// =============================================
// 1. CREATE NEW SERVICE REQUEST
// =============================================

const createRequest = async (req, res) => {
    try {
        const { customerName, email, service, description } = req.body;

        if (
            typeof customerName !== "string" ||
            typeof email !== "string" ||
            typeof service !== "string" ||
            typeof description !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields must be valid text."
            });
        }

        if (!customerName.trim() || !email.trim() ||
            !service.trim() || !description.trim()) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (customerName.trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: "Customer name must contain at least 2 characters."
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (description.trim().length < 10) {
            return res.status(400).json({
                success: false,
                message: "Description must contain at least 10 characters."
            });
        }

        const newRequest = new Request({
            customerName: customerName.trim(),
            email: email.trim().toLowerCase(),
            service: service.trim(),
            description: description.trim()
        });

        const savedRequest = await newRequest.save();

        return res.status(201).json({
            success: true,
            message: "Service request created successfully.",
            _id: savedRequest._id,
            customerName: savedRequest.customerName,
            email: savedRequest.email,
            service: savedRequest.service,
            description: savedRequest.description,
            status: savedRequest.status,
            createdAt: savedRequest.createdAt
        });

    } catch (error) {
        console.error("Create Request Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create service request."
        });
    }
};

// =============================================
// 2. GET ALL SERVICE REQUESTS (ADMIN)
// =============================================

const getAllRequests = async (req, res) => {
    try {
        const requests = await Request.find().sort({
            createdAt: -1
        });

        return res.status(200).json(requests);

    } catch (error) {
        console.error("Get Requests Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch service requests."
        });
    }
};

// =============================================
// 3. GET SINGLE REQUEST BY ID (PUBLIC)
// =============================================

const getRequestById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID."
            });
        }

        const request = await Request.findById(id).select(
            "_id service status createdAt"
        );

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Service request not found."
            });
        }

        return res.status(200).json({
            success: true,
            request: {
                _id: request._id,
                service: request.service,
                status: request.status,
                createdAt: request.createdAt
            }
        });

    } catch (error) {
        console.error("Get Request Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch service request."
        });
    }
};

// =============================================
// 4. UPDATE REQUEST STATUS (ADMIN)
// =============================================

const updateRequestStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID."
            });
        }

        const allowedStatuses = [
            "Pending",
            "In Progress",
            "Completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request status."
            });
        }

        const updatedRequest = await Request.findByIdAndUpdate(
            id,
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedRequest) {
            return res.status(404).json({
                success: false,
                message: "Service request not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Request status updated successfully.",
            request: updatedRequest
        });

    } catch (error) {
        console.error("Update Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update request status."
        });
    }
};

// =============================================
// 5. DELETE SERVICE REQUEST (ADMIN)
// =============================================

const deleteRequest = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID."
            });
        }

        const deletedRequest = await Request.findByIdAndDelete(id);

        if (!deletedRequest) {
            return res.status(404).json({
                success: false,
                message: "Service request not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Service request deleted successfully."
        });

    } catch (error) {
        console.error("Delete Request Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete service request."
        });
    }
};

// =============================================
// EXPORT CONTROLLER FUNCTIONS
// =============================================

module.exports = {
    createRequest,
    getAllRequests,
    getRequestById,
    updateRequestStatus,
    deleteRequest
};