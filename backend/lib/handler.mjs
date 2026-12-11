import { getStorageMode, readDb, SCHEMA_VERSION, writeDb } from "./db.mjs";

function nowWIB() {
  const now = new Date();
  const datePart = now.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timePart = now.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${datePart}, ${timePart} WIB`;
}

function todayLabel() {
  return new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function addRevenue(db, streamId, delta) {
  if (!delta || delta <= 0) return;
  db.revenueStreams = db.revenueStreams.map((r) =>
    r.id === streamId ? { ...r, actualMonthly: r.actualMonthly + delta } : r
  );
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  try {
    const preParsed = req.body;
    if (Buffer.isBuffer(preParsed)) {
      const text = preParsed.toString("utf8");
      return Promise.resolve(text ? JSON.parse(text) : {});
    }
    if (preParsed && typeof preParsed === "object") {
      return Promise.resolve(preParsed);
    }
    if (typeof preParsed === "string") {
      return Promise.resolve(preParsed ? JSON.parse(preParsed) : {});
    }
  } catch {
    return Promise.resolve({});
  }
  if (req.readableEnded) {
    return Promise.resolve({});
  }
  return new Promise((resolve) => {
    const chunks = [];
    let size = 0;
    const MAX_BYTES = 6 * 1024 * 1024;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size <= MAX_BYTES) chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

export async function handleRequest(req, res) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    });
    res.end();
    return;
  }

  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const forwardedParams = url.searchParams.getAll("__path").filter(Boolean);
    let forwarded = forwardedParams.length > 0 ? forwardedParams.join("/") : null;
    if (forwarded === null && req.query && req.query.__path !== undefined) {
      forwarded = Array.isArray(req.query.__path)
        ? req.query.__path.filter(Boolean).join("/")
        : String(req.query.__path);
    }
    if (forwarded === null && req.query && req.query.path !== undefined) {
      forwarded = Array.isArray(req.query.path)
        ? req.query.path.filter(Boolean).join("/")
        : String(req.query.path);
    }
    let pathname;
    if (forwarded !== null && forwarded !== "$1") {
      const clean = String(forwarded).replace(/^\/+/, "").replace(/\/+$/, "").replace(/\/{2,}/g, "/");
      pathname = clean ? `/api/${clean}` : "/api";
    } else {
      pathname = url.pathname.replace(/\/{2,}/g, "/").replace(/\/+$/, "") || "/";
    }

    if (
      req.method === "GET" &&
      (pathname === "/" || pathname === "/api" || pathname === "/api/index" || pathname === "/api/health")
    ) {
      return sendJson(res, 200, {
        ok: true,
        service: "campustix-api",
        storage: getStorageMode(),
        schemaVersion: SCHEMA_VERSION,
      });
    }

    const db = await readDb();

    if (req.method === "GET" && pathname === "/api/state") {
      return sendJson(res, 200, {
        schemaVersion: db.schemaVersion,
        events: db.events,
        tickets: db.tickets,
        reviews: db.reviews,
        vouchers: db.vouchers,
        broadcasts: db.broadcasts,
        teamMembers: db.teamMembers,
        verifications: db.verifications,
        settlements: db.settlements,
        sponsors: db.sponsors,
        revenueStreams: db.revenueStreams,
      });
    }

    // Dynamic single event lookup for B2C SSR metadata
    if (req.method === "GET" && pathname.startsWith("/api/events/")) {
      const slug = decodeURIComponent(pathname.replace("/api/events/", ""));
      const event = db.events.find((e) => e.slug === slug || e.id === slug);
      if (!event) {
        return sendJson(res, 404, { error: "Event tidak ditemukan." });
      }
      return sendJson(res, 200, { ok: true, event });
    }

    // === AUTH: BUYER (B2C) ===
    if (req.method === "POST" && pathname === "/api/auth/buyer/register") {
      const body = await readBody(req);
      const email = normalizeEmail(body.email);
      const name = String(body.name || "").trim();
      const whatsapp = String(body.whatsapp || "").trim();
      const institution = String(body.institution || "").trim() || "Pelajar / Mahasiswa";
      if (!email || !name || !whatsapp) {
        return sendJson(res, 400, { error: "Nama, email, dan WhatsApp wajib diisi." });
      }
      const existing = db.buyers.find((b) => normalizeEmail(b.email) === email);
      if (existing) {
        return sendJson(res, 200, { ok: true, user: existing, existed: true });
      }
      const user = {
        id: `usr-${Date.now()}`,
        name,
        email,
        whatsapp,
        institution,
        joinedAt: todayLabel(),
      };
      db.buyers = [user, ...db.buyers];
      await writeDb(db, ["buyers"]);
      return sendJson(res, 201, { ok: true, user });
    }

    if (req.method === "POST" && pathname === "/api/auth/buyer/login") {
      const body = await readBody(req);
      const email = normalizeEmail(body.email);
      if (!email) {
        return sendJson(res, 400, { error: "Email wajib diisi." });
      }
      const found = db.buyers.find((b) => normalizeEmail(b.email) === email);
      if (!found) {
        return sendJson(res, 404, {
          error: "Email belum terdaftar. Silakan daftar akun terlebih dahulu.",
        });
      }
      return sendJson(res, 200, { ok: true, user: found });
    }

    // === AUTH: ORGANIZER (B2B) ===
    if (req.method === "POST" && pathname === "/api/auth/organizer/register") {
      const body = await readBody(req);
      const email = normalizeEmail(body.email);
      const organizationName = String(body.organizationName || "").trim();
      const picName = String(body.picName || "").trim();
      const whatsapp = String(body.whatsapp || "").trim();
      const organizerType =
        body.organizerType === "Umum / EO" ? "Umum / EO" : "Kampus Terverifikasi";
      if (!email || !organizationName || !picName) {
        return sendJson(res, 400, {
          error: "Nama organisasi, PIC, dan email wajib diisi.",
        });
      }

      const account = {
        id: `org-${Date.now()}`,
        organizationName,
        picName,
        email,
        whatsapp,
        organizerType,
        campusName:
          organizerType === "Kampus Terverifikasi"
            ? String(body.campusName || "").trim() || "Surakarta"
            : undefined,
        documentName:
          organizerType === "Kampus Terverifikasi"
            ? String(body.documentName || "").trim() || "SK_Kepanitiaan.pdf"
            : undefined,
        documentNumber:
          organizerType === "Kampus Terverifikasi"
            ? String(body.documentNumber || "").trim() || "-"
            : undefined,
        verificationStatus:
          organizerType === "Kampus Terverifikasi"
            ? "Menunggu Verifikasi"
            : "Tidak Diperlukan (EO)",
        registeredAt: todayLabel(),
      };

      const others = db.organizers.filter((o) => normalizeEmail(o.email) !== email);
      db.organizers = [account, ...others];

      const keysToSave = ["organizers"];
      if (organizerType === "Kampus Terverifikasi") {
        const reqItem = {
          id: `ver-${Date.now()}`,
          organizationName: account.organizationName,
          campusName: account.campusName || "Surakarta",
          picName: account.picName,
          email: account.email,
          whatsapp: account.whatsapp,
          documentName: account.documentName || "SK_Kepanitiaan.pdf",
          documentNumber: account.documentNumber || "-",
          submittedAt: nowWIB(),
          status: "Menunggu",
        };
        db.verifications = [reqItem, ...db.verifications];
        keysToSave.push("verifications");
      }

      await writeDb(db, keysToSave);
      return sendJson(res, 201, { ok: true, account });
    }

    if (req.method === "POST" && pathname === "/api/auth/organizer/login") {
      const body = await readBody(req);
      const email = normalizeEmail(body.email);
      if (!email) {
        return sendJson(res, 400, { error: "Email organisasi wajib diisi." });
      }
      const found = db.organizers.find((o) => normalizeEmail(o.email) === email);
      if (!found) {
        return sendJson(res, 404, {
          error: "Akun penyelenggara belum terdaftar. Silakan daftar terlebih dahulu.",
        });
      }
      // Merge latest verification decision from Admin
      const ver = db.verifications.find((v) => normalizeEmail(v.email) === email);
      let account = found;
      if (ver) {
        if (ver.status === "Disetujui") {
          account = {
            ...found,
            organizerType: "Kampus Terverifikasi",
            verificationStatus: "Terverifikasi",
          };
        } else if (ver.status === "Ditolak (EO Umum)") {
          account = {
            ...found,
            organizerType: "Umum / EO",
            verificationStatus: "Tidak Diperlukan (EO)",
          };
        }
      }
      return sendJson(res, 200, { ok: true, account });
    }

    // === B2C: PURCHASE TICKETS ===
    if (req.method === "POST" && pathname === "/api/tickets/purchase") {
      const body = await readBody(req);
      const created = Array.isArray(body.tickets) ? body.tickets : [];
      const eventId = body.eventId;
      const tierId = body.tierId;
      const qty = Math.max(1, Number(body.quantity || created.length || 1));

      db.tickets = [...created, ...db.tickets];
      db.events = db.events.map((ev) => {
        if (ev.id !== eventId) return ev;
        return {
          ...ev,
          tiers: ev.tiers.map((t) =>
            t.id === tierId ? { ...t, sold: Math.min(t.quota, t.sold + qty) } : t
          ),
        };
      });

      const paidCount = created.filter((t) => Number(t.price) > 0).length;
      addRevenue(db, "rev-platform", paidCount * 2000);
      await writeDb(db, ["tickets", "events", "revenueStreams"]);
      return sendJson(res, 201, { ok: true, tickets: created });
    }

    // === B2C: SUBMIT REVIEW ===
    if (req.method === "POST" && pathname === "/api/reviews") {
      const body = await readBody(req);
      const buyerEmail = normalizeEmail(body.buyerEmail);
      if (!buyerEmail) {
        return sendJson(res, 403, { error: "Harus masuk akun untuk mengirim ulasan." });
      }
      const hasTicket = db.tickets.some(
        (t) => t.eventId === body.eventId && normalizeEmail(t.buyerEmail) === buyerEmail
      );
      if (!hasTicket) {
        return sendJson(res, 403, {
          error: "Hanya peserta yang memiliki tiket event ini yang dapat mengirim ulasan.",
        });
      }

      const review = {
        id: body.id || `fb-${Date.now()}`,
        eventId: body.eventId,
        eventTitle: body.eventTitle,
        buyerName: body.buyerName || "Peserta CampusTix",
        buyerEmail,
        buyerInstitution: body.buyerInstitution || "Pelajar / Mahasiswa",
        rating: Number(body.rating || 5),
        comment: String(body.comment || ""),
        createdAt: body.createdAt || todayLabel(),
        followedUp: false,
      };
      db.reviews = [review, ...db.reviews];
      await writeDb(db, ["reviews"]);
      return sendJson(res, 201, { ok: true, review });
    }

    // === B2B: CREATE EVENT ===
    if (req.method === "POST" && pathname === "/api/events") {
      const body = await readBody(req);
      const isEventPremium = Boolean(body.isPremium || body.addons?.premiumPackage);
      const ev = {
        ...body,
        isPremium: isEventPremium,
        organizerEmail: normalizeEmail(body.organizerEmail),
        organizerVerified: body.organizerType === "Kampus Terverifikasi",
        organizerCampus: body.organizerName || "Kampus Surakarta",
        city: "Surakarta",
        posterImage: typeof body.posterImage === "string" ? body.posterImage : undefined,
        highlights:
          Array.isArray(body.highlights) && body.highlights.length > 0
            ? body.highlights
            : [
                "E-Tiket QR otomatis terbit setelah pembayaran",
                "Check-in cepat di gerbang acara",
              ],
        terms:
          Array.isArray(body.terms) && body.terms.length > 0
            ? body.terms
            : [
                "Tunjukkan E-Tiket QR di pintu masuk acara.",
                "1 kode QR hanya berlaku untuk 1 kali check-in.",
              ],
        customFields: Array.isArray(body.customFields)
          ? body.customFields.map((cf) => ({
              ...cf,
              placeholder: cf.placeholder || `Isi ${cf.label}`,
            }))
          : [],
      };
      db.events = [ev, ...db.events];

      if (ev.organizerType === "Umum / EO") addRevenue(db, "rev-listing", 150000);
      if (ev.addons?.featuredPromote) addRevenue(db, "rev-featured", 250000);
      if (isEventPremium) addRevenue(db, "rev-premium", 250000);

      await writeDb(db, ["events", "revenueStreams"]);
      return sendJson(res, 201, { ok: true, event: ev });
    }

    // === B2B: SCAN QR ===
    if (req.method === "POST" && pathname === "/api/scanner/scan") {
      const body = await readBody(req);
      const norm = String(body.code || "").trim().toUpperCase();
      const allowedEventIds = Array.isArray(body.allowedEventIds)
        ? body.allowedEventIds
        : null;

      const found = db.tickets.find(
        (t) =>
          t.bookingCode.toUpperCase() === norm ||
          norm.includes(t.bookingCode.toUpperCase())
      );
      if (!found) {
        return sendJson(res, 200, { status: "not_found", code: norm || "KODE KOSONG" });
      }
      if (allowedEventIds && !allowedEventIds.includes(found.eventId)) {
        return sendJson(res, 200, {
          status: "wrong_event",
          code: found.bookingCode,
          eventTitle: found.eventTitle,
        });
      }
      if (found.status === "Pending") {
        return sendJson(res, 200, { status: "pending", attendee: found });
      }
      if (found.status === "Sudah Check-in") {
        return sendJson(res, 200, { status: "duplicate", attendee: found });
      }
      const updated = {
        ...found,
        status: "Sudah Check-in",
        checkedInAt: nowWIB(),
        certificateAvailable: true,
      };
      db.tickets = db.tickets.map((t) => (t.id === found.id ? updated : t));
      await writeDb(db, ["tickets"]);
      return sendJson(res, 200, { status: "valid", attendee: updated });
    }

    if (req.method === "PATCH" && pathname === "/api/attendees/status") {
      const body = await readBody(req);
      const { id, action } = body;
      db.tickets = db.tickets.map((t) => {
        if (t.id !== id) return t;
        if (action === "mark_paid") return { ...t, status: "Lunas" };
        if (action === "toggle_checkin") {
          if (t.status === "Sudah Check-in") {
            return {
              ...t,
              status: "Lunas",
              checkedInAt: undefined,
              certificateAvailable: false,
            };
          }
          return {
            ...t,
            status: "Sudah Check-in",
            checkedInAt: nowWIB(),
            certificateAvailable: true,
          };
        }
        return t;
      });
      await writeDb(db, ["tickets"]);
      return sendJson(res, 200, { ok: true });
    }

    // === B2B: PREMIUM UPGRADE PER EVENT ===
    if (req.method === "POST" && pathname === "/api/premium/upgrade") {
      const body = await readBody(req);
      const eventId = body.eventId;
      if (!eventId) {
        return sendJson(res, 400, { error: "eventId diperlukan untuk upgrade Paket Premium." });
      }
      let upgraded = false;
      db.events = db.events.map((ev) => {
        if (ev.id !== eventId) return ev;
        if (!ev.isPremium && !ev.addons?.premiumPackage) {
          upgraded = true;
        }
        return {
          ...ev,
          isPremium: true,
          addons: {
            ...(ev.addons || {}),
            premiumPackage: true,
          },
        };
      });
      if (upgraded) {
        addRevenue(db, "rev-premium", 250000);
        await writeDb(db, ["events", "revenueStreams"]);
      }
      return sendJson(res, 200, { ok: true, eventId, isPremium: true });
    }

    // === B2B: VOUCHERS, BROADCASTS, TEAM, REVIEW NOTES ===
    if (req.method === "POST" && pathname === "/api/vouchers") {
      const body = await readBody(req);
      db.vouchers = [body, ...db.vouchers];
      await writeDb(db, ["vouchers"]);
      return sendJson(res, 201, { ok: true });
    }
    if (req.method === "PATCH" && pathname === "/api/vouchers") {
      const body = await readBody(req);
      if (body.action === "toggle") {
        db.vouchers = db.vouchers.map((v) =>
          v.id === body.id ? { ...v, active: !v.active } : v
        );
      } else if (body.action === "delete") {
        db.vouchers = db.vouchers.filter((v) => v.id !== body.id);
      }
      await writeDb(db, ["vouchers"]);
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === "POST" && pathname === "/api/broadcasts") {
      const body = await readBody(req);
      db.broadcasts = [body, ...db.broadcasts];
      await writeDb(db, ["broadcasts"]);
      return sendJson(res, 201, { ok: true });
    }

    if (req.method === "POST" && pathname === "/api/team") {
      const body = await readBody(req);
      db.teamMembers = [...db.teamMembers, body];
      await writeDb(db, ["teamMembers"]);
      return sendJson(res, 201, { ok: true });
    }
    if (req.method === "DELETE" && pathname.startsWith("/api/team/")) {
      const id = pathname.replace("/api/team/", "");
      db.teamMembers = db.teamMembers.filter((m) => m.id !== id);
      await writeDb(db, ["teamMembers"]);
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === "PATCH" && pathname === "/api/reviews") {
      const body = await readBody(req);
      db.reviews = db.reviews.map((r) => {
        if (r.id !== body.id) return r;
        if (body.action === "toggle") return { ...r, followedUp: !r.followedUp };
        if (body.action === "note") {
          return { ...r, internalNote: body.note, followedUp: true };
        }
        return r;
      });
      await writeDb(db, ["reviews"]);
      return sendJson(res, 200, { ok: true });
    }

    // === VERIFICATIONS ===
    if (req.method === "POST" && pathname === "/api/verifications") {
      const body = await readBody(req);
      const reqItem = {
        id: `ver-${Date.now()}`,
        organizationName: body.organizationName || "Organisasi Kampus",
        campusName: body.campusName || "Surakarta",
        picName: body.picName || "PIC",
        email: normalizeEmail(body.email),
        whatsapp: body.whatsapp || "",
        documentName: body.documentName || "SK_Kepanitiaan.pdf",
        documentNumber: body.documentNumber || "-",
        submittedAt: nowWIB(),
        status: "Menunggu",
      };
      db.verifications = [reqItem, ...db.verifications];
      await writeDb(db, ["verifications"]);
      return sendJson(res, 201, { ok: true, verification: reqItem });
    }

    if (req.method === "PATCH" && pathname === "/api/verifications") {
      const body = await readBody(req);
      let targetEmail = "";
      db.verifications = db.verifications.map((v) => {
        if (v.id !== body.id) return v;
        targetEmail = normalizeEmail(v.email);
        return { ...v, status: body.status, reviewNote: body.reviewNote };
      });
      const keys = ["verifications"];
      if (targetEmail) {
        db.organizers = db.organizers.map((o) => {
          if (normalizeEmail(o.email) !== targetEmail) return o;
          if (body.status === "Disetujui") {
            return {
              ...o,
              organizerType: "Kampus Terverifikasi",
              verificationStatus: "Terverifikasi",
            };
          }
          if (body.status === "Ditolak (EO Umum)") {
            return {
              ...o,
              organizerType: "Umum / EO",
              verificationStatus: "Tidak Diperlukan (EO)",
            };
          }
          return o;
        });
        keys.push("organizers");
      }
      await writeDb(db, keys);
      return sendJson(res, 200, { ok: true });
    }

    // === SETTLEMENTS ===
    if (req.method === "POST" && pathname === "/api/settlements") {
      const body = await readBody(req);
      const item = {
        id: body.id || `esc-${Date.now()}`,
        eventId: body.eventId || null,
        organizerName: body.organizerName || "Penyelenggara",
        organizerEmail: normalizeEmail(body.organizerEmail),
        eventTitle: body.eventTitle || "Pencairan Saldo Event",
        ticketsSold: Number(body.ticketsSold || 0),
        grossEscrow: Number(body.grossEscrow || body.amount || 0),
        platformFeeCut: Number(body.platformFeeCut || 0),
        netPayout: Number(body.amount || 0),
        bankName: body.bankName,
        accountNumber: body.accountNumber,
        accountHolder: body.accountHolder,
        requestedAt: todayLabel(),
        status: "Menunggu Rekonsiliasi",
      };
      db.settlements = [item, ...db.settlements];
      await writeDb(db, ["settlements"]);
      return sendJson(res, 201, { ok: true, settlement: item });
    }

    if (req.method === "PATCH" && pathname === "/api/settlements") {
      const body = await readBody(req);
      db.settlements = db.settlements.map((s) =>
        s.id === body.id ? { ...s, status: body.status } : s
      );
      await writeDb(db, ["settlements"]);
      return sendJson(res, 200, { ok: true });
    }

    // === ADMIN: FEATURED & SPONSORS ===
    if (req.method === "PATCH" && pathname === "/api/events/featured") {
      const body = await readBody(req);
      db.events = db.events.map((ev) =>
        ev.id === body.id ? { ...ev, featured: !ev.featured } : ev
      );
      await writeDb(db, ["events"]);
      return sendJson(res, 200, { ok: true });
    }

    // === B2B: UPDATE / EDIT EVENT ===
    if (req.method === "PATCH" && pathname.startsWith("/api/events/")) {
      const eventId = decodeURIComponent(pathname.replace("/api/events/", "")).trim();
      if (!eventId || eventId === "featured") {
        return sendJson(res, 400, { error: "ID event tidak valid." });
      }
      const existing = db.events.find((ev) => ev.id === eventId);
      if (!existing) {
        return sendJson(res, 404, { error: "Event tidak ditemukan." });
      }
      const body = await readBody(req);
      const existingTierMap = new Map(
        (Array.isArray(existing.tiers) ? existing.tiers : []).map((t) => [t.id, t])
      );
      const nextTiers = Array.isArray(body.tiers)
        ? body.tiers.map((t, idx) => {
            const tid = String(t.id || `t-${Date.now()}-${idx}`);
            const prevTier = existingTierMap.get(tid);
            const prevSold = prevTier ? Number(prevTier.sold || 0) : Number(t.sold || 0);
            const quota = Math.max(prevSold, Math.max(1, Number(t.quota) || 1));
            return {
              id: tid,
              name: String(t.name || "Tiket").trim() || "Tiket",
              description: String(t.description || "").trim(),
              price: Math.max(0, Number(t.price) || 0),
              quota,
              sold: prevSold,
              salesStart: t.salesStart || prevTier?.salesStart,
              salesEnd: t.salesEnd || prevTier?.salesEnd,
            };
          })
        : existing.tiers;

      const nextTitle = typeof body.title === "string" && body.title.trim() ? body.title.trim() : existing.title;
      const nextDate = typeof body.date === "string" && body.date.trim() ? body.date.trim() : existing.date;
      const nextDateLabel = typeof body.dateLabel === "string" && body.dateLabel.trim() ? body.dateLabel.trim() : existing.dateLabel;
      const nextTimeLabel = typeof body.timeLabel === "string" && body.timeLabel.trim() ? body.timeLabel.trim() : existing.timeLabel;
      const nextLocation = typeof body.location === "string" && body.location.trim() ? body.location.trim() : existing.location;
      const nextOrgName = typeof body.organizerName === "string" && body.organizerName.trim() ? body.organizerName.trim() : existing.organizerName;

      const updated = {
        ...existing,
        title: nextTitle,
        category: typeof body.category === "string" && body.category.trim() ? body.category.trim() : existing.category,
        organizerName: nextOrgName,
        organizerCampus: nextOrgName,
        date: nextDate,
        dateLabel: nextDateLabel,
        timeLabel: nextTimeLabel,
        location: nextLocation,
        posterTheme: typeof body.posterTheme === "string" && body.posterTheme.trim() ? body.posterTheme.trim() : existing.posterTheme,
        posterImage: body.posterImage === "" ? undefined : typeof body.posterImage === "string" ? body.posterImage : existing.posterImage,
        description: typeof body.description === "string" ? body.description.trim() || existing.description : existing.description,
        tiers: nextTiers,
        customFields: Array.isArray(body.customFields)
          ? body.customFields.map((cf) => ({
              ...cf,
              placeholder: cf.placeholder || `Isi ${cf.label}`,
            }))
          : existing.customFields,
      };

      db.events = db.events.map((ev) => (ev.id === eventId ? updated : ev));
      const keysToSave = ["events"];

      if (
        nextTitle !== existing.title ||
        nextDate !== existing.date ||
        nextDateLabel !== existing.dateLabel ||
        nextTimeLabel !== existing.timeLabel ||
        nextLocation !== existing.location ||
        nextOrgName !== existing.organizerName
      ) {
        db.tickets = db.tickets.map((t) =>
          t.eventId === eventId
            ? {
                ...t,
                eventTitle: nextTitle,
                eventDate: nextDate,
                eventDateLabel: nextDateLabel,
                eventTimeLabel: nextTimeLabel,
                eventLocation: nextLocation,
                organizerName: nextOrgName,
              }
            : t
        );
        db.vouchers = db.vouchers.map((v) =>
          v.eventId === eventId ? { ...v, eventTitle: nextTitle } : v
        );
        keysToSave.push("tickets", "vouchers");
      }

      await writeDb(db, keysToSave);
      return sendJson(res, 200, { ok: true, event: updated });
    }

    // === ADMIN: DELETE EVENT ===
    if (req.method === "DELETE" && pathname.startsWith("/api/events/")) {
      const eventId = decodeURIComponent(pathname.replace("/api/events/", "")).trim();
      if (!eventId) {
        return sendJson(res, 400, { error: "ID event tidak valid." });
      }
      const exists = db.events.some((ev) => ev.id === eventId);
      if (!exists) {
        return sendJson(res, 404, { error: "Event tidak ditemukan." });
      }
      db.events = db.events.filter((ev) => ev.id !== eventId);
      db.tickets = db.tickets.filter((t) => t.eventId !== eventId);
      db.reviews = db.reviews.filter((r) => r.eventId !== eventId);
      db.vouchers = db.vouchers.filter((v) => v.eventId !== eventId);
      db.broadcasts = db.broadcasts.filter((b) => b.eventId !== eventId);
      db.teamMembers = db.teamMembers.filter((m) => m.eventId !== eventId);
      db.settlements = db.settlements.filter((s) => s.eventId !== eventId);
      await writeDb(db, [
        "events",
        "tickets",
        "reviews",
        "vouchers",
        "broadcasts",
        "teamMembers",
        "settlements",
      ]);
      return sendJson(res, 200, { ok: true, deletedId: eventId });
    }

    if (req.method === "POST" && pathname === "/api/sponsors") {
      const body = await readBody(req);
      const sp = {
        id: `sp-${Date.now()}`,
        brandName: body.brandName,
        tagline: body.tagline,
        placement: body.placement || "Footer B2C Official Partner",
        monthlyFee: Number(body.monthlyFee || 0),
        active: true,
      };
      db.sponsors = [sp, ...db.sponsors];
      addRevenue(db, "rev-sponsor", sp.monthlyFee);
      await writeDb(db, ["sponsors", "revenueStreams"]);
      return sendJson(res, 201, { ok: true, sponsor: sp });
    }

    if (req.method === "PATCH" && pathname === "/api/sponsors") {
      const body = await readBody(req);
      db.sponsors = db.sponsors.map((s) =>
        s.id === body.id ? { ...s, active: !s.active } : s
      );
      await writeDb(db, ["sponsors"]);
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 404, { error: "Endpoint tidak ditemukan" });
  } catch (err) {
    console.error("[CampusTix API Error]", err);
    return sendJson(res, 500, {
      error: "Terjadi kesalahan pada server API.",
    });
  }
}
