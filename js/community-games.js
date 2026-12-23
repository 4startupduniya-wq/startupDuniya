/* Community games: live Connect 4 between two members, and Startup Trivia with a weekly leaderboard.
   Loaded before community.js, which calls CXGames.mount(element, context) and CXGames.stop(). Needs the games and trivia_scores tables from sql/community-schema.sql. */
window.CXGames = (() => {
  let X, root, timers = [], chan = null, gid = null, prev = "", lastUpd = "";
  const $ = (s, r = root) => r && r.querySelector(s), $$ = (s, r = root) => (r ? [...r.querySelectorAll(s)] : []);
  const ROWS = 6, COLS = 7;
  const stop = () => { timers.forEach(clearInterval); timers = []; if (chan && X) { try { X.sb.removeChannel(chan); } catch (e) {} } chan = null; gid = null; prev = ""; root = null; };
  const every = (fn, ms) => timers.push(setInterval(fn, ms));
  const picCache = new Map();   /* member id -> photo URL, so lobby rows and the leaderboard can show profile pictures */
  async function pics(ids) {
    ids = [...new Set(ids.filter(Boolean))]; const miss = ids.filter((i) => !picCache.has(i));
    if (miss.length) { try { const { data } = await X.sb.from("profiles").select("id,avatar_url").in("id", miss); (data || []).forEach((r) => picCache.set(r.id, r.avatar_url || "")); } catch (e) {} miss.forEach((i) => { if (!picCache.has(i)) picCache.set(i, ""); }); }
    return picCache;
  }
  const rnd = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function mount(el, ctx) { stop(); X = ctx; root = el; root.onclick = onClick; hub(); }

  /* ------------------------------------------------ HUB */
  function hub() {
    gid = null; chan && X.sb.removeChannel(chan); chan = null; timers.forEach(clearInterval); timers = [];
    root.innerHTML = `<div class="cxgm">
      <div class="cxgc" style="--c:#2a52be"><svg class="deco" viewBox="0 0 100 100"><circle cx="25" cy="25" r="16"/><circle cx="62" cy="25" r="16"/><circle cx="25" cy="62" r="16"/><circle cx="62" cy="62" r="16"/></svg><h3>Connect 4</h3><p>Challenge another member in real time. First to get four in a row wins.</p><button class="cxbtn" data-g="new">Start a new game</button></div>
      <div class="cxgc" style="--c:#ff6b1a"><svg class="deco" viewBox="0 0 24 24"><path d="M12 2l2.4 6.9H22l-6 4.4 2.3 7.2L12 16.2 5.7 20.5 8 13.3 2 8.9h7.6z"/></svg><h3>Startup Trivia</h3><p>Ten questions on startups and funding. A fresh leaderboard every Monday.</p><button class="cxbtn" data-g="trivia">Play now</button></div></div>
      <div class="c4wrap" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))"><div><h4 style="font:600 .8rem var(--body);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:10px">Connect 4 lobby</h4><div class="cxgl" id="gl"><span class="cxsk" style="height:58px"></span></div></div><div class="lb" id="lb"><h4>This week's top scores</h4><span class="cxsk" style="height:120px"></span></div></div>`;
    lobby(); board(); every(lobby, 5000);
  }
  async function lobby() {
    const el = $("#gl"); if (!el) return;
    const { data, error } = await X.sb.from("games").select("*").in("status", ["waiting", "playing"]).order("created_at", { ascending: false }).limit(30);
    if (!$("#gl")) return;
    if (error) { el.innerHTML = `<p class="cx-note bad">Games are not set up yet. Run the updated sql/community-schema.sql in Supabase. (${X.esc(error.message)})</p>`; return; }
    const pc = await pics(data.flatMap((g) => [g.creator, g.opponent])); if (!$("#gl")) return;
    const uid = X.user.id, fresh = (g) => Date.now() - new Date(g.updated_at) < 864e5;
    const mine = data.filter((g) => (g.creator === uid || g.opponent === uid) && fresh(g)), open = data.filter((g) => g.status === "waiting" && g.creator !== uid && fresh(g));
    const row = (g, label, act) => `<div class="cxrow">${X.av(g.creator === uid ? g.opponent_name || "?" : g.creator_name, 36, pc.get(g.creator === uid ? g.opponent : g.creator))}<div><b>${g.creator === uid ? (g.opponent_name ? "vs " + X.esc(g.opponent_name) : "Waiting for an opponent") : X.esc(g.creator_name)}</b><small>${g.status === "waiting" ? "Open game" : "In progress"}</small></div><button class="cxbtn ${act === "open" ? "meet" : "ghost"}" data-g="${act}" data-id="${g.id}">${label}</button></div>`;
    el.innerHTML = (mine.map((g) => row(g, "Resume", "open")).join("") + open.map((g) => row(g, "Join", "join")).join("")) || '<p class="cx-note">No open games right now. Start one and invite someone.</p>';
  }
  async function board() {
    const el = $("#lb"); if (!el) return;
    const ist = new Date(Date.now() + 5.5 * 36e5); ist.setUTCDate(ist.getUTCDate() - ((ist.getUTCDay() + 6) % 7)); const week = ist.toISOString().slice(0, 10);
    const { data, error } = await X.sb.from("trivia_scores").select("user_id,name,score").eq("week", week).order("score", { ascending: false }).limit(60);
    if (!$("#lb")) return;
    if (error) { el.innerHTML = `<h4>This week's top scores</h4><p class="cx-note">${X.esc(error.message)}</p>`; return; }
    const best = new Map(); (data || []).forEach((r) => { if (!best.has(r.user_id) || best.get(r.user_id).score < r.score) best.set(r.user_id, r); });
    const top = [...best.values()].sort((a, b) => b.score - a.score).slice(0, 8);
    const pc = await pics(top.map((r) => r.user_id)); if (!$("#lb")) return;
    el.innerHTML = `<h4>This week's top scores</h4>` + (top.length ? `<ol>${top.map((r, i) => `<li><b class="n">${i + 1}</b>${X.av(r.name, 30, pc.get(r.user_id))}<span>${X.esc(r.name)}${r.user_id === X.user.id ? " (you)" : ""}</span><b>${r.score}/10</b></li>`).join("")}</ol>` : '<p class="cx-note" style="padding:6px 0">No scores yet this week. Be first.</p>');
  }

  /* ------------------------------------------------ CLICKS */
  async function onClick(e) {
    const b = e.target.closest("[data-g]"); if (!b || !root) return;
    const a = b.dataset.g, sb = X.sb;
    if (a === "hub") { hub(); return; }
    if (a === "trivia") return trivia();
    if (a === "new") {
      b.disabled = true;
      const { data, error } = await sb.from("games").insert({ creator_name: X.me.full_name, kind: "connect4" }).select().single();
      if (error) { b.disabled = false; return X.toast(error.message, 1); }
      return play(data);
    }
    if (a === "open" || a === "join") {
      const { data } = await sb.from("games").select("*").eq("id", b.dataset.id).maybeSingle(); if (!data) return X.toast("That game is gone.", 1);
      if (a === "join" && data.status === "waiting" && !data.opponent) {
        const r = await sb.from("games").update({ opponent: X.user.id, opponent_name: X.me.full_name, status: "playing" }).eq("id", data.id).is("opponent", null).eq("status", "waiting").select();
        if (r.error || !(r.data || []).length) { X.toast("Someone else just joined that game.", 1); return lobby(); }
        return play(r.data[0]);
      }
      return play(data);
    }
    if (a === "col") return drop(+b.dataset.c);
    if (a === "cancel") { await sb.from("games").delete().eq("id", gid); X.toast("Game cancelled"); return hub(); }
    if (a === "answer") return answer(+b.dataset.i);
  }

  /* ------------------------------------------------ CONNECT 4 */
  let G = null;
  const winLine = (bd) => {
    const at = (r, c) => (r < 0 || r >= ROWS || c < 0 || c >= COLS ? "0" : bd[r * COLS + c]);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const p = at(r, c); if (p === "0") continue;
      for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const line = [0, 1, 2, 3].map((k) => [r + dr * k, c + dc * k]); if (line.every(([y, x]) => at(y, x) === p)) return line.map(([y, x]) => y * COLS + x); } }
    return null;
  };
  const me = () => (G.creator === X.user.id ? 1 : G.opponent === X.user.id ? 2 : 0);
  function play(g) {
    G = g; gid = g.id; prev = ""; lastUpd = ""; timers.forEach(clearInterval); timers = [];
    root.innerHTML = `<div class="cxgbar"><button class="cxbtn ghost" data-g="hub">← Games</button><b>Connect 4</b><small style="color:var(--muted)" id="who"></small></div><div class="c4wrap"><div class="c4" id="c4" role="group" aria-label="Connect 4 board"></div><div class="c4side" id="c4s"></div></div>`;
    paint(true);
    const board = $("#c4");
    board.addEventListener("pointerover", (e) => { const c = e.target.closest(".cell"); if (!c) return; const col = +c.dataset.c; $$(".cell", board).forEach((x) => x.classList.toggle("hov", +x.dataset.c === col && canMove())); });
    board.addEventListener("pointerleave", () => $$(".cell", board).forEach((x) => x.classList.remove("hov")));
    try { chan = X.sb.channel("game-" + gid).on("postgres_changes", { event: "UPDATE", schema: "public", table: "games", filter: "id=eq." + gid }, (pl) => { if (pl.new && gid === pl.new.id) { G = pl.new; paint(); } }).subscribe(); } catch (e) {}
    every(async () => { if (!gid) return; const { data } = await X.sb.from("games").select("*").eq("id", gid).maybeSingle(); if (data && data.updated_at !== G.updated_at) { G = data; paint(); } else if (!data && G.status !== "won" && G.status !== "draw") { X.toast("This game was cancelled.", 1); hub(); } }, 2500);
  }
  const canMove = () => G.status === "playing" && me() && +G.turn === me();
  function paint(first) {
    if (!root || !$("#c4")) return;
    const bd = G.board, win = G.status === "won" ? winLine(bd) : null;
    $("#c4").className = "c4" + (canMove() ? "" : " off");
    $("#c4").innerHTML = [...bd].map((ch, i) => { const r = (i / COLS) | 0, c = i % COLS, same = prev[i] === ch;
      return `<button class="cell${ch !== "0" ? " p" + ch : ""}${same || first ? " old" : ""}${win && win.includes(i) ? " win" : ""}" data-g="col" data-c="${c}" style="--drop:${r + 1};border:0;padding:0" aria-label="Column ${c + 1}"${G.status !== "playing" ? " disabled" : ""}></button>`; }).join("");
    prev = bd;
    const pm = me(), name1 = G.creator_name, name2 = G.opponent_name || "Waiting…";
    $("#who").textContent = G.opponent_name ? `${name1} vs ${name2}` : "";
    let st = "";
    if (G.status === "waiting") st = `<div class="c4turn"><span class="c4dot p1"></span>Waiting for an opponent to join…</div><p class="cx-note">Your game is listed in the Connect 4 lobby. Ask a friend to open the Games tab and press Join.</p><button class="btn btn-ghost" data-g="cancel">Cancel game</button>`;
    else if (G.status === "won") { const iWon = G.winner === X.user.id; st = `<div class="c4turn ${iWon ? "mine" : ""}"><span class="c4dot p${G.winner === G.creator ? 1 : 2}"></span>${iWon ? "You won! 🎉" : X.esc((G.winner === G.creator ? name1 : name2) + " won")}</div><button class="btn btn-solid" data-g="hub">Back to games</button>`; if (iWon && !paint.done) { paint.done = G.id; confetti($("#c4")); } }
    else if (G.status === "draw") st = `<div class="c4turn">It is a draw.</div><button class="btn btn-solid" data-g="hub">Back to games</button>`;
    else st = `<div class="c4turn ${canMove() ? "mine" : ""}"><span class="c4dot p${G.turn}"></span>${canMove() ? "Your turn. Pick a column." : pm ? "Waiting for " + X.esc(+G.turn === 1 ? name1 : name2) + "…" : "Spectating"}</div><div class="c4turn"><span class="c4dot p1"></span>${X.esc(name1)}${pm === 1 ? " (you)" : ""}</div><div class="c4turn"><span class="c4dot p2"></span>${X.esc(name2)}${pm === 2 ? " (you)" : ""}</div>`;
    $("#c4s").innerHTML = st;
  }
  async function drop(c) {
    if (!canMove()) return;
    const bd = [...G.board]; let r = ROWS - 1; while (r >= 0 && bd[r * COLS + c] !== "0") r--;
    if (r < 0) return X.toast("That column is full.", 1);
    const p = me(); bd[r * COLS + c] = String(p); const s = bd.join(""), won = winLine(s), full = !s.includes("0");
    const upd = { board: s, turn: p === 1 ? 2 : 1, status: won ? "won" : full ? "draw" : "playing", winner: won ? X.user.id : null };
    const old = G; G = { ...G, ...upd }; paint();     /* show my move at once, then confirm with the server */
    const { data, error } = await X.sb.from("games").update(upd).eq("id", gid).eq("turn", old.turn).select();
    if (error || !(data || []).length) { X.toast(error ? error.message : "The board changed. Try again.", 1); const r2 = await X.sb.from("games").select("*").eq("id", gid).maybeSingle(); if (r2.data) { G = r2.data; paint(); } }
    else G = data[0];
  }
  function confetti(el) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !el.animate) return;
    const box = el.getBoundingClientRect(), cols = ["#ff6b1a", "#f5a200", "#7c4dff", "#00a99d", "#2f80ed", "#e8486b"];
    for (let i = 0; i < 46; i++) { const s = document.createElement("i"); Object.assign(s.style, { position: "fixed", left: box.left + box.width / 2 + "px", top: box.top + box.height / 3 + "px", width: "9px", height: "14px", background: cols[i % cols.length], zIndex: 300, pointerEvents: "none" }); document.body.appendChild(s);
      const dx = (Math.random() - 0.5) * 520, dy = -120 - Math.random() * 260;
      s.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${Math.random() * 540}deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx * 1.2}px,${dy + 520}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 1700 + Math.random() * 600, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => s.remove(); }
  }

  /* ------------------------------------------------ TRIVIA */
  const BANK = [
    ["What does MVP stand for?", "Minimum Viable Product", "Most Valuable Partner", "Maximum Value Proposition", "Market Validated Plan"],
    ["A privately held startup valued at over US$1 billion is called a…", "Unicorn", "Pegasus", "Phoenix", "Centaur"],
    ["In startup finance, 'runway' means…", "How many months the cash lasts at the current burn rate", "The time to launch a product", "The length of an investor pitch", "Revenue growth per year"],
    ["Which Indian government initiative was launched in January 2016 to support startups?", "Startup India", "Make in Digital", "Skill Bharat", "Innovate 2016"],
    ["What does SAFE stand for in fundraising?", "Simple Agreement for Future Equity", "Secure Angel Funding Entry", "Standard Allocation of Fixed Equity", "Startup Asset Funding Exchange"],
    ["A cap table shows…", "Who owns what share of the company", "The company's monthly expenses", "A list of customers", "The product roadmap"],
    ["To 'pivot' means to…", "Make a fundamental change of strategy based on what you learned", "Raise a new round", "Fire the founder", "Open a new office"],
    ["CAC stands for…", "Customer Acquisition Cost", "Company Annual Capital", "Core Audience Count", "Capital Allocation Cycle"],
    ["ESOP stands for…", "Employee Stock Option Plan", "Equity Share Offer Policy", "Early Stage Operating Profit", "Executive Salary and Offer Package"],
    ["Pre-money valuation is…", "A company's value before the new investment comes in", "The value after the round closes", "The founders' salary", "The price of one share on a stock exchange"],
    ["The Atal Innovation Mission is an initiative of…", "NITI Aayog", "RBI", "SEBI", "The Ministry of Finance"],
    ["DPIIT, which recognises startups in India, stands for…", "Department for Promotion of Industry and Internal Trade", "Directorate of Private Investment and Industrial Trade", "Department of Public Innovation and IT", "Development Panel for Industry and Investment"],
    ["A term sheet is…", "A non-binding outline of the main terms of an investment", "A legal contract that cannot be changed", "A list of employees", "A tax form"],
    ["'Bootstrapping' a startup means…", "Funding it from your own savings and revenue", "Raising a large VC round", "Selling the company", "Hiring only interns"],
    ["A 'down round' is funding raised at…", "A lower valuation than the previous round", "A higher valuation than before", "No valuation at all", "A fixed price set by the government"],
    ["UPI, India's instant payment system, is run by…", "NPCI", "SEBI", "IRDAI", "NABARD"],
    ["'Burn rate' is…", "The rate at which a company spends its cash", "The speed of customer growth", "The number of bugs per release", "The rate of employee attrition"],
    ["In SaaS, 'churn' measures…", "Customers or revenue lost over a period", "New signups per day", "Server downtime", "Support tickets solved"],
    ["Y Combinator is best known as a…", "Startup accelerator", "Stock exchange", "Government agency", "Cloud provider"],
    ["An angel investor typically…", "Invests their own money in very early-stage startups", "Manages a large pension fund", "Lends money like a bank", "Works for the stock exchange"],
    ["'Due diligence' is…", "Checking a company's facts and documents before closing a deal", "A founder's daily to-do list", "A type of share", "A marketing plan"],
    ["'Product-market fit' means…", "The product satisfies a strong market demand", "The product is cheap to make", "The product has a nice logo", "The product is patented"],
    ["Which round usually follows a Seed round?", "Series A", "IPO", "Series Z", "Pre-pre-seed"],
    ["TAM stands for…", "Total Addressable Market", "Technical Account Manager", "Target Audience Metric", "Total Annual Margin"],
    ["'Vesting' means…", "Earning ownership of your shares or options over time", "Selling all your shares at once", "Voting at a board meeting", "Merging two companies"],
    ["The Fund of Funds for Startups (FFS) of the Government of India is managed by…", "SIDBI", "LIC", "The Reserve Bank of India", "NSE"],
    ["'Dilution' happens when…", "New shares are issued and existing owners' percentages shrink", "The founder leaves", "Revenue falls", "A patent expires"],
    ["B2B stands for…", "Business to Business", "Back to Basics", "Brand to Buyer", "Bank to Branch"],
    ["LTV stands for…", "Lifetime Value of a customer", "Limited Trade Volume", "Launch Time Variable", "Lead to Venture"],
    ["A 'pitch deck' is…", "A short presentation that explains your startup to investors", "A set of office furniture", "A legal filing", "A hiring contract"]
  ];
  let T = null;
  function trivia() {
    T = { qs: rnd(BANK).slice(0, 10).map((r) => { const o = rnd(r.slice(1).map((t, i) => ({ t, ok: i === 0 }))); return { q: r[0], o }; }), i: 0, score: 0, left: 15, locked: false };
    timers.forEach(clearInterval); timers = []; ask();
  }
  function ask() {
    if (!root) return;
    if (T.i >= T.qs.length) return end();
    const q = T.qs[T.i]; T.left = 15; T.locked = false;
    root.innerHTML = `<div class="cxgbar"><button class="cxbtn ghost" data-g="hub">← Games</button><b>Startup Trivia</b></div><div class="tq"><div class="tq-top"><span>Question ${T.i + 1} of 10</span><span id="tt">15s</span></div><div class="tq-time"><i id="tb"></i></div><h3>${X.esc(q.q)}</h3><div class="tq-opts">${q.o.map((o, i) => `<button data-g="answer" data-i="${i}"><b>${"ABCD"[i]}</b>${X.esc(o.t)}</button>`).join("")}</div></div>`;
    timers.forEach(clearInterval); timers = [];
    every(() => { T.left -= 0.1; const b = $("#tb"); if (!b) return; b.style.width = Math.max(0, (T.left / 15) * 100) + "%"; $("#tt").textContent = Math.max(0, Math.ceil(T.left)) + "s"; if (T.left <= 0) answer(-1); }, 100);
  }
  function answer(i) {
    if (T.locked) return; T.locked = true; timers.forEach(clearInterval); timers = [];
    const q = T.qs[T.i], btns = $$(".tq-opts button");
    btns.forEach((b, k) => { b.disabled = true; if (q.o[k].ok) b.classList.add("right"); else if (k === i) b.classList.add("wrong"); });
    if (i >= 0 && q.o[i].ok) T.score++;
    setTimeout(() => { if (!root) return; T.i++; ask(); }, 1100);
  }
  async function end() {
    const s = T.score, msg = s >= 9 ? "Outstanding. Founder-level knowledge." : s >= 7 ? "Strong. You know your startup basics." : s >= 4 ? "Good start. Play again to climb the board." : "Every founder starts somewhere. Try again.";
    root.innerHTML = `<div class="cxgbar"><button class="cxbtn ghost" data-g="hub">← Games</button><b>Startup Trivia</b></div><div class="tq"><div class="tq-end"><div class="big">${s}/10</div><h3>${msg}</h3><p class="cx-note" id="sv">Saving your score…</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn btn-solid" data-g="trivia">Play again</button><button class="btn btn-ghost" data-g="hub">Leaderboard</button></div></div></div>`;
    if (s >= 7) confetti($(".tq"));
    const { error } = await X.sb.from("trivia_scores").insert({ name: X.me.full_name, score: s });
    const el = $("#sv"); if (el) { el.textContent = error ? "Could not save the score: " + error.message : "Saved to this week's leaderboard."; el.classList.toggle("bad", !!error); }
  }

  return { mount, stop, confetti };
})();
