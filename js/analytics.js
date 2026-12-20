
// ==========================================
// GOOGLE ANALYTICS 4 – rihosepp.ee
// ==========================================

(function () {
    "use strict";

    const measurementId = "G-9QL1PT1G09";
    const consentKey = "analyticsConsent";

    // Küpsiste akna CSS

    const cookieCSS = document.createElement("link");
    cookieCSS.rel = "stylesheet";
    cookieCSS.href = "/css/analytics.css";
    document.head.appendChild(cookieCSS);

    // Google Analytics

    window.dataLayer = window.dataLayer || [];

    function gtag() {
        window.dataLayer.push(arguments);
    }

    function startAnalytics() {

        if (window.analyticsStarted) return;

        window.analyticsStarted = true;
        window["ga-disable-" + measurementId] = false;

        const script = document.createElement("script");

        script.async = true;
        script.src =
            "https://www.googletagmanager.com/gtag/js?id=" +
            measurementId;

        document.head.appendChild(script);

        gtag("js", new Date());
        gtag("config", measurementId);
    }

    // Analyticsi peatamine

    function stopAnalytics() {

        window["ga-disable-" + measurementId] = true;

        // Eemalda Analyticsi küpsised

        document.cookie.split(";").forEach(function (cookie) {

            const name = cookie.split("=")[0].trim();

            if (
                name === "_ga" ||
                name.startsWith("_ga_") ||
                name === "_gid" ||
                name.startsWith("_gat")
            ) {

                ["", "; domain=rihosepp.ee",
                    "; domain=.rihosepp.ee"
                ].forEach(function (domain) {

                    document.cookie =
                        name +
                        "=; Max-Age=0; path=/" +
                        domain;

                });
            }
        });
    }

    // Küpsiste nõusolekuaken

    function showCookieBanner() {

        if (document.getElementById("cookie-banner")) return;

        const banner = document.createElement("div");

        banner.id = "cookie-banner";
        banner.setAttribute("role", "region");
        banner.setAttribute("aria-label", "Küpsiste nõusolek");

        banner.innerHTML = `
            <div class="cookie-text">

                <strong>Privaatsus ja küpsised</strong>

                <p>
                    Kasutame Google Analyticsit, et mõista,
                    kuidas külastajad meie veebilehte kasutavad
                    ning milline sisu neile kõige rohkem huvi pakub.
                    Analüütilised küpsised on vabatahtlikud.
                    Oma valikut saad igal ajal muuta.
                </p>

            </div>

            <div class="cookie-buttons">

                <button type="button" id="cookie-accept">
                    Nõustun
                </button>

                <button type="button" id="cookie-decline">
                    Keeldun
                </button>

            </div>
        `;

        document.body.appendChild(banner);

        // Nõustumine

        document.getElementById("cookie-accept")
            .addEventListener("click", function () {

                localStorage.setItem(consentKey, "accepted");

                window["ga-disable-" + measurementId] = false;

                startAnalytics();

                banner.remove();

            });

        // Keeldumine

        document.getElementById("cookie-decline")
            .addEventListener("click", function () {

                localStorage.setItem(consentKey, "declined");

                stopAnalytics();

                banner.remove();

            });
    }

    // Küpsiste seadete nupp lehe jaluses

    function addCookieSettings() {

        const footer = document.querySelector("footer");

        if (document.getElementById("cookie-settings")) return;

        const button = document.createElement("button");

        button.id = "cookie-settings";
        button.type = "button";
        button.textContent = "Küpsiste seaded";

        button.style.cssText = `
            display: block;
            margin: 15px auto;
            padding: 8px 12px;
            background: transparent;
            color: inherit;
            border: 0;
            font-size: 13px;
            text-decoration: underline;
            cursor: pointer;
        `;

        button.addEventListener("click", function () {
            showCookieBanner();
        });

        if (footer) {
            footer.appendChild(button);
        } else {
            document.body.appendChild(button);
        }
    }

    // Käivitamine

    function initAnalytics() {

        const consent = localStorage.getItem(consentKey);

        if (consent === "accepted") {

            startAnalytics();

        } else if (consent === "declined") {

            stopAnalytics();

        } else {

            stopAnalytics();
            showCookieBanner();

        }

        addCookieSettings();
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initAnalytics
        );

    } else {

        initAnalytics();

    }

})();
