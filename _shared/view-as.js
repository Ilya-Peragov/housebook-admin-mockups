/* «Посмотреть как партнёр» (решение владельца №2): кабинет человека только на просмотр, с полосой «Вы смотрите как ...».
   Кнопка: data-view-as="puser:..|agent:.." с data-act, который пишет вход в историю. В окне нет ни одного действия, кроме закрытия. */
(function () {
  var ST = { "new": "Новая", unclassified: "Неразобранная", qualification: "Квалификация", "in-work": "В работе", selection: "Подбор", showing: "Показ", booking: "Бронь", deal: "Покупка", won: "Покупка закрыта", paused: "Пауза", lost: "Потеряна", spam: "Спам" };
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function get(e, f) { var v = window.HBLive.get(e, f); return v && v !== "-" ? String(v) : ""; }
  function open(ent, opener) {
    var partner = ent.indexOf("puser:") === 0, S = window.HBLIVE_DATA.seed, company = partner ? get(ent, "company") : "";
    var rows = Object.keys(S).filter(function (k) {
      if (!/^(req|app|prj):/.test(k) || get(k, "exists") === "0" || !S[S[k].client]) return false;
      return partner ? !!company && get(k, "partner") === company : get(k, "sourcer") === ent;
    }).map(function (k) {
      return "<tr>" + [["Заявка", get(k, "hb") || k.slice(k.indexOf(":") + 1)], ["Клиент", S[S[k].client].name], ["Страна", get(k, "country")], ["Статус", ST[get(k, "status")] || get(k, "status")]].map(function (c) {
        return '<td data-label="' + c[0] + '">' + esc(c[1]) + "</td>"; }).join("") + "</tr>";
    });
    var d = document.getElementById("view-as");
    if (d) d.closest("[data-view-as-box]").remove();
    var box = document.createElement("div"); box.setAttribute("data-view-as-box", "");
    var role = partner ? "локальный партнёр" : "агент";
    box.innerHTML = '<hb-drawer id="view-as" title="Кабинет: ' + esc(get(ent, "name")) + '" width="760"><div class="stack">' +
      '<div class="notice notice--warn" role="status"><p class="notice__t">Вы смотрите как ' + esc(get(ent, "name")) + '</p><p>Только просмотр: ' + role + ' видит это в своём кабинете, изменить здесь ничего нельзя.</p></div>' +
      '<p class="eyebrow">Мои заявки: ' + rows.length + "</p>" + (rows.length ? '<table class="tbl tbl--stack"><thead><tr><th>Заявка</th><th>Клиент</th><th>Страна</th><th>Статус</th></tr></thead><tbody>' + rows.join("") + "</tbody></table>" : '<p class="note">Заявок пока нет.</p>') +
      "</div></hb-drawer>";
    document.body.appendChild(box);
    window.HB.open(document.getElementById("view-as"), opener);
  }
  window.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-view-as]");
    if (b) setTimeout(function () { open(b.getAttribute("data-view-as"), b); }, 50);
  }, true);
})();
