// ========================================
// ECHOMART SHARED API CONFIG
// ========================================

// Match backend hostname to the page hostname so localhost and 127.0.0.1
// are always same-site (required for CORS and SameSite=Lax auth cookies).
const API_BASE_URL = window.location.hostname === "localhost"
    ? "http://localhost:5000/api"
    : "http://127.0.0.1:5000/api";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


// ========================================
// ECHOMART HOME PAGE
// ========================================

// SEARCH
const searchBox = document.getElementById("searchBox");

if (searchBox) {
    searchBox.addEventListener("input", function () {
        console.log("Searching for:", this.value);
    });
}

// CATEGORY BUTTONS
const categories = document.querySelectorAll(".category");

categories.forEach(function (category) {
    category.addEventListener("click", function () {
        categories.forEach(function (item) {
            item.classList.remove("active");
        });

        this.classList.add("active");
        console.log("Selected category:", this.textContent.trim());
    });
});

// CONTACT SELLER
const contactButtons = document.querySelectorAll(".contact-button");

contactButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        alert("Product contact will be connected to WhatsApp later.");
    });
});


// ========================================
// AUTH HELPERS (SIGNUP & LOGIN PAGES)
// ========================================

const authStatus = document.getElementById("authStatus");

function showAuthMessage(type, message) {
    if (!authStatus) {
        alert(message);
        return;
    }

    authStatus.textContent = message;
    authStatus.className = `auth-message ${type}`;
    authStatus.hidden = false;
}

function clearAuthMessage() {
    if (!authStatus) return;
    authStatus.hidden = true;
    authStatus.textContent = "";
    authStatus.className = "auth-message";
}

function setButtonLoading(button, isLoading, loadingText, defaultText) {
    if (!button) return;
    button.disabled = isLoading;
    button.textContent = isLoading ? loadingText : defaultText;
}

// Show / hide password toggles
document.querySelectorAll(".toggle-password").forEach(function (toggle) {
    toggle.addEventListener("click", function () {
        const input = document.getElementById(this.dataset.target);
        if (!input) return;

        const showing = input.type === "text";
        input.type = showing ? "password" : "text";
        this.textContent = showing ? "Show" : "Hide";
        this.setAttribute("aria-pressed", String(!showing));
        this.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    });
});

// Allowlist of safe internal redirect targets after login/signup (prevents open redirects)
const ALLOWED_NEXT_PAGES = ["sell.html", "profile.html", "mart.html", "browse.html"];

function getNextPage(defaultPage) {
    const params = new URLSearchParams(window.location.search);
    const next = (params.get("next") || "").trim().toLowerCase();
    return ALLOWED_NEXT_PAGES.includes(next) ? next : defaultPage;
}

// Keep the ?next= target when switching between signup.html and login.html
function preserveNextParamOnAuthLinks() {
    const params = new URLSearchParams(window.location.search);
    const next = (params.get("next") || "").trim().toLowerCase();
    if (!ALLOWED_NEXT_PAGES.includes(next)) return;

    document.querySelectorAll('a[href="login.html"], a[href="signup.html"]').forEach(function (link) {
        const baseHref = link.getAttribute("href");
        link.setAttribute("href", `${baseHref}?next=${encodeURIComponent(next)}`);
    });
}

// If seller is already signed in on login/signup page, send them straight to their destination
async function redirectIfAuthenticated() {
    if (window.location.protocol === "file:") return;

    try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
            method: "GET",
            credentials: "include"
        });

        if (response.ok) {
            window.location.replace(getNextPage("sell.html"));
        }
    } catch {
        // Server offline — stay on the form page silently
    }
}

preserveNextParamOnAuthLinks();


// ========================================
// ECHOMART SIGNUP
// ========================================

const signupForm = document.getElementById("signupForm");
const signupBtn = document.getElementById("signupBtn");

if (signupForm) {
    redirectIfAuthenticated();

    signupForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        clearAuthMessage();

        const name = document.getElementById("name").value.trim();
        const businessName = document.getElementById("businessName").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const whatsappInput = document.getElementById("whatsapp");
        const whatsapp = whatsappInput ? whatsappInput.value.trim() : "";
        const password = document.getElementById("password").value;

        if (!name || !businessName || !email || !password) {
            showAuthMessage("error", "Please fill in all required fields.");
            return;
        }

        if (!EMAIL_PATTERN.test(email)) {
            showAuthMessage("error", "Please enter a valid email address (e.g. chuka@gmail.com).");
            document.getElementById("email").focus();
            return;
        }

        if (whatsapp && !/^[+\d\s()-]{7,20}$/.test(whatsapp)) {
            showAuthMessage("error", "Please enter a valid WhatsApp phone number.");
            whatsappInput.focus();
            return;
        }

        if (password.length < 6) {
            showAuthMessage("error", "Password must be at least 6 characters long.");
            document.getElementById("password").focus();
            return;
        }

        if (window.location.protocol === "file:") {
            showAuthMessage("error", "Please open this page using Live Server (http://localhost:5500 or http://127.0.0.1:5500), not directly as a file.");
            return;
        }

        setButtonLoading(signupBtn, true, "Creating account...", "Sign Up");

        try {
            const response = await fetch(`${API_BASE_URL}/auth/signup`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    businessName,
                    email,
                    whatsapp,
                    password
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                showAuthMessage("error", data.message || "Signup failed. Please try again.");
                return;
            }

            if (data.authenticated) {
                const targetPage = getNextPage("sell.html");
                showAuthMessage("success", data.message || "Account created! Redirecting...");
                setTimeout(() => {
                    window.location.href = targetPage;
                }, 700);
            } else {
                // Email confirmation is enabled in Supabase
                signupForm.reset();
                showAuthMessage(
                    "success",
                    data.message || "Account created. Please check your email to confirm your account before logging in."
                );
            }
        } catch (error) {
            console.error("Signup request failed:", error);
            showAuthMessage("error", "Unable to connect to the EchoMart server. Please make sure the backend is running.");
        } finally {
            setButtonLoading(signupBtn, false, "Creating account...", "Sign Up");
        }
    });
}


// ========================================
// ECHOMART LOGIN
// ========================================

const loginForm = document.getElementById("loginForm");
const loginBtn = document.getElementById("loginBtn");

if (loginForm) {
    redirectIfAuthenticated();

    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        clearAuthMessage();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        if (!email || !password) {
            showAuthMessage("error", "Please enter your email and password.");
            return;
        }

        if (!EMAIL_PATTERN.test(email)) {
            showAuthMessage("error", "Please enter a valid email address.");
            document.getElementById("loginEmail").focus();
            return;
        }

        if (window.location.protocol === "file:") {
            showAuthMessage("error", "Please open this page using Live Server (http://localhost:5500 or http://127.0.0.1:5500), not directly as a file.");
            return;
        }

        setButtonLoading(loginBtn, true, "Logging in...", "Login");

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                showAuthMessage("error", data.message || "Invalid email or password.");
                return;
            }

            const targetPage = getNextPage("sell.html");
            const destinationLabel = targetPage === "sell.html" ? "Sell on EchoMart" : "your account";
            showAuthMessage("success", `Login successful! Redirecting to ${destinationLabel}...`);
            setTimeout(() => {
                window.location.href = targetPage;
            }, 500);
        } catch (error) {
            console.error("Login request failed:", error);
            showAuthMessage("error", "Unable to connect to the EchoMart server. Please make sure the backend is running.");
        } finally {
            setButtonLoading(loginBtn, false, "Logging in...", "Login");
        }
    });
}
