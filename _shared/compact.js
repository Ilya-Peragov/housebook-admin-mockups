/* Компактный верх списка. Подключается из mock.js на странице с панелью фильтров (.hblbar).
   Поиск и главные фильтры (срок, ответственный, страна, статус, дальше по порядку) в одной строке, остальные за «Ещё фильтры (N)»,
   «Колонки» в той же строке. Включённый фильтр не теряется: на странице с видами он виден чипом в «Отобрано», без видов остаётся в строке. */
(function () {
  "use strict";
  if (window.HBCompact) return;
  window.HBCompact = true;
  var PRIME = ["dueState", "owner", "country", "status"];
  function all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function on(cs) { var v = window.HB.selectValue(cs); return Array.isArray(v) ? v.length > 0 : v !== "" && v != null; }
  function scopeOf(bar, sel) {
    for (var p = bar.parentElement; p; p = p.parentElement) { var x = p.querySelector(sel); if (x) return x; if (p.localName === "section") return null; }
    return null;
  }
  function run() {
    top(); tiles();
    all(".hblbar").forEach(function (bar) {
      var row = bar.querySelector(".hblbar__row");
      if (!row) return;
      var box = bar.querySelector("[data-cols-for]") || scopeOf(bar, "[data-cols-for]");
      if (box && box.parentElement !== row) row.appendChild(box);
      var list = all(":scope > .cs, :scope > .check", row).filter(function (x) { return !x.hidden && !x.classList.contains("is-live-off"); });
      var max = box ? 3 : 4;
      var rank = function (x) { var i = PRIME.indexOf(x.getAttribute("data-l-field")); return i < 0 ? PRIME.length : i; };
      var main = list.slice().sort(function (a, b) { return rank(a) - rank(b); }).slice(0, list.length > max + 1 ? max : list.length);
      var chips = !!scopeOf(bar, "[data-views]"), hidden = 0;
      list.forEach(function (x) {
        var more = main.indexOf(x) < 0 && !(!chips && (x.classList.contains("cs") ? (x.hasAttribute("data-l-field") || x.hasAttribute("data-l-period") || x.hasAttribute("data-l-text")) && on(x) : x.querySelector("input:checked")));
        if (main.indexOf(x) < 0) hidden++;
        if (x.classList.contains("is-more") !== more) x.classList.toggle("is-more", more);
      });
      var btn = row.querySelector(":scope > [data-more-filters]");
      if (!hidden) { if (btn) btn.remove(); return; }
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button"; btn.className = "btn btn--quiet"; btn.setAttribute("data-more-filters", ""); btn.setAttribute("data-hb-proxy", "");
        btn.setAttribute("aria-expanded", "false");
        row.insertBefore(btn, row.querySelector(":scope > .hblbar__reset"));
        btn.addEventListener("click", function () { var open = bar.classList.toggle("is-all"); btn.setAttribute("aria-expanded", open); run(); });
      }
      var text = bar.classList.contains("is-all") ? "Свернуть фильтры" : "Ещё фильтры (" + hidden + ")";
      if (btn.textContent !== text) btn.textContent = text;
    });
  }
  /* [data-top]: главная кнопка страницы с пояснением встаёт справа от заголовка, пояснение уходит в подсказку; на телефоне всё на месте */
  function top() {
    var head = document.querySelector(".phead__row"), els = all("[data-top]:not([data-top-done])");
    if (innerWidth < 768 || !head || !els.length) return;
    var box = head.querySelector(":scope > .hbtop"), tips = [], tip;
    if (!box) { box = document.createElement("div"); box.className = "row--gap hbtop"; head.appendChild(box); }
    els.forEach(function (el) {
      el.setAttribute("data-top-done", "");
      (el.matches(".note") ? [el] : all(":scope > .note", el)).forEach(function (n) {
        var i = n.querySelector(".infotip"), t = n.textContent.trim();
        tips.push(t + (i ? " " + i.getAttribute("data-tip").trim() : ""));
        n.remove();
      });
      /* отдельная подсказка в той же строке сливается в общую: один значок вместо двух */
      all(":scope > .infotip", el).forEach(function (i) { tips.push(i.getAttribute("data-tip").trim()); i.remove(); });
      if (el.isConnected && !el.matches(".note")) box.appendChild(el);
    });
    if (tips.length) box.insertAdjacentHTML("beforeend", window.HB.tip(tips.join(" "), "Что на странице"));
  }
  /* плитки в две строки (подпись и число): пояснение под числом видно при наведении на плитку */
  function tiles() {
    all(".kpis[data-compact] .kpi").forEach(function (k) {
      var n = k.querySelector(".kpi__n");
      if (n && k.title !== n.textContent) k.title = n.textContent;
    });
  }
  var timer = 0;
  function soon() { clearTimeout(timer); timer = setTimeout(run, 80); }
  ["hb-change", "change", "click", "hb-live-ready"].forEach(function (n) { document.addEventListener(n, soon); });
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  soon();
})();
