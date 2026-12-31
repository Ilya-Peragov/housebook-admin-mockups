/* Общий поиск админки: кнопка в меню и Ctrl+K / Cmd+K. Клиент, телефон (любой формат, последние цифры), номер HB, агент, партнёр,
   проект, страница. Только доступное роли (роли вкладок из NAV оболочки). Строка открывает карточку. Подключается из mock.js. */
(function () {
  "use strict";
  if (window.HBSearch) return;
  var LIMIT = 6, index = null, extra = null, box = null, active = 0;
  var GROUPS = ["Клиенты", "Заявки", "Агенты", "Партнёры", "Проекты", "Страницы"];
  var HINT = "Введите имя клиента, телефон (можно последние цифры), номер HB-31007, агента, партнёра, проект или название страницы.";

  function norm(v) { return String(v || "").toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim(); }
  function digits(v) { return String(v || "").replace(/\D/g, ""); }
  function alnum(v) { return norm(v).replace(/[^a-zа-я0-9]/g, ""); }
  function role() { return window.HBShell.role(); }
  /* файл -> вкладка или sub-страница из NAV */
  function pages() {
    var out = {};
    window.HBShell.NAV.forEach(function (s) {
      s.groups.forEach(function (g) { g.tabs.forEach(function (t) { out[t.file] = { t: t, sec: s, group: g.title }; }); });
      (s.sub || []).forEach(function (t) { out[t.file] = out[t.file] || { t: t, sec: s, group: "", sub: true }; });
    });
    return out;
  }
  function can(file) { var p = pages()[file]; return !!p && p.t.roles.indexOf(role()) >= 0; }

  /* то, чего нет в данных: номера HB из строк списков и окна карточек агентов и партнёров (из разметки страниц) */
  function load() {
    if (extra) return extra;
    var files = ["07-zayavki-sorting.html", "11-zayavki-b2c.html", "12-zayavki-b2b.html", "15-zayavki-media.html", "37-agenty-list.html", "30-partnery-list.html"];
    extra = Promise.all(files.map(function (f) {
      return fetch(f).then(function (r) { return r.ok ? r.text() : ""; }).catch(function () { return ""; /* без страницы поиск работает по данным */ });
    })).then(function (htmls) {
      var out = { hb: {}, card: {} };
      htmls.forEach(function (h) {
        var doc = new DOMParser().parseFromString(h, "text/html");
        doc.querySelectorAll("hb-row[data-ent]").forEach(function (r) {
          var e = r.getAttribute("data-ent"), n = r.querySelector("[data-hb-num]"), open = r.getAttribute("open") || "";
          if (n && /^HB-\d+$/.test(n.textContent.trim()) && !out.hb[e]) out.hb[e] = n.textContent.trim();
          if (/^(agent|puser):/.test(e) && /^(a|p)-card/.test(open) && !out.card[e]) out.card[e] = open;
        });
      });
      index = null;
      return out;
    });
    return extra;
  }

  function build(x) {
    var L = window.HBLive, data = window.HBLIVE_DATA, out = [], all = pages();
    if (!L || !data) return out;
    var label = function (ent, f) {
      var v = L.get(ent, f), t = data.types[ent.split(":")[0]], d = t && t.fields && t.fields[f] && t.fields[f].values && t.fields[f].values[v];
      return d && d.label ? d.label : v;
    };
    var add = function (group, title, sub, keys, phones, go) {
      out.push({ group: group, title: title, sub: sub.filter(function (s) { return s && s !== "-"; }).join(" · "), name: norm(title),
        keys: norm(keys.join(" ")), codes: keys.map(alnum).join(" "), phones: phones.map(digits).filter(Boolean), go: go });
    };
    Object.keys(data.seed).forEach(function (ent) {
      var type = ent.split(":")[0], id = ent.slice(type.length + 1);
      if (L.get(ent, "exists") === "0") return;
      var g = function (f) { var v = L.get(ent, f); return v === "-" ? "" : v; };
      var card = function () { window.HBMock.openCard(ent); };
      var phones = [g("phone"), g("clientPhone"), g("wa")];
      if (type === "client" && can("25-zayavki-card-client.html")) {
        add("Клиенты", g("name"), [g("phone"), g("email")], [g("name"), g("email"), g("tg")], phones, card);
      } else if (/^(req|app|prj)$/.test(type) && can(type === "req" ? "22-zayavki-card-request.html" : "23-zayavki-card-cs.html")) {
        var cl = g("client"), name = g("clientName") || (cl && L.get(cl, "name")) || g("title") || id;
        var hb = x.hb[ent] || (/^HB-/.test(id) ? id : g("hb"));
        add("Заявки", (hb || g("number") || id) + " · " + name, [label(ent, "status"), g("country"), g("po")],
          [hb, id, g("number"), g("po"), g("bitrix"), g("rid"), name], phones.concat(cl ? [L.get(cl, "phone")] : []), card);
      } else if (type === "agent" && can("37-agenty-list.html")) {
        add("Агенты", g("name"), [g("company"), g("phone")], [g("name"), g("company"), g("email"), g("tg"), id], phones,
          function () { if (x.card[ent]) L.go("37-agenty-list.html", x.card[ent], ent); else location.href = "37-agenty-list.html"; });
      } else if ((type === "partner" || type === "puser") && can("30-partnery-list.html")) {
        if (type === "puser" && g("kind") !== "partner") return;
        var co = g("company"), coName = co.indexOf("partner:") === 0 ? L.get(co, "name") : co;
        add("Партнёры", g("name"), [type === "partner" ? g("closer") : coName, g("country")], [g("name"), g("closer"), coName, g("email"), id], phones,
          function () { if (x.card[ent]) L.go("30-partnery-list.html", x.card[ent], ent); else location.href = "30-partnery-list.html"; });
      } else if (type === "cat" && can("47-katalog-projects.html")) {
        add("Проекты", g("name"), [g("dev"), g("city"), g("country")], [g("name"), g("nameRu"), g("dev"), g("city")], [],
          function () { L.go("47-katalog-projects.html", "pj-card", ent); });
      }
    });
    Object.keys(all).forEach(function (file) {
      var p = all[file];
      if (!can(file) || (p.sub && !p.t.parent)) return; /* карточки без своей вкладки открываются из записей */
      add("Страницы", p.t.title, [p.sec.title, p.group], [p.t.title, p.sec.title, p.group], [], function () { location.href = file; });
      out[out.length - 1].file = file;
    });
    /* один человек из двух записей с тем же телефоном: в выдаче одна строка */
    var seen = {};
    return out.filter(function (it) {
      var k = it.group + "|" + it.title + "|" + it.sub + "|" + it.phones.join();
      return seen[k] ? false : (seen[k] = true);
    });
  }

  function near(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, x = a.length, y = b.length;
    while (i < x && a[i] === b[i]) i++;
    while (x > i && y > i && a[x - 1] === b[y - 1]) { x--; y--; }
    return x - i <= 1 && y - i <= 1;
  }
  function match(items, q) {
    var n = norm(q), c = alnum(q), d = digits(q), phoneLike = /^[+\d\s()-]+$/.test(q) && d.length >= 3;
    var hits = items.filter(function (it) {
      if (it.keys.indexOf(n) >= 0) return true;
      if (/\d/.test(c) && c.length >= 3 && it.codes.indexOf(c) >= 0) return true;
      /* «8» в начале номера это тот же «+7» */
      return phoneLike && it.phones.some(function (p) { return p.indexOf(d) >= 0 || d.charAt(0) === "8" && d.length > 3 && p.indexOf("7" + d.slice(1)) === 0; });
    });
    /* опечатка в слове: буква лишняя, пропущена или другая */
    if (!hits.length && n.length > 3 && !/\d/.test(n)) hits = items.filter(function (it) {
      var ks = it.keys.split(/[\s|,.]+/);
      return n.split(/\s+/).every(function (w) { return ks.some(function (k) { return k.indexOf(w) === 0 || w.length > 3 && near(w, k); }); });
    });
    return hits.sort(function (a, b) { return rank(b) - rank(a); }); /* сначала имя с начала строки и номер, оканчивающийся на эти цифры */
    function rank(it) { return (it.name.indexOf(n) === 0 ? 2 : 0) + (phoneLike && it.phones.some(function (p) { return p.slice(-d.length) === d; }) ? 1 : 0); }
  }

  function options() { return Array.prototype.slice.call(box.querySelectorAll('[role="option"]')); }
  function mark(i) {
    var o = options();
    if (!o.length) return;
    active = (i + o.length) % o.length;
    o.forEach(function (x, k) { x.setAttribute("aria-selected", k === active ? "true" : "false"); });
    box.querySelector("input").setAttribute("aria-activedescendant", o[active].id);
    o[active].scrollIntoView({ block: "nearest" });
  }

  function recent() { try { return JSON.parse(localStorage.getItem("hb-search-recent") || "[]"); } catch (e) { return []; /* silent-ok: без хранилища недавних нет */ } }
  /* найденное выделено; не нашлось дословно (опечатка, телефон без пробелов) - строка без выделения */
  function hl(text, q) {
    var esc = window.HB.esc, i = q ? norm(text).indexOf(norm(q)) : -1, len = norm(q).length;
    if (i < 0 || norm(text).length !== text.length) return esc(text);
    return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + len)) + "</mark>" + esc(text.slice(i + len));
  }
  function row(list, title, rows, n, q) {
    var head = document.createElement("p");
    head.className = "eyebrow"; head.setAttribute("role", "presentation"); head.textContent = title;
    list.appendChild(head);
    rows.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button"; b.id = "hbs-" + n++; b.setAttribute("role", "option"); b.setAttribute("data-hb-proxy", ""); b.setAttribute("data-search-item", "");
      b.innerHTML = '<span class="hbct__l1">' + hl(it.title, q) + '</span><span class="hbct__l2">' + hl(it.sub, q) + "</span>";
      b.__go = it.go;
      b.addEventListener("click", function () {
        var k = it.group + "|" + it.title + "|" + it.sub;
        try { localStorage.setItem("hb-search-recent", JSON.stringify([k].concat(recent().filter(function (x) { return x !== k; })).slice(0, 6))); } catch (e) { /* silent-ok: без хранилища недавних нет */ }
      }, true);
      list.appendChild(b);
    });
    return n;
  }
  var OFTEN = ["07-zayavki-sorting.html", "26-perepiski-all.html", "37-agenty-list.html", "47-katalog-projects.html", "30-partnery-list.html", "01-obzor-svodka.html"];
  function often(list, n) {
    var rows = index.filter(function (it) { return it.group === "Страницы" && OFTEN.indexOf(it.file) >= 0; });
    return rows.length ? row(list, "Частые разделы", rows, n) : n;
  }
  function render() {
    var q = box.querySelector("input").value.trim(), list = box.querySelector("[data-search-list]"), note = box.querySelector("[data-search-note]");
    list.textContent = "";
    box.querySelector("input").removeAttribute("aria-activedescendant");
    if (!index) { note.textContent = HINT; note.hidden = false; return; }
    if (!q) { /* до ввода - то, что открывали недавно */
      var last = recent(), was = last.map(function (k) { return index.filter(function (it) { return it.group + "|" + it.title + "|" + it.sub === k; })[0]; }).filter(Boolean);
      note.textContent = HINT; note.hidden = was.length > 0;
      var k = 0;
      if (was.length) {
        k = row(list, "Недавно открывали", was, 0);
        var clear = document.createElement("button");
        clear.type = "button"; clear.className = "btn btn--s btn--quiet"; clear.setAttribute("data-hb-proxy", ""); clear.textContent = "Очистить";
        clear.addEventListener("click", function () { try { localStorage.removeItem("hb-search-recent"); } catch (e) { /* silent-ok: без хранилища недавних нет */ } render(); box.querySelector("input").focus(); });
        list.querySelector(".eyebrow").appendChild(clear);
      }
      often(list, k); mark(0);
      return;
    }
    var found = match(index, q), n = 0;
    note.hidden = found.length > 0;
    note.textContent = "Ничего не найдено. " + HINT;
    GROUPS.forEach(function (g) {
      var rows = found.filter(function (it) { return it.group === g; });
      if (!rows.length) return;
      n = row(list, g + (rows.length > LIMIT ? " · первые " + LIMIT + " из " + rows.length : ""), rows.slice(0, LIMIT), n, q);
    });
    if (!found.length) often(list, n);
    mark(0);
  }

  function create() {
    var tpl = document.createElement("template");
    tpl.innerHTML = window.HB.modalHtml({ id: "hb-search", title: "Поиск по админке", size: "w", body:
      '<div class="stack stack--s hbsearch"><div class="search">' + window.HB.ic("search") + '<input class="input" type="text" role="combobox" aria-expanded="true" aria-controls="hb-search-list" aria-label="Что найти" autocomplete="off" placeholder="Клиент, телефон, HB, агент, партнёр, проект, страница"></div>' +
      '<p class="note" role="status" data-search-note></p><div class="hbsearch__list" id="hb-search-list" role="listbox" aria-label="Результаты" data-search-list></div></div>' });
    box = tpl.content.firstElementChild;
    document.body.appendChild(box);
    var input = box.querySelector("input");
    input.addEventListener("input", render);
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); mark(active + (e.key === "ArrowDown" ? 1 : -1)); }
      else if (e.key === "Enter") { e.preventDefault(); var o = options()[active]; if (o) o.click(); }
    });
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-search-item]");
      if (!b) return;
      window.HB.close(box);
      b.__go();
    });
  }

  function open() {
    if (!window.HB || !window.HBLive || !window.HBShell) return;
    if (!box) create();
    var input = box.querySelector("input");
    index = null; input.value = ""; render();
    if (!box.open) window.HB.open(box, document.activeElement);
    input.focus();
    load().then(function (x) { index = build(x); render(); }).catch(function () {
      var note = box.querySelector("[data-search-note]");
      note.innerHTML = 'Поиск не ответил. <button type="button" class="btn btn--s" data-hb-proxy>Повторить</button>'; note.hidden = false;
      note.querySelector("button").onclick = function () { extra = null; open(); };
    });
  }

  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.code === "KeyK" || e.key === "k")) { e.preventDefault(); open(); }
  });
  window.HBSearch = { open: open };
})();
