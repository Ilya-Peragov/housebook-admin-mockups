/* Отчёт «Источники» (HBR-500, К5): ячейка, строка или колонка таблицы открывает список заявок за выбранный период.
   Поимённо только заявки из данных демо, у которых совпадают источник, дата, партнёр и статус колонки; остальные из числа в ячейке названы одной строкой. */
(function () {
  var COLS = { total: "Всего заявок", work: "В работе", dep: "Депозит", won: "Покупка" }, KEYS = ["total", "work", "dep", "won"];
  var STATUSES = { work: /^(qualification|in-work|selection|showing)$/, dep: /^booking$/, won: /^(deal|won)$/ };
  var ST = { "new": "Новая", unclassified: "Неразобранная", qualification: "Квалификация", "in-work": "В работе", selection: "Подбор", showing: "Показ", booking: "Бронь", deal: "Покупка", won: "Покупка закрыта", paused: "Пауза", lost: "Потеряна", spam: "Спам" };
  var CARD = /^(admin|fin|rpo|mpo|rm|mar|mi)$/, NAMES = /^(admin|fin|rpo|mpo|rm|mi)$/;
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function num(el) { return parseInt(el.textContent.replace(/\D/g, ""), 10) || 0; }
  function day(s) { var m = /(\d\d)\.(\d\d)\.(\d{4})/.exec(s || ""); return m ? Date.UTC(+m[3], m[2] - 1, +m[1]) : NaN; }
  function field(e, f) { var v = window.HBLive.get(e, f); return v && v !== "-" ? String(v) : ""; }
  /* границы периода: даты из полей отчёта; неделя, квартал и год отсчитываются от конечной даты */
  function range(period) {
    var d = Array.prototype.map.call(document.querySelectorAll("input"), function (i) { return day(i.value); }).filter(function (x) { return !isNaN(x); });
    var to = d[1] || Date.UTC(2026, 11, 14), days = { "Неделя": 7, "Квартал": 90, "Год": 365 }[period];
    return [days ? to - (days - 1) * 864e5 : d[0] || to - 29 * 864e5, to];
  }
  /* источник заявки в данных уточняется после двоеточия или тире: «Instagram: история», «Facebook Ads - Dubai Q4» */
  function from(sources, v) {
    if (v === "Реклама Facebook") v = "Facebook Ads";
    return sources.some(function (n) { return v === n || v.indexOf(n + ":") === 0 || v.indexOf(n + " -") === 0; });
  }
  function match(sources, col, period) {
    var S = window.HBLIVE_DATA.seed, r = range(period), partner = field("ovp:ist", "partner");
    return Object.keys(S).filter(function (k) {
      if (!/^(req|app|prj):/.test(k) || S[k].exists === "0" || !S[S[k].client]) return false;
      var at = day(field(k, "created")), p = field(k, "partner");
      if (!from(sources, field(k, "source")) || !(at >= r[0] && at <= r[1])) return false;
      if (STATUSES[col] && !STATUSES[col].test(field(k, "status"))) return false;
      return !partner || partner === "Все партнёры" || (p !== "" && field(p, "name") === partner);
    }).map(function (k) {
      var n = k.slice(k.indexOf(":") + 1);
      return { id: k, num: field(k, "hb") || n, client: S[S[k].client].name, source: field(k, "source"), date: field(k, "created").slice(0, 10), status: ST[field(k, "status")] || field(k, "status"),
        href: (k.indexOf("req:") === 0 ? "22-zayavki-card-request.html" : "23-zayavki-card-cs.html") + "?card=" + k };
    });
  }
  function row(a) {
    var role = "admin";
    try { role = localStorage.getItem("hbmock-role") || "admin"; } catch (e) { console.warn("не прочитана роль демо", e); }
    /* имя клиента и переход в заявку только тем ролям, кому эти страницы открыты и так */
    var id = CARD.test(role) ? "<a href=\"" + esc(a.href) + "\" data-card=\"" + esc(a.id) + "\">" + esc(a.num) + "</a>" : esc(a.num);
    return "<tr>" + [["Заявка", id], ["Клиент", esc(NAMES.test(role) ? a.client : "Скрыто для роли")], ["Источник", esc(a.source)], ["Дата", esc(a.date)], ["Статус", esc(a.status)]].map(function (c) {
      return "<td data-label=\"" + c[0] + "\">" + c[1] + "</td>"; }).join("") + "</tr>";
  }
  function open(title, count, sources, col, opener) {
    var d = document.getElementById("ks-src");
    if (!d) {
      var box = document.createElement("div");
      box.innerHTML = '<hb-drawer id="ks-src" title="Заявки источника" width="760"><div class="stack stack--s">' +
        '<table class="tbl tbl--stack"><thead><tr><th>Заявка</th><th>Клиент</th><th>Источник</th><th>Дата</th><th>Статус</th></tr></thead><tbody></tbody></table>' +
        '<p class="note" data-ks-rest></p></div></hb-drawer>';
      document.body.appendChild(box);
      d = document.getElementById("ks-src");
    }
    var period = field("ovp:ist", "period"), list = match(sources, col, period).slice(0, count), rest = count - list.length;
    d.querySelector(".modal__head h2, .drawer__head h2, h2").textContent = title + (period ? " · " + period : "") + ": " + count;
    d.querySelector("tbody").innerHTML = list.map(row).join("");
    d.querySelector("table").hidden = !list.length;
    var p = d.querySelector("[data-ks-rest]");
    p.textContent = !list.length ? "Таких заявок за период в макете нет." : rest ? "Показаны заявки макета: " + list.length + " из " + count + "." : "";
    window.HB.open(d, opener);
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var all = t.closest("[data-ks-col]");
    if (all) {
      var tbl = all.closest("hb-panel, .panel, section").querySelector('[id^="src-table"]'), i = KEYS.indexOf(all.getAttribute("data-ks-col")) + 1, sum = 0;
      tbl.querySelectorAll(":scope > .hbct__row").forEach(function (r) { var c = r.querySelectorAll(":scope > .hbct__c")[i]; if (c && !/^Всего/.test(r.textContent)) sum += num(c); });
      var col2 = all.getAttribute("data-ks-col");
      open("Все источники, " + COLS[col2].toLowerCase(), sum, names(tbl), col2, all);
      return;
    }
    var cell = t.closest('[id^="src-table"] > .hbct__row > .hbct__c');
    if (!cell) return;
    var row = cell.parentElement, cells = row.querySelectorAll(":scope > .hbct__c"), k = Array.prototype.indexOf.call(cells, cell);
    var col = k === 0 ? "total" : KEYS[Math.min(k, 4) - 1];
    var name = cells[0].textContent.trim();
    open(name + (col === "total" ? "" : ", " + COLS[col].toLowerCase()), num(cells[KEYS.indexOf(col) + 1]), /^Всего/.test(name) ? names(row.parentElement) : [name], col, cell);
  });
  function names(tbl) { return Array.prototype.map.call(tbl.querySelectorAll(".hbct__row > .hbct__c:first-child"), function (c) { return c.textContent.trim(); }); }
  /* под каждой таблицей: колонка целиком */
  function extras() {
    document.querySelectorAll('[id^="src-table"]').forEach(function (tbl) {
      if (tbl.nextElementSibling && tbl.nextElementSibling.hasAttribute("data-ks-cols")) return;
      var p = document.createElement("div"); p.className = "row--gap"; p.setAttribute("data-ks-cols", "");
      p.innerHTML = '<span class="note">Список заявок по колонке:</span>' + KEYS.map(function (k) { return '<button type="button" class="btn btn--s" data-ks-col="' + k + '">' + COLS[k] + "</button>"; }).join("");
      tbl.parentElement.insertBefore(p, tbl);
    });
  }
  document.addEventListener("hb-live-ready", extras);
  setTimeout(extras, 800);
})();
