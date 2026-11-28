/**
 * Kenz Branding — site interactions
 */
(function () {
  "use strict";

  const body = document.body;
  const header = document.querySelector("#header");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Page loaded → trigger hero headline animation */
  window.addEventListener("load", () => body.classList.add("is-loaded"));
  setTimeout(() => body.classList.add("is-loaded"), 1200);

  /* Header state, hide-on-scroll-down, scroll progress, back-to-top */
  const progress = document.querySelector(".progress-bar");
  const floaters = document.querySelectorAll(".scroll-top");
  let lastY = window.scrollY;
  function onScroll() {
    const y = window.scrollY;
    body.classList.toggle("scrolled", y > 60);
    if (header && !body.classList.contains("mobile-nav-active")) {
      header.classList.toggle("header-hidden", y > lastY && y > 500);
    }
    lastY = y;
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    }
    floaters.forEach((el) => el.classList.toggle("active", y > 400));
  }
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const toTop = document.querySelector("#scroll-top");
  if (toTop) {
    toTop.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* Mobile navigation */
  const toggleBtn = document.querySelector(".mobile-nav-toggle");
  function toggleNav() {
    body.classList.toggle("mobile-nav-active");
    if (toggleBtn) {
      toggleBtn.classList.toggle("bi-list");
      toggleBtn.classList.toggle("bi-x");
      toggleBtn.setAttribute("aria-expanded", body.classList.contains("mobile-nav-active"));
    }
  }
  if (toggleBtn) toggleBtn.addEventListener("click", toggleNav);

  document.querySelectorAll("#navmenu a").forEach((link) => {
    link.addEventListener("click", () => {
      if (body.classList.contains("mobile-nav-active") && !link.parentElement.classList.contains("has-mega")) toggleNav();
    });
  });

  document.querySelectorAll(".has-mega > a").forEach((a) => {
    a.addEventListener("click", (e) => {
      if (window.innerWidth <= 1100) {
        e.preventDefault();
        a.nextElementSibling.classList.toggle("dropdown-active");
        a.querySelector(".bi-chevron-down")?.classList.toggle("bi-chevron-up");
      }
    });
  });

  /* Reveal on scroll */
  const revealEls = document.querySelectorAll(".reveal, .reveal-img");
  if ("IntersectionObserver" in window && !reduceMotion) {
    // Clipped (.reveal-img) elements have no visible area, so watch their parent instead.
    const watch = new Map();
    revealEls.forEach((el) => {
      const target = el.classList.contains("reveal-img") ? el.parentElement : el;
      if (!watch.has(target)) watch.set(target, []);
      watch.get(target).push(el);
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (watch.get(entry.target) || []).forEach((el) => el.classList.add("in"));
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    watch.forEach((_, target) => io.observe(target));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* Hero: subtle pointer parallax on the floating product cards */
  const stage = document.querySelector(".hero-stage");
  if (stage && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    const cards = stage.querySelectorAll("[data-depth]");
    const hero = document.querySelector(".hero");
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cards.forEach((c) => {
        const d = parseFloat(c.dataset.depth);
        c.style.transform = `translate3d(${x * d * 40}px, ${y * d * 40}px, 0) rotateY(${x * d * 8}deg) rotateX(${-y * d * 8}deg)`;
      });
    });
    hero.addEventListener("pointerleave", () => cards.forEach((c) => (c.style.transform = "")));
  }

  /* Product bento filters (home page) */
  const filterBtns = document.querySelectorAll(".filters button");
  const tiles = document.querySelectorAll(".bento .tile");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      tiles.forEach((t, i) => {
        const show = f === "*" || t.dataset.cat === f;
        t.classList.toggle("is-hidden", !show);
        if (show && !reduceMotion) {
          t.animate(
            [{ opacity: 0, transform: "translateY(24px) scale(.98)" }, { opacity: 1, transform: "none" }],
            { duration: 700, delay: i * 40, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }
          );
        }
      });
    });
  });

  /* Scrollspy for in-page nav links */
  const spyLinks = [...document.querySelectorAll(".navmenu > ul > li > a")].filter((a) => a.hash && document.querySelector(a.hash));
  function spy() {
    const pos = window.scrollY + 220;
    let current = null;
    spyLinks.forEach((a) => {
      const s = document.querySelector(a.hash);
      if (pos >= s.offsetTop && pos <= s.offsetTop + s.offsetHeight) current = a;
    });
    if (current) {
      spyLinks.forEach((a) => a.classList.toggle("active", a === current));
    }
  }
  if (spyLinks.length) {
    document.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("load", spy);
  }

  /* Products page: show one category or all, keep chips in sync */
  const blocks = document.querySelectorAll(".cat-block");
  if (blocks.length) {
    const chips = document.querySelectorAll(".chips a");
    const titleEl = document.querySelector("#page-title");
    const defaultTitle = titleEl ? titleEl.innerHTML : "";
    function showCategory(cat, scroll) {
      const target = cat && document.getElementById(cat + "-section");
      blocks.forEach((b) => b.classList.toggle("is-hidden", !!target && b !== target));
      chips.forEach((c) => c.classList.toggle("active", (c.dataset.cat || "") === (target ? cat : "")));
      if (titleEl) titleEl.innerHTML = target ? target.dataset.title : defaultTitle;
      document.querySelectorAll(".cat-block:not(.is-hidden) .reveal, .cat-block:not(.is-hidden) .reveal-img").forEach((el) => el.classList.add("in"));
      const active = document.querySelector(".chips a.active");
      if (active) active.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      if (scroll) {
        const bar = document.querySelector(".chips-bar");
        window.scrollTo({ top: bar.offsetTop - 69, behavior: "smooth" });
      }
    }
    chips.forEach((c) => {
      c.addEventListener("click", (e) => {
        e.preventDefault();
        const cat = c.dataset.cat || "";
        history.pushState(null, "", cat ? `?category=${cat}` : location.pathname);
        showCategory(cat, true);
      });
    });
    window.addEventListener("popstate", () => showCategory(new URLSearchParams(location.search).get("category"), false));
    showCategory(new URLSearchParams(location.search).get("category"), false);
  }

  /* Lightbox for product galleries */
  if (typeof GLightbox === "function") {
    GLightbox({ selector: ".glightbox", touchNavigation: true, loop: true });
  }
})();
