const productImage = document.getElementById("productImage");
const imagePreview = document.getElementById("imagePreview");
const sellForm = document.getElementById("sellForm");
const sellAuthNotice = document.getElementById("sellAuthNotice");

const SELL_API_BASE_URL = window.ECHOMART_API_URL || (
    window.location.hostname === "localhost"
        ? "http://localhost:5000/api"
        : "http://127.0.0.1:5000/api"
);

function showSellNotice(message, showAuthLinks) {
    if (!sellAuthNotice) return;

    sellAuthNotice.innerHTML = "";

    const text = document.createElement("p");
    text.textContent = message;
    sellAuthNotice.appendChild(text);

    if (showAuthLinks) {
        const actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.gap = "12px";
        actions.style.justifyContent = "center";
        actions.style.marginTop = "14px";
        actions.style.flexWrap = "wrap";

        const signupLink = document.createElement("a");
        signupLink.href = "signup.html?next=sell.html";
        signupLink.textContent = "Sign Up";
        signupLink.className = "start-selling-button";

        const loginLink = document.createElement("a");
        loginLink.href = "login.html?next=sell.html";
        loginLink.textContent = "Login";
        loginLink.className = "edit-profile-button";
        loginLink.style.padding = "11px 17px";

        const homeLink = document.createElement("a");
        homeLink.href = "mart.html";
        homeLink.textContent = "Back Home";
        homeLink.style.alignSelf = "center";
        homeLink.style.fontWeight = "700";

        actions.append(signupLink, loginLink, homeLink);
        sellAuthNotice.appendChild(actions);
    }

    sellAuthNotice.hidden = false;
}

async function verifySellerAccess() {
    if (sellForm) {
        sellForm.hidden = true;
    }

    showSellNotice("Checking your seller session...", false);

    const session = typeof window.checkEchoMartSession === "function"
        ? await window.checkEchoMartSession()
        : await (async () => {
            if (window.location.protocol === "file:") {
                return { authenticated: false, offline: true, reason: "file" };
            }
            try {
                const res = await fetch(`${SELL_API_BASE_URL}/auth/me`, {
                    method: "GET",
                    credentials: "include"
                });
                if (res.status === 401) return { authenticated: false, offline: false };
                if (!res.ok) return { authenticated: false, offline: true };
                const data = await res.json().catch(() => ({}));
                return { authenticated: Boolean(data.authenticated && data.seller), offline: false, seller: data.seller || null };
            } catch {
                return { authenticated: false, offline: true };
            }
        })();

    if (session.authenticated) {
        if (sellAuthNotice) sellAuthNotice.hidden = true;
        if (sellForm) sellForm.hidden = false;
        return;
    }

    if (session.offline) {
        const msg = session.reason === "file"
            ? "Please open EchoMart using Live Server (http://localhost:5500 or http://127.0.0.1:5500) so seller authentication works."
            : "Unable to verify your seller session right now. Please make sure the EchoMart server is running and refresh this page.";
        showSellNotice(msg, true);
        return;
    }

    // Not authenticated -> redirect immediately to seller signup
    window.location.replace("signup.html?next=sell.html");
}

verifySellerAccess();


/* =========================
   IMAGE PREVIEW
   ========================= */

if (productImage) {
    productImage.addEventListener("change", function () {
        const file = this.files[0];

        if (!file) {
            imagePreview.style.display = "none";
            imagePreview.innerHTML = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            const img = document.createElement("img");
            img.src = event.target.result;
            img.alt = "Product Preview";

            imagePreview.innerHTML = "";
            imagePreview.appendChild(img);
            imagePreview.style.display = "block";
        };

        reader.readAsDataURL(file);
    });
}


/* =========================
   DEMO PRODUCT SUBMISSION
   ========================= */

if (sellForm) {
    sellForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        // Re-verify session before submission so expired sessions cannot proceed
        if (typeof window.checkEchoMartSession === "function") {
            const session = await window.checkEchoMartSession();
            if (!session.authenticated && !session.offline) {
                window.location.replace("signup.html?next=sell.html");
                return;
            }
            if (session.offline) {
                alert("Unable to verify your login session. Please make sure the EchoMart server is running.");
                return;
            }
        }

        alert(
            "Your product listing form is working and your seller session is verified. " +
            "Supabase product saving will be connected in Stage 3."
        );

        console.log("Product submission clicked.");
    });
}
