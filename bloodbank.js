const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const MAX_CAPACITY_PER_GROUP = 25;

let currentUser = JSON.parse(localStorage.getItem("lifedrop_user")) || null;

let bloodInventory = JSON.parse(localStorage.getItem("lifedrop_inventory")) || {
    "A+": 12,
    "A-": 4,
    "B+": 15,
    "B-": 3,
    "O+": 18,
    "O-": 2,
    "AB+": 7,
    "AB-": 2
};

let donors = JSON.parse(localStorage.getItem("lifedrop_donors")) || [
    { name: "Aarav Sharma", age: 24, phone: "9827100001", group: "O+", city: "Raipur" },
    { name: "Priya Verma", age: 28, phone: "9827100002", group: "A+", city: "Bhilai" },
    { name: "Rohan Das", age: 31, phone: "9827100003", group: "B+", city: "Raipur" },
    { name: "Sneha Gupta", age: 22, phone: "9827100004", group: "O-", city: "Durg" },
    { name: "Vikram Joshi", age: 35, phone: "9827100005", group: "AB+", city: "Bilaspur" }
];

let requests = JSON.parse(localStorage.getItem("lifedrop_requests")) || [
    {
        id: "REQ-101",
        patient: "Ananya Nair",
        group: "O-",
        units: 2,
        urgency: "Critical",
        hospital: "AIIMS Raipur Trauma Ward",
        status: "Pending",
        createdAt: "Today, 10:15 AM"
    },
    {
        id: "REQ-102",
        patient: "Rajesh Tiwari",
        group: "A+",
        units: 3,
        urgency: "Urgent",
        hospital: "Ramkrishna CARE Hospital",
        status: "Pending",
        createdAt: "Today, 01:40 PM"
    },
    {
        id: "REQ-103",
        patient: "Meera Sahu",
        group: "B+",
        units: 1,
        urgency: "Normal",
        hospital: "DKS Super Specialty",
        status: "Cleared",
        createdAt: "Yesterday"
    }
];

let activeFilter = "ALL";

function saveState() {
    localStorage.setItem("lifedrop_inventory", JSON.stringify(bloodInventory));
    localStorage.setItem("lifedrop_donors", JSON.stringify(donors));
    localStorage.setItem("lifedrop_requests", JSON.stringify(requests));
    if (currentUser) {
        localStorage.setItem("lifedrop_user", JSON.stringify(currentUser));
    } else {
        localStorage.removeItem("lifedrop_user");
    }
}

/* Auth / Portal Functions */
function openLoginModal() {
    document.getElementById("loginModal").classList.remove("hidden");
}

function closeLoginModal() {
    document.getElementById("loginModal").classList.add("hidden");
}

function quickDemoLogin(role) {
    if (role === "admin") {
        currentUser = { name: "Dr. Kavita Rao", email: "admin@lifedrop.org", role: "admin" };
    } else {
        currentUser = { name: "Ward Nurse Rahul", email: "staff@hospital.org", role: "staff" };
    }
    saveState();
    closeLoginModal();
    renderAll();
}

function logoutUser() {
    currentUser = null;
    saveState();
    renderAll();
}

document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const role = document.getElementById("loginRole").value;
    const namePart = email.split("@")[0] || "Portal User";

    currentUser = {
        name: namePart,
        email,
        role
    };
    saveState();
    closeLoginModal();
    this.reset();
    renderAll();
});

function renderAuthBar() {
    const badge = document.getElementById("userBadge");
    const loginBtn = document.getElementById("openLoginBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    badge.className = "role-badge";
    if (!currentUser) {
        badge.textContent = "Guest Mode";
        badge.classList.add("guest");
        loginBtn.classList.remove("hidden");
        logoutBtn.classList.add("hidden");
    } else if (currentUser.role === "admin") {
        badge.textContent = `Admin: ${currentUser.name}`;
        badge.classList.add("admin");
        loginBtn.classList.add("hidden");
        logoutBtn.classList.remove("hidden");
    } else {
        badge.textContent = `Staff: ${currentUser.name}`;
        badge.classList.add("staff");
        loginBtn.classList.add("hidden");
        logoutBtn.classList.remove("hidden");
    }
}

/* Hero Stats */
function renderStats() {
    const totalUnits = Object.values(bloodInventory).reduce((sum, val) => sum + val, 0);
    const pendingCount = requests.filter(r => r.status === "Pending").length;

    document.getElementById("totalUnitsCount").textContent = totalUnits;
    document.getElementById("pendingReqCount").textContent = pendingCount;
    document.getElementById("totalDonorsCount").textContent = donors.length;
}

/* Inventory Dashboard */
function renderInventory() {
    const grid = document.getElementById("inventoryGrid");
    grid.innerHTML = "";

    BLOOD_GROUPS.forEach(group => {
        const units = bloodInventory[group] || 0;
        const pct = Math.min(100, Math.round((units / MAX_CAPACITY_PER_GROUP) * 100));

        let statusClass = "ok";
        let statusLabel = "Available";
        if (units <= 3) {
            statusClass = "critical";
            statusLabel = "Critical Low";
        } else if (units <= 7) {
            statusClass = "low";
            statusLabel = "Low Stock";
        }

        const isAdmin = currentUser && currentUser.role === "admin";
        const restockHtml = isAdmin
            ? `<button type="button" class="restock-btn" onclick="restockUnit('${group}')">+1 Unit</button>`
            : "";

        const card = document.createElement("div");
        card.className = "blood-card";
        card.innerHTML = `
            <div class="blood-group-label">${group}</div>
            <div class="blood-units-num">${units} Units</div>
            <span class="stock-tag ${statusClass}">${statusLabel}</span>
            <div class="progress-track">
                <div class="progress-fill" style="width: ${pct}%"></div>
            </div>
            ${restockHtml}
        `;
        grid.appendChild(card);
    });
}

function restockUnit(group) {
    if (!currentUser || currentUser.role !== "admin") return;
    bloodInventory[group] = (bloodInventory[group] || 0) + 1;
    saveState();
    renderStats();
    renderInventory();
}

/* Donor Registration */
document.getElementById("donorForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const age = Number(document.getElementById("age").value);
    const phone = document.getElementById("phone").value.trim();
    const group = document.getElementById("bloodGroup").value;
    const city = document.getElementById("city").value.trim();
    const message = document.getElementById("message");

    if (age < 18 || age > 65) {
        message.style.color = "#b51224";
        message.textContent = "Eligible donors must be between 18 and 65 years old.";
        return;
    }

    donors.unshift({ name, age, phone, group, city });
    bloodInventory[group] = (bloodInventory[group] || 0) + 1;
    saveState();

    message.style.color = "#2e7d32";
    message.textContent = `${name} (${group}) registered in ${city}. +1 ${group} unit added to stock.`;
    this.reset();
    renderStats();
    renderInventory();
    searchBlood();
});

/* Blood Requests (Pending / Cleared / Rejected) */
document.getElementById("requestForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const patient = document.getElementById("reqPatient").value.trim();
    const group = document.getElementById("reqGroup").value;
    const units = Number(document.getElementById("reqUnits").value);
    const urgency = document.getElementById("reqUrgency").value;
    const hospital = document.getElementById("reqHospital").value.trim();
    const reqMsg = document.getElementById("reqMessage");

    if (units < 1) {
        reqMsg.style.color = "#b51224";
        reqMsg.textContent = "Please request at least 1 blood unit.";
        return;
    }

    const newReq = {
        id: "REQ-" + Math.floor(100 + Math.random() * 900),
        patient,
        group,
        units,
        urgency,
        hospital,
        status: "Pending",
        createdAt: "Just now"
    };

    requests.unshift(newReq);
    saveState();

    reqMsg.style.color = "#2e7d32";
    reqMsg.textContent = `Request ${newReq.id} for ${units} unit(s) of ${group} is now Pending.`;
    this.reset();
    renderStats();
    renderRequests();
});

function setRequestFilter(filter, btnEl) {
    activeFilter = filter;
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    renderRequests();
}

function clearRequest(reqId) {
    const reqMsg = document.getElementById("reqMessage");
    if (!currentUser || currentUser.role !== "admin") {
        reqMsg.style.color = "#b51224";
        reqMsg.textContent = "Only logged-in Blood Bank Admin can clear requests.";
        openLoginModal();
        return;
    }

    const target = requests.find(r => r.id === reqId);
    if (!target || target.status !== "Pending") return;

    const available = bloodInventory[target.group] || 0;
    if (available < target.units) {
        reqMsg.style.color = "#b51224";
        reqMsg.textContent = `Insufficient ${target.group} stock (${available} available, ${target.units} needed). Restock first.`;
        return;
    }

    bloodInventory[target.group] = available - target.units;
    target.status = "Cleared";
    reqMsg.style.color = "#2e7d32";
    reqMsg.textContent = `Request ${target.id} cleared! ${target.units} unit(s) of ${target.group} issued.`;

    saveState();
    renderAll();
}

function rejectRequest(reqId) {
    const reqMsg = document.getElementById("reqMessage");
    if (!currentUser || currentUser.role !== "admin") {
        reqMsg.style.color = "#b51224";
        reqMsg.textContent = "Only logged-in Blood Bank Admin can reject requests.";
        openLoginModal();
        return;
    }

    const target = requests.find(r => r.id === reqId);
    if (!target || target.status !== "Pending") return;

    target.status = "Rejected";
    reqMsg.style.color = "#b51224";
    reqMsg.textContent = `Request ${target.id} marked as Rejected.`;

    saveState();
    renderAll();
}

function renderRequests() {
    const list = document.getElementById("requestsList");
    const filtered = activeFilter === "ALL"
        ? requests
        : requests.filter(r => r.status === activeFilter);

    if (filtered.length === 0) {
        list.innerHTML = `<p style="text-align:center; color:#666;">No ${activeFilter === "ALL" ? "" : activeFilter.toLowerCase()} requests found.</p>`;
        return;
    }

    const isAdmin = currentUser && currentUser.role === "admin";

    list.innerHTML = filtered.map(req => {
        const statusClass = req.status.toLowerCase();
        const actionsHtml = req.status === "Pending" && isAdmin
            ? `
                <div class="request-actions">
                    <button type="button" class="btn-clear" onclick="clearRequest('${req.id}')">Approve &amp; Clear</button>
                    <button type="button" class="btn-reject" onclick="rejectRequest('${req.id}')">Reject</button>
                </div>
            `
            : "";

        return `
            <div class="request-card ${statusClass}">
                <div>
                    <strong>${req.id}</strong> — ${req.patient}
                    <span class="status-pill ${statusClass}">${req.status}</span>
                    <br>
                    <small>Group: <strong>${req.group}</strong> | Units: <strong>${req.units}</strong> | Priority: <strong>${req.urgency}</strong></small>
                    <br>
                    <small>Location: ${req.hospital} • ${req.createdAt}</small>
                </div>
                ${actionsHtml}
            </div>
        `;
    }).join("");
}

/* Donor Search */
function searchBlood() {
    const group = document.getElementById("searchGroup").value;
    const cityInput = document.getElementById("searchCity").value.trim().toLowerCase();
    const result = document.getElementById("searchResult");

    const matches = donors.filter(donor => {
        const groupMatch = !group || donor.group === group;
        const cityMatch = !cityInput || donor.city.toLowerCase().includes(cityInput);
        return groupMatch && cityMatch;
    });

    if (matches.length === 0) {
        result.innerHTML = `<p style="text-align:center;">No matching donors found.</p>`;
        return;
    }

    result.innerHTML = matches.map(donor => `
        <div class="donor-card">
            <strong>${donor.name}</strong> — <span style="color:#b51224; font-weight:bold;">${donor.group}</span><br>
            <small>Age: ${donor.age} | City: ${donor.city} | Contact: ${donor.phone}</small>
        </div>
    `).join("");
}

function resetSearch() {
    document.getElementById("searchGroup").value = "";
    document.getElementById("searchCity").value = "";
    searchBlood();
}

function renderAll() {
    renderAuthBar();
    renderStats();
    renderInventory();
    renderRequests();
    searchBlood();
}

renderAll();