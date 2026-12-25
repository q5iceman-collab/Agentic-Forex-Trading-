/* FX Command Center v2: reads desk-packet.json and keeps a human Approve gate.
   Paper / simulation only. No network calls except reading ./desk-packet.json from this
   folder when started with run_local.py. The only other web address is the TradingView link in the
   handoff window, which opens in a new tab when you click it. No keys, no accounts, no broker code,
   no order sending. */
(() => {
  "use strict";
  const THEME_KEY = "fxcc-v2-theme";
  function savedTheme() { try { const t = localStorage.getItem(THEME_KEY); if (t === "light" || t === "dark") return t; } catch (e) { /* storage off */ } return "dark"; }
  document.documentElement.setAttribute("data-theme", savedTheme());
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmtUsd = (n) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtInt = (n) => Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
  const isNum = (v) => typeof v === "number" && isFinite(v);

  /* ---------- Bundled samples (identical to desk-packet.json and desk-packet-veto.json) ---------- */
  const SAMPLE_PASS = {
    schema: "desk-packet/1", created: "2026-12-14T07:00:00-07:00", path: "free", paper_only: true,
    research: {
      status: { "EUR/USD": "CLEAR" },
      events: [{ time: "2026-12-16T12:00:00-07:00", currency: "USD", event: "Interest rate decision", impact: "high", source: "TradingView economic calendar" }],
      headlines: [{ title: "Example headline", source: "link the learner opened" }],
      lean: { EUR: "neutral", USD: "strong" }
    },
    scanner: { status: "PAIR", top_pair: "EUR/USD", scores: [{ pair: "EUR/USD", score: 5 }] },
    strategy: {
      status: "SETUP", pair: "EUR/USD", direction: "long", entry: 1.085, stop: 1.0825, take_profit: 1.09, reward_risk: 2.0,
      checks: { trend: true, pullback: true, no_window: true, rr_2: true, spread: true, stop_pips_written: true }
    },
    risk: { status: "PASS", balance: 10000, risk_pct: 1.0, stop_pips: 25, pip_value_per_unit: 0.0001, units: 40000, dollar_risk: 100, effective_leverage: 4.3, reason: "" }
  };
  const SAMPLE_VETO = JSON.parse(JSON.stringify(SAMPLE_PASS));
  SAMPLE_VETO.risk.status = "VETO";
  SAMPLE_VETO.risk.reason = "Daily loss limit reached: two losing paper trades already logged today. No new trade until tomorrow.";

  const SAMPLE_BADGE = "SAMPLE PACKET (Demo Only)";
  const SAMPLE_REASON = "<b>Demo only.</b> This is a sample packet, so the plan above is a preview. Approve and Connect to Paper Trade stay locked. Load your own <code>desk-packet.json</code> (local launcher, Load Packet or Paste JSON) to use the gate for real.";
  const REDUCE_HELP = "REDUCE is not an approval: the Risk & Sizing Bot cut the size to fit a cap, and the gate opens only on PASS. To trade the smaller size, run that bot again with the smaller size as its input and load the new packet. Approve it only if it returns PASS.";
  function looksLikeSample(p) {
    if (!p || typeof p !== "object") return false;
    const hd = p.research && Array.isArray(p.research.headlines) ? p.research.headlines : [];
    return p.created === SAMPLE_PASS.created || hd.some((h) => h && h.title === "Example headline");
  }

  const CHECKS = [
    ["trend", "Trend aligned on the daily chart"],
    ["pullback", "Pullback reached the 50 MA"],
    ["no_window", "No no-trade window"],
    ["rr_2", "Reward-to-risk exactly 2 (2R)"],
    ["spread", "Spread acceptable"],
    ["stop_pips_written", "Stop distance in pips written down"]
  ];
  const ALLOWED = {
    research: ["CLEAR", "NO-TRADE WINDOW"],
    scanner: ["PAIR", "NO CLEAN TREND"],
    strategy: ["SETUP", "NO SETUP"],
    risk: ["PASS", "REDUCE", "VETO"]
  };
  const LEV_CAP = 5, RISK_CAP = 1, LOSS_LIMIT = 2;

  const state = { packet: null, source: "", gate: null, journal: [], balance: 10000, approvedKey: null, runId: 0, revealed: false, stepState: {}, isSample: false, packetError: false };

  /* ---------- Activity log ---------- */
  function log(msg, kind) {
    const li = document.createElement("li");
    if (kind) li.className = kind;
    const t = new Date().toTimeString().slice(0, 8);
    li.innerHTML = "<time>" + t + "</time><span>" + msg + "</span>";
    $("log").prepend(li);
  }
  function banner(html, kind) {
    const b = $("banner");
    if (!html) { b.hidden = true; return; }
    b.className = "banner" + (kind ? " " + kind : "");
    b.innerHTML = html;
    b.hidden = false;
  }

  /* ---------- JSON parsing with line numbers ---------- */
  function parseJson(text) {
    try { return { ok: true, value: JSON.parse(text) }; }
    catch (e) {
      const msg = String(e.message || e);
      let line = null, col = null;
      const lc = msg.match(/line (\d+) column (\d+)/i);
      const pos = msg.match(/position (\d+)/i);
      if (lc) { line = +lc[1]; col = +lc[2]; }
      else if (pos) {
        const before = text.slice(0, +pos[1]).split("\n");
        line = before.length; col = before[before.length - 1].length + 1;
      }
      let where = line ? "line " + line + ", column " + col : "an unknown line";
      let snippet = line ? (text.split("\n")[line - 1] || "").trim().slice(0, 90) : "";
      return { ok: false, error: "This is not valid JSON (error near " + where + ")." + (snippet ? " That line reads: <code>" + esc(snippet) + "</code>." : "") + " The usual cause is a missing comma, bracket or quote. Ask the chat to return valid JSON only, or fix that line by hand." };
    }
  }

  /* ---------- Schema check ---------- */
  const FORBIDDEN_KEY = /(^|_)(api_?key|apikey|key|token|secret|password|passwd|pin|account(_?(no|num|number|id))?)$/i;
  const ACTION_KEY = /(order|broker|execute|place_trade|submit)/i;
  function scanKeys(obj, path, errs) {
    if (!obj || typeof obj !== "object") return;
    for (const k of Object.keys(obj)) {
      const here = path ? path + "." + k : k;
      if (FORBIDDEN_KEY.test(k)) errs.push("Field <code>" + esc(here) + "</code> looks like a key, password or account number. A desk packet holds data only, so it was refused.");
      else if (ACTION_KEY.test(k)) errs.push("Field <code>" + esc(here) + "</code> looks like an instruction to place a trade. A desk packet never holds instructions, so it was refused.");
      scanKeys(obj[k], here, errs);
    }
  }
  function validate(p) {
    const errs = [];
    if (!p || typeof p !== "object" || Array.isArray(p)) return ["The packet must be one JSON object that starts with { and ends with }."];
    if (p.schema !== "desk-packet/1") errs.push("<code>schema</code> must be <code>\"desk-packet/1\"</code>.");
    if (p.paper_only !== true) errs.push("<code>paper_only</code> must be <code>true</code>. This desk reads paper packets only, so this packet was refused.");
    for (const b of ["research", "scanner", "strategy", "risk"]) {
      if (!p[b] || typeof p[b] !== "object") errs.push("The <code>" + b + "</code> block is missing. Every packet needs research, scanner, strategy and risk.");
    }
    if (errs.length) return errs;
    const r = p.research, s = p.scanner, st = p.strategy, rk = p.risk;
    if (!r.status || typeof r.status !== "object" || !Object.keys(r.status).length) errs.push("<code>research.status</code> must list each pair, for example <code>{ \"EUR/USD\": \"CLEAR\" }</code>.");
    else for (const [pair, v] of Object.entries(r.status)) if (!ALLOWED.research.includes(v)) errs.push("<code>research.status[\"" + esc(pair) + "\"]</code> is <code>" + esc(v) + "</code>; use CLEAR or NO-TRADE WINDOW.");
    if (!ALLOWED.scanner.includes(s.status)) errs.push("<code>scanner.status</code> must be PAIR or NO CLEAN TREND.");
    if (s.status === "PAIR" && typeof s.top_pair !== "string") errs.push("<code>scanner.top_pair</code> is missing.");
    if (!ALLOWED.strategy.includes(st.status)) errs.push("<code>strategy.status</code> must be SETUP or NO SETUP.");
    if (st.status === "SETUP") {
      if (typeof st.pair !== "string") errs.push("<code>strategy.pair</code> is missing.");
      if (st.direction !== "long" && st.direction !== "short") errs.push("<code>strategy.direction</code> must be \"long\" or \"short\".");
      for (const f of ["entry", "stop", "take_profit"]) if (!isNum(st[f])) errs.push("<code>strategy." + f + "</code> must be a number.");
      if (!st.checks || typeof st.checks !== "object") errs.push("<code>strategy.checks</code> is missing (six true/false checks).");
      else for (const [c] of CHECKS) if (typeof st.checks[c] !== "boolean") errs.push("<code>strategy.checks." + c + "</code> must be true or false.");
    }
    if (!ALLOWED.risk.includes(rk.status)) errs.push("<code>risk.status</code> must be PASS, REDUCE or VETO.");
    if (rk.status === "PASS" || rk.status === "REDUCE") {
      for (const f of ["balance", "risk_pct", "stop_pips", "pip_value_per_unit", "units"]) if (!isNum(rk[f])) errs.push("<code>risk." + f + "</code> must be a number.");
    }
    scanKeys(p, "", errs);
    return errs;
  }

  /* ---------- Gate ---------- */
  function pairOf(p) { return (p.strategy && p.strategy.pair) || (p.scanner && p.scanner.top_pair) || Object.keys(p.research.status || {})[0] || "-"; }
  function checksPassed(st) { return st && st.checks ? CHECKS.filter(([c]) => st.checks[c] === true).length : 0; }
  function evaluateGate(p) {
    const pair = pairOf(p);
    const rs = p.research.status[pair] || "missing";
    const n = checksPassed(p.strategy);
    const items = [
      { label: "paper_only", want: "true", got: String(p.paper_only), ok: p.paper_only === true, who: "Header" },
      { label: "Research", want: "CLEAR", got: rs, ok: rs === "CLEAR", who: "Research Bot" },
      { label: "Scanner", want: "PAIR", got: p.scanner.status, ok: p.scanner.status === "PAIR", who: "Scanner Bot" },
      { label: "Strategy", want: "SETUP 6/6", got: p.strategy.status + (p.strategy.status === "SETUP" ? " " + n + "/6" : ""), ok: p.strategy.status === "SETUP" && n === 6, who: "Strategy Bot" },
      { label: "Risk", want: "PASS", got: p.risk.status, ok: p.risk.status === "PASS", who: "Risk & Sizing Bot" }
    ];
    const fail = items.find((i) => !i.ok);
    let reason, whyTxt = "", reduce = false;
    if (!fail) reason = "<b>Unlocked.</b> All four bots passed for " + esc(pair) + " " + esc(p.strategy.direction) + ". Re-check one number by hand (the units), then press Approve to log your decision.";
    else {
      let why = fail.who + " returned <b>" + esc(fail.got) + "</b> (needs " + fail.want + ")";
      if (fail.label === "Risk" && p.risk.reason) why += ": " + esc(String(p.risk.reason).replace(/[.\s]+$/, ""));
      if (fail.label === "Strategy" && p.strategy.status === "SETUP") why = "Strategy Bot ticked only " + n + " of 6 checks";
      reduce = fail.label === "Risk" && p.risk.status === "REDUCE"; whyTxt = why; reason = "<b>Locked.</b> " + why + ". " + (reduce ? REDUCE_HELP : "The right move today is to do nothing and write one journal line saying why.");
    }
    return { ok: !fail, items, reason, pair, fail, whyTxt, reduce };
  }

  /* ---------- Pipeline SVG ---------- */
  const STAGES = [
    { id: "research", name: "Research Bot", icon: '<rect x="-13" y="-12" width="26" height="24" rx="3"/><path d="M-8 -5h16M-8 0h16M-8 5h9"/>' },
    { id: "scanner", name: "Scanner Bot", icon: '<circle r="13"/><circle r="6"/><path d="M0 0 L13 0"/>' },
    { id: "strategy", name: "Strategy Bot", icon: '<path d="M-14 9 L-6 -1 L1 4 L14 -11"/><path d="M8 -11 H14 V-5"/>' },
    { id: "risk", name: "Risk & Sizing Bot", icon: '<path d="M0 -14 L12 -9 V2 C12 9 6 13 0 15 C-6 13 -12 9 -12 2 V-9 Z"/><path d="M-5 1 l4 4 l7 -8"/>' },
    { id: "gate", name: "Human Approve Gate", icon: '<rect x="-10" y="-3" width="20" height="15" rx="3"/><path d="M-6 -3 V-8 a6 6 0 0 1 12 0 V-3"/>' }
  ];
  const LINKS = ["research", "scanner", "strategy", "risk"];
  function buildPipeline() {
    const xs = [110, 330, 550, 770, 990], y = 100;
    let s = '<defs><linearGradient id="gFlow" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#34d399"/></linearGradient>' +
      '<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    for (let i = 0; i < 4; i++) {
      const a = xs[i] + 74, b = xs[i + 1] - 74, m = (a + b) / 2;
      const d = "M" + a + " " + y + " C" + (a + 26) + " " + (y - 24) + ", " + (b - 26) + " " + (y + 24) + ", " + b + " " + y;
      s += '<path class="pipe-path" d="' + d + '"/><path id="flow-' + i + '" class="pipe-flow" d="' + d + '"/>' +
        '<text class="pipe-label" x="' + m + '" y="' + (y - 30) + '" text-anchor="middle">' + LINKS[i] + "</text>";
    }
    STAGES.forEach((st, i) => {
      s += '<g class="node idle" id="node-' + st.id + '" transform="translate(' + xs[i] + "," + y + ')">' +
        '<rect class="ring" x="-74" y="-64" width="148" height="128" rx="20"/><rect class="body" x="-70" y="-60" width="140" height="120" rx="16"/>' +
        '<text class="step" x="-58" y="-40">0' + (i + 1) + "</text>" +
        '<g class="icon" transform="translate(0,-16)">' + st.icon + "</g>" +
        '<text class="name" y="22" text-anchor="middle">' + esc(st.name) + "</text>" +
        '<g class="pill" transform="translate(0,43)"><rect x="-52" y="-11" width="104" height="22" rx="11"/><text id="pill-' + st.id + '" y="4" text-anchor="middle">IDLE</text></g></g>';
    });
    s += '<circle id="dot" class="packet" r="6" opacity="0" filter="url(#glow)"/>';
    $("pipeSvg").innerHTML = s;
  }
  function stageResult(p, id, g) {
    if (!p) return { cls: "idle", text: "IDLE" };
    const pair = g.pair;
    switch (id) {
      case "research": { const v = p.research.status[pair] || "MISSING"; return { cls: v === "CLEAR" ? "ok" : "bad", text: v }; }
      case "scanner": return { cls: p.scanner.status === "PAIR" ? "ok" : "bad", text: p.scanner.status };
      case "strategy": { const n = checksPassed(p.strategy); const ok = p.strategy.status === "SETUP" && n === 6; return { cls: ok ? "ok" : "bad", text: p.strategy.status === "SETUP" ? "SETUP " + n + "/6" : p.strategy.status }; }
      case "risk": return { cls: p.risk.status === "PASS" ? "ok" : p.risk.status === "REDUCE" ? "warn" : "bad", text: p.risk.status };
      case "gate": if (g.ok && state.isSample) return { cls: "warn", text: "DEMO ONLY" }; return { cls: g.ok ? "ok" : "bad", text: g.ok ? "UNLOCKED" : "LOCKED" };
    }
  }
  function setNode(id, cls, text) {
    const n = $("node-" + id);
    n.setAttribute("class", "node " + cls);
    $("pill-" + id).textContent = text;
  }
  function paintPipeline(final) {
    const p = state.packet, g = state.gate;
    let broken = false;
    STAGES.forEach((st, i) => {
      const r = stageResult(p, st.id, g || {});
      setNode(st.id, final ? r.cls : "idle", final ? r.text : "IDLE");
      if (i < 4) {
        const f = $("flow-" + i);
        if (r.cls !== "ok") broken = true;
        f.setAttribute("class", "pipe-flow" + (final && p ? " on" + (broken ? " bad" : "") : ""));
      }
    });
  }
  function moveDot(i, ms, runId) {
    return new Promise((resolve) => {
      const path = $("flow-" + i), dot = $("dot"), len = path.getTotalLength(), t0 = performance.now();
      dot.setAttribute("opacity", "1");
      const step = (now) => {
        if (runId !== state.runId) return resolve();
        const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const pt = path.getPointAtLength(e * len);
        dot.setAttribute("cx", pt.x); dot.setAttribute("cy", pt.y);
        if (k < 1) requestAnimationFrame(step); else { dot.setAttribute("opacity", "0"); resolve(); }
      };
      requestAnimationFrame(step);
    });
  }
  const STEP_DEFS = [
    { id: "research", name: "Research Bot", idle: "Reads the Research Bot block: status, calendar events and headlines", run: "Loading the Research Bot block from the packet…" },
    { id: "scanner", name: "Scanner Bot", idle: "Reads the Scanner Bot block: top pair and trend scores", run: "Reading the Scanner Bot's pair scores from the packet…" },
    { id: "strategy", name: "Strategy Bot", idle: "Checks the entry, stop-loss, 2R take-profit and the six checks", run: "Checking the Strategy Bot's trend and pullback rule, levels and six checks…" },
    { id: "risk", name: "Risk & Sizing Bot", idle: "Checks the size, the guardrails and the PASS, REDUCE or VETO status", run: "Verifying the Risk & Sizing Bot's units, guardrails and status, then preparing Today's Trade Plan…" }
  ];
  function stepDoneText(id) {
    const p = state.packet, g = state.gate, pair = g.pair;
    if (id === "research") {
      const v = p.research.status[pair] || "MISSING", ne = (p.research.events || []).length, nh = (p.research.headlines || []).length;
      return v === "CLEAR" ? "CLEAR for " + pair + " · " + ne + " calendar event" + (ne === 1 ? "" : "s") + " and " + nh + " headline" + (nh === 1 ? "" : "s") + " checked" : v + " for " + pair + " · stand aside today";
    }
    if (id === "scanner") {
      const s = p.scanner;
      if (s.status !== "PAIR") return "No clean trend today · nothing to trade";
      const sc = (s.scores || []).find((x) => x.pair === s.top_pair);
      return "Best pair today: " + s.top_pair + (sc ? " · trend score " + sc.score + " of 5" : "");
    }
    if (id === "strategy") {
      const st = p.strategy;
      if (st.status !== "SETUP") return "NO SETUP · no trade is a normal result";
      const d = dp(st.pair);
      return "Setup found: " + (st.direction === "long" ? "buy" : "sell") + " limit " + st.entry.toFixed(d) + ", stop " + st.stop.toFixed(d) + ", target " + st.take_profit.toFixed(d) + " · " + checksPassed(st) + " of 6 checks";
    }
    const rk = p.risk;
    if (rk.status === "PASS") return "PASS · " + fmtInt(rk.units) + " units, " + fmtUsd(isNum(rk.dollar_risk) ? rk.dollar_risk : rk.balance * rk.risk_pct / 100).replace(".00", "") + " at risk, leverage " + (isNum(rk.effective_leverage) ? rk.effective_leverage.toFixed(1) : "-") + " : 1";
    return rk.status + (rk.reason ? " · " + rk.reason : "");
  }
  function renderSteps() {
    const p = state.packet, g = state.gate, done = !!(p && state.revealed);
    $("steps").innerHTML = STEP_DEFS.map((s, i) => {
      const stt = done ? "done" : state.stepState[s.id] || "idle";
      let cls = "", sub = s.idle, chip = '<span class="chip">waiting</span>', mark = String(i + 1);
      if (stt === "active") { cls = "active"; sub = s.run; chip = '<span class="chip run">working…</span>'; }
      else if (stt === "done" && p) {
        const r = stageResult(p, s.id, g);
        cls = "done " + r.cls; sub = stepDoneText(s.id); chip = '<span class="chip ' + r.cls + '">' + esc(r.text) + "</span>"; mark = r.cls === "ok" ? "✓" : r.cls === "warn" ? "!" : "✕";
      }
      return '<li class="' + cls + '"><span class="sn">' + mark + '</span><div class="sb"><b>Step ' + (i + 1) + " · " + esc(s.name) + "</b><span>" + esc(sub) + "</span></div>" + chip + "</li>";
    }).join("");
  }
  function setStartBusy(b, label) {
    const btn = $("startBtn"); btn.disabled = b; btn.querySelector(".lbl").textContent = b ? (label || "Analysing…") : "Start Today's Analysis";
  }
  async function ensurePacket() {
    if (isLocalServer()) { await autoLoad(false); if (state.packet) return true; }
    acceptPacket(JSON.parse(JSON.stringify(SAMPLE_PASS)), "Sample PASS (built in)", { sample: true });
    banner("<b>No desk packet was found, so Start is showing the built-in sample (" + SAMPLE_BADGE + ").</b> The plan is a preview only, and Approve and Connect to Paper Trade stay locked. To run on your own data, save <code>desk-packet.json</code> next to <code>index.html</code> and use the local launcher, or use <b>Load Packet</b> / <b>Paste JSON</b>.", "warn");
    return true;
  }
  async function startAnalysis() {
    if ($("startBtn").disabled) return;
    if (!state.packet && state.packetError) { log("Start needs a valid packet. Fix the refused packet or load another one first.", "warn"); return; }
    if (!state.packet) await ensurePacket();
    const p = state.packet, g = state.gate;
    if (!p) return;
    const runId = ++state.runId;
    state.revealed = false; state.stepState = {};
    paintPipeline(false); renderGate(); renderSteps(); setStartBusy(true, "Analysing…");
    $("cycleStatus").className = "chip run"; $("cycleStatus").textContent = "Running · step 1 of 4";
    log("Start Today's Analysis: reading the four bot blocks from " + esc(state.source) + ".", "run");
    let broken = false;
    for (let i = 0; i < STAGES.length - 1; i++) {
      const st = STAGES[i];
      state.stepState[st.id] = "active"; setNode(st.id, "active", "WORKING"); renderSteps();
      $("cycleStatus").textContent = "Running · step " + (i + 1) + " of 4 · " + st.name;
      await sleep(1250); if (runId !== state.runId) return;
      const r = stageResult(p, st.id, g);
      state.stepState[st.id] = "done"; setNode(st.id, r.cls, r.text); renderSteps();
      if (r.cls !== "ok") broken = true;
      $("flow-" + i).setAttribute("class", "pipe-flow on" + (broken ? " bad" : ""));
      await moveDot(i, 520, runId); if (runId !== state.runId) return;
    }
    setNode("gate", "active", "CHECKING"); await sleep(500); if (runId !== state.runId) return;
    const gr = stageResult(p, "gate", g);
    setNode("gate", gr.cls, gr.text);
    state.revealed = true;
    renderGate(); renderSteps(); setStartBusy(false);
    const demo = g.ok && state.isSample;
    $("cycleStatus").className = "chip " + (demo ? "warn" : g.ok ? "ok" : "bad");
    $("cycleStatus").textContent = demo ? "Done · sample packet, demo only" : g.ok ? "Done · gate unlocked" : "Done · gate locked";
    log("Analysis finished: " + (demo ? "SAMPLE PACKET (Demo Only), the plan is a preview and Approve stays locked." : g.ok ? "a trade plan is ready for your decision." : "NO TRADE TODAY, gate locked."), demo ? "warn" : g.ok ? "ok" : "bad");
  }

  /* ---------- Rendering ---------- */
  const chipCls = (v) => (["CLEAR", "PAIR", "SETUP", "PASS"].includes(v) ? "ok" : v === "REDUCE" ? "warn" : v ? "bad" : "");
  function setChip(id, text, cls) { const c = $(id); c.className = "chip" + (cls ? " " + cls : ""); c.textContent = text; }
  function pipSize(pair) { return /JPY/i.test(pair || "") ? 0.01 : 0.0001; }
  function dp(pair) { return /JPY/i.test(pair || "") ? 3 : 4; }

  function renderPacketMeta() {
    const p = state.packet;
    if (!p) { setChip("pkSource", "No packet loaded"); setChip("pkSchema", "schema -"); setChip("pkPath", "path -"); setChip("pkCreated", "created -"); return; }
    setChip("pkSource", state.isSample ? SAMPLE_BADGE + " · " + state.source : "Loaded · " + state.source, state.isSample ? "warn" : "run");
    setChip("pkSchema", p.schema + " · paper_only: " + p.paper_only, p.paper_only === true ? "ok" : "bad");
    setChip("pkPath", "path: " + (p.path || "-"));
    setChip("pkCreated", "created: " + (p.created || "-"));
  }

  function rtile(cls, label, valueHtml, sub, small) {
    return '<div class="rtile ' + cls + '"><span class="rl">' + label + '</span><span class="rv' + (small ? " sm" : "") + '">' + valueHtml + "</span>" + (sub ? '<span class="rs">' + sub + "</span>" : "") + "</div>";
  }
  function planOf(p) {
    const st = p.strategy, rk = p.risk, ps = pipSize(st.pair), d = dp(st.pair);
    const stopP = Math.abs(st.entry - st.stop) / ps, tpP = Math.abs(st.take_profit - st.entry) / ps;
    const side = st.direction === "long" ? "Buy" : "Sell";
    const dollarRisk = isNum(rk.dollar_risk) ? rk.dollar_risk : (isNum(rk.balance) && isNum(rk.risk_pct) ? rk.balance * rk.risk_pct / 100 : 0);
    return { pair: st.pair, side, d, entry: st.entry, stop: st.stop, tp: st.take_profit, stopP, tpP, rr: stopP ? tpP / stopP : 0, units: rk.units, lots: rk.units / 100000, dollarRisk };
  }
  function renderResult() {
    const body = $("resBody"), p = state.packet, g = state.gate;
    if (!p) { setChip("resChip", "Waiting for a packet"); body.innerHTML = '<div class="placeholder"><b>No result yet.</b> Press <b>Start Today\'s Analysis</b> and the desk will read today\'s packet and build the trade plan: entry, exit and size.</div>'; return; }
    if (!state.revealed) {
      setChip("resChip", "Analysing…", "run");
      body.innerHTML = '<div class="rgrid">' + ["Pair & direction", "Entry", "Stop-loss (exit if wrong)", "Take-profit (exit if right)", "Position size"].map((l) => rtile("skel", l, "…", "reading the packet")).join("") + "</div>";
      return;
    }
    if (!g.ok) {
      setChip("resChip", "NO TRADE TODAY", "bad");
      body.innerHTML = (state.isSample ? '<div class="sample-tag">' + SAMPLE_BADGE + ': a built-in example of a locked day.</div>' : "") + '<div class="notrade"><div class="nt-title">NO TRADE TODAY: Gate Locked</div><p class="nt-reason">' + g.whyTxt + '.</p><p class="nt-do">' + (g.reduce ? REDUCE_HELP : "The right move is to do nothing and write one journal line saying why.") + "</p></div>";
      return;
    }
    const t = planOf(p);
    if (state.isSample) setChip("resChip", "SAMPLE · demo only", "warn"); else setChip("resChip", "Trade plan ready", "ok");
    body.innerHTML = (state.isSample ? '<div class="sample-tag">' + SAMPLE_BADGE + ': a preview of how the plan looks. Approve and Connect to Paper Trade stay locked. Load your own packet to use them.</div>' : "") + '<div class="rgrid">' +
      rtile("pair", "Pair & direction", esc(t.pair) + " · " + t.side.toUpperCase() + " LIMIT", "Daily · 50/200 MA pullback", true) +
      rtile("entry", "Entry", t.entry.toFixed(t.d), t.side.toLowerCase() + " limit at the 50 MA") +
      rtile("stop", "Stop-loss (exit if wrong)", t.stop.toFixed(t.d) + '<span class="u">· −' + t.stopP.toFixed(0) + " pips</span>", "the idea is wrong here") +
      rtile("tp", "Take-profit (exit if right)", t.tp.toFixed(t.d) + '<span class="u">· +' + t.tpP.toFixed(0) + " pips · " + t.rr.toFixed(0) + "R</span>", "fixed 2R target") +
      rtile("size", "Position size", fmtInt(t.units) + '<span class="u">units</span>', t.lots.toFixed(2) + " lot · " + fmtUsd(t.dollarRisk).replace(".00", "") + " risk") + "</div>";
  }
  function renderGate() {
    const g = state.gate, card = $("gateCard"), btn = $("approveBtn"), cb = $("connectBtn");
    renderResult();
    if (!g || !state.revealed) {
      card.className = "card result gate"; $("gateIcon").textContent = g ? "⏳" : "🔒";
      $("gateReason").innerHTML = g ? "Analysis running. The gate is checked when all four blocks have been read." : state.packetError ? "<b>Locked.</b> The last packet was refused, see the message above." : "Load a desk packet or press Start Today's Analysis.";
      $("gateChecks").innerHTML = ["paper_only", "Research", "Scanner", "Strategy", "Risk"].map((l) => '<li><span class="mk">·</span><span>' + l + "</span></li>").join("");
      btn.disabled = true; btn.textContent = "🔒 Approve & Log Paper Trade"; cb.disabled = true; cb.textContent = "🔒 Connect to Paper Trade"; return;
    }
    const live = g.ok && !state.isSample;
    card.className = "card result gate " + (live ? "unlocked" : "locked");
    $("gateIcon").textContent = live ? "🔓" : "🔒";
    $("gateReason").innerHTML = g.ok ? (state.isSample ? SAMPLE_REASON : g.reason) : g.reason;
    $("gateChecks").innerHTML = g.items.map((i) => '<li class="' + (i.ok ? "ok" : "bad") + '"><span class="mk">' + (i.ok ? "✓" : "✕") + "</span><span>" + esc(i.label) + " <b>" + esc(i.got) + "</b></span></li>").join("") +
      (state.isSample ? '<li class="bad"><span class="mk">✕</span><span>Packet <b>' + SAMPLE_BADGE + "</b></span></li>" : "");
    const key = (state.packet.created || "") + "|" + g.pair + "|" + state.source;
    if (live && state.approvedKey === key) { btn.disabled = true; btn.textContent = "✓ Logged · now place it by hand"; }
    else { btn.disabled = !live; btn.textContent = live ? "✓ Approve & Log Paper Trade" : state.isSample && g.ok ? "🔒 Approve (sample is demo only)" : "🔒 Approve & Log Paper Trade"; }
    cb.disabled = !live; cb.textContent = live ? "Connect to Paper Trade →" : state.isSample && g.ok ? "🔒 Connect (sample is demo only)" : "🔒 Connect to Paper Trade";
  }

  function renderResearch() {
    const p = state.packet;
    if (!p) { ["rsStatus", "rsEvents", "rsHead", "rsLean"].forEach((i) => ($(i).innerHTML = '<span class="hint">-</span>')); setChip("chip-research", "-"); $("card-research").className = "card bot"; return; }
    const r = p.research, g = state.gate, v = r.status[g.pair] || "MISSING";
    setChip("chip-research", v + " · " + g.pair, chipCls(v));
    $("card-research").className = "card bot " + (v === "CLEAR" ? "ok" : "bad");
    $("rsStatus").innerHTML = Object.entries(r.status).map(([k, s]) => '<span class="kk">' + esc(k) + '</span><span class="vv"><span class="chip ' + chipCls(s) + '">' + esc(s) + "</span></span>").join("");
    const ev = Array.isArray(r.events) ? r.events : [];
    $("rsEvents").innerHTML = ev.length ? ev.map((e) => '<div class="item"><div class="t">' + esc(e.currency) + " · " + esc(e.event) + ' <span class="chip ' + (e.impact === "high" ? "warn" : "") + '">' + esc(e.impact || "") + '</span></div><div class="s">' + esc((e.time || "").replace("T", " ")) + " · source: " + esc(e.source || "not given") + "</div></div>").join("") : '<span class="hint">No events listed.</span>';
    const hd = Array.isArray(r.headlines) ? r.headlines : [];
    $("rsHead").innerHTML = hd.length ? hd.map((h) => '<div class="item"><div class="t">' + esc(h.title) + '</div><div class="s">source: ' + esc(h.source || "not given") + "</div></div>").join("") : '<span class="hint">No headlines listed.</span>';
    const ln = r.lean && typeof r.lean === "object" ? Object.entries(r.lean) : [];
    $("rsLean").innerHTML = ln.length ? ln.map(([c, v]) => '<span class="chip ' + (v === "strong" ? "ok" : v === "weak" ? "bad" : "") + '">' + esc(c) + " · " + esc(v) + "</span>").join("") : '<span class="hint">-</span>';
  }

  function renderScanner() {
    const p = state.packet;
    if (!p) { $("scTop").textContent = "-"; $("scScores").innerHTML = '<span class="hint">-</span>'; setChip("chip-scanner", "-"); $("card-scanner").className = "card bot"; return; }
    const s = p.scanner;
    setChip("chip-scanner", s.status, chipCls(s.status));
    $("card-scanner").className = "card bot " + (s.status === "PAIR" ? "ok" : "bad");
    $("scTop").textContent = s.status === "PAIR" ? s.top_pair : "No clean trend today";
    const sc = Array.isArray(s.scores) ? s.scores : [];
    $("scScores").innerHTML = sc.length ? sc.map((x) => { const v = Math.max(0, Math.min(5, +x.score || 0)); return '<div class="item"><div class="t" style="display:flex;justify-content:space-between"><span>' + esc(x.pair) + "</span><span>" + v + ' / 5</span></div><div class="bar"><i style="width:' + v * 20 + '%"></i></div></div>'; }).join("") : '<span class="hint">No scores listed.</span>';
  }

  function renderStrategy() {
    const p = state.packet;
    if (!p) { $("stCard").innerHTML = ""; $("stChecks").innerHTML = CHECKS.map(([c, l]) => '<li><span class="mk">·</span>' + l + "<code>" + c + "</code></li>").join(""); setChip("chip-strategy", "-"); $("card-strategy").className = "card bot wide"; drawChart(null); return; }
    const st = p.strategy, n = checksPassed(st), ok = st.status === "SETUP" && n === 6;
    setChip("chip-strategy", st.status === "SETUP" ? "SETUP · " + n + "/6" : st.status, ok ? "ok" : "bad");
    $("card-strategy").className = "card bot wide " + (ok ? "ok" : "bad");
    if (st.status === "SETUP") {
      const ps = pipSize(st.pair), d = dp(st.pair);
      const stopP = Math.abs(st.entry - st.stop) / ps, tpP = Math.abs(st.take_profit - st.entry) / ps;
      const rr = stopP ? tpP / stopP : 0;
      const rows = [
        ["Pair · direction", esc(st.pair) + " · " + esc(st.direction)],
        ["Entry (" + (st.direction === "long" ? "buy" : "sell") + " limit at 50 MA)", st.entry.toFixed(d)],
        ["Invalidation / stop-loss", st.stop.toFixed(d) + " · " + stopP.toFixed(1) + " pips"],
        ["Take-profit (fixed 2R)", st.take_profit.toFixed(d) + " · " + tpP.toFixed(1) + " pips"],
        ["Reward : risk", (isNum(st.reward_risk) ? st.reward_risk.toFixed(1) : rr.toFixed(1)) + " R" + (Math.abs(rr - 2) < 0.05 ? " ✓" : " (levels give " + rr.toFixed(2) + ")")],
        ["Timeframe · rule", "Daily · 50/200 MA pullback"]
      ];
      $("stCard").innerHTML = rows.map(([k, v]) => '<span class="kk">' + k + '</span><span class="vv">' + v + "</span>").join("");
    } else $("stCard").innerHTML = '<span class="kk">Status</span><span class="vv">NO SETUP</span><span class="kk">Meaning</span><span class="vv">No trade today, a normal result</span>';
    $("stChecks").innerHTML = CHECKS.map(([c, l]) => { const v = st.checks && st.checks[c] === true; return '<li class="' + (v ? "ok" : "bad") + '"><span class="mk">' + (v ? "✓" : "✕") + "</span>" + l + "<code>" + c + "</code></li>"; }).join("");
    drawChart(p);
  }

  function tile(k, v, s) { return '<div class="tile"><span class="k">' + k + '</span><span class="v">' + v + "</span>" + (s ? '<div class="s">' + s + "</div>" : "") + "</div>"; }
  function renderRisk() {
    const p = state.packet;
    if (!p) { $("rkPacket").innerHTML = '<span class="hint">-</span>'; $("rkReason").hidden = true; $("rkCheck").innerHTML = ""; setChip("chip-risk", "-"); $("card-risk").className = "card bot wide"; initWhatIf(null); return; }
    const rk = p.risk, st = p.strategy, pair = state.gate.pair, quote = (pair.split("/")[1] || "USD");
    setChip("chip-risk", rk.status, chipCls(rk.status));
    $("card-risk").className = "card bot wide " + (rk.status === "PASS" ? "ok" : "bad");
    const has = isNum(rk.units) && isNum(rk.pip_value_per_unit);
    const lots = has ? rk.units / 100000 : null;
    const dollarRisk = isNum(rk.dollar_risk) ? rk.dollar_risk : (isNum(rk.balance) && isNum(rk.risk_pct) ? rk.balance * rk.risk_pct / 100 : null);
    const entry = st && isNum(st.entry) ? st.entry : null;
    const posVal = has && entry ? rk.units * entry : null;
    $("rkPacket").innerHTML =
      tile("Balance", isNum(rk.balance) ? fmtUsd(rk.balance) : "-") +
      tile("Risk per trade", isNum(rk.risk_pct) ? rk.risk_pct.toFixed(2) + "%" : "-", "cap " + RISK_CAP + "%") +
      tile("Dollar risk", dollarRisk != null ? fmtUsd(dollarRisk) : "-") +
      tile("Stop distance", isNum(rk.stop_pips) ? rk.stop_pips + " pips" : "-") +
      tile("Units", has ? fmtInt(rk.units) : "-") +
      tile("Lots", has ? lots.toFixed(2) + " lot" : "-", has ? (rk.units / 10000).toFixed(1) + " mini · 100,000 = 1.00" : "") +
      tile("Pip value", has ? (rk.units * rk.pip_value_per_unit).toFixed(2) + " " + esc(quote) : "-", has ? rk.pip_value_per_unit + " per unit" : "") +
      tile("Effective leverage", isNum(rk.effective_leverage) ? rk.effective_leverage.toFixed(1) + " : 1" : "-", "cap " + LEV_CAP + " : 1" + (posVal ? " · " + fmtUsd(posVal) : ""));
    const rs = $("rkReason");
    if (rk.status !== "PASS") { rs.hidden = false; rs.innerHTML = "<b>" + esc(rk.status) + ":</b> " + esc(rk.reason || "No reason given. A bot must always say why it reduces or vetoes.") + (rk.status === "REDUCE" ? "<br>" + REDUCE_HELP : ""); }
    else rs.hidden = true;
    if (has && isNum(rk.stop_pips) && dollarRisk != null) {
      const calc = dollarRisk / (rk.stop_pips * rk.pip_value_per_unit);
      const match = Math.abs(calc - rk.units) < 1;
      let lev = "";
      if (posVal && isNum(rk.balance)) {
        const L = posVal / rk.balance;
        lev = "<br>Leverage: " + fmtInt(rk.units) + " × " + entry + " = <b>" + fmtUsd(posVal) + "</b> ÷ " + fmtUsd(rk.balance) + " = <b>" + L.toFixed(1) + " : 1</b> " + (L <= LEV_CAP ? '<span class="ok">✓ under the cap</span>' : '<span class="bad">✕ over the cap</span>');
      }
      $("rkCheck").innerHTML = "<b>Hand check.</b> Units = " + fmtUsd(dollarRisk) + " ÷ (" + rk.stop_pips + " pips × " + rk.pip_value_per_unit + ") = <b>" + fmtInt(calc) + "</b> " + (match ? '<span class="ok">✓ matches the packet</span>' : '<span class="bad">✕ packet says ' + fmtInt(rk.units) + ", check the decimals</span>") + lev;
    } else $("rkCheck").innerHTML = "<b>Hand check.</b> No size in this packet, so there is nothing to check.";
    initWhatIf(p);
  }

  /* ---------- What-if sliders (practice only) ---------- */
  function initWhatIf(p) {
    const rk = p && p.risk;
    $("wBal").value = rk && isNum(rk.balance) ? rk.balance : 10000;
    $("wRisk").value = rk && isNum(rk.risk_pct) ? rk.risk_pct : 1;
    $("wStop").value = rk && isNum(rk.stop_pips) ? rk.stop_pips : 25;
    $("wLoss").value = 0;
    whatIf();
  }
  function whatIf() {
    const p = state.packet;
    const pair = p ? state.gate.pair : "EUR/USD";
    const entry = p && isNum(p.strategy.entry) ? p.strategy.entry : 1.085;
    const pvu = p && isNum(p.risk.pip_value_per_unit) ? p.risk.pip_value_per_unit : pipSize(pair);
    const bal = +$("wBal").value, risk = +$("wRisk").value, stop = +$("wStop").value, loss = +$("wLoss").value;
    $("wBalV").textContent = fmtUsd(bal); $("wRiskV").textContent = risk.toFixed(2) + "%"; $("wStopV").textContent = stop + " pips"; $("wLossV").textContent = String(loss);
    const dRisk = bal * risk / 100;
    const units = Math.floor(dRisk / (stop * pvu) / 1000) * 1000;
    const lev = units * entry / bal;
    $("wOut").innerHTML = tile("Units", fmtInt(units), (units / 100000).toFixed(2) + " lot") + tile("Dollar risk", fmtUsd(dRisk)) + tile("Leverage", lev.toFixed(1) + " : 1");
    const v = $("wVerdict");
    if (loss >= LOSS_LIMIT) { v.className = "verdict bad"; v.innerHTML = "VETO<small>Daily loss limit: " + LOSS_LIMIT + " losing trades today. No new trade until tomorrow.</small>"; return; }
    const capRisk = Math.floor(bal * RISK_CAP / 100 / (stop * pvu) / 1000) * 1000;
    const capLev = Math.floor(LEV_CAP * bal / entry / 1000) * 1000;
    if (risk > RISK_CAP || lev > LEV_CAP) {
      const cut = Math.min(units, capRisk, capLev);
      const why = risk > RISK_CAP ? "risk " + risk.toFixed(2) + "% is over the " + RISK_CAP + "% cap" : "leverage " + lev.toFixed(1) + " : 1 is over the " + LEV_CAP + " : 1 cap";
      if (cut < 1000) { v.className = "verdict bad"; v.innerHTML = "VETO<small>" + why + " and no size of at least 1,000 units fits.</small>"; return; }
      v.className = "verdict warn"; v.innerHTML = "REDUCE to " + fmtInt(cut) + " units<small>" + why + ". The gate stays locked on REDUCE: run the bot again at this size and approve only a PASS.</small>"; return;
    }
    if (units < 1000) { v.className = "verdict bad"; v.innerHTML = "VETO<small>The stop is too wide for this risk: less than 1,000 units.</small>"; return; }
    v.className = "verdict ok"; v.innerHTML = "PASS<small>Inside the " + RISK_CAP + "% risk cap, the " + LEV_CAP + " : 1 leverage cap and the daily loss limit.</small>";
  }

  /* ---------- Strategy chart: daily candles, 50/200 MA, entry zone, stop, 2R target ---------- */
  function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function sma(a, n, i) { if (i < n - 1) return null; let s = 0; for (let k = i - n + 1; k <= i; k++) s += a[k]; return s / n; }
  function makeSeries(entry, ps) {
    const R = rng(11), N = 300, PB = 9, slope = 1.1 * ps;
    const c = []; let noise = 0;
    for (let i = 0; i < N; i++) { noise = noise * 0.86 + (R() - 0.5) * 16 * ps; c.push(1 + i * slope + noise); }
    const peakI = N - PB - 1;
    for (let it = 0; it < 6; it++) {
      const m = sma(c, 50, N - 1), target = m + 3 * ps, peak = c[peakI];
      for (let j = 1; j <= PB; j++) { const k = j / PB; c[peakI + j] = peak + (target - peak) * (k * k * (3 - 2 * k)) + (j < PB ? (R() - 0.5) * 8 * ps : 0); }
    }
    const shift = entry - sma(c, 50, N - 1);
    for (let i = 0; i < N; i++) c[i] += shift;
    const bars = [];
    for (let i = 0; i < N; i++) {
      const o = i ? c[i - 1] : c[i] - slope, cl = c[i];
      const hi = Math.max(o, cl) + (1 + R() * 9) * ps, lo = Math.min(o, cl) - (1 + R() * 9) * ps;
      bars.push({ o, h: hi, l: lo, c: cl, m50: sma(c, 50, i), m200: sma(c, 200, i) });
    }
    const last = bars[N - 1]; last.l = Math.min(last.l, entry - 1.5 * ps);
    return bars;
  }
  function drawChart(p) {
    const LIGHT = document.documentElement.getAttribute("data-theme") === "light";
    const P = LIGHT
      ? { bg0: "#ffffff", bg1: "#f4f7fb", grid: "rgba(71,85,105,.17)", gridV: "rgba(71,85,105,.09)", axis: "#475569", up: "#059669", dn: "#e11d48", m50: "#0e7490", m200: "#7c3aed", entry: "#0e7490", stop: "#e11d48", tp: "#059669", tagBg: "rgba(255,255,255,.94)", tagInk: "#ffffff", ink: "#0b1220", sub: "#475569", dim: "#64748b", zEn: "rgba(14,116,144,.14)", zTp: "rgba(5,150,105,.12)", zSl: "rgba(225,29,72,.10)", over: "rgba(255,255,255,.8)" }
      : { bg0: "#0c1426", bg1: "#080e1b", grid: "rgba(148,163,184,.11)", gridV: "rgba(148,163,184,.06)", axis: "#8a98b3", up: "#34d399", dn: "#fb7185", m50: "#22d3ee", m200: "#a78bfa", entry: "#22d3ee", stop: "#fb7185", tp: "#34d399", tagBg: "rgba(8,14,27,.9)", tagInk: "#04121a", ink: "#e6edf7", sub: "#8a98b3", dim: "#8a98b3", zEn: "rgba(34,211,238,.13)", zTp: "rgba(52,211,153,.12)", zSl: "rgba(251,113,133,.13)", over: "rgba(8,14,27,.72)" };
    const cv = $("chart"), W = 760, H = 360, dpr = Math.max(2, window.devicePixelRatio || 1);
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, P.bg0); bg.addColorStop(1, P.bg1);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const font = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif', mono = "ui-monospace,Menlo,Consolas,monospace";
    if (!p) { ctx.fillStyle = P.dim; ctx.font = "600 14px " + font; ctx.textAlign = "center"; ctx.fillText("Load a desk packet to draw the Strategy Bot's daily setup", W / 2, H / 2); ctx.textAlign = "left"; return; }
    const st = p.strategy, pair = st.pair || pairOf(p), ps = pipSize(pair), d = dp(pair);
    const hasLv = st.status === "SETUP" && isNum(st.entry) && isNum(st.stop) && isNum(st.take_profit);
    const entry = isNum(st.entry) ? st.entry : (/JPY/.test(pair) ? 150 : 1.085);
    const short = st.direction === "short";
    let bars = makeSeries(entry, ps);
    if (short) bars = bars.map((b) => ({ o: 2 * entry - b.o, c: 2 * entry - b.c, h: 2 * entry - b.l, l: 2 * entry - b.h, m50: b.m50 == null ? null : 2 * entry - b.m50, m200: b.m200 == null ? null : 2 * entry - b.m200 }));
    const VIS = 72, FUT = 36, view = bars.slice(-VIS);
    const L = 12, T = 38, B = H - 26, Rx = W - 78, plotW = Rx - L, cw = plotW / (VIS + FUT);
    let lo = Infinity, hi = -Infinity;
    for (const b of view) { lo = Math.min(lo, b.l, b.m200 ?? b.l); hi = Math.max(hi, b.h, b.m200 ?? b.h); }
    if (hasLv) { lo = Math.min(lo, st.stop, st.take_profit); hi = Math.max(hi, st.stop, st.take_profit); }
    const pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
    const Y = (v) => T + (hi - v) / (hi - lo) * (B - T), X = (i) => L + (i + 0.5) * cw;
    ctx.font = "11px " + mono; ctx.textBaseline = "middle";
    const stepRaw = (hi - lo) / 6, mag = Math.pow(10, Math.floor(Math.log10(stepRaw))), step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= stepRaw);
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
      const y = Y(v); ctx.strokeStyle = P.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(Rx, y); ctx.stroke();
      if (!(hasLv && [st.entry, st.stop, st.take_profit].some((lv) => Math.abs(Y(lv) - y) < 13))) { ctx.fillStyle = P.axis; ctx.fillText(v.toFixed(d), Rx + 8, y); }
    }
    for (let i = 0; i < VIS; i += 12) { ctx.strokeStyle = P.gridV; ctx.beginPath(); ctx.moveTo(X(i), T); ctx.lineTo(X(i), B); ctx.stroke(); }
    const x0 = X(VIS - 1), x1 = Rx;
    if (hasLv) {
      ctx.fillStyle = P.zTp; ctx.fillRect(x0, Math.min(Y(st.entry), Y(st.take_profit)), x1 - x0, Math.abs(Y(st.take_profit) - Y(st.entry)));
      ctx.fillStyle = P.zSl; ctx.fillRect(x0, Math.min(Y(st.entry), Y(st.stop)), x1 - x0, Math.abs(Y(st.stop) - Y(st.entry)));
      ctx.fillStyle = P.zEn; const zh = 4 * ps; ctx.fillRect(L, Y(st.entry + zh), plotW, Y(st.entry - zh) - Y(st.entry + zh));
    }
    const line = (key, color, w) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); let s = false; view.forEach((b, i) => { if (b[key] == null) return; const x = X(i), y = Y(b[key]); s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); s = true; }); ctx.stroke(); };
    line("m200", P.m200, 2.2); line("m50", P.m50, 2.2);
    view.forEach((b, i) => {
      const up = b.c >= b.o, col = up ? P.up : P.dn, x = X(i), bw = Math.max(2, cw * 0.62);
      ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, Y(b.h)); ctx.lineTo(x, Y(b.l)); ctx.stroke();
      const yo = Y(b.o), yc = Y(b.c); ctx.fillStyle = col; ctx.fillRect(x - bw / 2, Math.min(yo, yc), bw, Math.max(1, Math.abs(yc - yo)));
    });
    const tag = (v, text, color, dash) => {
      const y = Y(v); ctx.setLineDash(dash || []); ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(Rx, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = color; ctx.fillRect(Rx + 1, y - 9, W - Rx - 2, 18); ctx.fillStyle = P.tagInk; ctx.font = "700 11px " + mono; ctx.fillText(v.toFixed(d), Rx + 7, y);
      ctx.font = "700 11px " + font; const tw = ctx.measureText(text).width; const lx = x0 + 10;
      ctx.fillStyle = P.tagBg; ctx.fillRect(lx - 6, y - 10, tw + 12, 20); ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.strokeRect(lx - 6, y - 10, tw + 12, 20); ctx.fillStyle = color; ctx.fillText(text, lx, y + 0.5);
    };
    if (hasLv) {
      const sp = Math.abs(st.entry - st.stop) / ps, tp = Math.abs(st.take_profit - st.entry) / ps;
      tag(st.take_profit, "Take-profit 2R · +" + tp.toFixed(0) + " pips", P.tp);
      tag(st.entry, "Entry · " + (short ? "sell" : "buy") + " limit at 50 MA", P.entry, [6, 4]);
      tag(st.stop, "Stop / invalidation · −" + sp.toFixed(0) + " pips", P.stop);
    }
    ctx.textBaseline = "alphabetic"; ctx.font = "700 13px " + font; ctx.fillStyle = P.ink; ctx.fillText(pair + " · 1D", L + 4, 20);
    ctx.font = "600 11.5px " + font;
    let hx = L + 4 + ctx.measureText(pair + " · 1D").width + 16;
    const lastB = view[view.length - 1];
    [["50 MA " + (lastB.m50 != null ? lastB.m50.toFixed(d) : ""), P.m50], ["200 MA " + (lastB.m200 != null ? lastB.m200.toFixed(d) : ""), P.m200], [short ? "Downtrend: price < 50 < 200" : "Uptrend: price > 50 > 200", P.sub]].forEach(([t, c]) => { ctx.fillStyle = c; ctx.fillText(t, hx, 20); hx += ctx.measureText(t).width + 16; });
    ctx.fillStyle = P.dim; ctx.font = "11px " + font; ctx.fillText("past " + VIS + " daily candles", L + 4, H - 8);
    if (!hasLv) {
      ctx.fillStyle = P.over; ctx.fillRect(L, T, plotW, B - T); ctx.fillStyle = P.stop; ctx.font = "800 18px " + font; ctx.textAlign = "center";
      ctx.fillText("NO SETUP · no levels today", L + plotW / 2, (T + B) / 2); ctx.textAlign = "left";
    }
  }

  /* ---------- Journal ---------- */
  function saveJournal() { try { localStorage.setItem("fxcc-v2-journal", JSON.stringify({ j: state.journal, b: state.balance })); } catch (e) { /* storage off: keep in memory */ } }
  function loadJournal() { try { const s = JSON.parse(localStorage.getItem("fxcc-v2-journal") || "null"); if (s && Array.isArray(s.j)) { state.journal = s.j; state.balance = isNum(s.b) ? s.b : 10000; } } catch (e) { /* ignore */ } }
  const stopPipsOf = (j) => isNum(j.stopPips) ? j.stopPips : (isNum(j.entry) && isNum(j.stop) ? Math.round(Math.abs(j.entry - j.stop) / pipSize(j.pair) * 10) / 10 : null);
  const spreadCostR = (j) => { const sp = stopPipsOf(j); return isNum(j.spreadPips) && sp ? j.spreadPips / sp : null; };
  const fmtR = (r) => (r == null ? "-" : (r > 0 ? "+" : r < 0 ? "-" : "") + Math.abs(r).toFixed(1) + "R");
  function renderJournal() {
    const tb = $("journalBody");
    if (!state.journal.length) tb.innerHTML = '<tr><td class="empty" colspan="14">No journal lines yet. Approve a real PASS packet, or log a no-trade line below.</td></tr>';
    else tb.innerHTML = state.journal.map((j, i) => {
      if (j.type === "note") return "<tr><td>" + esc(j.date) + '</td><td class="note" colspan="12">No trade · ' + esc(j.note) + "</td><td></td></tr>";
      const d = dp(j.pair), sp = stopPipsOf(j), sc = spreadCostR(j);
      const res = j.result === "Open" ? '<span class="chip run">Open · paper</span>' : '<span class="chip ' + (j.r > 0 ? "ok" : j.r < 0 ? "bad" : "") + '">' + esc(j.result) + "</span>";
      const act = j.result === "Open" ? '<button class="btn sm ok" data-close="' + i + '" data-r="2">TP +2R</button> <button class="btn sm bad" data-close="' + i + '" data-r="-1">Stop −1R</button> <button class="btn sm" data-close="' + i + '" data-r="0">Cancel</button>' : "";
      return "<tr><td>" + esc(j.date) + "</td><td>" + esc(j.pair) + "</td><td>" + esc(j.side) + "</td><td>" + j.entry.toFixed(d) + "</td><td>" + j.stop.toFixed(d) + "</td><td>" + j.tp.toFixed(d) + "</td><td>" + (sp == null ? "-" : sp.toFixed(1)) + "</td><td>" + fmtInt(j.units) + "</td><td>" + res + "</td><td>" + fmtR(j.r) +
        '</td><td><input class="jin" type="number" min="0" step="0.1" data-spread="' + i + '" value="' + (isNum(j.spreadPips) ? j.spreadPips : "") + '" placeholder="pips" aria-label="Spread in pips"></td><td class="scost" id="scost-' + i + '">' + (sc == null ? "-" : sc.toFixed(2) + "R") +
        '</td><td><input class="jin jnote" type="text" maxlength="160" data-note="' + i + '" value="' + esc(j.note || "") + '" placeholder="note" aria-label="Journal note"></td><td>' + act + "</td></tr>";
    }).join("");
    const closed = state.journal.filter((j) => j.type !== "note" && j.result !== "Open" && j.r !== 0);
    const wins = closed.filter((j) => j.r > 0).length;
    $("eqVal").textContent = fmtUsd(state.balance);
    $("eqVal").className = "v" + (state.balance > 10000 ? " pos" : state.balance < 10000 ? " neg" : "");
    $("jnVal").textContent = String(state.journal.length);
    $("wrVal").textContent = closed.length ? Math.round(wins / closed.length * 100) + "% (" + closed.length + ")" : "-";
  }
  function today() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

  function csvCell(v, text) {
    let s = v == null ? "" : String(v);
    if (text && /^[=+\-@]/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function exportCsv() {
    const head = ["date", "pair", "direction", "entry", "stop", "target", "stop_pips", "units", "result", "result_R", "spread_pips", "spread_cost_R", "note"];
    const rows = state.journal.map((j) => {
      if (j.type === "note") return [j.date, "", "", "", "", "", "", "", "No trade", "", "", "", j.note].map((v, k) => csvCell(v, k === 12)).join(",");
      const d = dp(j.pair), sp = stopPipsOf(j), sc = spreadCostR(j);
      return [j.date, j.pair, j.side, j.entry.toFixed(d), j.stop.toFixed(d), j.tp.toFixed(d), sp == null ? "" : sp.toFixed(1), j.units, j.result, j.r == null ? "" : j.r, isNum(j.spreadPips) ? j.spreadPips : "", sc == null ? "" : sc.toFixed(2), j.note || ""].map((v, k) => csvCell(v, k === 12)).join(",");
    });
    const blob = new Blob([head.join(",") + "\r\n" + rows.join("\r\n") + "\r\n"], { type: "text/csv" });
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = "forex-journal-" + today() + ".csv"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    log("Journal exported as a CSV file (" + state.journal.length + " line" + (state.journal.length === 1 ? "" : "s") + "). Nothing was sent anywhere.", "ok");
  }

  function approve() {
    const p = state.packet, g = p && evaluateGate(p);
    if (state.isSample) { log("Approve refused: " + SAMPLE_BADGE + ". Load your own packet first.", "bad"); renderGate(); return; }
    if (!g || !g.ok || !state.revealed) { log("Approve refused: the gate is locked.", "bad"); renderGate(); return; }
    const st = p.strategy, rk = p.risk, ps = pipSize(st.pair);
    const stopPips = isNum(rk.stop_pips) ? rk.stop_pips : Math.round(Math.abs(st.entry - st.stop) / ps * 10) / 10;
    state.journal.unshift({ type: "trade", date: today(), pair: st.pair, side: st.direction, entry: st.entry, stop: st.stop, tp: st.take_profit, stopPips, units: rk.units, risk: isNum(rk.dollar_risk) ? rk.dollar_risk : rk.balance * rk.risk_pct / 100, result: "Open", r: null, spreadPips: null, note: "" });
    state.approvedKey = (p.created || "") + "|" + g.pair + "|" + state.source;
    saveJournal(); renderJournal(); renderGate();
    log("Approved and logged a paper ticket: " + esc(st.pair) + " " + esc(st.direction) + " " + fmtInt(rk.units) + " units. Nothing was sent anywhere. Place it by hand on TradingView Paper Trading.", "ok");
  }
  function closeTrade(i, r) {
    const j = state.journal[i]; if (!j || j.result !== "Open") return;
    j.r = r; j.result = r > 0 ? "Take-profit +2R" : r < 0 ? "Stop-loss −1R" : "Cancelled";
    state.balance += r * j.risk;
    saveJournal(); renderJournal();
    log("Journal: " + esc(j.pair) + " closed · " + j.result + (r ? " (" + (r > 0 ? "+" : "−") + fmtUsd(Math.abs(r * j.risk)) + ")" : ""), r > 0 ? "ok" : r < 0 ? "bad" : "");
  }

  /* ---------- Loading packets (3 ways + samples) ---------- */
  function renderAll() { renderPacketMeta(); renderSteps(); renderGate(); renderResearch(); renderScanner(); renderStrategy(); renderRisk(); }
  function acceptPacket(obj, source, opts) {
    const errs = validate(obj);
    if (errs.length) {
      state.packet = null; state.gate = null; state.isSample = false; state.packetError = true; state.runId++; setStartBusy(false);
      renderAll(); paintPipeline(false);
      $("cycleStatus").className = "chip bad"; $("cycleStatus").textContent = "Packet refused";
      banner("<b>Packet refused (" + esc(source) + ").</b> Fix " + (errs.length === 1 ? "this" : "these " + errs.length) + " and load it again:<br>• " + errs.join("<br>• "), "bad");
      log("Packet from " + esc(source) + " refused: " + errs.length + " problem" + (errs.length > 1 ? "s" : "") + ".", "bad");
      return errs;
    }
    state.runId++; setStartBusy(false); state.stepState = {}; state.revealed = true;
    state.packet = obj; state.source = source; state.packetError = false; state.isSample = !!(opts && opts.sample) || looksLikeSample(obj); state.gate = evaluateGate(obj);
    if (state.isSample && !(opts && opts.sample)) banner("<b>This packet is a sample (" + SAMPLE_BADGE + ").</b> It matches the sample that ships with the Command Center, so Approve and Connect to Paper Trade stay locked. Replace it with today's packet from your own bots.", "warn");
    else banner(null);
    renderAll();
    const demo = state.isSample && state.gate.ok;
    log("Loaded packet from " + esc(source) + " · " + esc(state.gate.pair) + " · " + (demo ? SAMPLE_BADGE + ", Approve locked" : "gate " + (state.gate.ok ? "UNLOCKED" : "LOCKED")), demo ? "warn" : state.gate.ok ? "ok" : "bad");
    paintPipeline(true);
    $("cycleStatus").className = "chip " + (demo ? "warn" : state.gate.ok ? "ok" : "bad"); $("cycleStatus").textContent = demo ? "Sample packet · demo only" : state.gate.ok ? "Packet loaded · gate unlocked" : "Packet loaded · gate locked";
    return [];
  }
  function acceptText(text, source) {
    const r = parseJson(text);
    if (!r.ok) {
      state.packet = null; state.gate = null; state.isSample = false; state.packetError = true; state.runId++; setStartBusy(false); renderAll(); paintPipeline(false);
      $("cycleStatus").className = "chip bad"; $("cycleStatus").textContent = "Packet refused";
      banner("<b>Packet refused (" + esc(source) + ").</b> " + r.error, "bad");
      log("Packet from " + esc(source) + " is not valid JSON.", "bad");
      return [r.error];
    }
    return acceptPacket(r.value, source);
  }
  const isLocalServer = () => location.protocol === "http:" && (location.hostname === "127.0.0.1" || location.hostname === "localhost");
  async function autoLoad(manual) {
    if (!isLocalServer()) {
      banner("<b>Auto-load is off because this page was opened by double-click</b> (<code>file://</code>). Browsers do not let a page read other files on its own. Use <b>Load Packet</b> to pick <code>desk-packet.json</code>, <b>Paste JSON</b> for text from a free AI chat, or start <code>start_dashboard.bat</code> / <code>python run_local.py</code> so the desk reads <code>desk-packet.json</code> by itself.", "warn");
      if (manual) log("Refresh needs the local launcher (run_local.py). Use Load Packet or Paste JSON instead.", "warn");
      return;
    }
    try {
      const res = await fetch("./desk-packet.json", { cache: "no-store" });
      if (!res.ok) { banner("<b>No <code>desk-packet.json</code> in this folder yet</b> (status " + res.status + "). Save today's packet next to <code>index.html</code> and press <b>Refresh Packet</b>, or use Load Packet / Paste JSON.", "warn"); log("Auto-load: desk-packet.json not found.", "warn"); return; }
      acceptText(await res.text(), "desk-packet.json (auto-load)");
    } catch (e) { banner("<b>Could not read <code>desk-packet.json</code>.</b> " + esc(e.message || e), "bad"); }
  }

  /* ---------- Theme ---------- */
  function applyTheme(t, save) {
    document.documentElement.setAttribute("data-theme", t);
    if (save) { try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* storage off */ } }
    const b = $("themeBtn"); b.setAttribute("aria-pressed", String(t === "light"));
    b.querySelector('[data-seg="light"]').classList.toggle("on", t === "light");
    b.querySelector('[data-seg="dark"]').classList.toggle("on", t === "dark");
    drawChart(state.packet);
  }

  /* ---------- TradingView paper trade handoff (opens a link; sends nothing) ---------- */
  function ticketOf() {
    const p = state.packet, g = state.gate;
    if (!p || !g || !g.ok || !state.revealed || state.isSample) return null;
    const t = planOf(p), orderType = t.side + " Limit";
    const text = "PAPER TRADE TICKET (practice only, place it yourself)\n" +
      "Pair: " + t.pair + "\nOrder type: " + orderType + "\nEntry: " + t.entry.toFixed(t.d) + "\nStop-loss: " + t.stop.toFixed(t.d) + " (" + t.stopP.toFixed(0) + " pips)\n" +
      "Take-profit: " + t.tp.toFixed(t.d) + " (" + t.tpP.toFixed(0) + " pips, " + t.rr.toFixed(0) + "R)\nUnits: " + fmtInt(t.units) + " (" + t.lots.toFixed(2) + " lot)\nRisk: " + fmtUsd(t.dollarRisk).replace(".00", "");
    return { t, orderType, text };
  }
  function openHandoff() {
    const k = ticketOf();
    if (!k) { log("Connect to Paper Trade refused: the gate is locked.", "bad"); return; }
    const t = k.t, tk = (l, v) => '<div class="tk"><span class="k">' + l + '</span><span class="v">' + v + "</span></div>";
    $("tvTicket").innerHTML = tk("Pair", esc(t.pair)) + tk("Order type", esc(k.orderType)) + tk("Entry", t.entry.toFixed(t.d)) + tk("Stop-loss", t.stop.toFixed(t.d)) + tk("Take-profit", t.tp.toFixed(t.d)) + tk("Units", fmtInt(t.units));
    $("tvText").value = k.text; $("tvText").scrollTop = 0;
    const a = $("tvLink");
    if (/^[A-Z]{3}\/[A-Z]{3}$/.test(t.pair)) { a.href = "https://www.tradingview.com/chart/?symbol=FX:" + t.pair.replace("/", ""); a.hidden = false; }
    else { a.removeAttribute("href"); a.hidden = true; }
    $("tvCopy").textContent = "📋 Copy Trade Ticket";
    $("tvModal").hidden = false;
    log("Opened the TradingView handoff for " + esc(t.pair) + ". Nothing is sent from this page.", "run");
  }
  async function copyTicket() {
    const ta = $("tvText"); let ok = false;
    try { await navigator.clipboard.writeText(ta.value); ok = true; }
    catch (e) { try { ta.focus(); ta.select(); ok = document.execCommand("copy"); } catch (e2) { ok = false; } }
    $("tvCopy").textContent = ok ? "✓ Copied" : "Select the text and press Ctrl+C";
    if (ok) log("Trade ticket copied to your clipboard.", "ok");
    setTimeout(() => { $("tvCopy").textContent = "📋 Copy Trade Ticket"; }, 2400);
  }

  /* ---------- Wire up ---------- */
  function openPaste() { $("pasteModal").hidden = false; $("pasteErr").hidden = true; setTimeout(() => $("pasteArea").focus(), 30); }
  function closePaste() { $("pasteModal").hidden = true; }
  function init() {
    buildPipeline(); loadJournal(); renderAll(); renderJournal(); applyTheme(savedTheme(), false);
    $("refreshBtn").addEventListener("click", () => autoLoad(true));
    $("loadBtn").addEventListener("click", () => $("fileInput").click());
    $("fileInput").addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => acceptText(String(rd.result), f.name + " (Load Packet)");
      rd.onerror = () => banner("<b>Could not read that file.</b>", "bad");
      rd.readAsText(f); e.target.value = "";
    });
    $("pasteBtn").addEventListener("click", openPaste);
    $("pasteClose").addEventListener("click", closePaste);
    $("pasteModal").addEventListener("click", (e) => { if (e.target === $("pasteModal")) closePaste(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!$("pasteModal").hidden) closePaste(); if (!$("tvModal").hidden) $("tvModal").hidden = true; } });
    $("tvClose").addEventListener("click", () => { $("tvModal").hidden = true; });
    $("tvModal").addEventListener("click", (e) => { if (e.target === $("tvModal")) $("tvModal").hidden = true; });
    $("tvCopy").addEventListener("click", copyTicket);
    $("tvLink").addEventListener("click", () => log("Opened TradingView in a new tab. Place the paper order yourself, then write your journal line.", "run"));
    $("connectBtn").addEventListener("click", openHandoff);
    $("themeBtn").addEventListener("click", () => applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light", true));
    $("pasteTemplate").addEventListener("click", () => { $("pasteArea").value = JSON.stringify(SAMPLE_PASS, null, 2); });
    $("pasteLoad").addEventListener("click", () => {
      const t = $("pasteArea").value.trim();
      if (!t) { $("pasteErr").hidden = false; $("pasteErr").innerHTML = "Paste the packet JSON first."; return; }
      const errs = acceptText(t, "Paste JSON (Import Packet)");
      if (errs.length) { $("pasteErr").hidden = false; $("pasteErr").innerHTML = "<b>Not loaded.</b><br>• " + errs.join("<br>• "); }
      else closePaste();
    });
    $("samplePassBtn").addEventListener("click", () => acceptPacket(JSON.parse(JSON.stringify(SAMPLE_PASS)), "Sample PASS (built in)", { sample: true }));
    $("sampleVetoBtn").addEventListener("click", () => acceptPacket(JSON.parse(JSON.stringify(SAMPLE_VETO)), "Sample VETO (built in)", { sample: true }));
    $("startBtn").addEventListener("click", startAnalysis);
    $("approveBtn").addEventListener("click", approve);
    $("journalBody").addEventListener("click", (e) => { const b = e.target.closest("[data-close]"); if (b) closeTrade(+b.dataset.close, +b.dataset.r); });
    $("journalBody").addEventListener("change", (e) => {
      const t = e.target;
      if (t.dataset && t.dataset.spread != null) {
        const j = state.journal[+t.dataset.spread]; if (!j) return;
        const v = parseFloat(t.value); j.spreadPips = isFinite(v) && v >= 0 ? v : null; saveJournal();
        const sc = spreadCostR(j), c = $("scost-" + t.dataset.spread); if (c) c.textContent = sc == null ? "-" : sc.toFixed(2) + "R";
      } else if (t.dataset && t.dataset.note != null) {
        const j = state.journal[+t.dataset.note]; if (!j) return;
        j.note = t.value.trim(); saveJournal();
      }
    });
    $("csvBtn").addEventListener("click", exportCsv);
    $("noTradeBtn").addEventListener("click", () => {
      const t = $("noTradeTxt").value.trim(); if (!t) { $("noTradeTxt").focus(); return; }
      state.journal.unshift({ type: "note", date: today(), note: t }); $("noTradeTxt").value = ""; saveJournal(); renderJournal(); log("Journal: no-trade line written.", "warn");
    });
    $("clearLog").addEventListener("click", () => { $("log").innerHTML = ""; });
    ["wBal", "wRisk", "wStop", "wLoss"].forEach((id) => $(id).addEventListener("input", whatIf));
    log("Desk ready · paper only · no network calls except ./desk-packet.json on the local launcher.", "run");
    autoLoad(false);
  }
  document.addEventListener("DOMContentLoaded", init);
})();
