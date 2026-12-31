/* learn-cdp-crm-lifecycle-with-phoebe - the widgets. Every number comes from CDC_LIVE, computed on this page. */
(function () {
  "use strict";
  var A = window.CDC_LIVE, D = window.CDC_DATA;
  if (!A || !D) return;

  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function num(v, d) { var s = Math.abs(v).toFixed(d || 0).split("."); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); return (v < 0 && Number(Math.abs(v).toFixed(d || 0)) > 0 ? "-" : "") + s.join("."); }
  function signed(v, d) { return (Number(v.toFixed(d || 0)) > 0 ? "+" : "") + num(v, d); }
  function head(box, title, rail) { add(box, el("h4", "cdc-title", title), el("p", "cdc-rail", rail)); }
  function label(t) { return el("p", "cdc-label", t); }
  function pills(items, cur, onPick, name) {
    var row = el("div", "cdc-pills"); row.setAttribute("role", "group"); row.setAttribute("aria-label", name);
    items.forEach(function (it) {
      var on = it.key === cur, b = el("button", "cdc-pill" + (on ? " is-on" : "") + (it.warn ? " is-warn" : ""), it.label);
      b.type = "button"; b.dataset.key = name + ":" + it.key; b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", function () { onPick(it.key); }); row.appendChild(b);
    });
    return row;
  }
  function select(opts, cur, onPick, name) {
    var l = el("label", "cdc-sel"), s = el("select"); s.dataset.key = "sel:" + name; l.appendChild(el("span", null, name));
    opts.forEach(function (o) { var x = el("option", null, o.label); x.value = o.key; if (o.key === cur) x.selected = true; s.appendChild(x); });
    s.addEventListener("change", function () { onPick(s.value); });
    return add(l, s);
  }
  function button(text, key, fn, cls) { var b = el("button", "cdc-pill " + (cls || "is-go"), text); b.type = "button"; b.dataset.key = key; b.addEventListener("click", fn); return b; }
  function fold(title, node) { var d = el("details", "cdc-fold"); add(d, el("summary", null, title), node); return d; }
  function table(cols, rows, foot, cls) {
    var t = el("table", "cdc-mini " + (cls || "")), h = el("tr");
    cols.forEach(function (c) { h.appendChild(el("th", null, c)); }); t.appendChild(h);
    rows.forEach(function (r) { var tr = el("tr"); r.forEach(function (v) { tr.appendChild(v && v.nodeType ? add(el("td"), v) : el("td", null, v)); }); t.appendChild(tr); });
    if (foot) { var f = el("tr", "cdc-foot " + (foot.bad ? "is-bad" : "")); foot.cells.forEach(function (v) { f.appendChild(el("td", null, v)); }); t.appendChild(f); }
    return add(el("div", "tablescroll cdc-scroll"), t);
  }
  function verdict(kind, big, small) { var v = el("div", "cdc-result is-" + kind); v.setAttribute("aria-live", "polite"); add(v, el("p", "cdc-big", big), small ? el("p", "cdc-small", small) : null); return v; }
  function mount(id, draw) {
    var box = document.getElementById(id); if (!box) return;
    box.classList.add("cdc-box");
    var again = function () {
      var a = document.activeElement, f = a && box.contains(a) ? a.dataset.key : null, open = Array.prototype.map.call(box.querySelectorAll("details.cdc-fold"), function (d) { return d.open; });
      box.innerHTML = ""; draw(box, again);
      box.querySelectorAll("details.cdc-fold").forEach(function (d, i) { if (open[i]) d.open = true; });
      if (f) box.querySelectorAll("[data-key]").forEach(function (n) { if (n.dataset.key === f) n.focus(); });
    };
    again();
  }
  function tick(text, on, fn, key) { var l = el("label", "cdc-tick"), b = el("input"); b.type = "checkbox"; b.checked = on; b.dataset.key = "tick:" + key; b.addEventListener("change", function () { fn(b.checked); }); return add(l, b, el("span", null, text)); }
  function number(name, value, lo, hi, stepBy, fn) {
    var l = el("label", "cdc-sel"), b = el("input", "cdc-num"); b.type = "number"; b.min = lo; b.max = hi; b.step = stepBy; b.value = value; b.dataset.key = "num:" + name;
    b.addEventListener("change", function () { var v = parseFloat(b.value); fn(isFinite(v) ? Math.min(hi, Math.max(lo, v)) : value); });
    return add(l, el("span", null, name), b);
  }
  function card(big, text, bad) { return add(el("div", "cdc-card" + (bad ? " is-bad" : "")), el("b", null, big), el("span", null, text)); }
  function copy(o) { return Object.assign({}, o); }
  var MADE = num(A.N) + " constructed customers of Kettle & Co";
  var css = getComputedStyle(document.documentElement);
  function col(n) { return css.getPropertyValue("--" + n).trim(); }
  function svg(h, label) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 640 " + h); s.setAttribute("role", "img"); s.setAttribute("aria-label", label); s.setAttribute("class", "cdc-chart"); return s; }
  function mark(s, tag, at) { var n = document.createElementNS("http://www.w3.org/2000/svg", tag); Object.keys(at).forEach(function (k) { n.setAttribute(k, at[k]); }); s.appendChild(n); return n; }

  /* ---------- session 1: which systems can you see? ---------- */
  var SYS = { shop: "Web shop", app: "Tea Club app", email: "Email tool", desk: "Help desk", forms: "Sign-up forms" };
  var DO = { silence: "Send nothing. This person did not say yes, or left the list.", answer: "No marketing. Answer the open ticket first.", news: "Only the newsletter. Nothing is due.", first: "A first-order message.", reminder: "\"Time to reorder?\"", winback: "A win-back message with an offer." };
  var one = { who: 0, sees: { shop: 1 } };
  mount("cdc-one", function (box, again) {
    head(box, "One person, five systems", "Computed here: a short list of rules picks the message from the systems you tick, for one person and for " + MADE + ". Assumed: the people, and the rules. Records are already matched, so this widget has no matching mistakes.");
    box.appendChild(pills(D.people.map(function (p, i) { return { key: i, label: p.name }; }), one.who, function (k) { one.who = k; again(); }, "Person"));
    box.appendChild(label("Which systems can you see?"));
    var row = el("div", "cdc-row");
    A.SYSTEMS.forEach(function (s) { row.appendChild(tick(SYS[s], !!one.sees[s], function (v) { if (v) one.sees[s] = 1; else delete one.sees[s]; again(); }, s)); });
    box.appendChild(row);
    var c = D.people[one.who], d = A.decide(c, one.sees), best = A.decide(c, A.ALL), ok = d === best;
    box.appendChild(table(["System", "What it knows about " + c.name], A.SYSTEMS.map(function (s) { return [SYS[s], one.sees[s] ? c.rec[s] : "not visible"]; }), null, "cdc-wide"));
    box.appendChild(verdict(ok ? "good" : "bad", DO[d], ok ? "This is also the choice with all five systems." : "With all five systems the choice would be: " + DO[best]));
    var g = A.agreement(one.sees);
    box.appendChild(label("The same rules for all " + num(A.N) + " customers"));
    add(box, add(el("div", "cdc-cards"), card(num(g.same), "get the same choice as with all five systems"), card(num(g.sent), "get a marketing message"), card(num(g.breach), "of these never said yes, or left the list", g.breach > 0)));
  });

  /* ---------- session 2: who does which job? ---------- */
  var have = { crm: 1, email: 1, warehouse: 1 };
  mount("cdc-stack", function (box, again) {
    head(box, "Who does which job?", "Computed here: the page counts, for each job, how many of your tools do it. Assumed: the table of tools and jobs. It is a simplified picture of typical products. Real products differ, and many do more.");
    var row = el("div", "cdc-row");
    D.tools.list.forEach(function (t) { row.appendChild(tick(t.name, !!have[t.key], function (v) { if (v) have[t.key] = 1; else delete have[t.key]; again(); }, "tool" + t.key)); });
    box.appendChild(row);
    var w = A.coverage(D.tools, have), nm = {}; D.tools.list.forEach(function (t) { nm[t.key] = t.name; });
    box.appendChild(table(["Job", "Done by", "State"], D.tools.jobs.map(function (j) {
      var by = w.jobs[j.key], st = by.length === 0 ? ["nobody", "is-no"] : by.length === 1 ? ["one tool", ""] : ["two or more: choose one", "is-refused"];
      return [j.name, by.map(function (k) { return nm[k]; }).join(", ") || "-", el("span", "cdc-tag " + st[1], st[0])];
    }), null, "cdc-wide"));
    var g = w.gaps.length, q = w.doubles.length;
    box.appendChild(verdict(g ? "bad" : q ? "mid" : "good", g + (g === 1 ? " job has" : " jobs have") + " no tool. " + q + (q === 1 ? " job has" : " jobs have") + " more than one.", q ? "A job with two tools is not forbidden. But two tools that keep a profile can give two answers about one person. Decide which one is in charge." : g ? "A job without a tool is done by hand, or not at all." : "Every job has exactly one tool."));
  });

  /* ---------- session 3: build an audience ---------- */
  var ru = copy(A.RULE);
  mount("cdc-audience", function (box, again) {
    head(box, "Build an audience, one rule at a time", "Computed here: every rule is applied to a table with " + MADE + ". The day count was taken once, on day 0. Assumed: the customers.");
    var row = el("div", "cdc-row");
    add(row, number("Last order at least (days ago)", ru.min, 0, 1000, 5, function (v) { ru.min = v; again(); }),
      number("At most (days ago, 0 = no limit)", ru.max >= A.NEVER - 1 ? 0 : ru.max, 0, 1000, 5, function (v) { ru.max = v ? v : A.NEVER - 1; again(); }),
      number("At least this many orders", ru.orders, 1, 20, 1, function (v) { ru.orders = Math.round(v); again(); }),
      select([{ key: -1, label: "all regions" }].concat(A.REGIONS.map(function (r, i) { return { key: i, label: r }; })), ru.region, function (v) { ru.region = +v; again(); }, "Region"));
    box.appendChild(row);
    var r2 = el("div", "cdc-row");
    [["noSub", "leave out active subscriptions"], ["noComplaint", "leave out open complaints"], ["consent", "only people who said yes and did not leave"], ["nulls", "treat \"never ordered\" as a very long time ago"]].forEach(function (x) { r2.appendChild(tick(x[1], ru[x[0]], function (v) { ru[x[0]] = v; again(); }, x[0])); });
    box.appendChild(r2);
    box.appendChild(add(el("div", "cdc-pills"), button("Reset to the rule from the page", "reset", function () { ru = copy(A.RULE); again(); }, "")));
    var a = A.audience(ru), t = a.trail, bars = el("div", "cdc-bars");
    t.forEach(function (x, i) {
      var b = el("i"); b.style.width = Math.max(0.4, 100 * x.left / A.N) + "%"; if (i === t.length - 1) b.className = "is-last";
      add(bars, add(el("p"), el("span", null, (i ? "and " : "") + x.rule), el("b", null, num(x.left))), b);
    });
    box.appendChild(bars);
    var no = a.people.filter(function (c) { return !c.consent; }).length, nv = a.people.filter(function (c) { return !c.orders; }).length;
    box.appendChild(verdict(no ? "bad" : nv ? "mid" : "good", num(a.people.length) + " people in this audience", no ? num(no) + " of them did not say yes to email, or left the list. Do not send." : nv ? num(nv) + " of them have never ordered. \"Time to reorder?\" makes no sense for them." : "All of them said yes to email. Everybody has ordered at least once."));
  });

  /* ---------- session 4: ninety days ---------- */
  var AUD = { due: { label: "Due: last order 35 days ago or more", rule: {} }, mid: { label: "Last order 35 to 90 days ago", rule: { max: 90 } }, far: { label: "Last order 180 days ago or more", rule: { min: 180 } }, tokyo: { label: "Due, and lives in Tokyo", rule: { region: 2 } } };
  var plan = copy(A.PLAN), who = "due";
  function people(k) { return A.audience(A.set(A.RULE, AUD[k].rule)).people; }
  mount("cdc-bench", function (box, again) {
    head(box, "Ninety days on the bench", "Computed here: " + MADE + ", day by day, with fixed random draws. Assumed: the customers and every rate. You can change four rates below, and Part 3 lists all assumptions. All days are alike: no seasons, no prices, no stock.");
    var cur = (A.PRESETS.filter(function (p) { var q = A.set(A.PLAN, p.plan); return Object.keys(q).every(function (k) { return q[k] === plan[k]; }); })[0] || {}).key;
    box.appendChild(pills(A.PRESETS.map(function (p) { return { key: p.key, label: p.name, warn: p.warn }; }), cur, function (k) { plan = A.set(A.PLAN, A.PRESETS.filter(function (p) { return p.key === k; })[0].plan); again(); }, "Plan"));
    function put(k) { return function (v) { plan[k] = +v; again(); }; }
    var row = el("div", "cdc-row");
    add(row, select(Object.keys(AUD).map(function (k) { return { key: k, label: AUD[k].label }; }), who, function (v) { who = v; again(); }, "Audience"),
      select([1, 2, 3, 4, 0].map(function (v) { return { key: v, label: v ? "at most " + v + " in 7 days" : "no limit" }; }), plan.limit, put("limit"), "Contact limit"),
      select([[1, "every day"], [3, "every 3 days"], [7, "every 7 days"], [14, "every 14 days"], [0, "once, never removes anybody"]].map(function (v) { return { key: v[0], label: v[1] }; }), plan.sync, put("sync"), "Sync to the email tool"),
      select([0.05, 0.1, 0.2, 0.5].map(function (v) { return { key: v, label: Math.round(v * 100) + "% get nothing" }; }), plan.hold, put("hold"), "Hold-out group"));
    box.appendChild(row);
    box.appendChild(tick("other teams write too: newsletter, two offers and app news every week", plan.others, function (v) { plan.others = v; again(); }, "others"));
    var as = el("div", "cdc-row");
    add(as, number("Best message lifts the chance of an order by (%)", Math.round(plan.lift * 1000) / 10, 0, 100, 5, function (v) { plan.lift = v / 100; again(); }),
      number("Leave the list, per 10,000 messages", Math.round(plan.leave * 1e5) / 10, 0, 100, 1, function (v) { plan.leave = v / 10000; again(); }),
      number("Each recent message weakens the next by (%)", Math.round((1 - plan.dull) * 100), 0, 90, 5, function (v) { plan.dull = Math.round(100 - v) / 100; again(); }),
      number("After leaving, people order less by (%)", Math.round(plan.after * 100), 0, 90, 1, function (v) { plan.after = v / 100; again(); }));
    box.appendChild(fold("Change the assumed rates", as));
    var p = people(who), q = A.quarter(p, plan, 0, "test"), w = A.twice(p, plan, 20), clear = Math.abs(q.extra) > q.band;
    box.appendChild(label("What the email tool did in 90 days"));
    add(box, add(el("div", "cdc-cards"), card(num(q.sent / q.a.n, 1), "messages per person contacted"), card(num(q.left), "people left the list, of " + num(q.a.n), q.left > 1.5 * q.a.n / 100), card(num(q.stale), "reminders to people who had just ordered", q.stale > 0), card(num(q.breach), "messages after a person said stop somewhere else", q.breach > 0)));
    box.appendChild(label("What Kettle & Co can see: contacted people against the hold-out group"));
    box.appendChild(table(["Group", "People", "Orders", "Orders per 1,000"], [["Contacted", num(q.a.n), num(q.a.orders), num(1000 * q.a.mean)], ["Hold-out, nothing sent", num(q.b.n), num(q.b.orders), num(1000 * q.b.mean)]]));
    box.appendChild(verdict(clear ? (q.extra > 0 ? "good" : "bad") : "mid", "Extra orders per 1,000 people: " + signed(q.extra) + ", with a band from " + num(q.extra - q.band) + " to " + num(q.extra + q.band), clear ? "The band does not include zero." : "The band includes zero. One quarter with these groups cannot tell."));
    var sc = Math.max(140, Math.ceil((Math.abs(q.extra) + q.band) / 20) * 20, Math.abs(w.extra) * 1.1), X = function (v) { return 320 + v / sc * 290; };
    var s = svg(78, "Extra orders per 1,000: measured " + num(q.extra) + ", band " + num(q.extra - q.band) + " to " + num(q.extra + q.band) + ". In the model, on average: " + num(w.extra));
    mark(s, "line", { x1: X(0), x2: X(0), y1: 8, y2: 70, stroke: col("muted"), "stroke-width": 1.5, "stroke-dasharray": "4 4" });
    mark(s, "line", { x1: X(q.extra - q.band), x2: X(q.extra + q.band), y1: 28, y2: 28, stroke: col("indigo"), "stroke-width": 8, "stroke-linecap": "round", opacity: .35 });
    mark(s, "circle", { cx: X(q.extra), cy: 28, r: 7, fill: col("indigo-deep") });
    mark(s, "rect", { x: X(w.extra) - 6, y: 50, width: 12, height: 12, fill: col("amber"), stroke: col("amber-ink"), "stroke-width": 1.5, transform: "rotate(45 " + X(w.extra) + " 56)" });
    box.appendChild(s);
    box.appendChild(el("p", "cdc-small", "Circle: the measured result with its band. Diamond: the average in the model. Dashed line: zero extra orders."));
    box.appendChild(label("What only a model can see"));
    box.appendChild(el("p", "cdc-say", "The same people, the same luck, lived twice: once with the plan, once without. Average of 20 such quarters: " + signed(w.extra) + " orders per 1,000 people on top of " + num(w.base) + ". That is " + num(w.perSent, 1) + " extra orders per 1,000 messages, and " + num(w.left) + " in 1,000 people leave the list."));
  });

  /* ---------- session 5: three journeys ---------- */
  var jo = { k: "repeat", from: 35, steps: 3 };
  mount("cdc-journey", function (box, again) {
    head(box, "Three journeys, one clock", "Computed here: only the journey writes, at most three messages, 14 days apart, and it stops after an order. The result is the average over many repeated quarters. Assumed: the same rates as on the bench in session 4. In the first 21 days after an order, the chance of a new one is 30% of normal.");
    box.appendChild(pills(Object.keys(A.JOURNEYS).map(function (k) { return { key: k, label: A.JOURNEYS[k].name }; }), jo.k, function (k) { jo.k = k; jo.from = A.JOURNEYS[k].from; again(); }, "Journey"));
    box.appendChild(add(el("div", "cdc-row"), number("First message, days after the last order", jo.from, 1, 365, 1, function (v) { jo.from = Math.round(v); again(); }), select([1, 2, 3].map(function (v) { return { key: v, label: v === 1 ? "1 message" : v + " messages" }; }), jo.steps, function (v) { jo.steps = +v; again(); }, "Messages at most")));
    var p = A.stage(jo.k), runs = Math.ceil(60000 / p.length), w = A.twice(p, A.set(A.PLAN, { others: false, from: jo.from, steps: jo.steps }), runs);
    add(box, add(el("div", "cdc-cards"), card(num(p.length), "people in this group on day 0"), card(num(w.base), "orders per 1,000 people without any message"), card(signed(w.extra, 1), "extra orders per 1,000 people"), card(num(w.sent, 1), "messages per person"), card(num(w.perSent, 1), "extra orders per 1,000 messages")));
    box.appendChild(el("p", "cdc-small", "Average of " + runs + " quarters, each lived twice: with and without the journey. A real company sees one quarter, with much more noise."));
  });

  /* ---------- session 6: may this go, and did it work? ---------- */
  var wait = 0;
  mount("cdc-may", function (box, again) {
    head(box, "May this message go today?", "Computed here: the page reads each person's record of yes and stop, for one purpose and one channel. Assumed: the people, the records, and the rule itself. It is a teaching rule, not legal advice.");
    box.appendChild(pills([{ key: 0, label: "at once" }, { key: 2, label: "after 2 days" }, { key: 14, label: "after 14 days", warn: true }], wait, function (k) { wait = k; again(); }, "A stop reaches the email tool"));
    var today = D.consent.today, bad = 0;
    box.appendChild(table(["Today is day " + today].concat(D.consent.messages.map(function (m) { return m.name; })), D.consent.people.map(function (c) {
      return [c.name].concat(D.consent.messages.map(function (m) { var a = A.may(c.events, m, today, wait), t = A.may(c.events, m, today, 0), wrong = a.ok && !t.ok; if (wrong) bad++; return el("span", "cdc-tag" + (wrong ? " is-no" : a.ok ? "" : " is-refused"), wrong ? "goes, but should not" : a.ok ? "may go" : "stays"); }));
    }), null, "cdc-wide"));
    box.appendChild(verdict(bad ? "bad" : "good", bad ? bad + " messages go out after a stop" : "Every stop is respected", bad ? "The person clicked stop. The tool that sends did not know yet." : "A stop that came long enough ago has arrived everywhere."));
    var ul = el("ul", "cdc-list");
    D.consent.people.forEach(function (c) { ul.appendChild(el("li", null, c.name + ": " + (c.events.map(function (e) { return "day " + e.day + ", " + (e.type === "yes" ? "yes to " : "stop ") + (e.purpose === "all" ? "everything" : e.purpose) + (e.channel === "all" ? " on every channel" : " by " + (e.channel === "app" ? "app message" : e.channel)); }).join("; ") || "no record at all"))); });
    box.appendChild(fold("See the records", ul));
  });
  var hold = 0.2;
  mount("cdc-proof", function (box, again) {
    var ps = people("due"), pl = A.set(A.PLAN, { hold: hold }), r = A.proof(ps, pl, 40), w = A.twice(ps, pl, 20);
    head(box, "Forty quarters that Kettle & Co never gets", "Computed here: the calm plan from session 4 on " + num(ps.length) + " people, 40 times with new random draws. In the model the plan always works: about " + num(w.extra) + " extra orders per 1,000 people. Assumed: the customers and all rates.");
    box.appendChild(pills([0.05, 0.1, 0.2, 0.5].map(function (v) { return { key: v, label: Math.round(v * 100) + "%" }; }), hold, function (k) { hold = k; again(); }, "Hold-out group"));
    var s = svg(196, "Forty measured results with their bands. " + r.clear + " are clearly above zero, " + r.below + " are below zero."), Y = function (v) { return 96 - v / 340 * 96; };
    mark(s, "line", { x1: 0, x2: 640, y1: Y(0), y2: Y(0), stroke: col("muted"), "stroke-width": 1.5, "stroke-dasharray": "4 4" });
    mark(s, "line", { x1: 0, x2: 640, y1: Y(w.extra), y2: Y(w.extra), stroke: col("amber-ink"), "stroke-width": 1.5 });
    r.runs.forEach(function (q, i) {
      var x = 12 + i * 15.8, ok = q.extra - q.band > 0, low = q.extra < 0;
      mark(s, "line", { x1: x, x2: x, y1: Y(q.extra - q.band), y2: Y(q.extra + q.band), stroke: ok ? col("indigo-deep") : col("indigo-soft"), "stroke-width": ok ? 3 : 2 });
      mark(s, "circle", { cx: x, cy: Y(q.extra), r: 4.5, fill: low ? "#991B1B" : col("indigo-deep") });
    });
    box.appendChild(s);
    box.appendChild(el("p", "cdc-small", "Each line is one quarter with its band. Red dot: the plan looks like a loss. Thick line: a clear gain. Dashed: zero. Solid: the average in the model."));
    add(box, add(el("div", "cdc-cards"), card(r.clear + " of 40", "quarters show a clear gain"), card(r.below + " of 40", "quarters look like a loss", r.below > 0), card(num(r.runs.reduce(function (a, q) { return a + q.band; }, 0) / 40), "average half-width of the band, in orders per 1,000")));
  });
})();
