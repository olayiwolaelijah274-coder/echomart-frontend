// ========================================
// ECHOMART SHARED AUTH GUARD & SELL LINKS
// ========================================

(function () {
    // Match backend hostname to the page hostname so localhost and 127.0.0.1
    // stay same-site for CORS and SameSite=Lax auth cookies.
    const API_BASE_URL = window.location.hostname === "localhost"
        ? "http://localhost:5000/api"
        : "http://127.0.0.1:5000/api";

    window.ECHOMART_API_URL = API_BASE_URL;

    // Ask the backend if the current browser holds a valid Supabase seller session
    window.checkEchoMartSession = async function () {
        if (window.location.protocol === "file:") {
            return { authenticated: false, offline: true, reason: "file" };
        }

        try {
            const response = await fetch(`${API_BASE_URL}/auth/me`, {
                method: "GET",
                credentials: "include"
            });

            if (response.status === 401) {
                return { authenticated: false, offline: false, seller: null };
            }

            if (!response.ok) {
                return { authenticated: false, offline: true, seller: null };
            }

            const data = await response.json().catch(() => ({}));
            return {
                authenticated: Boolean(data.authenticated && data.seller),
                offline: false,
                seller: data.seller || null
            };
        } catch (error) {
            console.error("Session check failed:", error);
            return { authenticated: false, offline: true, seller: null };
        }
    };

    // Intercept clicks on any Sell link (sell.html) across EchoMart pages
    const currentPage = window.location.pathname.split("/").pop().toLowerCase();

    document.addEventListener("click", async function (event) {
        const link = event.target.closest('a[href]');
        if (!link) return;

        const href = link.getAttribute("href").trim();
        const targetPath = href.split("?")[0].split("#")[0].toLowerCase();

        if (targetPath !== "sell.html") return;
        // Already on sell.html (e.g. active bottom-nav Sell tab)
        if (currentPage === "sell.html") return;
        // Let modified clicks (Ctrl/Cmd/middle click) behave normally; sell.html is also protected
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;

        event.preventDefault();

        const session = await window.checkEchoMartSession();

        if (session.authenticated) {
            window.location.href = "sell.html";
            return;
        }

        if (session.offline) {
            if (session.reason === "file") {
                alert("Please open EchoMart using Live Server (http://localhost:5500 or http://127.0.0.1:5500) so login sessions work.");
            } else {
                alert("Unable to verify your login session. Please make sure the EchoMart backend server is running.");
            }
            return;
        }

        // Not logged in -> send visitors to seller signup by default (with login link preserved)
        window.location.href = "signup.html?next=sell.html";
    });
})();
