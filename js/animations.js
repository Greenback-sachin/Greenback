/* ==========================================================================
   Greenback Building Management Inc. — Lenis + GSAP Scroll Tour + 3D Tilt
   Mirrors templates-bnb-website scroll.ts sync with Three.js stage
   ========================================================================== */

(function () {
  let lenis = null;
  let centers = [];
  let stopEls = [];
  let planRooms = [];
  let activeSlug = 'arrival';
  let scrollTriggers = [];

  function initLenis() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof window.Lenis === 'undefined' || lenis) return;

    lenis = new window.Lenis({
      autoRaf: true,
      lerp: 0.09
    });

    if (typeof window.ScrollTrigger !== 'undefined') {
      lenis.on('scroll', window.ScrollTrigger.update);
    }
  }

  function measureStops() {
    stopEls = Array.prototype.slice.call(document.querySelectorAll('[data-stop]'));
    planRooms = Array.prototype.slice.call(document.querySelectorAll('[data-plan-room]'));
    centers = stopEls.map(function (sec) {
      return sec.offsetTop + sec.offsetHeight / 2;
    });
  }

  function positionAt(scrollY) {
    if (!centers.length) return 0;
    const middle = scrollY + window.innerHeight / 2;
    if (middle <= centers[0]) return 0;
    for (let i = 0; i < centers.length - 1; i++) {
      if (middle < centers[i + 1]) {
        return i + (middle - centers[i]) / (centers[i + 1] - centers[i]);
      }
    }
    return centers.length - 1;
  }

  function updateTourProgress() {
    if (!stopEls.length || !window.GreenbackTour) return;
    const pos = positionAt(window.scrollY);
    window.GreenbackTour.target = pos;

    const idx = Math.max(0, Math.min(stopEls.length - 1, Math.round(pos)));
    const slug = stopEls[idx] ? stopEls[idx].id : 'arrival';
    if (slug === activeSlug) return;
    activeSlug = slug;
    document.documentElement.dataset.stop = slug;

    planRooms.forEach(function (room) {
      room.classList.toggle('is-active', room.getAttribute('data-plan-room') === slug);
    });
  }

  function scrollToStop(slug) {
    const section = document.getElementById(slug);
    if (!section) return;
    const isStop = section.hasAttribute('data-stop');
    const headerH = document.getElementById('hd') ? document.getElementById('hd').offsetHeight : 74;
    const top = isStop
      ? section.offsetTop + section.offsetHeight / 2 - window.innerHeight / 2
      : section.getBoundingClientRect().top + window.scrollY - headerH;

    if (lenis) {
      lenis.scrollTo(Math.max(0, top), { duration: 1.6 });
    } else {
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }

  function initTiltCards() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    document.querySelectorAll('.tilt-card').forEach(function (card) {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';

      card.addEventListener('pointermove', function (e) {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        card.style.setProperty('--rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });

      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  function initScrollAnimations() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof window.gsap === 'undefined') return;

    if (typeof window.ScrollTrigger !== 'undefined') {
      window.gsap.registerPlugin(window.ScrollTrigger);
      scrollTriggers.forEach(function (st) { st.kill(); });
      scrollTriggers = [];

      // Continuous scroll sync for 3D tour
      const tracker = window.ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: updateTourProgress
      });
      scrollTriggers.push(tracker);
    }

    if (prefersReduced) return;

    const heroItems = document.querySelectorAll('.hero-anim');
    if (heroItems.length) {
      window.gsap.fromTo(
        heroItems,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, stagger: 0.09, ease: 'power3.out', clearProps: 'transform' }
      );
    }

    if (typeof window.ScrollTrigger !== 'undefined') {
      document.querySelectorAll('[data-reveal]').forEach(function (card) {
        const anim = window.gsap.fromTo(
          card,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              toggleActions: 'play none none reverse'
            }
          }
        );
        if (anim.scrollTrigger) scrollTriggers.push(anim.scrollTrigger);
      });

      document.querySelectorAll('.anim-group').forEach(function (group) {
        const items = group.querySelectorAll('.anim-item');
        if (!items.length) return;
        const anim = window.gsap.fromTo(
          items,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 86%',
              once: true
            }
          }
        );
        if (anim.scrollTrigger) scrollTriggers.push(anim.scrollTrigger);
      });
    }
  }

  // Bind 3D room click & SVG zone links
  window.addEventListener('resize', function () {
    measureStops();
    updateTourProgress();
    if (typeof window.ScrollTrigger !== 'undefined') window.ScrollTrigger.refresh();
  }, { passive: true });

  window.addEventListener('scroll', updateTourProgress, { passive: true });

  document.addEventListener('click', function (e) {
    const link = e.target.closest('a[data-tour-jump]');
    if (!link) return;
    e.preventDefault();
    const slug = link.getAttribute('data-tour-jump');
    scrollToStop(slug);
  });

  window.GreenbackMotion = {
    refresh: function () {
      initLenis();
      if (window.GreenbackTour) {
        window.GreenbackTour.onRoomClick = scrollToStop;
      }
      measureStops();
      activeSlug = '';
      updateTourProgress();
      initTiltCards();
      initScrollAnimations();
    },
    scrollToTopImmediate: function () {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
    },
    scrollToStop: scrollToStop
  };
})();
