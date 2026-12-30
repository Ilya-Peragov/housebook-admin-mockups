/* Карточка агента: код подписи с обратным отсчётом и заявка за агента */
(function () {
  "use strict";
  var LIFE = 600;
  function el(id) { return document.getElementById(id); }
  function L() { return window.HBLive; }
  function agents() { return [].map.call(document.querySelectorAll('dialog[data-ent^="agent:"], hb-drawer[data-ent^="agent:"]'), function (d) { return d.getAttribute("data-ent"); }); }
  function code() { var n = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); return n.slice(0, 3) + " " + n.slice(3); }
  function tick() {
    if (!L()) return;
    agents().forEach(function (e) {
      if (L().get(e, "otpShown") !== "-" && L().get(e, "otpAt") === "0") { L().set(e, "otpCode", code()); L().set(e, "otpAt", String(Date.now())); }
      var at = +L().get(e, "otpAt"); if (!at) return;
      var left = Math.ceil(LIFE - (Date.now() - at) / 1000);
      if (left <= 0) { L().set(e, "otpCode", "0"); L().set(e, "otpShown", "-"); L().set(e, "otpAt", "0"); return; }
      var txt = Math.floor(left / 60) + ":" + ("0" + left % 60).slice(-2);
      document.querySelectorAll("[data-otp-left]").forEach(function (b) { var c = b.closest("[data-ent]"); if (!c || c.getAttribute("data-ent") === e) b.textContent = txt; });
    });
  }
  document.addEventListener("hb-live-ready", function () { tick(); setInterval(tick, 1000); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-otp-go]"), o = e.target.closest && e.target.closest('[data-open^="a-otp-"]');
    if (b) setTimeout(tick, 60);
    /* новое открытие окна: снова причина, прежний код остаётся в блоке до новой выдачи */
    if (o) { var c = o.closest("[data-ent]"); if (c && L()) L().set(c.getAttribute("data-ent"), "otpShown", "-"); }
  }, true);
  function picked(id) { var r = el(id), box = r && (r.closest(".field") || r.parentNode); return box ? [].map.call(box.querySelectorAll('input:checked, [role="option"][aria-selected="true"]'), function (x) { return (x.closest("label") || x).textContent.trim(); }).filter(Boolean) : []; }
  function via() { var b = document.querySelector('#a-lead .seg [aria-pressed="true"], #a-lead .seg [aria-checked="true"], #a-lead .seg .is-on'); return b ? b.textContent.trim() : "Через агента"; }
  function phoneInput(id) { var x = el(id), f = x && x.closest(".field"); return f && f.querySelector("input[type=tel]"); }
  function phone(id) { var i = phoneInput(id), v = i ? i.value.trim() : "", c = i && i.closest(".field").querySelector(".cs__val"); return v ? (v.charAt(0) === "+" || !c ? "" : c.textContent.trim() + " ") + v : ""; }
  function fail(text, id) { var p = el("al-err"); p.textContent = text; p.hidden = false; var x = id && (/phone/.test(id) ? phoneInput(id) : el(id)); if (x && x.focus) x.focus(); }
  document.addEventListener("hb-change", function () { setTimeout(function () { if (el("al-err")) el("al-err").hidden = true; if (el("al-other")) el("al-other").hidden = via() !== "Через другого агента"; }, 0); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#al-save"); if (!b) return;
    var name = el("al-name").value.trim(), ph = phone("al-phone"), ctry = picked("al-ctry"), how = via(), clean = function (s) { return String(s).replace(/[;|{}\\]/g, ","); };
    if (!name) return fail("Укажите имя клиента", "al-name");
    if (!ph) return fail("Укажите телефон клиента", "al-phone");
    if (!ctry.length) return fail("Выберите хотя бы одну страну", "al-ctry");
    if (how === "Через другого агента" && (!el("al-oname").value.trim() || !phone("al-ophone") && !el("al-otg").value.trim())) return fail("Укажите имя другого агента и его телефон или Telegram", "al-oname");
    if (!document.querySelector("#al-ok input, input#al-ok").checked) return fail("Подтвердите согласие клиента", "al-ok");
    el("al-err").hidden = true;
    var parts = [name, ph, ctry.join(", "), el("al-budget").value.trim() && el("al-budget").value.trim() + " USD", el("al-goal").value.trim(), how === "Через другого агента" ? how + ": " + el("al-oname").value.trim() : how].filter(Boolean).map(clean);
    L().run("$.leadN=1; $.leadName=" + clean(name) + "; $.leadPhone=" + clean(ph) + "; $.leadC=" + clean(ctry.join(", ")) + "; log:$|lead|plus|in|Заявка записана за агента|" + parts.join(" · ") + "; toast:Заявка клиента " + clean(name) + " записана", b);
    var d = b.closest("dialog");
    d.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=hidden]), textarea").forEach(function (x) { x.value = ""; });
    d.querySelectorAll("input[type=checkbox]:checked").forEach(function (x) { x.click(); });
    d.close();
  });
  /* «Написать»: переписка агента в его карточке, курсор сразу в строке ввода */
  function cardOf(ent) { return document.querySelector('dialog.drawer[data-ent="' + ent + '"]') || [].filter.call(document.querySelectorAll('dialog[id^="a-card-"]'), function (d) { return (d.getAttribute("data-ent") || (d.closest("[data-ent]") || d).getAttribute("data-ent")) === ent; })[0]; }
  function write(card) {
    var ta = [].filter.call(card.querySelectorAll(".cc-chat textarea"), function (x) { return x.getClientRects().length; })[0];
    if (!ta) return;
    var p = ta.closest(".panel"); p.scrollIntoView({ block: "start" }); ta.focus({ preventScroll: true });
    ta.scrollIntoView({ block: "nearest" });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-write]"); if (!b) return;
    var src = b.closest("[data-ent]"), ent = src && src.getAttribute("data-ent"), card = b.closest('dialog[id^="a-card-"]') || (ent && cardOf(ent));
    if (!card) { L().toast("У этого агента нет карточки в демо"); return; }
    if (card.open) { write(card); return; }
    L().run("open:" + card.id, b); setTimeout(function () { write(card); }, 350);
  });
  /* «Назад»: карточка, из которой перешли, и место в ней */
  var trail = [];
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest('dialog[id^="a-card-"] [data-open^="a-card-"]'); if (!b) return;
    var from = b.closest("dialog"), to = b.getAttribute("data-open");
    if (from.id === to) return;
    trail.push({ id: from.id, to: to, top: from.querySelector(".drawer__body").scrollTop, name: from.querySelector("h2").textContent });
    setTimeout(back, 60);
  }, true);
  function back() {
    var last = trail[trail.length - 1];
    document.querySelectorAll("[data-card-back]").forEach(function (x) { x.remove(); });
    if (!last) return;
    var d = el(last.to), b = document.createElement("button");
    if (!d) return;
    b.type = "button"; b.className = "btn btn--s btn--quiet card-back"; b.setAttribute("data-card-back", ""); b.setAttribute("data-hb-proxy", "");
    b.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-arrow-left"/></svg><span></span>'; b.lastChild.textContent = "Назад: " + last.name;
    d.querySelector(".drawer__eb").prepend(b);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-card-back]"); if (!b) return;
    var last = trail.pop(), d = b.closest("dialog"), p = el(last.id);
    trail.busy = true; d.close();
    if (!p.open) L().run("open:" + last.id, document.body);
    setTimeout(function () { p.querySelector(".drawer__body").scrollTop = last.top; trail.busy = false; back(); }, 80);
  });
  /* карточку закрыли крестиком: следующий переход начинается заново */
  document.addEventListener("close", function (e) { if (!/^a-card-/.test(e.target.id || "")) return; setTimeout(function () { if (!trail.busy && !document.querySelector('dialog[id^="a-card-"][open]')) { trail = []; back(); } }, 100); }, true);
})();
