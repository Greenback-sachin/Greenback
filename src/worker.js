/**
 * Greenback Building Management Inc. — Cloudflare Worker API & Static Asset Router
 *
 * Required Wrangler bindings for production persistence:
 *   - KV Namespace: GREENBACK_CONTENT
 *   - R2 Bucket:    GREENBACK_MEDIA
 *   - Secret:       ADMIN_PASSWORD (set via `npx wrangler secret put ADMIN_PASSWORD`)
 */

const SECTIONS = new Set(["blogs", "gallery", "careers", "services"]);
const COOKIE_NAME = "gb_admin_session";
const SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 days

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function sendViaResend(env, { from, to, replyTo, subject, html, text, attachments }) {
  if (!env.RESEND_API_KEY) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: replyTo,
        subject,
        html,
        text,
        attachments
      })
    });
    return res.ok;
  } catch (_) {
    return false;
  }
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders
    }
  });
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    out[k] = decodeURIComponent(v);
  }
  return out;
}

async function hmacSign(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function createSessionToken(secret) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const payload = String(exp);
  const sig = await hmacSign(secret, payload);
  return `${payload}.${sig}`;
}

async function verifySession(request, env) {
  const secret = env.SESSION_SECRET || env.ADMIN_PASSWORD;
  if (!secret) return false;
  const cookies = parseCookies(request.headers.get("Cookie"));
  const token = cookies[COOKIE_NAME];
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [expStr, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = await hmacSign(secret, expStr);
  return timingSafeEqual(sig, expected);
}

function buildSessionCookie(token, request, maxAge = SESSION_TTL_SEC) {
  const url = new URL(request.url);
  const secure = url.protocol === "https:" ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    // 1. Public content read
    if (pathname === "/api/content" && request.method === "GET") {
      const data = {};
      if (env.GREENBACK_CONTENT) {
        for (const section of SECTIONS) {
          const raw = await env.GREENBACK_CONTENT.get(section);
          if (raw) {
            try {
              data[section] = JSON.parse(raw);
            } catch (_) {
              // Ignore malformed entry and fall back to static defaults
            }
          }
        }
      }
      return jsonResponse({ ok: true, mode: "cloudflare", data });
    }

    // 2. Auth status check
    if (pathname === "/api/auth/me" && request.method === "GET") {
      const authenticated = await verifySession(request, env);
      return jsonResponse({ ok: true, mode: "cloudflare", authenticated });
    }

    // 3. Login
    if (pathname === "/api/login" && request.method === "POST") {
      if (!env.ADMIN_PASSWORD) {
        return jsonResponse(
          { ok: false, error: "ADMIN_PASSWORD secret is not configured on this Worker." },
          500
        );
      }
      let body;
      try {
        body = await request.json();
      } catch (_) {
        return jsonResponse({ ok: false, error: "Invalid JSON body." }, 400);
      }
      const password = typeof body?.password === "string" ? body.password : "";
      if (!timingSafeEqual(password, env.ADMIN_PASSWORD)) {
        return jsonResponse({ ok: false, error: "Incorrect password." }, 401);
      }
      const secret = env.SESSION_SECRET || env.ADMIN_PASSWORD;
      const token = await createSessionToken(secret);
      return jsonResponse(
        { ok: true, authenticated: true },
        200,
        { "Set-Cookie": buildSessionCookie(token, request) }
      );
    }

    // 4. Logout
    if (pathname === "/api/logout" && request.method === "POST") {
      return jsonResponse(
        { ok: true, authenticated: false },
        200,
        { "Set-Cookie": buildSessionCookie("", request, 0) }
      );
    }

    // 5. Protected content update
    if (pathname.startsWith("/api/content/") && request.method === "PUT") {
      const authed = await verifySession(request, env);
      if (!authed) {
        return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
      }
      const section = pathname.replace("/api/content/", "").trim();
      if (!SECTIONS.has(section)) {
        return jsonResponse({ ok: false, error: "Unknown content section." }, 400);
      }
      if (!env.GREENBACK_CONTENT) {
        return jsonResponse({ ok: false, error: "GREENBACK_CONTENT KV binding is missing." }, 500);
      }
      let payload;
      try {
        payload = await request.json();
      } catch (_) {
        return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
      }
      if (!Array.isArray(payload?.items)) {
        return jsonResponse({ ok: false, error: "Expected { items: [...] }." }, 400);
      }
      await env.GREENBACK_CONTENT.put(section, JSON.stringify(payload.items));
      return jsonResponse({ ok: true, section, count: payload.items.length });
    }

    // 6. Protected image upload (R2 if enabled, otherwise KV fallback)
    if (pathname === "/api/upload" && request.method === "POST") {
      const authed = await verifySession(request, env);
      if (!authed) {
        return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
      }
      if (!env.GREENBACK_MEDIA && !env.GREENBACK_CONTENT) {
        return jsonResponse({ ok: false, error: "Neither GREENBACK_MEDIA nor GREENBACK_CONTENT is bound." }, 500);
      }
      const formData = await request.formData();
      const file = formData.get("file");
      if (!file || typeof file === "string") {
        return jsonResponse({ ok: false, error: "No image file provided." }, 400);
      }
      if (!file.type || !file.type.startsWith("image/")) {
        return jsonResponse({ ok: false, error: "Only image uploads are allowed." }, 400);
      }
      const ext = (file.name && file.name.split(".").pop()) || "jpg";
      const safeExt = ext.replace(/[^a-zA-Z0-9]/g, "").slice(0, 6) || "jpg";
      const key = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${safeExt}`;
      const buf = await file.arrayBuffer();

      if (env.GREENBACK_MEDIA) {
        await env.GREENBACK_MEDIA.put(key, buf, {
          httpMetadata: { contentType: file.type }
        });
      } else {
        await env.GREENBACK_CONTENT.put(`media:${key}`, buf, {
          metadata: { contentType: file.type }
        });
      }
      return jsonResponse({ ok: true, url: `/media/${key}`, key });
    }

    // 7. Serve uploaded media (R2 if enabled, otherwise KV fallback)
    if (pathname.startsWith("/media/") && request.method === "GET") {
      const key = pathname.replace("/media/", "");
      if (env.GREENBACK_MEDIA) {
        const obj = await env.GREENBACK_MEDIA.get(key);
        if (obj) {
          const headers = new Headers();
          obj.writeHttpMetadata(headers);
          headers.set("Cache-Control", "public, max-age=31536000, immutable");
          return new Response(obj.body, { headers });
        }
      }
      if (env.GREENBACK_CONTENT) {
        const { value, metadata } = await env.GREENBACK_CONTENT.getWithMetadata(`media:${key}`, { type: "arrayBuffer" });
        if (value) {
          return new Response(value, {
            headers: {
              "Content-Type": (metadata && metadata.contentType) || "image/jpeg",
              "Cache-Control": "public, max-age=31536000, immutable"
            }
          });
        }
      }
      return new Response("Not found", { status: 404 });
    }

    // 7b. Public quote submission (stores inquiries in KV under "quotes", no FormSubmit)
    if (pathname === "/api/quote" && request.method === "POST") {
      if (!env.GREENBACK_CONTENT) {
        return jsonResponse({ ok: false, error: "GREENBACK_CONTENT KV binding is missing." }, 500);
      }
      let body;
      try {
        body = await request.json();
      } catch (_) {
        return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
      }
      const name = typeof body?.name === "string" ? body.name.trim() : "";
      const email = typeof body?.email === "string" ? body.email.trim() : "";
      const service = typeof body?.service === "string" ? body.service.trim() : "";
      if (!name || !email || !service) {
        return jsonResponse({ ok: false, error: "Missing required fields." }, 400);
      }
      const allRecipients = [
        "greenbackbuildingmanagement@outlook.com",
        "admingreenback@gmail.com",
        "sachinprince25@gmail.com"
      ];
      const entry = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        name,
        email,
        phone: String(body.phone || "Not provided"),
        company: String(body.company || "Not provided"),
        province: String(body.province || "British Columbia"),
        city: String(body.city || "Not provided"),
        service,
        site_type: String(body.site_type || "Not specified"),
        preferred_date: String(body.preferred_date || "Flexible"),
        details: String(body.details || "None"),
        recipient: allRecipients.join(", "),
        recipients: allRecipients
      };
      let existing = [];
      const raw = await env.GREENBACK_CONTENT.get("quotes");
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) existing = parsed;
        } catch (_) {}
      }
      existing.unshift(entry);
      if (existing.length > 200) existing = existing.slice(0, 200);
      await env.GREENBACK_CONTENT.put("quotes", JSON.stringify(existing));

      let emailProvider = "none";
      if (env.RESEND_API_KEY) {
        const fromAddr = env.RESEND_FROM_EMAIL || "Greenback Building Management <noreply@greenbackmanagement.ca>";
        const html = `
          <div style="font-family:Arial,sans-serif;max-width:600px;color:#111827">
            <h2 style="color:#0b2e1a;margin:0 0 12px">New Quote Request — Greenback Building Management</h2>
            <table style="width:100%;border-collapse:collapse;font-size:14px">
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Name</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(entry.name)}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Email</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(entry.email)}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Phone</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(entry.phone)}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Company</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(entry.company)}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Location</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(entry.city)}, ${escapeHtml(entry.province)}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Service</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(entry.service)}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Site Type</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(entry.site_type)}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Preferred Date</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(entry.preferred_date)}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Details</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(entry.details)}</td></tr>
            </table>
          </div>`;
        const text = `New Quote Request\nName: ${entry.name}\nEmail: ${entry.email}\nPhone: ${entry.phone}\nCompany: ${entry.company}\nLocation: ${entry.city}, ${entry.province}\nService: ${entry.service}\nSite Type: ${entry.site_type}\nPreferred Date: ${entry.preferred_date}\nDetails: ${entry.details}`;
        const sent = await sendViaResend(env, {
          from: fromAddr,
          to: allRecipients,
          replyTo: email,
          subject: `New Greenback Quote Request: ${service} (${name})`,
          html,
          text
        });
        if (sent) emailProvider = "resend";
      }

      // Fallback to Web3Forms if Resend is not configured yet
      if (emailProvider !== "resend") {
        const w3Keys = [env.WEB3FORMS_ACCESS_KEY, env.WEB3FORMS_KEY_OUTLOOK, env.WEB3FORMS_KEY_SACHIN].filter(Boolean);
        for (const accessKey of w3Keys) {
          try {
            await fetch("https://api.web3forms.com/submit", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json"
              },
              body: JSON.stringify({
                access_key: accessKey,
                subject: `New Greenback Quote Request: ${service} (${name})`,
                from_name: "Greenback Website",
                replyto: email,
                name: entry.name,
                email: entry.email,
                phone: entry.phone,
                company: entry.company,
                province: entry.province,
                city: entry.city,
                service: entry.service,
                site_type: entry.site_type,
                preferred_date: entry.preferred_date,
                message: entry.details
              })
            });
            emailProvider = "web3forms";
          } catch (_) {}
        }
      }

      return jsonResponse({ ok: true, id: entry.id, recipients: allRecipients, emailProvider });
    }

    // 7b-2. Public Career & CV submission (stores CV in KV + forwards link)
    if (pathname === "/api/career" && request.method === "POST") {
      if (!env.GREENBACK_CONTENT) {
        return jsonResponse({ ok: false, error: "GREENBACK_CONTENT KV binding is missing." }, 500);
      }
      let formData;
      try {
        formData = await request.formData();
      } catch (_) {
        return jsonResponse({ ok: false, error: "Invalid multipart form payload." }, 400);
      }
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const phone = String(formData.get("phone") || "").trim();
      const position = String(formData.get("position") || "").trim();
      const notes = String(formData.get("notes") || "None").trim();
      const cvFile = formData.get("cv");

      if (!name || !email || !phone || !position || !cvFile || typeof cvFile === "string") {
        return jsonResponse({ ok: false, error: "Missing required application fields or CV file." }, 400);
      }
      if (cvFile.size > 5 * 1024 * 1024) {
        return jsonResponse({ ok: false, error: "CV file must be 5 MB or smaller." }, 400);
      }

      const id = crypto.randomUUID();
      const safeName = (cvFile.name || "resume.pdf").replace(/[^a-zA-Z0-9._-]/g, "_");
      const contentType = cvFile.type || "application/octet-stream";
      const bytes = await cvFile.arrayBuffer();
      await env.GREENBACK_CONTENT.put(`cv:${id}`, bytes, {
        metadata: { filename: safeName, contentType }
      });

      const origin = url.origin || "https://www.greenbackmanagement.ca";
      const cvUrl = `${origin}/api/cv/${id}`;
      const allRecipients = [
        "greenbackbuildingmanagement@outlook.com",
        "admingreenback@gmail.com",
        "sachinprince25@gmail.com"
      ];
      const entry = {
        id,
        createdAt: new Date().toISOString(),
        name,
        email,
        phone,
        position,
        notes,
        cvFilename: safeName,
        cvUrl,
        recipients: allRecipients
      };

      let existing = [];
      const raw = await env.GREENBACK_CONTENT.get("careers");
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) existing = parsed;
        } catch (_) {}
      }
      existing.unshift(entry);
      if (existing.length > 200) existing = existing.slice(0, 200);
      await env.GREENBACK_CONTENT.put("careers", JSON.stringify(existing));

      let emailProvider = "none";
      if (env.RESEND_API_KEY) {
        const fromAddr = env.RESEND_FROM_EMAIL || "Greenback Careers <noreply@greenbackmanagement.ca>";
        const html = `
          <div style="font-family:Arial,sans-serif;max-width:600px;color:#111827">
            <h2 style="color:#0b2e1a;margin:0 0 12px">New Career Application &amp; CV</h2>
            <table style="width:100%;border-collapse:collapse;font-size:14px">
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Applicant</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(name)}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Email</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(email)}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Phone</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(phone)}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Position</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(position)}</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">CV File</td><td style="padding:8px;border-bottom:1px solid #e5e7eb"><a href="${escapeHtml(cvUrl)}">${escapeHtml(safeName)}</a> (also attached)</td></tr>
              <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:bold">Notes</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${escapeHtml(notes)}</td></tr>
            </table>
          </div>`;
        const text = `New Career Application\nApplicant: ${name}\nEmail: ${email}\nPhone: ${phone}\nPosition: ${position}\nCV Download: ${cvUrl}\nNotes: ${notes}`;
        const sent = await sendViaResend(env, {
          from: fromAddr,
          to: allRecipients,
          replyTo: email,
          subject: `New Career Application & CV: ${position} (${name})`,
          html,
          text,
          attachments: [
            {
              filename: safeName,
              content: arrayBufferToBase64(bytes)
            }
          ]
        });
        if (sent) emailProvider = "resend";
      }

      if (emailProvider !== "resend") {
        const w3Keys = [env.WEB3FORMS_ACCESS_KEY, env.WEB3FORMS_KEY_OUTLOOK, env.WEB3FORMS_KEY_SACHIN].filter(Boolean);
        for (const accessKey of w3Keys) {
          try {
            await fetch("https://api.web3forms.com/submit", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json"
              },
              body: JSON.stringify({
                access_key: accessKey,
                subject: `New Career Application & CV: ${position} (${name})`,
                from_name: "Greenback Careers",
                replyto: email,
                name,
                email,
                phone,
                position,
                cv_filename: safeName,
                cv_download_url: cvUrl,
                message: notes
              })
            });
            emailProvider = "web3forms";
          } catch (_) {}
        }
      }

      return jsonResponse({ ok: true, id, cvUrl, recipients: allRecipients, emailProvider });
    }

    // 7b-3. Download uploaded CV from KV
    if (pathname.startsWith("/api/cv/") && request.method === "GET") {
      if (!env.GREENBACK_CONTENT) {
        return new Response("KV missing", { status: 500 });
      }
      const id = pathname.replace("/api/cv/", "").trim();
      if (!id) return new Response("Not found", { status: 404 });
      const { value, metadata } = await env.GREENBACK_CONTENT.getWithMetadata(`cv:${id}`, { type: "arrayBuffer" });
      if (!value) return new Response("CV not found", { status: 404 });
      const filename = metadata?.filename || "resume.pdf";
      return new Response(value, {
        headers: {
          "Content-Type": metadata?.contentType || "application/octet-stream",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "private, max-age=3600"
        }
      });
    }

    // 7c. Protected quotes list / delete for Admin Portal
    if (pathname === "/api/quotes" && request.method === "GET") {
      const authed = await verifySession(request, env);
      if (!authed) return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
      if (!env.GREENBACK_CONTENT) return jsonResponse({ ok: true, items: [] });
      const raw = await env.GREENBACK_CONTENT.get("quotes");
      let items = [];
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) items = parsed;
        } catch (_) {}
      }
      return jsonResponse({ ok: true, items });
    }

    if (pathname.startsWith("/api/quotes/") && request.method === "DELETE") {
      const authed = await verifySession(request, env);
      if (!authed) return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
      if (!env.GREENBACK_CONTENT) return jsonResponse({ ok: false, error: "KV missing" }, 500);
      const id = pathname.replace("/api/quotes/", "").trim();
      const raw = await env.GREENBACK_CONTENT.get("quotes");
      let items = [];
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) items = parsed;
        } catch (_) {}
      }
      items = items.filter((q) => q.id !== id);
      await env.GREENBACK_CONTENT.put("quotes", JSON.stringify(items));
      return jsonResponse({ ok: true, items });
    }

    // 8. Static assets & SPA routing fallback
    return env.ASSETS.fetch(request);
  }
};
