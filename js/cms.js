/* Control panel: reads the Settings, Nav and Footer tabs of your public Google Sheet and applies them to the site.
   Anything left blank falls back to js/config.js and the built-in defaults. See sheet-templates/CONTROL-PANEL.md. */
(() => {
  const S = window.SITE, D = window.Data;
  const TAB = Object.assign({ settings: "Settings", nav: "Nav", footer: "Footer" }, S.cmsTabs || {});
  const CK = "sh_cms1_" + S.sheetId, NO = /^(no|n|false|0|off|hide|hidden)$/i, YES = /^(yes|y|true|1|on)$/i;
  const cms = (window.CMS = { s: {}, nav: null, footer: null });
  const base = JSON.parse(JSON.stringify({ name: S.name, tagline: S.tagline, description: S.description, logoText: S.logoText, copyrightName: S.copyrightName, hideEmptyContacts: S.hideEmptyContacts, contact: S.contact, social: S.social }));
  const okLink = (v) => /^(https?:\/\/|mailto:|tel:)/i.test(v) || /^[\w\-./?=&#%]+$/.test(v);
  const norm = (h) => String(h || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

  /* CSV -> objects; returns null if the required columns are missing (e.g. the tab does not exist) */
  function objs(csv, need) {
    const g = D.parseCSV(csv).filter((r) => r.some((c) => c.trim()));
    if (!g.length) return null;
    const h = g[0].map(norm);
    if (!need.every((n) => h.includes(n))) return null;
    return g.slice(1).map((r) => Object.fromEntries(h.map((k, i) => [k, (r[i] || "").trim()])));
  }
  const NEED = { settings: ["key", "value"], nav: ["label", "link"], footer: ["column", "label", "link"] };
  async function get(k) {
    try {
      const r = await fetch("https://docs.google.com/spreadsheets/d/" + S.sheetId + "/gviz/tq?tqx=out:csv&headers=1&sheet=" + encodeURIComponent(TAB[k]));
      if (!r.ok) return null; const t = await r.text();
      return /^\s*<(!doctype|html)/i.test(t) ? null : objs(t, NEED[k]);
    } catch (e) { return null; }
  }
  const shown = (r) => !NO.test(r.visible || "");
  const byOrder = (a, b) => (parseFloat(a.order) || 999) - (parseFloat(b.order) || 999);

  function apply(d) {
    d = d || {};
    cms.s = {}; (d.settings || []).forEach((r) => { const k = (r.key || "").trim().toLowerCase(), v = r.value; if (k && v) cms.s[k] = v; });
    const B = JSON.parse(JSON.stringify(base)); Object.assign(S, B);
    const v = cms.s; const set = (k, f) => { if (v[k]) f(v[k]); };
    set("name", (x) => (S.name = x)); set("tagline", (x) => (S.tagline = x)); set("description", (x) => (S.description = x));
    set("logo_text", (x) => (S.logoText = x)); set("copyright_name", (x) => (S.copyrightName = x));
    set("hide_empty_contacts", (x) => (S.hideEmptyContacts = YES.test(x)));
    Object.keys(v).forEach((k) => { const m = /^(contact|social)\.(\w+)$/.exec(k); if (m) { S[m[1]] = S[m[1]] || {}; S[m[1]][m[2]] = v[k]; } });
    if (/^#[0-9a-f]{3,8}$/i.test(v["colour.accent"] || "")) document.documentElement.style.setProperty("--coral", v["colour.accent"]); else document.documentElement.style.removeProperty("--coral");
    const nav = (d.nav || []).filter((r) => r.label && shown(r) && (r.link.toLowerCase() === "directories" || okLink(r.link))).sort(byOrder);
    cms.nav = nav.length ? nav.map((r) => ({ t: r.label, href: r.link, mega: r.link.toLowerCase() === "directories", hot: YES.test(r.highlight || "") })) : null;
    const cols = [], seen = {};
    (d.footer || []).filter((r) => r.column && r.label && shown(r) && okLink(r.link)).sort(byOrder).forEach((r) => { if (!seen[r.column]) cols.push((seen[r.column] = [r.column, []])); seen[r.column][1].push([r.label, r.link]); });
    cms.footer = cols.length ? cols : null;
  }
  /* plain-text hooks for any page: data-cms="key", data-cms-href="key", data-cms-show="key" (value no = hide) */
  function text() {
    document.querySelectorAll("[data-cms]").forEach((el) => { const x = cms.s[el.dataset.cms]; if (x) { el.textContent = x; el.removeAttribute("hidden"); } });
    document.querySelectorAll("[data-cms-href]").forEach((el) => { const x = cms.s[el.dataset.cmsHref]; if (x && okLink(x)) el.setAttribute("href", x); });
    document.querySelectorAll("[data-cms-show]").forEach((el) => { const x = cms.s[el.dataset.cmsShow]; if (x) el.style.display = NO.test(x) ? "none" : ""; });
  }
  cms.text = text;

  let c = null; try { c = JSON.parse(localStorage.getItem(CK) || "null"); } catch (e) {}
  if (c) apply(c.d);
  text();
  const fresh = /[?&]refresh\b/.test(location.search);   /* add ?refresh to any page address to skip the 5-minute copy and re-read the sheet now */
  if (!D.isConfigured() || (!fresh && c && Date.now() - c.t < S.cacheMinutes * 60000)) return;
  Promise.all([get("settings"), get("nav"), get("footer")]).then(([a, b, f]) => {
    const o = (c && c.d) || {}, d = { settings: a || o.settings || null, nav: b || o.nav || null, footer: f || o.footer || null };
    if (!a && !b && !f) return;
    try { localStorage.setItem(CK, JSON.stringify({ t: Date.now(), d })); } catch (e) {}
    if (JSON.stringify(d) !== JSON.stringify(o)) { apply(d); text(); if (window.Chrome) Chrome.mount(); }
  });
})();
