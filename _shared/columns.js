/* Списки заявок (07, 11, 12, 14, 15): настройка видимых колонок (выбор в localStorage), ширины по содержанию,
   подсказки у номера и кода, фильтр по стране и переход из цифр в отфильтрованный список. Подключается после mock.js.
   Любая другая таблица с атрибутом data-cols получает ту же настройку колонок (ширины остаются свои); на таких страницах файл
   подгружает mock.js. Набор по умолчанию: колонки с data-off скрыты (data-narrow-off только уже 1400px), «Вернуть как было» возвращает его. */
(function () {
  "use strict";
  if (window.HBCols) return;
  /* таблицы разделов «Заявок» повторяют прод (zlist.js): без выбора колонок и без подгонки, на узком экране прокрутка вбок */
  var PROD = /^(sorting-list|unc-list|b2c-list|b2b-list|cold-list|cl-list|media-list|closer-list|closer-list-ro)$/;
  var TIPS = {
    "Номер заявки": "Номер HB есть у каждой заявки. Ниже номер в Bitrix или временный код и дата создания.",
    "Код (PO ID)": "PO ID (Platform Opportunity ID): код обращения клиента на платформе. По нему заявку ищут в Bitrix."
  };
  var COUNTRIES = ["ОАЭ", "Таиланд", "Испания", "Турция", "Португалия", "Греция"];
  function all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function key(id) { return "hb-cols2:" + id; }
  function saved(id) {
    try { return JSON.parse(localStorage.getItem(key(id))); } catch (e) { return null; }
  }
  function defaults(t) { return headCells(t).filter(function (h) { return h.hasAttribute("data-off") || innerWidth >= 768 && innerWidth < 1400 && h.hasAttribute("data-narrow-off"); }).map(function (h) { return colName(h) || h.textContent.trim(); }); }
  function hiddenCols(id) {
    var t = document.getElementById(id);
    return saved(id) || (t ? defaults(t).concat(t.__auto || []) : []);
  }
  /* что прятать, когда колонки не помещаются: сначала справочные, потом остальные справа налево. Колонки из KEEP не прячутся никогда:
     без них список теряет смысл, и строки тогда встают карточками */
  var LOW = /^(Родитель|Тип|Код|Изменен|Обновлен|Канал|Язык|Комментарий|Примечание)/i, KEEP = /(Статус|Этап|Срок|Следующий|Сумма|Заявка|Клиент|Название|Имя|Номер|Партн[её]р|Агент|Источник|заметк|Шаблон|Причин)/i;
  function victim(t) {
    var vis = headCells(t).filter(function (h) { return colName(h) && h.getClientRects().length; }).slice(1);
    if (vis.length < 3) return null;
    vis = vis.filter(function (h) { return !KEEP.test(colName(h)); });
    if (!vis.length) return null;
    var rank = function (h) { return LOW.test(colName(h)) ? 0 : 1; };
    return vis.map(function (h, i) { return { h: h, i: i }; }).sort(function (a, b) { return rank(a.h) - rank(b.h) || b.i - a.i; })[0].h;
  }
  function headCells(t) { return all(":scope > .hbct__head > [role=columnheader]", t); }
  function colName(h) { return h.getAttribute("data-col-name") || ""; }

  /* порядок колонок: имена в localStorage; ячейка помнит исходное место (data-co), перерисованные строки приходят в исходном порядке */
  function orderKey(id) { return "hb-colorder:" + id; }
  function order(id) { try { return JSON.parse(localStorage.getItem(orderKey(id))); } catch (e) { return null; /* silent-ok: без хранилища порядок страницы */ } }
  function arrange(t) {
    var want = order(t.id), heads = headCells(t);
    if (!want && !t.__moved) return;
    var lines = [t.querySelector(":scope > .hbct__head")].concat(all(":scope > .hbct__row", t));
    lines.forEach(function (r) { if (!r.children[0].hasAttribute("data-co")) Array.prototype.forEach.call(r.children, function (c, i) { c.setAttribute("data-co", i); }); });
    /* двигаются только именованные колонки; первая, флажки и действия на месте */
    var named = heads.filter(colName).sort(function (a, b) { return a.getAttribute("data-co") - b.getAttribute("data-co"); }).slice(1);
    var slots = named.map(function (h) { return +h.getAttribute("data-co"); });
    var seq = named.slice();
    if (want) seq.sort(function (a, b) { var x = want.indexOf(colName(a)), y = want.indexOf(colName(b)); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
    var at = heads.map(function (h) { return +h.getAttribute("data-co"); }).sort(function (a, b) { return a - b; });
    slots.forEach(function (slot, k) { at[at.indexOf(slot)] = "m" + k; });
    at = at.map(function (v) { return typeof v === "string" ? +seq[+v.slice(1)].getAttribute("data-co") : v; });
    lines.forEach(function (r) {
      var by = {}; Array.prototype.forEach.call(r.children, function (c) { by[c.getAttribute("data-co")] = c; });
      if (Array.prototype.map.call(r.children, function (c) { return +c.getAttribute("data-co"); }).join() !== at.join()) at.forEach(function (i) { if (by[i]) r.appendChild(by[i]); });
    });
    t.__moved = !!want;
  }
  function move(t, name, step) {
    var names = headCells(t).filter(colName).map(colName).slice(1), i = names.indexOf(name), j = i + step;
    if (i < 0 || j < 0 || j >= names.length) return;
    names.splice(j, 0, names.splice(i, 1)[0]);
    localStorage.setItem(orderKey(t.id), JSON.stringify(names));
    layout(t); sync(t);
  }
  function orderDialog(t) {
    var esc = window.HB.esc, d = document.getElementById("hb-col-order");
    if (d) d.remove();
    var tpl = document.createElement("template");
    tpl.innerHTML = window.HB.modalHtml({ id: "hb-col-order", title: "Порядок колонок", size: "s", body: '<ul class="colorder"></ul>',
      foot: '<button type="button" class="btn btn--acc" data-hb-close>Готово</button>' });
    d = tpl.content.firstElementChild;
    document.body.appendChild(d);
    var draw = function () {
      var names = headCells(t).filter(colName).map(colName).slice(1);
      d.querySelector(".colorder").innerHTML = names.map(function (n, i) {
        var b = function (step, icon, word, off) { return '<button type="button" class="btn btn--icon btn--s btn--quiet" data-hb-proxy data-step="' + step + '" data-name="' + esc(n) + '" aria-label="' + word + ": " + esc(n) + '"' + (off ? " disabled" : "") + ">" + window.HB.ic(icon) + "</button>"; };
        return "<li><span>" + esc(n) + "</span>" + b(-1, "arrow-up", "Выше", i === 0) + b(1, "arrow-down", "Ниже", i === names.length - 1) + "</li>";
      }).join("");
    };
    draw();
    d.addEventListener("click", function (e) {
      var b = e.target.closest("[data-step]");
      if (!b) return;
      move(t, b.getAttribute("data-name"), +b.getAttribute("data-step"));
      draw();
      var again = d.querySelector('[data-step="' + b.getAttribute("data-step") + '"][data-name="' + CSS.escape(b.getAttribute("data-name")) + '"]');
      if (again && !again.disabled) again.focus();
    });
    window.HB.open(d, document.activeElement);
  }

  function picker(t, auto) {
    var heads = headCells(t);
    heads.forEach(function (h) {
      if (h.hasAttribute("data-col-name") || !h.hasAttribute("data-hb-w")) return;
      var name = h.textContent.trim();
      h.setAttribute("data-col-name", name);
      if (TIPS[name]) h.insertAdjacentHTML("beforeend", window.HB.tip(TIPS[name], "Подробнее: " + name));
    });
    if (document.getElementById("cols-" + t.id)) { sync(t); return; }
    if (!heads.some(colName)) return;
    var off = hiddenCols(t.id), m = document.createElement("hb-multi-select");
    m.id = "cols-" + t.id;
    m.setAttribute("aria-label", "Колонки");
    m.setAttribute("placeholder", "Колонки");
    m.setAttribute("short", "");
    heads.filter(function (h) { return colName(h) && !h.hidden; }).forEach(function (h) {
      var o = document.createElement("hb-option");
      o.value = colName(h); o.setAttribute("value", colName(h)); o.textContent = colName(h);
      if (off.indexOf(colName(h)) < 0) o.setAttribute("selected", "");
      m.appendChild(o);
    });
    var box = document.createElement("div");
    box.className = "row--gap";
    box.setAttribute("data-cols-for", t.id);
    if (auto && !t.hasAttribute("data-cols")) box.setAttribute("data-auto", "");
    box.appendChild(m);
    box.insertAdjacentHTML("beforeend", '<button type="button" class="btn btn--s btn--quiet btn--icon" data-cols-order data-hb-proxy aria-label="Порядок колонок" title="Порядок колонок">' + window.HB.ic("arrow-up-down") + "</button>");
    box.insertAdjacentHTML("beforeend", '<button type="button" class="btn btn--s btn--quiet" data-cols-reset data-hb-proxy hidden>Вернуть как было</button>');
    var bar = t.previousElementSibling;
    if (bar && bar.classList.contains("tbar")) bar.appendChild(box); else t.parentElement.insertBefore(box, t);
    sync(t);
  }
  /* «Вернуть как было» видна, только когда набор отличается от набора по умолчанию */
  function sync(t) {
    var b = document.querySelector('[data-cols-for="' + t.id + '"] [data-cols-reset]');
    var cs = document.querySelector('[data-cols-for="' + t.id + '"] .cs'), off = hiddenCols(t.id);
    if (cs) {
      var on = all(".cs__opt", cs).map(function (o) { return o.getAttribute("data-value"); }).filter(function (v) { return off.indexOf(v) < 0; });
      if (all('.cs__opt[aria-selected="true"]', cs).map(function (o) { return o.getAttribute("data-value"); }).join("|") !== on.join("|")) window.HB.selectSet(cs, on);
    }
    if (!b) return;
    var same = !order(t.id) && !saved(t.id);
    if (b.hidden !== same) b.hidden = same;
  }
  /* выбрать набор скрытых колонок (null - по умолчанию): отметки списка, видимость, «Вернуть как было» */
  function setCols(id, off) {
    var t = document.getElementById(id);
    if (!t) return;
    if (off) localStorage.setItem(key(id), JSON.stringify(off)); else localStorage.removeItem(key(id));
    var cs = document.querySelector('[data-cols-for="' + id + '"] .cs'), now = hiddenCols(id);
    if (cs) window.HB.selectSet(cs, all(".cs__opt", cs).map(function (o) { return o.getAttribute("data-value"); }).filter(function (v) { return now.indexOf(v) < 0; }));
    layout(t); sync(t);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cols-reset]");
    if (b) { var id = b.closest("[data-cols-for]").getAttribute("data-cols-for"); localStorage.removeItem(orderKey(id)); setCols(id, null); return; }
    var o = e.target.closest("[data-cols-order]");
    if (o) orderDialog(document.getElementById(o.closest("[data-cols-for]").getAttribute("data-cols-for")));
  });

  /* колонки не помещаются без прокрутки и узких столбиков: второстепенные уходят в «Колонки» (пока набор не выбран руками);
     не помогло и это: строки встают карточками, как на телефоне */
  function layout(t) {
    t.__auto = [];
    t.classList.remove("is-cards");
    for (var fits = paint(t); !fits && !saved(t.id); fits = paint(t)) {
      var h = victim(t);
      if (!h) break;
      t.__auto.push(colName(h));
    }
    if (!fits) {
      if (!saved(t.id)) { t.__auto = []; paint(t); }
      t.classList.add("is-cards"); t.classList.remove("is-fit", "is-tight"); t.removeAttribute("data-pin");
      t.style.removeProperty("--hbct-min");
    }
    if (t.__auto.length) picker(t, true);
    else sync(t);
  }
  function paint(t) {
    arrange(t);
    var off = hiddenCols(t.id), heads = headCells(t);
    var rows = all(":scope > .hbct__row", t);
    heads.forEach(function (h, i) {
      var hide = off.indexOf(colName(h)) >= 0;
      [h].concat(rows.map(function (r) { return r.children[i]; })).forEach(function (c) {
        if (c && c.hasAttribute("data-live-hide") !== hide) c.toggleAttribute("data-live-hide", hide);
      });
    });
    /* какие столбцы сейчас видны: по этому «Следующий шаг» не повторяет дату и имя (kit-additions.css, .hbstep__*) */
    var seen = heads.map(colName).filter(function (n) { return off.indexOf(n) < 0; });
    t.classList.toggle("has-due", seen.indexOf("Срок") >= 0); t.classList.toggle("has-owner", seen.indexOf("Ответственный") >= 0);
    /* data-alt-for="Колонка": вторая строка в другой ячейке, видна, пока сам столбец скрыт */
    all("[data-alt-for]", t).forEach(function (x) {
      var show = off.indexOf(x.getAttribute("data-alt-for")) >= 0, who = "", cell = x.closest(".hbct__c"), row = x.closest("[data-ent]");
      if (show && row && window.HBLive && window.HBLive.get(row.getAttribute("data-ent"), "hasNext") === "1") {
        var ent = row.getAttribute("data-ent");
        who = window.HBLive.get(ent, "nextOwner");
        if (who === window.HBLive.get(ent, "owner")) show = false; /* один человек за шаг и за заявку: имя один раз */
      }
      x.hidden = !show;
      /* разные люди: оба имени с подписью (подпись «шаг:» в строке шага) */
      cell.toggleAttribute("data-two", show && !!who && who !== "-");
    });
    var head = t.querySelector(":scope > .hbct__head");
    if (!t.offsetWidth || !head.offsetWidth || getComputedStyle(head).display === "none") return true;
    hideEmptyActs(head, rows);
    /* карточки на телефоне и так без прокрутки */
    return fit(t, head, rows) || innerWidth < 768;
  }

  /* столбец действий, в котором ни в одной строке ничего не видно, не рисуется (и не закрепляется) */
  function hideEmptyActs(head, rows) {
    var cells = [head.lastElementChild].concat(rows.map(function (r) { return r.lastElementChild; }));
    if (!head.lastElementChild || head.lastElementChild.hasAttribute("data-hb-w")) return;
    cells.forEach(function (c) { c.removeAttribute("data-live-hide"); });
    var used = cells.slice(1).some(function (c) { return all("button,a,input,.hbmenu", c).some(function (x) { return x.getClientRects().length; }); });
    if (!used && rows.some(function (r) { return r.offsetWidth; })) cells.forEach(function (c) { c.setAttribute("data-live-hide", ""); });
  }
  /* ширины колонок по содержимому: не уже самого длинного слова, плашки и кнопки (min-content), свободное место отдаётся
     колонкам с длинным текстом, действия - ровно по кнопкам. Не помещается даже min-content - прокрутка внутри таблицы. */
  function fit(t, head, rows, tight) {
    t.classList.toggle("is-tight", !!tight);
    var idx = [];
    Array.prototype.forEach.call(head.children, function (h, i) { if (h.getClientRects().length) idx.push(i); });
    var n = idx.length;
    if (!n) return true;
    var pin = t.hasAttribute("data-pin");
    /* первый видимый столбец после закреплённого (скрытые между ними не в счёт) получает отступ слева */
    var after = idx[head.children[idx[0]].querySelector("[data-hb-all]") ? 2 : 1];
    [head].concat(rows).forEach(function (r) { Array.prototype.forEach.call(r.children, function (c, i) { if (c.classList.contains("is-after-pin") !== (i === after)) c.classList.toggle("is-after-pin", i === after); }); });
    if (pin) t.removeAttribute("data-pin");
    all(".hbct__l1, .hbct__l2, .cs__btn .cs__val, .hbct__c .hbmenu > .btn > span", t).forEach(function (x) { x.classList.toggle("is-nw", x.textContent.trim().length <= (x.closest(".cs__btn, .hbmenu") ? 15 : 20) && !(x.classList.contains("hbct__l1") && x.closest('[data-work="next"]'))); });
    t.style.setProperty("--hbct-min", "0px");
    t.classList.add("is-fit");
    function measure(mode) {
      t.classList.add("is-measure", mode);
      t.style.setProperty("--hbct-cols", "repeat(" + n + ", " + (mode === "is-mc" ? "min-content" : "max-content") + ")");
      var w = idx.map(function (i) {
        return [head].concat(rows).reduce(function (m, r) { var c = r.children[i]; return c ? Math.max(m, Math.ceil(c.getBoundingClientRect().width)) : m; }, 0);
      });
      t.classList.remove("is-measure", mode);
      return w;
    }
    var mc = measure("is-mc"), mx = measure("is-mx");
    /* замер идёт без закрепления: добавляем отступы по обе стороны его границы (kit-additions.css) */
    if (pin && innerWidth >= 768) {
      var lead = head.children[idx[0]].querySelector("[data-hb-all]") ? 1 : 0;
      [mc, mx].forEach(function (w) { if (w[lead] !== undefined) w[lead] += 12; if (w[lead + 1] !== undefined) w[lead + 1] += 8; });
    }
    if (pin) t.setAttribute("data-pin", "");
    var st = getComputedStyle(head), gap = parseFloat(st.columnGap) || 0;
    var side = parseFloat(st.paddingLeft) + parseFloat(st.paddingRight) + gap * (n - 1);
    var data = idx.map(function (i) { return head.children[i].hasAttribute("data-hb-w"); });
    var first = data.indexOf(true);
    var fixed = idx.map(function (i, k) {
      if (data[k]) return 0;
      if (head.children[i].querySelector("[data-hb-all]")) return 44;
      return Math.max(44, mc[k] + (pin && k === n - 1 && innerWidth >= 768 ? 8 : 0));
    });
    var pref = mc.map(function (m, k) {
      if (!data[k]) return fixed[k];
      var want = k === first ? 214 : mx[k] > 400 ? 200 : 170;
      return Math.max(m, mx[k] > 230 ? want : Math.min(mx[k], 230));
    });
    mc = mc.map(function (m, k) { return data[k] ? m : fixed[k]; });
    var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
    var avail = t.clientWidth - side, w;
    /* столбец с текстом не уже 150px (с длинным 200), пока это не стоит прокрутки: иначе текст встаёт узким столбиком */
    var floor = mc.map(function (m, k) { return data[k] ? Math.max(m, Math.min(mx[k], mx[k] > 400 ? 200 : 150)) : m; });
    /* на широком экране состав списка тот же, что на сайте: колонки уходят, только если иначе прокрутка; уже - ещё и ради ширины текста */
    var ok = sum(innerWidth >= 1400 ? mc : floor) <= avail + 1;
    if (sum(floor) <= avail) { mc = floor; pref = pref.map(function (x, k) { return Math.max(x, floor[k]); }); }
    /* не хватает нескольких пикселей: сначала узкие промежутки и поля кнопок, прокрутка только потом */
    if (!tight && sum(mc.map(function (m, k) { return data[k] ? m : fixed[k]; })) > avail) { if (pin) t.setAttribute("data-pin", ""); return fit(t, head, rows, true); }
    var mix = function (a, b) { var k = (avail - sum(a)) / ((sum(b) - sum(a)) || 1); return a.map(function (x, i) { return x + (b[i] - x) * k; }); };
    /* прокрутка неизбежна: первый столбец и действия остаются на месте */
    if (sum(mc) > avail + 1 && !pin) t.setAttribute("data-pin", "");
    if (sum(mc) >= avail) w = mc;
    else if (sum(pref) >= avail) {
      /* тесно: сначала первый столбец добирает до 170px (название не выше трёх строк), потом остальные */
      var base = mc.slice(), lead = data.indexOf(true);
      base[lead] += Math.max(0, Math.min(avail - sum(mc), Math.min(170, pref[lead]) - mc[lead]));
      w = sum(pref) - sum(base) < 1 ? base : mix(base, pref);
    }
    else {
      /* свободное место получают столбцы с самым длинным текстом: пропорционально тому, сколько им не хватает до одной строки */
      var need = pref.map(function (x, k) { return data[k] ? Math.max(0, mx[k] - x) : 0; });
      /* есть столбцы с предложениями (в среднем больше 90 знаков в ячейке): всё свободное сначала им */
      var len = idx.map(function (i, k) { return data[k] ? rows.reduce(function (s, r) { return s + (r.children[i] ? r.children[i].innerText.trim().length : 0); }, 0) / (rows.length || 1) : 0; });
      var top = Math.max.apply(null, len), long = len.map(function (x) { return top > 90 && x >= top * 0.6; });
      if (long.indexOf(true) >= 0) need = need.map(function (x, k) { return long[k] ? x : 0; });
      var free = avail - sum(pref), lack = sum(need);
      if (lack >= free) w = pref.map(function (x, k) { return x + need[k] * free / (lack || 1); });
      else {
        var share = pref.map(function (x, k) { return data[k] ? x + need[k] : 0; });
        w = pref.map(function (x, k) { return x + need[k] + (free - lack) * share[k] / (sum(share) || 1); });
      }
    }
    w = w.map(Math.floor);
    t.style.setProperty("--hbct-cols", w.map(function (x) { return x + "px"; }).join(" "));
    t.style.setProperty("--hbct-min", Math.ceil(sum(w) + side) + "px");
    return ok;
  }

  /* значения пункта «Страна»: все значения поля country, в которых названа эта страна (у запроса их может быть несколько) */
  function countries() {
    var seed = (window.HBLIVE_DATA || {}).seed || {}, vals = {};
    Object.keys(seed).forEach(function (k) { if (/^(req|app|prj):/.test(k)) vals[window.HBLive.get(k, "country")] = 1; });
    all(".cs[data-country] .cs__opt").forEach(function (o) {
      var name = o.getAttribute("data-country-name") || o.textContent.trim();
      if (COUNTRIES.indexOf(name) < 0) return;
      o.setAttribute("data-country-name", name);
      var v = [name].concat(Object.keys(vals).filter(function (x) { return x !== name && x.indexOf(name) >= 0; })).join("||");
      if (o.getAttribute("data-value") !== v) o.setAttribute("data-value", v);
    });
  }

  /* строки главного списка без серых «Уже в работе» и ещё не созданных заявок */
  function listRows(t) {
    return all(":scope > .hbct__row", t).filter(function (r) {
      var e = r.getAttribute("data-ent");
      return e && !r.querySelector(".hbct__fgn") && window.HBLive.get(e, "exists") !== "0";
    });
  }
  function counts() {
    var exec = document.getElementById("exec-tbl"), main = document.getElementById("b2b-list") || document.getElementById("cl-list");
    if (exec && main) {
      var rows = listRows(main);
      all(":scope > .hbct__row", exec).forEach(function (r) {
        var who = r.getAttribute("data-owner");
        ["", "ok", "overdue", "norep"].forEach(function (sla, i) {
          var n = rows.filter(function (x) {
            var e = x.getAttribute("data-ent");
            return (window.HBLive.get(e, "owner") || "-") === who && (!sla || window.HBLive.get(e, "sla") === sla);
          }).length;
          var cell = r.children[i + 1];
          var html = n ? '<button type="button" class="btn btn--link btn--s" data-num="' + main.id + '" data-owner="' + who + '" data-sla="' + sla + '">' + n + "</button>" : '<span class="hbct__l1">0</span>';
          if (cell.getAttribute("data-num-html") !== html) { cell.setAttribute("data-num-html", html); cell.innerHTML = html; }
        });
      });
    }
    /* «заявок: N» в заголовке клиента ведёт в список, отобранный по этому клиенту */
    all("#cl-list > .hbct__grp > div").forEach(function (g) {
      if (g.querySelector("button")) return;
      var name = g.textContent.split(" +")[0];
      g.innerHTML = g.innerHTML.replace(/заявок: (\d+)/, '<button type="button" class="btn btn--link btn--s" data-client="' + name + '">заявок: $1</button>');
    });
  }
  function pick(bar, field, value) {
    var cs = bar.querySelector('.cs[data-l-field="' + field + '"]');
    if (!cs) return;
    window.HB.selectSet(cs, value);
    cs.dispatchEvent(new CustomEvent("hb-change", { bubbles: true, detail: { value: value } }));
  }
  /* список, сброшенный до «всё», в виде «Список» */
  function openList(id) {
    var t = document.getElementById(id), screen = t.closest("section.stack");
    var bar = screen.querySelector(".hblbar"), view = screen.querySelector('.admapp__bar [data-value="list"]'), allPill = screen.querySelector('.fpills .pill[data-l-filter$="|"]');
    var reset = bar.querySelector(".hblbar__reset");
    if (!reset.hidden) reset.click();
    if (allPill && allPill.getAttribute("aria-pressed") !== "true") allPill.click();
    if (view) view.click();
    return bar;
  }
  document.addEventListener("click", function (e) {
    var n = e.target.closest("button[data-num], button[data-client]");
    if (!n) return;
    if (n.hasAttribute("data-client")) {
      var q = openList("cl-list").querySelector(".hblbar__q input");
      q.value = n.getAttribute("data-client");
      q.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
      var d = n.closest("dialog");
      if (d) window.HB.close(d);
      var bar = openList(n.getAttribute("data-num"));
      pick(bar, "owner", n.getAttribute("data-owner"));
      if (n.getAttribute("data-sla")) pick(bar, "sla", n.getAttribute("data-sla"));
    }
    document.getElementById(n.getAttribute("data-num") || "cl-list").scrollIntoView({ block: "center" });
  });
  document.addEventListener("hb-change", function (e) {
    var box = e.target.closest && e.target.closest("[data-cols-for]");
    if (!box) return;
    var t = document.getElementById(box.getAttribute("data-cols-for"));
    var off = all(".cs__opt", box).filter(function (o) { return o.getAttribute("aria-selected") !== "true"; }).map(function (o) { return o.getAttribute("data-value"); });
    localStorage.setItem(key(t.id), JSON.stringify(off));
    layout(t); sync(t);
  });

  /* запись в атрибут того же значения (hidden = true у уже скрытого) ничего не меняет: без этой проверки соседние скрипты,
     отвечающие на hb-layout, и этот наблюдатель будили друг друга без конца */
  var timer = 0, watch = new MutationObserver(function (ms) {
    if (ms.some(function (m) { return m.type !== "attributes" || m.oldValue !== m.target.getAttribute(m.attributeName); })) soon();
  });
  function run() {
    watch.disconnect();
    /* замер ширин на миг меняет высоту таблиц: страница не должна уезжать (иначе только что открытый список сразу закрывается) */
    var y = window.scrollY, root = document.documentElement;
    root.style.overflowAnchor = "none";
    /* до готовности данных (первый resize на телефоне) читать их нечем */
    if (window.HBLive) { countries(); counts(); }
    all(".hbct").forEach(function (t) {
      /* таблицы «как на проде» (zlist.js): выбора колонок у них нет */
      var prod = PROD.test(t.id);
      if (!prod && t.hasAttribute("data-cols")) picker(t);
      if (t.id && !(prod && innerWidth >= 768)) layout(t);
    });
    /* обрезанный после третьей строки текст целиком виден в подсказке */
    all(".hbct.is-fit :is(.hbct__l1, .hbct__l2)").forEach(function (x) { if (!x.title && x.scrollHeight > x.clientHeight + 1) x.title = x.textContent.trim(); });
    document.dispatchEvent(new Event("hb-layout"));
    if (window.scrollY !== y) window.scrollTo({ top: y, behavior: "instant" });
    root.style.overflowAnchor = "";
    watch.observe(document.body, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["hidden", "class", "data-mock-role", "open"] });
  }
  function soon() { clearTimeout(timer); timer = setTimeout(run, 60); }
  window.HBCols = { get: function (id) { return saved(id); }, set: setCols };
  document.addEventListener("hb-live-ready", soon);
  if (window.HBLive) soon(); /* подгружен после готовности данных */
  window.addEventListener("resize", soon);
  window.addEventListener("load", function () { setTimeout(soon, 300); });
})();
