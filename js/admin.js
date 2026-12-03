/* ==========================================================================
   Greenback Building Management Inc. — Admin Portal (/admin)
   Supports Cloudflare Workers (KV + R2) and Local Preview (localStorage)
   ========================================================================== */

(function () {
  const LOCAL_STORAGE_KEY = "greenback_admin_content_v1";
  const LOCAL_AUTH_KEY = "greenback_admin_local_auth";
  const LOCAL_DEFAULT_PASS = "greenback2026";
  const SECTIONS = ["blogs", "gallery", "careers", "services"];

  let state = {
    mode: "local", // "cloudflare" | "local"
    authenticated: false,
    activeTab: "blogs",
    editingIndex: null, // null = adding new, number = editing existing
    toastTimer: null
  };

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "service-" + Date.now();
  }

  function getData() {
    return window.GREENBACK_DATA;
  }

  function getSectionItems(section) {
    const D = getData();
    if (!D) return [];
    if (section === "careers") {
      return (D.careers && Array.isArray(D.careers.roles)) ? D.careers.roles : [];
    }
    return Array.isArray(D[section]) ? D[section] : [];
  }

  function setSectionItems(section, items) {
    const D = getData();
    if (!D) return;
    if (section === "careers") {
      D.careers = D.careers || { perks: [], roles: [] };
      D.careers.roles = items;
    } else {
      D[section] = items;
    }
  }

  function readLocalOverrides() {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function writeLocalOverrides(section, items) {
    const current = readLocalOverrides();
    current[section] = items;
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(current));
  }

  function applyOverrides(overrides) {
    if (!overrides || typeof overrides !== "object") return;
    SECTIONS.forEach(function (sec) {
      if (Array.isArray(overrides[sec])) {
        setSectionItems(sec, overrides[sec]);
      }
    });
  }

  async function loadDynamicContent() {
    try {
      const res = await fetch("/api/content", { cache: "no-store" });
      const contentType = res.headers.get("content-type") || "";
      if (res.ok && contentType.includes("application/json")) {
        const json = await res.json();
        if (json && json.mode === "cloudflare") {
          state.mode = "cloudflare";
          applyOverrides(json.data);
          return;
        }
      }
    } catch (_) {
      // Fall back to localStorage preview mode
    }

    state.mode = "local";
    applyOverrides(readLocalOverrides());
  }

  async function checkAuth() {
    if (state.mode === "cloudflare") {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const json = await res.json();
        state.authenticated = Boolean(json && json.authenticated);
      } catch (_) {
        state.authenticated = false;
      }
    } else {
      state.authenticated = sessionStorage.getItem(LOCAL_AUTH_KEY) === "1";
    }
  }

  async function saveSection(section, items) {
    if (state.mode === "cloudflare") {
      const res = await fetch("/api/content/" + encodeURIComponent(section), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items })
      });
      const json = await res.json().catch(function () { return {}; });
      if (!res.ok) {
        throw new Error(json.error || "Failed to save changes.");
      }
    } else {
      writeLocalOverrides(section, items);
    }
    setSectionItems(section, items);
  }

  function compressImageToDataUrl(file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          const maxW = 1200;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.onerror = function () { reject(new Error("Invalid image file.")); };
        img.src = ev.target.result;
      };
      reader.onerror = function () { reject(new Error("Could not read file.")); };
      reader.readAsDataURL(file);
    });
  }

  async function uploadImage(file) {
    if (state.mode === "cloudflare") {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json().catch(function () { return {}; });
      if (!res.ok || !json.url) {
        throw new Error(json.error || "Image upload failed.");
      }
      return json.url;
    }
    return compressImageToDataUrl(file);
  }

  function showToast(msg, isError) {
    const el = document.getElementById("admin-toast");
    if (!el) return;
    el.textContent = msg;
    el.className = "admin-toast is-visible" + (isError ? " is-error" : "");
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      el.classList.remove("is-visible");
    }, 3200);
  }

  function renderLoginView() {
    const localNote = state.mode === "local"
      ? '<p class="admin-local-hint"><i class="ri-information-line" aria-hidden="true"></i> <strong>Local Preview Mode:</strong> Changes save to your browser. Default passcode: <code>' + LOCAL_DEFAULT_PASS + "</code></p>"
      : "";

    return (
      '<section class="admin-shell">' +
      '<div class="container admin-login-wrap">' +
      '<div class="admin-login-card">' +
      '<span class="eyebrow">GREENBACK ADMIN PORTAL</span>' +
      '<h1 class="admin-login-title">Sign In to Manage Content</h1>' +
      '<p class="admin-login-sub">Add, edit, or remove Blogs, Gallery photos, Careers, and Services.</p>' +
      localNote +
      '<form id="admin-login-form" class="admin-login-form">' +
      '<div class="form-field">' +
      '<label for="admin-password">Admin Password</label>' +
      '<input id="admin-password" type="password" class="form-control" placeholder="Enter admin password" required autocomplete="current-password">' +
      "</div>" +
      '<p class="form-error" id="admin-login-error" hidden></p>' +
      '<button type="submit" class="btn btn-primary" style="width:100%">Sign In <i class="ri-login-box-line" aria-hidden="true"></i></button>' +
      "</form>" +
      '<div class="admin-login-foot"><a href="/" data-route="/" class="text-link"><i class="ri-arrow-left-line" aria-hidden="true"></i> Back to Public Website</a></div>' +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderFormFields(tab, item) {
    if (tab === "blogs") {
      return (
        '<div class="form-grid-2">' +
        '<div class="form-field"><label for="af-title">Article Title *</label><input id="af-title" class="form-control" required value="' + esc(item.title || "") + '" placeholder="e.g. Winter Floor Care Checklist"></div>' +
        '<div class="form-field"><label for="af-category">Category *</label><input id="af-category" class="form-control" required value="' + esc(item.category || "Operations") + '" placeholder="e.g. Construction, Facility Care"></div>' +
        "</div>" +
        '<div class="form-grid-2">' +
        '<div class="form-field"><label for="af-date">Published Date</label><input id="af-date" class="form-control" value="' + esc(item.date || "December 2026") + '"></div>' +
        '<div class="form-field"><label for="af-readTime">Read Time</label><input id="af-readTime" class="form-control" value="' + esc(item.readTime || "4 min read") + '"></div>' +
        "</div>" +
        '<div class="form-field"><label for="af-excerpt">Short Summary *</label><textarea id="af-excerpt" class="form-control" rows="2" required placeholder="1-2 sentence preview shown on the Blogs card...">' + esc(item.excerpt || "") + "</textarea></div>" +
        '<div class="form-field"><label for="af-body">Full Article Content *</label><textarea id="af-body" class="form-control" rows="5" required placeholder="Write the full article text...">' + esc(item.body || "") + "</textarea></div>"
      );
    }

    if (tab === "gallery") {
      const cats = ["Commercial", "Industrial", "Construction", "Transformations"];
      const catOpts = cats.map(function (c) {
        return '<option value="' + esc(c) + '"' + (item.category === c ? " selected" : "") + ">" + esc(c) + "</option>";
      }).join("");

      return (
        '<div class="form-grid-2">' +
        '<div class="form-field"><label for="af-title">Photo Title *</label><input id="af-title" class="form-control" required value="' + esc(item.title || "") + '" placeholder="e.g. Data Center HEPA Extraction"></div>' +
        '<div class="form-field"><label for="af-category">Category *</label><select id="af-category" class="form-control" required>' + catOpts + "</select></div>" +
        "</div>" +
        '<div class="form-grid-2">' +
        '<div class="form-field"><label for="af-src">Image URL / Path *</label><input id="af-src" class="form-control" required value="' + esc(item.src || "") + '" placeholder="/assets/images/..."></div>' +
        '<div class="form-field"><label for="af-file">Or Upload Image File</label><input id="af-file" type="file" accept="image/*" class="form-control admin-file-input"></div>' +
        "</div>" +
        '<div class="form-field"><label for="af-caption">Caption *</label><textarea id="af-caption" class="form-control" rows="2" required placeholder="Brief description of the project or crew shown...">' + esc(item.caption || "") + "</textarea></div>"
      );
    }

    if (tab === "careers") {
      const types = ["Full-Time", "Part-Time", "Full-Time / Part-Time", "Contract"];
      const typeOpts = types.map(function (t) {
        return '<option value="' + esc(t) + '"' + (item.type === t ? " selected" : "") + ">" + esc(t) + "</option>";
      }).join("");
      const bulletsText = Array.isArray(item.bullets) ? item.bullets.join("\n") : "";

      return (
        '<div class="form-grid-2">' +
        '<div class="form-field"><label for="af-title">Job Title *</label><input id="af-title" class="form-control" required value="' + esc(item.title || "") + '" placeholder="e.g. Commercial Janitorial Lead"></div>' +
        '<div class="form-field"><label for="af-type">Employment Type *</label><select id="af-type" class="form-control" required>' + typeOpts + "</select></div>" +
        "</div>" +
        '<div class="form-field"><label for="af-location">Location *</label><input id="af-location" class="form-control" required value="' + esc(item.location || "Prince George, BC") + '"></div>' +
        '<div class="form-field"><label for="af-desc">Role Description *</label><textarea id="af-desc" class="form-control" rows="3" required placeholder="Describe daily responsibilities...">' + esc(item.desc || "") + "</textarea></div>" +
        '<div class="form-field"><label for="af-bullets">Requirements (one per line)</label><textarea id="af-bullets" class="form-control" rows="3" placeholder="Reliable transportation&#10;PPE orientation provided">' + esc(bulletsText) + "</textarea></div>"
      );
    }

    // Services
    const bulletsText = Array.isArray(item.bullets) ? item.bullets.join("\n") : "";
    return (
      '<div class="form-grid-2">' +
      '<div class="form-field"><label for="af-title">Service Title *</label><input id="af-title" class="form-control" required value="' + esc(item.title || "") + '" placeholder="e.g. Data Center Cleaning"></div>' +
      '<div class="form-field"><label for="af-slug">URL Slug</label><input id="af-slug" class="form-control" value="' + esc(item.slug || "") + '" placeholder="auto-generated-from-title"></div>' +
      "</div>" +
      '<div class="form-grid-2">' +
      '<div class="form-field"><label for="af-image">Service Image URL / Path *</label><input id="af-image" class="form-control" required value="' + esc(item.image || "/assets/images/service-industrial.jpg") + '"></div>' +
      '<div class="form-field"><label for="af-file">Or Upload Image File</label><input id="af-file" type="file" accept="image/*" class="form-control admin-file-input"></div>' +
      "</div>" +
      '<div class="form-field"><label for="af-shortDesc">Short Card Description *</label><textarea id="af-shortDesc" class="form-control" rows="2" required placeholder="Shown on the Home & Services cards...">' + esc(item.shortDesc || "") + "</textarea></div>" +
      '<div class="form-field"><label for="af-bullets">Key Highlights (one per line)</label><textarea id="af-bullets" class="form-control" rows="3" placeholder="ESD-safe protocols&#10;HEPA particulate extraction">' + esc(bulletsText) + "</textarea></div>"
    );
  }

  function renderItemRow(tab, item, idx) {
    let thumb = "";
    let meta = "";
    let title = item.title || "Untitled";
    let sub = "";

    if (tab === "blogs") {
      meta = esc(item.category) + " &middot; " + esc(item.date);
      sub = item.excerpt || "";
    } else if (tab === "gallery") {
      thumb = '<img src="' + esc(item.src) + '" alt="' + esc(title) + '" class="admin-item-thumb">';
      meta = esc(item.category);
      sub = item.caption || "";
    } else if (tab === "careers") {
      meta = esc(item.type) + " &middot; " + esc(item.location);
      sub = item.desc || "";
    } else if (tab === "services") {
      thumb = '<img src="' + esc(item.image) + '" alt="' + esc(title) + '" class="admin-item-thumb">';
      meta = "/services/" + esc(item.slug);
      sub = item.shortDesc || "";
    }

    return (
      '<div class="admin-item-card">' +
      thumb +
      '<div class="admin-item-body">' +
      '<span class="admin-item-meta">' + meta + "</span>" +
      '<h3 class="admin-item-title">' + esc(title) + "</h3>" +
      '<p class="admin-item-sub">' + esc(sub) + "</p>" +
      "</div>" +
      '<div class="admin-item-actions">' +
      '<button type="button" class="btn btn-outline btn-sm admin-edit-btn" data-index="' + idx + '"><i class="ri-edit-line" aria-hidden="true"></i> Edit</button>' +
      '<button type="button" class="btn btn-sm admin-del-btn" data-index="' + idx + '"><i class="ri-delete-bin-line" aria-hidden="true"></i></button>' +
      "</div>" +
      "</div>"
    );
  }

  function renderDashboardView() {
    const tab = state.activeTab;
    const items = getSectionItems(tab);
    const editingItem = state.editingIndex !== null && items[state.editingIndex] ? items[state.editingIndex] : {};
    const isEditing = state.editingIndex !== null;

    const tabsMeta = [
      { id: "blogs", label: "Blogs", icon: "ri-article-line", count: getSectionItems("blogs").length },
      { id: "gallery", label: "Gallery", icon: "ri-image-2-line", count: getSectionItems("gallery").length },
      { id: "careers", label: "Careers", icon: "ri-briefcase-line", count: getSectionItems("careers").length },
      { id: "services", label: "Services", icon: "ri-tools-line", count: getSectionItems("services").length }
    ];

    const tabsHtml = tabsMeta.map(function (t) {
      return (
        '<button type="button" class="admin-tab-btn' + (t.id === tab ? " is-active" : "") + '" data-admin-tab="' + t.id + '">' +
        '<i class="' + t.icon + '" aria-hidden="true"></i> ' + t.label +
        ' <span class="admin-tab-count">' + t.count + "</span>" +
        "</button>"
      );
    }).join("");

    const modeBadge = state.mode === "cloudflare"
      ? '<span class="admin-mode-badge is-live"><i class="ri-cloud-line" aria-hidden="true"></i> Cloudflare Live</span>'
      : '<span class="admin-mode-badge"><i class="ri-computer-line" aria-hidden="true"></i> Local Preview</span>';

    const itemsHtml = items.length
      ? items.map(function (it, idx) { return renderItemRow(tab, it, idx); }).join("")
      : '<p class="admin-empty">No items in this section yet. Use the form to add one.</p>';

    const singularLabels = {
      blogs: "Blog Post",
      gallery: "Gallery Photo",
      careers: "Career",
      services: "Service"
    };
    const formTitle = (isEditing ? "Edit " : "Add New ") + (singularLabels[tab] || "Item");

    return (
      '<section class="admin-shell">' +
      '<div class="container">' +
      '<div class="admin-topbar">' +
      "<div>" +
      '<span class="eyebrow" style="margin-bottom:4px">CONTENT MANAGEMENT</span>' +
      '<h1 class="admin-heading">Greenback Admin Portal ' + modeBadge + "</h1>" +
      "</div>" +
      '<div class="admin-topbar-actions">' +
      '<button type="button" class="btn btn-outline btn-sm" id="admin-export-btn"><i class="ri-download-line" aria-hidden="true"></i> Export data.js</button>' +
      (state.mode === "local" ? '<button type="button" class="btn btn-outline btn-sm" id="admin-reset-btn">Reset Defaults</button>' : "") +
      '<a href="/" data-route="/" class="btn btn-outline btn-sm">View Live Site <i class="ri-external-link-line" aria-hidden="true"></i></a>' +
      '<button type="button" class="btn btn-primary btn-sm" id="admin-logout-btn">Sign Out</button>' +
      "</div>" +
      "</div>" +
      '<div class="admin-tabs" role="tablist">' + tabsHtml + "</div>" +
      '<div class="admin-grid">' +
      '<div class="admin-form-card">' +
      '<div class="admin-form-head">' +
      "<h2>" + formTitle + "</h2>" +
      (isEditing ? '<button type="button" class="text-link" id="admin-cancel-edit">Cancel Edit</button>' : "") +
      "</div>" +
      '<form id="admin-item-form">' +
      renderFormFields(tab, editingItem) +
      '<div class="admin-form-submit">' +
      '<button type="submit" class="btn btn-primary" id="admin-save-btn">' + (isEditing ? "Save Changes" : "Add &amp; Publish") + ' <i class="ri-check-line" aria-hidden="true"></i></button>' +
      "</div>" +
      "</form>" +
      "</div>" +
      '<div class="admin-list-col">' +
      '<h2 class="admin-list-heading">Current ' + tab.charAt(0).toUpperCase() + tab.slice(1) + " (" + items.length + ")</h2>" +
      '<div class="admin-items-list">' + itemsHtml + "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="admin-toast" id="admin-toast" role="status" aria-live="polite"></div>' +
      "</section>"
    );
  }

  function render() {
    document.title = "Admin Portal | Greenback Building Management Inc.";
    return state.authenticated ? renderDashboardView() : renderLoginView();
  }

  function rerenderInPlace() {
    const appEl = document.getElementById("app");
    if (!appEl) return;
    appEl.innerHTML = render();
    init();
  }

  function buildItemFromForm(tab, form, existingItem) {
    const val = function (id) {
      const el = form.querySelector("#" + id);
      return el ? el.value.trim() : "";
    };

    if (tab === "blogs") {
      const title = val("af-title");
      return {
        slug: (existingItem && existingItem.slug) || slugify(title),
        category: val("af-category") || "Operations",
        date: val("af-date") || "December 2026",
        readTime: val("af-readTime") || "4 min read",
        title: title,
        excerpt: val("af-excerpt"),
        body: val("af-body")
      };
    }

    if (tab === "gallery") {
      return {
        src: val("af-src"),
        title: val("af-title"),
        category: val("af-category") || "Commercial",
        caption: val("af-caption")
      };
    }

    if (tab === "careers") {
      const bullets = val("af-bullets").split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      return {
        title: val("af-title"),
        type: val("af-type") || "Full-Time",
        location: val("af-location") || "Prince George, BC",
        desc: val("af-desc"),
        bullets: bullets.length ? bullets : ["Safety orientation and PPE provided"]
      };
    }

    // Services
    const title = val("af-title");
    const slug = val("af-slug") || (existingItem && existingItem.slug) || slugify(title);
    const shortDesc = val("af-shortDesc");
    const bullets = val("af-bullets").split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    const num = (existingItem && existingItem.num) || String(getSectionItems("services").length + 1).padStart(2, "0");

    return Object.assign({}, existingItem || {}, {
      slug: slug,
      num: num,
      title: title,
      shortDesc: shortDesc,
      image: val("af-image") || "/assets/images/service-industrial.jpg",
      imageAlt: title + " by Greenback Building Management Inc.",
      eyebrow: (existingItem && existingItem.eyebrow) || (num + " — " + title.toUpperCase()),
      sectionTitle: (existingItem && existingItem.sectionTitle) || title,
      sectionDesc: shortDesc,
      bullets: bullets.length ? bullets : ["Supervised crews", "Written scope & inspection checklist"],
      ctaLabel: "Explore " + title,
      heroSubtitle: shortDesc,
      includedIntro: (existingItem && existingItem.includedIntro) || "Typical scope covered. Exact tasks and frequencies are confirmed in your written scope of work.",
      includedCards: (existingItem && existingItem.includedCards) || [
        { icon: "ri-shield-check-line", title: "Supervised crews", desc: "Trained teams with active site supervision on every shift." },
        { icon: "ri-file-list-3-line", title: "Clear scope", desc: "Written checklist and inspection reporting included." }
      ],
      fitCards: (existingItem && existingItem.fitCards) || [
        { title: "Commercial & Industrial", desc: "Reliable scheduling tailored to your building operations." }
      ],
      faqs: (existingItem && existingItem.faqs) || [
        { q: "How do we get a quote?", a: "Call (250) 204-3721 or submit the Quote Request form for a site walk-through." }
      ]
    });
  }

  function init() {
    const loginForm = document.getElementById("admin-login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const passEl = document.getElementById("admin-password");
        const errEl = document.getElementById("admin-login-error");
        const password = passEl ? passEl.value : "";

        if (state.mode === "cloudflare") {
          try {
            const res = await fetch("/api/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ password: password })
            });
            const json = await res.json().catch(function () { return {}; });
            if (!res.ok || !json.authenticated) {
              throw new Error(json.error || "Invalid password.");
            }
            state.authenticated = true;
            rerenderInPlace();
          } catch (err) {
            if (errEl) {
              errEl.textContent = err.message;
              errEl.hidden = false;
            }
          }
        } else {
          if (password === LOCAL_DEFAULT_PASS) {
            sessionStorage.setItem(LOCAL_AUTH_KEY, "1");
            state.authenticated = true;
            rerenderInPlace();
          } else if (errEl) {
            errEl.textContent = "Incorrect passcode. Use \"" + LOCAL_DEFAULT_PASS + "\" in Local Preview Mode.";
            errEl.hidden = false;
          }
        }
      });
      return;
    }

    // Dashboard listeners
    document.querySelectorAll("[data-admin-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeTab = btn.getAttribute("data-admin-tab");
        state.editingIndex = null;
        rerenderInPlace();
      });
    });

    const logoutBtn = document.getElementById("admin-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async function () {
        if (state.mode === "cloudflare") {
          await fetch("/api/logout", { method: "POST" }).catch(function () {});
        } else {
          sessionStorage.removeItem(LOCAL_AUTH_KEY);
        }
        state.authenticated = false;
        state.editingIndex = null;
        rerenderInPlace();
      });
    }

    const exportBtn = document.getElementById("admin-export-btn");
    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        const content = "/* Exported from Greenback Admin Portal */\nwindow.GREENBACK_DATA = " + JSON.stringify(getData(), null, 2) + ";\n";
        const blob = new Blob([content], { type: "application/javascript" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "data.js";
        a.click();
        URL.revokeObjectURL(url);
        showToast("Downloaded updated data.js!");
      });
    }

    const resetBtn = document.getElementById("admin-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (!window.confirm("Reset local preview edits back to original data.js defaults?")) return;
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        window.location.reload();
      });
    }

    const cancelEditBtn = document.getElementById("admin-cancel-edit");
    if (cancelEditBtn) {
      cancelEditBtn.addEventListener("click", function () {
        state.editingIndex = null;
        rerenderInPlace();
      });
    }

    const fileInput = document.getElementById("af-file");
    if (fileInput) {
      fileInput.addEventListener("change", async function () {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        try {
          showToast("Uploading image...");
          const url = await uploadImage(file);
          const targetInput = document.getElementById("af-src") || document.getElementById("af-image");
          if (targetInput) targetInput.value = url;
          showToast("Image ready!");
        } catch (err) {
          showToast(err.message || "Upload failed.", true);
        }
      });
    }

    const itemForm = document.getElementById("admin-item-form");
    if (itemForm) {
      itemForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const tab = state.activeTab;
        const items = getSectionItems(tab).slice();
        const existing = state.editingIndex !== null ? items[state.editingIndex] : null;
        const nextItem = buildItemFromForm(tab, itemForm, existing);

        if (state.editingIndex !== null) {
          items[state.editingIndex] = nextItem;
        } else {
          items.unshift(nextItem);
        }

        try {
          await saveSection(tab, items);
          const wasEdit = state.editingIndex !== null;
          state.editingIndex = null;
          rerenderInPlace();
          showToast(wasEdit ? "Changes saved & published!" : "New item added & published!");
        } catch (err) {
          showToast(err.message || "Could not save item.", true);
        }
      });
    }

    document.querySelectorAll(".admin-edit-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.editingIndex = Number(btn.getAttribute("data-index"));
        rerenderInPlace();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    document.querySelectorAll(".admin-del-btn").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        const idx = Number(btn.getAttribute("data-index"));
        if (!window.confirm("Delete this item?")) return;
        const tab = state.activeTab;
        const items = getSectionItems(tab).slice();
        items.splice(idx, 1);
        try {
          await saveSection(tab, items);
          if (state.editingIndex === idx) state.editingIndex = null;
          rerenderInPlace();
          showToast("Item deleted.");
        } catch (err) {
          showToast(err.message || "Could not delete item.", true);
        }
      });
    });
  }

  window.GreenbackAdmin = {
    loadDynamicContent: loadDynamicContent,
    checkAuth: checkAuth,
    render: render,
    init: init
  };
})();
