/* отчёт об активности партнёра в его карточке (HBR-269, Дарья): четыре числа за период, каждое открывает список той же длины. Всё из общих данных. */
(function () {
  var DAYS = { "Неделя": 7, "Месяц": 30, "Квартал": 90, "Всё время": 100000 };
  var TODAY = new Date(2026, 11, 14);
  var ST = { qualification: "Квалификация", "in-work": "В работе", selection: "Подбор", showing: "Показ", booking: "Бронь", deal: "Покупка", won: "Покупка закрыта", paused: "Пауза", lost: "Потеряна", "new": "Новая" };
  var period = {}, lists = {};
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function get(e, f) { var v = window.HBLive.get(e, f); return v && v !== "-" ? String(v) : ""; }
  function fresh(date, days) {
    var m = /(\d\d)\.(\d\d)\.(\d{4})/.exec(date);
    return days > 1000 || (!!m && (TODAY - new Date(Number(m[3]), m[2] - 1, Number(m[1]))) / 86400000 <= days);
  }
  function data(ent, days) {
    var S = window.HBLIVE_DATA.seed, keys = Object.keys(S), company = get(ent, "company"), agent = "agent:" + ent.slice(6), name = get(ent, "name");
    var apps = keys.filter(function (k) { return /^(app|prj):/.test(k) && get(k, "exists") !== "0" && fresh(get(k, "created"), days); });
    var mine = apps.filter(function (k) { return !!company && get(k, "partner") === company; });
    var row = function (k) {
      var c = S[k].client && S[S[k].client];
      return { href: "23-zayavki-card-cs.html?card=" + k, id: get(k, "hb") || k.slice(k.indexOf(":") + 1), who: c ? c.name : get(k, "clientName"), state: ST[get(k, "status")] || get(k, "status") };
    };
    return {
      "Привёл рефералов": keys.filter(function (k) { return /^agent:/.test(k) && get(k, "exists") !== "0" && get(k, "invited").indexOf(name) >= 0; }).map(function (k) { return { href: "37-agenty-list.html", id: get(k, "name"), who: "Агент", state: "" }; }),
      "Заявки как Sourcer": apps.filter(function (k) { return get(k, "sourcer") === agent; }).map(row),
      "Принял как Closer": mine.filter(function (k) { return get(k, "status") !== "new"; }).map(row),
      "Сделки": mine.filter(function (k) { return /^(deal|won)$/.test(get(k, "status")); }).map(row)
    };
  }
  function render() {
    if (!window.HBLive) return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-pr]"), function (box) {
      var ent = box.getAttribute("data-pr"), d = data(ent, DAYS[period[ent] || "Всё время"]);
      lists[ent] = d;
      var html = '<table class="tbl tbl--stack"><thead><tr><th>Что</th><th>Сколько</th></tr></thead><tbody>' + Object.keys(d).map(function (k) {
        return '<tr><td data-label="Что">' + k + '</td><td data-label="Сколько"><button type="button" class="btn btn--link btn--s" data-hb-proxy data-pr-open="' + k + '">' + d[k].length + "</button></td></tr>"; }).join("") + "</tbody></table>";
      if (box.__html !== html) { box.__html = html; box.innerHTML = html; }
    });
  }
  function open(ent, what, opener) {
    var l = lists[ent][what], old = document.getElementById("pr-list");
    if (old) old.closest("[data-pr-box]").remove();
    var w = document.createElement("div"); w.setAttribute("data-pr-box", "");
    w.innerHTML = '<hb-modal id="pr-list" title="' + esc(what) + '" size="m" stack>' + (l.length ? '<table class="tbl tbl--stack"><thead><tr><th>Запись</th><th>Кто</th><th>Статус</th></tr></thead><tbody>' + l.map(function (x) {
      return '<tr><td data-label="Запись"><a href="' + x.href + '">' + esc(x.id) + '</a></td><td data-label="Кто">' + esc(x.who) + '</td><td data-label="Статус">' + esc(x.state || "-") + "</td></tr>"; }).join("") + "</tbody></table>" : '<p class="note">Записей за период нет.</p>') + "</hb-modal>";
    document.body.appendChild(w);
    window.HB.open(document.getElementById("pr-list"), opener);
  }
  window.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-pr-open]");
    if (b) open(b.closest("[data-pr]").getAttribute("data-pr"), b.getAttribute("data-pr-open"), b);
  });
  document.addEventListener("hb-change", function (e) {
    var seg = e.target.closest && e.target.closest("[data-pr-period]");
    if (seg) { period[seg.getAttribute("data-pr-period")] = e.detail.value; render(); }
  });
  ["hb-live-ready", "hb-live-applied"].forEach(function (n) { document.addEventListener(n, function () { setTimeout(render, 60); }); });
})();
