/* Data layer: reads tabs from your Google Sheet (as CSV), caches briefly, falls back to SAMPLE data. */
(function () {
  const S = window.SITE;
  /* Coworking directory: defined here so an existing js/config.js keeps working without edits. */
  S.tabs = S.tabs || {}; if (!S.tabs.coworking) S.tabs.coworking = "Coworking";
  window.DIRS = window.DIRS || {};
  if (!window.DIRS.coworking) window.DIRS.coworking = { label: "Coworking", single: "Space", color: "#E8486B", blurb: "Find coworking spaces by city, price and amenities." };
  const isConfigured = () => S.sheetId && !/^PASTE_/i.test(S.sheetId);

  /* Small, safe CSV parser (handles quotes, commas, newlines inside cells) */
  function parseCSV(text) {
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  const norm = (h) => String(h || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const YES = ["yes", "y", "true", "1", "approved", "published", "live"];

  /* Your sheet headers → the names the website uses internally.
     (Headers are first cleaned: "Startup Name" becomes startup_name, "Funding stage" becomes funding_stage.) */
  const ALIAS = {
    startup_name: "name", scheme_name: "name", bank_name: "name", institution_name: "name", investor_name: "name",
    fund_name: "name", incubator_name: "name", organisation_name: "name", organization_name: "name", angel_name: "name",
    tagline_description: "description", about: "description", overview: "description",
    headquarters: "location", hq: "location", city: "location", state: "location",
    founded_in: "founded", funding_amount: "funding",
    primary_competition: "competitors", competition: "competitors",
    key_investors: "investors",
    website_url: "website", site_url: "website", linkedin_url: "linkedin", logo: "logo_url",
    funding_stage: "stage", stage_focus: "stage",
    sector_focus: "sector", sectors: "sector", sectors_focus: "sector",
    underlying_tech: "tech", technology: "tech",
    ministry_or_department: "ministry", notable_investments: "portfolio", notable_portfolio: "portfolio",
    space_name: "name", coworking_name: "name", space_types: "space_type", type_of_space: "space_type", workspace_types: "space_type",
    price: "starting_price", starting_from: "starting_price", pricing_details: "pricing", amenity: "amenities", facilities: "amenities",
    total_seats: "seats", capacity: "seats", opening_hours: "hours", timings: "hours", booking_url: "apply_url",
    google_maps_url: "map_url", maps_url: "map_url", map_link: "map_url", area: "locality", neighbourhood: "locality",
    contact_phone: "phone", contact_email: "email",
    photo: "photo_url", picture: "photo_url", profile_image: "photo_url", profile_picture: "photo_url", avatar: "photo_url"
  };
  /* Founders tab uses its own mapping so "Startup Name" stays the link back to the startup. */
  const ALIAS_FOUNDERS = { startup_name: "startup", startup: "startup", founder_name: "name", linkedin_url: "linkedin", photo_url: "photo_url", photo: "photo_url", picture: "photo_url" };

  const firstSentence = (d) => {
    const t = String(d || "").replace(/\s+/g, " ").trim();
    if (!t) return "";
    const m = t.match(/^(.{20,}?[.!?])(\s|$)/);
    let s = m ? m[1] : t;
    if (s.length > 110) s = s.slice(0, 107).replace(/\s+\S*$/, "") + "…";
    return s;
  };

  /* A missing tab makes Google return the FIRST tab instead, so a new directory must prove it has its own columns. */
  const REQUIRE = { coworking: ["space_type", "amenities", "starting_price", "seats"] };
  function toObjects(csv, key) {
    const grid = parseCSV(csv).filter((r) => r.some((c) => c.trim() !== ""));
    if (!grid.length) return [];
    const map = key === "founders" ? ALIAS_FOUNDERS : ALIAS;
    const heads = grid[0].map((h) => { const n = norm(h); return map[n] || n; });
    if (REQUIRE[key] && !REQUIRE[key].some((h) => heads.includes(h))) return [];
    const gates = ["visible", "approved"].filter((g) => heads.includes(g));
    const out = [];
    for (let i = 1; i < grid.length; i++) {
      const o = {};
      heads.forEach((h, j) => { if (h && (o[h] === undefined || o[h] === "")) o[h] = (grid[i][j] || "").trim(); });
      if (gates.length && !gates.every((g) => YES.includes((o[g] || "").toLowerCase()))) continue;   // hide rows not marked yes
      if (key === "founders") { if (!(o.startup && o.name)) continue; }
      else if (!(o.name || o.title || o.partner || o.question)) continue;                           // skip empty rows
      if (!o.tagline && o.description) { o.tagline = firstSentence(o.description); o._derived = "1"; }
      if (!o.added_on && o.timestamp) o.added_on = o.timestamp;
      out.push(o);
    }
    return out;
  }

  /* ---------- optional second source: the usefulstartups Supabase project (js/useful-config.js) ---------- */
  /* A directory is synced when js/useful-config.js has url, anonKey and table, and the directory is "startups" or is listed in USEFUL.tabs */
  const usefulTab = (key) => { const u = window.USEFUL; if (!(u && u.url && u.anonKey && u.table)) return null; if (u.tabs && u.tabs[key]) return u.tabs[key]; return key === "startups" && !u.tabs ? "" : null; };
  const usefulOn = (key) => usefulTab(key) !== null;
  const flat = (v) => (v == null ? "" : Array.isArray(v) ? v.join(", ") : typeof v === "object" ? "" : String(v).trim());
  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
  async function loadUseful(key) {
    const u = window.USEFUL, tab = usefulTab(key), ck = "sd_useful_" + u.url + "_" + u.table + "_" + key + "_" + tab;
    try { const hit = JSON.parse(sessionStorage.getItem(ck) || "null"); if (hit && Date.now() - hit.t < (u.cacheMinutes || 10) * 60000) return hit.rows; } catch (e) {}
    const q = [(tab ? (u.tabColumn || "tab") + "=eq." + encodeURIComponent(tab) : ""), (key === "startups" ? u.filter : (u.filters && u.filters[key])) || ""].filter(Boolean).join("&");
    const base = u.url.replace(/\/+$/, "") + "/rest/v1/" + encodeURIComponent(u.table) + "?select=*" + (q ? "&" + q : "") + (u.orderBy ? "&order=" + u.orderBy : ""), page = 1000, raw = [];
    for (let from = 0; from < (u.maxRows || 5000); from += page) {
      const res = await fetch(base, { headers: { apikey: u.anonKey, Authorization: "Bearer " + u.anonKey, Range: from + "-" + (from + page - 1), "Range-Unit": "items" } });
      if (!res.ok) throw new Error("HTTP " + res.status + " " + (await res.text()).slice(0, 160));
      const part = await res.json(); raw.push(...part); if (part.length < page) break;
    }
    const map = u.map || {}, rev = {}; Object.keys(map).forEach((k) => { rev[map[k]] = k; });
    const jc = u.jsonColumn || "data", rows = [];
    raw.forEach((r0) => {
      /* sheet-style tables keep each row's fields in one JSON column ("data"): open it up so its keys become columns */
      const r = isObj(r0[jc]) ? Object.assign({}, r0, r0[jc]) : r0; delete r[jc];
      const o = {};
      Object.keys(r).forEach((k) => { const tg = rev[k] || ALIAS[norm(k)] || norm(k); const v = flat(r[k]); if (tg && (o[tg] === undefined || o[tg] === "")) o[tg] = v; });
      if (!o.name) return;
      const gates = ["visible", "approved"].filter((g) => o[g] !== undefined);
      if (gates.length && !gates.every((g) => YES.includes((o[g] || "").toLowerCase()))) return;
      if (!o.tagline && o.description) { o.tagline = firstSentence(o.description); o._derived = "1"; }
      if (!o.added_on && (o.created_at || o.timestamp)) o.added_on = o.created_at || o.timestamp;
      o.source = "usefulstartups"; rows.push(o);
    });
    try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), rows })); } catch (e) {}
    return rows;
  }
  async function load(key) {
    const res = await loadSheet(key);
    if (!usefulOn(key)) return res;
    try {
      const extra = await loadUseful(key);
      if (window.USEFUL.mode === "replace") return { rows: extra, live: true };
      const have = new Set(res.rows.map((r) => keyOf(r.name)));
      return { rows: res.rows.concat(extra.filter((r) => !have.has(keyOf(r.name)))), live: res.live };
    } catch (err) { console.warn("[StartupDuniya] usefulstartups sync failed (" + key + "):", err.message); return res; }
  }
  const keyOf = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  async function loadSheet(key) {
    const sample = () => ({
      rows: (window.SAMPLE[key] || []).map((r) => {
        const o = { ...r };
        if (!o.tagline && o.description) { o.tagline = firstSentence(o.description); o._derived = "1"; }
        return o;
      }), live: false
    });
    if (!isConfigured()) return sample();

    const ck = "sh2_" + S.sheetId + "_" + key;
    try {
      const hit = JSON.parse(sessionStorage.getItem(ck) || "null");
      if (hit && Date.now() - hit.t < S.cacheMinutes * 60000) return { rows: hit.rows, live: true };
    } catch (e) {}

    try {
      const url = "https://docs.google.com/spreadsheets/d/" + S.sheetId +
        "/gviz/tq?tqx=out:csv&headers=1&sheet=" + encodeURIComponent(S.tabs[key]);
      const res = await fetch(url);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const text = await res.text();
      if (/^\s*<(!doctype|html)/i.test(text)) throw new Error("Sheet not shared publicly");
      const rows = toObjects(text, key);
      try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), rows })); } catch (e) {}
      return { rows, live: true };
    } catch (err) {
      console.warn("[StartupDuniya] Could not read tab '" + S.tabs[key] + "':", err.message, "→ using sample data");
      /* An optional tab (like Founders) that is missing should be empty, not sample data, once the sheet is connected. */
      return key === "founders" ? { rows: [], live: true } : sample();
    }
  }

  const split = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
  const daysAgo = (d) => { const t = Date.parse(d); return isNaN(t) ? Infinity : (Date.now() - t) / 864e5; };
  const key = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

  /* Fields people can click to see every startup with the same value */
  const FACETS = {
    sector: "Sector", tags: "Tag", tech: "Technology", competitors: "Competitor",
    investors: "Investor", stage: "Stage", location: "City", founders: "Founder", status: "Status",
    type: "Type", level: "Level", ministry: "Ministry", benefit_type: "Benefit type", loan_type: "Loan type",
    parent_institution: "Parent institution", portfolio: "Portfolio company", space_type: "Space type", amenities: "Amenity", locality: "Locality"
  };
  const facetValues = (r, f) => (f === "location" ? [String(r.location || "").split(",")[0].trim()].filter(Boolean) : split(r[f]));
  const hasFacet = (r, f, v) => { const k = key(v); return facetValues(r, f).some((x) => key(x) === k); };
  const facetUrl = (type, f, v) => "directory.html?type=" + type + "&f=" + encodeURIComponent(f) + "&v=" + encodeURIComponent(v);

  /* Founder rows for one startup (from the Founders tab) */
  const foundersOf = (all, startupName) => all.filter((f) => key(f.startup) === key(startupName));

  window.Data = { parseCSV, load, split, daysAgo, isConfigured, key, FACETS, facetValues, hasFacet, facetUrl, foundersOf };
})();
