/* ==========================================================================
   Greenback Building Management Inc. &mdash; Multi-Page SPA Router & Interactions
   ========================================================================== */

(function () {
  const D = window.GREENBACK_DATA;
  const appEl = document.getElementById("app");

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderFaqSection(eyebrow, title, faqs, bgClass) {
    const items = faqs
      .map(function (item, idx) {
        const isOpen = idx === 0;
        return (
          '<div class="faq-item anim-item' + (isOpen ? " is-open" : "") + '">' +
          '<button type="button" class="faq-trigger" aria-expanded="' + (isOpen ? "true" : "false") + '">' +
          "<span>" + esc(item.q) + "</span>" +
          '<span class="faq-icon" aria-hidden="true"><i class="' + (isOpen ? "ri-subtract-line" : "ri-add-line") + '"></i></span>' +
          "</button>" +
          '<div class="faq-panel"><div class="faq-panel__inner"><p>' + esc(item.a) + "</p></div></div>" +
          "</div>"
        );
      })
      .join("");

    return (
      '<section class="section ' + (bgClass || "section--white") + '">' +
      '<div class="container faq-layout">' +
      '<div class="faq-sticky" data-reveal>' +
      '<span class="eyebrow">' + esc(eyebrow) + "</span>" +
      '<h2 class="section-title">' + esc(title) + "</h2>" +
      "</div>" +
      '<div class="faq-list anim-group">' + items + "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderStepsSection(eyebrow, title, steps, bgClass) {
    const gridClass = steps.length === 4 ? "steps-grid steps-grid--4 anim-group" : "steps-grid anim-group";
    const cards = steps
      .map(function (s) {
        return (
          '<article class="step-card anim-item tilt-card' + (s.featured ? " is-featured" : "") + '">' +
          '<div class="step-badge">' + esc(s.num) + "</div>" +
          "<h3>" + esc(s.title) + "</h3>" +
          "<p>" + esc(s.desc) + "</p>" +
          "</article>"
        );
      })
      .join("");

    return (
      '<section class="section ' + (bgClass || "section--subtle") + '">' +
      '<div class="container">' +
      '<div data-reveal>' +
      '<span class="eyebrow">' + esc(eyebrow) + "</span>" +
      '<h2 class="section-title">' + esc(title) + "</h2>" +
      "</div>" +
      '<div class="' + gridClass + '">' + cards + "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderQuoteFormCard(options) {
    const includePhone = options && options.includePhone;
    const preselectedService = (options && options.preselectedService) || "";

    const serviceOptions = D.services
      .map(function (s) { return s.title; })
      .concat(["Not sure yet"])
      .map(function (opt) {
        const selected = preselectedService === opt ? " selected" : "";
        return '<option value="' + esc(opt) + '"' + selected + ">" + esc(opt) + "</option>";
      })
      .join("");

    const siteTypes = [
      "Commercial office",
      "Industrial plant or camp",
      "Data-centre / controlled site",
      "Property management portfolio",
      "Public / institutional building",
      "Construction / renovation site",
      "Other"
    ]
      .map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + "</option>"; })
      .join("");

    const provinces = [
      "British Columbia"
    ]
      .map(function (p) {
        return '<option value="' + esc(p) + '" selected>' + esc(p) + "</option>";
      })
      .join("");

    return (
      '<div class="quote-card" data-reveal>' +
      '<div class="quote-card__head">' +
      '<h3 class="quote-card__title">Get Your Free Quote Today!</h3>' +
      '<p class="quote-card__sub">Ready to transform your workspace? Fill out our quick and easy form for a complimentary cleaning quote and experience the Greenback difference &mdash; where quality meets reliability.</p>' +
      "</div>" +
      '<form id="quote-form" novalidate>' +
      '<div class="form-grid-2">' +
      '<div class="form-field">' +
      '<label for="q-name">Full Name <span class="req-star">*</span></label>' +
      '<input id="q-name" name="name" type="text" class="form-control" placeholder="Your name" required>' +
      "</div>" +
      '<div class="form-field">' +
      '<label for="q-email">Email <span class="req-star">*</span></label>' +
      '<input id="q-email" name="email" type="email" class="form-control" placeholder="you@company.com" required>' +
      "</div>" +
      "</div>" +
      '<div class="form-grid-2">' +
      (includePhone
        ? '<div class="form-field"><label for="q-phone">Phone Number <span class="opt-hint">(optional)</span></label>' +
          '<input id="q-phone" name="phone" type="tel" class="form-control" placeholder="(250) 204-3721"></div>'
        : "") +
      '<div class="form-field">' +
      '<label for="q-company">Company Name <span class="opt-hint">(optional)</span></label>' +
      '<input id="q-company" name="company" type="text" class="form-control" placeholder="Company Name">' +
      "</div>" +
      "</div>" +
      '<div class="form-grid-2">' +
      '<div class="form-field">' +
      '<label for="q-province">Province <span class="req-star">*</span></label>' +
      '<select id="q-province" name="province" class="form-control" required>' +
      provinces +
      "</select>" +
      "</div>" +
      '<div class="form-field">' +
      '<label for="q-city">City <span class="opt-hint">(optional)</span></label>' +
      '<input id="q-city" name="city" type="text" class="form-control" placeholder="Enter Your City">' +
      "</div>" +
      "</div>" +
      '<div class="form-grid-2">' +
      '<div class="form-field">' +
      '<label for="q-service">Service Type <span class="req-star">*</span></label>' +
      '<select id="q-service" name="service" class="form-control" required>' +
      '<option value="" disabled' + (preselectedService ? "" : " selected") + ">Select a service</option>" +
      serviceOptions +
      "</select>" +
      "</div>" +
      '<div class="form-field">' +
      '<label for="q-home">Site / Facility Type <span class="req-star">*</span></label>' +
      '<select id="q-home" name="homeSize" class="form-control" required>' +
      '<option value="" disabled selected>Select site type</option>' +
      siteTypes +
      "</select>" +
      "</div>" +
      "</div>" +
      '<div class="form-field">' +
      '<label for="q-date">Preferred Walk-Through Date <span class="opt-hint">(optional)</span></label>' +
      '<input id="q-date" name="date" type="date" class="form-control">' +
      "</div>" +
      '<div class="form-field">' +
      '<label for="q-details">Site Details <span class="opt-hint">(optional)</span></label>' +
      '<textarea id="q-details" name="details" maxlength="500" class="form-control" placeholder="Square footage, schedule, PPE or access requirements..."></textarea>' +
      '<span class="char-counter" id="q-counter">0/500</span>' +
      "</div>" +
      '<p class="form-error" id="q-error" hidden></p>' +
      '<button type="submit" class="btn btn-primary magnetic-btn">Request a Quote</button>' +
      "</form>" +
      '<div class="quote-success" id="quote-success" hidden>' +
      '<div class="quote-success__icon"><i class="ri-check-line" aria-hidden="true"></i></div>' +
      "<h3>Quote Request Received</h3>" +
      "<p>Thank you for contacting Greenback Building Management Inc. We will follow up to arrange a site walk-through and send a written scope of work, schedule and price.</p>" +
      '<button type="button" class="btn btn-outline" id="quote-reset">Send Another Request</button>' +
      "</div>" +
      "</div>"
    );
  }

  function renderHome() {
    document.title = "Greenback Building Management Inc. | Facility Maintenance & Janitorial Services";

    const homeServices = D.services.slice(0, 6);
    const servicesHtml = homeServices
      .map(function (s) {
        return (
          '<a href="/services/' + esc(s.slug) + '" data-route="/services/' + esc(s.slug) + '" class="service-card anim-item tilt-card">' +
          '<div class="service-card__media">' +
          '<img src="' + esc(s.image) + '" alt="' + esc(s.imageAlt) + '" loading="lazy" width="800" height="600">' +
          '<div class="service-card__shine"></div>' +
          "</div>" +
          '<div class="service-card__body">' +
          "<div>" +
          '<h3 class="service-card__title">' + esc(s.title) + "</h3>" +
          '<p class="service-card__desc">' + esc(s.shortDesc) + "</p>" +
          "</div>" +
          '<span class="circle-arrow" aria-hidden="true"><i class="ri-arrow-right-up-line"></i></span>' +
          "</div>" +
          "</a>"
        );
      })
      .join("");

    const pillarsHtml = D.differencePillars
      .map(function (p) {
        return (
          '<div class="pillar-card anim-item">' +
          '<div class="icon-circle"><i class="' + esc(p.icon) + '" aria-hidden="true"></i></div>' +
          '<h3 class="pillar-title">' + esc(p.title) + "</h3>" +
          '<p class="pillar-desc">' + esc(p.desc) + "</p>" +
          "</div>"
        );
      })
      .join("");

    return (
      /* 1. Hero Section (Autoplay Background Video + Kinetic Text Effects) */
      '<section class="hero-wrap" id="hero-wrap">' +
      '<div class="hero-card">' +
      '<div class="hero-media">' +
      '<video class="hero-media__video" id="hero-video" autoplay muted loop playsinline preload="auto" poster="/assets/images/hero-poster.jpg" aria-hidden="true">' +
      '<source src="' + (window.innerWidth < 768 ? "/assets/media/hero-bg-mobile.mp4" : "/assets/media/hero-bg.mp4") + '" type="video/mp4">' +
      "</video>" +
      "</div>" +
      '<div class="hero-scrim" id="hero-scrim" aria-hidden="true"></div>' +
      '<div class="hero-ambient" aria-hidden="true">' +
      '<span class="hero-spark hero-spark--1"></span>' +
      '<span class="hero-spark hero-spark--2"></span>' +
      '<span class="hero-spark hero-spark--3"></span>' +
      '<span class="hero-spark hero-spark--4"></span>' +
      "</div>" +
      '<div class="hero-content" id="hero-content">' +
      '<span class="eyebrow eyebrow--hero hero-anim"><span class="hero-eyebrow-dot" aria-hidden="true"></span>PROUDLY SERVING COMMUNITIES ACROSS BRITISH COLUMBIA</span>' +
      '<h1 class="hero-title" id="hero-title">' +
      '<span class="hero-word-mask"><span class="hero-word">Supervised</span></span> ' +
      '<span class="hero-word-mask"><span class="hero-word">Crews.</span></span><br>' +
      '<span class="hero-word-mask"><span class="hero-word hero-title-accent">Safe</span></span> ' +
      '<span class="hero-word-mask"><span class="hero-word hero-title-accent">Sites.</span></span>' +
      "</h1>" +
      '<button type="button" class="hero-ticker hero-anim" id="hero-ticker-btn" data-target-slug="industrial-commercial-sites" aria-label="Jump to highlighted service">' +
      '<span class="hero-ticker__label">Specializing in</span>' +
      '<span class="hero-ticker__viewport"><span class="hero-ticker__word is-active" id="hero-rotating-text">Data Center Cleaning &amp; Support</span></span>' +
      '<i class="ri-arrow-right-up-line hero-ticker__arrow" aria-hidden="true"></i>' +
      "</button>" +
      '<p class="hero-subtitle hero-anim">Facility maintenance, janitorial services and construction cleaning &mdash; with one point of contact.</p>' +
      '<div class="hero-ctas hero-anim">' +
      '<a href="#quote" class="btn btn-primary magnetic-btn" data-scroll-target="quote">Quote Request <i class="ri-arrow-right-line" aria-hidden="true"></i></a>' +
      '<a href="#services" class="btn btn-glass" data-scroll-target="services">Explore Services</a>' +
      "</div>" +
      "</div>" +
      '<div class="hero-badges" id="hero-badges">' +
      '<div class="hero-badge"><span class="hero-badge__icon"><i class="ri-team-line" aria-hidden="true"></i></span><span>Supervised Crews</span></div>' +
      '<div class="hero-badge"><span class="hero-badge__icon"><i class="ri-shield-check-line" aria-hidden="true"></i></span><span>One Point of Contact</span></div>' +
      "</div>" +
      "</div>" +
      "</section>" +
      '<div class="mobile-trust-strip" aria-hidden="true">' +
      '<div class="hero-badge"><span class="hero-badge__icon"><i class="ri-team-line" aria-hidden="true"></i></span><span>Supervised Crews</span></div>' +
      '<div class="hero-badge"><span class="hero-badge__icon"><i class="ri-shield-check-line" aria-hidden="true"></i></span><span>One Point of Contact</span></div>' +
      "</div>" +

      /* 1b. Credibility Stats Strip */
      '<section class="stats-strip-wrap" aria-label="Greenback key figures">' +
      '<div class="container">' +
      '<div class="stats-strip">' +
      '<div class="stats-strip__glow" aria-hidden="true"></div>' +
      '<div class="stats-strip__grid anim-group">' +
      '<div class="stat-item anim-item">' +
      '<span class="stat-item__icon"><i class="ri-award-line" aria-hidden="true"></i></span>' +
      '<div class="stat-item__num"><span class="stat-count" data-target="30">30</span><span>+</span></div>' +
      '<div class="stat-item__label">Years of Experience</div>' +
      "</div>" +
      '<div class="stat-item anim-item">' +
      '<span class="stat-item__icon"><i class="ri-team-line" aria-hidden="true"></i></span>' +
      '<div class="stat-item__num"><span class="stat-count" data-target="50">50</span><span>+</span></div>' +
      '<div class="stat-item__label">Employees</div>' +
      "</div>" +
      '<div class="stat-item anim-item">' +
      '<span class="stat-item__icon"><i class="ri-emotion-happy-line" aria-hidden="true"></i></span>' +
      '<div class="stat-item__num"><span class="stat-count" data-target="30">30</span><span>+</span></div>' +
      '<div class="stat-item__label">Happy Clients</div>' +
      "</div>" +
      '<div class="stat-item anim-item">' +
      '<span class="stat-item__icon"><i class="ri-building-4-line" aria-hidden="true"></i></span>' +
      '<div class="stat-item__num"><span class="stat-count" data-target="4">4</span><span>+</span></div>' +
      '<div class="stat-item__label">Industries Served</div>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>" +

      /* 2. Services Showcase (Featured 6 Greenback Services) */
      '<section id="services" class="section section--white">' +
      '<div class="container">' +
      '<div class="section-head-split" data-reveal>' +
      "<div>" +
      '<span class="eyebrow">WHAT WE DO</span>' +
      '<h2 class="section-title">' + D.services.length + ' Services. One Contractor.<br>One Point of Contact.</h2>' +
      '<p class="section-subtitle">From commercial, office, retail, and residential cleaning to carpet care, strip &amp; wax, pressure washing, and industrial sites.</p>' +
      "</div>" +
      '<a href="#quote" class="text-link" data-scroll-target="quote">Request a quote <i class="ri-arrow-right-up-line" aria-hidden="true"></i></a>' +
      "</div>" +
      '<p class="mobile-swipe-hint" aria-hidden="true"><i class="ri-arrow-left-right-line"></i> Swipe to browse featured services</p>' +
      '<div class="services-grid anim-group" id="services-grid">' + servicesHtml + "</div>" +
      '<div class="carousel-dots" id="services-dots" aria-hidden="true">' +
      homeServices.map(function (_, idx) {
        return '<button type="button" class="carousel-dot' + (idx === 0 ? " is-active" : "") + '" data-dot-index="' + idx + '" aria-label="Show service ' + (idx + 1) + '"></button>';
      }).join("") +
      "</div>" +
      '<div style="text-align:center;margin-top:36px" data-reveal>' +
      '<a href="/services" data-route="/services" class="btn btn-outline magnetic-btn">View All ' + D.services.length + ' Services <i class="ri-arrow-right-line" aria-hidden="true"></i></a>' +
      "</div>" +
      "</div>" +
      "</section>" +

      /* 3. Why Greenback */
      '<section id="why-us" class="section section--subtle">' +
      '<div class="container difference-grid">' +
      '<div class="difference-photo" data-reveal>' +
      '<img src="/assets/images/difference-team.jpg" alt="Greenback crew member maintaining spotless interior fixtures" loading="lazy" width="768" height="1024">' +
      "</div>" +
      "<div>" +
      '<div data-reveal>' +
      '<span class="eyebrow">WHY GREENBACK</span>' +
      '<h2 class="section-title">Every Zone, One Point of Contact.</h2>' +
      '<p class="section-subtitle">Supervised crews that show up, follow site safety rules, hold their rotations and report back to you regularly.</p>' +
      "</div>" +
      '<div class="pillars-grid anim-group">' + pillarsHtml + "</div>" +
      "</div>" +
      "</div>" +
      "</section>" +

      /* 4. Before / After Slider Grid (2x2) */
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div class="centered-head" data-reveal>' +
      '<span class="eyebrow">RECENT WORK</span>' +
      '<h2 class="section-title">Results You Can See. Standards You Can Trust.</h2>' +
      '<p class="section-subtitle">Drag each slider across our core cleaning environments — from common areas and construction handovers to industrial sites and exterior entrances.</p>' +
      "</div>" +
      '<div class="ba-grid">' +
      (D.beforeAfterItems || []).map(function (item) {
        return '<article class="ba-card" data-reveal>' +
          '<div class="ba-slider" data-ba-slider="' + esc(item.id) + '">' +
          '<div class="ba-layer ba-layer--after"><img src="' + item.afterImg + '" alt="' + esc(item.afterAlt) + '" width="1280" height="720" loading="lazy"></div>' +
          '<div class="ba-layer ba-layer--before"><img src="' + item.beforeImg + '" alt="' + esc(item.beforeAlt) + '" width="1280" height="720" loading="lazy"></div>' +
          '<span class="ba-tag ba-tag--before">BEFORE</span>' +
          '<span class="ba-tag ba-tag--after">AFTER</span>' +
          '<div class="ba-divider" aria-hidden="true"></div>' +
          '<button type="button" class="ba-handle" role="slider" aria-label="Before and after comparison for ' + esc(item.title) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">' +
          '<i class="ri-arrow-left-s-line" aria-hidden="true"></i><i class="ri-arrow-right-s-line" aria-hidden="true"></i>' +
          "</button>" +
          "</div>" +
          '<div class="ba-card__body">' +
          '<span class="ba-card__eyebrow">' + esc(item.eyebrow) + "</span>" +
          '<h3 class="ba-card__title">' + esc(item.title) + "</h3>" +
          '<p class="ba-card__desc">' + esc(item.desc) + "</p>" +
          "</div>" +
          "</article>";
      }).join("") +
      "</div>" +
      '<p class="ba-hint" aria-hidden="true"><i class="ri-drag-move-2-line"></i> Drag any slider left or right to compare</p>' +
      "</div>" +
      "</section>" +

      /* 5. How a Contract Starts */
      renderStepsSection("HOW A CONTRACT STARTS", "From Walk-Through to Handover.", D.howItWorks, "section--subtle") +

      /* 6. FAQ */
      renderFaqSection("QUESTIONS WE HEAR", "Clear Answers Before We Start.", D.homeFaqs, "section--white") +

      /* 7. Quote Section */
      '<section id="quote" class="section section--ice">' +
      '<div class="container quote-grid">' +
      '<div data-reveal>' +
      '<span class="eyebrow">QUOTE REQUEST</span>' +
      '<h2 class="section-title">Tell Us About Your Site.</h2>' +
      '<p class="section-subtitle">We visit your building, measure the space and send a clear written scope of work, schedule and price.</p>' +
      '<ul class="checklist">' +
      '<li><span class="check-badge"><i class="ri-phone-line" aria-hidden="true"></i></span><span><strong>' + esc(D.company.phone) + '</strong><a href="' + esc(D.company.whatsappUrl) + '" class="wa-inline-link" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"><i class="ri-whatsapp-fill" aria-hidden="true"></i></a></span></li>' +
      '<li><span class="check-badge"><i class="ri-mail-line" aria-hidden="true"></i></span><span>' + esc(D.company.email) + "</span></li>" +
      '<li><span class="check-badge"><i class="ri-map-pin-line" aria-hidden="true"></i></span><span>' + esc(D.company.addressLine1) + ", " + esc(D.company.addressLine2) + "</span></li>" +
      '<li><span class="check-badge"><i class="ri-check-line" aria-hidden="true"></i></span><span>Serving ' + esc(D.company.serviceArea) + "</span></li>" +
      "</ul>" +
      '<div class="quote-map-card">' +
      '<a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(D.company.addressLine1 + ", " + D.company.addressLine2) + '" target="_blank" rel="noopener noreferrer" class="quote-map-link">Open in Maps <i class="ri-external-link-line" aria-hidden="true"></i></a>' +
      '<iframe class="quote-map-frame" title="Greenback Building Management Inc. Location Map" src="https://maps.google.com/maps?q=' + encodeURIComponent(D.company.addressLine1 + ", " + D.company.addressLine2) + '&t=&z=14&ie=UTF8&iwloc=&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>' +
      "</div>" +
      "</div>" +
      renderQuoteFormCard({ includePhone: true }) +
      "</div>" +
      "</section>"
    );
  }

  function renderServicesPage() {
    document.title = "Services | Greenback Building Management Inc.";

    const splits = D.services
      .map(function (s, idx) {
        const bg = idx % 2 === 0 ? "section--white" : "section--subtle";
        const flip = idx % 2 === 1 ? " service-split--flip" : "";
        const bullets = s.bullets
          .map(function (b) {
            return '<li><i class="ri-check-line" aria-hidden="true"></i><span>' + esc(b) + "</span></li>";
          })
          .join("");

        return (
          '<section class="section ' + bg + '">' +
          '<div class="container service-split' + flip + '">' +
          '<div class="service-split__media" data-reveal><img src="' + esc(s.image) + '" alt="' + esc(s.imageAlt) + '" loading="lazy"></div>' +
          "<div data-reveal>" +
          '<span class="eyebrow">' + esc(s.eyebrow) + "</span>" +
          '<h2 class="section-title">' + esc(s.sectionTitle) + "</h2>" +
          '<p class="section-subtitle">' + esc(s.sectionDesc) + "</p>" +
          '<ul class="bullet-list">' + bullets + "</ul>" +
          '<a href="/services/' + esc(s.slug) + '" data-route="/services/' + esc(s.slug) + '" class="btn btn-primary magnetic-btn">' + esc(s.ctaLabel) + ' <i class="ri-arrow-right-line" aria-hidden="true"></i></a>' +
          "</div>" +
          "</div>" +
          "</section>"
        );
      })
      .join("");

    return (
      '<section class="subpage-hero">' +
      '<div class="container">' +
      '<span class="eyebrow hero-anim">OUR SERVICES</span>' +
      '<h1 class="subpage-title hero-anim">13 Services, One Contractor, One Point of Contact.</h1>' +
      '<p class="section-subtitle hero-anim">Commercial, office, retail, residential, carpet care, pressure washing, strip &amp; wax, construction cleanup, industrial sites, and lawn &amp; greenery management.</p>' +
      '<div class="hero-ctas hero-anim" style="margin-top:28px">' +
      '<a href="/contact" data-route="/contact" class="btn btn-primary magnetic-btn">Request a Quote <i class="ri-arrow-right-line" aria-hidden="true"></i></a>' +
      '<a href="#services-list" class="btn btn-outline" data-scroll-target="services-list">View All 13 Services</a>' +
      "</div>" +
      "</div>" +
      "</section>" +
      '<div id="services-list">' + splits + "</div>" +
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div class="cta-banner" data-reveal>' +
      "<h2>Ready for a Site Walk-Through?</h2>" +
      "<p>Tell us about your building or project and we will send a written scope of work, schedule and price.</p>" +
      '<div class="cta-banner__actions">' +
      '<a href="/contact" data-route="/contact" class="btn btn-primary magnetic-btn">Request a Quote <i class="ri-arrow-right-line" aria-hidden="true"></i></a>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderServiceDetail(slug) {
    const aliasMap = {
      "janitorial-services": "commercial-cleaning",
      "building-maintenance": "facility-maintenance",
      "facility-management": "facility-maintenance"
    };
    const resolvedSlug = aliasMap[slug] || slug;
    const s = D.services.find(function (item) { return item.slug === resolvedSlug; }) || D.services[0];
    document.title = s.title + " | Greenback Building Management Inc.";

    const included = s.includedCards
      .map(function (c) {
        return (
          '<article class="info-card anim-item">' +
          '<div class="icon-circle"><i class="' + esc(c.icon) + '" aria-hidden="true"></i></div>' +
          "<h3>" + esc(c.title) + "</h3>" +
          "<p>" + esc(c.desc) + "</p>" +
          "</article>"
        );
      })
      .join("");

    const fit = s.fitCards
      .map(function (c) {
        return (
          '<article class="info-card anim-item">' +
          "<h3>" + esc(c.title) + "</h3>" +
          "<p>" + esc(c.desc) + "</p>" +
          "</article>"
        );
      })
      .join("");

    return (
      '<section class="subpage-hero">' +
      '<div class="container service-split">' +
      "<div>" +
      '<div class="breadcrumb hero-anim"><a href="/" data-route="/">Home</a> <span>/</span> <a href="/services" data-route="/services">Services</a> <span>/</span> <span>' + esc(s.title) + "</span></div>" +
      '<h1 class="subpage-title hero-anim">' + esc(s.title) + "</h1>" +
      '<p class="section-subtitle hero-anim">' + esc(s.heroSubtitle) + "</p>" +
      '<div class="hero-ctas hero-anim" style="margin-top:28px">' +
      '<a href="/contact" data-route="/contact" class="btn btn-primary magnetic-btn">Request a Quote <i class="ri-arrow-right-line" aria-hidden="true"></i></a>' +
      "</div>" +
      "</div>" +
      '<div class="service-split__media hero-anim"><img src="' + esc(s.image) + '" alt="' + esc(s.imageAlt) + '"></div>' +
      "</div>" +
      "</section>" +
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div data-reveal><span class="eyebrow">WHAT\'S INCLUDED</span><h2 class="section-title">Scope &amp; Supervision.</h2><p class="section-subtitle">' + esc(s.includedIntro) + "</p></div>" +
      '<div class="cards-2 anim-group">' + included + "</div>" +
      "</div>" +
      "</section>" +
      '<section class="section section--subtle">' +
      '<div class="container">' +
      '<div data-reveal><span class="eyebrow">WHERE IT FITS</span><h2 class="section-title">Sites We Support.</h2></div>' +
      '<div class="cards-3 anim-group">' + fit + "</div>" +
      "</div>" +
      "</section>" +
      renderStepsSection("HOW A CONTRACT STARTS", "Simple from Walk-Through to Handover.", D.howItWorks, "section--white") +
      renderFaqSection("SERVICE FAQ", "Questions About This Service.", s.faqs, "section--subtle") +
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div class="cta-banner" data-reveal>' +
      "<h2>Tell Us About Your Site.</h2>" +
      "<p>Call (250) 204-3721 or request a written scope of work, schedule and price.</p>" +
      '<div class="cta-banner__actions">' +
      '<a href="/contact" data-route="/contact" class="btn btn-primary magnetic-btn">Quote Request <i class="ri-arrow-right-line" aria-hidden="true"></i></a>' +
      '<a href="/services" data-route="/services" class="btn btn-outline">All 6 Services</a>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderIndustriesPage() {
    document.title = "Industries | Greenback Building Management Inc.";

    const cards = D.industries
      .map(function (ind, idx) {
        return (
          '<article class="compare-card anim-item">' +
          '<div class="step-badge" style="margin-bottom:4px">0' + (idx + 1) + "</div>" +
          '<h3 style="margin:0;font-size:22px;font-weight:500">' + esc(ind.title) + "</h3>" +
          '<p style="margin:0;color:var(--fg-600);font-size:15px">' + esc(ind.desc) + "</p>" +
          '<div class="compare-row" style="margin-top:auto"><span>Services that fit</span><strong>' + esc(ind.services) + "</strong></div>" +
          "</article>"
        );
      })
      .join("");

    return (
      '<section class="subpage-hero">' +
      '<div class="container">' +
      '<span class="eyebrow hero-anim">INDUSTRIES</span>' +
      '<h1 class="subpage-title hero-anim">The Sites We Clean, and What Each One Needs.</h1>' +
      '<p class="section-subtitle hero-anim">Commercial offices, industrial plants and camps, data centres, property management portfolios, and public buildings across northern BC.</p>' +
      "</div>" +
      "</section>" +
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div class="cards-3 anim-group">' + cards + "</div>" +
      "</div>" +
      "</section>" +
      '<section class="section section--subtle">' +
      '<div class="container">' +
      '<div class="cta-banner" data-reveal>' +
      "<h2>Need a Quote for Your Site?</h2>" +
      "<p>We visit your building, measure the space and send a clear written scope of work, schedule and price.</p>" +
      '<div class="cta-banner__actions">' +
      '<a href="/contact" data-route="/contact" class="btn btn-primary magnetic-btn">Request a Quote <i class="ri-arrow-right-line" aria-hidden="true"></i></a>' +
      '<a href="/services" data-route="/services" class="btn btn-outline">Explore Services</a>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderAboutPage() {
    document.title = "About Us | Greenback Building Management Inc.";

    const greenbackOverview = [
      {
        num: "01",
        title: "About Greenback",
        desc: "Greenback Building Management Inc. delivers commercial cleaning, building maintenance, construction cleanup, and facility management under one accountable roof."
      },
      {
        num: "02",
        title: "The Greenback Standard",
        desc: "Every Greenback crew is trained, supervised, and supported with regular site inspections, clear scopes of work, and one direct point of contact."
      },
      {
        num: "03",
        title: "Serving British Columbia",
        desc: "Headquartered in Prince George, BC, Greenback supports offices, retail plazas, residential properties, and industrial sites across British Columbia."
      }
    ]
      .map(function (item) {
        return (
          '<article class="step-card anim-item">' +
          '<div class="step-badge">' + esc(item.num) + "</div>" +
          "<h3>" + esc(item.title) + "</h3>" +
          "<p>" + esc(item.desc) + "</p>" +
          "</article>"
        );
      })
      .join("");

    return (
      '<section class="subpage-hero">' +
      '<div class="container">' +
      '<span class="eyebrow hero-anim">ABOUT GREENBACK BUILDING MANAGEMENT INC.</span>' +
      '<h1 class="subpage-title hero-anim">Built on Trust, Experience &amp; Accountability.</h1>' +
      '<p class="section-subtitle hero-anim">Greenback Building Management Inc. is a British Columbia building management, janitorial, and facility maintenance company headquartered in Prince George, BC &mdash; serving clients across British Columbia.</p>' +
      "</div>" +
      "</section>" +
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div data-reveal><span class="eyebrow">WHO GREENBACK IS</span><h2 class="section-title">Greenback Building Management Inc.</h2></div>' +
      '<div class="cards-3 anim-group">' + greenbackOverview + "</div>" +
      "</div>" +
      "</section>" +
      '<section class="section section--subtle">' +
      '<div class="container founder-grid">' +
      '<div class="founder-media" data-reveal>' +
      '<div class="founder-heritage-card">' +
      '<img src="/assets/logos/Greenback_Reversed_FullColour_on_Dark.svg" alt="Greenback Building Management Inc." class="founder-heritage-card__logo" width="210" height="66">' +
      '<div class="founder-heritage-card__stat">30+ Years</div>' +
      '<div class="founder-heritage-card__sub">Building Management, Janitorial &amp; Facility Leadership Across Canada</div>' +
      '<ul class="founder-heritage-card__list">' +
      '<li><i class="ri-award-line" aria-hidden="true"></i><span>30+ years of hands-on industry experience</span></li>' +
      '<li><i class="ri-team-line" aria-hidden="true"></i><span>People-first, supervised crew culture</span></li>' +
      '<li><i class="ri-map-pin-line" aria-hidden="true"></i><span>Headquartered in Prince George, BC</span></li>' +
      "</ul>" +
      "</div>" +
      '<div class="founder-quote-card">' +
      '<p class="founder-quote-card__text">&ldquo;Over 30 years of experience. One vision. A commitment to excellence that continues to grow.&rdquo;</p>' +
      '<span class="founder-quote-card__attr">&mdash; Kathleen Mitchell, Founder</span>' +
      "</div>" +
      "</div>" +
      '<div class="founder-story" data-reveal>' +
      '<span class="eyebrow">OUR FOUNDER &mdash; KATHLEEN MITCHELL</span>' +
      '<h2 class="section-title">Built on Experience. Driven by Excellence. Committed to People.</h2>' +
      '<p>Behind every successful company is a vision, a passion, and a commitment to doing things right. For Greenback Building Management Inc., that vision comes from our founder, <strong>Kathleen Mitchell</strong>, whose career spans more than 30 years of hands-on experience in the building management, janitorial, and facility services industry across various regions of Canada.</p>' +
      '<p>Throughout her career, Kathleen has worked in diverse environments, taking on responsibilities that go far beyond day-to-day operations. From managing cleaning teams and overseeing facility operations to coordinating complex projects, maintaining service standards, and building strong client relationships, she has developed a deep understanding of what it takes to deliver reliable, professional, and consistent services.</p>' +
      '<p>Her journey has been shaped by dedication, practical knowledge, and an unwavering belief that exceptional service begins with people. Having worked with different teams, industries, and facilities across Canada, Kathleen understands that every workplace has unique needs and that success comes from combining experience, accountability, teamwork, and attention to detail.</p>' +
      '<p class="founder-highlight">With this philosophy, Kathleen established Greenback Building Management Inc. with a clear purpose: <strong>to build a company that clients can trust, employees can grow with, and communities can rely on.</strong></p>' +
      '<p>Today, her experience and leadership continue to shape the company&rsquo;s culture and direction. At Greenback, we believe that maintaining a clean, safe, and well-managed environment is more than just a service &mdash; it is a responsibility. Every project is an opportunity to demonstrate our commitment to quality, professionalism, and customer satisfaction.</p>' +
      '<p><strong>Kathleen&rsquo;s vision remains at the heart of everything we do: delivering dependable services, empowering our people, and building lasting relationships through trust and excellence.</strong></p>' +
      "</div>" +
      "</div>" +
      "</section>" +
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div class="cta-banner" data-reveal>' +
      "<h2>Partner With Greenback Building Management Inc.</h2>" +
      "<p>Call " + esc(D.company.phone) + " or request a site walk-through online &mdash; serving British Columbia.</p>" +
      '<div class="cta-banner__actions">' +
      '<a href="/services" data-route="/services" class="btn btn-primary magnetic-btn">Explore Services <i class="ri-arrow-right-line" aria-hidden="true"></i></a>' +
      '<a href="/contact" data-route="/contact" class="btn btn-outline">Contact Us</a>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderCareersPage() {
    document.title = "Careers | Greenback Building Management Inc.";

    const perksHtml = D.careers.perks
      .map(function (p) {
        return (
          '<div class="pillar-card anim-item">' +
          '<div class="icon-circle"><i class="' + esc(p.icon) + '" aria-hidden="true"></i></div>' +
          '<h3 class="pillar-title">' + esc(p.title) + "</h3>" +
          '<p class="pillar-desc">' + esc(p.desc) + "</p>" +
          "</div>"
        );
      })
      .join("");

    const submissionEmails = Array.isArray(D.company.submissionEmails) && D.company.submissionEmails.length
      ? D.company.submissionEmails
      : [D.company.email, D.company.inquiryEmail, "sachinprince25@gmail.com"];
    const allMailtoTo = submissionEmails.join(",");

    const rolesHtml = D.careers.roles
      .map(function (r) {
        const bullets = r.bullets
          .map(function (b) { return '<li><i class="ri-check-line" aria-hidden="true"></i><span>' + esc(b) + "</span></li>"; })
          .join("");
        const mailto = "mailto:" + allMailtoTo + "?subject=" + encodeURIComponent("Career Application: " + r.title);
        return (
          '<article class="career-card anim-item">' +
          '<div class="career-card__head">' +
          '<span class="career-badge">' + esc(r.type) + "</span>" +
          '<span class="career-location"><i class="ri-map-pin-line" aria-hidden="true"></i> ' + esc(r.location) + "</span>" +
          "</div>" +
          '<h3 class="career-card__title">' + esc(r.title) + "</h3>" +
          '<p class="career-card__desc">' + esc(r.desc) + "</p>" +
          '<ul class="bullet-list career-card__list">' + bullets + "</ul>" +
          '<div class="career-card__actions">' +
          '<button type="button" class="btn btn-primary btn-sm magnetic-btn js-apply-role" data-role-title="' + esc(r.title) + '">Submit CV Online <i class="ri-upload-cloud-2-line" aria-hidden="true"></i></button>' +
          '<a href="' + mailto + '" class="btn btn-outline btn-sm">Apply via Email</a>' +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    const roleOptions = D.careers.roles
      .map(function (r) {
        return '<option value="' + esc(r.title) + '">' + esc(r.title) + " (" + esc(r.location) + ")</option>";
      })
      .join("") +
      '<option value="General Application">General Application</option>';

    return (
      '<section class="subpage-hero">' +
      '<div class="container">' +
      '<span class="eyebrow hero-anim">CAREERS AT GREENBACK</span>' +
      '<h1 class="subpage-title hero-anim">Build a Career With Supervised, Safety-First Crews.</h1>' +
      '<p class="section-subtitle hero-anim">Join reliable commercial, industrial, and construction cleaning teams across Prince George and northern BC.</p>' +
      "</div>" +
      "</section>" +
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div class="section-head" data-reveal><span class="eyebrow">WHY WORK WITH US</span><h2 class="section-title">What You Can Expect on Every Shift.</h2></div>' +
      '<div class="pillars-grid anim-group">' + perksHtml + "</div>" +
      "</div>" +
      "</section>" +
      '<section class="section section--subtle">' +
      '<div class="container">' +
      '<div class="section-head" data-reveal><span class="eyebrow">OPEN POSITIONS</span><h2 class="section-title">Current Opportunities in Northern BC.</h2></div>' +
      '<div class="careers-grid anim-group">' + rolesHtml + "</div>" +
      "</div>" +
      "</section>" +
      '<section id="career-apply" class="section section--ice">' +
      '<div class="container quote-grid">' +
      '<div class="quote-copy" data-reveal>' +
      '<span class="eyebrow">SUBMIT YOUR CV</span>' +
      '<h2 class="section-title">Apply With Your Resume.</h2>' +
      '<p class="section-subtitle">Upload your CV directly below and your application will be routed to our management and HR team.</p>' +
      '<div class="quote-benefits">' +
      '<div class="quote-benefit"><i class="ri-check-line" aria-hidden="true"></i><span>PDF, DOC, or DOCX resumes accepted (up to 5 MB)</span></div>' +
      '<div class="quote-benefit"><i class="ri-check-line" aria-hidden="true"></i><span>Reviewed by Greenback operations &amp; hiring leads</span></div>' +
      '<div class="quote-benefit"><i class="ri-check-line" aria-hidden="true"></i><span>Full-time, part-time, and shift rotations across BC</span></div>' +
      "</div>" +
      "</div>" +
      '<div class="quote-card" data-reveal>' +
      '<div id="career-success" class="quote-success" hidden>' +
      '<div class="quote-success__icon"><i class="ri-check-line" aria-hidden="true"></i></div>' +
      "<h3>CV &amp; Application Received</h3>" +
      "<p>Thank you for applying to Greenback Building Management Inc. Our hiring team has received your CV and will reach out if your experience matches an open rotation.</p>" +
      '<button type="button" class="btn btn-outline" id="career-reset-btn">Submit Another Application</button>' +
      "</div>" +
      '<form id="career-form" novalidate>' +
      '<div class="form-grid">' +
      '<div class="field"><label for="c-name">Full Name *</label><input type="text" id="c-name" name="name" required placeholder="Alex Rivera"></div>' +
      '<div class="field"><label for="c-email">Email Address *</label><input type="email" id="c-email" name="email" required placeholder="alex@example.com"></div>' +
      '<div class="field"><label for="c-phone">Phone Number *</label><input type="tel" id="c-phone" name="phone" required placeholder="(250) 555-0192"></div>' +
      '<div class="field"><label for="c-position">Position Applying For *</label><select id="c-position" name="position" required>' + roleOptions + "</select></div>" +
      "</div>" +
      '<div class="field" style="margin-top:16px">' +
      '<label for="c-cv">Upload CV / Resume (PDF, DOC, DOCX &mdash; Max 5 MB) *</label>' +
      '<input type="file" id="c-cv" name="cv" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required>' +
      "</div>" +
      '<div class="field" style="margin-top:16px">' +
      '<label for="c-notes">Experience / Availability (Optional)</label>' +
      '<textarea id="c-notes" name="notes" rows="4" maxlength="600" placeholder="Share relevant cleaning, industrial, or site safety certifications (WHMIS, Fall Protection, etc.) and availability..."></textarea>' +
      "</div>" +
      '<p id="career-error" class="form-error" role="alert" hidden></p>' +
      '<button type="submit" class="btn btn-primary btn-full magnetic-btn" style="margin-top:20px">Submit Application &amp; CV <i class="ri-arrow-right-line" aria-hidden="true"></i></button>' +
      "</form>" +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderGalleryPage() {
    document.title = "Gallery | Greenback Building Management Inc.";
    const categories = ["All", "Commercial", "Industrial", "Construction", "Transformations"];

    const filterBtns = categories
      .map(function (cat, idx) {
        return '<button type="button" class="gallery-filter-btn' + (idx === 0 ? " is-active" : "") + '" data-gallery-filter="' + esc(cat) + '">' + esc(cat) + "</button>";
      })
      .join("");

    const itemsHtml = D.gallery
      .map(function (item) {
        return (
          '<figure class="gallery-card anim-item" data-gallery-category="' + esc(item.category) + '">' +
          '<div class="gallery-card__media">' +
          '<img src="' + esc(item.src) + '" alt="' + esc(item.title) + '" loading="lazy">' +
          '<span class="gallery-card__tag">' + esc(item.category) + "</span>" +
          "</div>" +
          '<figcaption class="gallery-card__body">' +
          '<h3 class="gallery-card__title">' + esc(item.title) + "</h3>" +
          '<p class="gallery-card__caption">' + esc(item.caption) + "</p>" +
          "</figcaption>" +
          "</figure>"
        );
      })
      .join("");

    return (
      '<section class="subpage-hero">' +
      '<div class="container">' +
      '<span class="eyebrow hero-anim">PROJECT GALLERY</span>' +
      '<h1 class="subpage-title hero-anim">Our Crews &amp; Facilities in Action.</h1>' +
      '<p class="section-subtitle hero-anim">From daily commercial janitorial and building maintenance to rough construction cleans and industrial floor care.</p>' +
      "</div>" +
      "</section>" +
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div class="gallery-filters" id="gallery-filters" role="group" aria-label="Filter gallery by category">' + filterBtns + "</div>" +
      '<div class="gallery-grid anim-group" id="gallery-grid">' + itemsHtml + "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderBlogsPage() {
    document.title = "Blogs | Greenback Building Management Inc.";

    const postsHtml = D.blogs
      .map(function (post, idx) {
        return (
          '<article class="blog-card anim-item">' +
          '<div class="blog-card__meta">' +
          '<span class="career-badge">' + esc(post.category) + "</span>" +
          '<span>' + esc(post.date) + " &middot; " + esc(post.readTime) + "</span>" +
          "</div>" +
          '<h3 class="blog-card__title">' + esc(post.title) + "</h3>" +
          '<p class="blog-card__excerpt">' + esc(post.excerpt) + "</p>" +
          '<div class="blog-card__full" id="blog-full-' + idx + '" hidden><p>' + esc(post.body) + "</p></div>" +
          '<button type="button" class="text-link blog-toggle-btn" data-blog-target="blog-full-' + idx + '" aria-expanded="false">Read Article <i class="ri-arrow-down-s-line" aria-hidden="true"></i></button>' +
          "</article>"
        );
      })
      .join("");

    return (
      '<section class="subpage-hero">' +
      '<div class="container">' +
      '<span class="eyebrow hero-anim">INSIGHTS &amp; BLOGS</span>' +
      '<h1 class="subpage-title hero-anim">Practical Guides for Facility &amp; Site Managers.</h1>' +
      '<p class="section-subtitle hero-anim">Field notes on construction cleaning, controlled environments, winter maintenance, and crew supervision in northern BC.</p>' +
      "</div>" +
      "</section>" +
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div class="blogs-grid anim-group">' + postsHtml + "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderContactPage() {
    document.title = "Contact Us | Greenback Building Management Inc.";

    const contactSteps = [
      { icon: "ri-send-plane-fill", title: "Step 1", desc: "Submit Quote Request." },
      { icon: "ri-chat-3-fill", title: "Step 2", desc: "Your local Greenback Associate will be in touch with you." },
      { icon: "ri-file-text-fill", title: "Step 3", desc: "Review your quotation" },
      { icon: "ri-thumb-up-fill", title: "Step 4", desc: "Approve the quote and enjoy a cleaner space in no time" }
    ];

    const stepsHtml = contactSteps
      .map(function (st) {
        return (
          '<div class="contact-step-item anim-item">' +
          '<div class="contact-step-icon"><i class="' + esc(st.icon) + '" aria-hidden="true"></i></div>' +
          '<div class="contact-step-body">' +
          '<h3>' + esc(st.title) + "</h3>" +
          "<p>" + esc(st.desc) + "</p>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    return (
      '<section class="contact-hero-banner">' +
      '<div class="container">' +
      '<h1 class="contact-hero-banner__title hero-anim">Contact Us</h1>' +
      '<div class="contact-hero-banner__crumb hero-anim"><a href="/" data-route="/">HOME</a> <span aria-hidden="true">&bull; &bull;</span> <span>CONTACT US</span></div>' +
      "</div>" +
      "</section>" +
      '<section id="quote" class="section section--white">' +
      '<div class="container contact-steps-grid">' +
      renderQuoteFormCard({ includePhone: true }) +
      '<div class="contact-steps anim-group">' +
      stepsHtml +
      '<div class="contact-step-item contact-step-item--urgent anim-item">' +
      '<div class="contact-step-icon"><i class="ri-phone-fill" aria-hidden="true"></i></div>' +
      '<div class="contact-step-body">' +
      "<h3>In a hurry? Call us now</h3>" +
      '<p>Phone: <a href="' + esc(D.company.phoneHref) + '">' + esc(D.company.phone) + '</a> <a href="' + esc(D.company.whatsappUrl) + '" class="wa-inline-link" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"><i class="ri-whatsapp-fill" aria-hidden="true"></i></a></p>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>" +
      renderFaqSection("BEFORE YOU ASK", "Helpful Answers.", D.contactFaqs, "section--subtle")
    );
  }

  function initBeforeAfterSlider() {
    const sliders = Array.prototype.slice.call(document.querySelectorAll(".ba-slider"));
    sliders.forEach(function (slider) {
      const handle = slider.querySelector(".ba-handle");
      if (!handle) return;

      let pct = 50;
      let dragging = false;

      function setPosition(nextPct) {
        pct = Math.max(4, Math.min(96, nextPct));
        slider.style.setProperty("--split", pct.toFixed(2) + "%");
        handle.setAttribute("aria-valuenow", String(Math.round(pct)));
      }

      function updateFromClientX(clientX) {
        const rect = slider.getBoundingClientRect();
        if (!rect.width) return;
        setPosition(((clientX - rect.left) / rect.width) * 100);
      }

      slider.addEventListener("pointerdown", function (e) {
        dragging = true;
        if (slider.setPointerCapture) {
          try { slider.setPointerCapture(e.pointerId); } catch (_) {}
        }
        updateFromClientX(e.clientX);
      });

      slider.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        updateFromClientX(e.clientX);
      });

      slider.addEventListener("pointerup", function () { dragging = false; });
      slider.addEventListener("pointercancel", function () { dragging = false; });

      handle.addEventListener("keydown", function (e) {
        const step = e.shiftKey ? 10 : 4;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setPosition(pct - step);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setPosition(pct + step);
        } else if (e.key === "Home") {
          e.preventDefault();
          setPosition(5);
        } else if (e.key === "End") {
          e.preventDefault();
          setPosition(95);
        }
      });
    });
  }

  function initFaqAccordions() {
    const items = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));
    items.forEach(function (item) {
      const btn = item.querySelector(".faq-trigger");
      const icon = item.querySelector(".faq-icon i");
      if (!btn) return;

      btn.addEventListener("click", function () {
        const willOpen = !item.classList.contains("is-open");
        if (willOpen) {
          items.forEach(function (other) {
            if (other !== item && other.classList.contains("is-open")) {
              other.classList.remove("is-open");
              const otherBtn = other.querySelector(".faq-trigger");
              const otherIcon = other.querySelector(".faq-icon i");
              if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
              if (otherIcon) otherIcon.className = "ri-add-line";
            }
          });
        }
        item.classList.toggle("is-open", willOpen);
        btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
        if (icon) {
          icon.className = willOpen ? "ri-subtract-line" : "ri-add-line";
        }
      });
    });
  }

  function initServiceCarouselDots() {
    const grid = document.getElementById("services-grid");
    const dotsWrap = document.getElementById("services-dots");
    if (!grid || !dotsWrap) return;

    const dots = Array.prototype.slice.call(dotsWrap.querySelectorAll(".carousel-dot"));
    const cards = Array.prototype.slice.call(grid.querySelectorAll(".service-card"));
    if (!dots.length || !cards.length) return;

    const setActiveDot = function (idx) {
      dots.forEach(function (d, i) {
        d.classList.toggle("is-active", i === idx);
      });
    };

    let scrollTimer = null;
    grid.addEventListener("scroll", function () {
      if (scrollTimer) cancelAnimationFrame(scrollTimer);
      scrollTimer = requestAnimationFrame(function () {
        const cardW = cards[0].offsetWidth + 16;
        const idx = Math.max(0, Math.min(cards.length - 1, Math.round(grid.scrollLeft / Math.max(1, cardW))));
        setActiveDot(idx);
      });
    }, { passive: true });

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        const idx = parseInt(dot.getAttribute("data-dot-index"), 10) || 0;
        const card = cards[idx];
        if (card) {
          grid.scrollTo({ left: card.offsetLeft - 16, behavior: "smooth" });
          setActiveDot(idx);
        }
      });
    });
  }

  function initQuoteForm() {
    const form = document.getElementById("quote-form");
    const details = document.getElementById("q-details");
    const counter = document.getElementById("q-counter");
    const errorEl = document.getElementById("q-error");
    const successEl = document.getElementById("quote-success");
    const resetBtn = document.getElementById("quote-reset");
    if (!form) return;

    if (details && counter) {
      details.addEventListener("input", function () {
        counter.textContent = details.value.length + "/500";
      });
    }

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const name = form.querySelector("#q-name").value.trim();
      const email = form.querySelector("#q-email").value.trim();
      const phoneEl = form.querySelector("#q-phone");
      const phone = phoneEl ? phoneEl.value.trim() : "";
      const companyEl = form.querySelector("#q-company");
      const company = companyEl ? companyEl.value.trim() : "";
      const provinceEl = form.querySelector("#q-province");
      const province = provinceEl ? provinceEl.value : "British Columbia";
      const cityEl = form.querySelector("#q-city");
      const city = cityEl ? cityEl.value.trim() : "";
      const service = form.querySelector("#q-service").value;
      const home = form.querySelector("#q-home");
      const homeRequired = home && home.hasAttribute("required");
      const homeValue = home ? home.value : "";
      const dateEl = form.querySelector("#q-date");
      const dateValue = dateEl ? dateEl.value : "";
      const detailsValue = details ? details.value.trim() : "";
      const submitBtn = form.querySelector('button[type="submit"]');

      if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !service || (homeRequired && !homeValue)) {
        errorEl.textContent = "Please complete all required fields with a valid email address.";
        errorEl.hidden = false;
        return;
      }

      errorEl.hidden = true;
      const submissionEmails = Array.isArray(D.company.submissionEmails) && D.company.submissionEmails.length
        ? D.company.submissionEmails
        : [D.company.email, D.company.inquiryEmail, "sachinprince25@gmail.com"];
      const targetEmail = submissionEmails[0];
      const ccEmails = submissionEmails.slice(1);
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending Request...";
      }

      try {
        const res = await fetch("/api/quote", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            name: name,
            email: email,
            phone: phone || "Not provided",
            company: company || "Not provided",
            province: province,
            city: city || "Not provided",
            service: service,
            site_type: homeValue || "Not specified",
            preferred_date: dateValue || "Flexible",
            details: detailsValue || "None",
            targetEmail: targetEmail,
            recipients: submissionEmails
          })
        });

        const payload = await res.json().catch(function () { return {}; });
        if (!res.ok || !payload.ok) {
          throw new Error(payload.error || "Unable to send inquiry right now.");
        }

        // Mirror to FormSubmit only if Worker did not already send via Resend
        if (payload.emailProvider !== "resend") {
          fetch("https://formsubmit.co/ajax/" + encodeURIComponent(targetEmail), {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json"
            },
            body: JSON.stringify({
              _subject: "New Greenback Quote Request: " + service + " (" + name + ")",
              _cc: ccEmails.join(","),
              _replyto: email,
              _template: "table",
              name: name,
              email: email,
              phone: phone || "Not provided",
              company: company || "Not provided",
              province: province,
              city: city || "Not provided",
              service: service,
              site_type: homeValue || "Not specified",
              preferred_date: dateValue || "Flexible",
              details: detailsValue || "None"
            })
          }).catch(function () {});
        }

        form.hidden = true;
        successEl.hidden = false;
      } catch (err) {
        const subject = encodeURIComponent("Greenback Inquiry: " + service + " - " + name);
        const body = encodeURIComponent(
          "Name: " + name + "\n" +
          "Email: " + email + "\n" +
          "Phone: " + (phone || "N/A") + "\n" +
          "Company: " + (company || "N/A") + "\n" +
          "Province: " + province + "\n" +
          "City: " + (city || "N/A") + "\n" +
          "Service: " + service + "\n" +
          "Site Type: " + (homeValue || "N/A") + "\n" +
          "Preferred Date: " + (dateValue || "Flexible") + "\n" +
          "Details: " + (detailsValue || "None")
        );
        const mailtoUrl = "mailto:" + submissionEmails.join(",") + "?subject=" + subject + "&body=" + body;
        errorEl.innerHTML =
          'Could not submit automatically (' + esc(err.message || "network error") + '). ' +
          '<a href="' + mailtoUrl + '" style="text-decoration:underline;font-weight:500">Click here to send via your email app</a>.';
        errorEl.hidden = false;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        if (counter) counter.textContent = "0/500";
        successEl.hidden = true;
        form.hidden = false;
      });
    }
  }

  function initCareerForm() {
    const applyBtns = document.querySelectorAll(".js-apply-role");
    const positionSelect = document.getElementById("c-position");
    const applySection = document.getElementById("career-apply");
    applyBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const role = btn.getAttribute("data-role-title");
        if (positionSelect && role) {
          positionSelect.value = role;
        }
        if (applySection) {
          if (window.ClearyMotion) window.ClearyMotion.scrollToElement(applySection);
          else applySection.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    const form = document.getElementById("career-form");
    if (!form) return;

    const successEl = document.getElementById("career-success");
    const errorEl = document.getElementById("career-error");
    const resetBtn = document.getElementById("career-reset-btn");

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const name = form.querySelector("#c-name").value.trim();
      const email = form.querySelector("#c-email").value.trim();
      const phone = form.querySelector("#c-phone").value.trim();
      const position = form.querySelector("#c-position").value;
      const cvInput = form.querySelector("#c-cv");
      const cvFile = cvInput && cvInput.files ? cvInput.files[0] : null;
      const notes = form.querySelector("#c-notes").value.trim();
      const submitBtn = form.querySelector('button[type="submit"]');

      if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone || !position || !cvFile) {
        errorEl.textContent = "Please complete all required fields and attach your CV / resume.";
        errorEl.hidden = false;
        return;
      }

      if (cvFile.size > 5 * 1024 * 1024) {
        errorEl.textContent = "CV file must be 5 MB or smaller.";
        errorEl.hidden = false;
        return;
      }

      errorEl.hidden = true;
      const submissionEmails = Array.isArray(D.company.submissionEmails) && D.company.submissionEmails.length
        ? D.company.submissionEmails
        : [D.company.email, D.company.inquiryEmail, "sachinprince25@gmail.com"];
      const targetEmail = submissionEmails[0];
      const ccEmails = submissionEmails.slice(1);
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting Application...";
      }

      try {
        const fd = new FormData();
        fd.append("name", name);
        fd.append("email", email);
        fd.append("phone", phone);
        fd.append("position", position);
        fd.append("notes", notes || "None");
        fd.append("recipients", JSON.stringify(submissionEmails));
        fd.append("cv", cvFile);

        const res = await fetch("/api/career", {
          method: "POST",
          body: fd
        });

        const payload = await res.json().catch(function () { return {}; });
        if (!res.ok || !payload.ok) {
          throw new Error(payload.error || "Unable to submit application right now.");
        }

        // Send via FormSubmit only if Worker did not already send via Resend
        if (payload.emailProvider !== "resend") {
          const fsData = new FormData();
          fsData.append("_subject", "Career Application & CV: " + position + " (" + name + ")");
          fsData.append("_cc", ccEmails.join(","));
          fsData.append("_replyto", email);
          fsData.append("name", name);
          fsData.append("email", email);
          fsData.append("phone", phone);
          fsData.append("position", position);
          fsData.append("notes", notes || "None");
          if (payload.cvUrl) fsData.append("cv_download_link", payload.cvUrl);
          fsData.append("attachment", cvFile);

          fetch("https://formsubmit.co/" + encodeURIComponent(targetEmail), {
            method: "POST",
            body: fsData
          }).catch(function () {});
        }

        form.hidden = true;
        successEl.hidden = false;
      } catch (err) {
        const subject = encodeURIComponent("Career Application: " + position + " - " + name);
        const body = encodeURIComponent(
          "Name: " + name + "\n" +
          "Email: " + email + "\n" +
          "Phone: " + phone + "\n" +
          "Position: " + position + "\n" +
          "Notes: " + (notes || "None") + "\n\n" +
          "(Please attach your CV file before sending.)"
        );
        const mailtoUrl = "mailto:" + submissionEmails.join(",") + "?subject=" + subject + "&body=" + body;
        errorEl.innerHTML =
          'Could not submit automatically (' + esc(err.message || "network error") + '). ' +
          '<a href="' + mailtoUrl + '" style="text-decoration:underline;font-weight:500">Click here to send via your email app</a>.';
        errorEl.hidden = false;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        successEl.hidden = true;
        form.hidden = false;
        errorEl.hidden = true;
      });
    }
  }

  function getCurrentRoute() {
    const hash = window.location.hash || "";
    if (hash.startsWith("#/")) {
      const clean = hash.slice(1);
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", clean);
      }
      return clean;
    }
    const path = window.location.pathname || "/";
    if (path.length > 1 && path.endsWith("/")) {
      return path.slice(0, -1);
    }
    return path;
  }

  function updateSeoHead(route) {
    const origin = "https://www.greenbackmanagement.ca";
    const canonicalUrl = origin + (route === "/" ? "/" : route);
    const canonical = document.getElementById("canonical-link");
    if (canonical) {
      canonical.setAttribute("href", canonicalUrl);
    }
    const descMap = {
      "/": "Greenback Building Management Inc. — Supervised crews, safe sites, and one point of contact for commercial cleaning, facility maintenance, construction cleanup, industrial sites, and lawn & greenery management across Prince George & British Columbia.",
      "/services": "13 services, one contractor, one point of contact: commercial cleaning, facility maintenance, office & retail cleaning, carpet care, pressure washing, strip & wax, construction cleanup, industrial sites, and lawn & greenery management in BC.",
      "/industries": "Serving commercial offices, industrial plants and camps, data centres, property management portfolios, and public buildings in Prince George & British Columbia.",
      "/about": "Founded by Kathleen Mitchell in Prince George, BC — Greenback Building Management Inc. delivers supervised, safety-first commercial cleaning and facility maintenance across British Columbia.",
      "/careers": "Join Greenback Building Management Inc. Submit your CV online for commercial, industrial, and construction cleaning careers in Prince George & British Columbia.",
      "/gallery": "View Greenback Building Management Inc. crews, facility maintenance, construction cleaning, and before-and-after site transformations across BC.",
      "/blogs": "Facility management, winter maintenance, data center cleaning, and construction cleanup insights for British Columbia.",
      "/contact": "Contact Greenback Building Management Inc. at (250) 204-3721 or request a site walk-through and written quote anywhere in British Columbia."
    };
    let text = descMap[route];
    if (!text && route.startsWith("/services/")) {
      const slug = route.replace("/services/", "");
      const svc = D.services.find(function (s) { return s.slug === slug; });
      if (svc) text = svc.shortDesc;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && text) {
      metaDesc.setAttribute("content", text);
    }
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute("content", canonicalUrl);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", document.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && text) ogDesc.setAttribute("content", text);
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute("content", document.title);
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc && text) twDesc.setAttribute("content", text);
  }

  function updateNavActiveState(route) {
    const base = route.startsWith("/services") ? "/services" : route;
    document.querySelectorAll("[data-route]").forEach(function (el) {
      const r = el.getAttribute("data-route");
      if (el.classList.contains("nav-link") || el.classList.contains("mobile-nav-link")) {
        el.classList.toggle("is-active", r === base);
      }
    });
  }

  function closeMobileMenu() {
    const toggle = document.getElementById("menu-toggle");
    const menu = document.getElementById("mobile-menu");
    if (toggle && menu) {
      toggle.setAttribute("aria-expanded", "false");
      menu.hidden = true;
    }
  }

  function initGalleryFilters() {
    const bar = document.getElementById("gallery-filters");
    const grid = document.getElementById("gallery-grid");
    if (!bar || !grid) return;

    bar.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-gallery-filter]");
      if (!btn) return;
      const filter = btn.getAttribute("data-gallery-filter");
      bar.querySelectorAll(".gallery-filter-btn").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      grid.querySelectorAll(".gallery-card").forEach(function (card) {
        const cat = card.getAttribute("data-gallery-category");
        card.hidden = filter !== "All" && cat !== filter;
      });
    });
  }

  function initBlogToggles() {
    document.querySelectorAll(".blog-toggle-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const targetId = btn.getAttribute("data-blog-target");
        const panel = targetId ? document.getElementById(targetId) : null;
        if (!panel) return;
        const expanded = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!expanded));
        panel.hidden = expanded;
        btn.innerHTML = expanded
          ? 'Read Article <i class="ri-arrow-down-s-line" aria-hidden="true"></i>'
          : 'Show Less <i class="ri-arrow-up-s-line" aria-hidden="true"></i>';
      });
    });
  }

  function renderRoute(route, anchorId) {
    let html = "";
    if (route === "/" || route === "") {
      html = renderHome();
      route = "/";
    } else if (route === "/services") {
      html = renderServicesPage();
    } else if (route.startsWith("/services/")) {
      html = renderServiceDetail(route.replace("/services/", ""));
    } else if (route === "/industries") {
      html = renderIndustriesPage();
    } else if (route === "/about") {
      html = renderAboutPage();
    } else if (route === "/careers") {
      html = renderCareersPage();
    } else if (route === "/gallery") {
      html = renderGalleryPage();
    } else if (route === "/blogs") {
      html = renderBlogsPage();
    } else if (route === "/contact") {
      html = renderContactPage();
    } else if (route === "/admin") {
      html = window.GreenbackAdmin ? window.GreenbackAdmin.render() : "<p>Admin module not loaded.</p>";
    } else {
      html = renderHome();
      route = "/";
    }

    appEl.innerHTML = html;
    updateNavActiveState(route);
    updateSeoHead(route);
    closeMobileMenu();

    if (route === "/admin" && window.GreenbackAdmin) {
      window.GreenbackAdmin.init();
    } else {
      initBeforeAfterSlider();
      initFaqAccordions();
      initServiceCarouselDots();
      initQuoteForm();
      initCareerForm();
      initGalleryFilters();
      initBlogToggles();
    }

    if (window.ClearyMotion) {
      if (anchorId) {
        window.ClearyMotion.refresh();
        setTimeout(function () { window.ClearyMotion.scrollToElement(anchorId); }, 40);
      } else {
        window.ClearyMotion.scrollToTopImmediate();
        window.ClearyMotion.refresh();
      }
    }
  }

  function navigateTo(targetRoute) {
    const normalized = targetRoute || "/";
    if (window.location.pathname !== normalized) {
      if (window.history && window.history.pushState) {
        window.history.pushState(null, "", normalized);
      }
    }
    renderRoute(normalized);
  }

  document.addEventListener("click", function (e) {
    const routeLink = e.target.closest("[data-route]");
    if (routeLink) {
      e.preventDefault();
      const target = routeLink.getAttribute("data-route");
      navigateTo(target);
      return;
    }

    const scrollLink = e.target.closest("[data-scroll-target]");
    if (scrollLink) {
      e.preventDefault();
      const targetId = scrollLink.getAttribute("data-scroll-target");
      closeMobileMenu();

      if (document.getElementById(targetId)) {
        if (window.ClearyMotion) window.ClearyMotion.scrollToElement(targetId);
      } else {
        if (window.history && window.history.pushState) {
          window.history.pushState(null, "", "/");
        }
        renderRoute("/", targetId);
      }
    }
  });

  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", open ? "false" : "true");
      mobileMenu.hidden = open;
    });
  }

  const backTopBtn = document.getElementById("back-to-top");
  if (backTopBtn) {
    backTopBtn.addEventListener("click", function () {
      if (window.ClearyMotion) window.ClearyMotion.scrollToTop();
    });
  }

  window.addEventListener("popstate", function () {
    renderRoute(getCurrentRoute());
  });

  window.addEventListener("hashchange", function () {
    const hash = window.location.hash || "";
    if (hash.startsWith("#/")) {
      renderRoute(getCurrentRoute());
    }
  });

  function startApp() {
    renderRoute(getCurrentRoute());
  }

  if (window.GreenbackAdmin) {
    Promise.all([
      window.GreenbackAdmin.loadDynamicContent(),
      window.GreenbackAdmin.checkAuth()
    ]).then(startApp, startApp);
  } else {
    startApp();
  }
})();
