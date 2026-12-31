/* learn-cdp-crm-lifecycle-with-phoebe - the engine. Constructed customers, seeded draws, no network.
   materials/cdc_reference.py computes the same numbers with separate code. */
(function (root) {
  "use strict";
  var SEED = 20261231, N = 8000, DAYS = 90, NEVER = 9999;
  var REGIONS = ["London", "Rest of UK", "Tokyo", "Rest of Japan"];

  /* ---------- a random draw that depends only on who, which day and what for ---------- */
  function mix(h) { h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; }
  function key(seed, i) { return mix((seed + Math.imul(i, 0x9E3779B1)) >>> 0); }
  function draw(k, t, purpose) { return mix((k ^ Math.imul(t * 16 + purpose + 1, 0x85EBCA77)) >>> 0) / 4294967296; }

  /* ---------- 8,000 constructed customers ---------- */
  var P = (function () {
    var a = [];
    for (var i = 0; i < N; i++) {
      var k = key(SEED, i), u = function (p) { return draw(k, 0, p); };
      var rate = 0.002 + 0.016 * u(0) * u(0);                 // hidden: chance of an order on a normal day
      var tenure = 5 + Math.floor(1000 * u(1));               // days since the person signed up
      var gap = Math.floor(-Math.log(1 - u(2)) / rate);       // days since the last order
      if (gap >= tenure) gap = NEVER;                         // signed up, never ordered
      var orders = gap === NEVER ? 0 : 1 + Math.floor(rate * Math.min(365, tenure - gap) * (0.5 + u(3)));
      var r = u(4), region = r < 0.36 ? 0 : r < 0.66 ? 1 : r < 0.88 ? 2 : 3;
      var form = u(5) < 0.78, unsub = form && u(6) < 0.12;
      a.push({ i: i, rate: rate, tenure: tenure, gap: gap, orders: orders, region: region, form: form, unsub: unsub,
        consent: form && !unsub, sub: orders > 0 && u(7) < 0.14, complaint: orders > 0 && u(8) < 0.03 });
    }
    return a;
  })();

  /* ---------- session 1: what to send, given the systems you can see ---------- */
  var SYSTEMS = ["shop", "app", "email", "desk", "forms"];
  function decide(c, sees) {
    if (sees.forms && !c.form) return "silence";
    if (sees.email && c.unsub) return "silence";
    if (sees.desk && c.complaint) return "answer";
    if (sees.app && c.sub) return "news";
    if (!sees.shop) return "news";
    if (c.gap === NEVER) return "first";
    return c.gap < 35 ? "news" : c.gap < 120 ? "reminder" : "winback";
  }
  var ALL = { shop: 1, app: 1, email: 1, desk: 1, forms: 1 };
  function agreement(sees) {
    var same = 0, breach = 0, sent = 0;
    P.forEach(function (c) {
      var d = decide(c, sees); if (d === decide(c, ALL)) same++;
      if (d !== "silence" && d !== "answer") { sent++; if (!c.consent) breach++; }
    });
    return { same: same, sent: sent, breach: breach };
  }

  /* ---------- session 2: who does which job ---------- */
  function coverage(tools, have) {
    var jobs = {};
    tools.jobs.forEach(function (j) { jobs[j.key] = tools.list.filter(function (t) { return have[t.key] && t.does.indexOf(j.key) >= 0; }).map(function (t) { return t.key; }); });
    return { jobs: jobs, gaps: tools.jobs.filter(function (j) { return !jobs[j.key].length; }).map(function (j) { return j.key; }), doubles: tools.jobs.filter(function (j) { return jobs[j.key].length > 1; }).map(function (j) { return j.key; }) };
  }

  /* ---------- session 3: an audience is a list of rules ---------- */
  var RULE = { min: 35, max: NEVER - 1, nulls: false, orders: 1, region: -1, noSub: true, consent: true, noComplaint: true };
  function steps(r) {
    var s = [["everybody in the profile table", function () { return true; }]];
    s.push(["last order at least " + r.min + " days ago" + (r.max < NEVER - 1 ? ", at most " + r.max : ""), function (c) { return c.gap === NEVER ? r.nulls : c.gap >= r.min && c.gap <= r.max; }]);
    if (r.orders > 1) s.push(["at least " + r.orders + " orders", function (c) { return c.orders >= r.orders; }]);
    if (r.region >= 0) s.push(["lives in " + REGIONS[r.region], function (c) { return c.region === r.region; }]);
    if (r.noSub) s.push(["no active subscription", function (c) { return !c.sub; }]);
    if (r.noComplaint) s.push(["no open complaint", function (c) { return !c.complaint; }]);
    if (r.consent) s.push(["said yes to email, and has not left the list", function (c) { return c.consent; }]);
    return s;
  }
  function audience(r) {
    var left = P;
    var trail = steps(r).map(function (s) { left = left.filter(s[1]); return { rule: s[0], left: left.length }; });
    return { people: left, trail: trail };
  }

  /* ---------- sessions 4 to 6: ninety days ---------- */
  var MSG = [ // in order of priority
    { key: "reminder", name: "Reorder reminder", pull: 1.0 },
    { key: "offer", name: "Offer, Thursday and Sunday", pull: 0.6, days: [3, 6] },
    { key: "letter", name: "Newsletter, Tuesday", pull: 0.4, days: [1] },
    { key: "app", name: "App news, Friday", pull: 0.2, days: [4] }];
  var PLAN = { limit: 2, sync: 1, from: 35, every: 14, steps: 3, others: true, hold: 0.2,
    lift: 0.20, leave: 0.0005, tired: 1.3, dull: 0.85, after: 0 };
  /* One quarter. mode "test": some people are held out by a random draw. "on": everybody gets the plan. "off": nobody does. */
  function quarter(people, plan, run, mode) {
    var n = people.length, orders = new Uint8Array(n), out = new Uint8Array(n), o = { sent: 0, left: 0, stale: 0, breach: 0, by: [0, 0, 0, 0], people: n, contacted: 0 };
    for (var x = 0; x < n; x++) {
      var c = people[x], k = key(SEED + 7919 * (run + 1), c.i), treat = mode === "on" || (mode === "test" && draw(k, 0, 15) >= plan.hold);
      if (treat) o.contacted++; else out[x] = 1;
      var last = c.gap === NEVER ? -NEVER : -c.gap, copy = last, stop = false, copyStop = false, step = 0, lastR = -NEVER, pulls = [0, 0, 0], week = [0, 0, 0, 0, 0, 0, 0];
      for (var t = 0; t < DAYS; t++) {
        if (treat) {
          if (plan.sync ? t % plan.sync === 0 : t === 0) { if (copy !== last) { copy = last; step = 0; } if (stop) copyStop = true; }
          week[t % 7] = 0; pulls[t % 3] = 0;
          for (var m = 0; m < 4 && !copyStop; m++) {
            var due = m === 0 ? t - copy >= plan.from && step < plan.steps && t - lastR >= plan.every : plan.others && MSG[m].days.indexOf(t % 7) >= 0;
            if (!due) continue;
            var recent = week[0] + week[1] + week[2] + week[3] + week[4] + week[5] + week[6];
            if (plan.limit && recent >= plan.limit) continue;
            week[t % 7]++; o.sent++; o.by[m]++;
            if (m === 0) { step++; lastR = t; }
            var late = m === 0 && last > copy;
            if (late) o.stale++;
            if (stop) o.breach++;
            var pull = late ? 0 : plan.lift * MSG[m].pull * Math.pow(plan.dull, recent);
            pulls[t % 3] = Math.max(pulls[t % 3], pull);           // works today and for two more days
            if (draw(k, t, 2 + m) < plan.leave * Math.pow(plan.tired, recent) * (late ? 2 : 1) && !stop) { stop = true; copyStop = true; o.left++; }
          }
        }
        var p = c.rate * (t - last < 21 ? 0.3 : 1) * (1 + Math.max(pulls[0], pulls[1], pulls[2])) * (stop ? 1 - plan.after : 1);
        if (draw(k, t, 0) < p) { orders[x]++; last = t; }
        if (!stop && draw(k, t, 1) < 0.0004) stop = true;      // says stop in the app or to the help desk
      }
    }
    function sum(flag) { var s = 0, q = 0, m = 0; for (var i = 0; i < n; i++) if (out[i] === flag) { s += orders[i]; q += orders[i] * orders[i]; m++; } return { n: m, orders: s, mean: m ? s / m : 0, v: m > 1 ? (q - s * s / m) / (m - 1) : 0 }; }
    var a = sum(0), b = sum(1);
    o.a = a; o.b = b;
    if (mode === "test" && b.n) { o.extra = 1000 * (a.mean - b.mean); o.band = 1960 * Math.sqrt(a.v / a.n + b.v / b.n); }
    return o;
  }
  /* What a company cannot do: the same people, the same luck, once with the plan and once without. */
  function twice(people, plan, runs) {
    var on = 0, off = 0, sent = 0, left = 0;
    for (var r = 0; r < runs; r++) { var a = quarter(people, plan, r, "on"), b = quarter(people, plan, r, "off"); on += a.a.orders; off += b.b.orders; sent += a.sent; left += a.left; }
    var n = people.length * runs;
    return { extra: 1000 * (on - off) / n, base: 1000 * off / n, sent: sent / n, left: 1000 * left / n, perSent: sent ? 1000 * (on - off) / sent : 0 };
  }
  function set(a, b) { return Object.assign({}, a, b); }

  /* ---------- session 5: three journeys ---------- */
  var JOURNEYS = {
    welcome: { name: "Welcome: ordered once, in the last 14 days", rule: { min: 0, max: 14, only: 1 }, from: 21 },
    repeat: { name: "Repeat: last order 35 to 90 days ago", rule: { min: 35, max: 90 }, from: 35 },
    winback: { name: "Win back: last order 180 days ago or more", rule: { min: 180, max: NEVER - 1 }, from: 180 } };
  function stage(k) { var q = JOURNEYS[k].rule; return audience(set(RULE, { min: q.min, max: q.max })).people.filter(function (c) { return !q.only || c.orders === q.only; }); }

  /* ---------- session 6: may this message go? ---------- */
  function may(events, msg, day, delay) {
    var yes = false, why = "no yes on record for this purpose";
    events.forEach(function (e) {
      if (e.day > day) return;
      if (e.type === "yes" && e.purpose === msg.purpose && e.channel === msg.channel) { yes = true; why = "said yes on day " + e.day; }
      if (e.type === "stop" && (e.channel === "all" || e.channel === msg.channel) && (e.purpose === "all" || e.purpose === msg.purpose) && e.day + delay <= day) { yes = false; why = "said stop on day " + e.day; }
    });
    if (msg.purpose === "service") return { ok: true, why: "a service message about an order, not marketing" };
    return { ok: yes, why: why };
  }
  function proof(people, plan, runs) {
    var a = []; for (var r = 0; r < runs; r++) { var q = quarter(people, plan, r, "test"); a.push({ extra: q.extra, band: q.band }); }
    return { runs: a, clear: a.filter(function (q) { return q.extra - q.band > 0; }).length, below: a.filter(function (q) { return q.extra < 0; }).length };
  }

  var PRESETS = [
    { key: "calm", name: "Calm plan", plan: {} },
    { key: "nolimit", name: "Remove the contact limit", warn: true, plan: { limit: 0 } },
    { key: "stale", name: "Sync every two weeks", warn: true, plan: { sync: 14 } },
    { key: "addonly", name: "Sync that never removes anybody", warn: true, plan: { sync: 0 } },
    { key: "only", name: "Reminder only", plan: { others: false } },
    { key: "both", name: "No limit and a late sync", warn: true, plan: { limit: 0, sync: 14 } }];

  /* Every number the pages may quote, for the comparison with Python. */
  function canon(D) {
    var o = { people: { n: N, consent: 0, never: 0, sub: 0, complaint: 0, form: 0, unsub: 0, orders: 0 }, seen: {}, cases: {}, stack: {}, trails: {}, presets: {}, grid: {}, journeys: {}, proof: {}, may: {} };
    P.forEach(function (c) { ["consent", "sub", "complaint", "form", "unsub"].forEach(function (k) { if (c[k]) o.people[k]++; }); if (c.gap === NEVER) o.people.never++; o.people.orders += c.orders; });
    for (var b = 0; b < 32; b++) {
      var sees = {}; SYSTEMS.forEach(function (s, i) { if (b >> i & 1) sees[s] = 1; });
      o.seen[b] = agreement(sees); o.cases[b] = D.people.map(function (c) { return decide(c, sees); });
      var have = {}; D.tools.list.forEach(function (t, i) { if (b >> i & 1) have[t.key] = 1; });
      var w = coverage(D.tools, have); o.stack[b] = [w.gaps, w.doubles];
    }
    [["due", {}], ["nulls", { nulls: true }], ["all off", { min: 0, noSub: false, consent: false, noComplaint: false }], ["35 to 90", { max: 90 }], ["180", { min: 180 }], ["three orders", { orders: 3 }], ["Tokyo", { region: 2 }], ["no consent rule", { consent: false }]].forEach(function (t) { o.trails[t[0]] = audience(set(RULE, t[1])).trail.map(function (x) { return x.left; }); });
    var due = audience(RULE).people;
    o.people.tomorrow = P.filter(function (c) { return c.gap === 34 && c.consent && !c.sub && !c.complaint; }).length;
    function lay(q) { return { sent: q.sent, by: q.by, left: q.left, stale: q.stale, breach: q.breach, a: q.a, b: q.b, extra: q.extra, band: q.band }; }
    PRESETS.forEach(function (p) { var pl = set(PLAN, p.plan); o.presets[p.key] = { test: lay(quarter(due, pl, 0, "test")), twice: twice(due, pl, 20) }; });
    [0.7, 0.85, 1].forEach(function (d) { [0, 0.36].forEach(function (a) { [1, 2, 3, 4, 0].forEach(function (l) { o.grid[d + "|" + a + "|" + l] = twice(due, set(PLAN, { dull: d, after: a, limit: l }), 20); }); }); });
    [1, 3, 7, 14, 0].forEach(function (s) { o.grid["sync" + s] = twice(due, set(PLAN, { sync: s }), 20); o.grid["syncq" + s] = lay(quarter(due, set(PLAN, { sync: s }), 0, "test")); });
    Object.keys(JOURNEYS).forEach(function (k) { var p = stage(k), runs = Math.ceil(60000 / p.length); (k === "winback" ? [180] : k === "repeat" ? [35, 50, 70] : [3, 10, 21, 35, 50]).forEach(function (f) { [1, 3].forEach(function (n) { o.journeys[k + "|" + f + "|" + n] = twice(p, set(PLAN, { others: false, from: f, steps: n }), runs); }); }); o.journeys[k] = [p.length, runs]; });
    [0.05, 0.1, 0.2, 0.5].forEach(function (h) { o.proof[h] = proof(due, set(PLAN, { hold: h }), 40); });
    [0, 2, 14].forEach(function (d) { o.may[d] = D.consent.people.map(function (c) { return D.consent.messages.map(function (m) { return may(c.events, m, D.consent.today, d).ok; }); }); });
    return o;
  }

  var api = { canon: canon,  N: N, NEVER: NEVER, REGIONS: REGIONS, P: P, SYSTEMS: SYSTEMS, ALL: ALL, decide: decide, agreement: agreement, coverage: coverage, RULE: RULE, audience: audience,
    MSG: MSG, PLAN: PLAN, quarter: quarter, twice: twice, set: set, JOURNEYS: JOURNEYS, stage: stage, may: may, proof: proof, PRESETS: PRESETS };
  root.CDC_LIVE = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
