const mongoose = require("mongoose");
const Request = require("../models/Request");


// =============================================
// 1. CREATE NEW SERVICE REQUEST
// =============================================

const createRequest = async (req, res) => {

    try {

        const {
            customerName,
            email,
            service,
            description
        } = req.body;


        // Validate required fields

        if (!customerName || !email || !service || !description) {

            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });

        }


        // Validate customer name

        if (customerName.trim().length < 2) {

            return res.status(400).json({
                success: false,
                message: "Customer name must contain at least 2 characters."
            });

        }


        // Validate email

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });

        }


        // Validate description

        if (description.trim().length < 10) {

            return res.status(400).json({
                success: false,
                message: "Description must contain at least 10 characters."
            });

        }


        // Create new request

        const newRequest = new Request({

            customerName: customerName.trim(),

            email: email.trim().toLowerCase(),

            service: service,

            description: description.trim()

        });


        // Save request in MongoDB

        const savedRequest = await newRequest.save();


        // Send response with MongoDB ID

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

    }

    catch (error) {

        console.error("Create Request Error:", error);

        return res.status(500).json({

            success: false,

            message: "Failed to create service request.",

            error: error.message

        });

    }

};


// =============================================
// 2. GET ALL SERVICE REQUESTS
// =============================================

const getAllRequests = async (req, res) => {

    try {

        const requests = await Request.find().sort({
            createdAt: -1
        });


        return res.status(200).json(requests);

    }

    catch (error) {

        console.error("Get Requests Error:", error);

        return res.status(500).json({

            success: false,

            message: "Failed to fetch service requests."

        });

    }

};


// =============================================
// 3. GET SINGLE REQUEST BY ID
// =============================================

const getRequestById = async (req, res) => {

    try {

        const { id } = req.params;


        // Validate MongoDB ID

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                success: false,

                message: "Invalid request ID."

            });

        }


        // Find request

        const request = await Request.findById(id);


        if (!request) {

            return res.status(404).json({

                success: false,

                message: "Service request not found."

            });

        }


        return res.status(200).json(request);

    }

    catch (error) {

        console.error("Get Request Error:", error);

        return res.status(500).json({

            success: false,

            message: "Failed to fetch service request."

        });

    }

};


// =============================================
// 4. UPDATE REQUEST STATUS
// =============================================

const updateRequestStatus = async (req, res) => {

    try {

        const { id } = req.params;

        const { status } = req.body;


        // Validate MongoDB ID

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                success: false,

                message: "Invalid request ID."

            });

        }


        // Allowed statuses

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


        // Update request

        const updatedRequest = await Request.findByIdAndUpdate(

            id,

            { status: status },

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

    }

    catch (error) {

        console.error("Update Status Error:", error);

        return res.status(500).json({

            success: false,

            message: "Failed to update request status."

        });

    }

};


// =============================================
// 5. DELETE SERVICE REQUEST
// =============================================

const deleteRequest = async (req, res) => {

    try {

        const { id } = req.params;


        // Validate MongoDB ID

        if (!mongoose.isValidObjectId(id)) {

            return res.status(400).json({

                success: false,

                message: "Invalid request ID."

            });

        }


        // Delete request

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

    }

    catch (error) {

        console.error("Delete Request Error:", error);

        return res.status(500).json({

            success: false,

            message: "Failed to delete service request."

        });

    }

};


// =============================================
// EXPORT ALL CONTROLLER FUNCTIONS
// =============================================

module.exports = {

    createRequest,

    getAllRequests,

    getRequestById,

    updateRequestStatus,

    deleteRequest

};