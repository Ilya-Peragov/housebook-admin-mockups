/* «Переписки» (26, 27): список слева, беседа справа; на телефоне беседа вместо списка, назад - стрелка.
   «Все / Клиенты / Агенты», закрытые скрыты и «С завершёнными», поиск по фразе с «Открыть фрагмент»,
   числа на кнопках отбора равны числу строк; порядок: новые сверху. */
(function () {
  var CLOSED = /^(finished|bitrix|refused)$/, all = false, openOnly = false, q = "", hit = "", mine = true, kind = "all";
  var params = new URLSearchParams(location.search);
  function norm(s) { return String(s || "").toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim(); }
  function digits(s) { return String(s || "").replace(/\D/g, ""); }
  function get(e, f) { var v = window.HBLive.get(e, f); return v && v !== "-" ? String(v) : ""; }
  function list() { return document.querySelector("[data-pp-list]"); }
  function rows() { return Array.prototype.slice.call(document.querySelectorAll("[data-pp-list] > li[data-ent]")); }
  var cur = "";
  function panelOf(ent) { return document.getElementById(ent.indexOf("dlg:") === 0 ? "pp-detail" : "cl-detail"); }
  function conv() { return (cur && panelOf(cur)) || document.querySelector("[data-pp-conv]"); }
  function initials(n) { return /^[+\d]/.test(n) || /^(Номер|Переписка)/.test(n) ? "#" : n.split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0); }).join(""); }
  function byName(type, name) {
    var S = window.HBLIVE_DATA.seed;
    return Object.keys(S).filter(function (k) { return k.indexOf(type + ":") === 0 && get(k, "name") === name; })[0] || "";
  }
  /* реплики беседы из ленты в разметке */
  function thread(e) {
    return Array.prototype.map.call(document.querySelectorAll('[data-pp-conv] hb-thread[data-events="' + e + '"] .bub, [data-pp-conv] [data-events="' + e + '"] .bub'), function (b) { return b.textContent; }).join(" ");
  }
  function found(row) {
    if (!q) return true;
    var e = row.getAttribute("data-ent"), name = row.querySelector("b").textContent.trim();
    var person = byName("client", name) || byName("agent", name);
    var phone = get(e, "phone") || (person && get(person, "phone"));
    var text = norm([row.textContent, row.querySelector("[data-pp-open]").title, e, get(e, "reqText"), get(e, "sub"), phone, thread(e)].join(" ")), d = digits(q);
    return text.indexOf(norm(q)) >= 0 || (d.length >= 3 && /^[\d\s+()-]+$/.test(q) && (digits(phone) + " " + digits(e + " " + get(e, "reqText") + " " + row.textContent)).indexOf(d) >= 0);
  }
  function holds(row, cond) {
    if (!cond) return true;
    var m = /^([a-z,]+)\.(\w+)=(.*)$/.exec(cond), e = row.getAttribute("data-ent");
    return !!m && m[1].split(",").indexOf(e.split(":")[0]) >= 0 && m[3].split(",").indexOf(get(e, m[2])) >= 0;
  }
  function wantsClosed(cond) { var v = (cond || "").split("=")[1]; return !!v && v.split(",").every(function (x) { return CLOSED.test(x); }); }
  function hidden(row, cond) {
    var closed = CLOSED.test(get(row.getAttribute("data-ent"), "state"));
    if (q) return !found(row) || (openOnly && closed);
    return closed && !all && !wantsClosed(cond);
  }
  function at(row) {
    var v = get(row.getAttribute("data-ent"), "lastAt"), m = /(\d\d)\.(\d\d)\.(\d{4}) (\d\d):(\d\d)/.exec(v);
    return m ? +(m[3] + m[2] + m[1] + m[4] + m[5]) : 0;
  }
  /* сколько мы ждём ответа: от последнего сообщения до «сейчас» макета, 14.12.2026 12:00 */
  function since(e) {
    var m = /(\d\d)\.(\d\d)\.(\d{4}) (\d\d):(\d\d)/.exec(get(e, "lastAt"));
    var h = m ? Math.floor((Date.UTC(2026, 11, 14, 12, 0) - Date.UTC(+m[3], m[2] - 1, +m[1], +m[4], +m[5])) / 36e5) : 0;
    return h < 1 ? "" : h < 24 ? " " + h + " ч" : " " + Math.floor(h / 24) + " дн";
  }
  function toggle(el, cls, on) { if (el && el.classList.contains(cls) !== on) el.classList.toggle(cls, on); }
  function text(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  /* строка: время, сколько ждут, подсветка ждущих и непрочитанных */
  function paint(row) {
    var e = row.getAttribute("data-ent"), state = get(e, "state"), v = get(e, "lastAt");
    if (v) text(row.querySelector("[data-pp-time]"), /^14\.12\.2026/.test(v) ? v.slice(11) : /^13\.12\.2026/.test(v) ? "вчера" : v.slice(0, 5));
    var w = state === "waiting" && window.HBWork ? window.HBWork.get(e, "wait") : null;
    var wait = row.querySelector("[data-pp-wait]");
    var human = get(e, "human") === "1" && state === "waiting", wd = window.HBLive.word && window.HBLive.word(e, "state");
    if (wait) {
      text(wait, human ? "Позвали человека" : w && w.sort ? "Ждёт " + w.text : state === "waiting" ? "Ждёт ответа" : state === "answered" ? "Ждём " + (e.indexOf("dlg:") === 0 ? "агента" : "клиента") + since(e) : state === "snoozed" ? "До " + get(e, "snoozeTo") : /^(buy|lost|other)$/.test(state) ? "" : typeof wd === "string" ? wd : (wd && wd.label) || "");
      toggle(wait, "is-hot", human); toggle(wait, "is-wait", state === "waiting" && !human); toggle(wait, "is-our", state === "answered");
    }
    var isNew = get(e, "unread") === "1" && !CLOSED.test(state), dot = row.querySelector("[data-pp-new]");
    if (dot && dot.hidden === isNew) dot.hidden = !isNew;
    toggle(row, "is-unread", isNew); toggle(row, "is-cur", e === cur);
    if (row.querySelector("[data-pp-ini]")) text(row.querySelector("[data-pp-ini]"), initials(row.querySelector("b").textContent.trim()));
  }
  function order() {
    var box = list(), now = rows();
    var want = now.slice().sort(function (a, b) { return at(b) - at(a); });
    if (want.some(function (r, i) { return r !== now[i]; })) want.forEach(function (r) { box.appendChild(r); });
  }
  function off(r) { return r.matches(".is-pp-off, .is-scope-off, .is-live-off, .is-live-flt, .is-live-qf"); }
  /* в заголовке только «Обновить»: сколько ждут, видно на кнопках отбора */
  function head() {
    var main = document.querySelector("[data-shell-head] .phead__main");
    if (!main) return;
    if (main.parentNode.querySelector("[data-pp-refresh]")) return;
    main.parentNode.insertAdjacentHTML("beforeend", '<button type="button" class="btn btn--quiet" data-hb-proxy data-pp-refresh><svg class="ic ic--16" aria-hidden="true"><use href="#i-refresh"/></svg>Обновить</button>');
  }
  function run() {
    if (!window.HBLive || !window.HBLIVE_DATA || !list()) return;
    var scoped = document.getElementById("pp-scope"), me = window.HBLIVE_DATA.people[(window.HBShell && window.HBShell.role()) || "admin"], out = 0;
    var on = document.querySelector('[data-pp-chip][aria-pressed="true"], [data-pp-chip].is-on'), active = on ? on.getAttribute("data-pp-chip") : "";
    var every = rows();
    every.forEach(function (r) {
      var e = r.getAttribute("data-ent");
      paint(r);
      if (!scoped) return;
      var other = e.indexOf("dlg:") === 0 && window.HBLive.get(e, "owner") !== me;
      if (other && get(e, "state") === "waiting") out++;
      toggle(r, "is-scope-off", !!(mine && other || kind !== "all" && window.HBLive.get(e, "kind") !== (e.indexOf("orph:") === 0 ? undefined : kind) && !(e.indexOf("orph:") === 0 && kind === "agent")));
      toggle(r, "is-pp-off", hidden(r, active));
    });
    order();
    head();
    conversation();
    if (!scoped) return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-pp-chip]"), function (b) {
      var cond = b.getAttribute("data-pp-chip"), n = every.filter(function (r) { return holds(r, cond) && !hidden(r, cond) && !r.matches(".is-scope-off, .is-live-off"); }).length;
      var t = b.textContent.replace(/\s*\(\d+\)\s*$/, "") + (cond ? " (" + n + ")" : "");
      text(b, t);
    });
    var note = document.getElementById("pp-scope-note");
    if (note) { text(note.querySelector("[data-pp-out]"), String(out)); note.hidden = !mine || !out; }
    var empty = document.getElementById("pp-scope-empty");
    if (empty) empty.hidden = !(mine && every.every(function (r) { return r.matches(".is-scope-off"); }));
    var oo = document.getElementById("pp-open-only");
    if (oo) oo.hidden = !q;
    var bulk = document.getElementById("pp-bulk-row");
    if (bulk) bulk.hidden = active.indexOf("state=toclose") < 0;
    var frag = document.getElementById("pp-frag");
    if (frag) {
      hit = q ? every.map(function (r) { return r.getAttribute("data-ent"); }).filter(function (e) { return norm(thread(e)).indexOf(norm(q)) >= 0; })[0] || "" : "";
      frag.hidden = !hit;
    }
    var nothing = every.every(off), mineEmpty = empty && !empty.hidden, none = document.getElementById("pp-none");
    toggle(list(), "is-pp-empty", nothing);
    if (none) none.hidden = !nothing || mineEmpty;
  }
  /* «Шаблон WhatsApp» только когда отвечают в WhatsApp: вкладка канала, а на «Общей» выбор «Ответить через» */
  function conversation() {
    var d = conv();
    if (!d) return;
    var vis = function (x) { return x.getClientRects().length; };
    var tab = Array.prototype.filter.call(d.querySelectorAll('[role="tab"][aria-selected="true"]'), vis)[0];
    var cs = Array.prototype.filter.call(d.querySelectorAll(".cs"), vis)[0];
    var via = cs ? (cs.querySelector('.cs__opt[aria-selected="true"]') || cs).textContent : "";
    var ch = tab && !/^Общая/.test(tab.textContent) ? tab.textContent : via;
    var no = !!ch && !/^\s*WhatsApp/.test(ch);
    Array.prototype.forEach.call(d.querySelectorAll('[data-open="pp-template"]'), function (b) { toggle(b, "is-pp-nowa", no); });
  }
  function show(chat) {
    var box = document.querySelector("[data-pp-convo]");
    if (box) box.setAttribute("data-show", chat ? "chat" : "list");
    document.body.classList.toggle("is-pp-chat", !!chat);
  }
  /* беседа справа: видна панель выбранного диалога, в шапке буквы имени */
  function pick(ent) {
    cur = ent;
    Array.prototype.forEach.call(document.querySelectorAll("[data-pp-conv]"), function (p) { p.classList.toggle("is-pp-other", p !== panelOf(ent)); });
    var h = conv().querySelector("[data-pp-hav] [data-pp-ini]");
    if (h) text(h, initials(get(ent, "title")));
    first.ran = true;
  }
  /* на широком экране сразу открыта верхняя беседа списка */
  function first() {
    if (cur || !matchMedia("(min-width: 1200px)").matches) return;
    var r = rows().filter(function (x) { return !off(x) && !x.querySelector("[data-open]"); })[0];
    if (r) { quiet = true; r.querySelector("[data-pp-open]").click(); quiet = false; }
  }
  var quiet = false;
  function open(row) {
    var go = row.getAttribute("data-pp-go"), btn = row.querySelector("[data-pp-open]");
    if (go) { location.href = go; return; }
    if (btn.hasAttribute("data-open")) return; /* переписка без заявки открывается своей шторкой */
    btn.click();
  }
  function jump() {
    var row = rows().filter(function (r) { return r.getAttribute("data-ent") === hit; })[0];
    if (!row) return;
    open(row);
    var want = norm(q);
    setTimeout(function () {
      var el = Array.prototype.filter.call(conv().querySelectorAll(".bub, .md, p"), function (x) { return x.getClientRects().length && norm(x.textContent).indexOf(want) >= 0; })[0];
      if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("pp-hit"); }
    }, 300);
  }
  /* пустая выдача: сбросить поиск и отбор */
  document.addEventListener("click", function (e) {
    if (!(e.target.closest && e.target.closest("[data-pp-reset]"))) return;
    var box = document.getElementById("pp-search"), every = document.querySelector('#pp-kind [data-value="all"]'), chip = document.querySelector("[data-pp-chip]");
    q = ""; if (box) box.value = "";
    if (every && every.getAttribute("aria-pressed") !== "true") every.click();
    if (chip && chip.getAttribute("aria-pressed") !== "true") chip.click();
    run();
    if (box) box.focus();
  });
  document.addEventListener("input", function (e) {
    if (e.target.closest && e.target.closest("#pp-search")) { q = e.target.value.trim(); run(); }
  });
  document.addEventListener("change", function (e) {
    if (e.target.closest && e.target.closest("#pp-show-all")) { all = e.target.checked; run(); }
    if (e.target.closest && e.target.closest("#pp-open-only")) { openOnly = e.target.checked; run(); }
  });
  document.addEventListener("hb-change", function (e) {
    var t = e.target.closest && e.target;
    if (!t) return;
    if (t.closest("#pp-scope")) { mine = /^Мои/.test(e.detail.value); run(); }
    if (t.closest("#pp-kind")) { kind = { "Клиенты": "client", "Агенты": "agent" }[e.detail.value] || (/^(client|agent)$/.test(e.detail.value) ? e.detail.value : "all"); run(); }
  });
  window.addEventListener("click", function (e) {
    if (e.target.closest("[data-pp-frag]")) jump();
    if (e.target.closest("[data-pp-refresh]") && window.HBLive) window.HBLive.toast("Список обновлён");
    if (e.target.closest("[data-pp-allscope]")) { var sb = [].filter.call(document.querySelectorAll("#pp-scope button"), function (x) { return /^Все/.test(x.textContent); })[0]; if (sb) sb.click(); }
    if (e.target.closest("[data-pp-back]")) {
      if (params.get("from") === "all") location.href = "26-perepiski-all.html"; else { show(false); window.scrollTo(0, 0); }
    }
    var task = e.target.closest("[data-pp-task]");
    if (task) {
      var ent = window.HBLive.ctx(conv());
      task.setAttribute("data-hb-rem-new", byName("agent", get(ent, "title")) || byName("client", get(ent, "title")));
    }
    /* окно WhatsApp закрыто, поле погашено: «Ответить» ведёт к выбору другого канала */
    if (e.target.closest("[data-a501-reply]")) setTimeout(function () {
      var d = conv(), live = Array.prototype.some.call(d.querySelectorAll(".mcomp textarea"), function (x) { return x.getClientRects().length && !x.disabled; });
      var alt = !live && Array.prototype.filter.call(d.querySelectorAll("[data-a501-shut] button"), function (x) { return x.getClientRects().length; })[0];
      if (alt) { alt.scrollIntoView({ block: "center" }); alt.focus({ preventScroll: true }); }
    }, 50);
    var btn = e.target.closest("[data-pp-open]");
    if (!btn) return;
    var row = btn.closest("li");
    if (row.hasAttribute("data-pp-go")) { e.preventDefault(); e.stopPropagation(); location.href = row.getAttribute("data-pp-go"); return; }
    if (btn.hasAttribute("data-open")) return;
    var ent = row.getAttribute("data-ent"), auto = quiet;
    pick(ent);
    if (!auto) show(true);
    setTimeout(function () {
      if (!auto && get(ent, "unread") === "1") window.HBLive.set(ent, "unread", "0");
      if (!auto && !matchMedia("(min-width: 1200px)").matches) window.scrollTo(0, 0);
      Array.prototype.forEach.call(conv().querySelectorAll(".thread"), function (t) { t.scrollTop = t.scrollHeight; });
    }, 30);
  }, true);
  /* ответ отправлен: беседа поднимается наверх, в строке наш текст и «Ждём» */
  document.addEventListener("hb-send", function (e) {
    if (!e.target.closest || !e.target.closest("[data-pp-conv]")) return;
    var ent = window.HBLive.ctx(e.target);
    if (!ent) return;
    window.HBLive.set(ent, "lastAt", "14.12.2026 12:00");
    if (get(ent, "human") === "1") window.HBLive.set(ent, "human", "0");
    var mine = rows().filter(function (r) { return r.getAttribute("data-ent") === ent; })[0], t = e.detail && e.detail.text;
    if (mine && t) text(mine.querySelector(".ppr__s > span"), "Вы: " + t);
  });
  /* переход по ссылке: ?dlg=d2, ?who=Имя, ?kind=agent, ?f= (из сводки и меню) */
  function fromUrl() {
    var press = function (seg, re) { var b = [].filter.call(document.querySelectorAll(seg + " button"), function (x) { return re.test(x.textContent); })[0]; if (b) b.click(); };
    var k = params.get("kind");
    if (k === "agent") press("#pp-kind", /^Агенты/);
    if (k === "client") press("#pp-kind", /^Клиенты/);
    /* у роли нет своих бесед или пришли по числу: сразу «Все диалоги» */
    if (k || params.get("f") || !rows().some(function (r) { return !r.matches(".is-scope-off"); })) press("#pp-scope", /^Все/);
    var dlg = params.get("dlg"), who = params.get("who");
    var row = rows().filter(function (r) {
      return dlg ? r.getAttribute("data-ent").split(":")[1] === dlg : who ? r.querySelector("b").textContent.indexOf(who) >= 0 : false;
    })[0];
    if (row) open(row);
  }
  document.addEventListener("hb-live-ready", function () { setTimeout(function () { run(); fromUrl(); first(); run(); }, 150); });
  ["hb-live-applied", "hb-change", "click"].forEach(function (n) { document.addEventListener(n, function () { setTimeout(run, 30); }); });
})();
