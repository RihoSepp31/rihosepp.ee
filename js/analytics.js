// Küpsiste akna kujunduse laadimine
const cookieCSS = document.createElement("link");
cookieCSS.rel = "stylesheet";
cookieCSS.href = "/css/analytics.css";
document.head.appendChild(cookieCSS);

// Google Analytics 4 – rihosepp.ee
window.dataLayer = window.dataLayer || [];

function gtag() {
    window.dataLayer.push(arguments);
}

// Käivita Analytics pärast külastaja nõusolekut
function startAnalytics() {
    if (window.analyticsStarted) return;
    window.analyticsStarted = true;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=G-9QL1PT1G09";
    document.head.appendChild(script);

    gtag("js", new Date());
    gtag("config", "G-9QL1PT1G09");
}