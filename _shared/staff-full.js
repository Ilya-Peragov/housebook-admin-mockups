/* «Дать полный доступ» (80): что откроется именно этому человеку, причина и почта обязательны (HBR-501 №43) */
(function () {
  "use strict";
  var LABEL = { rpo: "руководителю партнёрского отдела", mpo: "менеджеру партнёрского отдела", fin: "финансисту", compl: "сотруднику комплаенса", utv: "утверждающему выплаты",
    rk: "руководителю контента", mk: "менеджеру контента", rm: "руководителю маркетинга", mar: "маркетологу", smm: "SMM-менеджеру", mi: "менеджеру интеграций", okk: "отделу контроля качества" };
  var NAME = { rpo: "Руководитель партнёрского отдела", mpo: "Менеджер партнёрского отдела", fin: "Финансист", compl: "Проверки и комплаенс", utv: "Утверждение выплат",
    rk: "Руководитель контента", mk: "Менеджер контента", rm: "Руководитель маркетинга", mar: "Маркетолог", smm: "SMM-менеджер", mi: "Менеджер интеграций", okk: "Отдел контроля качества (ОКК)" };
  var ent = "";
  function get(f) { return String(HBLive.get(ent, f) || ""); }
  function plural(n, a, b, c) { var m = n % 100, k = n % 10; return m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c; }
  /* перечень из того же меню, что и боковая панель: не расходится с правами */
  function opened(sub) {
    var total = 0, whole = [], part = [];
    HBShell.NAV.forEach(function (s) {
      var all = HBShell.openTabs(s, "admin"), mine = HBShell.openTabs(s, sub).map(function (t) { return t.id; });
      var extra = all.filter(function (t) { return mine.indexOf(t.id) < 0; });
      if (!extra.length) return;
      total += extra.length;
      if (!mine.length) whole.push(s.title); else part.push(s.title + " (" + extra.map(function (t) { return t.title; }).join(", ") + ")");
    });
    return { total: total, whole: whole, part: part };
  }
  function dlg() { return document.getElementById("st-full"); }
  function fill() {
    var d = dlg(), sub = get("subrole"), o = opened(sub);
    var h = d.querySelector(".modal__title, h2, h3");
    if (h) h.textContent = "Дать полный доступ: " + get("name") + "?";
    d.querySelector("[data-full-text]").textContent = get("name") + " получит всё, что закрыто " + (LABEL[sub] || "этой роли") + ": " + o.total + " " + plural(o.total, "вкладка", "вкладки", "вкладок") + "."
      + (sub === "rpo" ? " Плюс удаление и выгрузка за пределами своего отдела." : " Плюс удаление заявок.") + (sub === "utv" || sub === "fin" ? " Утверждать выплаты полный администратор не может." : "");
    var box = d.querySelector("[data-full-list]");
    box.textContent = "";
    [["Откроются разделы: ", o.whole], ["Добавятся вкладки: ", o.part]].forEach(function (x) {
      if (!x[1].length) return;
      var p = document.createElement("span"); p.className = "note"; p.style.display = "block"; p.textContent = x[0] + x[1].join("; ") + "."; box.appendChild(p);
    });
    d.querySelector("[data-full-mail]").textContent = get("email");
    d.querySelector("textarea").value = ""; d.querySelector("input").value = "";
    d.querySelector("[data-full-err]").hidden = true;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button");
    if (!b || !window.HBLive) return;
    if (b.getAttribute("data-open") === "st-full") setTimeout(function () { ent = dlg().getAttribute("data-live-ctx"); fill(); }, 40);
    if (!b.hasAttribute("data-full-ok")) return;
    var d = dlg(), why = d.querySelector("textarea").value.trim(), mail = d.querySelector("input").value.trim(), err = d.querySelector("[data-full-err]");
    var miss = !why ? "Напишите причину: без неё полный доступ не выдаётся." : mail.toLowerCase() !== get("email").toLowerCase() ? "Почта не совпадает с почтой сотрудника." : "";
    if (miss) { err.textContent = miss; err.hidden = false; return; }
    var was = NAME[get("subrole")] || get("subrole");
    HBLive.run(["log:page:sistema-staff|status|lock-open|bad|Выдан полный доступ|" + get("name") + ": было «" + was + "», стало «Полные права». Причина: " + why.replace(/[;|{}]/g, " "),
      ent + ".subrole=full", "toast:Полный доступ выдан: " + get("name")].join("; "), b);
    HB.close(d);
  });
})();
