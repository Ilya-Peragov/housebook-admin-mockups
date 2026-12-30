/* Выходы постов (Маркетинг: 60, 61, 63): окно «Опубликовать» и «Перенести», отключённый аккаунт.
   Действие окна собирается перед отправкой из выбранных аккаунтов и времени; дальше его выполняет live.js. */
(function () {
  var NOW = new Date(2026, 11, 14, 12, 0), LAST = new Date(2027, 1, 12, 23, 59);
  var THAI = "Telegram, Housebook Thai";
  function get(e, f) { return window.HBLive ? window.HBLive.get(e, f) : ""; }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function dmy(d) { return two(d.getDate()) + "." + two(d.getMonth() + 1) + "." + d.getFullYear(); }
  function dayOf(d) { var n = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(2026, 11, 14)) / 86400000); return n <= 0 ? "today" : n === 1 ? "tomorrow" : "later"; }
  /* дата и время из полей окна; null - не заполнено, прошло или дальше 60 суток */
  function when(dlg) {
    var i = dlg.querySelector('input[id$="-d"]'), t = dlg.querySelector('input[id$="-t"]');
    var a = i && /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(i.value.trim()), b = t && /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(t.value.trim());
    if (!a || !b) return null;
    var d = new Date(+a[3], a[2] - 1, +a[1], +b[1], +b[2]);
    return d > NOW && d <= LAST && d.getDate() === +a[1] ? d : null;
  }
  function later(dlg) { var r = dlg.querySelector('input[type="radio"]:checked'); return !!r && r.value === "later"; }
  function picked(dlg) { return Array.prototype.map.call(dlg.querySelectorAll('.cs__opt[aria-selected="true"]'), function (o) { return o.getAttribute("data-value"); }); }
  function atText(d) { return "выход " + dmy(d) + " в " + two(d.getHours()) + ":" + two(d.getMinutes()); }
  function fields(d, isNow) {
    return "; $.pub=" + (isNow ? "sending" : "planned") + "; $.label=" + (isNow ? "Публикация отправляется" : "Публикация запланирована") +
      "; $.outDay=" + (isNow ? "today" : dayOf(d)) + "; $.outDate=" + two(d.getDate()) + "." + two(d.getMonth() + 1) + "; $.outAt=" + two(d.getHours()) + ":" + two(d.getMinutes()) + "; $.changed=Сегодня";
  }
  /* отключённый аккаунт погашен, пока его не подключили заново */
  function accounts(dlg) {
    var down = get("mkacct:a4", "status") === "reconnect";
    dlg.querySelectorAll('.cs__opt[data-value="' + THAI + '"]').forEach(function (o) {
      if (down) { o.setAttribute("aria-disabled", "true"); o.setAttribute("aria-selected", "false"); } else o.removeAttribute("aria-disabled");
    });
    dlg.querySelectorAll("[data-pub-down]").forEach(function (n) { n.hidden = !down; });
  }
  function refresh(dlg) {
    if (dlg.id === "resched") return;
    accounts(dlg);
    var box = dlg.querySelector("[data-pub-at]"), btn = dlg.querySelector('button[type="submit"]'), l = later(dlg), d = l && when(dlg);
    if (box) box.hidden = !l;
    var text = !l ? "Опубликовать сейчас" : d ? "Поставить на " + two(d.getDate()) + "." + two(d.getMonth() + 1) + ", " + two(d.getHours()) + ":" + two(d.getMinutes()) : "Поставить на дату";
    if (btn && btn.textContent !== text) btn.textContent = text;
  }
  function soon(e) {
    var dlg = e.target.closest && e.target.closest("dialog[data-pub-modal]");
    if (dlg) setTimeout(function () { refresh(dlg); }, 0);
    else if (e.target.closest && e.target.closest("[data-open^='release'], [data-next-pub]")) setTimeout(function () { document.querySelectorAll("dialog[data-pub-modal][open]").forEach(refresh); }, 0);
  }
  ["click", "input", "change", "keyup", "hb-change"].forEach(function (n) { document.addEventListener(n, soon); });
  window.addEventListener("submit", function (e) {
    var dlg = e.target.closest && e.target.closest("dialog[data-pub-modal], dialog#resched");
    if (!dlg) return;
    var move = dlg.id === "resched", isNow = !move && !later(dlg), d = isNow ? new Date(NOW.getTime() + 120000) : when(dlg);
    if (!d) {
      e.preventDefault(); e.stopImmediatePropagation();
      window.HBLive.toast("Укажите дату и время: не раньше, чем сейчас, и не дальше 60 суток", "info");
      return;
    }
    if (move) {
      var old = get(dlg.getAttribute("data-live-ctx"), "line").replace(/, (выход .*|сейчас)$/, "");
      dlg.setAttribute("data-act", "$.line=" + old + ", " + atText(d) + fields(d, false) + "; log:$|publish|calendar|sys|Публикация перенесена|Новый срок: " + atText(d) + "; toast:Перенесено: " + atText(d));
      return;
    }
    var acc = picked(dlg);
    if (!acc.length) return; /* отметит поле само действие (need:) */
    var chan = [], lang = [];
    acc.forEach(function (a) {
      var c = a.split(/,? /)[0], l = a === THAI ? "английский" : "русский";
      if (chan.indexOf(c) < 0) chan.push(c);
      if (lang.indexOf(l) < 0) lang.push(l);
    });
    var line = chan.join(", ") + ", " + lang.join(" и ") + ", " + (isNow ? "сейчас" : atText(d));
    var need = "need:#" + dlg.querySelector('[aria-haspopup="listbox"]').id;
    dlg.setAttribute("data-act", need + fields(d, isNow) + "; $.line=" + line + "; $.where=" + acc.join("; ").replace(/; /g, " и ") + "; $.route=" + (acc.indexOf(THAI) >= 0 ? "thai" : "auto") +
      "; log:$|publish|send|in|" + (isNow ? "Публикация поставлена в очередь" : "Публикация запланирована") + "|" + line +
      "; toast:" + (isNow ? "Публикация поставлена в очередь, она в «Отправляются»" : "Запланировано: " + atText(d)) + "; undo");
  }, true);
  /* 60: пустой «Выходит сегодня» называет ближайший выход */
  function emptyToday() {
    var p = document.querySelector("[data-today-none]");
    if (!p) return;
    var tbl = document.getElementById("today-out");
    var any = Array.prototype.some.call(tbl.querySelectorAll(".hbct__row[data-ent]"), function (r) { return r.getClientRects().length > 0; });
    tbl.hidden = !any; p.hidden = any;
    if (any) return;
    var next = null;
    Array.prototype.forEach.call(document.querySelectorAll("[data-today-next]"), function (n) {
      var e = n.getAttribute("data-today-next"), day = get(e, "outDay"), date = String(get(e, "outDate") || "");
      if ((day !== "tomorrow" && day !== "later") || get(e, "pub") === "done") return;
      var key = date.split(".").reverse().join("") + get(e, "outAt");
      if (!next || key < next.key) next = { key: key, text: date + " в " + get(e, "outAt") + ", «" + get(e, "title") + "»" };
    });
    var text = "Сегодня ничего не выходит" + (next ? ", ближайший выход: " + next.text + "." : ". Ближайшие даты - в плане.");
    if (p.textContent !== text) p.textContent = text;
  }
  if (document.querySelector("[data-today-none]")) document.addEventListener("hb-live-ready", function () { emptyToday(); setInterval(emptyToday, 700); });
  if (location.hash === "#show-send") document.addEventListener("hb-live-ready", function () { var t = document.querySelector('[role="tab"][aria-controls="pub-send"]'); if (t) t.click(); });
})();
