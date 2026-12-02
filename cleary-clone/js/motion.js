/* ==========================================================================
   CLEARY — Lenis Smooth Scroll, GSAP ScrollTrigger & Micro-Interactions
   ========================================================================== */

(function () {
  let lenis = null;
  let scrollTriggers = [];
  let heroVideoPauseTimer = null;
  let heroScrollCleanup = null;

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function initLenis() {
    if (prefersReducedMotion() || typeof window.Lenis === "undefined" || lenis) return;

    lenis = new window.Lenis({
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true
    });

    if (typeof window.ScrollTrigger !== "undefined") {
      lenis.on("scroll", window.ScrollTrigger.update);
    }
  }

  function updateChromeOnScroll() {
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const header = document.getElementById("site-header");
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 18);
    }

    const mobileBar = document.getElementById("mobile-action-bar");
    if (mobileBar) {
      mobileBar.classList.toggle("is-visible", scrollY > 220);
    }

    const bar = document.getElementById("scroll-progress");
    if (bar) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      bar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    }
  }

  function scrollToTop() {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }

  function scrollToElement(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const offset = 72;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
    if (lenis) {
      lenis.scrollTo(top, { duration: 1.25 });
    } else {
      window.scrollTo({ top: top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }

  function clearScrollTriggers() {
    scrollTriggers.forEach(function (st) {
      if (st && typeof st.kill === "function") st.kill();
    });
    scrollTriggers = [];
  }

  function initHeroSequence() {
    if (heroScrollCleanup) {
      heroScrollCleanup();
      heroScrollCleanup = null;
    }
    if (heroVideoPauseTimer) {
      cancelAnimationFrame(heroVideoPauseTimer);
      heroVideoPauseTimer = null;
    }

    const canvas = document.getElementById("hero-canvas");
    const track = document.getElementById("hero-scroll-track");
    const heroContent = document.getElementById("hero-content");
    const heroBadges = document.getElementById("hero-badges");
    const heroScrim = document.getElementById("hero-scrim");
    const endCaption = document.getElementById("hero-end-caption");
    const scrollCue = document.getElementById("hero-scroll-cue");
    if (!canvas || !track) return;

    const ctx = canvas.getContext("2d");
    const FRAME_COUNT = 223;
    const frames = new Array(FRAME_COUNT);
    let currentIndex = 0;
    let targetIndex = 0;
    let rafId = null;

    function frameSrc(idx) {
      const n = String(idx + 1).padStart(4, "0");
      return "/assets/frames/" + n + ".jpg";
    }

    function sizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }

    function findNearestLoaded(idx) {
      if (frames[idx] && frames[idx].complete && frames[idx].naturalWidth > 0) {
        return frames[idx];
      }
      for (let offset = 1; offset < FRAME_COUNT; offset++) {
        const back = idx - offset;
        if (back >= 0 && frames[back] && frames[back].complete && frames[back].naturalWidth > 0) {
          return frames[back];
        }
        const fwd = idx + offset;
        if (fwd < FRAME_COUNT && frames[fwd] && frames[fwd].complete && frames[fwd].naturalWidth > 0) {
          return frames[fwd];
        }
      }
      return null;
    }

    function drawFrame(idx) {
      const img = findNearestLoaded(idx);
      if (!img) return;
      sizeCanvas();

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      // Anchor right on desktop so cleaner stays prominent, balanced on mobile
      const alignX = window.innerWidth >= 768 ? 1.0 : 0.62;
      const dx = (cw - dw) * alignX;
      const dy = (ch - dh) * 0.5;

      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
      canvas.classList.add("is-ready");
    }

    function computeTargetFrame() {
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const scrolled = Math.min(scrollable, Math.max(0, -rect.top));
      const progress = scrolled / scrollable;
      return progress * (FRAME_COUNT - 1);
    }

    function updateHeroTextTransition(progress) {
      if (scrollCue) {
        scrollCue.style.opacity = progress > 0.04 ? "0" : "1";
      }
      // Fade out left hero copy & scrim cleanly as the wipe completes (62% -> 78%)
      const fadeOutT = Math.min(1, Math.max(0, (progress - 0.62) / 0.16));
      const introOpacity = (1 - fadeOutT).toFixed(3);
      if (heroContent) heroContent.style.opacity = introOpacity;
      if (heroBadges) heroBadges.style.opacity = introOpacity;
      if (heroScrim) heroScrim.style.opacity = introOpacity;

      // Pop in centered "Professional Care, Visible Results." at the end (74% -> 90%)
      if (endCaption) {
        const popT = Math.min(1, Math.max(0, (progress - 0.74) / 0.16));
        // Smooth ease-out curve
        const eased = 1 - Math.pow(1 - popT, 3);
        endCaption.style.opacity = eased.toFixed(3);
        const scale = 0.94 + eased * 0.06;
        const y = (1 - eased) * 18;
        endCaption.style.transform = "translate3d(0, " + y.toFixed(1) + "px, 0) scale(" + scale.toFixed(4) + ")";
      }
    }

    function tick() {
      rafId = null;
      const diff = targetIndex - currentIndex;
      if (Math.abs(diff) < 0.08) {
        currentIndex = targetIndex;
        drawFrame(Math.round(currentIndex));
        updateHeroTextTransition(currentIndex / (FRAME_COUNT - 1));
        return;
      }
      currentIndex += diff * 0.28;
      drawFrame(Math.round(currentIndex));
      updateHeroTextTransition(currentIndex / (FRAME_COUNT - 1));
      rafId = requestAnimationFrame(tick);
      heroVideoPauseTimer = rafId;
    }

    function onScrollSequence() {
      targetIndex = computeTargetFrame();
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
        heroVideoPauseTimer = rafId;
      }
    }

    // Load frame 0 immediately, priority-load first 25 frames, then stagger the rest for fast LCP
    const firstImg = new Image();
    firstImg.onload = function () {
      drawFrame(0);
    };
    firstImg.src = frameSrc(0);
    frames[0] = firstImg;

    const EAGER_COUNT = Math.min(25, FRAME_COUNT);
    for (let i = 1; i < EAGER_COUNT; i++) {
      const img = new Image();
      img.src = frameSrc(i);
      frames[i] = img;
    }

    let nextBatchStart = EAGER_COUNT;
    let batchCancelled = false;
    function loadNextBatch() {
      if (batchCancelled || nextBatchStart >= FRAME_COUNT) return;
      const end = Math.min(FRAME_COUNT, nextBatchStart + 12);
      for (let i = nextBatchStart; i < end; i++) {
        const img = new Image();
        img.src = frameSrc(i);
        frames[i] = img;
      }
      nextBatchStart = end;
      if (nextBatchStart < FRAME_COUNT) {
        setTimeout(loadNextBatch, 80);
      }
    }

    if (document.readyState === "complete") {
      setTimeout(loadNextBatch, 120);
    } else {
      window.addEventListener("load", function () { setTimeout(loadNextBatch, 120); }, { once: true });
    }

    const onResize = function () {
      drawFrame(Math.round(currentIndex));
    };

    window.addEventListener("scroll", onScrollSequence, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    if (lenis && typeof lenis.on === "function") {
      lenis.on("scroll", onScrollSequence);
    }

    heroScrollCleanup = function () {
      batchCancelled = true;
      window.removeEventListener("scroll", onScrollSequence);
      window.removeEventListener("resize", onResize);
      if (lenis && typeof lenis.off === "function") {
        lenis.off("scroll", onScrollSequence);
      }
      if (rafId) cancelAnimationFrame(rafId);
    };
  }

  function initTiltAndMagnetic() {
    if (prefersReducedMotion()) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    document.querySelectorAll(".tilt-card").forEach(function (card) {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";

      card.addEventListener("pointermove", function (e) {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 5;
        const ry = (x - 0.5) * 6;
        card.style.transform = "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-3px)";
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });

      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });

    document.querySelectorAll(".magnetic-btn").forEach(function (btn) {
      if (btn.dataset.magBound) return;
      btn.dataset.magBound = "1";

      btn.addEventListener("pointermove", function (e) {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
        btn.style.transform = "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0)";
      });

      btn.addEventListener("pointerleave", function () {
        btn.style.transform = "";
      });
    });
  }

  function initGsapAnimations() {
    clearScrollTriggers();
    if (prefersReducedMotion() || typeof window.gsap === "undefined") return;

    if (typeof window.ScrollTrigger !== "undefined") {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    // Hero entrance choreography
    const heroItems = document.querySelectorAll(".hero-anim");
    if (heroItems.length) {
      window.gsap.fromTo(
        heroItems,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "transform"
        }
      );
    }

    const heroBadges = document.querySelectorAll(".hero-badge");
    if (heroBadges.length) {
      window.gsap.fromTo(
        heroBadges,
        { y: 18, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.7,
          delay: 0.35,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform"
        }
      );
    }

    if (typeof window.ScrollTrigger === "undefined") return;

    // Subtle parallax on Hero media after sticky pin finishes
    const heroMedia = document.querySelector(".hero-media");
    const heroTrack = document.querySelector(".hero-scroll-track");
    if (heroMedia && heroTrack) {
      const heroParallax = window.gsap.to(heroMedia, {
        scale: 1.03,
        ease: "none",
        scrollTrigger: {
          trigger: heroTrack,
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });
      if (heroParallax.scrollTrigger) scrollTriggers.push(heroParallax.scrollTrigger);
    }

    // Scroll-scrubbed parallax on Difference photo
    const diffImg = document.querySelector(".difference-photo img");
    const diffWrap = document.querySelector(".difference-photo");
    if (diffImg && diffWrap) {
      const diffAnim = window.gsap.fromTo(
        diffImg,
        { yPercent: -5 },
        {
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: diffWrap,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        }
      );
      if (diffAnim.scrollTrigger) scrollTriggers.push(diffAnim.scrollTrigger);
    }

    // Section single reveals
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      const anim = window.gsap.fromTo(
        el,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true
          }
        }
      );
      if (anim.scrollTrigger) scrollTriggers.push(anim.scrollTrigger);
    });

    // Staggered card / pillar / FAQ reveals
    document.querySelectorAll(".anim-group").forEach(function (group) {
      const items = group.querySelectorAll(".anim-item");
      if (!items.length) return;
      const anim = window.gsap.fromTo(
        items,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.09,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: group,
            start: "top 86%",
            once: true
          }
        }
      );
      if (anim.scrollTrigger) scrollTriggers.push(anim.scrollTrigger);
    });

    window.ScrollTrigger.refresh();
  }

  window.addEventListener("scroll", updateChromeOnScroll, { passive: true });
  window.addEventListener("resize", function () {
    updateChromeOnScroll();
    if (typeof window.ScrollTrigger !== "undefined") window.ScrollTrigger.refresh();
  }, { passive: true });

  window.ClearyMotion = {
    refresh: function () {
      initLenis();
      initHeroSequence();
      initTiltAndMagnetic();
      initGsapAnimations();
      updateChromeOnScroll();
    },
    scrollToTop: scrollToTop,
    scrollToElement: scrollToElement,
    scrollToTopImmediate: function () {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
      updateChromeOnScroll();
    }
  };
})();
