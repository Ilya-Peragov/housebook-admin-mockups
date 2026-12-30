/* Рассылка, «Письмо вручную»: пять готовых шаблонов, свои шаблоны из файла или с нуля, живой вид письма */
(function () {
  "use strict";
  var KEY = "hbmock-mailtpl";
  var BASE = [
    { id: "news", name: "Новость платформы", icon: "megaphone", subj: "Что нового в Housebook в декабре", head: "Что нового в Housebook", text: "Мы обновили кабинет агента.\n\nТеперь статус каждой заявки виден на одном экране, а партнёр получает её сразу после отправки.", facts: "Когда: уже доступно\nГде: кабинет агента, раздел «Заявки»", btn: "Открыть кабинет" },
    { id: "project", name: "Новый проект", icon: "building-2", subj: "Новый проект в каталоге: Marina Vista", head: "Marina Vista, Дубай", text: "В каталоге появился новый проект. Материалы для клиентов уже можно скачать и отправить.", facts: "Цена: от 320 000 €\nСдача: 2 квартал 2028\nПервый взнос: 20%", btn: "Посмотреть проект" },
    { id: "terms", name: "Изменение условий", icon: "file-text", subj: "Новый порядок выплаты комиссии с 20 декабря", head: "Меняется порядок выплат", text: "С 20 декабря комиссия выплачивается по понедельникам.\n\nРазмер комиссии и условия по текущим сделкам не меняются.", facts: "Действует: с 20 декабря 2026\nДень выплат: понедельник", btn: "Прочитать условия" },
    { id: "event", name: "Приглашение на встречу", icon: "calendar", subj: "Приглашаем на онлайн-встречу 24 декабря", head: "Онлайн-встреча для агентов", text: "Покажем, как передать клиента за две минуты, и ответим на вопросы.", facts: "Дата: 24 декабря 2026\nВремя: 14:00 по Москве\nФормат: онлайн, 40 минут", btn: "Записаться" },
    { id: "greet", name: "Поздравление", icon: "gift", subj: "С наступающим Новым годом!", head: "С наступающим Новым годом!", text: "Спасибо, что работаете с Housebook. Желаем в новом году довольных клиентов и удачных сделок.", facts: "", btn: "" }
  ];
  var cur = "terms";
  function el(id) { return document.getElementById(id); }
  function own() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { console.warn("не прочитаны свои шаблоны писем", e); return []; } }
  function all() { return BASE.concat(own()); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ic(n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function val(id) { var x = el(id); return x ? x.value : ""; }
  function put(id, v) { var x = el(id); if (!x) return; x.value = v; x.dispatchEvent(new Event("input", { bubbles: true })); }
  function byId(id) { return all().filter(function (t) { return t.id === id; })[0] || BASE[0]; }
  function cards() {
    el("mt-list").innerHTML = all().map(function (t) {
      return '<button type="button" class="mtpl" data-mt="' + esc(t.id) + '" aria-pressed="' + (t.id === cur) + '"><span class="mtpl__pic">' + ic(t.icon) + '<i></i><i></i><i></i></span><b>' + esc(t.name) + "</b></button>";
    }).join("");
    el("mt-del").hidden = !/^own/.test(cur);
  }
  function letter() {
    var brand = document.querySelector("#mt-brand .cs__v, #mt-brand .cs button"), b = brand ? brand.textContent.trim() : "Housebook";
    var facts = val("mt-facts").split("\n").filter(function (l) { return l.trim(); }).map(function (l) {
      var i = l.indexOf(":");
      return i < 0 ? '<div class="mlet__f"><dd>' + esc(l) + "</dd></div>" : '<div class="mlet__f"><dt>' + esc(l.slice(0, i)) + "</dt><dd>" + esc(l.slice(i + 1).trim()) + "</dd></div>";
    }).join("");
    var html = '<p class="mlet__subj"><span>Тема</span> ' + esc(val("mt-subj") || "Без темы") + '</p><div class="mlet__page"><div class="mlet__top"><svg viewBox="0 0 300 45" role="img" aria-label="Housebook"><use href="#hb-logo"/></svg>' + (b === "Housebook" ? "" : "<span>" + esc(b.replace("Housebook ", "")) + "</span>") + '</div><div class="mlet__hero">' + ic(byId(cur).icon) + "<h3>" + esc(val("mt-head")) + '</h3></div><div class="mlet__body"><p>Здравствуйте, Ирина!</p>' +
      val("mt-text").split(/\n+/).filter(Boolean).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + (facts ? "<dl>" + facts + "</dl>" : "") + (val("mt-btn").trim() ? '<span class="mlet__btn">' + esc(val("mt-btn")) + "</span>" : "") +
      '</div><div class="mlet__foot"><b>Команда Housebook</b><span>agents@example.com</span><span>Отписаться от рассылки</span></div></div>';
    document.querySelectorAll("[data-mt-letter]").forEach(function (x) { if (x.innerHTML !== html) x.innerHTML = html; });
  }
  function pick(id) {
    var t = byId(id); cur = t.id;
    put("mt-subj", t.subj); put("mt-head", t.head); put("mt-text", t.text); put("mt-facts", t.facts); put("mt-btn", t.btn);
    cards(); letter();
  }
  function keep(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { window.HBLive.toast("Не удалось сохранить шаблон"); return false; } }
  function add(t) { t.id = "own" + Date.now(); t.icon = "mail"; if (keep(own().concat([t]))) { pick(t.id); window.HBLive.toast("Шаблон «" + t.name + "» добавлен"); } }
  function fromFile(f) {
    var r = new FileReader();
    r.onerror = function () { window.HBLive.toast("Файл не прочитан"); };
    r.onload = function () {
      var s = String(r.result);
      if (/\.html?$/i.test(f.name)) { var d = new DOMParser().parseFromString(s.replace(/<(br|\/p|\/h\d|\/div|\/li)[^>]*>/gi, "\n"), "text/html"); d.querySelectorAll("script,style").forEach(function (x) { x.remove(); }); s = d.body.textContent; }
      var l = s.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (!l.length) { window.HBLive.toast("В файле нет текста"); return; }
      add({ name: f.name.replace(/\.[^.]+$/, "").slice(0, 40), subj: l[0], head: l[0], text: l.slice(1).join("\n\n"), facts: "", btn: "Открыть кабинет" });
    };
    r.readAsText(f);
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-mt],#mt-save,#mt-del,#mt-file-btn");
    if (!t) return;
    if (t.id === "mt-file-btn") { el("mt-file").click(); return; }
    if (t.id === "mt-del") { if (keep(own().filter(function (x) { return x.id !== cur; }))) { pick("news"); window.HBLive.toast("Шаблон удалён"); } return; }
    if (t.id === "mt-save") {
      var n = val("mt-name").trim();
      if (!n) { window.HBLive.toast("Назовите шаблон"); el("mt-name").focus(); return; }
      add({ name: n, subj: val("mt-subj"), head: val("mt-head"), text: val("mt-text"), facts: val("mt-facts"), btn: val("mt-btn") });
      el("mt-name").value = ""; var d = t.closest("dialog"); if (d) d.close();
      return;
    }
    pick(t.getAttribute("data-mt"));
    var again = document.querySelector('[data-mt="' + cur + '"]'); if (again) again.focus();
  });
  document.addEventListener("change", function (e) { if (e.target.id === "mt-file" && e.target.files[0]) { fromFile(e.target.files[0]); e.target.value = ""; } setTimeout(letter, 0); });
  document.addEventListener("hb-change", function () { setTimeout(letter, 0); });
  document.addEventListener("input", function (e) { if (/^mt-/.test(e.target.id || "")) letter(); });
  document.addEventListener("hb-live-ready", function () { if (el("mt-list")) pick("terms"); });
})();
