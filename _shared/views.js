/* Сохранённые виды списка и строка активных фильтров. Подключается из mock.js на странице, где есть [data-views].
   Разметка (внутри hb-list-screen сразу после hb-list-filter-bar):
     <div slot="filters" data-views="b2b" data-views-for="b2b-list">
       <span hidden data-view-name="Просроченные" data-view-filters="sla=overdue" data-view-sort="Клиент:asc"></span>
     </div>
   Готовый вид: data-view-filters="поле=значение,значение;period:created=7", data-view-tile="Подпись плитки", data-view-q="текст поиска",
   data-view-sort="Заголовок колонки:asc|desc", data-view-off="Колонка|Колонка" (скрытые колонки).
   Свой вид запоминает фильтры, поиск, флажки, плитку, подраздел, сортировку и колонки; хранится в браузере отдельно для каждой роли. */
(function () {
  "use strict";
  if (window.HBViews) return;
  var H = function () { return window.HB; };
  function all(s, r) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
  function text(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
  function role() { return window.HBShell ? window.HBShell.role() : "admin"; }
  function storeKey(v) { return "hb-views:" + v.key + ":" + role(); }
  function own(v) { try { return JSON.parse(localStorage.getItem(storeKey(v))) || []; } catch (e) { return []; } }
  function keep(v, list) {
    try { localStorage.setItem(storeKey(v), JSON.stringify(list)); return true; }
    catch (e) { window.HBLive.toast("Вид не сохранён: хранилище браузера недоступно", "info"); return false; }
  }

  /* ---------- части списка ---------- */
  function scopeOf(el) {
    for (var p = el.parentElement; p; p = p.parentElement) if (p.querySelector(".hblbar")) return p;
    return null;
  }
  function selects(v) { return all(".hblbar__row > .cs", v.scope); }
  function csKey(cs) {
    return cs.getAttribute("data-l-field") || (cs.hasAttribute("data-l-period") ? "period:" + cs.getAttribute("data-l-period") : "") || cs.getAttribute("data-l-text") || csName(cs);
  }
  function csName(cs) { var b = cs.querySelector(".cs__btn"); return (b && b.getAttribute("aria-label")) || "Фильтр"; }
  function csValues(cs) {
    var v = H().selectValue(cs);
    return (Array.isArray(v) ? v : [v]).filter(function (x) { return x !== "" && x != null; });
  }
  function optText(cs, value) {
    var o = all(".cs__opt", cs).filter(function (x) { return x.getAttribute("data-value") === value; })[0];
    if (!o) return value;
    var n = o.querySelector(".cs__t,.cs__n") || o;
    return text(n);
  }
  function setCs(cs, values) {
    var multi = cs.classList.contains("cs--multi"), val = multi ? values : values[0] || "";
    H().selectSet(cs, val);
    cs.dispatchEvent(new CustomEvent("hb-change", { bubbles: true, detail: multi ? { values: val } : { value: val } }));
  }
  function query(v) { return v.scope.querySelector(".hblbar__q input"); }
  function setQuery(v, q) { var i = query(v); if (i && i.value !== q) { i.value = q; i.dispatchEvent(new Event("input", { bubbles: true })); } }
  function checks(v) { return all(".hblbar .check[data-l-check] input", v.scope); }
  function checkKey(i) { return i.closest(".check").getAttribute("data-l-check"); }
  function setCheck(i, on) { if (i.checked !== on) { i.checked = on; i.dispatchEvent(new Event("change", { bubbles: true })); i.dispatchEvent(new Event("input", { bubbles: true })); } }
  function tiles(v) { return all("[data-l-filter]", v.scope); }
  function tileOn(v) { return tiles(v).filter(function (t) { return t.getAttribute("aria-pressed") === "true" && !/\|\s*$/.test(t.getAttribute("data-l-filter")); })[0]; }
  function tileName(t) { var s = t.querySelector("span"); return text(s || t); }
  function setTile(v, src) {
    var cur = tileOn(v);
    if ((cur ? cur.getAttribute("data-l-filter") : "") === src) return;
    if (!src) { var none = tiles(v).filter(function (t) { return /\|\s*$/.test(t.getAttribute("data-l-filter")); })[0]; (none || cur).click(); return; }
    var next = tiles(v).filter(function (t) { return t.getAttribute("data-l-filter") === src; })[0];
    if (next) next.click();
  }
  function pills(v) { return all(".admapp__bar > .fpills > .pill", v.scope); }
  function pillOn(v) { var p = pills(v), i = p.map(function (x) { return x.getAttribute("aria-pressed"); }).indexOf("true"); return i > 0 ? p[i] : null; }
  function setPill(v, value) {
    var p = pills(v), want = p.filter(function (x) { return x.getAttribute("data-value") === value; })[0] || p[0];
    if (want && want.getAttribute("aria-pressed") !== "true") want.click();
  }
  function table(v) { return v.table ? document.getElementById(v.table) : null; }
  function heads(t) { return all(":scope > .hbct__head > [role=columnheader]", t); }
  function headName(h) { return h.getAttribute("data-col-name") || text(h.querySelector(".sort") || h); }
  function sortState(v) {
    var t = table(v), h = t && heads(t).filter(function (x) { return x.hasAttribute("aria-sort"); })[0];
    return h ? { col: headName(h), dir: h.getAttribute("aria-sort") } : null;
  }
  function setSort(v, sort) {
    var t = table(v);
    if (!t) return;
    var cur = sortState(v);
    if (!sort) {
      if (!cur) return;
      /* исходный порядок строк запомнен до первой сортировки */
      (v.order || []).forEach(function (r) { t.appendChild(r); });
      heads(t).forEach(function (h) { if (h.hasAttribute("aria-sort")) { h.removeAttribute("aria-sort"); h.querySelector(".sort use").setAttribute("href", "#i-arrow-up-down"); } });
      all(":scope > .hbct__grp", t).forEach(function (g) { g.hidden = false; });
      return;
    }
    var h = heads(t).filter(function (x) { return headName(x) === sort.col; })[0], b = h && h.querySelector(".sort");
    if (!b) return;
    for (var i = 0; i < 2 && h.getAttribute("aria-sort") !== sort.dir; i++) b.click();
  }
  function remember(v) {
    var t = table(v);
    if (t && !v.order && !sortState(v)) v.order = all(":scope > *:not(.hbct__head)", t);
  }

  /* ---------- состояние ---------- */
  function capture(v) {
    var f = {}, c = [];
    selects(v).forEach(function (cs) { var val = csValues(cs); if (val.length) f[csKey(cs)] = val; });
    checks(v).forEach(function (i) { if (i.checked) c.push(checkKey(i)); });
    var tile = tileOn(v), pill = pillOn(v), q = query(v);
    return { f: f, q: q ? q.value : "", c: c, tile: tile ? tile.getAttribute("data-l-filter") : "", pill: pill ? pill.getAttribute("data-value") : "",
      sort: sortState(v), cols: table(v) && window.HBCols ? window.HBCols.get(v.table) : null };
  }
  function restore(v, st) {
    remember(v);
    setPill(v, st.pill || "");
    selects(v).forEach(function (cs) {
      var want = st.f[csKey(cs)] || [];
      if (csValues(cs).join("\n") !== want.join("\n")) setCs(cs, want);
    });
    setQuery(v, st.q || "");
    checks(v).forEach(function (i) { setCheck(i, st.c.indexOf(checkKey(i)) >= 0); });
    setTile(v, st.tile || "");
    setSort(v, st.sort);
    if (table(v) && window.HBCols) window.HBCols.set(v.table, st.cols);
    soon();
  }
  function presetState(v, el) {
    var f = {}, sort = String(el.getAttribute("data-view-sort") || "").split(":"), tile = el.getAttribute("data-view-tile"), off = el.getAttribute("data-view-off");
    String(el.getAttribute("data-view-filters") || "").split(";").forEach(function (p) {
      var i = p.indexOf("=");
      if (i > 0) f[p.slice(0, i).trim()] = p.slice(i + 1).split(",").map(function (x) { return x.trim(); });
    });
    var found = tile && tiles(v).filter(function (t) { return tileName(t).indexOf(tile) === 0; })[0];
    return { f: f, q: el.getAttribute("data-view-q") || "", c: [], tile: found ? found.getAttribute("data-l-filter") : "", pill: "",
      sort: sort[0] ? { col: sort[0], dir: sort[1] === "desc" ? "descending" : "ascending" } : null, cols: off === null ? null : off.split("|").filter(Boolean) };
  }
  function sig(st) {
    var f = Object.keys(st.f).sort().map(function (k) { return [k, st.f[k]]; });
    return JSON.stringify([f, st.q, st.c.slice().sort(), st.tile, st.pill, st.sort, st.cols && st.cols.slice().sort()]);
  }
  function empty(st) { return { f: {}, q: "", c: [], tile: "", pill: "", sort: st.sort, cols: st.cols }; }

  /* ---------- разметка ---------- */
  function btn(cls, label, attrs) { return '<button type="button" class="' + cls + '" data-hb-proxy ' + attrs + ">" + label + "</button>"; }
  function active(v, st) {
    var out = [], esc = H().esc;
    var chip = function (label, kind, key) {
      out.push(btn("pill", esc(label) + " " + H().ic("x", "ic--16"), 'data-v-off="' + kind + '" data-v-key="' + esc(key) + '" aria-label="Снять фильтр: ' + esc(label) + '"'));
    };
    if (st.tile) { var on = tileOn(v); chip((on.closest("[data-url-filter]") ? "" : "Статус: ") + tileName(on), "tile", ""); }
    selects(v).forEach(function (cs) {
      var val = csValues(cs);
      if (val.length) chip(csName(cs) + ": " + val.map(function (x) { return optText(cs, x); }).join(", "), "f", csKey(cs));
    });
    checks(v).forEach(function (i) { if (i.checked) chip(text(i.closest(".check")), "c", checkKey(i)); });
    if (st.q) chip("Поиск: " + st.q, "q", "");
    return out.length ? '<span class="note">Отобрано:</span>' + out.join("") + btn("btn btn--s btn--quiet", "Снять все", "data-v-clear") : "";
  }
  function render(v) {
    if (!v.scope.isConnected) return;
    remember(v);
    var st = capture(v), now = sig(st), esc = H().esc, mine = own(v);
    var pill = function (name, kind, on) { return btn("pill", esc(name), 'data-v-' + kind + '="' + esc(name) + '" aria-pressed="' + (on ? "true" : "false") + '"'); };
    var current = mine.filter(function (x) { return sig(x.state) === now; })[0];
    var html = v.presets.map(function (p) { var ps = presetState(v, p); if (ps.cols === null) ps.cols = st.cols; if (!ps.sort) ps.sort = st.sort; return pill(p.getAttribute("data-view-name"), "preset", !current && sig(ps) === now); }).join("") +
      mine.map(function (x) { return pill(x.name, "own", current && current.name === x.name); }).join("") +
      (current ? btn("btn btn--s btn--quiet", H().ic("pencil", "ic--16") + "<span>Переименовать</span>", "data-v-rename") + btn("btn btn--s btn--quiet", H().ic("trash-2", "ic--16") + "<span>Удалить вид</span>", "data-v-delete")
        : btn("btn btn--s btn--quiet", H().ic("plus", "ic--16") + "<span>Сохранить вид</span>", "data-v-save"));
    var chips = active(v, st), full = html + "\n" + chips;
    v.current = current ? current.name : "";
    if (v.sig === full) return;
    v.sig = full;
    v.views.innerHTML = '<span class="note">Виды:</span>' + html;
    v.chips.innerHTML = chips;
    v.chips.hidden = !chips;
  }

  /* окно с названием: новый вид или переименование */
  function ask(title, value, done) {
    var d = document.getElementById("hb-view-name");
    if (d) d.remove();
    var tpl = document.createElement("template");
    tpl.innerHTML = H().modalHtml({ id: "hb-view-name", title: title, size: "s",
      body: '<div class="field"><label class="field__l" for="hb-view-input">Название вида</label><input class="input" id="hb-view-input" type="text" maxlength="40" autocomplete="off"><p class="field__err" role="alert" hidden>Введите название</p></div>',
      foot: '<button type="button" class="btn" data-hb-close>Отмена</button><button type="button" class="btn btn--acc" data-hb-proxy data-v-ok>Сохранить вид</button>' });
    d = tpl.content.firstElementChild;
    document.body.appendChild(d);
    var input = d.querySelector("input"), err = d.querySelector(".field__err");
    input.value = value;
    var ok = function () {
      var name = input.value.trim();
      if (!name) { err.hidden = false; input.focus(); return; }
      H().close(d); done(name);
    };
    d.querySelector("[data-v-ok]").addEventListener("click", ok);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok(); } });
    H().open(d, document.activeElement);
    input.focus();
  }

  function act(v, b) {
    var mine = own(v), name = v.current;
    if (b.hasAttribute("data-v-preset")) {
      var p = v.presets.filter(function (x) { return x.getAttribute("data-view-name") === b.getAttribute("data-v-preset"); })[0];
      var st = presetState(v, p), cur = capture(v);
      if (st.cols === null) st.cols = cur.cols;
      restore(v, st);
    } else if (b.hasAttribute("data-v-own")) {
      var x = mine.filter(function (m) { return m.name === b.getAttribute("data-v-own"); })[0];
      if (x) restore(v, x.state);
    } else if (b.hasAttribute("data-v-save")) {
      var state = capture(v);
      ask("Сохранить вид", "", function (n) {
        if (keep(v, own(v).filter(function (m) { return m.name !== n; }).concat({ name: n, state: state }))) window.HBLive.toast("Вид «" + n + "» сохранён");
        soon();
      });
    } else if (b.hasAttribute("data-v-rename")) {
      ask("Переименовать вид", name, function (n) {
        keep(v, own(v).filter(function (m) { return m.name === name || m.name !== n; }).map(function (m) { return m.name === name ? { name: n, state: m.state } : m; }));
        soon();
      });
    } else if (b.hasAttribute("data-v-delete")) {
      var before = mine;
      keep(v, mine.filter(function (m) { return m.name !== name; }));
      window.HBLive.toast("Вид «" + name + "» удалён", "ok", function () { keep(v, before); soon(); });
      soon();
    } else if (b.hasAttribute("data-v-clear")) {
      restore(v, empty(capture(v)));
    } else if (b.hasAttribute("data-v-off")) {
      var s = capture(v), kind = b.getAttribute("data-v-off"), key = b.getAttribute("data-v-key");
      if (kind === "f") delete s.f[key];
      else if (kind === "c") s.c = s.c.filter(function (k) { return k !== key; });
      else s[kind] = "";
      restore(v, s);
    }
  }

  var list = [], timer = 0;
  function soon() { clearTimeout(timer); timer = setTimeout(function () { list.forEach(render); }, 80); }
  function init() {
    all("[data-views]", document).forEach(function (el) {
      if (el.__views) return;
      var scope = scopeOf(el);
      if (!scope) return;
      el.__views = 1;
      var v = { key: el.getAttribute("data-views"), table: el.getAttribute("data-views-for"), scope: scope, presets: all("[data-view-name]", el) };
      v.views = document.createElement("div"); v.views.className = "row--gap"; v.views.setAttribute("role", "group"); v.views.setAttribute("aria-label", "Сохранённые виды");
      v.chips = document.createElement("div"); v.chips.className = "row--gap"; v.chips.setAttribute("role", "group"); v.chips.setAttribute("aria-label", "Активные фильтры"); v.chips.hidden = true;
      /* виды - одной строкой над поиском, активные фильтры - под панелью фильтров */
      var bar = scope.querySelector(".hblbar");
      bar.before(v.views); bar.after(v.chips);
      v.views.classList.add("hbviews");
      var click = function (e) { var b = e.target.closest("button"); if (b) act(v, b); };
      v.views.addEventListener("click", click); v.chips.addEventListener("click", click);
      list.push(v);
    });
    soon();
  }
  ["hb-change", "input", "change", "click", "hb-live-ready"].forEach(function (n) { document.addEventListener(n, soon); });
  window.HBViews = { refresh: soon };
  init();
  document.addEventListener("hb-live-ready", init);
})();
