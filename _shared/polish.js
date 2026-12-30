/* Общие удобства всех страниц макета: шапка таблицы на виду при прокрутке, память сортировки, подсветка найденного, проверка почты,
   телефона и дат при уходе из поля, счётчик скрытых колонок, недописанное вложение, «Назад» закрывает шторку. */
(function () {
  if (window.HBPolish) return;
  window.HBPolish = 1;
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var page = location.pathname.split("/").pop();
  var EMBED = document.documentElement.hasAttribute("data-card-embed");

  /* ---------- шапка таблицы ---------- */
  var raf = 0;
  function heads() {
    raf = 0;
    if (innerWidth < 768 || EMBED) return;
    var top = 0;
    all(".mockbar,.kab__top").forEach(function (x) { if (/sticky|fixed/.test(getComputedStyle(x).position) && x.getClientRects().length) top = Math.max(top, x.getBoundingClientRect().bottom); });
    document.documentElement.style.setProperty("--hb-top", Math.round(top) + "px");
    all(".hbct").forEach(function (t) {
      var h = t.firstElementChild, bulk = t.id && document.querySelector('.hbbulk[data-for="' + t.id + '"]:not([hidden])');
      if (!h || !t.getClientRects().length || t.closest("dialog")) return;
      var r = t.getBoundingClientRect(), room = t.offsetHeight - h.offsetHeight * 3;
      var edge = top + (bulk && bulk.getClientRects().length ? bulk.offsetHeight : 0);
      var y = r.top < edge && room > 0 ? Math.min(edge - r.top, room) : 0;
      if (h.__y === y) return;
      h.__y = y;
      h.style.transform = y ? "translateY(" + Math.round(y) + "px)" : "";
      h.classList.toggle("is-stuck", y > 0);
    });
  }
  function headsSoon() { if (!raf) raf = requestAnimationFrame(heads); }
  addEventListener("scroll", headsSoon, { passive: true });
  addEventListener("resize", headsSoon);
  document.addEventListener("change", headsSoon);
  document.addEventListener("hb-layout", headsSoon);

  /* ---------- сортировка помнится ---------- */
  function sorts() {
    all(".hbct[id]").forEach(function (t) {
      if (t.querySelector(".hbct__head [aria-sort]")) return;
      var v = "";
      try { v = localStorage.getItem("hb-sort:" + page + ":" + t.id) || ""; } catch (e) { /* silent-ok: без хранилища - порядок страницы */ }
      if (!v) return;
      var p = v.split("|"), b = all(".hbct__head .sort", t).filter(function (x) { return x.parentElement.textContent.trim() === p[0]; })[0];
      if (!b) return;
      t.__noSave = true;
      b.click(); if (p[1] === "descending") b.click();
      t.__noSave = false;
    });
  }

  /* ---------- скрытые колонки: сколько их ---------- */
  function hiddenCount() {
    all("[data-cols-for]").forEach(function (x) {
      var n = all('.cs__opt[aria-selected="false"]', x).length, b = x.querySelector(".cs__btn");
      if (!b) return;
      if (n) b.setAttribute("data-cols-off", "скрыто " + n); else b.removeAttribute("data-cols-off");
    });
  }

  /* ---------- найденное подсвечено (без правки разметки) ---------- */
  function marks() {
    if (!window.CSS || !CSS.highlights || !window.Highlight) return;
    var list = [];
    all(".hblbar__q input, input[data-hb-filter]").forEach(function (i) {
      var q = i.value.trim().toLowerCase();
      if (q.length < 2 || !i.getClientRects().length) return;
      var bar = i.closest(".hblbar"), box = i.hasAttribute("data-hb-filter") ? document.getElementById(i.getAttribute("data-hb-filter")) : bar && bar.parentElement;
      if (!box) return;
      var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), t;
      while ((t = w.nextNode()) && list.length < 400) {
        if (!t.parentElement.closest(".hbct__row,[data-ent],.hb-card,.zk-tree")) continue;
        var v = t.nodeValue.toLowerCase().replace(/[\u00a0\u202f]/g, " "), k = -1;
        while ((k = v.indexOf(q, k + 1)) >= 0) { var r = document.createRange(); r.setStart(t, k); r.setEnd(t, k + q.length); list.push(r); }
      }
    });
    if (list.length) CSS.highlights.set("hb-found", new (Function.prototype.bind.apply(Highlight, [null].concat(list)))()); else CSS.highlights.delete("hb-found");
  }

  /* ---------- проверка поля, когда из него вышли ---------- */
  function say(inp, text) {
    var box = inp.closest(".field") || inp.closest(".dpick") || inp.parentElement, p = box.querySelector("[data-live-err]");
    if (!text) { if (box.hasAttribute("data-fmt")) { box.removeAttribute("data-fmt"); box.removeAttribute("data-live-need"); box.classList.remove("is-err"); inp.removeAttribute("aria-invalid"); if (p) p.remove(); } return; }
    if (!p) { p = document.createElement("p"); p.className = "field__err"; p.setAttribute("role", "alert"); p.setAttribute("data-live-err", ""); box.appendChild(p); }
    p.innerHTML = window.HB.ic("circle-alert"); p.appendChild(document.createTextNode(text));
    box.setAttribute("data-fmt", ""); box.setAttribute("data-live-need", ""); box.classList.add("is-err"); inp.setAttribute("aria-invalid", "true");
  }
  function phone(v) {
    var d = v.replace(/\D/g, "");
    if (/^\s*8/.test(v) && d.length === 11) d = "7" + d.slice(1);
    if (/^\s*00/.test(v)) d = d.slice(2);
    var cut = function (a) { var o = [], i = 0; a.forEach(function (n) { o.push(d.slice(i, i + n)); i += n; }); return "+" + o.join(" "); };
    if (/^971\d{9}$/.test(d)) return cut([3, 2, 3, 2, 2]);
    if (/^7\d{10}$/.test(d)) return cut([1, 3, 3, 2, 2]);
    if (/^90\d{10}$/.test(d)) return cut([2, 3, 3, 2, 2]);
    if (/^66\d{9}$/.test(d)) return cut([2, 2, 3, 4]);
    return v.trim();
  }
  var labelOf = function (i) { var b = i.closest(".field"), l = b && b.querySelector("label,legend"); return (l ? l.textContent : "") + " " + (i.getAttribute("aria-label") || ""); };
  function check(i) {
    var v = i.value.trim(), dp = i.closest(".dpick");
    if (dp && i.matches(".inwrap > input")) {
      var ins = all(".inwrap > input", dp), a = window.HB.parseDate(ins[0].value), b = ins[1] && window.HB.parseDate(ins[1].value), d = window.HB.parseDate(v);
      if (!v) { say(i, ""); return true; }
      if (!d) { say(i, "Такой даты нет. Напишите, например, 15.12.2026"); return false; }
      if (a && b && b < a) { say(i, "Окончание раньше начала. Поменяйте даты местами"); return false; }
      say(i, ""); return true;
    }
    if (i.matches("textarea,[type=search],.cs__q,[role=combobox]") || i.closest(".hblbar")) return true;
    if (i.type === "email" || (i.type === "text" && /^(e-?mail|почта|электронная почта)\b/i.test(labelOf(i).trim()))) {
      var bad = v && v.split(/[,;]\s*/).some(function (x) { return x && !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(x); });
      say(i, bad ? "Проверьте адрес: он выглядит как name@mail.com" : ""); return !bad;
    }
    if (i.type === "tel") {
      var n = v.replace(/\D/g, "").length, no = v && (n < 8 || n > 15);
      if (v && !no) { var f = phone(v); if (f !== i.value) { i.value = f; i.dispatchEvent(new Event("input", { bubbles: true })); } }
      say(i, no ? "Номер целиком с кодом страны, например +971 50 123 45 67" : ""); return !no;
    }
    return true;
  }
  document.addEventListener("change", function (e) {
    var i = e.target;
    if (!i.matches || !i.matches("input,textarea")) return;
    if (i.matches(".dpick > .inwrap > input")) { var d = window.HB.parseDate(i.value); if (d) i.value = window.HB.ruDate(d); }
    setTimeout(function () { check(i); }, 0); /* после live.js: он на change снимает прежнюю ошибку */
  }, true);
  /* неверный формат не отправляется */
  function guard(e, box) {
    var bad = all("input", box).filter(function (i) { return i.getClientRects().length && i.value.trim() && !check(i); });
    if (!bad.length) return;
    e.preventDefault(); e.stopImmediatePropagation(); bad[0].focus();
  }
  addEventListener("submit", function (e) { if (e.target.matches && e.target.matches("form.modal__in")) guard(e, e.target); }, true);
  addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-act],button[data-hb-save]");
    if (!b || b.type === "submit" || b.closest("[data-hb-close]") || !/^(Сохранить|Отправить|Добавить|Создать|Применить)/.test(b.textContent.trim())) return;
    var box = b.closest("dialog,.panel,form");
    if (box) guard(e, box);
  }, true);

  /* ---------- написано «во вложении», а файла нет ---------- */
  addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".mcomp button[type=submit],.mcomp [data-hb-send]"), c = b && b.closest(".mcomp"), ta = c && c.querySelector("textarea");
    if (!ta || !/(во вложении|прикрепля|прикладыва|в приложении|attached|attachment)/i.test(ta.value) || c.querySelector(".mcomp__files > *") || c.__asked === ta.value) return;
    e.preventDefault(); e.stopImmediatePropagation();
    c.__asked = ta.value;
    var p = c.querySelector("[data-noatt]") || document.createElement("p");
    p.className = "field__err"; p.setAttribute("data-noatt", ""); p.setAttribute("role", "alert");
    p.innerHTML = window.HB.ic("paperclip"); p.appendChild(document.createTextNode("В тексте говорится о вложении, а файла нет. Приложите его или нажмите «Отправить» ещё раз"));
    c.appendChild(p);
    ta.addEventListener("input", function () { p.remove(); }, { once: true });
  }, true);

  /* ---------- уход со страницы с несохранённой формой ---------- */
  var dirty = null;
  document.addEventListener("input", function (e) {
    var i = e.target;
    if (!e.isTrusted || !i.matches || !i.matches("input:not([type=search]),textarea") || i.closest("dialog,.hblbar,.mcomp,.dpick,.period")) return;
    var box = i.closest("form,.panel,.sec");
    if (box && all("button", box).some(function (b) { return /^Сохранить/.test(b.textContent.trim()); })) dirty = box;
  }, true);
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("button"); if (b && dirty && dirty.contains(b) && /^(Сохранить|Отмен|Сбросить)/.test(b.textContent.trim())) dirty = null; }, true);
  addEventListener("beforeunload", function (e) { if (dirty && dirty.isConnected) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- кнопка в пустой выдаче ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-hb-emptyreset]");
    if (!b) return;
    var em = b.closest("[data-live-empty],[data-hb-empty-for]"), id = em.getAttribute("data-hb-empty-for");
    if (id) { all('input[data-hb-filter="' + id + '"]').forEach(function (i) { i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); i.focus(); }); return; }
    var bar = em.previousElementSibling && em.previousElementSibling.matches(".hblbar") ? em.previousElementSibling : em.parentElement.querySelector(".hblbar");
    var rs = bar && bar.querySelector(".hblbar__reset"), q = bar && bar.querySelector(".hblbar__q input");
    if (rs && !rs.hidden) rs.click();
    if (q && q.value) { q.value = ""; q.dispatchEvent(new Event("input", { bubbles: true })); }
  });

  /* ---------- «Назад» закрывает шторку, а не уводит со страницы ---------- */
  if (!EMBED && window.parent === window) {
    var mine = function () { return history.state && history.state.hbDrawer; };
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        var d = m.target;
        if (!d.matches || !d.matches("dialog.drawer")) return;
        if (d.open && !mine()) { try { history.pushState({ hbDrawer: 1 }, ""); } catch (e) { /* silent-ok: файл открыт с диска, «Назад» работает по-старому */ } }
        else if (!d.open && mine() && !document.querySelector("dialog.drawer[open]")) setTimeout(function () { if (mine() && !leaving && !going && !document.querySelector("dialog.drawer[open]")) { going = true; history.back(); } }, 120);
      });
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    var leaving = false, going = false; /* два закрытия подряд не должны шагать назад дважды */
    addEventListener("beforeunload", function () { leaving = true; });
    addEventListener("popstate", function () { going = false; if (mine()) return; var o = all("dialog.drawer[open]").pop(); if (o) window.HB.ask(o); if (o && o.open) history.pushState({ hbDrawer: 1 }, ""); });
  }

  /* ---------- «До 155 знаков: 120 из 155» считает по мере ввода ---------- */
  function count(i) {
    var h = i.closest(".field"), p = h && h.querySelector(".field__hint"), m = p && /^До (\d+) знаков/.exec(p.textContent);
    if (!m) return;
    var n = i.value.length;
    p.textContent = "До " + m[1] + " знаков: " + n + " из " + m[1] + (n > +m[1] ? ", лишних " + (n - m[1]) : "");
    p.classList.toggle("is-over", n > +m[1]);
  }
  document.addEventListener("input", function (e) { if (e.target.matches && e.target.matches("textarea,input")) count(e.target); });

  /* ---------- предпросмотр загрузки: только строки с ошибкой ---------- */
  document.addEventListener("change", function (e) {
    var b = e.target.closest && e.target.closest("[data-only-bad]");
    if (b) all("#" + b.getAttribute("data-only-bad") + " > .hbct__row").forEach(function (r) { r.hidden = e.target.checked && !r.querySelector(".badge--refused,.badge--err"); });
  });

  /* ---------- меню строки: одно действие показано кнопкой, многоточие у пунктов с вводом ---------- */
  function menus() {
    all(".hbmenu__i[data-open]").forEach(function (b) {
      var d = document.getElementById(b.getAttribute("data-open"));
      if (d && d.matches(".modal") && d.querySelector(".field :is(textarea,input:not([type=hidden]),.cs__btn)")) b.setAttribute("data-asks", "");
    });
    all(".hbct__acts .hbmenu").forEach(function (m) {
      var its = all(".hbmenu__l > li", m).filter(function (li) { var i = li.firstElementChild; return !li.hidden && i && !i.hidden && getComputedStyle(i).display !== "none" && getComputedStyle(li).display !== "none"; });
      var trig = m.querySelector("[popovertarget]"), one = m.querySelector("[data-one]"), it = its.length === 1 && its[0].firstElementChild;
      if (one && one.__it !== it) { one.remove(); one = null; }
      trig.hidden = !!it;
      if (!it || one) return;
      one = document.createElement("button");
      one.type = "button"; one.className = "btn btn--icon btn--quiet" + (it.classList.contains("hbmenu__i--danger") ? " is-danger" : ""); one.setAttribute("data-one", ""); one.setAttribute("data-hb-proxy", "");
      var ic = it.querySelector(".ic"), t = it.textContent.trim();
      one.innerHTML = ic ? ic.outerHTML : window.HB.ic("arrow-right"); one.setAttribute("aria-label", t); one.setAttribute("data-tip", t);
      one.__it = it;
      one.addEventListener("click", function (e) { e.stopPropagation(); it.click(); });
      m.appendChild(one);
    });
  }

  /* ---------- изменённая строка коротко подсвечена ---------- */
  var touched = {}, live = 0;
  document.addEventListener("hb-live-ready", function () { live = 1; });
  document.addEventListener("hb-ent-changed", function (e) {
    if (!live) return;
    if (!Object.keys(touched).length) setTimeout(function () {
      var l = touched; touched = {};
      all(".hbct__row[data-ent]").forEach(function (r) { if (l[r.getAttribute("data-ent")]) { r.classList.add("is-touched"); setTimeout(function () { r.classList.remove("is-touched"); }, 1600); } });
    }, 80);
    touched[e.detail] = 1;
  });

  /* ---------- раскрытые секции помнятся до закрытия вкладки ---------- */
  function secKey(d) { var s = d.querySelector("summary"), t = s && (s.querySelector("h2,h3,b,span") || s).textContent.replace(/[\d\s]+/g, " ").trim(); return t ? "hb-open:" + page + location.search + ":" + t : ""; }
  function sections() { all("main details").forEach(function (d) { if (d.__kept || d.closest("dialog")) return; d.__kept = 1; try { var v = sessionStorage.getItem(secKey(d)); if (v) d.open = v === "1"; } catch (e) { /* silent-ok: без хранилища секции как в разметке */ } }); }
  document.addEventListener("click", function (e) {
    var s = e.isTrusted && e.target.closest && e.target.closest("main details > summary");
    if (s) setTimeout(function () { var d = s.parentElement, k = secKey(d); try { if (k) sessionStorage.setItem(k, d.open ? "1" : "0"); } catch (x) { /* silent-ok */ } }, 0);
  });

  /* ---------- всё видно на одной странице: выбор «По 50» не нужен ---------- */
  function sizes() {
    all(".clfoot").forEach(function (x) {
      var m = /Показано (?:1-)?([\d\s\u00a0\u202f]+) из ([\d\s\u00a0\u202f]+)/.exec(x.textContent), c = x.querySelector(".cs"), n = m && +m[2].replace(/\D/g, "");
      if (c) c.hidden = !!m && +m[1].replace(/\D/g, "") >= n && n <= 25;
    });
  }

  /* ---------- у клиента одна заявка: отдельный заголовок группы повторял бы строку под ним ---------- */
  function singles() { all(".hbct__grp, .hbct__row:has(> .hbct__fgn), .hbct__row:has(.hbct__fgn)").forEach(function (g) { g.classList.toggle("is-single", /заявок: 1(?!\d)/.test(g.textContent)); }); }

  /* ---------- кнопка-значок подписана при наведении ---------- */
  function tips() { all(".btn--icon[aria-label]:not([data-tip]):not([title]):not(.x)").forEach(function (b) { b.setAttribute("data-tip", b.getAttribute("aria-label")); }); all(".files__b:not([title])").forEach(function (b) { b.title = b.textContent.trim(); }); }

  var timer = 0;
  function later() { clearTimeout(timer); timer = setTimeout(function () { sorts(); sections(); tips(); sizes(); singles(); menus(); hiddenCount(); marks(); heads(); }, 60); }
  document.addEventListener("hb-live-ready", later);
  document.addEventListener("hb-live-applied", later);
  document.addEventListener("hb-layout", later);
  document.addEventListener("hb-change", later);
  document.addEventListener("input", function (e) { if (e.target.matches && e.target.matches(".hblbar__q input,input[data-hb-filter],input[data-l-q]")) later(); });
  later();
})();
