/* Тревоги (87): отложить не дольше суток с причиной, вернуть, передать сотруднику задачей на Сводке (HBR-501 №42) */
(function () {
  "use strict";
  var IDS = ["a1", "a2", "a3", "a4", "a5", "a6"].map(function (i) { return "alert:" + i; });
  var TERM = { "1h": { btn: "Отложить на 1 час", till: "до 13:00", ms: 36e5 }, morning: { btn: "Отложить до утра", till: "до 15.12, 09:00", ms: 21 * 36e5 }, day: { btn: "Отложить на сутки", till: "до 15.12, 12:00", ms: 24 * 36e5 } };
  var WHO = { fin: "Дарья Лебедева", mi: "Роман Исаев", mar: "Тимур Беков", rm: "Елена Орлова", rpo: "Илья Волков" };
  function get(e, f) { var v = String(HBLive.get(e, f) || ""); return v === "-" ? "" : v; }
  function role() { try { return localStorage.getItem("hbmock-role") || "admin"; } catch (err) { /* silent-ok: без хранилища роль по умолчанию */ return "admin"; } }
  function dlg(id) { return document.getElementById(id); }
  function term() { var r = document.querySelector('#al-defer input[type="radio"]:checked'); return TERM[r && r.value] || TERM["1h"]; }
  function back() {
    IDS.forEach(function (a) {
      if (get(a, "st") !== "deferred" || Date.now() < +get(a, "deferUntil")) return;
      HBLive.run(a + ".st=" + (get(a, "deferPrev") || "open") + "; " + a + ".deferUntil=0");
    });
  }
  function tasks() {
    var box = dlg("ob-alert-tasks-box");
    if (!box) return;
    var mine = IDS.filter(function (a) { return get(a, "passed") === role() && get(a, "st") !== "done"; });
    var panel = box.closest("[hidden]") || dlg("ob-alert-tasks");
    if (panel) panel.hidden = !mine.length;
    box.textContent = "";
    mine.forEach(function (a) {
      var t = document.createElement("div"), b = document.createElement("b"), p = document.createElement("p"), f = document.createElement("p");
      b.textContent = get(a, "alert"); p.textContent = get(a, "text"); f.className = "note"; f.textContent = "Передала Анна Петрова сегодня в 12:00";
      t.appendChild(b); t.appendChild(p); t.appendChild(f); box.appendChild(t);
    });
  }
  var ctx = "";
  document.addEventListener("click", function (e) {
    if (!window.HBLive) return;
    var b = e.target.closest && e.target.closest("button");
    if (!b) return;
    var op = b.getAttribute("data-open");
    if (op === "al-defer" || op === "al-pass") setTimeout(function () {
      var d = dlg(op); ctx = d.getAttribute("data-live-ctx") || ctx;
      if (op !== "al-defer") return;
      var h = d.querySelector(".modal__title, h2, h3");
      if (h) h.textContent = "Отложить: " + get(ctx, "alert").toLowerCase();
      d.querySelector("textarea").value = ""; d.querySelector("[data-al-err]").hidden = true;
      d.querySelector("[data-al-defer]").textContent = term().btn;
    }, 40);
    if (b.hasAttribute("data-al-defer")) {
      var why = dlg("al-defer").querySelector("textarea").value.trim();
      if (!why) { dlg("al-defer").querySelector("[data-al-err]").hidden = false; return; }
      var t = term(), prev = get(ctx, "st"), tell = get(ctx, "urgent") === "1" && get(ctx, "told") === "0";
      var ops = [ctx + ".deferPrev=" + prev, ctx + ".st=deferred", ctx + ".deferUntil=" + (Date.now() + t.ms),
        ctx + ".deferLine=Отложена " + t.till + ", Анна Петрова", ctx + ".deferWhy=" + why.replace(/[;|{}]/g, " ")];
      if (tell) ops.push(ctx + ".told=1");
      ops.push("log:page:sistema-alerts|alert|clock|sys|Тревога отложена|" + get(ctx, "alert") + " " + t.till + (tell ? ", владельцу отправлено сообщение" : ""),
        "toast:Отложена " + t.till + (tell ? ". Владельцу отправлено сообщение" : ""), "undo");
      HBLive.run(ops.join("; "), b); HB.close(dlg("al-defer"));
    }
    if (b.hasAttribute("data-al-pass")) {
      var who = String(HB.selectValue(dlg("al-pass").querySelector(".cs")) || "fin");
      HBLive.run([ctx + ".passed=" + who, ctx + ".passedLine=Передана: " + WHO[who],
        "log:page:sistema-alerts|alert|send|in|Тревога передана|" + get(ctx, "alert") + ": задача сотруднику " + WHO[who], "toast:Задача передана: " + WHO[who], "undo"].join("; "), b);
      HB.close(dlg("al-pass"));
    }
  });
  document.addEventListener("change", function (e) {
    if (e.target.closest && e.target.closest("#al-defer") && e.target.type === "radio") dlg("al-defer").querySelector("[data-al-defer]").textContent = term().btn;
  });
  document.addEventListener("hb-live-ready", function () { back(); tasks(); setInterval(back, 15000); });
})();
