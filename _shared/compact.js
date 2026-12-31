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
  /* переключатель вида, который стоит один в строке над фильтрами: в ту же строку, первым после поиска */
  function viewSwitch() {
    if (document.body.getAttribute("data-section") === "zayavki") return; /* в «Заявках» переключатель вида с подписями остаётся справа */
    all(".admapp__bar").forEach(function (b) {
      var seg = b.children.length === 1 && b.firstElementChild.matches(".seg") && b.firstElementChild;
      var bar = seg && scopeOf(b, ".hblbar"), row = bar && bar.querySelector(".hblbar__row");
      if (row) { seg.classList.add("seg--ic"); all("button", seg).forEach(function (x) { x.title = x.textContent.trim(); }); row.insertBefore(seg, row.firstChild); b.hidden = true; }
    });
  }
  function active(x) { return x.classList.contains("cs") ? on(x) : !!x.querySelector("input:checked"); }
  function wraps(row) {
    var mids = all(":scope > *", row).filter(function (x) { return x.getClientRects().length; }).map(function (x) { var r = x.getBoundingClientRect(); return r.top + r.height / 2; });
    return mids.length > 1 && Math.max.apply(null, mids) - Math.min.apply(null, mids) > 20;
  }
  window.addEventListener("resize", function () { soon(); });
  function run() {
    top(); tiles(); single(); resets(); viewSwitch();
    all(".hblbar").forEach(function (bar) {
      var row = bar.querySelector(".hblbar__row");
      if (!row) return;
      var box = bar.querySelector("[data-cols-for]:not([data-auto])") || scopeOf(bar, "[data-cols-for]:not([data-auto])");
      if (box && box.parentElement !== row) row.appendChild(box);
      var list = all(":scope > .cs, :scope > .check", row).filter(function (x) { return !x.hidden && !x.classList.contains("is-live-off"); });
      var max = row.querySelector(":scope > .period") ? 2 : box ? 3 : 4;
      var prime = document.body.getAttribute("data-section") === "zayavki" ? ["status", "partner", "sourcer.name", "source", "country"] : PRIME;
      var rank = function (x) { var i = prime.indexOf(x.getAttribute("data-l-field")); return i < 0 ? prime.length : i; };
      /* «Заявки» (как на проде): редкие фильтры помечены data-more, остальные всегда в строке */
      var fixed = !!row.querySelector(":scope > [data-more]");
      /* списки «Заявок» как на проде: главные фильтры переносятся по строкам, под кнопкой только редкие */
      var zay = /^(sorting|unc|b2c|b2b|cold|cl|media|closer)-list$/.test(bar.getAttribute("data-for") || "");
      var main = fixed ? list.filter(function (x) { return !x.hasAttribute("data-more"); }) : list.slice().sort(function (a, b) { return rank(a) - rank(b); }).slice(0, list.length > max + 1 ? max : list.length);
      if (innerWidth < 768 && !zay) main = []; /* на телефоне в строке только поиск, все фильтры под «Ещё фильтры» */
      var chips = !!scopeOf(bar, "[data-views]"), hidden = 0;
      /* пересчёт только когда изменилось то, от чего он зависит: иначе снятие и возврат is-more будят columns.js без конца */
      var sig = [row.clientWidth, innerWidth, bar.classList.contains("is-all")].concat(all(":scope > *", row).map(function (x) { return x.matches("[data-more-filters]") ? "" : x.hidden + ":" + x.classList.contains("is-live-off") + ":" + x.textContent + ":" + active(x); })).join("|");
      if (row.__sig === sig && row.querySelector(":scope > [data-more-filters]")) return;
      row.__sig = sig;
      list.forEach(function (x) {
        var more = main.indexOf(x) < 0 && !(!chips && (x.classList.contains("cs") ? (x.hasAttribute("data-l-field") || x.hasAttribute("data-l-period") || x.hasAttribute("data-l-text")) && on(x) : x.querySelector("input:checked")));
        if (main.indexOf(x) < 0) hidden++;
        if (x.classList.contains("is-more") !== more) x.classList.toggle("is-more", more);
      });
      var btn = row.querySelector(":scope > [data-more-filters]");
      if (!hidden && (zay || !(innerWidth >= 1280 && !bar.classList.contains("is-all") && wraps(row)))) { if (btn) btn.remove(); return; }
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button"; btn.className = "btn btn--quiet"; btn.setAttribute("data-more-filters", ""); btn.setAttribute("data-hb-proxy", "");
        btn.setAttribute("aria-expanded", "false");
        row.insertBefore(btn, (zay && row.querySelector(":scope > [data-more]")) || row.querySelector(":scope > .hblbar__reset"));
        btn.addEventListener("click", function () { var open = bar.classList.toggle("is-all"); btn.setAttribute("aria-expanded", open); run(); });
      }
      /* фильтры в одну строку: не помещаются - последние невключённые уходят под «Ещё фильтры» */
      if (!zay && innerWidth >= 768 && !bar.classList.contains("is-all")) main.slice().reverse().forEach(function (x) {
        if (x.classList.contains("is-more") || active(x) || !wraps(row)) return;
        x.classList.add("is-more"); hidden++;
      });
      if (!hidden) { btn.remove(); return; }
      var text = fixed ? "Ещё фильтры" : bar.classList.contains("is-all") ? "Свернуть фильтры" : "Ещё фильтры (" + hidden + ")";
      if (btn.textContent !== text) btn.textContent = text;
    });
  }
  /* [data-top]: главная кнопка страницы с пояснением встаёт справа от заголовка, пояснение уходит в подсказку; на телефоне всё на месте */
  /* первая строка страницы, где только кнопки: действия страницы всегда справа от заголовка */
  function autoTop() {
    var page = document.querySelector(".kab__page");
    if (!page || page.hasAttribute("data-auto-top")) return;
    page.setAttribute("data-auto-top", "");
    var row = all(":scope > .row--gap", page).filter(function (r) { return Array.prototype.indexOf.call(page.children, r) < 5; })[0];
    if (!row || row.hasAttribute("data-top") || !row.querySelector(".btn, .fresh")) return;
    if (all(":scope > *", row).every(function (x) { return x.matches(".btn, .hbmenu, .note, .infotip, .fresh"); })) row.setAttribute("data-top", "");
  }
  function top() {
    autoTop();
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
  /* ряд подразделов из одной кнопки ничего не переключает: скрыт. Второй подраздел (новый или открытый ролью) возвращает ряд */
  function single() {
    all(".admapp__bar > .fpills").forEach(function (f) {
      var n = all(":scope > .pill", f).filter(function (p) { return !p.hidden && getComputedStyle(p).display !== "none"; }).length;
      var off = n < 2;
      if (f.hidden !== off) f.hidden = off;
      var bar = f.parentElement, empty = off && bar.children.length === 1;
      if (bar.hidden !== empty) bar.hidden = empty;
    });
  }
  /* «Сбросить» и «Снять все» делают одно и то же: где есть строка «Отобрано», остаётся только она */
  function resets() {
    all(".hblbar").forEach(function (b) { b.classList.toggle("has-chips", !!scopeOf(b, "[data-views]")); });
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
