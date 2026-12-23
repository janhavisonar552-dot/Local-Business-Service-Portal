// =============================================
// SERVICEHUB - FRONTEND JAVASCRIPT
// =============================================

const API_URL = "http://localhost:5000/api/requests";


// =============================================
// 1. SELECT HTML ELEMENTS
// =============================================

const bookingForm = document.getElementById("bookingForm");

const customerName = document.getElementById("customerName");
const customerEmail = document.getElementById("customerEmail");
const serviceType = document.getElementById("serviceType");
const description = document.getElementById("description");

const trackButton = document.getElementById("trackButton");
const requestIdInput = document.getElementById("requestId");
const trackingResult = document.getElementById("trackingResult");

const requestsTable = document.getElementById("requestsTable");

const totalRequests = document.getElementById("totalRequests");
const pendingRequests = document.getElementById("pendingRequests");
const completedRequests = document.getElementById("completedRequests");


// =============================================
// 2. EMAIL VALIDATION
// =============================================

function validateEmail(email) {

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailPattern.test(email);

}


// =============================================
// 3. CUSTOMER BOOKING FORM
// =============================================

bookingForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Get form values

    const name = customerName.value.trim();
    const email = customerEmail.value.trim();
    const service = serviceType.value;
    const message = description.value.trim();


    // Validate customer name

    if (name.length < 2) {

        alert("Please enter a valid name.");
        customerName.focus();
        return;

    }


    // Validate email

    if (!validateEmail(email)) {

        alert("Please enter a valid email address.");
        customerEmail.focus();
        return;

    }


    // Validate service

    if (!service) {

        alert("Please select a service.");
        serviceType.focus();
        return;

    }


    // Validate description

    if (message.length < 10) {

        alert("Description must contain at least 10 characters.");
        description.focus();
        return;

    }


    // Prepare booking data

    const requestData = {

        customerName: name,
        email: email,
        service: service,
        description: message

    };


    try {

        // Send booking data to backend

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify(requestData)

        });


        // Convert response into JSON

        const result = await response.json();


        // Check backend response

        if (!response.ok) {

            throw new Error(
                result.message || "Unable to submit booking."
            );

        }


        // Check MongoDB-generated ID

        if (!result._id) {

            throw new Error("Request ID was not returned by the server.");

        }


        // Display success message

        alert(
            "Your service request has been submitted successfully!\n\n" +
            "Request ID: " + result._id +
            "\nStatus: " + result.status
        );


        // Reset booking form

        bookingForm.reset();


        // Refresh admin dashboard

        displayRequests();

    }


    catch (error) {

        console.error("Booking Error:", error);

        alert(error.message || "Something went wrong. Please try again.");

    }

});


// =============================================
// 4. CUSTOMER REQUEST TRACKING
// =============================================

trackButton.addEventListener("click", async function () {

    const enteredId = requestIdInput.value.trim();


    // Check empty input

    if (!enteredId) {

        trackingResult.textContent = "Please enter your Request ID.";
        return;

    }


    try {

        // Fetch request from MongoDB

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(enteredId)}`
        );


        const request = await response.json();


        if (!response.ok) {

            throw new Error(
                request.message || "Request not found."
            );

        }


        // Display request details

        trackingResult.textContent =
            `Request ID: ${request._id} | ` +
            `Customer: ${request.customerName} | ` +
            `Service: ${request.service} | ` +
            `Status: ${request.status}`;

    }


    catch (error) {

        console.error("Tracking Error:", error);

        trackingResult.textContent =
            "No request found. Please check your Request ID.";

    }

});


// =============================================
// 5. GET ALL REQUESTS FROM MONGODB
// =============================================

async function getRequests() {

    try {

        const response = await fetch(API_URL);

        const requests = await response.json();


        if (!response.ok) {

            throw new Error("Unable to fetch requests.");

        }


        return requests;

    }


    catch (error) {

        console.error("Fetch Error:", error);

        return null;

    }

}


// =============================================
// 6. UPDATE DASHBOARD STATISTICS
// =============================================

function updateStatistics(requests) {

    totalRequests.textContent = requests.length;


    const pending = requests.filter(function (request) {

        return request.status === "Pending";

    });


    pendingRequests.textContent = pending.length;


    const completed = requests.filter(function (request) {

        return request.status === "Completed";

    });


    completedRequests.textContent = completed.length;

}


// =============================================
// 7. DISPLAY REQUESTS IN ADMIN DASHBOARD
// =============================================

async function displayRequests() {

    const requests = await getRequests();


    // Check API error

    if (requests === null) {

        requestsTable.innerHTML = `
            <tr>
                <td colspan="6">
                    Unable to load customer requests.
                </td>
            </tr>
        `;

        return;

    }


    // Clear existing table

    requestsTable.innerHTML = "";


    // Check empty requests

    if (requests.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 6;

        cell.textContent = "No customer requests available.";

        row.appendChild(cell);

        requestsTable.appendChild(row);

        updateStatistics(requests);

        return;

    }


    // Display each request

    requests.forEach(function (request) {

        const row = document.createElement("tr");


        // Customer details

        const values = [

            request._id,
            request.customerName,
            request.email,
            request.service

        ];


        values.forEach(function (value) {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });


        // Status dropdown

        const statusCell = document.createElement("td");

        const statusSelect = document.createElement("select");

        statusSelect.className = "status-select";

        statusSelect.dataset.id = request._id;


        const statuses = [

            "Pending",
            "In Progress",
            "Completed"

        ];


        statuses.forEach(function (status) {

            const option = document.createElement("option");

            option.value = status;

            option.textContent = status;

            statusSelect.appendChild(option);

        });


        statusSelect.value = request.status;

        statusCell.appendChild(statusSelect);

        row.appendChild(statusCell);


        // Delete button

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-btn";

        deleteButton.dataset.id = request._id;

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);


        // Add row to table

        requestsTable.appendChild(row);

    });


    // Update statistics

    updateStatistics(requests);

}


// =============================================
// 8. UPDATE REQUEST STATUS
// =============================================

requestsTable.addEventListener("change", async function (event) {

    if (!event.target.classList.contains("status-select")) {

        return;

    }


    const requestId = event.target.dataset.id;

    const newStatus = event.target.value;


    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(requestId)}/status`,
            {

                method: "PUT",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    status: newStatus

                })

            }
        );


        const result = await response.json();


        if (!response.ok) {

            throw new Error(
                result.message || "Unable to update request status."
            );

        }


        alert("Request status updated successfully!");


        // Refresh dashboard

        displayRequests();

    }


    catch (error) {

        console.error("Status Update Error:", error);

        alert(error.message || "Unable to update request status.");

        displayRequests();

    }

});


// =============================================
// 9. DELETE REQUEST
// =============================================

requestsTable.addEventListener("click", async function (event) {

    if (!event.target.classList.contains("delete-btn")) {

        return;

    }


    const requestId = event.target.dataset.id;


    const confirmation = confirm(
        "Are you sure you want to delete this request?"
    );


    if (!confirmation) {

        return;

    }


    alert(
        "Delete functionality requires a DELETE API route. " +
        "We will connect it after implementing the backend endpoint."
    );

});


// =============================================
// 10. LOAD ADMIN DASHBOARD
// =============================================

displayRequests();