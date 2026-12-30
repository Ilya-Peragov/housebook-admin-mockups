/* условия по странам: срок, тревоги и журнал берутся из одних и тех же значений */
(function () {
  var NOW = Date.UTC(2026, 11, 14);
  var F = [["contract", "Договор", "te-contract"], ["search", "Поиск партнёров", "te-search"], ["royalty", "Роялти", "te-royalty"], ["marketing", "Маркетинг", "te-mkt"], ["crm", "Учётки CRM", "te-crm"], ["signed", "Дата подписания", "te-signed"], ["until", "Дата окончания", "te-until"], ["note", "Примечание", "te-note"], ["searchNote", "Пояснение к поиску", "te-snote"]];
  var W = { contract: { signed: "Подписан", sent: "Отправлен", resign: "Переподписать", terminated: "Расторгнут" }, search: { yes: "Ищем", careful: "Аккуратно", no: "Не ищем", banned: "Запрещено" } };
  function L() { return window.HBLive; }
  function g(e, f) { var v = L().get(e, f); return v == null ? "" : String(v); }
  function ru(d) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d); return m ? m[3] + "." + m[2] + "." + m[1] : d; }
  function left(d) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d); return m ? Math.round((Date.UTC(+m[1], m[2] - 1, +m[3]) - NOW) / 864e5) : null; }
  function word(f, v) { return !v ? "не указано" : W[f] ? W[f][v] || v : /signed|until/.test(f) ? ru(v) : v; }
  function set(n, t) { if (n.textContent !== t) n.textContent = t; }
  function render() {
    if (!window.HBLive) return;
    document.querySelectorAll("[data-until]").forEach(function (n) { var d = g("terms:" + n.getAttribute("data-until"), "until"); set(n, d ? ru(d) : "срок не назначен"); });
    document.querySelectorAll("[data-signed]").forEach(function (n) { var d = g("terms:" + n.getAttribute("data-signed"), "signed"); set(n, d ? "подписан " + ru(d) : ""); });
    document.querySelectorAll("[data-left]").forEach(function (n) { set(n, String(left(g("terms:" + n.getAttribute("data-left"), "until")))); });
    document.querySelectorAll("[data-expired]").forEach(function (n) { var h = g("terms:" + n.getAttribute("data-expired"), "expired") !== "1"; if (n.hidden !== h) n.hidden = h; });
  }
  document.addEventListener("hb-live-ready", render);
  document.addEventListener("hb-live-applied", render);

  var ent = "", extend = false;
  function dlg() { var d = document.getElementById("terms-edit"); return d && d.open ? d : null; }
  var MON = ["янв", "фев", "мар", "апр", "ма", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  function iso(v) {
    var m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(v), w = /^(\d{1,2}) ([а-я]+)\.? (\d{4})$/.exec(v);
    if (w) { var i = MON.findIndex(function (x) { return w[2].indexOf(x) === 0; }); if (i >= 0) m = [v, w[1], i + 1, w[3]]; }
    return m ? m[3] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2) : v;
  }
  function typed(id, v) { var n = document.getElementById(id), i = n.matches("input") ? n : n.querySelector("input"); if (i.value !== ru(v)) { i.value = ru(v); i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); i.dispatchEvent(new FocusEvent("focusout", { bubbles: true })); } }
  function val(id) {
    var n = document.getElementById(id);
    var cs = n && (n.matches(".cs") ? n : n.querySelector(".cs") || n.closest(".cs"));
    if (!cs && /te-(contract|search)/.test(id)) cs = dlg().querySelectorAll(".cs")[id === "te-contract" ? 0 : 1];
    if (cs) return String(window.HB.selectValue(cs) || "");
    var i = n.matches("input,textarea") ? n : n.querySelector("input,textarea");
    var v = i.value.trim();
    return /te-(signed|until)/.test(id) ? iso(v) : v;
  }
  function changes() { return F.filter(function (f) { return val(f[2]) !== g(ent, f[0]); }); }
  function sync() {
    var d = dlg(), save = document.getElementById("te-save");
    if (!d || !ent) return;
    var list = changes();
    d.querySelectorAll("[data-was]").forEach(function (n) { n.remove(); });
    F.forEach(function (f, i) {
      var n = document.getElementById(f[2]) || d.querySelectorAll(".cs")[i];
      var box = n && (n.closest(".field") || n);
      if (!box || list.indexOf(f) < 0) return;
      var p = document.createElement("span");
      p.className = "note"; p.setAttribute("data-was", "");
      p.textContent = "Было: " + word(f[0], g(ent, f[0])) + (/royalty|marketing/.test(f[0]) ? ". Новое значение действует с 14.12.2026" : "");
      box.appendChild(p);
    });
    var n = list.length, last = n % 10 === 1 && n % 100 !== 11 ? "изменение" : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? "изменения" : "изменений";
    set(save, n ? "Сохранить " + n + " " + last : "Без изменений");
    save.disabled = !n || !val("te-why");
  }
  function opened() {
    var d = dlg();
    if (!d) return;
    ent = d.getAttribute("data-live-ctx") || "terms:th";
    var h = d.querySelector("h2");
    if (h) set(h, (extend ? "Продлить договор: " : "Условия: ") + g(ent, "country"));
    var why = document.getElementById("te-why");
    (why.matches("textarea") ? why : why.querySelector("textarea")).value = "";
    ["note", "searchNote"].forEach(function (f) { var n = document.getElementById(f === "note" ? "te-note" : "te-snote"); (n.matches("textarea") ? n : n.querySelector("textarea")).value = g(ent, f); });
    typed("te-signed", g(ent, "signed")); typed("te-until", g(ent, "until"));
    sync();
  }
  function undo() {
    var box = document.getElementById("te-undo");
    if (!box) return;
    var list = ["tr", "th", "ae", "es", "pa", "cy", "me", "gr"].filter(function (k) { return g("terms:" + k, "prev"); });
    var html = list.map(function (k) { return '<button type="button" class="btn btn--s" data-back="terms:' + k + '" data-hb-proxy>Вернуть как было: ' + window.HB.esc(g("terms:" + k, "country")) + "</button>"; }).join("");
    if (box.getAttribute("data-html") !== html) { box.setAttribute("data-html", html); box.innerHTML = html; }
  }
  document.addEventListener("hb-live-applied", undo);
  document.addEventListener("hb-live-ready", undo);
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (!t.closest) return;
    var open = t.closest('[data-open="terms-edit"]');
    if (open) { extend = /Продлить/.test(open.textContent); setTimeout(opened, 80); }
    var back = t.closest("[data-back]");
    if (back) {
      var e = back.getAttribute("data-back"), old = JSON.parse(decodeURIComponent(g(e, "prev")));
      extend = false;
      var pencil = document.querySelector('[data-ent="' + e + '"] [data-open="terms-edit"]') || document.querySelector('#terms-table [data-open="terms-edit"]');
      pencil.click();
      setTimeout(function () {
        var d = dlg(); d.setAttribute("data-live-ctx", e); ent = e; opened();
        F.forEach(function (f, i) {
          if (!(f[0] in old)) return;
          var n = document.getElementById(f[2]) || d.querySelectorAll(".cs")[i];
          var cs = n.matches(".cs") ? n : n.querySelector(".cs") || n.closest(".cs");
          if (cs) { var o = [].filter.call(cs.querySelectorAll(".cs__opt"), function (x) { return x.textContent.trim() === word(f[0], old[f[0]]); })[0]; if (o) o.click(); }
          else (n.matches("input,textarea") ? n : n.querySelector("input,textarea")).value = /signed|until/.test(f[0]) ? ru(old[f[0]]) : old[f[0]];
        });
        var why = document.getElementById("te-why"); (why.matches("textarea") ? why : why.querySelector("textarea")).value = "Возврат прежних условий";
        sync();
      }, 200);
    }
    if (t.closest("#te-save") && !t.closest("#te-save").disabled) {
      var d = dlg(), list = changes(), prev = {}, ops = [], text = [];
      var clean = function (s) { return String(s).replace(/[;|{}]/g, ","); };
      list.forEach(function (f) {
        var v = val(f[2]);
        prev[f[0]] = g(ent, f[0]);
        ops.push(ent + "." + f[0] + "=" + (clean(v) || "-"));
        text.push(f[1] + ": " + word(f[0], g(ent, f[0])) + ", стало " + word(f[0], v));
        if (f[0] === "crm") ops.push(ent + ".crmLabel=аккаунты CRM: " + clean(v));
      });
      var until = val("te-until"), l = left(until);
      ops.push(ent + ".expired=" + (l !== null && l < 0 ? "1" : "0"), ent + ".editNote=Правка сегодня, вы", ent + ".prev=" + encodeURIComponent(JSON.stringify(prev)));
      ops.push("log:" + ent + "|terms|pencil|in|Условия изменены: " + g(ent, "country") + "|" + clean(text.join(". ") + ". Причина: " + val("te-why")), "toast:Условия страны " + g(ent, "country") + " сохранены");
      L().run(ops.join("; "), d);
      if (d.open) d.close();
      setTimeout(function () { render(); undo(); }, 80);
      return;
    }
    setTimeout(sync, 60);
  }, true);
  ["input", "change", "keyup"].forEach(function (n) { document.addEventListener(n, function () { setTimeout(sync, 30); }, true); });
})();
