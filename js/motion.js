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

  function scrollToElement(idOrEl) {
    const el = typeof idOrEl === "string" ? document.getElementById(idOrEl) : idOrEl;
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
      clearInterval(heroVideoPauseTimer);
      heroVideoPauseTimer = null;
    }

    const video = document.getElementById("hero-video");
    const rotatingEl = document.getElementById("hero-rotating-text");
    const tickerBtn = document.getElementById("hero-ticker-btn");

    if (video) {
      const mobileMq = window.matchMedia("(max-width: 767px)");
      const syncHeroVideoSrc = function () {
        const desiredSrc = mobileMq.matches ? "/assets/media/hero-bg-mobile.mp4" : "/assets/media/hero-bg.mp4";
        const sourceEl = video.querySelector("source");
        if (sourceEl && sourceEl.getAttribute("src") !== desiredSrc) {
          sourceEl.setAttribute("src", desiredSrc);
          video.load();
          const p = video.play();
          if (p && typeof p.catch === "function") p.catch(function () {});
        }
      };
      if (mobileMq.addEventListener) {
        mobileMq.addEventListener("change", syncHeroVideoSrc);
      }

      const markReady = function () {
        video.classList.add("is-ready");
      };
      if (video.readyState >= 2) {
        markReady();
      } else {
        video.addEventListener("loadeddata", markReady, { once: true });
        video.addEventListener("canplay", markReady, { once: true });
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          // Autoplay fallback handled by muted + playsinline + poster
        });
      }
    }

    // Map hero-bg.mp4 (10.03s) scenes directly to Greenback services
    const scenes = [
      { start: 0, end: 2.2, label: "Data Center Cleaning & Support", slug: "industrial-commercial-sites" },
      { start: 2.2, end: 4.4, label: "Camps & Remote Sites", slug: "industrial-commercial-sites" },
      { start: 4.4, end: 6.6, label: "Industrial Plants & Floor Care", slug: "strip-wax-services" },
      { start: 6.6, end: 8.6, label: "Pre & Post Construction Cleaning", slug: "post-construction-cleaning" },
      { start: 8.6, end: 11.0, label: "Facility Maintenance & Janitorial", slug: "facility-maintenance" }
    ];
    let activeSceneIdx = 0;
    let swapTimer = null;
    let highlightTimer = null;

    function setScene(nextIdx) {
      if (!rotatingEl || nextIdx === activeSceneIdx) return;
      activeSceneIdx = nextIdx;
      const scene = scenes[activeSceneIdx];
      if (tickerBtn) {
        tickerBtn.setAttribute("data-target-slug", scene.slug);
      }
      if (prefersReducedMotion()) {
        rotatingEl.textContent = scene.label;
        return;
      }
      if (swapTimer) clearTimeout(swapTimer);
      rotatingEl.classList.remove("is-active");
      rotatingEl.classList.add("is-leaving");
      swapTimer = setTimeout(function () {
        rotatingEl.textContent = scene.label;
        rotatingEl.classList.remove("is-leaving");
        void rotatingEl.offsetWidth;
        rotatingEl.classList.add("is-active");
      }, 220);
    }

    function onTimeUpdate() {
      if (!video) return;
      const t = video.currentTime || 0;
      for (let i = 0; i < scenes.length; i++) {
        if (t >= scenes[i].start && t < scenes[i].end) {
          setScene(i);
          break;
        }
      }
    }

    function onTickerClick() {
      const slug = tickerBtn ? tickerBtn.getAttribute("data-target-slug") : "";
      const targetCard = slug ? document.querySelector('.service-card[data-route="/services/' + slug + '"]') : null;
      const servicesSection = document.getElementById("services");
      if (targetCard) {
        scrollToElement(servicesSection || targetCard);
        const grid = document.getElementById("services-grid");
        if (grid) {
          const left = targetCard.offsetLeft - Math.max(0, (grid.clientWidth - targetCard.offsetWidth) / 2);
          grid.scrollTo({ left: Math.max(0, left), behavior: prefersReducedMotion() ? "auto" : "smooth" });
        }
        document.querySelectorAll(".service-card.is-highlighted").forEach(function (el) {
          el.classList.remove("is-highlighted");
        });
        targetCard.classList.add("is-highlighted");
        if (highlightTimer) clearTimeout(highlightTimer);
        highlightTimer = setTimeout(function () {
          targetCard.classList.remove("is-highlighted");
        }, 2000);
      } else if (slug) {
        const navLink = document.querySelector('[data-route="/services/' + slug + '"]');
        if (navLink) navLink.click();
        else if (servicesSection) scrollToElement(servicesSection);
      } else if (servicesSection) {
        scrollToElement(servicesSection);
      }
    }

    if (video) {
      video.addEventListener("timeupdate", onTimeUpdate);
    }
    if (tickerBtn) {
      tickerBtn.addEventListener("click", onTickerClick);
    }

    heroScrollCleanup = function () {
      if (video) {
        video.removeEventListener("timeupdate", onTimeUpdate);
      }
      if (tickerBtn) {
        tickerBtn.removeEventListener("click", onTickerClick);
      }
      if (swapTimer) {
        clearTimeout(swapTimer);
        swapTimer = null;
      }
      if (highlightTimer) {
        clearTimeout(highlightTimer);
        highlightTimer = null;
      }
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

    const isMobile = window.innerWidth < 768;

    if (typeof window.ScrollTrigger !== "undefined") {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    // Hero entrance choreography (word-by-word title reveal + staggered UI)
    const heroWords = document.querySelectorAll(".hero-word");
    if (heroWords.length) {
      window.gsap.fromTo(
        heroWords,
        { yPercent: isMobile ? 80 : 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: isMobile ? 0.6 : 0.85,
          stagger: isMobile ? 0.05 : 0.08,
          ease: "power4.out",
          clearProps: "transform"
        }
      );
    }

    const heroItems = document.querySelectorAll(".hero-anim");
    if (heroItems.length) {
      window.gsap.fromTo(
        heroItems,
        isMobile ? { y: 16, opacity: 0 } : { y: 26, opacity: 0, filter: "blur(6px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: isMobile ? 0.6 : 0.85,
          delay: isMobile ? 0.08 : 0.12,
          stagger: isMobile ? 0.07 : 0.1,
          ease: "power3.out",
          clearProps: "transform,filter"
        }
      );
    }

    const heroBadges = document.querySelectorAll(".hero-badge");
    if (heroBadges.length) {
      window.gsap.fromTo(
        heroBadges,
        { y: 14, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: isMobile ? 0.55 : 0.7,
          delay: isMobile ? 0.2 : 0.35,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform"
        }
      );
    }

    if (typeof window.ScrollTrigger === "undefined") return;

    // 1. Continuous scroll-scrubbed parallax on Hero video wrapper (desktop only for 60fps mobile)
    if (!isMobile) {
      const heroMedia = document.querySelector(".hero-media");
      const heroWrap = document.getElementById("hero-wrap");
      if (heroMedia && heroWrap) {
        const heroParallax = window.gsap.fromTo(
          heroMedia,
          { scale: 1 },
          {
            scale: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: heroWrap,
              start: "top top",
              end: "bottom top",
              scrub: true
            }
          }
        );
        if (heroParallax.scrollTrigger) scrollTriggers.push(heroParallax.scrollTrigger);
      }

      // 2. Scroll-scrubbed parallax on Difference photo & Service split images
      const diffImg = document.querySelector(".difference-photo img");
      const diffWrap = document.querySelector(".difference-photo");
      if (diffImg && diffWrap) {
        const diffAnim = window.gsap.fromTo(
          diffImg,
          { yPercent: -6, scale: 1.06 },
          {
            yPercent: 5,
            scale: 1,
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

      document.querySelectorAll(".service-split__media img").forEach(function (img) {
        const wrap = img.closest(".service-split__media");
        if (!wrap) return;
        const splitParallax = window.gsap.fromTo(
          img,
          { yPercent: -5, scale: 1.05 },
          {
            yPercent: 5,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: wrap,
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          }
        );
        if (splitParallax.scrollTrigger) scrollTriggers.push(splitParallax.scrollTrigger);
      });
    }

    // 3. Directional Left & Right reveals for 2-column sections (clean vertical on mobile)
    const splitSelectors = ".difference-grid, .quote-grid, .contact-steps-grid, .service-split, .section-head-split, .about-grid, .founder-grid";
    const handledRevealEls = new Set();

    document.querySelectorAll(splitSelectors).forEach(function (container) {
      const children = Array.from(container.children).filter(function (el) {
        return el.nodeType === 1;
      });
      if (children.length < 2) return;

      children.forEach(function (child, idx) {
        handledRevealEls.add(child);
        const fromX = isMobile ? 0 : (idx % 2 === 0 ? -56 : 56);
        const anim = window.gsap.fromTo(
          child,
          isMobile
            ? { x: 0, y: 18, opacity: 0 }
            : { x: fromX, y: 14, opacity: 0, filter: "blur(4px)" },
          {
            x: 0,
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: isMobile ? 0.6 : 0.9,
            delay: idx * (isMobile ? 0.05 : 0.08),
            ease: "power3.out",
            clearProps: "transform,filter",
            scrollTrigger: {
              trigger: isMobile ? child : container,
              start: isMobile ? "top 92%" : "top 86%",
              once: true
            }
          }
        );
        if (anim.scrollTrigger) scrollTriggers.push(anim.scrollTrigger);
      });
    });

    // 4. Generic section single reveals (non-split elements)
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      if (handledRevealEls.has(el)) return;
      const anim = window.gsap.fromTo(
        el,
        { y: isMobile ? 20 : 36, opacity: 0, scale: 0.985 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: isMobile ? 0.6 : 0.85,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: isMobile ? "top 92%" : "top 88%",
            once: true
          }
        }
      );
      if (anim.scrollTrigger) scrollTriggers.push(anim.scrollTrigger);
    });

    // 5. Alternating Left / Right & Staggered card / step / FAQ reveals (clean vertical on mobile)
    document.querySelectorAll(".anim-group").forEach(function (group) {
      const items = Array.from(group.querySelectorAll(".anim-item"));
      if (!items.length) return;

      const isContactSteps = group.classList.contains("contact-steps");
      const isServicesOrGallery = group.classList.contains("services-grid") || group.classList.contains("gallery-grid");

      items.forEach(function (item, idx) {
        const fromX = isMobile ? 0 : (isContactSteps ? 56 : (idx % 2 === 0 ? -64 : 64));
        const fromY = isMobile ? 18 : (isContactSteps ? 12 : 20);
        const anim = window.gsap.fromTo(
          item,
          isMobile
            ? { x: 0, y: fromY, opacity: 0, scale: 0.98 }
            : { x: fromX, y: fromY, opacity: 0, scale: 0.96, filter: "blur(3px)" },
          {
            x: 0,
            y: 0,
            opacity: 1,
            scale: 1,
            filter: "blur(0px)",
            duration: isMobile ? 0.55 : 0.8,
            delay: isMobile ? Math.min(idx * 0.04, 0.16) : (isServicesOrGallery ? (idx % 2) * 0.1 : idx * 0.08),
            ease: "power3.out",
            clearProps: "transform,filter",
            scrollTrigger: {
              trigger: isMobile || isServicesOrGallery ? item : group,
              start: isMobile ? "top 92%" : "top 88%",
              once: true
            }
          }
        );
        if (anim.scrollTrigger) scrollTriggers.push(anim.scrollTrigger);
      });
    });

    // 6. Count-up animation for Credibility Stats Strip
    document.querySelectorAll(".stat-count").forEach(function (el) {
      const target = Number(el.getAttribute("data-target")) || 0;
      if (!target) return;
      const counter = { val: 0 };
      const anim = window.gsap.to(counter, {
        val: target,
        duration: 1.5,
        ease: "power2.out",
        onUpdate: function () {
          el.textContent = String(Math.round(counter.val));
        },
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          once: true
        }
      });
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
