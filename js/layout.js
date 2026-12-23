/* Shared header, footer, helpers. Runs on every page. */
(function () {
  const S = window.SITE, D = window.DIRS;
  /* A sign-in link that landed on the wrong page (for example the home page) is passed on to the community page. */
  try {
    const after = localStorage.getItem("sd_after_login"), L = location;
    if (after && !/community/i.test(L.pathname) && (/[?&](code|error_description)=/.test(L.search) || /(access_token|type=recovery|error_description)/.test(L.hash))) L.replace(after + L.search + L.hash);
  } catch (e) {}
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^(https?:|mailto:|tel:|#|[\w./-]+\.html)/i.test(u || "") ? u : "");
  const initials = (n) => String(n).replace(/\(.*?\)/g, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  /* Turns whatever was pasted into a sheet cell into a usable image link (adds https://, understands Google Drive and Dropbox links). */
  const img = (u) => {
    u = String(u || "").trim();
    if (!u) return "";
    if (u.startsWith("//")) u = "https:" + u;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) { if (!/^[\w-]+(\.[\w-]+)+(\/|$)/.test(u)) return ""; u = "https://" + u; }
    if (!/^https?:\/\//i.test(u)) return "";
    const d = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]+)/i);
    if (d) return "https://drive.google.com/thumbnail?id=" + d[1] + "&sz=w400";
    if (/dropbox\.com/i.test(u)) { u = u.replace(/([?&])(dl|raw)=\d/g, "$1").replace(/[?&]+$/, "").replace("?&", "?"); return u + (u.includes("?") ? "&" : "?") + "raw=1"; }
    return u;
  };
  /* The small icon a website shows in the browser tab (used as the logo when no logo link is given) */
  const favicon = (site) => {
    let u = String(site || "").trim(); if (!u) return "";
    if (!/^https?:\/\//i.test(u)) u = "https://" + u;
    try { const h = new URL(u).hostname; return h.includes(".") ? "https://www.google.com/s2/favicons?sz=128&domain=" + encodeURIComponent(h) : ""; } catch (e) { return ""; }
  };
  /* A website or profile link from a sheet cell: adds https:// when it was left off */
  const link = (u) => {
    u = String(u || "").trim();
    if (!u) return "";
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    return /^[\w-]+(\.[\w-]+)+(\/|$)/.test(u) ? "https://" + u : "";
  };
  const avFail = (el) => { const p = el.parentNode; if (p) p.textContent = el.dataset.i || ""; };
  const avLoad = (el) => { if (el.dataset.fav && el.naturalWidth < 24) avFail(el); };
  /* Text colour (ink or white) that reads best on a flat colour field */
  const on = (hex) => {
    const n = parseInt(String(hex).replace("#", "").padEnd(6, "0").slice(0, 6), 16);
    const c = [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
    const L = .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
    return (L + .05) / .0585 >= 1.05 / (L + .05) ? "#14172e" : "#ffffff";
  };
  /* "StartupDuniya" -> Startup + coloured Duniya */
  const wordmark = (t) => { const m = /^(.*?)(Duniya)$/.exec(t || ""); return m && m[1] ? esc(m[1]) + "<span>" + m[2] + "</span>" : esc(t); };
  window.wordmark = wordmark;
  window.U = { $, esc, safeUrl, initials, img, favicon, link, on, avFail, avLoad };

  const ICON = {
    linkedin: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.75 9.75h3.8v1.55h.05c.53-1 1.82-2.05 3.75-2.05 4 0 4.75 2.63 4.75 6.05V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.69V21h-4z"/>',
    twitter: '<path d="M18.9 3H22l-7.2 8.2L23 21h-6.6l-5.1-6.7L5.4 21H2.3l7.7-8.8L1.9 3h6.8l4.6 6.1zm-1.2 16.1h1.7L7.3 4.8H5.5z"/>',
    instagram: '<path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zm5 3.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5zm0 2A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5zM17.3 5.7a1.1 1.1 0 1 1-1.1 1.1 1.1 1.1 0 0 1 1.1-1.1z"/>',
    facebook: '<path d="M13.5 22v-8h2.7l.5-3.3h-3.2V8.6c0-1 .4-1.7 1.8-1.7h1.5V4.1A19 19 0 0 0 14.1 4c-2.6 0-4.3 1.6-4.3 4.4v2.3H7v3.3h2.8v8z"/>',
    youtube: '<path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>',
    discord: '<path d="M19.5 5.3A16 16 0 0 0 15.6 4l-.2.4a14 14 0 0 1 3.4 1.7 14 14 0 0 0-11.6 0A14 14 0 0 1 10.6 4.4L10.4 4a16 16 0 0 0-3.9 1.3C4 9 3.3 12.6 3.6 16.2a16 16 0 0 0 4.8 2.4l1-1.6a10 10 0 0 1-1.6-.8l.4-.3a11.4 11.4 0 0 0 9.6 0l.4.3a10 10 0 0 1-1.6.8l1 1.6a16 16 0 0 0 4.8-2.4c.4-4.2-.7-7.8-2.9-10.9zM9.3 14c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8zm5.4 0c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8z"/>',
    blog: '<path d="M4 4h16v4H4zM4 10h10v2H4zM4 14h16v2H4zM4 18h10v2H4z"/>',
    whatsapp: '<path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.2-.7a11 11 0 0 1-4.5-4c-.8-1.1-1.4-2.3-1.4-3.4s.6-1.6.8-1.9c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2 1.3 2.3 1.4.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4z"/>',
    mail: '<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7 8-5H4zm0 2L4 9v8h16V9z"/>',
    phone: '<path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.5.55 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11 11 0 0 0 .55 3.5 1 1 0 0 1-.25 1z"/>',
    pin: '<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>',
    search: '<path d="M10 2a8 8 0 1 0 5 14.3l5.4 5.4 1.4-1.4-5.4-5.4A8 8 0 0 0 10 2zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12z"/>',
    arrow: '<path d="M5 11h11.2l-4.6-4.6L13 5l7 7-7 7-1.4-1.4 4.6-4.6H5z"/>',
    ext: '<path d="M14 3h7v7h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H14zM5 5h6v2H6v11h11v-5h2v7H4V5z"/>'
  };
  const svg = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${ICON[n] || ""}</svg>`;
  window.U.svg = svg;

  /* ------------------------------ HEADER ------------------------------ */
  /* The blog is switched off for now. To bring it back, add a Settings row: key show.blog_page, value yes */
  const blogOn = () => /^(yes|y|true|1|on|show)$/i.test((window.CMS && CMS.s && CMS.s["show.blog_page"]) || "");
  window.BLOG_ON = blogOn;
  const isBlog = (h) => /(^|\/)blog\.html/i.test(h || "");
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const NAV0 = [
    { t: "Directories", mega: true },
    { t: "Solutions", href: "solutions.html" },
    { t: "Community", href: "community.html" },
    { t: "About", href: "about.html" },
    { t: "Contact us", href: "contact.html" }
  ];

  function header() {
    const mega = Object.entries(D).map(([k, v]) =>
      `<a href="directory.html?type=${k}" style="--c:${v.color}"><i></i><span><b>${esc(v.label)}</b><small>${esc(v.blurb)}</small></span></a>`).join("");
    const nav = (window.CMS && CMS.nav ? CMS.nav : NAV0).filter((n) => blogOn() || !isBlog(n.href));
    const links = nav.map((n) => n.mega
      ? `<div class="has-mega"><button class="nav-link" aria-expanded="false" aria-haspopup="true">${n.t}<svg viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button><div class="mega">${mega}</div></div>`
      : `<a class="nav-link${page === n.href ? " on" : ""}${n.hot ? " hot" : ""}" href="${esc(n.href)}"${/^https?:/.test(n.href) ? ' target="_blank" rel="noopener"' : ""}>${n.t}${n.hot ? '<span class="nav-new">New</span>' : ""}</a>`).join("");
    const addUrl = "add-startup.html";
    return `<header class="site-header" id="top">
      <div class="wrap bar">
        <a class="brand" href="index.html" aria-label="${esc(S.name)} home"><img class="logo-img" src="img/logo.png" alt="" width="40" height="33"><span class="brand-t">${wordmark(S.logoText)}</span></a>
        <nav class="nav" id="nav" aria-label="Main">${links}
          <a class="btn btn-sm btn-ghost nav-cta-m" href="${esc(addUrl)}">Add your startup</a></nav>
        <div class="bar-right">
          <button class="hs-btn" id="hsBtn" type="button" aria-label="Search all directories" title="Search ( / )" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><circle class="hs-lens" cx="10.5" cy="10.5" r="6.5"/><path class="hs-handle" d="M15.5 15.5 21 21"/></svg></button>
          <a class="btn btn-sm btn-solid hide-m" href="${esc(addUrl)}">Add your startup</a>
          <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false"><span></span><span></span></button>
        </div>
      </div></header>`;
  }

  /* ------------------------------ FOOTER ------------------------------ */
  function footer() {
    const c = S.contact, s = S.social, hide = S.hideEmptyContacts;
    const item = (icon, label, val, href) => {
      if (!val && hide) return "";
      return val
        ? `<li><a href="${esc(safeUrl(href))}" ${/^https?:/.test(href) ? 'target="_blank" rel="noopener"' : ""}>${svg(icon)}<span>${esc(val)}</span></a></li>`
        : `<li class="is-empty" title="Add this in js/config.js → contact.${label}">${svg(icon)}<span>Add your ${label} (js/config.js)</span></li>`;
    };
    const web = (u) => (/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : "https://" + u);
    const social = ["linkedin", "twitter", "instagram", "facebook", "youtube", "discord", "blog"].map((k) => {
      if (!s[k] && hide) return "";
      return s[k]
        ? `<a href="${esc(safeUrl(web(s[k])))}" target="_blank" rel="noopener" aria-label="${k}" class="soc">${svg(k)}</a>`
        : `<span class="soc is-empty" title="Add your ${k} link in js/config.js → social.${k}" aria-label="${k} (not set)">${svg(k)}</span>`;
    }).join("");
    const wa = c.whatsapp ? "https://wa.me/" + String(c.whatsapp).replace(/\D/g, "") : "";
    const col = (title, links) => `<div class="fcol"><h4>${title}</h4><ul>${links.map((l) => `<li><a href="${esc(l[1])}">${esc(l[0])}</a></li>`).join("")}</ul></div>`;
    const dirLinks = Object.entries(D).map(([k, v]) => [v.label, "directory.html?type=" + k]);

    return `<footer class="site-footer"><div class="wrap">
      <div class="ftop">
        <div class="fbrand">
          <a class="brand" href="index.html"><img class="logo-img" src="img/logo.png" alt="" width="40" height="33"><span class="brand-t">${wordmark(S.logoText)}</span></a>
          <p>${esc(S.description)}</p>
          <div class="socials">${social}</div>
        </div>
        ${footCols(dirLinks).map(([t, l]) => col(esc(t), l)).join("")}

        <!-- ============== CONTACT DETAILS: edit in js/config.js → contact { email, phone, whatsapp, address } ============== -->
        <div class="fcol fcontact"><h4>Get in touch</h4><ul>
          ${item("mail", "email", c.email, c.email ? "mailto:" + c.email : "")}
          ${item("phone", "phone", c.phone, c.phone ? "tel:" + c.phone.replace(/\s/g, "") : "")}
          ${item("whatsapp", "whatsapp", c.whatsapp ? "Chat on WhatsApp" : "", wa)}
          ${item("pin", "address", c.address, "")}
        </ul></div>
        <!-- ============== /CONTACT DETAILS ============== -->
      </div>
      <div class="fbot"><span>© ${new Date().getFullYear()} ${esc(S.copyrightName)}. All rights reserved.</span>
        <a href="#top" class="totop">Back to top</a></div>
    </div><div class="wrap"><div class="fmark" aria-hidden="true"><span>${esc(S.logoText)}</span></div></div></footer>`;
  }

  /* ------------------------------ BOOT ------------------------------ */
  const FOOT0 = (dl) => [["Company", [["About", "about.html"], ["Team", "about.html#team-section"], ["FAQ", "faq.html"], ["Add your startup", "add-startup.html"], ["Contact", "contact.html"]]], ["Directories", dl], ["Resources", [["Community", "community.html"], ["Solutions", "solutions.html"], ["Terms", "legal.html#terms"], ["Privacy", "legal.html#privacy"]]]];
  const footCols = (dl) => (window.CMS && CMS.footer ? CMS.footer : FOOT0(dl)).map(([t, l]) => [t, l.filter((x) => blogOn() || !isBlog(x[1]))]).filter(([t, l]) => l.length);
  const baseTitle = document.title && !/^\s*$/.test(document.title) ? document.title : "";
  const onScroll = () => { const h = $(".site-header"); if (h) h.classList.toggle("scrolled", window.scrollY > 8); };
  function mount() {   /* builds (or rebuilds, when the sheet changes) the header and footer */
    [["icon", "img/favicon-32.png", "image/png"], ["apple-touch-icon", "img/apple-touch-icon.png", ""]].forEach(([r, h, t]) => { if (!document.querySelector('link[rel="' + r + '"]')) { const l = document.createElement("link"); l.rel = r; l.href = h; if (t) l.type = t; document.head.appendChild(l); } });
    document.title = (baseTitle ? baseTitle + " · " : "") + S.name;
    document.querySelectorAll(".site-header,.site-footer").forEach((e) => e.remove());
    document.body.insertAdjacentHTML("afterbegin", header());
    document.body.insertAdjacentHTML("beforeend", footer());
    const burger = $("#burger"), navEl = $("#nav");
    burger.addEventListener("click", () => { const open = navEl.classList.toggle("open"); burger.setAttribute("aria-expanded", open); document.body.classList.toggle("lock", open); });
    document.querySelectorAll(".has-mega > button").forEach((b) => b.addEventListener("click", (e) => { const p = b.parentElement; const o = p.classList.toggle("open"); b.setAttribute("aria-expanded", o); e.stopPropagation(); }));
    onScroll(); fitMark();
    const hb = $("#hsBtn"); if (hb) hb.addEventListener("click", () => Search.open());
    document.querySelectorAll("[data-blog-section]").forEach((e) => (e.hidden = !blogOn()));
    if (page === "blog.html" && !blogOn()) location.replace("index.html");
  }
  /* The big name at the bottom of the footer is sized to fill the page width exactly, so nothing is cut off. */
  function fitMark() {
    const m = $(".fmark"); if (!m) return;
    const sp = m.firstElementChild; m.style.fontSize = "100px";
    const w = sp.getBoundingClientRect().width, avail = m.clientWidth;
    if (w > 0 && avail > 0) m.style.fontSize = Math.floor((100 * avail / w) * 0.985 * 10) / 10 + "px";
  }
  addEventListener("resize", () => requestAnimationFrame(fitMark));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitMark);
  addEventListener("load", fitMark);
  document.addEventListener("click", () => document.querySelectorAll(".has-mega.open").forEach((p) => p.classList.remove("open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".has-mega.open").forEach((p) => p.classList.remove("open")); });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.Chrome = { mount }; mount();
  /* site-wide animations live in their own file so every page gets them without editing each page */
  if (!document.querySelector("script[data-fx]")) { const f = document.createElement("script"); f.src = "js/fx.js"; f.defer = true; f.dataset.fx = ""; document.head.appendChild(f); }

  /* ------------------------------ SEARCH: header icon (full-screen) and the bar on the home page ------------------------------ */
  const Search = (() => {
    const KEYS = Object.keys(D);
    const FIELDS = ["name", "tagline", "description", "sector", "location", "locality", "tags", "stage", "type", "investors", "portfolio", "space_type", "amenities", "tech", "founders"];
    let pool = null, token = 0;
    const loadAll = () => pool || (pool = Promise.all(KEYS.map(async (k) => [k, (await Data.load(k)).rows])).then((a) => Object.fromEntries(a)));
    const find = (all, q) => {
      const words = q.toLowerCase().split(/\s+/).filter(Boolean), out = [];
      KEYS.forEach((k) => {
        const hits = [];
        (all[k] || []).forEach((r) => {
          const hay = FIELDS.map((f) => r[f] || "").join(" ").toLowerCase();
          if (!words.every((w) => hay.includes(w))) return;
          const nm = String(r.name || "").toLowerCase();
          hits.push([(nm === q.toLowerCase() ? 100 : 0) + (nm.startsWith(words[0]) ? 50 : 0) + (words.every((w) => nm.includes(w)) ? 25 : 0), r]);
        });
        hits.sort((a, b) => b[0] - a[0] || String(a[1].name).localeCompare(b[1].name));
        if (hits.length) out.push({ k, best: hits[0][0], total: hits.length, rows: hits.slice(0, 4).map((h) => h[1]) });
      });
      return out.sort((a, b) => b.best - a.best);
    };
    const hi = (t, q) => { t = esc(t); const w = q.trim().split(/\s+/).filter((x) => x.length > 1).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")); return w.length ? t.replace(new RegExp("(" + w.join("|") + ")", "ig"), "<mark>$1</mark>") : t; };
    const render = (groups, q) => {
      if (!groups.length) return `<div class="sx-empty"><b>Nothing found for “${esc(q)}”</b><span>Try a sector, a city or a name. For example:</span><div>${["fintech", "Pune", "seed", "coworking"].map((x) => `<button type="button" class="sx-tip" data-tip="${x}">${x}</button>`).join("")}</div></div>`;
      let n = 0;
      return groups.map((g) => `<div class="sx-g" style="--c:${D[g.k].color}"><div class="sx-gh"><i></i><b>${esc(D[g.k].label)}</b><small>${g.total} match${g.total === 1 ? "" : "es"}</small><a href="directory.html?type=${g.k}&q=${encodeURIComponent(q)}">See all →</a></div>${g.rows.map((r) =>
        `<a class="sr" style="--i:${n++}" href="directory.html?type=${g.k}&open=${encodeURIComponent(r.name)}"><span class="sr-av">${esc(initials(r.name))}</span><span class="sr-t"><b>${hi(r.name, q)}</b><small>${esc([r.sector || r.space_type || r.type, String(r.location || "").split(",")[0]].filter(Boolean).join(" · "))}</small></span><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M5 11h11.2l-4.6-4.6L13 5l7 7-7 7-1.4-1.4 4.6-4.6H5z"/></svg></a>`).join("")}</div>`).join("");
    };
    const move = (box, d) => {
      const items = [...box.querySelectorAll("a.sr")]; if (!items.length) return;
      const cur = items.findIndex((x) => x.classList.contains("on")), nx = (cur + d + items.length) % items.length;
      items.forEach((x) => x.classList.remove("on")); items[nx].classList.add("on"); items[nx].scrollIntoView({ block: "nearest" });
    };
    const run = async (q, box, hint) => {
      q = q.trim(); const t = ++token;
      if (!q) { box.innerHTML = hint || ""; box.classList.toggle("has", !!hint); return; }
      box.classList.add("has", "busy"); const all = await loadAll(); if (t !== token) return;
      box.classList.remove("busy"); box.innerHTML = render(find(all, q), q);
    };
    const enter = (q, box) => {
      const on = box.querySelector("a.sr.on") || box.querySelector("a.sr");
      if (on) { location.href = on.getAttribute("href"); return; }
      location.href = "directory.html?type=" + (KEYS[0] || "startups") + "&q=" + encodeURIComponent(q);
    };

    /* ---- full-screen panel ---- */
    let el = null, prevFocus = null;
    const HINT = `<div class="sx-hint"><b>Search everything</b><span>Startups, angels, VCs, incubators, schemes, banks and coworking spaces, all at once.</span><div>${["fintech", "Pune", "seed", "coworking", "women founders"].map((x) => `<button type="button" class="sx-tip" data-tip="${x}">${x}</button>`).join("")}</div></div>`;
    function build() {
      document.body.insertAdjacentHTML("beforeend", `<div class="sx" id="sx" role="dialog" aria-modal="true" aria-label="Search"><div class="sx-panel">
        <form class="sx-bar" role="search" autocomplete="off"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><input type="search" id="sx-in" placeholder="Search startups, investors, cities, sectors…" aria-label="Search" enterkeyhint="search"><span class="sx-spin" aria-hidden="true"></span><button type="button" class="sx-x" aria-label="Close search">Esc</button></form>
        <div class="sx-body has">${HINT}</div><div class="sx-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div></div></div>`);
      el = $("#sx"); const inp = $("#sx-in", el), body = $(".sx-body", el);
      el.addEventListener("mousedown", (e) => { if (e.target === el) close(); });
      $(".sx-x", el).addEventListener("click", close);
      let tm; inp.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(() => run(inp.value, body, HINT), 90); });
      $(".sx-bar", el).addEventListener("submit", (e) => { e.preventDefault(); if (inp.value.trim()) enter(inp.value, body); });
      body.addEventListener("click", (e) => { const t = e.target.closest(".sx-tip"); if (t) { inp.value = t.dataset.tip; inp.focus(); run(inp.value, body, HINT); } });
      el.addEventListener("keydown", (e) => { if (e.key === "ArrowDown") { e.preventDefault(); move(body, 1); } else if (e.key === "ArrowUp") { e.preventDefault(); move(body, -1); } else if (e.key === "Tab") { /* keep focus inside */ const f = [...el.querySelectorAll("input,button,a")].filter((x) => x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
    }
    function open(q) {
      if (!el) build(); prevFocus = document.activeElement;
      el.classList.add("open"); document.body.classList.add("lock"); $("#hsBtn") && $("#hsBtn").classList.add("on");
      const inp = $("#sx-in", el); if (q != null) inp.value = q; loadAll();
      requestAnimationFrame(() => inp.focus());
    }
    function close() {
      if (!el) return; el.classList.remove("open"); document.body.classList.remove("lock"); $("#hsBtn") && $("#hsBtn").classList.remove("on");
      if (prevFocus && prevFocus.focus) prevFocus.focus();
    }
    document.addEventListener("keydown", (e) => {
      const typing = /^(input|textarea|select)$/i.test((e.target.tagName || "")) || e.target.isContentEditable;
      if (e.key === "Escape" && el && el.classList.contains("open")) { close(); return; }
      if ((e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); open(); }
    });

    /* ---- the bar on the home page ---- */
    function homeBar() {
      const f = $("#hsb"); if (!f) return;
      const inp = $("input", f), dd = $(".hsb-dd", f), ph = $(".hsb-ph", f);
      const lines = ["Search all seven directories", "fintech startups", "angel investors in Pune", "coworking in Bengaluru", "govt schemes for women founders", "seed stage VCs"];
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let li = 0, ci = 0, dir = 1, timer;
      const tick = () => {
        if (f.classList.contains("typing") || document.activeElement === inp) { ph.textContent = ""; timer = setTimeout(tick, 600); return; }
        const s = lines[li]; ci += dir; ph.textContent = s.slice(0, ci);
        if (dir === 1 && ci >= s.length) { dir = -1; timer = setTimeout(tick, 1600); return; }
        if (dir === -1 && ci <= 0) { dir = 1; li = (li + 1) % lines.length; timer = setTimeout(tick, 350); return; }
        timer = setTimeout(tick, dir === 1 ? 55 : 28);
      };
      if (reduce) ph.textContent = lines[0]; else tick();
      let tm; inp.addEventListener("input", () => { f.classList.toggle("typing", !!inp.value); clearTimeout(tm); tm = setTimeout(() => run(inp.value, dd, ""), 90); });
      inp.addEventListener("focus", () => { f.classList.add("focus"); loadAll(); if (inp.value.trim()) run(inp.value, dd, ""); });
      document.addEventListener("click", (e) => { if (!f.contains(e.target)) { f.classList.remove("focus"); dd.classList.remove("has"); } });
      f.addEventListener("keydown", (e) => { if (e.key === "ArrowDown") { e.preventDefault(); move(dd, 1); } else if (e.key === "ArrowUp") { e.preventDefault(); move(dd, -1); } else if (e.key === "Escape") { inp.blur(); f.classList.remove("focus"); dd.classList.remove("has"); } });
      f.addEventListener("submit", (e) => { e.preventDefault(); if (inp.value.trim()) enter(inp.value, dd); });
      dd.addEventListener("click", (e) => { const t = e.target.closest(".sx-tip"); if (t) { inp.value = t.dataset.tip; f.classList.add("typing"); inp.focus(); run(inp.value, dd, ""); } });
      $(".hsb-go", f).addEventListener("click", () => { if (!inp.value.trim()) inp.focus(); });
    }
    return { open, close, homeBar };
  })();
  window.SDSearch = Search;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", Search.homeBar); else Search.homeBar();


  /* Notice banner when still on sample data */
  if (!Data.isConfigured()) {
    document.body.insertAdjacentHTML("afterbegin", '<div class="sample-bar">Showing sample data. Connect your Google Sheet in <code>js/config.js</code> to show your own.</div>');
  }

  /* ------------------------------ MOTION: parts of each section rise in, once ------------------------------ */
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("js");
    const R = ".sec-head,.card,.stat,.chapter,.page-hero h1,.page-hero p,.hero h1,.hero .lead,.hero-actions,.console,details,.panel,.bigcta-note,.toolbar,.meta,.prose>*,form.stack,.cmp-tools,.fbrand,.fcol";
    const done = new WeakSet();
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target); e.target.classList.add("in");
      setTimeout(() => { e.target.removeAttribute("data-r"); e.target.classList.remove("in"); e.target.style.removeProperty("--d"); }, 1000);   /* hand the element back to its hover styles */
    }), { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
    let n = 0;
    const arm = () => document.querySelectorAll(R).forEach((el) => {
      if (done.has(el)) return; done.add(el);
      el.setAttribute("data-r", ""); el.style.setProperty("--d", (n++ % 4) * 70 + "ms"); io.observe(el);
    });
    let q; new MutationObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(arm); }).observe(document.body, { childList: true, subtree: true });
    arm();
    setTimeout(() => document.querySelectorAll("[data-r]").forEach((el) => el.classList.add("in")), 4000);   /* safety: never leave content hidden */
  }
})();
