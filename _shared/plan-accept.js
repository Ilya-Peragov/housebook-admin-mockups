/* Принятие плана недели (62): в сборку идут только новые пункты, сумма и остаток потолка видны до нажатия (HBR-501 №39, №68) */
(function () {
  "use strict";
  var ONE = 3.4, SPENT = 412.30, HELD = 38.50; /* оценка сборки одного материала и расход месяца, как на странице 71 */
  var IDS = ["p1", "p2", "p3", "p5"];
  function get(e, f) { return String(HBLive.get(e, f) || ""); }
  function usd(v) { return v.toFixed(2).replace(".", ",") + " USD"; }
  function plural(n, a, b, c) { var m = n % 100, k = n % 10; return m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c; }
  function calc() {
    var live = IDS.filter(function (i) { return get("mkplan:" + i, "exists") !== "0"; });
    var fresh = live.filter(function (i) { return ["", "new", "-"].indexOf(get("mkplan:" + i, "dup")) >= 0; });
    var cap = parseFloat(get("mkcfg:spend", "cap").replace(/\s/g, "").replace(",", ".")) || 0;
    var left = Math.max(0, cap - SPENT - HELD);
    var fit = Math.min(fresh.length, Math.floor((left + 1e-9) / ONE));
    return { live: live, fresh: fresh, build: fresh.slice(0, fit), over: fresh.slice(fit), left: left, cap: cap };
  }
  function title(i) { return get("mkplan:" + i, "title"); }
  function line(box, tag, text) { var x = document.createElement(tag); x.textContent = text; box.appendChild(x); }
  function fill() {
    var c = calc(), d = document.getElementById("accept-build-confirm"), list = d.querySelector("[data-pa-list]"), skip = d.querySelector("[data-pa-skip]");
    list.textContent = ""; skip.textContent = "";
    c.fresh.forEach(function (i) { line(list, "li", "«" + title(i) + "»: до " + usd(ONE) + (c.over.indexOf(i) >= 0 ? ", не соберётся: не хватает потолка" : "")); });
    c.live.filter(function (i) { return c.fresh.indexOf(i) < 0; }).forEach(function (i) {
      line(skip, "p", "«" + title(i) + "» не входит: " + (get("mkplan:" + i, "dup") === "similar" ? "похож на существующий материал, выберите «Всё равно новый»." : "уже в работе."));
    });
    if (c.over.length) line(skip, "p", "Без сборки останутся: " + c.over.map(function (i) { return "«" + title(i) + "»"; }).join(", ") + ". Они создадутся на стадии «Идея».");
    var used = c.cap ? Math.min(100, Math.round((SPENT + HELD) / c.cap * 100)) : 100;
    d.querySelector("[data-pa-cap]").textContent = "Потолок месяца: уже занято " + used + "%, осталось " + usd(c.left) + " из " + usd(c.cap) + ".";
    var b = d.querySelector('[data-plan-accept="build"]');
    b.hidden = !c.build.length;
    b.textContent = "Собрать за " + usd(c.build.length * ONE);
  }
  function accept(mode, btn) {
    if (get("mkplan:cfg", "accepted") === "1") return HBLive.toast("План уже принят", "info");
    var c = calc(), ops = [];
    c.live.forEach(function (i) {
      if (c.fresh.indexOf(i) < 0) { if (get("mkplan:" + i, "dup") === "similar") ops.push("mkplan:" + i + ".dup=old", "mkplan:" + i + ".status=exists"); return; }
      ops.push("mkplan:" + i + ".status=accepted", "mat:plan-" + i + ".exists=1", "mat:plan-" + i + ".build=" + (mode === "build" && c.build.indexOf(i) >= 0 ? "building" : "none"));
    });
    var n = c.fresh.length, b = mode === "build" ? c.build.length : 0;
    var what = plural(n, "создан ", "создано ", "создано ") + n + " " + plural(n, "материал", "материала", "материалов") + (b ? ", сборка запущена: " + b : " без сборки");
    ops.push("mkplan:cfg.accepted=1", "mkplan:cfg.made=" + n,
      "log:mkplan:cfg|plan|check|in|План принят|" + what.charAt(0).toUpperCase() + what.slice(1), "toast:План принят: " + what, "undo");
    HBLive.run(ops.join("; "), btn);
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("button");
    if (!t || !window.HBLive) return;
    var op = t.getAttribute("data-open");
    if (op === "accept-build-confirm") setTimeout(fill, 30);
    if (op === "accept-plain-confirm") setTimeout(function () {
      var n = calc().fresh.length;
      document.querySelector("#accept-plain-confirm [data-pa-plain]").textContent = "Создастся " + n + " " + plural(n, "новый материал", "новых материала", "новых материалов") + " без платной сборки. То, что уже в работе, второй раз не создаётся.";
    }, 30);
    var mode = t.getAttribute("data-plan-accept");
    if (mode) { var dlg = t.closest("dialog"); accept(mode, t); if (dlg) HB.close(dlg); }
  });
})();
