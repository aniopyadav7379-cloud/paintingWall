/* =============================================
   Painting Wall — shared.js
   Common functionality for all pages
   ============================================= */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {

    /* 1 ── HAMBURGER NAV */
    const navbar = document.querySelector(".navbar");
    const burger = document.querySelector(".hamburger");
    if (burger && navbar) {
      burger.addEventListener("click", () => {
        navbar.classList.toggle("open");
        burger.textContent = navbar.classList.contains("open") ? "✕" : "☰";
      });
      navbar.querySelectorAll("a").forEach(a => {
        a.addEventListener("click", () => { navbar.classList.remove("open"); burger.textContent = "☰"; });
      });
    }

    /* 2 ── MARK ACTIVE NAV LINK */
    const page = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".navbar a").forEach(a => {
      const href = a.getAttribute("href");
      if (href === page || (page === "" && href === "index.html")) a.classList.add("active");
    });

    /* 3 ── SCROLL REVEAL */
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const delay = e.target.dataset.delay || 0;
        setTimeout(() => e.target.classList.add("visible"), +delay);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.1 });
    document.querySelectorAll(".reveal").forEach(el => obs.observe(el));

    /* 4 ── BACK TO TOP */
    const btt = document.querySelector(".btt");
    if (btt) {
      window.addEventListener("scroll", () => btt.classList.toggle("show", scrollY > 400), { passive: true });
      btt.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }

    /* 5 ── SMOOTH SCROLL ANCHORS */
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener("click", e => {
        const t = document.querySelector(a.getAttribute("href"));
        if (t) { e.preventDefault(); t.scrollIntoView({ behavior: "smooth", block: "start" }); }
      });
    });

    /* 6 ── COUNTER ANIMATION */
    const cntObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = +el.dataset.count;
        const suffix = el.dataset.suffix || "";
        let cur = 0;
        const step = target / 60;
        const t = setInterval(() => {
          cur += step;
          if (cur >= target) { cur = target; clearInterval(t); }
          el.textContent = Math.floor(cur) + suffix;
        }, 20);
        cntObs.unobserve(el);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll("[data-count]").forEach(el => cntObs.observe(el));

  });
})();
