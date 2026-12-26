const API_BASE_URL = window.location.hostname === "localhost"
    ? "http://localhost:5000/api"
    : "http://127.0.0.1:5000/api";

const editProfileButton = document.getElementById("editProfileButton");
const editAccountButton = document.getElementById("editAccountButton");
const settingsButton = document.getElementById("settingsButton");
const helpButton = document.getElementById("helpButton");
const logoutButton = document.getElementById("logoutButton");

const profileAvatar = document.querySelector(".profile-avatar");
const profileName = document.querySelector(".profile-user-info h2");
const profileBusiness = document.querySelector(".profile-user-info p");
const profileMeta = document.querySelector(".profile-user-info span");

let currentSeller = null;

function renderSeller(seller) {
    currentSeller = seller;

    const displayName = seller.name || "EchoMart Seller";
    const displayBusiness = seller.businessName || "EchoMart Seller";

    if (profileAvatar) {
        profileAvatar.textContent = displayName.charAt(0).toUpperCase();
    }

    if (profileName) {
        profileName.textContent = displayName;
    }

    if (profileBusiness) {
        profileBusiness.textContent = displayBusiness;
    }

    if (profileMeta) {
        profileMeta.textContent = seller.whatsapp
            ? `${seller.email} · WhatsApp: ${seller.whatsapp}`
            : seller.email;
    }
}

async function loadCurrentSeller() {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
            method: "GET",
            credentials: "include"
        });

        if (response.status === 401) {
            window.location.replace("login.html?next=profile.html");
            return;
        }

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.seller) {
            console.error("Failed to load seller profile:", data.message);
            return;
        }

        renderSeller(data.seller);
    } catch (error) {
        console.error("Unable to verify session:", error);
    }
}

loadCurrentSeller();

if (editProfileButton) {
    editProfileButton.addEventListener("click", function () {
        alert("Profile editing UI will be connected in Stage 4 (backend PUT /api/auth/profile is ready).");
    });
}

if (editAccountButton) {
    editAccountButton.addEventListener("click", function () {
        alert("Profile editing UI will be connected in Stage 4 (backend PUT /api/auth/profile is ready).");
    });
}

if (settingsButton) {
    settingsButton.addEventListener("click", function () {
        alert("Account Settings will be connected in a later stage.");
    });
}

if (helpButton) {
    helpButton.addEventListener("click", function () {
        alert("Help & Support will be connected in a later stage.");
    });
}

if (logoutButton) {
    logoutButton.addEventListener("click", async function () {
        logoutButton.disabled = true;

        try {
            await fetch(`${API_BASE_URL}/auth/logout`, {
                method: "POST",
                credentials: "include"
            });

            window.location.replace("login.html");
        } catch (error) {
            console.error("Logout failed:", error);
            alert("Unable to log out right now. Please make sure the EchoMart server is running.");
            logoutButton.disabled = false;
        }
    });
}
