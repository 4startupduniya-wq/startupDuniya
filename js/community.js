/* StartupDuniya Community app (v2): sign up / log in, profiles, feed, events and Google Meet, members, games.
   Needs sql/community-schema.sql and js/community-config.js. Everything a member types is shown as escaped text. */
(() => {
  const app = document.getElementById("app"), C = window.COMMUNITY || {};
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => U.esc(s == null ? "" : s);
  const IST = "Asia/Kolkata";
  const ROLES = { "Founder": "#ff6b1a", "Co-founder": "#ff8a3d", "Angel investor": "#f5a200", "VC / fund": "#7c4dff", "Mentor / advisor": "#00a99d", "Incubator / accelerator": "#2f80ed", "Govt / policy": "#e8486b", "Service provider": "#3b4064", "Student / aspirant": "#22a559", "Other": "#6b7090" };
  const KINDS = {
    idea: ["Idea", "#7c4dff", "Share a thought"], question: ["Question", "#2f80ed", "Ask the room"], looking_for: ["Looking for", "#f5a200", "Say what you need"],
    win: ["Win", "#22a559", "Celebrate a milestone"], event: ["Event", "#00a99d", "Plan a meetup"], meeting: ["Meeting", "#ff6b1a", "Google Meet call"]
  };
  const NEEDS = ["Funding", "Hiring", "Mentorship", "Customers", "Partnerships", "Co-founder", "Advice", "Intros"];
  const AV = [["#ff6b1a", "#7c4dff"], ["#00a99d", "#2f80ed"], ["#f5a200", "#e8486b"], ["#7c4dff", "#00a99d"], ["#2f80ed", "#22a559"], ["#e8486b", "#ff6b1a"]];
  const IC = {
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5c0 6.1-8 11-8 11z"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    flag: '<svg viewBox="0 0 24 24"><path d="M5 21V4m0 0h13l-2.5 4.5L18 13H5"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13"/></svg>',
    video: '<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M3 7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v3l5-3v10l-5-3v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2"><path d="M4 6h16v14H4zM4 10h16M8 3v4m8-4v4"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><path d="M3 5h18v14H3zm0 1 9 7 9-7"/></svg>',
    orbit: '<svg viewBox="0 0 100 100" fill="none" stroke="#c9ccdf" stroke-width="2"><circle cx="50" cy="50" r="12" fill="#ff6b1a" stroke="none"/><ellipse cx="50" cy="50" rx="42" ry="16" transform="rotate(-25 50 50)"/><circle cx="86" cy="36" r="5" fill="#7c4dff" stroke="none"/><circle cx="16" cy="64" r="4" fill="#00a99d" stroke="none"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>',
    google: '<svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-7.9-6.1a24 24 0 0 0 0 21.4z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>'
  };
  const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const ini = (n) => (String(n || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("") || "?").toUpperCase();
  const av = (name, s = 44) => { const p = AV[hash(name) % AV.length]; return `<span class="cxav" style="--a1:${p[0]};--a2:${p[1]};--s:${s}px" aria-hidden="true">${esc(ini(name))}</span>`; };
  const tick = (v) => (v ? '<span class="cxtick" title="Verified by StartupDuniya">✓</span>' : "");
  const opts = (arr, sel) => arr.map((r) => `<option${r === sel ? " selected" : ""}>${esc(r)}</option>`).join("");
  const https = (v) => (v && !/^https?:\/\//i.test(v) ? "https://" + v : v || "");
  const clean = (s) => String(s || "").replace(/[%,()*\\]/g, " ").trim();
  const fd = (f) => Object.fromEntries(new FormData(f));
  const ago = (iso) => { const m = (Date.now() - new Date(iso)) / 6e4; return m < 1 ? "just now" : m < 60 ? (m | 0) + "m ago" : m < 1440 ? ((m / 60) | 0) + "h ago" : ((m / 1440) | 0) + "d ago"; };
  const P = (iso, o) => new Date(iso).toLocaleString("en-IN", Object.assign({ timeZone: IST }, o));
  const dkey = (iso) => new Date(iso).toLocaleDateString("en-CA", { timeZone: IST });
  const when = (iso) => P(iso, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }) + " IST";
  const countdown = (iso) => { const m = (new Date(iso) - Date.now()) / 6e4; if (m < -120) return ""; if (m <= 0) return '<span class="cxbadge live">Live now</span>'; if (m < 60) return `<span class="cxbadge">In ${Math.ceil(m)} min</span>`; if (m < 1440) return `<span class="cxbadge">In ${Math.round(m / 60)} h</span>`; return ""; };
  const calUrl = (p) => { const f = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, ""), s = new Date(p.starts_at); return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(p.title) + "&dates=" + f(s) + "/" + f(+s + 36e5) + "&details=" + encodeURIComponent((p.body || "").slice(0, 500) + "\n" + (p.link || "")) + "&location=" + encodeURIComponent(p.link || p.place || ""); };
  const note = (t, bad) => `<p class="cx-note${bad ? " bad" : ""}" role="status">${esc(t)}</p>`;
  const sk = (n = 3) => Array.from({ length: n }, () => '<div class="cxpost" style="animation:none"><span class="cxsk" style="height:44px;width:60%;margin-bottom:14px"></span><span class="cxsk" style="height:22px;width:85%;margin-bottom:10px"></span><span class="cxsk" style="height:60px"></span></div>').join("");
  const NOGAMES = () => /^(no|n|false|0|off|hide|hidden)$/i.test((window.CMS && CMS.s && CMS.s["community.show_games"]) || "");

  /* ---------- toast + dialogs ---------- */
  let tt;
  function toast(t, bad) { let el = $(".cxtoast"); if (!el) { el = document.createElement("div"); el.className = "cxtoast"; el.setAttribute("role", "status"); document.body.appendChild(el); } el.textContent = t; el.className = "cxtoast show" + (bad ? " bad" : ""); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("show"), 3200); }
  function dlg(html, cls = "") {
    const d = document.createElement("dialog"); d.className = "cxmod " + cls; d.innerHTML = html; document.body.appendChild(d);
    d.addEventListener("close", () => d.remove()); d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    d.showModal(); return d;
  }
  const askBox = (title, text, { input, ok = "OK", danger } = {}) => new Promise((res) => {
    const d = dlg(`<header><h3>${esc(title)}</h3><button class="x" data-close aria-label="Close">×</button></header><form class="cxf" method="dialog"><p>${esc(text)}</p>${input ? '<input class="cxi" name="v" maxlength="300" placeholder="Optional">' : ""}<div style="display:flex;gap:10px;justify-content:flex-end"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn btn-solid"${danger ? ' style="background:#c0262d"' : ""}>${esc(ok)}</button></div></form>`);
    let val = null; d.querySelector("form").addEventListener("submit", () => { val = input ? d.querySelector("[name=v]").value : true; }); d.addEventListener("close", () => res(val));
  });

  if (!C.supabaseUrl || !C.supabaseAnonKey || !window.supabase) { app.innerHTML = note("The community is opening soon. Check back shortly."); return; }
  const sb = supabase.createClient(C.supabaseUrl, C.supabaseAnonKey);
  let user = null, me = null, view = "feed", kind = "", q = "", role = "", authMode = "signup", pageN = 0;
  const here = () => location.origin + location.pathname;
  const msg = (f, t, cls) => { let m = $(".cxmsg", f); if (!m) { m = document.createElement("p"); f.appendChild(m); } m.className = "cxmsg" + (cls ? " " + cls : ""); m.textContent = t; m.setAttribute("role", "status"); };
  const count = (el, to) => { const t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };

  /* =========================================================  LOGGED OUT  */
  async function gate() {
    let s = {}; try { s = (await sb.rpc("community_stats")).data || {}; } catch (e) {}
    const n = (k, l, c) => `<div style="--c:${c}"><b data-n="${+s[k] || 0}">0</b><span>${l}</span></div>`;
    app.innerHTML = `<div class="cxg"><div class="cx-rv in">
      <div class="cxg-stats">${n("members", "Members", "#ff6b1a")}${n("posts", "Posts", "#7c4dff")}${n("upcoming", "Upcoming meetings", "#00a99d")}</div>
      <ul class="cxg-list">
        <li style="--c:#7c4dff"><div><b>Post ideas, questions and wins</b><span>Every post is tagged so the right people find it.</span></div></li>
        <li style="--c:#ff6b1a"><div><b>Meet on Google Meet</b><span>List a call or an event, and members join or add it to their calendar.</span></div></li>
        <li style="--c:#00a99d"><div><b>Find founders, investors and mentors</b><span>Browse real profiles and see who is looking for what.</span></div></li>
        <li style="--c:#2f80ed"><div><b>Play Connect 4 and startup trivia</b><span>A friendlier way to break the ice.</span></div></li>
      </ul></div>
      <div class="cxa" id="auth"></div></div>`;
    $$("[data-n]").forEach((e) => count(e, +e.dataset.n)); auth();
  }
  function auth() {
    const box = $("#auth"); if (!box) return;
    const sw = (m, t) => `<button type="button" class="cxlnk" data-act="mode" data-m="${m}">${t}</button>`;
    const g = `<button type="button" class="cxgo" data-act="google">${IC.google} Continue with Google</button><div class="cxor">or with email</div>`;
    const seg = `<div class="cxseg" role="tablist"><button type="button" role="tab" class="${authMode === "signup" ? "on" : ""}" data-act="mode" data-m="signup">Join</button><button type="button" role="tab" class="${authMode === "login" ? "on" : ""}" data-act="mode" data-m="login">Log in</button></div>`;
    const pw = (n, ac) => `<label class="f">Password<span class="cxpw"><input class="cxi" name="${n}" type="password" minlength="8" required autocomplete="${ac}" placeholder="8+ characters"><button type="button" data-act="showpw">Show</button></span></label>`;
    if (authMode === "login") box.innerHTML = `${seg}${g}<form class="cxf" data-f="login"><label class="f">Email<input class="cxi" name="email" type="email" required autocomplete="email"></label>${pw("password", "current-password")}<button class="btn btn-solid cx-btn">Log in</button><p class="cxmsg"></p></form><p class="cxmsg">${sw("reset", "Forgot your password?")}</p>`;
    else if (authMode === "reset") box.innerHTML = `<h3>Reset password</h3><p class="cxa-sub">We will email you a link.</p><form class="cxf" data-f="reset"><label class="f">Email<input class="cxi" name="email" type="email" required></label><button class="btn btn-solid cx-btn">Send reset link</button><p class="cxmsg"></p></form><p class="cxmsg">${sw("login", "Back to log in")}</p>`;
    else if (authMode === "newpass") box.innerHTML = `<h3>Choose a new password</h3><form class="cxf" data-f="newpass">${pw("password", "new-password")}<button class="btn btn-solid cx-btn">Save password</button><p class="cxmsg"></p></form>`;
    else box.innerHTML = `${seg}${g}<form class="cxf" data-f="signup"><label class="f">Full name<input class="cxi" name="full_name" required minlength="2" maxlength="80" autocomplete="name"></label><div class="row2"><label class="f">Email<input class="cxi" name="email" type="email" required autocomplete="email"></label>${pw("password", "new-password")}</div>
      <label class="f">I am a<select class="cxi" name="role" required><option value="">Choose your role</option>${opts(Object.keys(ROLES))}</select></label>
      <div class="row2"><label class="f">Job title<input class="cxi" name="job_title" maxlength="100" placeholder="e.g. CEO"></label><label class="f">Startup or company<input class="cxi" name="company" maxlength="100"></label></div>
      <input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
      <label class="f cxck"><input type="checkbox" name="agree" required><span>I agree to the <a href="legal.html#terms" target="_blank" rel="noopener">Terms</a> and <a href="legal.html#privacy" target="_blank" rel="noopener">Privacy Policy</a>.</span></label>
      <button class="btn btn-solid cx-btn">Create my account</button><p class="cxmsg"></p></form>`;
  }

  /* =========================================================  PROFILE  */
  const checks = (m) => [["Add your full name", m.full_name], ["Pick your role", m.role], ["Add your job title", m.job_title], ["Add your company", m.company], ["Add your city", m.city], ["Write a short bio", m.bio], ["Add your LinkedIn", m.linkedin], ["Say what you are looking for", (m.looking_for || []).length], ["Say what you can offer", (m.can_offer || []).length]];
  const pct = (m) => { const c = checks(m); return Math.round((c.filter((x) => x[1]).length / c.length) * 100); };
  function profileForm(first) {
    const m = me || {}, ck = (arr, v) => ((arr || []).includes(v) ? " checked" : "");
    const boxes = (name, arr) => NEEDS.map((v) => `<label class="cxpick"><input type="checkbox" name="${name}" value="${v}"${ck(arr, v)}><span>${v}</span></label>`).join("");
    const body = `<div class="${first ? "cxa" : "cxp"}" style="${first ? "max-width:720px;margin:auto" : ""}">${first ? "<h3>Finish your profile</h3><p class=\"cxa-sub\">This is how other members will see you. Role is required.</p>" : ""}<form class="cxf" data-f="profile">
      <p class="cxsec">About you</p>
      <div class="row2"><label class="f">Full name<input class="cxi" name="full_name" required minlength="2" maxlength="80" value="${esc(m.full_name)}"></label><label class="f">I am a<select class="cxi" name="role" required><option value="">Choose your role</option>${opts(Object.keys(ROLES), m.role)}</select></label></div>
      <div class="row2"><label class="f">Job title<input class="cxi" name="job_title" maxlength="100" value="${esc(m.job_title)}"></label><label class="f">Startup or company<input class="cxi" name="company" maxlength="100" value="${esc(m.company)}"></label></div>
      <div class="row2"><label class="f">City<input class="cxi" name="city" maxlength="60" value="${esc(m.city)}"></label><label class="f">Company website<input class="cxi" name="website" placeholder="example.com" value="${esc(m.website)}"></label></div>
      <label class="f">Short bio <small style="font-weight:400;color:var(--muted)">(400 characters)</small><textarea class="cxi" name="bio" maxlength="400">${esc(m.bio)}</textarea></label>
      <label class="f">LinkedIn profile link<input class="cxi" name="linkedin" placeholder="linkedin.com/in/…" value="${esc(m.linkedin)}"></label>
      <p class="cxsec">Matchmaking</p>
      <fieldset class="cxfs"><legend>I am looking for</legend>${boxes("looking_for", m.looking_for)}</fieldset><fieldset class="cxfs"><legend>I can offer</legend>${boxes("can_offer", m.can_offer)}</fieldset>
      <p class="cxsec">Private</p>
      <label class="f">Phone <small style="font-weight:400;color:var(--muted)">(optional, hidden from everyone by default)</small><input class="cxi" name="phone" type="tel" value="${esc(m.phone)}"></label>
      <label class="f cxck"><input type="checkbox" name="show_phone"${m.phone_public ? " checked" : ""}><span>Show my phone number to other members</span></label>
      <button class="btn btn-solid" style="justify-self:start">Save profile</button><p class="cxmsg"></p></form>
      <p class="cxmsg" style="margin-top:14px"><button class="cxlink" data-act="out">Log out</button>${first ? "" : ` · <button class="cxlink cxdanger" data-act="delacct">Delete my account</button>`}</p></div>`;
    if (first) { app.innerHTML = body; return; }
    const v = pct(m);
    return `<div class="cxpf"><aside class="cxside"><div class="cxp" style="text-align:center;justify-items:center;display:grid"><div class="cxring" style="--v:${v}"><span>${v}%</span></div>${av(m.full_name, 56)}<b style="margin-top:8px">${esc(m.full_name)}${tick(m.verified)}</b><small style="color:var(--muted)">${esc([m.job_title, m.company].filter(Boolean).join(", ") || m.role)}</small></div>
      <div class="cxp"><h4>Complete your profile</h4><ul>${checks(m).map((c) => `<li class="${c[1] ? "ok" : ""}">${esc(c[0])}</li>`).join("")}</ul></div></aside>${body}</div>`;
  }

  /* =========================================================  SHELL  */
  const TABS = [["feed", "Feed"], ["events", "Events"], ["members", "Members"], ["games", "Games", "New"], ["me", "My profile"]];
  function shell() {
    const hr = +P(new Date().toISOString(), { hour: "numeric", hour12: false }), hi = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
    const tabs = TABS.filter((t) => t[0] !== "games" || !NOGAMES());
    app.innerHTML = `<div class="cxw-top"><div class="cxw-hi">${av(me.full_name, 52)}<div><h3>${hi}, ${esc((me.full_name || "").split(" ")[0])}</h3><small>${esc([me.job_title, me.company].filter(Boolean).join(", ") || me.role)}</small></div></div>
      <div class="cxt" role="tablist"><i class="pill"></i>${tabs.map(([k, l, tag]) => `<button role="tab" data-act="view" data-v="${k}" class="${view === k ? "on" : ""}">${l}${tag ? `<em>${tag}</em>` : ""}</button>`).join("")}</div>
      <button class="btn btn-solid" data-act="compose" style="margin-left:auto">New post</button></div><div id="cxmain"></div>`;
    slide(); go();
  }
  function slide() { requestAnimationFrame(() => { const t = $(".cxt"); if (!t) return; const b = $(".cxt button.on", t), p = $(".pill", t); if (b && p) { p.style.left = b.offsetLeft + "px"; p.style.width = b.offsetWidth + "px"; } }); }
  addEventListener("resize", slide);
  function go() {
    if (window.CXGames) CXGames.stop();
    $$(".cxt button").forEach((b) => b.classList.toggle("on", b.dataset.v === view)); slide();
    const m = $("#cxmain"); if (!m) return;
    if (view === "me") m.innerHTML = profileForm(false);
    else if (view === "members") vMembers(m);
    else if (view === "events") vEvents(m);
    else if (view === "games") { m.innerHTML = ""; CXGames.mount(m, { sb, user, me, esc, toast, av, askBox, IC }); }
    else vFeed(m);
  }

  /* ---------- feed ---------- */
  function vFeed(m) {
    const kinds = [["", "All posts", "#14172e"], ...Object.entries(KINDS).map(([k, v]) => [k, v[0], v[1]])];
    m.innerHTML = `<div class="cxw"><aside class="cxside l"><div class="cxp cxme">${av(me.full_name, 48)}<b>${esc(me.full_name)}${tick(me.verified)}</b><small>${esc(me.role)}</small><div class="cxbar"><i style="width:${pct(me)}%"></i></div><small>Profile ${pct(me)}% complete · <button class="cxlink" data-act="view" data-v="me">Edit</button></small></div>
      <div class="cxp"><h4>Browse</h4><div class="cxkinds">${kinds.map(([k, l, c]) => `<button data-act="kind" data-k="${k}" style="--c:${c}" class="${kind === k ? "on" : ""}"><i></i>${l}</button>`).join("")}</div></div></aside>
      <section><button class="cxcomposer" data-act="compose">${av(me.full_name, 40)}<span class="ph">Share an idea, ask a question, or post a meeting…</span><span class="qk">${["#7c4dff", "#f5a200", "#00a99d", "#ff6b1a"].map((c) => `<i style="--c:${c}"></i>`).join("")}</span></button>
      <div class="cxchips">${kinds.map(([k, l]) => `<button data-act="kind" data-k="${k}" class="${kind === k ? "on" : ""}">${l}</button>`).join("")}</div>
      <div class="cxsearch"><input class="cxi" id="q" type="search" placeholder="Search posts" value="${esc(q)}" aria-label="Search posts"></div>
      <div class="cxfeed" id="list">${sk()}</div></section>
      <aside class="cxside r"><div class="cxp" id="upc"><h4>Upcoming meetings</h4><span class="cxsk" style="height:50px"></span></div><div class="cxp opt" id="newm"><h4>New members</h4><span class="cxsk" style="height:50px"></span></div></aside></div>`;
    pageN = 0; loadFeed(true); sideLoad();
  }
  async function sideLoad() {
    const u = await sb.from("posts").select("id,kind,title,starts_at,link").gte("starts_at", new Date(Date.now() - 72e5).toISOString()).order("starts_at", { ascending: true }).limit(4);
    const el = $("#upc"); if (el) el.innerHTML = `<h4>Upcoming meetings</h4>` + ((u.data || []).length ? u.data.map((p) => `<div class="cxrow"><div class="cxd"><b>${P(p.starts_at, { day: "numeric" })}</b><span>${P(p.starts_at, { month: "short" })}</span></div><div><b>${esc(p.title)}</b><small>${P(p.starts_at, { hour: "numeric", minute: "2-digit", hour12: true })} IST</small></div></div>`).join("") : '<small style="color:var(--muted)">Nothing scheduled yet. Post the first one.</small>');
    const n = await sb.from("profiles").select("id,full_name,role,verified").neq("role", "").neq("id", user.id).order("created_at", { ascending: false }).limit(5);
    const e2 = $("#newm"); if (e2) e2.innerHTML = `<h4>New members</h4>` + ((n.data || []).map((x) => `<div class="cxrow">${av(x.full_name, 36)}<div><b>${esc(x.full_name)}${tick(x.verified)}</b><small>${esc(x.role)}</small></div></div>`).join("") || '<small style="color:var(--muted)">You are the first. Welcome.</small>');
  }
  const SEL = "*, profiles!author(full_name,role,job_title,company,verified), likes(count), comments(count)";
  async function loadFeed(reset) {
    const el = $("#list"); if (!el) return;
    let qy = sb.from("posts").select(SEL).range(pageN * 20, pageN * 20 + 19);
    if (kind) qy = qy.eq("kind", kind);
    qy = kind === "event" || kind === "meeting" ? qy.gte("starts_at", new Date(Date.now() - 72e5).toISOString()).order("starts_at", { ascending: true }) : qy.order("created_at", { ascending: false });
    if (clean(q)) qy = qy.or(`title.ilike.%${clean(q)}%,body.ilike.%${clean(q)}%`);
    const { data, error } = await qy; if (!$("#list")) return;
    if (error) return (el.innerHTML = note("Could not load posts: " + error.message, 1));
    if (reset && !data.length) return (el.innerHTML = `<div class="cxempty">${IC.orbit}<b>${q || kind ? "Nothing matches" : "It is quiet in here"}</b><p>${q || kind ? "Try a different filter." : "Be the first to start a conversation."}</p>${q || kind ? "" : '<button class="btn btn-solid" data-act="compose">Write the first post</button>'}</div>`);
    const mine = new Set(((data.length ? await sb.from("likes").select("post_id").eq("user_id", user.id).in("post_id", data.map((p) => p.id)) : {}).data || []).map((x) => x.post_id));
    const html = data.map((p, i) => post(p, i, mine.has(p.id))).join("");
    $$(".cxmore", el).forEach((b) => b.remove());
    if (reset) el.innerHTML = html; else el.insertAdjacentHTML("beforeend", html);
    if (data.length === 20) el.insertAdjacentHTML("beforeend", '<button class="btn btn-ghost cxmore" data-act="more">Load more</button>');
  }
  function post(p, i, liked) {
    const k = KINDS[p.kind] || ["Post", "#14172e"], a = p.profiles || {}, ev = p.starts_at && (p.kind === "event" || p.kind === "meeting");
    const d = ev ? `<div class="cxev"><div class="cxd"><b>${P(p.starts_at, { day: "numeric" })}</b><span>${P(p.starts_at, { month: "short" })}</span></div><div><strong>${P(p.starts_at, { weekday: "long", hour: "numeric", minute: "2-digit", hour12: true })} IST${countdown(p.starts_at)}</strong><small>${p.place ? esc(p.place) : p.kind === "meeting" ? "Online on Google Meet" : "Online"}</small></div><div class="btns">${p.link ? `<a class="cxbtn meet" href="${esc(U.safeUrl(p.link))}" target="_blank" rel="noopener">${IC.video}${p.kind === "meeting" ? "Join on Google Meet" : "Open link"}</a>` : ""}<a class="cxbtn ghost" href="${esc(calUrl(p))}" target="_blank" rel="noopener">${IC.cal}Add to calendar</a></div></div>` : "";
    return `<article class="cxpost" style="--c:${k[1]};--i:${Math.min(i, 8)}" data-id="${p.id}"><div class="cxph">${av(a.full_name)}<div><b>${esc(a.full_name)}</b>${tick(a.verified)}<small>${esc([a.job_title, a.company].filter(Boolean).join(", ") || a.role)} · ${ago(p.created_at)}</small></div><span class="cxk">${k[0]}</span></div>
      <h3>${esc(p.title)}</h3>${p.body ? `<p class="cxbody">${esc(p.body)}</p>` : ""}${d}
      <div class="cxact"><button class="like${liked ? " on" : ""}" data-act="like" data-id="${p.id}" aria-pressed="${!!liked}">${IC.heart}<i>${(p.likes[0] || {}).count || 0}</i></button><button data-act="comments" data-id="${p.id}">${IC.chat}<i>${(p.comments[0] || {}).count || 0}</i></button><span class="sp"></span><button data-act="report" data-id="${p.id}" title="Report" aria-label="Report">${IC.flag}</button>${p.author === user.id ? `<button data-act="del" data-id="${p.id}" title="Delete" aria-label="Delete post">${IC.trash}</button>` : ""}</div>
      <div class="cxcm"><div class="cmbox"></div></div></article>`;
  }
  async function comments(card, force) {
    const wrap = $(".cxcm", card), box = $(".cmbox", card);
    if (wrap.classList.contains("open") && !force) { wrap.classList.remove("open"); return; }
    wrap.classList.add("open"); if (!force) box.innerHTML = '<span class="cxsk" style="height:44px;margin-top:12px"></span>';
    const { data } = await sb.from("comments").select("*, profiles!author(full_name)").eq("post_id", card.dataset.id).order("created_at");
    box.innerHTML = (data || []).map((c) => `<div class="cxc1">${av((c.profiles || {}).full_name, 32)}<p><b>${esc((c.profiles || {}).full_name)}</b> <small>${ago(c.created_at)}</small>${c.author === user.id ? ` <button class="cxlink" data-act="delc" data-id="${c.id}">delete</button>` : ""}<br><span class="cxbody">${esc(c.body)}</span></p></div>`).join("") + `<form class="cxcf" data-f="comment"><input class="cxi" name="body" required maxlength="1000" placeholder="Write a comment" aria-label="Comment"><button class="btn btn-solid btn-sm">Send</button></form>`;
  }

  /* ---------- events ---------- */
  async function vEvents(m) {
    m.innerHTML = `<div style="max-width:820px"><div class="cxfeed">${sk(2)}</div></div>`;
    const { data, error } = await sb.from("posts").select(SEL).in("kind", ["event", "meeting"]).gte("starts_at", new Date(Date.now() - 72e5).toISOString()).order("starts_at", { ascending: true }).limit(60);
    if (!$("#cxmain")) return; if (error) return (m.innerHTML = note("Could not load events: " + error.message, 1));
    if (!data.length) return (m.innerHTML = `<div class="cxempty">${IC.orbit}<b>No upcoming events</b><p>Host the first one: create a Google Meet and post it.</p><button class="btn btn-solid" data-act="compose" data-k="meeting">Post a meeting</button></div>`);
    const mine = new Set(((await sb.from("likes").select("post_id").eq("user_id", user.id).in("post_id", data.map((p) => p.id))).data || []).map((x) => x.post_id));
    const today = dkey(new Date().toISOString()), tom = dkey(new Date(Date.now() + 864e5).toISOString()); let last = "", out = "";
    data.forEach((p, i) => { const k = dkey(p.starts_at); if (k !== last) { last = k; out += `<p class="cxday">${k === today ? "Today" : k === tom ? "Tomorrow" : P(p.starts_at, { weekday: "long", day: "numeric", month: "long" })}</p>`; } out += post(p, i, mine.has(p.id)); });
    m.innerHTML = `<div class="cxfeed" id="list" style="max-width:820px">${out}</div>`;
  }

  /* ---------- members ---------- */
  async function vMembers(m) {
    m.innerHTML = `<div class="cxpills">${["", ...Object.keys(ROLES)].map((r) => `<button data-act="role" data-r="${esc(r)}" class="${role === r ? "on" : ""}">${r || "Everyone"}</button>`).join("")}</div><div class="cxsearch" style="max-width:420px"><input class="cxi" id="q" type="search" placeholder="Search name or company" value="${esc(q)}" aria-label="Search members"></div><div class="cxmg" id="list">${Array.from({ length: 6 }, () => '<span class="cxsk" style="height:230px"></span>').join("")}</div>`;
    loadMembers();
  }
  async function loadMembers() {
    let qy = sb.from("profiles").select("id,full_name,role,job_title,company,city,bio,looking_for,can_offer,linkedin,website,phone_public,verified").neq("role", "").order("created_at", { ascending: false }).limit(60);
    if (role) qy = qy.eq("role", role);
    if (clean(q)) qy = qy.or(`full_name.ilike.%${clean(q)}%,company.ilike.%${clean(q)}%`);
    const { data, error } = await qy, el = $("#list"); if (!el) return;
    if (error) return (el.innerHTML = note("Could not load members: " + error.message, 1));
    el.innerHTML = data.length ? data.map((x, i) => { const c = ROLES[x.role] || "#6b7090";
      return `<article class="cxmc" style="--c:${c};--i:${Math.min(i, 10)}"><div class="ban"></div><div class="in">${av(x.full_name)}<b style="font-size:1.1rem">${esc(x.full_name)}${tick(x.verified)}</b><small>${esc([x.job_title, x.company].filter(Boolean).join(", "))}</small>
        <div><span class="cxtag">${esc(x.role)}</span>${x.city ? ` <small>· ${esc(x.city)}</small>` : ""}</div>${x.bio ? `<p class="bio">${esc(x.bio)}</p>` : ""}
        ${(x.looking_for || []).length ? `<div class="cxlf"><b>Looking for:</b> ${esc(x.looking_for.join(", "))}</div>` : ""}${(x.can_offer || []).length ? `<div class="cxlf"><b>Can offer:</b> ${esc(x.can_offer.join(", "))}</div>` : ""}
        <div class="cxlinks">${x.linkedin ? `<a href="${esc(U.safeUrl(https(x.linkedin)))}" target="_blank" rel="noopener">LinkedIn</a>` : ""}${x.website ? `<a href="${esc(U.safeUrl(https(x.website)))}" target="_blank" rel="noopener">Website</a>` : ""}${x.phone_public ? `<a href="tel:${esc(String(x.phone_public).replace(/[^\d+]/g, ""))}">${esc(x.phone_public)}</a>` : ""}</div></div></article>`; }).join("") : `<div class="cxempty" style="grid-column:1/-1">${IC.orbit}<b>No members match</b><p>Try another role or name.</p></div>`;
  }

  /* ---------- composer ---------- */
  function composer(k0) {
    const def = KINDS[k0] ? k0 : "idea", t = new Date(Date.now() + 36e5 * 2); t.setMinutes(0, 0, 0);
    const iso = new Date(t.getTime() - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
    const d = dlg(`<header><h3>New post</h3><button class="x" data-close aria-label="Close">×</button></header><form class="cxf" data-f="post">
      <div class="cxkp" role="radiogroup" aria-label="Post type">${Object.entries(KINDS).map(([k, v]) => `<label style="--c:${v[1]}"><input type="radio" name="kind" value="${k}"${k === def ? " checked" : ""}><span><b>${v[0]}</b><small>${v[2]}</small></span></label>`).join("")}</div>
      <label class="f">Title<input class="cxi" name="title" required minlength="3" maxlength="140" placeholder="What is this about?"></label>
      <label class="f">Details<textarea class="cxi" name="body" maxlength="3000" placeholder="Add context, numbers, links…"></textarea></label>
      <div class="cxmeetbox" data-when hidden><label class="f">Date and time <small style="font-weight:400;color:var(--muted)">(India time, IST)</small><input class="cxi" type="datetime-local" name="starts_at" value="${iso}"></label>
        <label class="f" data-place>Place <small style="font-weight:400;color:var(--muted)">(for in-person events)</small><input class="cxi" name="place" maxlength="160" placeholder="e.g. 91springboard, Koramangala"></label>
        <div class="f"><span data-linklabel>Meeting or event link</span><div class="row"><input class="cxi" name="link" placeholder="https://meet.google.com/abc-defg-hij" aria-label="Link"><button type="button" class="cxbtn ghost" data-act="pastelink">Paste</button></div></div>
        <a class="cxbtn meet" data-meetnew href="https://meet.google.com/new" target="_blank" rel="noopener" style="justify-self:start">${IC.video}Create a Google Meet</a><small style="color:var(--muted)">Create the Meet in the new tab, copy its link, then press Paste.</small></div>
      <button class="btn btn-solid" style="justify-self:start">Post</button><p class="cxmsg"></p></form>`);
    const sync = () => { const v = $("[name=kind]:checked", d).value, ev = v === "event" || v === "meeting"; $("[data-when]", d).hidden = !ev; $("[data-place]", d).hidden = v === "meeting"; $("[data-meetnew]", d).hidden = v !== "meeting"; $("[data-linklabel]", d).textContent = v === "meeting" ? "Google Meet link (required)" : "Event link (optional)"; };
    d.addEventListener("change", (e) => { if (e.target.name === "kind") sync(); }); sync(); setTimeout(() => $("[name=title]", d).focus(), 50);
  }

  /* =========================================================  EVENTS (clicks, submits)  */
  const handlers = {
    async signup(f) { const d = fd(f); if (d.website) return; msg(f, "Creating your account…");
      const { data, error } = await sb.auth.signUp({ email: d.email, password: d.password, options: { emailRedirectTo: here(), data: { full_name: d.full_name, role: d.role, job_title: d.job_title, company: d.company } } });
      if (error) return msg(f, error.message, "bad");
      if (!data.session) $("#auth").innerHTML = `<div class="cxdone">${IC.mail.replace("<svg", '<svg style="fill:none;stroke:#127a45;stroke-width:1.8"')}<h3>Check your email</h3><p class="cxa-sub">We sent a verification link to <b>${esc(d.email)}</b>. Click it and you are in. Check spam if you cannot see it.</p></div>`; },
    async login(f) { const d = fd(f); msg(f, "Logging in…"); const { error } = await sb.auth.signInWithPassword({ email: d.email, password: d.password }); if (error) msg(f, error.message, "bad"); },
    async reset(f) { const { error } = await sb.auth.resetPasswordForEmail(fd(f).email, { redirectTo: here() }); msg(f, error ? error.message : "If that email has an account, a reset link is on its way.", error ? "bad" : "ok"); },
    async newpass(f) { const { error } = await sb.auth.updateUser({ password: fd(f).password }); if (error) return msg(f, error.message, "bad"); authMode = "login"; boot((await sb.auth.getSession()).data.session); },
    async profile(f) { const d = fd(f), g = (n) => $$(`[name=${n}]:checked`, f).map((x) => x.value); msg(f, "Saving…");
      const row = { full_name: d.full_name.trim(), role: d.role, job_title: (d.job_title || "").trim(), company: (d.company || "").trim(), city: (d.city || "").trim(), bio: (d.bio || "").trim(), linkedin: https((d.linkedin || "").trim()), website: https((d.website || "").trim()), phone_public: d.show_phone ? (d.phone || "").trim() : "", looking_for: g("looking_for"), can_offer: g("can_offer") };
      const a = await sb.from("profiles").update(row).eq("id", user.id), b = await sb.from("private_info").upsert({ id: user.id, phone: (d.phone || "").trim() });
      if (a.error || b.error) return msg(f, (a.error || b.error).message, "bad");
      const first = !me.role; me = { ...me, ...row, phone: (d.phone || "").trim() }; toast("Profile saved"); if (first) { view = "feed"; shell(); } else { go(); } },
    async post(f) { const d = fd(f), ev = d.kind === "event" || d.kind === "meeting", link = https((d.link || "").trim());
      if (ev && !d.starts_at) return msg(f, "Please add a date and time.", "bad");
      if (d.kind === "meeting" && !/^https:\/\/meet\.google\.com\/[a-z0-9-]+/i.test(link)) return msg(f, "A meeting needs a Google Meet link (meet.google.com/…).", "bad");
      if (link && !/^https:\/\//i.test(link)) return msg(f, "Links must start with https://", "bad");
      msg(f, "Posting…");
      const { error } = await sb.from("posts").insert({ kind: d.kind, title: d.title.trim(), body: (d.body || "").trim(), starts_at: ev ? new Date(d.starts_at + ":00+05:30").toISOString() : null, place: ev && d.kind !== "meeting" ? (d.place || "").trim() : "", link: ev ? link : "" });
      if (error) return msg(f, error.message, "bad");
      f.closest("dialog").close(); toast(ev ? "Your event is live" : "Posted"); if (view !== "feed" && view !== "events") view = "feed"; kind = ""; shell(); },
    async comment(f) { const card = f.closest(".cxpost"), { error } = await sb.from("comments").insert({ post_id: +card.dataset.id, body: fd(f).body.trim() }); if (error) return toast(error.message, 1); await comments(card, true); const c = $('[data-act="comments"] i', card); if (c) c.textContent = +c.textContent + 1; }
  };
  const acts = {
    google: () => sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: here() } }),
    mode: (b) => { authMode = b.dataset.m; auth(); },
    showpw: (b) => { const i = b.previousElementSibling; i.type = i.type === "password" ? "text" : "password"; b.textContent = i.type === "password" ? "Show" : "Hide"; },
    out: () => sb.auth.signOut(),
    view: (b) => { view = b.dataset.v; q = ""; role = ""; go(); },
    kind: (b) => { kind = b.dataset.k; pageN = 0; $$("[data-act=kind]").forEach((x) => x.classList.toggle("on", x.dataset.k === kind)); $("#list").innerHTML = sk(); loadFeed(true); },
    role: (b) => { role = b.dataset.r; $$("[data-act=role]").forEach((x) => x.classList.toggle("on", x.dataset.r === role)); $("#list").innerHTML = ""; loadMembers(); },
    more: () => { pageN++; loadFeed(false); },
    compose: (b) => composer(b && b.dataset && b.dataset.k),
    async pastelink(b) { const i = $("[name=link]", b.closest("form")); try { const t = (await navigator.clipboard.readText()).trim(); if (t) i.value = t; else toast("Clipboard is empty", 1); } catch (e) { toast("Paste the link into the box (Ctrl or Cmd + V)", 1); i.focus(); } },
    async like(b) { const id = +b.dataset.id, on = b.classList.contains("on"), n = $("i", b);
      b.classList.toggle("on"); n.textContent = Math.max(0, +n.textContent + (on ? -1 : 1)); b.setAttribute("aria-pressed", !on);
      const { error } = on ? await sb.from("likes").delete().eq("post_id", id).eq("user_id", user.id) : await sb.from("likes").insert({ post_id: id });
      if (error) { b.classList.toggle("on"); n.textContent = Math.max(0, +n.textContent + (on ? 1 : -1)); } },
    comments: (b) => comments(b.closest(".cxpost")),
    async report(b) { const r = await askBox("Report this post", "Tell us what is wrong. A moderator will take a look.", { input: true, ok: "Send report" }); if (r === null) return; const { error } = await sb.from("reports").insert({ post_id: +b.dataset.id, reason: String(r).slice(0, 300) }); toast(error ? error.message : "Thanks. We will review it.", !!error); },
    async del(b) { if (!(await askBox("Delete this post?", "This removes the post and its comments.", { ok: "Delete", danger: 1 }))) return; const { error } = await sb.from("posts").delete().eq("id", +b.dataset.id); if (error) return toast(error.message, 1); const c = b.closest(".cxpost"); c.style.transition = "opacity .3s,transform .3s"; c.style.opacity = 0; c.style.transform = "scale(.97)"; setTimeout(() => c.remove(), 300); toast("Post deleted"); },
    async delc(b) { const card = b.closest(".cxpost"); await sb.from("comments").delete().eq("id", +b.dataset.id); comments(card, true); },
    async delacct() { if (!(await askBox("Delete your account?", "This deletes your profile, posts and comments for good. It cannot be undone.", { ok: "Delete everything", danger: 1 }))) return; const { error } = await sb.rpc("delete_my_account"); if (error) return toast(error.message, 1); await sb.auth.signOut(); }
  };
  document.addEventListener("submit", (e) => { const f = e.target.closest("form[data-f]"); if (!f) return; e.preventDefault(); const fn = handlers[f.dataset.f]; if (fn) Promise.resolve(fn(f)).catch((x) => msg(f, x.message, "bad")); });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (b && acts[b.dataset.act] && (app.contains(b) || b.closest("dialog"))) { e.preventDefault(); acts[b.dataset.act](b); } });
  let tm; document.addEventListener("input", (e) => { if (e.target.id === "q" && app.contains(e.target)) { clearTimeout(tm); tm = setTimeout(() => { q = e.target.value; pageN = 0; view === "members" ? loadMembers() : loadFeed(true); }, 350); } });

  /* =========================================================  BOOT  */
  async function boot(session) {
    if (window.CXGames) CXGames.stop();
    if (!session) { user = me = null; return gate(); }
    user = session.user; app.innerHTML = `<div class="cxw-top"><span class="cxsk" style="height:52px;width:260px"></span></div>${sk(2)}`;
    let { data } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if (!data) { await new Promise((r) => setTimeout(r, 900)); data = (await sb.from("profiles").select("*").eq("id", user.id).maybeSingle()).data; }
    if (!data) return (app.innerHTML = note("We could not load your profile. Please refresh the page.", 1));
    me = data; me.phone = ((await sb.from("private_info").select("phone").eq("id", user.id).maybeSingle()).data || {}).phone || "";
    if (me.banned) { app.innerHTML = note("This account is not allowed to use the community.", 1); return; }
    if (!me.role) profileForm(true); else shell();
  }
  sb.auth.onAuthStateChange((ev, s) => setTimeout(() => {
    if (s && user && s.user.id === user.id && ev !== "PASSWORD_RECOVERY") return;   /* ignore silent token refreshes */
    if (ev === "PASSWORD_RECOVERY") { user = null; app.innerHTML = '<div class="cxa" id="auth" style="max-width:520px;margin:auto"></div>'; authMode = "newpass"; auth(); } else boot(s);
  }, 0));
})();
