(function () {
    "use strict";

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

    /* ---------- Taustavideo: peata / esita ---------- */

    var video = document.querySelector(".hero-video");
    var vbtn = document.getElementById("video-toggle");

    function setVideoLabel(playing) {
        if (!vbtn) { return; }
        vbtn.textContent = playing ? "Peata video" : "Esita video";
        vbtn.setAttribute("aria-label", playing ? "Peata taustavideo" : "Esita taustavideo");
    }

    if (video && vbtn) {
        if (reduceMotion) {
            video.pause();
            video.removeAttribute("autoplay");
            setVideoLabel(false);
        }
        vbtn.addEventListener("click", function () {
            if (video.paused) {
                video.play();
                setVideoLabel(true);
            } else {
                video.pause();
                setVideoLabel(false);
            }
        });
    }

    /* ---------- Menüü: käigud, otsing, eelvaade ---------- */

    var dishes = Array.prototype.slice.call(document.querySelectorAll(".dish"));
    if (!dishes.length) { return; }

    var courses = Array.prototype.slice.call(document.querySelectorAll(".course"));
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".course-tabs button"));
    var search = document.getElementById("menu-search");
    var status = document.getElementById("menu-status");
    var empty = document.getElementById("no-results");
    var pImg = document.getElementById("preview-img");
    var pCap = document.getElementById("preview-name");

    var current = "all";

    function norm(s) { return (s || "").toLocaleLowerCase("et"); }

    function showPreview(d) {
        if (!pImg || !d || pImg.getAttribute("data-current") === d.getAttribute("data-img")) { return; }
        var src = d.getAttribute("data-img");
        pImg.setAttribute("data-current", src);
        pImg.style.opacity = "0";
        var probe = new Image();
        var apply = function () {
            if (pImg.getAttribute("data-current") !== src) { return; }
            pImg.src = src;
            pImg.alt = d.getAttribute("data-alt") || "";
            if (pCap) { pCap.textContent = d.getAttribute("data-name"); }
            pImg.style.opacity = "1";
        };
        probe.onload = apply;
        probe.onerror = apply;
        probe.src = src;
    }

    function apply() {
        var q = norm(search ? search.value.trim() : "");
        var shown = 0;
        var first = null;

        dishes.forEach(function (d) {
            var okCourse = current === "all" || d.getAttribute("data-course") === current;
            var okText = !q || norm(d.getAttribute("data-text")).indexOf(q) !== -1;
            var on = okCourse && okText;
            d.hidden = !on;
            if (on) { shown++; if (!first) { first = d; } }
        });

        courses.forEach(function (c) {
            c.hidden = !c.querySelector(".dish:not([hidden])");
        });

        tabs.forEach(function (t) {
            t.setAttribute("aria-pressed", t.getAttribute("data-course") === current ? "true" : "false");
        });

        if (empty) { empty.hidden = shown !== 0; }
        if (status) {
            status.textContent = shown === 0 ? "Sobivaid roogi ei leitud"
                : shown === 1 ? "Leitud 1 roog" : "Leitud " + shown + " rooga";
        }
        if (first) { showPreview(first); }
    }

    function setCourse(c, updateHash) {
        current = c;
        if (updateHash && window.history && history.replaceState) {
            history.replaceState(null, "", c === "all" ? location.pathname + location.search : "#" + c);
        }
        apply();
    }

    tabs.forEach(function (t) {
        t.addEventListener("click", function () { setCourse(t.getAttribute("data-course"), true); });
    });

    if (search) { search.addEventListener("input", apply); }

    dishes.forEach(function (d) {
        d.addEventListener("pointerenter", function () { showPreview(d); });
        d.addEventListener("focus", function () { showPreview(d); });
    });

    var fromHash = (location.hash || "").replace("#", "");
    var valid = tabs.some(function (t) { return t.getAttribute("data-course") === fromHash; });
    setCourse(valid ? fromHash : "all", false);

    window.addEventListener("hashchange", function () {
        var h = (location.hash || "").replace("#", "");
        if (tabs.some(function (t) { return t.getAttribute("data-course") === h; })) { setCourse(h, false); }
    });
})();
