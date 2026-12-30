/* «Распределение»: партнёр с отсутствием или выходным на сегодня не получает заявки (HBR-269, Ирина). График берётся из карточки партнёра. */
(function () {
  var IDS = ["usr_8f21c4", "usr_3a97d0", "usr_52b6e8"];
  var DAY = 1, DATE = 1214; /* сегодня демо: понедельник, 14.12 */
  function why(e) {
    var off = window.HBLive.get(e, "off"), m = /(\d\d)\.(\d\d)-(\d\d)\.(\d\d)/.exec(off || "");
    if (m && Number(m[2] + m[1]) <= DATE && DATE <= Number(m[4] + m[3])) return off;
    if (window.HBLive.get(e, "days") === "Вт-Сб" && DAY === 1) return "выходной: график Вт-Сб";
    return "";
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function render() {
    var box = document.getElementById("ro-sched");
    if (!box || !window.HBLive) return;
    var next = "";
    var ids = IDS.slice();
    if (window.HBLive.get("puser:new30", "exists") === "1" && window.HBLive.get("puser:new30", "queue") === "1") ids.push("new30");
    var rows = ids.map(function (u) {
      var e = "puser:" + u, name = window.HBLive.get(e, "name"), off = why(e);
      if (!off && !next) next = name;
      return '<tr><td data-label="Партнёр">' + esc(name) + '</td><td data-label="Страна">' + esc(window.HBLive.get(e, "country")) + '</td><td data-label="Заявки">' +
        (off ? '<span class="badge badge--warn badge--txt">не получает заявки</span>' : '<span class="badge badge--ok badge--txt">получает</span>') +
        '</td><td data-label="Почему">' + esc(off || "-") + "</td></tr>";
    }).join("");
    var html = '<p class="note">Следующий в очереди демо: <b>' + esc(next || "никто") + '</b></p><table class="tbl tbl--stack"><thead><tr><th>Партнёр</th><th>Страна</th><th>Заявки</th><th>Почему</th></tr></thead><tbody>' + rows + "</tbody></table>";
    if (box.__html !== html) { box.__html = html; box.innerHTML = html; }
  }
  ["hb-live-ready", "hb-live-applied"].forEach(function (n) { document.addEventListener(n, function () { setTimeout(render, 50); }); });
})();
