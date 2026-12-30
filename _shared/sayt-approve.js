/* Статьи и одобрение администратора (HBR-501 №41): в «Историю» статья попадает только после одобрения, на Сводке видно, сколько ждёт */
(function () {
  "use strict";
  var IDS = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "new"];
  function get(e, f) { return String(HBLive.get(e, f) || ""); }
  function sync() {
    [["blog:a9", "sh:h8"], ["blog:a10", "sh:h9"]].forEach(function (p) {
      if (get(p[0], "status") !== "published" || get(p[1], "exists") === "1") return;
      HBLive.set(p[1], "exists", "1");
      var q = get(p[1], "sq");
      if (q) HBLive.set(q, "status", "published");
    });
    var old = Array.prototype.filter.call(document.querySelectorAll(".hbct__l2"), function (x) { return x.textContent.indexOf("старшая с ") === 0; })[0];
    if (!old) return;
    var days = IDS.map(function (i) { return "blog:" + i; }).filter(function (e) { return get(e, "exists") !== "0" && get(e, "status") === "pending"; })
      .map(function (e) { return get(e, "since"); }).filter(Boolean).sort();
    var box = old.closest(".hbct__row");
    if (box) box.hidden = !days.length;
    if (days.length) old.textContent = "старшая с " + days[0];
  }
  document.addEventListener("hb-live-ready", sync);
})();
