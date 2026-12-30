/* переход со «Сводки» сразу к неразобранному (HBR-269, Дарья): ?f=wait на «Партнёрах» и ?f=step на «Заявках на подключение» */
(function () {
  var f = (/[?&]go=(inbox|step)\b/.exec(location.search) || [])[1];
  if (!f) return;
  document.addEventListener("hb-live-ready", function () {
    setTimeout(function () {
      var list = document.getElementById(f === "inbox" ? "p-inbox" : "ra-list");
      if (!list) return;
      var panel = list.closest("section, .panel, .stack") || list;
      var note = document.createElement("p");
      note.className = "note"; note.id = "from-svodka";
      note.innerHTML = (f === "inbox" ? "Отбор: ждут ответа. " : "Отбор: ждут шага. ") + '<a href="' + location.pathname.split("/").pop() + '">Показать всё</a>';
      list.parentNode.insertBefore(note, list);
      if (f === "inbox") {
        Array.prototype.forEach.call(list.querySelectorAll(".hbct__row[data-ent]"), function (r) {
          if (window.HBLive.get(r.getAttribute("data-ent"), "state") !== "wait") r.style.display = "none";
        });
      } else {
        ["ra-await", "ra-rej"].forEach(function (id) {
          var t = document.getElementById(id), box = t && t.closest("section");
          if (box) box.style.display = "none";
        });
      }
      /* шапка списка остаётся на экране: прокрутка к самому блоку после отрисовки */
      setTimeout(function () { (f === "inbox" ? panel : note).scrollIntoView({ block: "start" }); }, 200);
    }, 200);
  });
})();
