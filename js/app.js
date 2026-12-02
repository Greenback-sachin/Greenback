/* ==========================================================================
   Greenback Building Management Inc. — 9-Page SPA + 3D Facility Tour
   ========================================================================== */

(function () {
  const PAGES = [
    ['home', 'Home'],
    ['about', 'About Us'],
    ['services', 'Services'],
    ['industries', 'Industries'],
    ['careers', 'Careers'],
    ['gallery', 'Gallery'],
    ['blogs', 'Blogs'],
    ['contact', 'Contact Us']
  ];

  const IC = {
    broom: '<svg viewBox="0 0 40 40"><path d="M24 6l-6 14M27 4v6M24 7h6M12 22h14l3 14H9z"/><path d="M15 22l-2 14M20 22v14M25 22l2 14"/></svg>',
    bld: '<svg viewBox="0 0 40 40"><path d="M8 36V6h16v30M24 14h8v22M14 12h4M14 18h4M14 24h4M28 20h0M28 26h0M4 36h32"/></svg>',
    sun: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="6"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5M9 9l3 3M28 28l3 3M31 9l-3 3M12 28l-3 3"/></svg>',
    pre: '<svg viewBox="0 0 40 40"><path d="M6 32h28M10 32c0-7 4-12 10-12s10 5 10 12M20 14v6M17 14h6"/></svg>',
    post: '<svg viewBox="0 0 40 40"><path d="M8 36V12l8-4v28M16 36V16h8v20M24 20h8v16M4 36h32M12 18h0M12 24h0"/></svg>',
    ind: '<svg viewBox="0 0 40 40"><path d="M4 36V20l8 5v-5l8 5v-5l8 5V8h8v28zM4 36h32"/></svg>'
  };

  const SERV = [
    ['Janitorial services', 'broom', 'Scheduled cleaning of offices, washrooms, kitchens and common areas, with supervised crews and stocked supplies.', ['Daily, weekly or custom schedules', 'Washroom and kitchen sanitation', 'Floor care and carpet cleaning', 'Supplies and equipment included']],
    ['Building maintenance', 'bld', 'Routine upkeep and minor repairs that keep a building safe, presentable and ready for the people who use it.', ['Preventive maintenance rounds', 'Minor repairs and touch-ups', 'Seasonal exterior upkeep', 'Issue logging and follow-up']],
    ['Facility management', 'sun', 'Crew scheduling, supply ordering and inspections handled for you across one site or several.', ['Crew rotations and cover', 'Supply ordering and stock control', 'Regular inspections and reports', 'One point of contact']],
    ['Pre-construction cleaning', 'pre', 'Clearing and preparing a space before trades arrive, so work starts on a clean, safe site.', ['Debris and material removal', 'Surface preparation', 'Access route and laydown clearing', 'Site walk-through before handover']],
    ['Post-construction cleaning', 'post', 'Dust, debris and residue removed after the build, through to a final clean ready for handover.', ['Rough clean and debris removal', 'Dust removal from high to low', 'Window, fixture and floor finish', 'Final clean for handover']],
    ['Industrial and commercial sites', 'ind', 'Rotating crews for plants, camps and large commercial properties, including remote locations.', ['Rotation schedules such as 14 days on, 7 off', 'Site-specific safety orientation', 'Data-centre and controlled-area cleaning', 'Daily reporting to your site lead']]
  ];

  const IND = [
    ['Commercial offices', 'Tenants notice dirty washrooms before they notice anything else. We keep shared spaces consistent and report issues early.', 'Janitorial services, Building maintenance'],
    ['Industrial plants and camps', 'Remote sites need crews who stay for a rotation and never leave a shift uncovered.', 'Industrial and commercial sites, Facility management'],
    ['Data-centre and large construction sites', 'Controlled access, PPE, spotters and strict rules about what can enter a room. Our crews are trained for it.', 'Pre-construction cleaning, Post-construction cleaning'],
    ['Property management', 'One contractor across several buildings, with the same standard and a single invoice.', 'Facility management, Janitorial services'],
    ['Public and institutional buildings', 'Schools, clinics and municipal buildings need dependable schedules and careful hygiene.', 'Janitorial services, Building maintenance']
  ];

  const FAQ = [
    ['How do quotes work?', 'We visit the site, measure the space and note what each area needs. You then receive a written scope of work, schedule and price. [Typical response time: PLACEHOLDER]'],
    ['How is pricing set?', 'By area, frequency, access conditions and supplies. You get one clear price with the scope written out.'],
    ['Are your crews supervised?', 'Yes. Every crew has a supervisor who inspects the work and reports back to you regularly.'],
    ['Are you insured and WorkSafeBC registered?', '[PLACEHOLDER: insurance coverage and WorkSafeBC registration details to be added by Greenback.]'],
    ['Can you work on remote or restricted sites?', 'Yes. Crews complete site orientation, wear the required PPE, follow spotters and respect access rules, including no phones in restricted areas.'],
    ['Who supplies equipment and products?', 'We bring the equipment and supplies unless your contract says otherwise, and we manage restocking.'],
    ['What happens if someone misses a shift?', 'Rotations include cover, so your site is not left short. Your supervisor tells you about any change the same day.'],
    ['Can we switch from our current provider?', 'Yes. We plan the handover around your schedule so there is no gap in service.']
  ];

  const POSTS = [
    ['Post-construction cleaning', 'A post-construction cleaning checklist for project managers', 'Rough clean, detail clean, final clean: what each stage covers, who signs it off and how to avoid a failed handover. [Full article text: PLACEHOLDER]'],
    ['Janitorial', 'Keeping buildings clean through a northern BC winter', 'Salt, slush and dry indoor air change how floors and entrances need to be cleaned. A short guide to winter routines. [Full article text: PLACEHOLDER]'],
    ['Choosing a contractor', 'How to choose a janitorial contractor you can rely on', 'Ask about supervision, cover for absences, insurance and reporting before you ask about price. [Full article text: PLACEHOLDER]']
  ];

  const GAL = [
    ['Post-construction cleaning', 'Data centre', 'Final clean, data-centre hall'],
    ['Janitorial services', 'Commercial office', 'Washroom and lobby'],
    ['Industrial and commercial sites', 'Industrial plant', 'Plant floor, rotation crew'],
    ['Pre-construction cleaning', 'Data centre', 'Site prepared before trades'],
    ['Building maintenance', 'Property management', 'Exterior upkeep'],
    ['Post-construction cleaning', 'Commercial office', 'Handover clean']
  ];

  const PROV = [
    'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick',
    'Newfoundland and Labrador', 'Northwest Territories', 'Nova Scotia',
    'Nunavut', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan', 'Yukon'
  ];

  function facilityPlanSvg(compact) {
    return '<div class="plan"><svg viewBox="0 0 320 190" role="img" aria-label="Interactive facility site plan">' +
      '<a href="#janitorial" data-tour-jump="janitorial" data-plan-room="janitorial">' +
      '<rect class="zone-box" x="8" y="98" width="96" height="82" rx="3"/>' +
      '<text x="16" y="132">Janitorial</text>' +
      (compact ? '' : '<text class="plan-sub" x="16" y="148">Offices &amp; Lobbies</text>') +
      '</a>' +
      '<a href="#maintenance" data-tour-jump="maintenance" data-plan-room="maintenance">' +
      '<rect class="zone-box" x="110" y="98" width="92" height="82" rx="3"/>' +
      '<text x="118" y="132">Maintenance</text>' +
      (compact ? '' : '<text class="plan-sub" x="118" y="148">Upkeep &amp; Ops</text>') +
      '</a>' +
      '<a href="#construction" data-tour-jump="construction" data-plan-room="construction">' +
      '<rect class="zone-box" x="208" y="10" width="104" height="170" rx="3"/>' +
      '<text x="218" y="88">Construction</text>' +
      (compact ? '' : '<text class="plan-sub" x="218" y="104">Pre &amp; Post Clean</text>') +
      '</a>' +
      '<a href="#datacentre" data-tour-jump="datacentre" data-plan-room="datacentre">' +
      '<rect class="zone-box" x="8" y="10" width="114" height="82" rx="3"/>' +
      '<text x="16" y="46">Data Centres</text>' +
      (compact ? '' : '<text class="plan-sub" x="16" y="62">Controlled Access</text>') +
      '</a>' +
      '<a href="#industrial" data-tour-jump="industrial" data-plan-room="industrial">' +
      '<rect class="zone-box" x="128" y="10" width="74" height="82" rx="3"/>' +
      '<text x="135" y="46">Industrial</text>' +
      (compact ? '' : '<text class="plan-sub" x="135" y="62">Plants &amp; Camps</text>') +
      '</a>' +
      '</svg></div>';
  }

  /* ---- Illustrated crew scenes (original artwork) ---- */
  function person(x, y, sc, o) {
    const skin = o.skin || '#E0AC84';
    const hair = o.hair || '#2b2118';
    const t = o.tool || '';
    const f = o.flip ? -1 : 1;
    let g = '<g transform="translate(' + x + ' ' + y + ') scale(' + (sc * f) + ' ' + sc + ')">';
    g += '<ellipse cx="0" cy="2" rx="46" ry="7" fill="#000" opacity=".16"/>';
    g += '<rect x="-17" y="-92" width="14" height="86" rx="5" fill="#24392C"/><rect x="3" y="-92" width="14" height="86" rx="5" fill="#24392C"/>';
    g += '<rect x="-20" y="-12" width="19" height="12" rx="4" fill="#111"/><rect x="2" y="-12" width="19" height="12" rx="4" fill="#111"/>';
    g += '<rect x="-26" y="-178" width="52" height="92" rx="16" fill="#0B2E1A"/>';
    g += '<rect x="-26" y="-136" width="52" height="9" fill="#76C900"/><rect x="-26" y="-112" width="52" height="9" fill="#76C900"/>';
    g += '<rect x="8" y="-168" width="14" height="14" rx="2" fill="#fff"/><text x="15" y="-157" font-size="11" font-weight="800" font-style="italic" fill="#1F7A2E" text-anchor="middle" font-family="Montserrat,Arial">G</text>';
    g += '<rect x="-6" y="-190" width="12" height="14" fill="' + skin + '"/><circle cx="0" cy="-206" r="19" fill="' + skin + '"/>';
    g += '<path d="M-19 -208 a19 19 0 0 1 38 0z" fill="' + hair + '" opacity="0"/>';
    g += '<path d="M-22 -208 a22 20 0 0 1 44 0z" fill="#fff"/><rect x="-24" y="-210" width="48" height="6" rx="3" fill="#fff"/><rect x="-22" y="-218" width="44" height="4" fill="#76C900"/>';
    g += '<circle cx="8" cy="-204" r="2" fill="#222"/><path d="M3 -197 q6 4 12 0" stroke="#7a4a30" stroke-width="2" fill="none" stroke-linecap="round"/>';
    g += t;
    return g + '</g>';
  }

  const TOOLS = {
    mop: '<path d="M-24 -150 L-58 -96" stroke="#0B2E1A" stroke-width="13" stroke-linecap="round"/><path d="M24 -150 L52 -100" stroke="#0B2E1A" stroke-width="13" stroke-linecap="round"/><circle cx="52" cy="-98" r="7" fill="#E0AC84"/><line x1="52" y1="-98" x2="110" y2="-4" stroke="#8a6b3c" stroke-width="5" stroke-linecap="round"/><rect x="92" y="-8" width="46" height="12" rx="5" fill="#f3f5f2" stroke="#9aa4ad"/>',
    vac: '<rect x="-44" y="-170" width="22" height="64" rx="8" fill="#24392C"/><rect x="-40" y="-164" width="14" height="6" fill="#76C900"/><path d="M-24 -150 L8 -112" stroke="#0B2E1A" stroke-width="13" stroke-linecap="round"/><circle cx="10" cy="-110" r="7" fill="#E0AC84"/><path d="M10 -110 Q70 -90 96 -20" stroke="#444" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="82" y="-22" width="52" height="14" rx="6" fill="#24392C"/><path d="M24 -150 L34 -112" stroke="#0B2E1A" stroke-width="13" stroke-linecap="round"/>',
    broom: '<path d="M-24 -150 L-30 -104" stroke="#0B2E1A" stroke-width="13" stroke-linecap="round"/><path d="M24 -150 L40 -110" stroke="#0B2E1A" stroke-width="13" stroke-linecap="round"/><line x1="-26" y1="-110" x2="70" y2="-4" stroke="#8a6b3c" stroke-width="5" stroke-linecap="round"/><path d="M52 -14 L96 -10 L100 4 L58 6z" fill="#d9a441"/>',
    spray: '<path d="M-24 -150 L-52 -128" stroke="#0B2E1A" stroke-width="13" stroke-linecap="round"/><path d="M24 -150 L58 -150" stroke="#0B2E1A" stroke-width="13" stroke-linecap="round"/><rect x="54" y="-176" width="16" height="32" rx="4" fill="#fff" stroke="#1F7A2E" stroke-width="2"/><path d="M70 -166 l22 -6" stroke="#9aa4ad" stroke-width="3"/><path d="M96 -174 l16 -6 M98 -168 l18 0 M96 -162 l16 6" stroke="#76C900" stroke-width="2" stroke-linecap="round" opacity=".8"/>'
  };

  function scene(k) {
    const W = 800, H = 520;
    let bg = '<defs><linearGradient id="w' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9efe9"/><stop offset="1" stop-color="#cfd8d0"/></linearGradient><linearGradient id="f' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9c3bb"/><stop offset="1" stop-color="#8e9a92"/></linearGradient><linearGradient id="l' + k + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>';
    bg += '<rect width="800" height="520" fill="url(#w' + k + ')"/>';
    bg += '<rect y="0" width="800" height="44" fill="#6b776f"/>' + [0, 1, 2, 3, 4].map(function (i) { return '<rect x="' + (40 + i * 170) + '" y="44" width="14" height="20" fill="#59655d"/>'; }).join('');
    bg += '<rect x="60" y="84" width="260" height="170" fill="#bfe2f0" opacity=".75"/><rect x="60" y="84" width="260" height="170" fill="none" stroke="#6b776f" stroke-width="6"/><line x1="190" y1="84" x2="190" y2="254" stroke="#6b776f" stroke-width="5"/><line x1="60" y1="169" x2="320" y2="169" stroke="#6b776f" stroke-width="5"/>';
    bg += '<rect x="560" y="64" width="26" height="250" fill="#a9b4ac"/><rect x="700" y="64" width="26" height="250" fill="#a9b4ac"/>';
    bg += '<polygon points="0,300 800,300 800,520 0,520" fill="url(#f' + k + ')"/><rect x="0" y="296" width="800" height="8" fill="#7d8981"/>';
    bg += '<polygon points="120,520 330,300 520,300 470,520" fill="url(#l' + k + ')" opacity=".6"/>';
    bg += '<g stroke="#fff" stroke-opacity=".25"><line x1="0" y1="380" x2="800" y2="380"/><line x1="0" y1="450" x2="800" y2="450"/></g>';
    bg += '<g><rect x="600" y="318" width="14" height="58" fill="#555"/><rect x="690" y="318" width="14" height="58" fill="#555"/><path d="M606 326 L698 326 L698 346 L606 346z" fill="#F2C200"/>' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<path d="M' + (606 + i * 16) + ' 326 l8 0 l-8 20 l-8 0z" fill="#222"/>'; }).join('') + '</g>';
    bg += '<path d="M20 330 l24 0 l-6 -34 l-12 0z" fill="#ff7a1a"/><rect x="14" y="328" width="36" height="7" fill="#ff7a1a"/><rect x="24" y="312" width="14" height="5" fill="#fff"/>';
    let P = '';
    if (k % 3 === 0) P = person(300, 470, 1.25, { tool: TOOLS.mop, skin: '#E0AC84' }) + person(560, 420, 0.9, { tool: TOOLS.broom, skin: '#8d5a3c', flip: true });
    if (k % 3 === 1) P = person(340, 480, 1.3, { tool: TOOLS.vac, skin: '#c68a64' }) + person(610, 430, 0.85, { tool: TOOLS.spray, skin: '#E8BE9C', flip: true });
    if (k % 3 === 2) P = person(260, 470, 1.2, { tool: TOOLS.broom, skin: '#a86f4c' }) + person(470, 455, 1.1, { tool: TOOLS.mop, skin: '#E0AC84' }) + person(660, 410, 0.8, { tool: TOOLS.vac, skin: '#7a4d33' });
    const sp = '<g fill="#76C900">' + [[400, 420, 5], [440, 400, 3], [380, 450, 4], [470, 440, 3], [420, 470, 4]].map(function (a) { return '<path d="M' + a[0] + ' ' + (a[1] - a[2] * 2) + ' l' + a[2] * 0.5 + ' ' + a[2] * 1.5 + ' l' + a[2] * 1.5 + ' ' + a[2] * 0.5 + ' l-' + a[2] * 1.5 + ' ' + a[2] * 0.5 + ' l-' + a[2] * 0.5 + ' ' + a[2] * 1.5 + ' l-' + a[2] * 0.5 + ' -' + a[2] * 1.5 + ' l-' + a[2] * 1.5 + ' -' + a[2] * 0.5 + ' l' + a[2] * 1.5 + ' -' + a[2] * 0.5 + 'z"/>'; }).join('') + '</g>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Greenback crew cleaning a construction site" style="width:100%;height:100%;display:block">' + bg + P + sp + '</svg>';
  }

  function pic(name, k, min) {
    return '<div class="pic" style="min-height:' + (min || 260) + 'px">' + scene(k) + '<img src="assets/images/' + name + '.jpg" alt="Greenback crew cleaning at a client construction site" loading="lazy" onerror="this.remove()"></div>';
  }

  function tiles(list, link) {
    return list.map(function (s) {
      return '<div class="tile tilt-card anim-item">' + IC[s[1]] + '<h3>' + s[0] + '</h3><p>' + s[2] + '</p>' + (link ? '<a class="more" href="#services">Learn more</a>' : '') + '</div>';
    }).join('');
  }

  function faq() {
    return '<div class="faq">' + FAQ.map(function (f) {
      return '<details><summary>' + f[0] + '</summary><p>' + f[1] + '</p></details>';
    }).join('') + '</div>';
  }

  function head(t, p) {
    return '<div class="pagehead"><div class="wrap"><h1 class="hero-anim">' + t + '</h1><p class="hero-anim">' + p + '</p></div><svg class="wave" viewBox="0 0 1440 60" preserveAspectRatio="none"><path d="M0 40 C320 5 640 55 960 30 S1300 10 1440 22 V60 H0Z" fill="#76C900"/><path d="M0 50 C320 20 640 60 960 42 S1300 28 1440 36 V60 H0Z" fill="#fff"/></svg></div>';
  }

  function quoteBand() {
    return '<section class="navy dark"><div class="wrap" style="display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap"><div><h2>Tell us about your site.</h2><p>We will arrange a walk-through and send a written scope and price.</p></div><a class="btn lime" href="#quote">Quote Request</a></div></section>';
  }

  function founder(full) {
    return '<section class="' + (full ? 'surface-white' : 'mist') + '"><div class="wrap founder"><div><div class="ph m tilt-card" style="min-height:420px">[Photo: Kathleen Mitchell, Founder]</div><p class="small" style="margin-top:10px"><b style="color:var(--forest)">Kathleen Mitchell</b><br>Founder, Greenback Building Management Inc.</p></div><div><div class="tag">Founder story</div><h2>Built by someone who has done the work.</h2><p>Kathleen Mitchell started in the industry in XX as a XX. Over XX years on XX sites she saw how much depends on one thing: a crew that shows up, stays safe and tells you the truth.</p><div class="quote">&ldquo;XX. A short line from Kathleen about why reliable crews matter.&rdquo;</div><p>In XX she started Greenback in Prince George to give property managers and contractors a cleaner they could count on, with supervisors who answer the phone and report what they find.</p>' + (full ? '<ul class="timeline"><li><b>XX</b><span>First job in cleaning or facilities: XX</span></li><li><b>XX</b><span>Moved into supervision or management: XX</span></li><li><b>XX</b><span>Founded Greenback in Prince George</span></li><li><b>XX</b><span>First industrial or data-centre contract: XX</span></li></ul>' : '') + '<p style="margin-top:20px"><a href="#contact">Talk to Kathleen about your site</a></p></div></div></section>';
  }

  function message() {
    return '<section class="navy dark"><div class="wrap" style="max-width:820px"><div class="tag" style="color:var(--lime)">A message from our founder</div><h2 style="margin-top:8px">&ldquo;We built Greenback on one promise: we show up.&rdquo;</h2><p style="margin-top:16px">When I started in this industry in XX, I saw clients let down by crews that arrived late, left early or never reported a problem. After XX years on XX sites, I knew how simple the fix is. Hire good people, train them properly, supervise every shift and be honest with the client.</p><p style="margin-top:14px">I started Greenback in XX to do exactly that. Whether it is a small office, a remote camp or a data-centre build, you get the same standard: trained crews, a supervisor who knows your site and one phone number to call.</p><p style="margin-top:14px">XX. A closing line from Kathleen about what clients can expect and her personal invitation to talk about their site.</p><div style="margin-top:24px;border-top:1px solid #38527a;padding-top:16px"><b style="color:#fff;font-size:20px;font-style:italic">Kathleen Mitchell</b><br><span class="small">Founder, Greenback Building Management Inc.</span></div></div></section>';
  }

  function shortForm() {
    return '<div class="formcard tilt-card"><form id="sf" novalidate><div class="row2"><div class="field"><label for="sf-n">Name</label><input id="sf-n" placeholder="Name" required autocomplete="name"><div class="err">Enter your name.</div></div><div class="field"><label for="sf-p">Phone Number</label><input id="sf-p" type="tel" placeholder="Phone No." autocomplete="tel"></div></div><div class="row2"><div class="field"><label for="sf-e">Email Address</label><input id="sf-e" type="email" placeholder="Email Address" required autocomplete="email"><div class="err">Enter a valid email address.</div></div><div class="field"><label for="sf-c">Company Name</label><input id="sf-c" placeholder="Company Name" autocomplete="organization"></div></div><div class="field"><label for="sf-pr">Province</label><select id="sf-pr">' + PROV.map(function (p) { return '<option' + (p === 'British Columbia' ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div><div class="field"><label for="sf-ct">City</label><input id="sf-ct" placeholder="Enter Your City"></div><div class="field"><label for="sf-d">Message</label><textarea id="sf-d" placeholder="Message" style="min-height:130px"></textarea></div><input class="hp" id="sf-h" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn navy" type="submit" style="width:auto;min-width:270px">Send</button></form><div class="ok" id="sf-ok"><h3>Request received (demo)</h3><p>This static preview does not send email yet. On the live site this goes to greenbackbuildingmanagement@outlook.com.</p></div></div>';
  }

  function bindShort() {
    const f = document.getElementById('sf');
    if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      let ok = true;
      [['sf-n', function (v) { return v.trim(); }], ['sf-e', function (v) { return /\S+@\S+\.\S+/.test(v); }]].forEach(function (c) {
        const el = document.getElementById(c[0]);
        const g = el.closest('.field');
        const good = c[1](el.value);
        g.classList.toggle('bad', !good);
        if (!good) ok = false;
      });
      if (document.getElementById('sf-h').value) return;
      if (ok) {
        f.style.display = 'none';
        document.getElementById('sf-ok').style.display = 'block';
      }
    });
  }

  function stopCard(id, side, kind, eyebrow, icon, title, text, facts, bullets, extraHtml) {
    return '<section id="' + id + '" class="stop stop--' + kind + ' stop--' + side + '" data-stop="' + id + '">' +
      '<article class="tour-card tilt-card" data-reveal>' +
      '<div class="tour-card__body">' +
      '<div class="tour-card__eyebrow">' + (icon ? '<span class="tour-card__icon">' + icon + '</span>' : '') + '<span>' + eyebrow + '</span></div>' +
      '<h2>' + title + '</h2>' +
      (facts && facts.length ? '<ul class="facts">' + facts.map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul>' : '') +
      '<p>' + text + '</p>' +
      (extraHtml || '') +
      (bullets && bullets.length ? '<ul class="amenities">' + bullets.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="tour-card__actions">' +
      '<a href="#services">Service details</a>' +
      '<a class="btn forest" href="#quote">Request a quote</a>' +
      '</div>' +
      '</div></article></section>';
  }

  const V = {};

  V.home = function () {
    const tourStops =
      '<div class="stops">' +
      // Stop 0: Arrival Hero
      '<section id="arrival" class="stop stop--intro stop--left" data-stop="arrival">' +
      '<div class="hero-tour">' +
      '<div class="hero-badge hero-anim"><span class="hero-badge-dot"></span>Prince George &amp; Northern BC</div>' +
      '<h1 class="hero-anim">Clean, safe, well-run buildings across northern BC.</h1>' +
      '<p class="hero-tour__text hero-anim">Janitorial crews, building maintenance and construction clean-up for commercial and industrial facilities. Scroll to walk through the 3D facility tour.</p>' +
      '<div class="hero-tour__actions hero-anim">' +
      '<a class="btn lime" href="#quote">Quote Request</a>' +
      '<a class="btn out" href="#overview" data-tour-jump="overview">Walk through the 3D site</a>' +
      '</div>' +
      '<div class="scroll-cue hero-anim"><span class="scroll-cue__line"></span>Scroll to lift the roof &amp; explore every zone</div>' +
      '</div></section>' +

      // Stop 1: Overview (Roof lifts off!) + Interactive Site Plan
      '<section id="overview" class="stop stop--intro stop--right" data-stop="overview">' +
      '<article class="tour-card tilt-card" data-reveal>' +
      '<div class="tour-card__body">' +
      '<div class="tour-card__eyebrow">One Contractor &middot; Five Environments</div>' +
      '<h2>Every zone, one point of contact</h2>' +
      '<p>From daily office sanitation to controlled data-centre builds and remote industrial camps, our supervised crews cover the entire footprint. Pick a zone on the plan or keep scrolling.</p>' +
      facilityPlanSvg(false) +
      '<div class="tour-card__actions">' +
      '<a href="#services">See all 6 services</a>' +
      '<a class="btn forest" href="#janitorial" data-tour-jump="janitorial">Start at Offices</a>' +
      '</div>' +
      '</div></article></section>' +

      // Stop 2: Janitorial & Commercial Offices (Left)
      stopCard('janitorial', 'left', 'room', 'Zone 01 · Commercial Offices', IC.broom,
        SERV[0][0], SERV[0][2], ['Commercial offices', 'Public & institutional'], SERV[0][3]) +

      // Stop 3: Building Maintenance & Facility Management (Right)
      stopCard('maintenance', 'right', 'room', 'Zone 02 · Operations Hub', IC.bld,
        SERV[1][0] + ' &amp; ' + SERV[2][0], SERV[1][2] + ' ' + SERV[2][2],
        ['Preventive rounds', 'One point of contact'], SERV[1][3].slice(0, 2).concat(SERV[2][3].slice(0, 2))) +

      // Stop 4: Pre & Post-Construction (Left)
      stopCard('construction', 'left', 'room', 'Zone 03 · Construction Bay', IC.post,
        'Pre &amp; Post-Construction Cleaning', SERV[4][2],
        ['Rough clean', 'Detail clean', 'Handover ready'], SERV[4][3]) +

      // Stop 5: Data Centres (Right)
      stopCard('datacentre', 'right', 'room', 'Zone 04 · Controlled Cleanroom', IC.pre,
        'Data-Centre &amp; Restricted Sites', IND[2][1],
        ['Controlled access', 'PPE &amp; spotters', 'No phones policy'],
        ['Dust-controlled cleaning', 'Raised-floor care', 'Site-specific orientation', 'Supervisor sign-off']) +

      // Stop 6: Industrial Plants & Rotation Crews (Left)
      stopCard('industrial', 'left', 'room', 'Zone 05 · Industrial &amp; Remote', IC.ind,
        SERV[5][0], SERV[5][2],
        ['14 days on / 7 off', 'Plants &amp; camps'], SERV[5][3]) +

      // Stop 7: Departure (Roof closes!)
      '<section id="departure" class="stop stop--outro stop--right" data-stop="departure">' +
      '<article class="tour-card tilt-card" data-reveal>' +
      '<div class="tour-card__body">' +
      '<div class="tour-card__eyebrow">Ready When You Are</div>' +
      '<h2>Tell us about your site.</h2>' +
      '<p>We visit your building, measure the space and send a clear written scope of work, schedule and price.</p>' +
      '<div class="tour-card__actions">' +
      '<a href="#arrival" data-tour-jump="arrival">Replay 3D tour</a>' +
      '<a class="btn lime" href="#quote">Quote Request</a>' +
      '</div>' +
      '</div></article></section>' +
      '</div>';

    const belowFold =
      '<div class="surface-white">' +
      '<section style="padding-top:48px"><div class="wrap"><div class="stats anim-group"><div class="stat anim-item"><strong>[X]+</strong><span>years of combined experience</span></div><div class="stat anim-item"><strong>[X]</strong><span>sites served</span></div><div class="stat anim-item"><strong>[X] hr</strong><span>quote response</span></div><div class="stat anim-item"><strong>Insured</strong><span>and WorkSafeBC registered [PLACEHOLDER]</span></div></div></div></section>' +
      '<section style="padding-top:24px"><div class="wrap"><h2>How a contract starts</h2><div class="cols c4 anim-group" style="margin-top:28px">' + [
        ['Site walk-through', 'We visit, measure the space and note what each area needs.'],
        ['Scope and quote', 'You receive a written scope of work, schedule and price.'],
        ['Crew on site', 'A supervised crew starts on the agreed date with a set rotation.'],
        ['Inspection and reporting', 'Supervisors inspect the work and report back to you regularly.']
      ].map(function (s, i) {
        return '<div class="step-card tilt-card anim-item"><div class="num">' + (i + 1) + '</div><h3 style="margin-top:10px">' + s[0] + '</h3><p class="small">' + s[1] + '</p></div>';
      }).join('') + '</div></div></section>' +
      '<section class="mist"><div class="wrap"><h2>Why Greenback</h2><div class="cols c3 anim-group" style="margin-top:28px">' + [
        ['Supervised crews', 'Every site has a supervisor who inspects and reports.'],
        ['Rotations that hold', 'Set schedules and cover so a shift is never short.'],
        ['Safety first', 'Site orientation, PPE and access rules, every time.'],
        ['Daily reporting', 'You hear what we found and what we fixed.'],
        ['Supplies handled', 'We order and restock so you do not have to.'],
        ['One point of contact', 'One phone number for every building.']
      ].map(function (s) {
        return '<div class="tile tilt-card anim-item"><h3>' + s[0] + '</h3><p>' + s[1] + '</p></div>';
      }).join('') + '</div></div></section>' +
      founder(false) +
      '<section class="surface-white"><div class="wrap"><h2>Recent work</h2><p class="lead">Drag the slider to compare before and after. [Replace with real project photos.]</p><div class="cols c3 anim-group">' + [0, 1, 2].map(function (i) {
        return '<div class="anim-item"><div class="ba"><div class="before">Before [photo]</div><div class="after" id="af' + i + '">After [photo]</div><input type="range" min="0" max="100" value="50" aria-label="Before and after slider ' + (i + 1) + '" data-ba="af' + i + '"></div><p class="small" style="margin-top:10px"><b style="color:var(--forest)">' + GAL[i][2] + '</b><br>' + GAL[i][0] + '</p></div>';
      }).join('') + '</div><p style="margin-top:24px"><a href="#gallery">See the gallery</a></p></div></section>' +
      '<section class="mist"><div class="wrap"><h2>What clients say</h2><div class="cols c2 anim-group" style="margin-top:24px"><div class="quote tilt-card anim-item">&ldquo;[Client quote, with permission.]&rdquo;<div class="small" style="font-style:normal;font-weight:500;color:var(--ink)">[Name, role, company]</div></div><div class="quote tilt-card anim-item">&ldquo;[Client quote, with permission.]&rdquo;<div class="small" style="font-style:normal;font-weight:500;color:var(--ink)">[Name, role, company]</div></div></div></div></section>' +
      '<section class="surface-white"><div class="wrap"><h2>Questions we hear</h2><div style="margin-top:24px">' + faq() + '</div></div></section>' +
      '<section class="mist"><div class="wrap"><h2>From the blog</h2><div class="cols c3 anim-group" style="margin-top:24px">' + POSTS.map(function (p) {
        return '<div class="post tilt-card anim-item"><div class="tag">' + p[0] + '</div><h3 style="margin-top:6px">' + p[1] + '</h3><a class="small" href="#blogs">Read more</a></div>';
      }).join('') + '</div></div></section>' +
      '<section class="navy dark"><div class="wrap cols c2" style="gap:48px"><div><h2>Request a quote</h2><p style="max-width:44ch">Tell us about your building or project and we will arrange a site walk-through.</p><p style="margin-top:24px"><b>(250) 204-3721</b><br>greenbackbuildingmanagement@outlook.com<br><br>1717 3rd Avenue, Unit #114<br>Prince George, BC V2L 3G7, Canada</p><p style="margin-top:20px"><a href="#quote">Use the full quote form</a></p></div>' + shortForm() + '</div></section>' +
      '</div>';

    return tourStops + belowFold;
  };

  V.about = function () {
    return head('About Us', 'A Prince George company built around reliable crews.') +
      '<section class="surface-white" style="padding-bottom:0"><div class="wrap">' + pic('team', 0, 340) + '</div></section>' +
      '<section class="surface-white"><div class="wrap cols c2" style="gap:56px"><div><h2>Our story</h2><p>Greenback Building Management Inc. was founded in XX in Prince George, BC. We serve XX sites across northern BC, including XX, with crews that are trained, supervised and backed up.</p></div><div><h2>Our mission</h2><p>To keep commercial and industrial buildings clean, safe and well run, with supervised crews that show up, follow the rules and report back.</p></div></div></section>' +
      founder(true) +
      message() +
      '<section class="surface-white"><div class="wrap"><h2>What we stand for</h2><div class="cols c3 anim-group" style="margin-top:28px">' + [
        ['Show up', 'Rotations and cover so every shift is staffed.'],
        ['Stay safe', 'Site orientation, PPE and access rules, every time.'],
        ['Tell the truth', 'Honest reporting, including when something goes wrong.']
      ].map(function (s) {
        return '<div class="tile tilt-card anim-item"><h3>' + s[0] + '</h3><p>' + s[1] + '</p></div>';
      }).join('') + '</div></div></section>' +
      '<section class="mist"><div class="wrap"><h2>Safety and compliance</h2><div class="cols c2" style="margin-top:24px"><ul style="padding-left:20px"><li>Site-specific orientation before the first shift</li><li>Required PPE on every site</li><li>Barricade, access and red-ribbon rules followed</li><li>Spotters followed in controlled areas</li></ul><ul style="padding-left:20px"><li>Liability insurance: [PLACEHOLDER]</li><li>WorkSafeBC registration: [PLACEHOLDER]</li><li>Certifications: [PLACEHOLDER]</li><li>Supervisor inspections on every site</li></ul></div></div></section>' +
      '<section class="surface-white"><div class="wrap"><h2>Leadership</h2><div class="cols c4" style="margin-top:24px"><div class="tilt-card"><div class="ph m" style="min-height:200px">[Photo]</div><h3 style="margin-top:12px;font-size:18px">Kathleen Mitchell</h3><p class="small">Founder</p></div></div></div></section>' +
      quoteBand();
  };

  V.services = function () {
    return head('Services', 'Six services, one contractor, one point of contact.') +
      '<section class="surface-white"><div class="wrap anim-group">' + SERV.map(function (s, i) {
        return '<div class="cols c2 anim-item" style="gap:40px;padding:36px 0;border-top:' + (i ? '1px solid var(--rule)' : '0') + '"><div class="tile tilt-card" style="border-top:3px solid var(--forest)">' + IC[s[1]] + '<h2>' + s[0] + '</h2><p>' + s[2] + '</p></div><div><h3>What is included</h3><ul style="padding-left:20px">' + s[3].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><p style="margin-top:16px"><a href="#quote">Request a quote for this service</a></p></div></div>';
      }).join('') + '</div></section><section class="mist"><div class="wrap"><h2>Common questions</h2><div style="margin-top:20px">' + faq() + '</div></div></section>' + quoteBand();
  };

  V.industries = function () {
    return head('Industries', 'The sites we clean, and what each one needs.') +
      '<section class="surface-white"><div class="wrap anim-group">' + IND.map(function (s, i) {
        return '<div class="cols c2 anim-item" style="gap:40px;padding:32px 0;border-top:' + (i ? '1px solid var(--rule)' : '0') + '"><div class="tile tilt-card"><h2>' + s[0] + '</h2><p>' + s[1] + '</p></div><div><h3>Services that fit</h3><p>' + s[2] + '</p><p style="margin-top:12px"><a href="#quote">Request a quote</a></p></div></div>';
      }).join('') + '</div></section>' + quoteBand();
  };

  V.careers = function () {
    return head('Careers at Greenback Building Management INC.', 'Join our team and be a part of a company that values excellence, innovation, and growth. At GREENBACK, we believe in empowering our employees and creating a positive work environment that fosters collaboration and professional development.') +
      '<section class="surface-white"><div class="wrap cols c2" style="gap:56px;align-items:start"><div><h2>Job Vacancy</h2><div class="vac"><h3>Professional Cleaner</h3><dl><dt>Location</dt><dd>[City/Area]</dd><dt>Job Type</dt><dd>Full-Time / Part-Time / Contract</dd><dt>Salary</dt><dd>Competitive, based on experience</dd><dt>Start Date</dt><dd>Immediate</dd></dl><a class="btn forest" href="#apply" id="ap1">Apply now</a></div></div><div id="apply"><h2>Apply</h2><div class="formcard tilt-card" style="border:1px solid var(--rule)"><form id="cf" novalidate><div class="field"><label for="cf-n">Full Name <span class="req">*</span></label><input id="cf-n" required autocomplete="name"><div class="err">Enter your full name.</div></div><div class="field"><label for="cf-e">Email Address <span class="req">*</span></label><input id="cf-e" type="email" required autocomplete="email"><div class="err">Enter a valid email address.</div></div><div class="field"><label for="cf-p">Phone Number <span class="req">*</span></label><input id="cf-p" type="tel" required autocomplete="tel"><div class="err">Enter your phone number.</div></div><div class="field"><label for="cf-b">Date of Birth</label><input id="cf-b" type="date"></div><div class="field"><label for="cf-r">Position Applying For <span class="req">*</span></label><select id="cf-r"><option>Professional Cleaner</option></select></div><div class="row2"><div class="field"><label for="cf-x">Experience (Years)</label><input id="cf-x" type="number" min="0" max="60"></div><div class="field"><label for="cf-q">Highest Qualification</label><input id="cf-q"></div></div><div class="field"><label for="cf-f">Upload Resume (PDF/DOC) <span class="req">*</span></label><input id="cf-f" type="file" accept=".pdf,.doc,.docx" required><div class="err">Attach your resume.</div></div><div class="field"><label for="cf-w">Why do you want to join us?</label><textarea id="cf-w"></textarea></div><button class="btn navy" type="submit">Submit Application</button></form><div class="ok" id="cf-ok"><h3>Application received (demo)</h3><p>This static preview does not store applications yet.</p></div></div></div></div></section>';
  };

  V.gallery = function () {
    return head('Gallery', 'Real sites, real crews. [Replace placeholders with project photos.]') +
      '<section class="surface-white"><div class="wrap"><div class="chips" id="chips"></div><div class="gal anim-group" id="gal"></div></div></section>' +
      quoteBand();
  };

  V.blogs = function () {
    return head('Blogs', 'Practical guidance on cleaning, maintenance and construction clean-up.') +
      '<section class="surface-white"><div class="wrap"><div class="cols c3 anim-group">' + POSTS.map(function (p, idx) {
        return '<article class="post tilt-card anim-item"><div style="margin-bottom:14px">' + pic('blog-' + (idx + 1), idx + 1, 150) + '</div><div class="tag">' + p[0] + '</div><h3 style="margin-top:6px">' + p[1] + '</h3><p class="small">' + p[2] + '</p></article>';
      }).join('') + '</div></div></section>' +
      '<section class="mist"><div class="wrap cols c2" style="gap:40px;align-items:center"><div><h2>Get new posts by email</h2><p>One short email when we publish. No spam.</p></div><form id="nl" class="formcard tilt-card" novalidate><label for="nl-e">Email</label><input id="nl-e" type="email" required><div class="err">Enter a valid email address.</div><button class="btn forest" type="submit" style="margin-top:12px">Subscribe</button><div class="ok" id="nl-ok"><p>Subscribed (preview).</p></div></form></div></section>';
  };

  V.contact = function () {
    return head('Contact Us', 'Call, email or send a note. We reply within [PLACEHOLDER] business hours.') +
      '<section class="surface-white"><div class="wrap cols c2" style="gap:56px"><div><h3>Phone</h3><p>(250) 204-3721</p><h3 style="margin-top:20px">Email</h3><p>greenbackbuildingmanagement@outlook.com</p><h3 style="margin-top:20px">Address</h3><p>1717 3rd Avenue, Unit #114<br>Prince George, BC V2L 3G7, Canada</p><h3 style="margin-top:20px">Hours</h3><p>[PLACEHOLDER: business hours]</p><h3 style="margin-top:20px">Service area</h3><p>Prince George and northern BC. [Other regions: PLACEHOLDER]</p><div class="ph m" style="min-height:200px;margin-top:20px">[Map: northern BC service area]</div></div><div><h2>Send a message</h2>' + shortForm() + '</div></div></section>';
  };

  V.quote = function () {
    return head('Quote Request', 'Tell us about your building or project. We will arrange a site walk-through.') +
      '<section class="surface-white"><div class="wrap" style="max-width:720px">' + shortForm() + '<p class="small" style="margin-top:16px">Prefer to talk? Call (250) 204-3721.</p></div></section>';
  };

  function openLightbox(idx, title, subtitle) {
    const lb = document.getElementById('lightbox');
    const body = document.getElementById('lightbox-body');
    if (!lb || !body) return;
    body.innerHTML = pic('gallery-' + (idx + 1), idx, 360) + '<h3 style="margin-top:14px">' + title + '</h3><p class="small">' + subtitle + '</p>';
    lb.classList.add('open');
  }

  function run() {
    let h = (location.hash || '#home').slice(1);
    const tourStopSlugs = ['arrival', 'overview', 'janitorial', 'maintenance', 'construction', 'datacentre', 'industrial', 'departure'];
    let jumpToStop = null;
    if (tourStopSlugs.indexOf(h) !== -1) {
      jumpToStop = h;
      h = 'home';
    } else if (!V[h]) {
      h = 'home';
    }

    document.body.classList.toggle('subpage', h !== 'home');
    document.documentElement.dataset.stop = h === 'home' ? 'arrival' : '';

    const app = document.getElementById('app');
    app.classList.remove('page-enter');
    void app.offsetWidth;
    app.classList.add('page-enter');
    app.innerHTML = V[h]();

    // Populate minimap
    const mm = document.getElementById('minimap-plan');
    if (mm) mm.innerHTML = facilityPlanSvg(true);

    const matched = PAGES.filter(function (p) { return p[0] === h; })[0];
    document.title = (h === 'home' ? 'Greenback Building Management' : (matched ? matched[1] : 'Quote Request') + ' | Greenback');

    const menuHtml = PAGES.map(function (p) {
      return '<li><a href="#' + p[0] + '" class="' + (p[0] === h ? 'on' : '') + '">' + p[1] + '</a></li>';
    }).join('') + '<li><a href="#quote" class="btn lime">Quote Request</a></li>';
    document.getElementById('menu').innerHTML = menuHtml;

    document.getElementById('nv').classList.remove('open');
    document.getElementById('bg').setAttribute('aria-expanded', 'false');

    if (window.GreenbackMotion && !jumpToStop) {
      window.GreenbackMotion.scrollToTopImmediate();
    } else if (!jumpToStop) {
      window.scrollTo(0, 0);
    }

    bindShort();

    document.querySelectorAll('[data-ba]').forEach(function (r) {
      r.addEventListener('input', function () {
        document.getElementById(r.dataset.ba).style.clipPath = 'inset(0 0 0 ' + r.value + '%)';
      });
    });

    const nl = document.getElementById('nl');
    if (nl) {
      nl.addEventListener('submit', function (e) {
        e.preventDefault();
        const el = document.getElementById('nl-e');
        const g = /\S+@\S+\.\S+/.test(el.value);
        nl.classList.toggle('bad', !g);
        if (g) document.getElementById('nl-ok').style.display = 'block';
      });
    }

    const cf = document.getElementById('cf');
    if (cf) {
      cf.addEventListener('submit', function (e) {
        e.preventDefault();
        let ok = true;
        [
          ['cf-n', function (v) { return v.trim() !== ''; }],
          ['cf-e', function (v) { return /\S+@\S+\.\S+/.test(v); }],
          ['cf-p', function (v) { return v.trim() !== ''; }],
          ['cf-f', function (v) { return v !== ''; }]
        ].forEach(function (c) {
          const el = document.getElementById(c[0]);
          const g = c[1](el.value);
          el.closest('.field').classList.toggle('bad', !g);
          if (!g) ok = false;
        });
        if (ok) {
          cf.style.display = 'none';
          document.getElementById('cf-ok').style.display = 'block';
        }
      });
      const a1 = document.getElementById('ap1');
      if (a1) {
        a1.addEventListener('click', function (e) {
          e.preventDefault();
          document.getElementById('apply').scrollIntoView({ behavior: 'smooth' });
        });
      }
    }

    const gal = document.getElementById('gal');
    if (gal) {
      const cats = ['All'].concat(SERV.map(function (s) { return s[0]; }));
      let cur = 'All';
      const draw = function () {
        document.getElementById('chips').innerHTML = cats.map(function (c) {
          return '<button class="chip' + (c === cur ? ' on' : '') + '" data-c="' + c + '">' + c + '</button>';
        }).join('');

        gal.innerHTML = GAL.filter(function (g) { return cur === 'All' || g[0] === cur; }).map(function (g) {
          const idx = GAL.indexOf(g);
          return '<figure class="tilt-card" data-gal-idx="' + idx + '">' + pic('gallery-' + (idx + 1), idx, 220) + '<figcaption><b>' + g[2] + '</b><br>' + g[0] + ' &middot; ' + g[1] + '</figcaption></figure>';
        }).join('') || '<p>No photos in this category yet.</p>';

        document.querySelectorAll('.chip').forEach(function (b) {
          b.addEventListener('click', function () {
            cur = b.dataset.c;
            draw();
            if (window.GreenbackMotion) window.GreenbackMotion.refresh();
          });
        });

        document.querySelectorAll('[data-gal-idx]').forEach(function (fig) {
          fig.addEventListener('click', function () {
            const idx = parseInt(fig.dataset.galIdx, 10);
            const g = GAL[idx];
            if (g) openLightbox(idx, g[2], g[0] + ' · ' + g[1]);
          });
        });
      };
      draw();
    }

    if (window.GreenbackMotion) {
      window.GreenbackMotion.refresh();
      if (jumpToStop) {
        requestAnimationFrame(function () {
          window.GreenbackMotion.scrollToStop(jumpToStop);
        });
      }
    }
  }

  // Initialize fixed 3D WebGL stage once on boot
  if (window.GreenbackFacility3D) {
    window.GreenbackFacility3D.init();
  }

  window.addEventListener('hashchange', run);

  document.getElementById('bg').addEventListener('click', function () {
    const n = document.getElementById('nv');
    const o = n.classList.toggle('open');
    this.setAttribute('aria-expanded', o);
  });

  window.addEventListener('scroll', function () {
    document.getElementById('hd').classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  const lb = document.getElementById('lightbox');
  const lbClose = document.getElementById('lightbox-close');
  if (lb && lbClose) {
    lbClose.addEventListener('click', function () { lb.classList.remove('open'); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('open'); });
  }

  run();
})();
