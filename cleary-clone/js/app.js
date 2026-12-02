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

    const serviceChipList = D.services
      .map(function (s) {
        return (
          '<button type="button" class="service-chip' +
          (preselectedService === s.title ? " is-selected" : "") +
          '" data-service-pick="' + esc(s.title) + '">' +
          esc(s.title) +
          "</button>"
        );
      })
      .join("");

    return (
      '<div class="quote-card" data-reveal>' +
      '<form id="quote-form" novalidate>' +
      '<div class="service-chips" id="service-chips" aria-label="Quick select service">' + serviceChipList + "</div>" +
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
      (includePhone
        ? '<div class="form-field"><label for="q-phone">Phone Number <span class="opt-hint">(optional)</span></label>' +
          '<input id="q-phone" name="phone" type="tel" class="form-control" placeholder="(250) 204-3721"></div>'
        : "") +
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

    const servicesHtml = D.services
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
      /* 1. Hero Section (Sticky 212-Frame Canvas Scroll Sequence) */
      '<div class="hero-scroll-track" id="hero-scroll-track">' +
      '<section class="hero-wrap">' +
      '<div class="hero-card">' +
      '<div class="hero-media">' +
      '<img class="hero-media__img" src="/assets/frames/0001.jpg" alt="Greenback supervised cleaning crew wiping sunlit windows" width="1280" height="720">' +
      '<canvas id="hero-canvas" class="hero-media__canvas" aria-hidden="true"></canvas>' +
      "</div>" +
      '<div class="hero-scrim" id="hero-scrim" aria-hidden="true"></div>' +
      '<div class="hero-ambient" aria-hidden="true">' +
      '<span class="hero-spark hero-spark--1"></span>' +
      '<span class="hero-spark hero-spark--2"></span>' +
      '<span class="hero-spark hero-spark--3"></span>' +
      '<span class="hero-spark hero-spark--4"></span>' +
      "</div>" +
      '<div class="hero-content" id="hero-content">' +
      '<span class="eyebrow eyebrow--hero hero-anim">PRINCE GEORGE &amp; NORTHERN BC</span>' +
      '<h1 class="hero-title hero-anim">Supervised Crews.<br>Safe Sites.</h1>' +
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
      '<div class="hero-scroll-cue" id="hero-scroll-cue" aria-hidden="true"><span>Scroll</span><i class="ri-arrow-down-line"></i></div>' +
      '<div class="hero-end-caption" id="hero-end-caption" aria-hidden="true">' +
      "<h2>Professional Care,<br>Visible Results.</h2>" +
      "</div>" +
      "</div>" +
      "</section>" +
      "</div>" +
      '<div class="mobile-trust-strip" aria-hidden="true">' +
      '<div class="hero-badge"><span class="hero-badge__icon"><i class="ri-team-line" aria-hidden="true"></i></span><span>Supervised Crews</span></div>' +
      '<div class="hero-badge"><span class="hero-badge__icon"><i class="ri-shield-check-line" aria-hidden="true"></i></span><span>One Point of Contact</span></div>' +
      "</div>" +

      /* 2. Services Showcase (All 6 Greenback Services) */
      '<section id="services" class="section section--white">' +
      '<div class="container">' +
      '<div class="section-head-split" data-reveal>' +
      "<div>" +
      '<span class="eyebrow">WHAT WE DO</span>' +
      '<h2 class="section-title">Six Services. One Contractor.<br>One Point of Contact.</h2>' +
      '<p class="section-subtitle">From daily office sanitation to controlled data-centre builds and remote industrial camps, our supervised crews cover the entire footprint.</p>' +
      "</div>" +
      '<a href="#quote" class="text-link" data-scroll-target="quote">Request a quote <i class="ri-arrow-right-up-line" aria-hidden="true"></i></a>' +
      "</div>" +
      '<p class="mobile-swipe-hint" aria-hidden="true"><i class="ri-arrow-left-right-line"></i> Swipe to browse all 6 services</p>' +
      '<div class="services-grid anim-group" id="services-grid">' + servicesHtml + "</div>" +
      '<div class="carousel-dots" id="services-dots" aria-hidden="true">' +
      D.services.map(function (_, idx) {
        return '<button type="button" class="carousel-dot' + (idx === 0 ? " is-active" : "") + '" data-dot-index="' + idx + '" aria-label="Show service ' + (idx + 1) + '"></button>';
      }).join("") +
      "</div>" +
      "</div>" +
      "</section>" +

      /* 3. Why Greenback */
      '<section id="why-us" class="section section--subtle">' +
      '<div class="container difference-grid">' +
      '<div class="difference-photo" data-reveal>' +
      '<img src="/assets/images/difference-mirror.webp" alt="Greenback crew member maintaining spotless interior fixtures" loading="lazy" width="768" height="1024">' +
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

      /* 4. Before / After Slider */
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div class="centered-head" data-reveal>' +
      '<span class="eyebrow">RECENT WORK</span>' +
      '<h2 class="section-title">Results You Can See. Standards You Can Trust.</h2>' +
      "</div>" +
      '<div class="ba-slider" id="ba-slider" data-reveal>' +
      '<div class="ba-layer ba-layer--after"><img src="/assets/images/kitchen-after.webp" alt="Handover-ready interior after Greenback final clean" width="1280" height="720"></div>' +
      '<div class="ba-layer ba-layer--before"><img src="/assets/images/kitchen-before.webp" alt="Site before Greenback cleaning" width="1280" height="720"></div>' +
      '<span class="ba-tag ba-tag--before">BEFORE</span>' +
      '<span class="ba-tag ba-tag--after">AFTER</span>' +
      '<div class="ba-divider" aria-hidden="true"></div>' +
      '<button type="button" class="ba-handle" id="ba-handle" role="slider" aria-label="Before and after cleaning comparison slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">' +
      '<i class="ri-arrow-left-s-line" aria-hidden="true"></i><i class="ri-arrow-right-s-line" aria-hidden="true"></i>' +
      "</button>" +
      "</div>" +
      '<p class="ba-hint" aria-hidden="true"><i class="ri-drag-move-2-line"></i> Drag slider left or right to compare</p>' +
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
      '<h1 class="subpage-title hero-anim">Six Services, One Contractor, One Point of Contact.</h1>' +
      '<p class="section-subtitle hero-anim">Facility maintenance, janitorial services, pre- and post-construction cleaning, and rotating crews for industrial sites.</p>' +
      '<div class="hero-ctas hero-anim" style="margin-top:28px">' +
      '<a href="/contact" data-route="/contact" class="btn btn-primary magnetic-btn">Request a Quote <i class="ri-arrow-right-line" aria-hidden="true"></i></a>' +
      '<a href="#services-list" class="btn btn-outline" data-scroll-target="services-list">View All 6 Services</a>' +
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
    const s = D.services.find(function (item) { return item.slug === slug; }) || D.services[0];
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

    const approach = D.aboutData.approach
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

    const philosophy = D.aboutData.philosophy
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
      '<section class="subpage-hero">' +
      '<div class="container">' +
      '<span class="eyebrow hero-anim">ABOUT GREENBACK</span>' +
      '<h1 class="subpage-title hero-anim">A Prince George Company Built Around Reliable Crews.</h1>' +
      '<p class="section-subtitle hero-anim">To keep commercial and industrial buildings clean, safe and well run, with supervised crews that show up, follow the rules and report back.</p>' +
      "</div>" +
      "</section>" +
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div data-reveal><span class="eyebrow">WHAT WE STAND FOR</span><h2 class="section-title">Show Up. Stay Safe. Tell the Truth.</h2></div>' +
      '<div class="cards-3 anim-group">' + approach + "</div>" +
      "</div>" +
      "</section>" +
      '<section class="section section--subtle">' +
      '<div class="container difference-grid">' +
      '<div class="difference-photo" data-reveal><img src="/assets/images/difference-mirror.webp" alt="Greenback supervised crew member on site" loading="lazy" width="768" height="1024"></div>' +
      '<div data-reveal>' +
      '<span class="eyebrow">LEADERSHIP &amp; MISSION</span>' +
      '<h2 class="section-title">Supervised Crews. Safe Sites.</h2>' +
      '<p class="section-subtitle">Greenback Building Management Inc. serves sites across Prince George and northern BC with trained, supervised and backed-up crews. Founded by ' + esc(D.company.founder) + ".</p>" +
      "</div>" +
      "</div>" +
      "</section>" +
      '<section class="section section--white">' +
      '<div class="container">' +
      '<div data-reveal><span class="eyebrow">SAFETY &amp; COMPLIANCE</span><h2 class="section-title">Built for Controlled &amp; Commercial Sites.</h2></div>' +
      '<div class="pillars-grid anim-group" style="margin-top:40px">' + philosophy + "</div>" +
      "</div>" +
      "</section>" +
      '<section class="section section--subtle">' +
      '<div class="container">' +
      '<div class="cta-banner" data-reveal>' +
      "<h2>One Point of Contact for Every Building.</h2>" +
      "<p>Call " + esc(D.company.phone) + " or request a site walk-through online.</p>" +
      '<div class="cta-banner__actions">' +
      '<a href="/services" data-route="/services" class="btn btn-primary magnetic-btn">Explore Services <i class="ri-arrow-right-line" aria-hidden="true"></i></a>' +
      '<a href="/contact" data-route="/contact" class="btn btn-outline">Contact Us</a>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderContactPage() {
    document.title = "Contact Us | Greenback Building Management Inc.";

    return (
      '<section class="subpage-hero">' +
      '<div class="container">' +
      '<span class="eyebrow hero-anim">CONTACT US</span>' +
      '<h1 class="subpage-title hero-anim">Tell Us About Your Building or Project.</h1>' +
      '<p class="section-subtitle hero-anim">We visit the site, measure the space and send a clear written scope of work, schedule and price.</p>' +
      "</div>" +
      "</section>" +
      '<section id="quote" class="section section--ice">' +
      '<div class="container quote-grid">' +
      '<div data-reveal>' +
      '<h2 class="section-title" style="font-size:clamp(28px,3.2vw,40px)">Direct Contact &amp; Service Area</h2>' +
      '<p class="section-subtitle">Serving ' + esc(D.company.serviceArea) + ".</p>" +
      '<ul class="checklist">' +
      '<li><span class="check-badge"><i class="ri-phone-line" aria-hidden="true"></i></span><div><strong>Phone</strong><br><a href="' + esc(D.company.phoneHref) + '">' + esc(D.company.phone) + '</a><a href="' + esc(D.company.whatsappUrl) + '" class="wa-inline-link" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"><i class="ri-whatsapp-fill" aria-hidden="true"></i></a></div></li>' +
      '<li><span class="check-badge"><i class="ri-mail-line" aria-hidden="true"></i></span><div><strong>Email</strong><br><span>' + esc(D.company.email) + "</span></div></li>" +
      '<li><span class="check-badge"><i class="ri-map-pin-line" aria-hidden="true"></i></span><div><strong>Address</strong><br><span>' + esc(D.company.addressLine1) + "<br>" + esc(D.company.addressLine2) + "</span></div></li>" +
      "</ul>" +
      "</div>" +
      renderQuoteFormCard({ includePhone: true }) +
      "</div>" +
      "</section>" +
      renderFaqSection("BEFORE YOU ASK", "Helpful Answers.", D.contactFaqs, "section--white")
    );
  }

  function initBeforeAfterSlider() {
    const slider = document.getElementById("ba-slider");
    const handle = document.getElementById("ba-handle");
    if (!slider || !handle) return;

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

    const chipsWrap = document.getElementById("service-chips");
    const serviceSelect = form.querySelector("#q-service");
    if (chipsWrap && serviceSelect) {
      const chipBtns = Array.prototype.slice.call(chipsWrap.querySelectorAll(".service-chip"));
      chipBtns.forEach(function (chip) {
        chip.addEventListener("click", function () {
          const val = chip.getAttribute("data-service-pick");
          serviceSelect.value = val;
          chipBtns.forEach(function (c) { c.classList.toggle("is-selected", c === chip); });
        });
      });
      serviceSelect.addEventListener("change", function () {
        chipBtns.forEach(function (c) {
          c.classList.toggle("is-selected", c.getAttribute("data-service-pick") === serviceSelect.value);
        });
      });
    }

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const name = form.querySelector("#q-name").value.trim();
      const email = form.querySelector("#q-email").value.trim();
      const phoneEl = form.querySelector("#q-phone");
      const phone = phoneEl ? phoneEl.value.trim() : "";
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
      const targetEmail = D.company.inquiryEmail;
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending Request...";
      }

      try {
        const res = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(targetEmail), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            name: name,
            email: email,
            phone: phone || "Not provided",
            service: service,
            site_type: homeValue || "Not specified",
            preferred_date: dateValue || "Flexible",
            details: detailsValue || "None",
            _replyto: email,
            _subject: "New Greenback Inquiry: " + service + " (" + name + ")",
            _url: window.location.href,
            _template: "table"
          })
        });

        const payload = await res.json().catch(function () { return {}; });
        if (!res.ok || payload.success === "false" || payload.success === false) {
          throw new Error(payload.message || "Unable to send inquiry right now.");
        }

        form.hidden = true;
        successEl.hidden = false;
      } catch (err) {
        const subject = encodeURIComponent("Greenback Inquiry: " + service + " - " + name);
        const body = encodeURIComponent(
          "Name: " + name + "\n" +
          "Email: " + email + "\n" +
          "Phone: " + (phone || "N/A") + "\n" +
          "Service: " + service + "\n" +
          "Site Type: " + (homeValue || "N/A") + "\n" +
          "Preferred Date: " + (dateValue || "Flexible") + "\n" +
          "Details: " + (detailsValue || "None")
        );
        const mailtoUrl = "mailto:" + targetEmail + "?subject=" + subject + "&body=" + body;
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
    const origin = window.location.origin || "https://greenback-building.srivardhanneela.workers.dev";
    const canonical = document.getElementById("canonical-link");
    if (canonical) {
      canonical.setAttribute("href", origin + (route === "/" ? "/" : route));
    }
    const descMap = {
      "/": "Supervised crews. Safe sites. One point of contact. Commercial janitorial services, building maintenance, facility management, and construction cleaning in Prince George & northern BC.",
      "/services": "Six services, one contractor, one point of contact: janitorial services, building maintenance, facility management, pre- and post-construction cleaning, and industrial sites.",
      "/industries": "Serving commercial offices, industrial plants and camps, data centres, property management portfolios, and public buildings in Prince George & northern BC.",
      "/about": "A Prince George company built around reliable, supervised crews for commercial and industrial buildings across northern BC.",
      "/contact": "Contact Greenback Building Management Inc. at (250) 204-3721 or request a site walk-through and written quote."
    };
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      let text = descMap[route];
      if (!text && route.startsWith("/services/")) {
        const slug = route.replace("/services/", "");
        const svc = D.services.find(function (s) { return s.slug === slug; });
        if (svc) text = svc.shortDesc;
      }
      if (text) metaDesc.setAttribute("content", text);
    }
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
    } else if (route === "/contact") {
      html = renderContactPage();
    } else {
      html = renderHome();
      route = "/";
    }

    appEl.innerHTML = html;
    updateNavActiveState(route);
    updateSeoHead(route);
    closeMobileMenu();

    initBeforeAfterSlider();
    initFaqAccordions();
    initServiceCarouselDots();
    initQuoteForm();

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
      const talkPop = document.getElementById("talk-popover");
      const talkFab = document.getElementById("talk-fab");
      if (talkPop && talkFab) {
        talkPop.hidden = true;
        talkFab.setAttribute("aria-expanded", "false");
      }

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

  const talkFab = document.getElementById("talk-fab");
  const talkPop = document.getElementById("talk-popover");
  const talkClose = document.getElementById("talk-close");
  if (talkFab && talkPop) {
    talkFab.addEventListener("click", function () {
      const open = talkFab.getAttribute("aria-expanded") === "true";
      talkFab.setAttribute("aria-expanded", open ? "false" : "true");
      talkPop.hidden = open;
    });
  }
  if (talkClose && talkPop && talkFab) {
    talkClose.addEventListener("click", function () {
      talkPop.hidden = true;
      talkFab.setAttribute("aria-expanded", "false");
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

  renderRoute(getCurrentRoute());
})();
