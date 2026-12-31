
const ADMIN_PASSWORD = "admin123";

// Get complaints from Local Storage
function getComplaints() {
    return JSON.parse(localStorage.getItem("complaints")) || [];
}

// Save complaints
function saveComplaints(data) {
    localStorage.setItem("complaints", JSON.stringify(data));
}

// Escape text before displaying user-entered data
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(ch) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[ch];
    });
}

// Navigation
function showSection(section) {
    document.querySelectorAll("main section").forEach(s => {
        s.classList.add("hidden");
    });

    document.getElementById(section).classList.remove("hidden");
}

// Generate Complaint ID
function generateID() {
    return "CMP" + Date.now().toString();
}

// Form Validation
function validateForm() {

    const name = document.getElementById("name").value.trim();
    const roll = document.getElementById("roll").value.trim();
    const email = document.getElementById("email").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const department = document.getElementById("department").value;
    const semester = document.getElementById("semester").value;
    const category = document.getElementById("category").value;
    const subject = document.getElementById("subject").value.trim();
    const description = document.getElementById("description").value.trim();

    if (!name || !roll || !email || !mobile ||
        !department || !semester || !category ||
        !subject || !description) {
        return "Please fill all required fields.";
    }

    if (!/^[A-Za-z][A-Za-z .'-]{1,49}$/.test(name)) {
        return "Enter a valid student name.";
    }

    if (roll.length > 30) {
        return "Roll number is too long.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return "Enter a valid email address.";
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
        return "Enter a valid 10-digit Indian mobile number.";
    }

    if (subject.length < 5 || subject.length > 100) {
        return "Subject must contain 5 to 100 characters.";
    }

    if (description.length < 20 || description.length > 1000) {
        return "Description must contain 20 to 1000 characters.";
    }

    return null;
}

// Submit Complaint
document.getElementById("complaintForm")
.addEventListener("submit", function(e) {

    e.preventDefault();

    const error = validateForm();
    const message = document.getElementById("message");

    if (error) {
        message.className = "error";
        message.textContent = error;
        return;
    }

    const complaint = {

        id: generateID(),

        name: document.getElementById("name").value.trim(),
        roll: document.getElementById("roll").value.trim(),
        email: document.getElementById("email").value.trim(),
        mobile: document.getElementById("mobile").value.trim(),

        department: document.getElementById("department").value,
        semester: document.getElementById("semester").value,
        category: document.getElementById("category").value,

        subject: document.getElementById("subject").value.trim(),
        description: document.getElementById("description").value.trim(),

        date: new Date().toLocaleString(),

        status: "Pending"
    };

    const complaints = getComplaints();

    complaints.push(complaint);

    saveComplaints(complaints);

    message.className = "success";

    message.textContent =
        "Complaint submitted successfully! Your Complaint ID is: "
        + complaint.id;

    this.reset();
});


// Track Complaint
function trackComplaint() {

    const id = document.getElementById("trackId")
                    .value.trim();

    const result = document.getElementById("trackResult");

    if (!id) {
        result.textContent = "Please enter Complaint ID.";
        return;
    }

    const complaints = getComplaints();

    const complaint = complaints.find(c => c.id === id);

    if (!complaint) {
        result.textContent = "Complaint not found.";
        return;
    }

    result.innerHTML = `
        <h3>Complaint Details</h3>
        <p><b>Complaint ID:</b> ${escapeHTML(complaint.id)}</p>
        <p><b>Student:</b> ${escapeHTML(complaint.name)}</p>
        <p><b>Category:</b> ${escapeHTML(complaint.category)}</p>
        <p><b>Subject:</b> ${escapeHTML(complaint.subject)}</p>
        <p><b>Date:</b> ${escapeHTML(complaint.date)}</p>
        <p><b>Status:</b> ${escapeHTML(complaint.status)}</p>
    `;
}


// Admin Login
function adminLogin() {

    const password =
        document.getElementById("adminPassword").value;

    if (password === ADMIN_PASSWORD) {

        document.getElementById("adminLogin")
            .classList.add("hidden");

        document.getElementById("adminPanel")
            .classList.remove("hidden");

        displayComplaints();

    } else {

        document.getElementById("loginMessage")
            .textContent = "Invalid Admin Password!";
    }
}


// Display Complaints in Admin Dashboard
function displayComplaints() {

    const complaints = getComplaints();

    const search = document.getElementById("search")
                        .value.toLowerCase();

    const filtered = complaints.filter(c =>
        c.id.toLowerCase().includes(search) ||
        c.name.toLowerCase().includes(search)
    );

    const table = document.getElementById("complaintTable");

    table.innerHTML = "";

    filtered.forEach(c => {

        const row = document.createElement("tr");

        const values = [
            c.id, c.name, c.department, c.category,
            c.subject, c.date, c.status
        ];

        values.forEach(value => {
            const td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);
        });

        const action = document.createElement("td");

        const select = document.createElement("select");

        ["Pending", "In Progress", "Resolved", "Rejected"]
            .forEach(status => {

                const option = document.createElement("option");
                option.value = status;
                option.textContent = status;

                if (c.status === status) {
                    option.selected = true;
                }

                select.appendChild(option);
            });

        select.addEventListener("change", function() {
            updateStatus(c.id, this.value);
        });

        action.appendChild(select);
        row.appendChild(action);

        table.appendChild(row);
    });

    // Dashboard Statistics
    document.getElementById("total").textContent =
        complaints.length;

    document.getElementById("pending").textContent =
        complaints.filter(c => c.status === "Pending").length;

    document.getElementById("resolved").textContent =
        complaints.filter(c => c.status === "Resolved").length;
}


// Update Complaint Status
function updateStatus(id, newStatus) {

    const complaints = getComplaints();

    const index = complaints.findIndex(c => c.id === id);

    if (index !== -1) {

        complaints[index].status = newStatus;

        saveComplaints(complaints);

        displayComplaints();
    }
}


// Admin Logout
function logout() {

    document.getElementById("adminPanel")
        .classList.add("hidden");

    document.getElementById("adminLogin")
        .classList.remove("hidden");

    document.getElementById("adminPassword").value = "";

    document.getElementById("loginMessage").textContent = "";
}

// Initial page
showSection("complaint");
