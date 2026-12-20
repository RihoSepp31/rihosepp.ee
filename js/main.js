(function () {
    "use strict";

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- Terminal: profile.txt <-> retsept.md ---------- */

    var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
    var panels = Array.prototype.slice.call(document.querySelectorAll(".panel"));
    var timers = [];

    function clearTimers() {
        timers.forEach(clearTimeout);
        timers = [];
    }

    function playPanel(panel) {
        clearTimers();
        var lines = panel.querySelectorAll(".line");
        if (reduceMotion) {
            panel.classList.remove("is-animating");
            return;
        }
        panel.classList.add("is-animating");
        lines.forEach(function (l) { l.classList.remove("shown"); });
        lines.forEach(function (line, i) {
            timers.push(setTimeout(function () {
                line.classList.add("shown");
            }, 90 * i));
        });
    }

    function selectTab(tab, moveFocus) {
        var name = tab.getAttribute("data-tab");
        tabs.forEach(function (t) {
            var on = t === tab;
            t.setAttribute("aria-selected", on ? "true" : "false");
            t.tabIndex = on ? 0 : -1;
        });
        panels.forEach(function (p) {
            var on = p.getAttribute("data-panel") === name;
            p.classList.toggle("is-active", on);
            if (on) { playPanel(p); } else { p.classList.remove("is-animating"); }
        });
        if (moveFocus) { tab.focus(); }
    }

    tabs.forEach(function (tab, i) {
        tab.addEventListener("click", function () { selectTab(tab, false); });
        tab.addEventListener("keydown", function (e) {
            var next = null;
            if (e.key === "ArrowRight") { next = tabs[(i + 1) % tabs.length]; }
            if (e.key === "ArrowLeft") { next = tabs[(i - 1 + tabs.length) % tabs.length]; }
            if (next) { e.preventDefault(); selectTab(next, true); }
        });
    });

    /* ---------- Mobiilimenüü ---------- */

    var toggle = document.querySelector(".nav-toggle");
    var links = document.getElementById("nav-links");

    function setMenu(open) {
        links.setAttribute("data-open", open ? "true" : "false");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Sulge menüü" : "Ava menüü");
    }

    if (toggle && links) {
        toggle.addEventListener("click", function () {
            setMenu(links.getAttribute("data-open") !== "true");
        });
        links.addEventListener("click", function (e) {
            if (e.target.tagName === "A") { setMenu(false); }
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && links.getAttribute("data-open") === "true") {
                setMenu(false);
                toggle.focus();
            }
        });
    }

    /* ---------- Aktiivne menüülink skrollimisel ---------- */

    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
    var sections = navLinks
        .map(function (a) { return document.querySelector(a.getAttribute("href")); })
        .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) { return; }
                navLinks.forEach(function (a) {
                    var on = a.getAttribute("href") === "#" + entry.target.id;
                    a.classList.toggle("active", on);
                    if (on) { a.setAttribute("aria-current", "true"); }
                    else { a.removeAttribute("aria-current"); }
                });
            });
        }, { rootMargin: "-40% 0px -55% 0px" });
        sections.forEach(function (s) { io.observe(s); });
    }

    /* ---------- Kopeeri e-posti aadress ---------- */

    var copyBtn = document.getElementById("copy-email");
    var emailLink = document.getElementById("email-link");
    var status = document.getElementById("copy-status");

    if (copyBtn && emailLink) {
        var original = copyBtn.textContent.trim();
        copyBtn.addEventListener("click", function () {
            var address = emailLink.textContent.trim();
            var done = function (ok) {
                copyBtn.textContent = ok ? "Kopeeritud" : "Kopeeri käsitsi";
                if (status) { status.textContent = ok ? "E-posti aadress kopeeritud" : "Kopeerimine ebaõnnestus"; }
                setTimeout(function () { copyBtn.textContent = original; }, 2200);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(address).then(function () { done(true); },
                                                           function () { done(false); });
            } else {
                done(false);
            }
        });
    }
})();
