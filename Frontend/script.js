// =============================================
// SERVICEHUB - FRONTEND JAVASCRIPT
// =============================================

// Backend API URLs
const API_URL = "http://localhost:5000/api/requests";
const AUTH_URL = "http://localhost:5000/api/auth";


// =============================================
// 1. SELECT HTML ELEMENTS
// =============================================

// Booking elements
const bookingForm = document.getElementById("bookingForm");
const customerName = document.getElementById("customerName");
const customerEmail = document.getElementById("customerEmail");
const serviceType = document.getElementById("serviceType");
const description = document.getElementById("description");

// Tracking elements
const trackButton = document.getElementById("trackButton");
const requestIdInput = document.getElementById("requestId");
const trackingResult = document.getElementById("trackingResult");

// Admin login elements
const adminLoginForm = document.getElementById("adminLoginForm");
const adminUsername = document.getElementById("adminUsername");
const adminPassword = document.getElementById("adminPassword");
const loginMessage = document.getElementById("loginMessage");
const adminLoginSection = document.getElementById("adminLoginSection");

// Admin dashboard elements
const adminDashboard = document.getElementById("adminDashboard");
const adminLogout = document.getElementById("adminLogout");

const requestsTable = document.getElementById("requestsTable");

const totalRequests = document.getElementById("totalRequests");
const pendingRequests = document.getElementById("pendingRequests");
const completedRequests = document.getElementById("completedRequests");


// =============================================
// 2. AUTHENTICATION
// =============================================

// Store the token for the current browser tab
let authToken = sessionStorage.getItem("adminToken");


// Show admin login
function showLogin() {

    adminLoginSection.hidden = false;
    adminDashboard.hidden = true;

}


// Show admin dashboard
function showDashboard() {

    adminLoginSection.hidden = true;
    adminDashboard.hidden = false;

}


// Logout admin
function logoutAdmin() {

    authToken = null;

    sessionStorage.removeItem("adminToken");

    requestsTable.innerHTML = "";

    totalRequests.textContent = "0";
    pendingRequests.textContent = "0";
    completedRequests.textContent = "0";

    adminLoginForm.reset();

    loginMessage.textContent = "";

    showLogin();

}


// =============================================
// 3. ADMIN LOGIN
// =============================================

adminLoginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const username = adminUsername.value.trim();
    const password = adminPassword.value;

    loginMessage.textContent = "Logging in...";

    try {

        const response = await fetch(`${AUTH_URL}/login`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username,
                password
            })

        });

        const result = await response.json();

        if (!response.ok) {

            throw new Error(
                result.message || "Login failed."
            );

        }

        if (!result.token) {

            throw new Error("Authentication token was not received.");

        }

        // Save JWT token
        authToken = result.token;

        sessionStorage.setItem("adminToken", authToken);

        loginMessage.textContent = "";

        adminLoginForm.reset();

        // Show dashboard
        showDashboard();

        // Load customer requests
        await displayRequests();

    }

    catch (error) {

        console.error("Login Error:", error);

        loginMessage.textContent =
            error.message || "Unable to login.";

        logoutAdmin();

        loginMessage.textContent =
            error.message || "Unable to login.";

    }

});


// =============================================
// 4. ADMIN LOGOUT
// =============================================

adminLogout.addEventListener("click", function () {

    logoutAdmin();

    alert("You have been logged out successfully.");

});


// =============================================
// 5. EMAIL VALIDATION
// =============================================

function validateEmail(email) {

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailPattern.test(email);

}


// =============================================
// 6. CUSTOMER BOOKING FORM
// =============================================

bookingForm.addEventListener("submit", async function (event) {

    event.preventDefault();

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

    const requestData = {

        customerName: name,
        email: email,
        service: service,
        description: message

    };

    try {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify(requestData)

        });

        const result = await response.json();

        if (!response.ok) {

            throw new Error(
                result.message || "Unable to submit booking."
            );

        }

        if (!result._id) {

            throw new Error("Request ID was not returned by the server.");

        }

        alert(
            "Your service request has been submitted successfully!\n\n" +
            "Request ID: " + result._id +
            "\nStatus: " + result.status
        );

        bookingForm.reset();

        // Refresh dashboard only if admin is logged in
        if (authToken && !adminDashboard.hidden) {

            await displayRequests();

        }

    }

    catch (error) {

        console.error("Booking Error:", error);

        alert(error.message || "Something went wrong.");

    }

});


// =============================================
// 7. CUSTOMER REQUEST TRACKING
// =============================================

trackButton.addEventListener("click", async function () {

    const enteredId = requestIdInput.value.trim();

    if (!enteredId) {

        trackingResult.textContent =
            "Please enter your Request ID.";

        return;

    }

    trackingResult.textContent = "Checking your request...";

    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(enteredId)}`
        );

        const request = await response.json();

        if (!response.ok) {

            throw new Error(
                request.message || "Request not found."
            );

        }

        trackingResult.textContent =
            `Request ID: ${request._id} | ` +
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
// 8. GET ALL REQUESTS FROM MONGODB
// =============================================

async function getRequests() {

    try {

        const response = await fetch(API_URL, {

            method: "GET",

            headers: {

                "Authorization": `Bearer ${authToken}`

            }

        });

        const requests = await response.json();

        if (response.status === 401 || response.status === 403) {

            logoutAdmin();

            throw new Error(
                "Your session has expired. Please log in again."
            );

        }

        if (!response.ok) {

            throw new Error(
                requests.message || "Unable to fetch requests."
            );

        }

        return requests;

    }

    catch (error) {

        console.error("Fetch Error:", error);

        return null;

    }

}


// =============================================
// 9. UPDATE DASHBOARD STATISTICS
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
// 10. DISPLAY REQUESTS IN ADMIN DASHBOARD
// =============================================

async function displayRequests() {

    if (!authToken) {

        showLogin();

        return;

    }

    requestsTable.innerHTML = `
        <tr>
            <td colspan="6">Loading requests...</td>
        </tr>
    `;

    const requests = await getRequests();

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

    requestsTable.innerHTML = "";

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

        requestsTable.appendChild(row);

    });

    updateStatistics(requests);

}


// =============================================
// 11. UPDATE REQUEST STATUS
// =============================================

requestsTable.addEventListener("change", async function (event) {

    if (!event.target.classList.contains("status-select")) {

        return;

    }

    if (!authToken) {

        logoutAdmin();

        return;

    }

    const statusSelect = event.target;

    const requestId = statusSelect.dataset.id;

    const newStatus = statusSelect.value;

    statusSelect.disabled = true;

    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(requestId)}/status`,
            {

                method: "PUT",

                headers: {

                    "Content-Type": "application/json",

                    "Authorization": `Bearer ${authToken}`

                },

                body: JSON.stringify({

                    status: newStatus

                })

            }
        );

        const result = await response.json();

        if (response.status === 401 || response.status === 403) {

            logoutAdmin();

            throw new Error(
                "Session expired. Please log in again."
            );

        }

        if (!response.ok) {

            throw new Error(
                result.message || "Unable to update request status."
            );

        }

        alert("Request status updated successfully!");

        await displayRequests();

    }

    catch (error) {

        console.error("Status Update Error:", error);

        alert(error.message || "Unable to update request status.");

        await displayRequests();

    }

    finally {

        statusSelect.disabled = false;

    }

});


// =============================================
// 12. DELETE REQUEST
// =============================================

requestsTable.addEventListener("click", async function (event) {

    if (!event.target.classList.contains("delete-btn")) {

        return;

    }

    if (!authToken) {

        logoutAdmin();

        return;

    }

    const requestId = event.target.dataset.id;

    const confirmation = confirm(
        "Are you sure you want to delete this request?"
    );

    if (!confirmation) {

        return;

    }

    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(requestId)}`,
            {

                method: "DELETE",

                headers: {

                    "Authorization": `Bearer ${authToken}`

                }

            }
        );

        const result = await response.json();

        if (response.status === 401 || response.status === 403) {

            logoutAdmin();

            throw new Error(
                "Session expired. Please log in again."
            );

        }

        if (!response.ok) {

            throw new Error(
                result.message || "Unable to delete request."
            );

        }

        alert("Request deleted successfully!");

        await displayRequests();

    }

    catch (error) {

        console.error("Delete Error:", error);

        alert(error.message || "Unable to delete request.");

    }

});


// =============================================
// 13. INITIALIZE APPLICATION
// =============================================

// Do not automatically load the protected dashboard.
// Validate an existing session by requesting protected data.

if (authToken) {

    showDashboard();

    displayRequests();

} else {

    showLogin();

}