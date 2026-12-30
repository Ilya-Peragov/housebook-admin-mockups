/* Правила источников (81-84): пересечение и повтор при добавлении и перестановке (HBR-501 №23).
   Порядок правил - порядок строк списка: срабатывает первое подошедшее сверху. */
(function () {
  "use strict";
  var sec = document.body.getAttribute("data-tab") || "";
  var P = {
    "sources-messengers": { kind: "msg", modal: "sr-modal-add", ent: "srule:m15", f: { name: "ad-name", channel: "ad-channel", line: "ad-line", cond: "ad-cond", value: "ad-value", on: "ad-st" } },
    "sources-providers": { kind: "utm", modal: "prov-new", ent: "srule:p7", f: { name: "pn-name", param: "pn-param", cond: "pn-cond", value: "pn-value", on: "pn-on" } },
    "sources-platforms": { kind: "utm", modal: "sr-modal-add", ent: "srule:pl8", f: { name: "ad-name", param: "ad-param", cond: "ad-cond", value: "ad-value", on: "ad-on" } },
    "sources-landings": { kind: "land", modal: "sr-modal-add", ent: "srule:l6", f: { name: "ad-name", host: "ad-host", form1: "ad-form1", form2: "ad-form2", source: "ad-source", urlpart: "ad-urlpart", referrer: "ad-referrer", on: "ad-on" } }
  }[sec];
  if (!P) return;
  var LINE = { "@housebook_uae": "линии Housebook UAE", "@housebook_global": "линии Housebook Global", "@housebook_thailand": "линии Housebook Thailand", "Partnership": "линии Housebook Partnership", "любая линия": "любой линии" };
  function low(v) { return String(v || "").trim().toLowerCase(); }
  function ready() { return window.HBLive && window.HB; }
  function list() { return document.querySelector("ul.sy-sort"); }
  function read(ent) {
    var r = { ent: ent };
    Object.keys(P.f).concat(["name", "exists"]).forEach(function (k) { r[k] = String(HBLive.get(ent, k) || ""); });
    return r;
  }
  function rules() {
    return Array.prototype.map.call(list().querySelectorAll(":scope > li[data-ent]"), function (li) { return read(li.getAttribute("data-ent")); })
      .filter(function (r) { return r.exists === "1"; });
  }
  function formsOf(r) { return [r.form1, r.form2].map(low).filter(Boolean); }
  /* всё, что подходит под b, подходит и под a */
  function covers(a, b) {
    if (P.kind === "msg") {
      if (a.channel !== b.channel || (a.line !== "любая линия" && a.line !== b.line)) return false;
      var av = low(a.value), bv = low(b.value);
      if (a.cond === "любое") return true;
      if (a.cond === "содержит") return !!av && /содержит|начинается с|шаблон/.test(b.cond) && bv.indexOf(av) >= 0;
      if (a.cond === "начинается с") return !!av && /начинается с|шаблон/.test(b.cond) && bv.indexOf(av) === 0;
      return a.cond === b.cond && av === bv;
    }
    if (P.kind === "utm") {
      if (a.param !== b.param) return false;
      var al = low(a.value).split("\n"), bl = low(b.value).split("\n");
      if (!al[0] || !bl[0]) return false;
      if (a.cond === "содержит") return bl.every(function (v) { return v.indexOf(al[0]) >= 0; });
      if (a.cond === "начинается с") return b.cond !== "содержит" && bl.every(function (v) { return v.indexOf(al[0]) === 0; });
      return /равно|любое/.test(b.cond) && bl.every(function (v) { return al.indexOf(v) >= 0; });
    }
    if (!a.host || low(a.host) !== low(b.host)) return false;
    var af = formsOf(a), bf = formsOf(b);
    if (af.length && !(bf.length && bf.every(function (x) { return af.indexOf(x) >= 0; }))) return false;
    return ["source", "urlpart", "referrer"].every(function (k) { return !low(a[k]) || low(a[k]) === low(b[k]); });
  }
  function same(a, b) {
    var keys = P.kind === "msg" ? ["channel", "line", "cond", "value"] : P.kind === "utm" ? ["param", "cond", "value"] : ["host", "form1", "form2", "source", "urlpart", "referrer"];
    return keys.every(function (k) { return low(a[k]) === low(b[k]); });
  }
  function why(a, b) {
    var head = "Выше стоит «" + a.name + "»: ";
    if (P.kind === "msg" && a.cond === "любое") head += "оно забирает все сообщения " + (LINE[a.line] || "этой линии") + ".";
    else head += "всё, что подходит под «" + b.name + "», подходит и под него.";
    return head + " До «" + b.name + "» очередь не дойдёт.";
  }
  window.HBRules = { cfg: P, read: read, rules: rules, covers: covers, list: list, line: function (l) { return LINE[l] || "этой линии"; } };

  function val(id) {
    var el = document.getElementById(id);
    if (!el) return "";
    if (!el.matches("input,textarea")) {
      var cs = el.classList.contains("cs") ? el : el.closest(".cs") || el.querySelector(".cs");
      if (cs) return String(HB.selectValue(cs) || "").trim();
      el = el.querySelector("input,textarea") || el;
    }
    return String(el.value || "").trim();
  }
  function ask(mode, text, onPick) {
    var d = document.getElementById("sr-warn");
    if (!d) return;
    d.querySelector("[data-sr-text]").textContent = text;
    Array.prototype.forEach.call(d.querySelectorAll("[data-sr]"), function (b) {
      b.hidden = b.getAttribute("data-sr-mode") !== mode;
      b.onclick = function () { HB.close(d); setTimeout(function () { onPick(b.getAttribute("data-sr")); }, 60); };
    });
    HB.open(d, document.activeElement);
  }
  function li(ent) { return list().querySelector(':scope > li[data-ent="' + ent + '"]'); }
  function place(ent, before) { var a = li(ent), b = li(before); if (a && b) b.parentNode.insertBefore(a, b); }
  function refresh() {
    var all = list().querySelectorAll(":scope > li");
    Array.prototype.forEach.call(all, function (x, i) {
      var u = x.querySelector("[data-hb-up]"), d = x.querySelector("[data-hb-down]");
      if (u) u.disabled = i === 0; if (d) d.disabled = i === all.length - 1;
    });
  }

  var pass = false;
  window.addEventListener("submit", function (e) {
    var d = e.target.closest && e.target.closest("dialog") || e.target.querySelector && e.target.querySelector("dialog");
    if (!d || d.id !== P.modal || pass || !ready()) return;
    /* каждое новое правило занимает своё свободное место: второе добавление не заменяет первое */
    var slot = ["", "b", "c", "d", "e"].map(function (x) { return P.ent + x; }).filter(function (e) { return String(HBLive.get(e, "exists")) !== "1"; })[0];
    var orig = d.getAttribute("data-act-orig") || d.getAttribute("data-act"); d.setAttribute("data-act-orig", orig);
    var c = { ent: slot || P.ent };
    Object.keys(P.f).forEach(function (k) { c[k] = val(P.f[k]); });
    var old = d.querySelector("[data-sr-err]"); if (old) old.remove();
    function stop(msg) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!msg) return;
      var p = document.createElement("div"), x = document.createElement("p"); p.setAttribute("data-live-need", ""); p.setAttribute("data-sr-err", ""); x.className = "field__err"; p.appendChild(x); x.setAttribute("role", "alert"); x.textContent = msg;
      /* ошибка стоит под полем, по которому видно повтор */
      var el = document.getElementById(P.f.value || P.f.host), field = el.closest(".field") || el.closest("hb-text-field, hb-textarea") || el;
      field.parentNode.insertBefore(p, field.nextSibling); p.scrollIntoView({ block: "center" });
    }
    /* пока не заполнены обязательные поля, ошибку у поля показывает движок, а не окно пересечения */
    var need = /need:([^;]+)/.exec(d.getAttribute("data-act") || "");
    if (!c.name || need && need[1].split(",").some(function (s) { return !val(s.trim().slice(1)); })) return;
    if (P.kind === "msg" && /содержит|начинается с|шаблон/.test(c.cond) && !c.value) return stop("Заполните «Значение»: без него условие «" + c.cond + "» ничего не проверяет.");
    if (P.kind === "utm" && !c.value) return;
    if (P.kind === "land" && !c.host) return;
    var others = rules().filter(function (r) { return r.ent !== c.ent; });
    var dup = others.filter(function (r) { return same(r, c); })[0];
    if (dup) return stop("Такое правило уже есть: «" + dup.name + "»");
    var top = c.on === "0" ? null : others.filter(function (r) { return r.on !== "0" && covers(r, c); })[0];
    if (slot) d.setAttribute("data-act", orig.split(P.ent).join(slot));
    else return stop("В макете можно добавить не больше пяти правил: удалите одно из добавленных.");
    if (!top) { HBLive.set(c.ent, "above", ""); return; }
    stop();
    var btn = d.querySelector('button[type="submit"]');
    ask("add", why(top, c), function (pick) {
      pass = true; btn.click(); pass = false;
      HBLive.set(c.ent, "above", pick === "above" ? top.ent : "");
      if (pick === "above") { place(c.ent, top.ent); refresh(); HBLive.toast("Правило поставлено выше: перед «" + top.name + "»", "ok"); }
    });
  }, true);

  /* перестановка стрелками и перетаскиванием */
  function pairs() {
    var on = rules().filter(function (r) { return r.on !== "0"; }), out = [];
    on.forEach(function (a, i) { on.slice(i + 1).forEach(function (b) { if (covers(a, b) && !covers(b, a)) out.push([a, b]); }); });
    return out;
  }
  var was = null, order = null;
  function snap() { if (!ready() || !list()) return; was = pairs().map(function (p) { return p[0].ent + ">" + p[1].ent; }); order = Array.prototype.slice.call(list().children); }
  function check() {
    if (!was) return;
    var fresh = pairs().filter(function (p) { return was.indexOf(p[0].ent + ">" + p[1].ent) < 0; })[0];
    var prev = order; was = null;
    if (!fresh) return;
    ask("move", why(fresh[0], fresh[1]), function (pick) {
      if (pick !== "undo") return;
      prev.forEach(function (x) { list().appendChild(x); }); refresh(); HBLive.toast("Порядок возвращён", "ok");
    });
  }
  document.addEventListener("click", function (e) { if (e.target.closest("ul.sy-sort [data-hb-up], ul.sy-sort [data-hb-down]")) snap(); }, true);
  document.addEventListener("click", function (e) { if (was && e.target.closest("ul.sy-sort [data-hb-up], ul.sy-sort [data-hb-down]")) setTimeout(check, 0); });
  document.addEventListener("dragstart", function (e) { if (e.target.closest && e.target.closest("ul.sy-sort")) snap(); }, true);
  document.addEventListener("dragend", function (e) { if (e.target.closest && e.target.closest("ul.sy-sort")) setTimeout(check, 0); });

  document.addEventListener("hb-live-ready", function () {
    ["", "b", "c", "d", "e"].forEach(function (x) {
      var above = HBLive.get(P.ent + x, "above");
      if (above && above !== "-") place(P.ent + x, above), refresh();
    });
  });

  /* выключение правила: сначала окно с последствием, включение без вопроса (№26) */
  function after(r) {
    var on = rules(), i = on.map(function (x) { return x.ent; }).indexOf(r.ent);
    var next = on.slice(i + 1).filter(function (x) { return x.on !== "0" && covers(x, r); })[0];
    if (next) return "Новые обращения, которые подходили под это правило, будет разбирать следующее: «" + next.name + "».";
    if (P.kind === "msg") return "Новые обращения " + (r.cond === "любое" ? "с " + (LINE[r.line] || "этой линии") : "с " + (LINE[r.line] || "этой линии") + ", подходящие под это правило,") + " не получат источник и страну и попадут в «Неразобранные».";
    if (P.kind === "land") return "Новые заявки с лендинга " + (r.host || r.name) + " не получат источник и попадут в «Неразобранные».";
    if (sec === "sources-providers") return "Новые обращения с этой меткой не получат провайдера рекламы: поле Ad Provider останется пустым.";
    return "Новые обращения с этой меткой не получат площадку: поле Ad Platform останется пустым.";
  }
  /* «Отменить» в сообщении меняет данные, а не сам флажок: выравниваем по данным */
  function syncSwitches() {
    if (!ready() || !list()) return;
    Array.prototype.forEach.call(list().querySelectorAll(":scope > li[data-ent]"), function (x) {
      var box = x.querySelector('input[type="checkbox"]'), v = HBLive.get(x.getAttribute("data-ent"), "on");
      if (box && v !== "" && v != null) box.checked = String(v) !== "0";
    });
  }
  document.addEventListener("click", function () { setTimeout(syncSwitches, 30); });
  document.addEventListener("hb-live-ready", syncSwitches);
  var offPass = false;
  window.addEventListener("change", function (e) {
    var t = e.target, row = t.closest && t.closest("ul.sy-sort > li[data-ent]");
    var d = document.getElementById("sr-off");
    if (!row || !d || offPass || !t.matches('input[type="checkbox"]') || t.checked || !ready()) return;
    e.stopImmediatePropagation(); t.checked = true;
    var r = read(row.getAttribute("data-ent"));
    var h = d.querySelector(".modal__title, h2, h3");
    if (h) h.textContent = "Выключить «" + r.name + "»?";
    d.querySelector("[data-sr-off-text]").textContent = after(r);
    d.querySelector("[data-sr-off-ok]").onclick = function () {
      HB.close(d); t.checked = false; offPass = true; t.dispatchEvent(new Event("change", { bubbles: true })); offPass = false;
    };
    HB.open(d, t);
  }, true);

  /* проверка на образце (81): применяет правила списка по порядку */
  if (P.kind !== "msg") return;
  var CH = { whatsapp: "WhatsApp", telegram: "Telegram", instagram: "Instagram", "facebook-messenger": "Facebook Messenger" };
  var LN = { "16": "@housebook_global", "22": "@housebook_uae", "24": "@housebook_thailand", "20": "Partnership", "": "" };
  function hit(r, ch, line, text) {
    if (r.on === "0" || r.channel !== ch || (r.line !== "любая линия" && r.line !== line)) return false;
    var v = low(r.value), t = low(text);
    if (r.cond === "любое") return true;
    if (r.cond === "содержит") return !!v && t.indexOf(v) >= 0;
    if (r.cond === "начинается с") return !!v && t.indexOf(v) === 0;
    if (r.cond !== "шаблон" || !v) return false;
    var re = v.split(/\[[^\]]*\]/).map(function (s) { return s.replace(/\.{3}$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join(".+?");
    return new RegExp(re).test(t);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest('[data-act^="scfg:srchk.done=1"]');
    if (!b) return;
    setTimeout(function () {
      var box = document.querySelector('[data-show-if="scfg:srchk.done=1"]'), form = b.closest(".stack");
      if (!box) return;
      var text = form.querySelector("textarea").value;
      var r = rules().filter(function (x) { return hit(x, CH[val("sr-chk-ch")], LN[val("sr-chk-ln")], text); })[0];
      var title = box.querySelector("[data-sr-hit]");
      if (!title) {
        title = Array.prototype.filter.call(box.querySelectorAll("*"), function (x) { return !x.children.length && /^Подошло/.test(x.textContent.trim()); })[0];
        if (title) title.setAttribute("data-sr-hit", "");
      }
      if (title) title.textContent = r ? "Подошло «" + r.name + "»" : "Ничего не подошло: заявка уйдёт в неразобранные";
      var kv = { "Type Source": "typesrc", "Source Category": "cat", "Источник": "lead", "Form Name": "form" };
      Array.prototype.forEach.call(box.querySelectorAll("dt"), function (dt) {
        var k = kv[dt.textContent.trim()], dd = dt.nextElementSibling;
        if (k && dd) dd.textContent = r ? String(HBLive.get(r.ent, k) || "-") : "-";
      });
    }, 0);
  });
})();
