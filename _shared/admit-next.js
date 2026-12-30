/* следующий шаг допуска и срок ожидания берутся из досье: те же слова, что на странице «Подключение» */
(function () {
  function set(n, t) { if (n.textContent !== t) n.textContent = t; }
  function render() {
    var L = window.HBLive;
    if (!L) return;
    function g(u, f) { var v = L.get("puser:" + u, f); return v == null ? "" : String(v); }
    document.querySelectorAll("[data-next]").forEach(function (n) {
      var u = n.getAttribute("data-next"), line = n.nextElementSibling, cell = n.parentNode;
      if (!u || !g(u, "stepsLeft")) { set(n, "Кабинет не активирован"); if (line) set(line, "Кандидат: напоминает отдел"); return; }
      var left = g(u, "leftA"), who = g(u, "kind") === "denied" ? "Дело закрыто, открыть снова: комплаенс" : g(u, "decision") === "escalated" ? "Старший комплаенс: принять решение" :
        g(u, "stepsLeft") === "0" ? "Ничего, клиентов получает" : /^личность/.test(left) ? "Кандидат: личность и документы" : /^документы/.test(left) ? "Кандидат: прислать документы" :
        /^обучение/.test(left) ? "Кандидат: пройти обучение" : /^список/.test(left) ? "Администратор: внести в список" : "Администратор: проверить допуск";
      set(n, who);
      var m = /^(\d\d)\.(\d\d)\.(\d{4})/.exec(g(u, "decidedAt")), days = m ? Math.round((Date.UTC(2026, 11, 14) - Date.UTC(+m[3], m[2] - 1, +m[1])) / 864e5) : 0;
      var all = [left, g(u, "leftB")].filter(Boolean).join(", ");
      set(line, (all && g(u, "stepsLeft") !== "0" ? "Осталось: " + all + ". " : "") + "Ждёт " + days + " дн. при норме 7");
      line.style.color = days > 7 ? "var(--err, #b3132e)" : "";
    });
  }
  document.addEventListener("hb-live-ready", render);
  document.addEventListener("hb-live-applied", render);
})();
