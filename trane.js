/* Trane Technologies look: navigation shell and the overview drawings. All data work stays in app.js / counts.js.
   app.js calls TraneLook.render() after every dashboard refresh. */
(function () {
  "use strict";
  const TARGET = 98;                         // Trane's cycle count accuracy requirement (starts January 2027)
  const { $, esc, num, plural, isoLocal, api, runSearch, quoteIfNeeded, showTab } = window.App;

  /* ---------- shell ---------- */
  const menu = (on) => { document.body.classList.toggle("menu-open", on); $("menuBtn").setAttribute("aria-expanded", String(on)); };
  function sync() {
    const t = document.querySelector(".rail .tab.active"); if (!t) return;
    const label = t.querySelector("span").textContent.trim();
    if ($("pageTitle").textContent !== label) $("pageTitle").textContent = label;
    document.body.dataset.tab = t.dataset.tab;
  }
  new MutationObserver(sync).observe(document.querySelector(".rail .tabs"), { subtree: true, attributes: true, attributeFilter: ["class"] });
  $("menuBtn").onclick = () => menu(true);
  $("menuClose").onclick = () => menu(false);
  document.querySelector(".rail").addEventListener("click", (e) => { if (e.target.closest(".tab,#logoutBtn")) menu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") menu(false); });
  sync();

  /* ---------- in / out, last 14 days ---------- */
  function flow(d) {
    const days = [], by = {};
    for (let i = 13; i >= 0; i--) { const t = new Date(); t.setDate(t.getDate() - i); days.push(t); }
    d.activity.forEach((a) => { (by[a.date] = by[a.date] || {})[a.direction] = Number(a.pallets) || 0; });
    const rows = days.map((t) => { const b = by[isoLocal(t)] || {}; return { t, i: b.Inbound || 0, o: b.Outbound || 0 }; });
    const max = Math.max(1, ...rows.map((r) => Math.max(r.i, r.o)));
    const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
    const bar = (v) => (v ? `<i style="height:${Math.max(2, v / max * 100).toFixed(1)}%"></i>` : "");
    $("dashActivity").innerHTML = `
      <div class="flow-key"><span><i></i><strong>${num(sum("i"))}</strong>in</span><span class="o"><i></i><strong>${num(sum("o"))}</strong>out</span></div>
      <div class="flow" role="img" aria-label="Pallets in and out, last 14 days: ${sum("i")} in, ${sum("o")} out">${rows.map((r) =>
        `<div title="${r.t.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}: ${num(r.i)} in, ${num(r.o)} out"><span class="u">${bar(r.i)}</span><span class="d">${bar(r.o)}</span></div>`).join("")}</div>
      <div class="flow-x">${rows.map((r) => `<span>${r.t.getMonth() + 1}/${r.t.getDate()}</span>`).join("")}</div>`;
  }

  /* ---------- age: each row opens those pallets ---------- */
  const AGE_Q = { "0-30 days": "age<31", "31-90 days": "age>30 age<91", "91-180 days": "age>90 age<181", "181-365 days": "age>180 age<366", "Over 1 year": "age>365" };
  function aging(d) {
    const max = Math.max(1, ...d.aging.map((a) => a.pallets));
    $("dashAging").innerHTML = d.aging.map((a) => `<button type="button" class="age-row${a.bucket === "Over 1 year" ? " old" : ""}" data-age="${esc(AGE_Q[a.bucket] || "")}" title="Show these pallets">
      <span>${esc(a.bucket)}</span><span class="t"><i style="width:${(a.pallets / max * 100).toFixed(1)}%"></i></span><b>${num(a.pallets)}</b></button>`).join("");
  }
  $("dashAging").addEventListener("click", (e) => { const b = e.target.closest("[data-age]"); if (b && b.dataset.age) runSearch(b.dataset.age); });

  /* ---------- every bay ---------- */
  const level = (p) => (p <= 5 ? 1 : p <= 10 ? 2 : p <= 20 ? 3 : 4);
  function bays(d) {
    const groups = new Map(), named = [];
    d.bays.forEach((b) => {
      const m = /^(RACKT|TRANE)(\d+)$/.exec(b.bay);
      if (!m) { named.push({ ...b, label: b.bay.replace(/^_/, "") }); return; }
      const n = Number(m[2]), h = Math.floor(n / 100), key = m[1] + h;
      if (!groups.has(key)) groups.set(key, { o: (m[1] === "RACKT" ? 0 : 1000) + h, name: (m[1] === "RACKT" ? "Rack" : "Trane") + (h ? ` ${h}00s` : " 1–99"), list: [] });
      groups.get(key).list.push({ ...b, label: String(n), n });
    });
    const sq = (b) => `<button type="button" class="bq l${level(b.pallets)}" data-bay="${esc(b.bay)}" data-p="${b.pallets}" data-i="${b.items}" data-q="${b.qty}" aria-label="Bay ${esc(b.bay)}, ${plural(b.pallets, "pallet")}">${esc(b.label)}</button>`;
    const row = (name, list, cls) => `<div class="bay-row ${cls || ""}"><div>${esc(name)}<small>${plural(list.length, "bay")}, ${plural(list.reduce((a, b) => a + b.pallets, 0), "pallet")}</small></div><div class="bay-sq">${list.map(sq).join("")}</div></div>`;
    $("dashBays").innerHTML = [...groups.values()].sort((a, b) => a.o - b.o).map((g) => row(g.name, g.list.sort((a, b) => a.n - b.n))).join("")
      + (named.length ? row("Staging and other", named, "named") : "");
    $("bayCount").textContent = `${plural(d.total_bays, "bay")} in use. Each square is one bay; select it to see what's inside.`;
  }
  const tip = (e) => {
    const b = e.target.closest("[data-bay]"); if (!b) return;
    $("bayTip").innerHTML = `<strong>${esc(b.dataset.bay)}</strong>: ${plural(b.dataset.p, "pallet")}, ${plural(b.dataset.i, "part number")}, ${num(b.dataset.q)} pieces`;
  };
  $("dashBays").addEventListener("mouseover", tip);
  $("dashBays").addEventListener("focusin", tip);
  $("dashBays").addEventListener("click", (e) => { const b = e.target.closest("[data-bay]"); if (b) runSearch("bay:" + quoteIfNeeded(b.dataset.bay)); });

  /* ---------- count accuracy against the 98% target: every completed count this year, weighted by pallets ---------- */
  let accAt = 0;
  async function accuracy() {
    if (Date.now() - accAt < 5 * 60000) return; accAt = Date.now();
    const host = $("accBody");
    try {
      const done = (await api("cc_list", { which: "closed" })).counts.filter((c) => c.status === "closed" && c.stats && Number(c.stats.expected_pallets) > 0 && c.stats.pallet_accuracy != null);
      if (!done.length) {
        host.innerHTML = `<div class="acc-num wait">No completed counts yet</div>${scale(null)}<p>Weekly counts are measured against a ${TARGET}% target.</p>`;
        return;
      }
      const exp = done.reduce((a, c) => a + Number(c.stats.expected_pallets), 0);
      const ok = done.reduce((a, c) => a + Number(c.stats.expected_pallets) * Number(c.stats.pallet_accuracy) / 100, 0);
      const pct = Math.floor(ok / exp * 1000) / 10;      // rounded down, so 97.96 never reads as 98
      host.innerHTML = `<div class="acc-num">${pct}%</div>${scale(pct)}<p>${plural(exp, "pallet")} checked in ${plural(done.length, "completed count")}, last 12 months.</p>`;
    } catch { accAt = 0; host.innerHTML = `<div class="acc-num wait">Accuracy isn't available right now</div>`; }
  }
  const pos = (v) => Math.max(0, Math.min(100, (v - 90) * 10));
  const scale = (v) => `<div class="acc-scale"><i style="width:${v === null ? 0 : pos(v)}%"></i><b style="left:${pos(TARGET)}%"></b><span style="left:${pos(TARGET)}%">${TARGET}% target</span></div>`;
  $("accGo").onclick = () => showTab("counts");

  function render(d) {
    flow(d); aging(d); bays(d);
    $("cardOrigins").hidden = $("cardAreas").hidden = true;     // Trane's feed carries no useful origin or area
    const w = d.locations.map((l) => l.label.replace(/\s*\(.*\)$/, ""));
    $("leadWhere").textContent = w.length ? `On hand at ${w.join(" and ")}, Fort Smith` : "On hand";
    $("leadAcc").hidden = !window.App.S.features.cycle_counts;
    if (!$("leadAcc").hidden) accuracy();
  }
  window.TraneLook = { render };
})();
