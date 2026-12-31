/* Общий скрипт макетов новой админки: переключатель роли, права на элементах, вкладки, шторки.
   Подключать последним: <script src="_shared/mock.js"></script> (после _shared/shell.js).

   Права на элементе:
     data-roles="admin rpo mpo"  - кто может действие (видит и нажимает);
     data-view="fin mi"          - кто видит, но не может (элемент выключен, подсказка «Только просмотр»);
     остальным элемент скрыт. Элемент без data-roles виден всем, у кого открыта страница.
   Права на странице: <body data-page-roles="admin fin rpo ..."> - кому страница открыта; остальным показывается заглушка.
   Вкладки: [data-tabs] > [data-tab="x"] и панели [data-panel="x"]. Шторка: [data-open="id"] открывает #id (.is-open), [data-close] закрывает.
   Режим один, «Обычная админка» (_shared/LIVE.md): на <html> всегда data-mock-mode="live"; ключ hbmock-mode не используется. В live mock.js подгружает live-data.js и live.js из своей папки (если они есть).
   Карточка заявки: ?card=ID[&embed=1][&from=ID,ID], .cardframe в шторке, [data-card] вне шторок, «Подробнее» узлов дерева: _shared/LIVE.md, раздел 6.
*/
(function () {
  var ROLES = [
    ["admin", "Админ"], ["fin", "Финансист"], ["rpo", "Рук. партнёрского"], ["mpo", "Менеджер партнёрского"],
    ["rk", "Рук. контента"], ["mk", "Менеджер контента"], ["rm", "Рук. маркетинга"], ["mar", "Маркетолог"],
    ["smm", "SMM"], ["mi", "Интеграции"], ["compl", "Комплаенс"], ["utv", "Утверждение выплат"], ["okk", "ОКК"]
  ];
  var NS = (function () { try { return sessionStorage.getItem("hb-ns") || ""; } catch (e) { return ""; } })(); /* своё пространство ключей для вкладки (параллельные проверки) */
  /* перехват нажатий раньше движка: mock.js грузится первым, поэтому эти проверки успевают спросить до действия (HBR-501) */
  if (!window.HBGuards) { window.HBGuards = []; window.addEventListener("click", function (e) { window.HBGuards.forEach(function (g) { g(e); }); }, true); }
  var KEY = "hbmock-role" + NS;
  var LIVE_KEY = "hblive-v1" + NS;
  /* страница-карточка: ?card=req:58210 (+ embed=1 во фрейме шторки, from=ID,ID - откуда пришли); карточка всегда живая и берёт то же хранилище */
  var Q = (function () { try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; } })();
  var CARD = (Q.get("card") || "").trim(), EMBED = !!CARD && Q.get("embed") === "1";
  /* страница-карточка без ?card: заявка по умолчанию из <body data-card-default="req:58210"> (22, 23, 24 открываются в оболочке с одной карточкой) */
  if (!CARD && document.body && document.body.getAttribute("data-card-default")) CARD = document.body.getAttribute("data-card-default").trim();
  var FROM = (Q.get("from") || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
  var MODE = "live"; /* режим один: «Обычная админка»; ключ hbmock-mode больше не читается и не пишется */
  document.documentElement.setAttribute("data-mock-mode", MODE);
  /* заголовок вкладки без хвоста « - макет» (html страниц не правится) */
  if (document.title) document.title = document.title.replace(/\s+-\s+макет\s*$/i, "");
  if (CARD) {
    document.documentElement.setAttribute("data-card-pending", ""); /* страница скрыта, пока live.js не выберет шаблон карточки */
    if (EMBED) document.documentElement.setAttribute("data-card-embed", "");
    setTimeout(function () { document.documentElement.removeAttribute("data-card-pending"); }, 5000); /* не вышло загрузить движок: показываем как есть */
  }
  /* заглушка: страница может объявить сущности до загрузки live-data.js; live-data.js и live.js забирают очередь */
  if (typeof window.HBLiveDefine !== "function") {
    window.HBLiveDefine = function (d) { (window.HBLIVE_PENDING = window.HBLIVE_PENDING || []).push(d); };
    window.HBLiveDefine.__stub = true;
  }
  /* папка, из которой подключён mock.js */
  var SELF = document.currentScript && document.currentScript.src ? document.currentScript.src : "";
  var BASE = SELF ? SELF.replace(/[^\/]*$/, "") : "_shared/";
  /* по порядку: live-data.js, затем каждый файл из window.HBLIVE_FILES (список объявляет live-data.js), затем live.js.
     Файла нет или он не загрузился: молча пропускается (скрипты подгружаются по одному, onerror без вывода). */
  function loadScript(name, done) {
    var el = document.createElement("script");
    el.src = BASE + name;
    el.onload = function () { done(true); };
    el.onerror = function () { done(false); };
    document.head.appendChild(el);
  }
  function loadLive() {
    loadScript("live-data.js", function () {
      var files = (window.HBLIVE_FILES || []).slice();
      (function next() {
        if (!files.length) { loadScript("live.js", loadExtras); return; }
        loadScript(files.shift(), next);
      })();
    });
  }
  /* общий поиск нужен везде; сохранённые виды и колонки - там, где страница их объявила */
  function loadExtras() {
    if (!EMBED) loadScript("search.js", function () {});
    loadScript("typeset.js", function () {});
    loadScript("req-actions.js", function () {});
    loadScript("a501.js", function () {});
    loadScript("polish.js", function () {});
    if (document.querySelector(".hblbar, .kab__page")) loadScript("compact.js", function () {});
    var cols = !window.HBCols; /* таблицы некоторых страниц (89) строятся позже, поэтому колонки нужны всегда */
    var views = function () { if (document.querySelector("[data-views]")) loadScript("views.js", function () {}); };
    if (cols) loadScript("columns.js", views); else views();
  }
  /* Компоненты кита, которые хранят дочерние теги данными (hb-app-tree, hb-col-table ...), отбрасывают <template data-repeat> при отрисовке.
     Пока кит ещё не отрисовал страницу, такой компонент оборачивается в div[data-live-host] с чистой копией: live.js собирает его заново по данным. */
  var HOST_TAGS = ["hb-app-tree", "hb-col-table", "hb-board", "hb-menu", "hb-kv", "hb-tabs", "hb-stat-filters", "hb-day-timeline", "hb-tree"];
  function wrapHosts() {
    document.querySelectorAll("template[data-repeat]").forEach(function (t) {
      var h = t.parentElement;
      while (h && HOST_TAGS.indexOf(h.localName) < 0) h = h.parentElement;
      if (!h || h.__hosted || (h.parentElement && h.parentElement.hasAttribute("data-live-host"))) return;
      h.__hosted = true;
      var w = document.createElement("div");
      w.setAttribute("data-live-host", "");
      w.__src = h.cloneNode(true);
      h.parentNode.insertBefore(w, h);
      w.appendChild(h);
    });
  }
  wrapHosts(); loadLive();
  function role() { return localStorage.getItem(KEY) || "admin"; }
  function words(s) { return (s || "").split(/[\s,]+/).filter(Boolean); }

  function applyRole() {
    var r = role();
    document.documentElement.setAttribute("data-mock-role", r);
    var pageRoles = words(document.body.getAttribute("data-page-roles"));
    var closed = pageRoles.length && pageRoles.indexOf(r) < 0;
    var lock = document.getElementById("mock-closed");
    var main = document.querySelector(".kab__page");
    if (main) main.hidden = !!closed;
    if (lock) lock.hidden = !closed;
    applyRoleEls(r);
    document.querySelectorAll("[data-mock-role-btn]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-mock-role-btn") === r ? "true" : "false");
    });
    if (window.HBShell && window.HBShell.applyRole) window.HBShell.applyRole(r);
  }

  /* права роли на элементы страницы; вызывается и из live.js после перерисовки шаблонов data-repeat */
  function applyRoleEls(r) {
    r = r || role();
    /* ОКК (отдел контроля качества): видит то же, что менеджер партнёрского отдела, но действий у него нет (okkLock ниже) */
    var okk = r === "okk";
    document.querySelectorAll("[data-okk]").forEach(function (x) { x.removeAttribute("data-okk"); x.classList.remove("is-readonly"); x.disabled = false; x.removeAttribute("title"); });
    if (okk) r = "mpo";
    /* data-hb-except: виден всем, кроме перечисленных ролей (имя клиента в узле дерева: ссылка своим, текст остальным) */
    document.querySelectorAll("[data-hb-except]").forEach(function (x) { x.hidden = words(x.getAttribute("data-hb-except")).indexOf(r) >= 0; });
    document.querySelectorAll("[data-roles],[data-view]").forEach(function (el) {
      var can = words(el.getAttribute("data-roles"));
      var view = words(el.getAttribute("data-view"));
      var mayDo = !el.hasAttribute("data-roles") || can.indexOf(r) >= 0;
      var maySee = mayDo || view.indexOf(r) >= 0;
      /* панель невыбранной вкладки остаётся скрытой, даже если роль её видит */
      var tab = el.id ? document.querySelector('[role="tab"][aria-controls="' + el.id + '"]') : null;
      var offTab = !!tab && tab.getAttribute("aria-selected") !== "true";
      /* панель массовых действий без отмеченных строк остаётся скрытой, даже если роль её видит */
      var idle = el.classList.contains("hbbulk") && !document.querySelector("#" + el.getAttribute("data-for") + " [data-hb-pick]:checked");
      el.hidden = !maySee || offTab || idle;
      var ro = maySee && !mayDo;
      el.classList.toggle("is-readonly", ro);
      /* выключенное разметкой или страницей остаётся выключенным: права снимают только своё выключение (data-role-off) */
      if ("disabled" in el) {
        var keep = el.hasAttribute("data-blocked") || (el.disabled && !el.hasAttribute("data-role-off")); /* data-blocked: действие временно нельзя, причина рядом */
        el.disabled = ro || keep;
        el.toggleAttribute("data-role-off", ro && !keep);
      }
      /* без права переключатель не показывается (П9): вместо него плашка его состояния */
      if (el.matches("label.switch")) {
        var st = el.parentElement.querySelector(":scope > [data-ro-badge]"), txt = el.textContent.trim();
        if (!ro || !maySee) { if (st) st.remove(); }
        else {
          if (!st) { st = document.createElement("span"); st.setAttribute("data-ro-badge", ""); el.after(st); }
          var html = window.HB.badgeHtml(txt, el.querySelector("input:checked") ? "ok" : "muted");
          if (st.innerHTML !== html) st.innerHTML = html;
        }
      }
      if (ro) el.setAttribute("title", "Только просмотр"); else if (el.getAttribute("title") === "Только просмотр") el.removeAttribute("title");
    });
    /* финансист в заявках только смотрит (таблица прав на 80): запирается всё действующее, кроме того, где он назван в data-roles */
    var finView = r === "fin" && /^(zayavki|klienty|broni|sdelki|orkestrator|raspredelenie)$/.test(document.body.getAttribute("data-section"));
    if (okk || finView) okkLock(finView ? "fin" : "");
    valueMenus(okk);
    closedLinks(okk ? "okk" : r);
  }

  /* внутренняя ссылка на страницу, закрытую роли, не показывается ссылкой: текст остаётся текстом, кнопка-ссылка прячется.
     Права берутся из data-page-roles самой целевой страницы (читается один раз за вкладку). */
  var PAGE_ROLES = {};
  function pageRoles(file, done) {
    var cached = PAGE_ROLES[file];
    if (cached === undefined) {
      PAGE_ROLES[file] = null; /* загружается */
      fetch(file).then(function (x) { return x.ok ? x.text() : ""; }).then(function (h) {
        var m = /<body[^>]*\sdata-page-roles="([^"]*)"/.exec(h);
        PAGE_ROLES[file] = m ? words(m[1]) : [];
        applyRoleEls();
      }).catch(function () { PAGE_ROLES[file] = []; /* без сервера права страницы не прочитать: ссылка остаётся */ });
    } else if (cached) done(cached);
  }
  function closedLinks(r) {
    document.querySelectorAll("a[href],a[data-closed-link]").forEach(function (a) {
      var href = a.getAttribute("data-closed-link") || a.getAttribute("href") || "";
      var m = /^(\d\d-[\w-]+\.html)([?#]|$)/.exec(href);
      if (!m) return;
      pageRoles(m[1], function (roles) {
        var closed = roles.length > 0 && roles.indexOf(r) < 0, was = a.hasAttribute("data-closed-link");
        if (closed === was) return;
        if (closed) {
          a.setAttribute("data-closed-link", href); a.removeAttribute("href");
          if (a.hasAttribute("data-card")) { a.setAttribute("data-card-closed", a.getAttribute("data-card")); a.removeAttribute("data-card"); }
        } else {
          a.setAttribute("href", href); a.removeAttribute("data-closed-link");
          if (a.hasAttribute("data-card-closed")) { a.setAttribute("data-card", a.getAttribute("data-card-closed")); a.removeAttribute("data-card-closed"); }
        }
      });
    });
  }

  /* меню значения в строке (hbval): если роли не доступен ни один пункт, остаётся обычное значение без стрелки */
  function valueMenus(okk) {
    document.querySelectorAll(".hbmenu > button.hbval").forEach(function (b) {
      var shut = okk || !Array.prototype.some.call(b.parentElement.querySelectorAll(".hbmenu__i"), function (i) { return !i.hidden && !i.disabled && !i.classList.contains("is-readonly"); });
      if (shut === b.hasAttribute("data-ro-val") && (!shut || b.disabled)) return;
      b.toggleAttribute("data-ro-val", shut);
      b.classList.toggle("is-readonly", shut);
      b.disabled = shut;
      if (shut) b.setAttribute("title", "Только просмотр"); else b.removeAttribute("title");
    });
  }

  /* действие меняет данные: запись поля (кроме выбранной вкладки page:*.tab), запись в историю, пакет по отмеченным строкам */
  function changes(acts) {
    return String(acts || "").split(";").some(function (op) { return !/^\s*ui:/.test(op) && (/^\s*(log:|each:|ifn?o?t?:)/.test(op) || (/^\s*[^;:=!\s]*(:[\w-]+)?\.\w+=/.test(op) && !/\.tab=/.test(op))); });
  }
  function okkLock(named) {
    document.querySelectorAll("[data-act],[data-opt-act],[data-act-change],[data-open],[data-hb-pick],[data-wa-first],.cc-chat textarea,.cc-chat button,[data-view~=fin]").forEach(function (el) {
      var tid = el.getAttribute("data-open") || (/(?:^|;)\s*open:\s*#?([\w-]+)/.exec(el.getAttribute("data-act") || "") || [])[1];
      var target = tid && document.getElementById(tid);
      /* в переписке слушать голосовые и открывать файлы и фото можно: это чтение (реакции остаются закрыты) */
      if (el.matches(".voice__btn") || (el.matches(".cc-chat .bub button") && !el.closest(".rx__add,.rx__pills"))) return;
      if (named && words(el.getAttribute("data-roles")).indexOf(named) >= 0) return;
      /* data-view="fin": действие, которое финансисту только показано, смотрящему тоже закрыто («Разобрать») */
      var lock = el.matches("[data-hb-pick],[data-wa-first],.cc-chat textarea,.cc-chat button,[data-view~=fin]") || !!(target && (target.matches(".modal") || target.localName === "hb-modal" || target.localName === "hb-confirm") && (!named || target.querySelector("input,textarea,.cs,[data-act],.btn--acc,.btn--danger") || target.hasAttribute("data-act"))) ||
        ["data-act", "data-opt-act", "data-act-change"].some(function (a) { return changes(el.getAttribute(a)); });
      if (!lock) return;
      el.setAttribute("data-okk", "");
      el.classList.add("is-readonly");
      el.disabled = true;
      el.setAttribute("title", "Только просмотр");
    });
  }

  function strip() {
    if (EMBED) return; /* во фрейме шторки полосы сверху нет */
    var bar = document.createElement("div");
    bar.className = "mockbar";
    var seg = "";
    var reset = '<button type="button" class="btn btn--s btn--quiet mockbar__reset" data-mock-reset>Сбросить демо</button>' +
      '<a class="btn btn--s btn--quiet" href="93-vhod-istek.html">Показать «Вход истёк»</a>';
    bar.innerHTML = seg + '<span class="mockbar__t">' + "Смотреть как:" + "</span>" + ROLES.map(function (x) {
      return '<button type="button" class="btn btn--s btn--quiet" data-mock-role-btn="' + x[0] + '">' + x[1] + "</button>";
    }).join("") + reset;
    document.body.insertBefore(bar, document.body.firstChild);
    bar.addEventListener("click", function (e) {
      if (e.target.closest("[data-mock-reset]")) {
        if (!window.confirm("Вернуть все данные демо к началу?")) return;
        try { localStorage.removeItem(LIVE_KEY); localStorage.removeItem("hbmock-form"); } catch (err) { /* нечего очищать */ }
        location.reload();
        return;
      }
      var b = e.target.closest("[data-mock-role-btn]");
      if (!b) return;
      localStorage.setItem(KEY, b.getAttribute("data-mock-role-btn"));
      applyRole();
    });
    var st = document.createElement("style");
    st.textContent = ".mockbar{position:sticky;top:0;z-index:100;display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:6px 12px;background:#111827;color:#fff;font:12px/1.3 system-ui}" +
      ".mockbar .btn{color:#d1d5db;min-height:26px;padding:0 8px}.mockbar .btn[aria-pressed=true]{background:#fff;color:#111827}" +
      ".mockbar__t{margin-right:6px;opacity:.7}.is-readonly{opacity:.45;cursor:not-allowed}" +
      ".mockbar__seg{display:inline-flex;gap:2px;padding:2px;margin-right:10px;border-radius:8px;background:#1f2937}.mockbar__reset{margin-left:auto}" +
      "#mock-closed{padding:48px;text-align:center}";
    document.head.appendChild(st);
    if (!document.getElementById("mock-closed")) {
      var c = document.createElement("div");
      c.id = "mock-closed"; c.hidden = true;
      c.innerHTML = '<p class="empty">У вашей роли нет доступа к этой странице. Если она нужна для работы, попросите доступ у администратора: роли сотрудников меняет он.</p>';
      var main = document.querySelector(".kab__main") || document.body;
      main.appendChild(c);
    }
  }

  function wire() {
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-tab]");
      /* только вкладки внутри [data-tabs]: у body тоже есть data-tab (текущая вкладка оболочки), у HbTabs - data-tab на кнопке */
      if (t && t.closest("[data-tabs]")) {
        var box = t.closest("[data-tabs]");
        var scope = box && box.parentElement ? box.parentElement : document;
        box.querySelectorAll("[data-tab]").forEach(function (x) { x.setAttribute("aria-selected", x === t ? "true" : "false"); });
        scope.querySelectorAll("[data-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== t.getAttribute("data-tab"); });
      }
      var o = e.target.closest("[data-open]");
      if (o) { var d = document.getElementById(o.getAttribute("data-open")); if (d) { d.hidden = false; d.classList.add("is-open"); } }
      var c = e.target.closest("[data-close]");
      if (c) { var w = c.closest(".drawer,.modal,[data-closable]"); if (w) { w.classList.remove("is-open"); w.hidden = true; } }
    });
  }

  /* ---------- полная карточка заявки в шторке (спецификация: LIVE.md, раздел «Карточка») ----------
     Работает в обоих режимах (live.js грузится только в живом). Элемент .cardframe внутри шторки получает iframe страницы-карточки при открытии
     шторки; [data-card] вне шторок (строка, ссылка номера, «Подробнее» узла дерева) открывает общую шторку «Карточка заявки». */
  var CARD_PAGES = { req: "22-zayavki-card-request.html", app: "23-zayavki-card-cs.html", prj: "23-zayavki-card-cs.html", client: "25-zayavki-card-client.html" };
  var MAIN_ENT = /^(req|app|prj):/;
  function curFile() { return location.pathname.split("/").pop() || ""; }
  function enc(v) { return encodeURIComponent(v).replace(/%3A/gi, ":").replace(/%2C/gi, ","); }
  /* страница-карточка для id: data-card-page на элементе или его предке, window.HBCARD_PAGES[тип], req -> 22, app и prj -> 23;
     неизвестный тип: на самой странице-карточке - она же, иначе 22 */
  function pageFor(id, el) {
    var own = el && el.closest ? el.closest("[data-card-page]") : null;
    if (own) return own.getAttribute("data-card-page");
    var t = id.slice(0, Math.max(0, id.indexOf(":"))), map = window.HBCARD_PAGES || {};
    return map[t] || CARD_PAGES[t] || (CARD ? curFile() : CARD_PAGES.req);
  }
  function cardUrl(id, page, embed, from) {
    return page + "?card=" + enc(id) + (embed ? "&embed=1" : "") + (from && from.length ? "&from=" + enc(from.join(",")) : "");
  }
  /* id карточки элемента: живой режим - data-card (live.js разбирает «$», «$.card»), «Макет» - data-card-mock; запасной - другой из двух */
  function cardIdOf(el) {
    var a = el.getAttribute("data-card"), m = el.getAttribute("data-card-mock"), live = window.HBLive && window.HBLive.cardId;
    if (MODE === "live") {
      if (a) { var r = live ? live(el) : (a.charAt(0) === "$" ? "" : a); if (r) return r; }
      return m || "";
    }
    if (m) return m;
    return a && a.charAt(0) !== "$" ? a : "";
  }
  /* узел дерева (.zk-tree, .zk-hi): свой data-card, иначе свой data-ent основной заявки */
  function nodeCard(node) {
    if (node.hasAttribute("data-card") || node.hasAttribute("data-card-mock")) return cardIdOf(node);
    var e = node.getAttribute("data-ent") || "";
    return MAIN_ENT.test(e) ? e : "";
  }
  function mountFrame(box, id, page) {
    var url = cardUrl(id, page, true, []);
    if (box.__cfUrl === url && box.querySelector("iframe")) return;
    box.__cfUrl = url;
    box.textContent = "";
    var dd = box.closest && box.closest("dialog.drawer");
    if (dd) { foldActs(box); preHead(dd, id); }
    var f = document.createElement("iframe");
    f.className = "cardframe__f"; f.setAttribute("aria-label", "Карточка заявки"); /* не title: Safari показывает его подсказкой поверх карточки */ f.src = url;
    /* пока карточка грузится, в панели заготовка кита, а не пустота */
    var sk = document.createElement("hb-loading");
    sk.setAttribute("shape", "detail"); sk.setAttribute("label", "Загружаем карточку"); sk.setAttribute("data-cardframe-skel", "");
    f.style.cssText = "position:absolute;opacity:0;pointer-events:none";
    var tries = 0, show = function () {
      var doc = null;
      try { doc = f.contentDocument; } catch (e) { /* чужой источник: показываем фрейм как есть */ }
      if (doc && doc.documentElement.hasAttribute("data-card-pending") && tries++ < 100) { setTimeout(show, 80); return; }
      f.style.cssText = "";
      Array.prototype.slice.call(box.children).forEach(function (c) { if (c !== f) box.removeChild(c); });
    };
    f.addEventListener("load", function () { syncHead(f); show(); setTimeout(function () { syncHead(f); }, 700); });
    box.appendChild(sk);
    box.appendChild(f);
  }
  /* шапка шторки из карточки во фрейме: надзаголовок «Заявка · B2B», имя клиента, плашка этапа (одна шапка, как на проде).
     Работает для любой шторки с .cardframe: общей и шторок списков со своими действиями; их data-f-title не перетирает шапку (live.js, data-head-card). */
  function head0(d, head, h2) {
    if (!d.__head0) { var e0 = head.querySelector(".drawer__eb"), s0 = head.querySelector(".drawer__st"); d.__head0 = { eb: e0 ? e0.textContent : null, title: h2.textContent, st: s0 ? s0.innerHTML : null }; }
  }
  function setHead(d, eb, title, badge) {
    var head = d.querySelector(".drawer__head"), h2 = head && head.querySelector("h2");
    if (!head || !h2) return;
    head0(d, head, h2);
    d.setAttribute("data-head-card", "");
    var ebe = head.querySelector(".drawer__eb");
    if (eb) {
      if (!ebe) { ebe = document.createElement("p"); ebe.className = "eyebrow drawer__eb"; head.insertBefore(ebe, head.firstChild); head.classList.add("drawer__head--eb"); }
      ebe.textContent = eb;
    }
    h2.textContent = title;
    var st = head.querySelector(".drawer__st");
    if (badge) {
      if (!st) { st = document.createElement("span"); st.className = "drawer__st"; h2.parentNode.insertBefore(st, h2.nextSibling); }
      var c = badge.cloneNode(true);
      Array.prototype.slice.call(c.attributes).forEach(function (a) { if (/^data-/.test(a.name)) c.removeAttribute(a.name); });
      st.innerHTML = ""; st.appendChild(c);
    } else if (st) st.innerHTML = "";
  }
  /* до загрузки фрейма: в шапке «Заявка» (у клиента «Клиент») и имя клиента из данных демо, если оно уже известно; прежний текст шторки не показывается */
  function preHead(d, id) {
    var L = window.HBLive, name = "";
    if (L && L.get) {
      if (/^client:/.test(id)) name = L.get(id, "name") || "";
      else { var cl = L.get(id, "client"); name = cl && cl !== "-" ? (L.get(cl, "name") || "") : ""; }
    }
    setHead(d, /^client:/.test(id) ? "Клиент" : "Заявка", name === "-" ? "" : name, null);
    dropHeadMenu(d);
  }
  /* меню «...» в шапке шторки: пункты берутся из меню карточки во фрейме и из действий самой шторки списка (кнопки над .cardframe);
     клик по пункту нажимает исходную кнопку (во фрейме или на странице списка). Список собирается заново при каждом открытии меню. */
  var HM = 0;
  function itemLive(b) {
    if (!b || b.disabled || b.hidden || b.getAttribute("aria-disabled") === "true") return false;
    return !b.closest(".is-live-off,[hidden],.is-readonly,[data-live-hide]");
  }
  function iconOf(b) { var u = b.querySelector("use"), h = u && (u.getAttribute("href") || ""); return h ? h.replace(/^#i-/, "") : ""; }
  function labelOfBtn(b) { var sp = b.querySelector("span"); return ((sp && sp.textContent) || b.textContent || "").replace(/\s+/g, " ").trim(); }
  /* слово пункта без различий формы: «Удалить», «Удалить лид» и «Удалить заявку» это одно действие, «Смена партнёра» и «Сменить партнёра» тоже */
  function canonLabel(t) {
    var x = String(t || "").replace(/\s+/g, " ").trim().toLowerCase();
    if (/^удалить/.test(x)) return "удалить";
    if (/^смен(а|ить) партн/.test(x)) return "смена партнёра";
    return x;
  }
  /* пункт без действия (нет data-act, окна, ссылки): нажимать нечего, в меню не попадает */
  function hasAction(b) { return !!(b.matches && b.matches("[data-act],[data-open],[aria-controls],[data-card],[data-l-filter],a[href]:not([href='#'])")); }
  function headSources(d) {
    var list = [], icons = {}, labels = {}, fr = d.querySelector(".cardframe iframe"), doc = null;
    try { doc = fr && fr.contentDocument; } catch (e) { doc = null; }
    var m = doc && doc.querySelector("[data-card-head] .hbmenu__l");
    /* пункты карточки (в том числе скрытые условием сейчас): одноимённый пункт страницы списка не повторяется, он открыл бы чужую переписку или своё окно */
    if (m) Array.prototype.forEach.call(m.querySelectorAll(".hbmenu__i"), function (b) {
      labels[canonLabel(labelOfBtn(b))] = 1;
      if (itemLive(b)) { list.push(b); icons[iconOf(b)] = 1; }
    });
    /* действия самой шторки списка: пункт, который в карточке уже есть (та же иконка или подпись), не повторяется; пункт без действия не показывается */
    Array.prototype.forEach.call(d.querySelectorAll("[data-card-act]"), function (b) {
      var ic = iconOf(b), lb = canonLabel(labelOfBtn(b));
      if (itemLive(b) && hasAction(b) && !labels[lb] && !(ic && icons[ic])) list.push(b);
    });
    return list;
  }
  function dropHeadMenu(d) { var o = d.querySelector(".drawer__head .hbmenu[data-head-menu]"); if (o) o.remove(); }
  function ensureHeadMenu(d) {
    var head = d.querySelector(".drawer__head");
    if (!head || !window.HB || !window.HB.menuHtml) return;
    var box = head.querySelector(".hbmenu[data-head-menu]");
    if (!box) {
      var tpl = document.createElement("template");
      tpl.innerHTML = window.HB.menuHtml({ id: "hb-head-menu-" + (++HM), label: "Действия", aria: "Действия заявки", iconOnly: true, items: [] });
      box = tpl.content.firstElementChild;
      box.setAttribute("data-head-menu", "");
      var x = head.querySelector(".x");
      head.insertBefore(box, x || null);
      box.addEventListener("click", function (e) {
        var it = e.target.closest(".hbmenu__i");
        if (!it || !it.__src) return;
        var src = it.__src, l = box.querySelector(".hbmenu__l");
        try { if (l && l.hidePopover) l.hidePopover(); } catch (err) { /* уже закрыт */ }
        e.preventDefault(); e.stopPropagation();
        src.click();
      }, true);
      var btn = box.querySelector("[popovertarget]");
      var fill = function () { fillHeadMenu(d, box); };
      btn.addEventListener("click", fill, true);
      btn.addEventListener("pointerdown", fill, true);
    }
    fillHeadMenu(d, box);
  }
  function fillHeadMenu(d, box) {
    var src = headSources(d), l = box.querySelector(".hbmenu__l");
    if (!l || l.matches(":popover-open")) return;
    var sig = src.map(function (b) { return labelOfBtn(b) + "|" + iconOf(b); }).join("~");
    box.hidden = !src.length;
    if (l.__sig === sig && l.children.length === src.length) { Array.prototype.forEach.call(l.querySelectorAll(".hbmenu__i"), function (it, i) { it.__src = src[i]; }); return; }
    l.__sig = sig;
    l.textContent = "";
    src.forEach(function (b) {
      var li = document.createElement("li"); li.setAttribute("role", "none");
      var it = document.createElement("button"); it.type = "button"; it.setAttribute("role", "menuitem"); it.setAttribute("data-hb-proxy", ""); /* data-hb-*: движок не считает кнопку немой (нет «В демо») */
      it.className = "hbmenu__i" + (/hbmenu__i--danger/.test(b.className) ? " hbmenu__i--danger" : "");
      var ic = iconOf(b); it.innerHTML = (ic && window.HB.ic ? window.HB.ic(ic) : "") + "<span></span>";
      it.querySelector("span").textContent = labelOfBtn(b);
      it.__src = b;
      li.appendChild(it); l.appendChild(li);
    });
  }
  function foldIntoCard(d, doc) {
    if (document.body.getAttribute("data-section") !== "zayavki") return false;
    var l = doc.querySelector("[data-zk-acts] .hbmenu__l, [data-card-head] .hbmenu__l");
    if (!l) return false;
    var fill = function () {
      var own = {};
      Array.prototype.forEach.call(l.querySelectorAll(".hbmenu__i"), function (b) { if (!b.closest("[data-from-drawer]")) own[canonLabel(labelOfBtn(b))] = 1; });
      var src = headSources(d).filter(function (b) { return b.ownerDocument === d.ownerDocument && !own[canonLabel(labelOfBtn(b))]; });
      Array.prototype.forEach.call(l.querySelectorAll("[data-from-drawer]"), function (x) { x.remove(); });
      src.forEach(function (b) {
        var li = doc.createElement("li"); li.setAttribute("role", "none"); li.setAttribute("data-from-drawer", "");
        var it = doc.createElement("button"); it.type = "button"; it.setAttribute("role", "menuitem"); it.setAttribute("data-hb-proxy", "");
        it.className = "hbmenu__i" + (/hbmenu__i--danger|btn--danger/.test(b.className) ? " hbmenu__i--danger" : "");
        var ic = iconOf(b), use = ic ? '<svg class="ic" aria-hidden="true"><use href="#i-' + ic + '"/></svg>' : "";
        it.innerHTML = use + "<span></span>"; it.querySelector("span").textContent = labelOfBtn(b);
        it.addEventListener("click", function () { try { l.hidePopover(); } catch (e) { /* уже закрыт */ } b.click(); });
        li.appendChild(it); l.appendChild(li);
      });
    };
    var btn = doc.querySelector('[popovertarget="' + l.id + '"]');
    if (btn && !btn.__fold) { btn.__fold = true; btn.addEventListener("click", fill, true); }
    dropHeadMenu(d);
    fill();
    return true;
  }
  function syncHead(fr) {
    var d = fr && fr.closest ? fr.closest("dialog.drawer") : null, doc;
    try { doc = fr.contentDocument; } catch (e) { return; }
    var h = doc && doc.querySelector("[data-card-head]");
    if (!d || !h) return;
    var eb0 = h.querySelector(".eyebrow"), t0 = h.querySelector("h2"), b0 = h.querySelector(".tbar__end > .badge");
    var eb = (eb0 && eb0.textContent || "").trim(), title = (t0 && t0.textContent || "").trim();
    if (!title) return;
    setHead(d, eb, title, b0);
    /* в «Заявках» второго меню у крестика нет: действия шторки списка встают в «Действия» карточки */
    if (!foldIntoCard(d, doc)) ensureHeadMenu(d);
    doc.documentElement.setAttribute("data-head-moved", ""); /* строка с меню во фрейме больше не рисуется: меню в шапке шторки */
  }
  /* карточка во фрейме просит закрыть свою шторку (заявка удалена): закрывается окно, в котором лежит фрейм */
  function closeCardOf(fr) {
    var d = fr && fr.closest ? fr.closest("dialog") : null;
    if (d && window.HB && window.HB.close) window.HB.close(d);
  }
  function resetHead(d) {
    var o = d && d.__head0, head = d && d.querySelector(".drawer__head");
    if (!d) return;
    d.removeAttribute("data-head-card");
    dropHeadMenu(d);
    if (!o || !head) return;
    var h2 = head.querySelector("h2"), ebe = head.querySelector(".drawer__eb"), st = head.querySelector(".drawer__st");
    if (h2) h2.textContent = o.title;
    if (ebe) { if (o.eb == null) { ebe.remove(); head.classList.remove("drawer__head--eb"); } else ebe.textContent = o.eb; }
    if (st) { if (o.st == null) st.remove(); else st.innerHTML = o.st; }
  }
  function unmountFrame(box) { box.__cfUrl = ""; box.textContent = ""; if (box.closest && box.closest("dialog")) box.closest("dialog").classList.remove("is-card-modal"); resetHead(box.closest && box.closest("dialog")); }
  /* собственные кнопки шторки списка над карточкой (строка .row--gap, кнопки «Что дальше») не рисуются отдельной строкой:
     они становятся пунктами меню «...» в шапке шторки (клик нажимает исходную кнопку, действие и данные те же). Текст «Что дальше» остаётся. */
  function foldActs(box) {
    var par = box.parentElement;
    if (!par) return;
    Array.prototype.forEach.call(par.children, function (el) {
      if (el === box || el.compareDocumentPosition(box) & 2) return; /* только то, что стоит до карточки */
      if (el.matches && el.matches("hb-panel,.panel,hb-status-block,hb-col-table,[data-keep-acts]")) return; /* панели с полями (холодная база, распределение) остаются как есть */
      var bs = [];
      if (el.matches && el.matches("button.btn,a.btn")) bs.push(el);
      Array.prototype.forEach.call(el.querySelectorAll(".hbmenu"), function (mn) { mn.setAttribute("data-card-act-box", ""); Array.prototype.forEach.call(mn.querySelectorAll(".hbmenu__i"), function (i) { bs.push(i); }); });
      Array.prototype.forEach.call(el.querySelectorAll("button.btn,a.btn"), function (x) { if (!x.closest(".hbmenu")) bs.push(x); });
      bs.forEach(function (b) { if (!b.hasAttribute("data-card-act") && !/^(Отмена|Закрыть)$/.test(labelOfBtn(b))) b.setAttribute("data-card-act", ""); });
    });
  }
  /* data-card-row на строке (или элементе), открывшем шторку, главнее data-card и data-card-mock; работает в обоих режимах */
  var lastRow = { el: null, t: 0 };
  function rowId(d) {
    var op = d.__opener, el = op && op.closest ? op.closest("[data-card-row]") : null;
    if (!el && lastRow.el && Date.now() - lastRow.t < 1500) el = lastRow.el;
    if (!el) return "";
    var a = (el.getAttribute("data-card-row") || "").trim(), live = window.HBLive && window.HBLive.cardId;
    if (a.charAt(0) === "$") return live ? live(el, "data-card-row") : "";
    return a;
  }
  function boxId(box, d) { return box.getAttribute("data-card-id") || (d && rowId(d)) || cardIdOf(box); }
  window.addEventListener("click", function (e) {
    var r = e.target && e.target.closest ? e.target.closest("[data-card-row]") : null;
    if (r) lastRow = { el: r, t: Date.now() };
  }, true);
  function mountIn(d) {
    d.querySelectorAll(".cardframe").forEach(function (box) {
      var id = boxId(box, d);
      if (id) mountFrame(box, id, pageFor(id, box));
      else if (!box.firstChild) { var p = document.createElement("p"); p.className = "note"; p.textContent = "Для этой строки нет карточки."; box.appendChild(p); }
    });
  }
  /* общая шторка «Карточка заявки»: тот же HTML, что даёт drawerHtml кита */
  function openCard(id, opener) {
    var page = pageFor(id, opener);
    if (EMBED) { goEmbed(id, page); return; }
    var HB = window.HB, d = document.getElementById("hb-card-drawer");
    if (!HB || !HB.drawerHtml) return;
    if (!d) {
      var tpl = document.createElement("template");
      tpl.innerHTML = HB.drawerHtml({ id: "hb-card-drawer", title: "Карточка заявки", width: 1080, body: '<div class="cardframe" data-card-gen></div>' });
      d = tpl.content.firstElementChild;
      document.body.appendChild(d);
    }
    var box = d.querySelector(".cardframe");
    box.setAttribute("data-card-id", id);
    box.setAttribute("data-card-page", page);
    mountFrame(box, id, page);
    HB.open(d, opener);
  }
  /* внутри фрейма: та же шторка показывает другую карточку, «Назад» ведёт на предыдущую */
  function goEmbed(id, page) {
    if (id === CARD) return;
    location.replace(cardUrl(id, page, true, FROM.concat([CARD])));
  }
  function goBack() {
    var prev = FROM[FROM.length - 1];
    if (!prev) return;
    location.replace(cardUrl(prev, pageFor(prev, null), true, FROM.slice(0, -1)));
  }
  function renderBack() {
    var page = document.querySelector(".kab__page");
    if (!EMBED || !FROM.length || !page || page.querySelector("[data-card-back]")) return;
    var prev = FROM[FROM.length - 1], num = window.HBLive ? window.HBLive.get(prev, "number") : "";
    var bar = document.createElement("div");
    bar.className = "row--gap"; bar.setAttribute("data-card-back", "");
    bar.innerHTML = '<button type="button" class="btn btn--s btn--quiet" data-mock-card-back>' + (window.HB && window.HB.ic ? window.HB.ic("arrow-left") : "") + "<span></span></button>";
    bar.querySelector("span").textContent = /^client:/.test(prev) ? "Назад к клиенту" : ("Назад к заявке" + (num ? " " + num : ""));
    page.insertBefore(bar, page.firstChild);
  }
  var INTER = 'a[href],button,input,select,textarea,label,.cs,.hbmenu,[role="button"],[role="menuitem"],[role="tab"],[data-act],[data-open]';
  function onCardClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var back = t.closest("[data-mock-card-back]");
    if (back) { e.preventDefault(); e.stopImmediatePropagation(); goBack(); return; }
    if ((e.button || 0) !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var el = null, id = "", mb = t.closest(".zk-hb > .btn");
    if (mb && !mb.hasAttribute("data-open") && !mb.hasAttribute("data-act") && /Подробнее/.test(mb.textContent)) {
      el = mb.closest(".zk-hi,.zk-tree");
      id = el ? nodeCard(el) : "";
      if (!id) return; /* узел без своей заявки: кнопка как была */
    } else {
      el = t.closest("[data-card]:not(.cardframe),[data-card-mock]:not(.cardframe)");
      if (!el) return;
      var inter = t.closest(INTER);
      if (inter && inter !== el && el.contains(inter)) return; /* меню, флажок, ссылка внутри строки живут своей жизнью */
      id = cardIdOf(el);
      if (!id) return;
    }
    if (el.closest(".is-readonly,[disabled],[aria-disabled='true']")) return;
    e.preventDefault(); e.stopImmediatePropagation();
    openCard(id, el);
  }
  window.addEventListener("click", onCardClick, true);
  /* во фрейме шторки любая ссылка на страницу, которая не карточка, открывается во внешнем окне (top), а не внутри фрейма */
  window.addEventListener("click", function (e) {
    if (!EMBED || e.defaultPrevented) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var h = a.getAttribute("href") || "";
    if (!h || h.charAt(0) === "#" || /^javascript:/i.test(h) || a.target === "_blank") return;
    a.target = "_top";
  }, false);
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var el = e.target && e.target.closest ? e.target.closest("[data-card]:not(.cardframe),[data-card-mock]:not(.cardframe)") : null;
    if (!el || el !== e.target || el.matches("a,button,input,select,textarea")) return;
    var id = cardIdOf(el);
    if (id) { e.preventDefault(); openCard(id, el); }
  });
  /* шторка с карточкой открылась (атрибут open у dialog): ставим iframe; закрылась: убираем iframe и перечитываем данные демо */
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      var d = m.target;
      if (d.localName !== "dialog") return;
      if (EMBED) lock();
      if (!d.hasAttribute("open")) { /* закрыта кнопкой кита без события close: iframe снимаем, чтобы не держать лишнюю загрузку */
        var cl = d.querySelectorAll(".cardframe[data-card-gen], .cardframe");
        if (cl.length && Array.prototype.some.call(cl, function (b) { return b.firstChild; })) { cl.forEach(unmountFrame); if (window.HBLive && window.HBLive.reload) window.HBLive.reload(); }
        return;
      }
      if (d.querySelector(".cardframe")) mountIn(d);
    });
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["open"] });
  document.addEventListener("close", function (e) {
    var d = e.target;
    if (!d || d.localName !== "dialog") return;
    var boxes = d.querySelectorAll(".cardframe");
    if (!boxes.length) return;
    boxes.forEach(unmountFrame);
    if (window.HBLive && window.HBLive.reload) window.HBLive.reload();
  }, true);
  /* фрейм подгоняет высоту под содержимое (тот же origin) и держит окна и toast в видимой части шторки родителя */
  function reportHeight() {
    var fe = window.frameElement;
    if (!EMBED || !fe || document.querySelector("dialog[open]")) return; /* под открытым окном высота не меняется: иначе карточка сдвинется */
    var h = Math.ceil(document.body.getBoundingClientRect().height);
    if (h > 0) fe.style.setProperty("--cf-h", h + "px");
    slice();
  }
  /* видимая часть фрейма (--cf-top, --cf-bot, --cf-vh на html) пересчитывается при прокрутке и смене размера шторки:
     окно с самого открытия стоит по центру видимой части, и браузеру незачем прокручивать к нему карточку */
  function slice() {
    var fe = window.frameElement;
    if (!EMBED || !fe) return;
    try {
      var r = fe.getBoundingClientRect(), pw = fe.ownerDocument.defaultView, vt = 0, vb = pw.innerHeight, sc = fe.closest(".drawer__body"), root = document.documentElement;
      if (sc) { var sr = sc.getBoundingClientRect(); vt = Math.max(vt, sr.top); vb = Math.min(vb, sr.bottom); }
      var top = Math.max(0, vt - r.top), bot = Math.min(r.height, vb - r.top);
      root.style.setProperty("--cf-top", Math.round(top) + "px");
      root.style.setProperty("--cf-bot", Math.round(Math.max(0, r.height - bot)) + "px");
      root.style.setProperty("--cf-vh", Math.round(Math.max(120, bot - top)) + "px");
    } catch (err) { /* родитель недоступен: окна остаются как есть */ }
  }
  /* пока во фрейме открыто окно: шторка вокруг затемнена вместе с карточкой (класс is-card-modal) и не прокручивается */
  var lockTop = null, lastTop = 0;
  function drawerBody() { var fe = window.frameElement; try { return fe && fe.closest(".drawer__body"); } catch (err) { return null; } }
  function lock() {
    var sc = EMBED && drawerBody(), on = !!document.querySelector("dialog[open]");
    if (!sc) return;
    if (on && lockTop === null) { lockTop = lastTop; sc.scrollTop = lockTop; }
    if (!on) { lockTop = null; reportHeight(); }
    sc.closest("dialog").classList.toggle("is-card-modal", on);
    slice();
  }
  function watchDrawer() {
    var sc = EMBED && drawerBody();
    if (!sc) return;
    lastTop = sc.scrollTop;
    var pw = sc.ownerDocument.defaultView;
    var onScroll = function () { if (lockTop !== null && sc.scrollTop !== lockTop) sc.scrollTop = lockTop; slice(); };
    sc.addEventListener("scroll", onScroll, { passive: true });
    pw.addEventListener("resize", slice);
    window.addEventListener("pagehide", function () { sc.removeEventListener("scroll", onScroll); pw.removeEventListener("resize", slice); sc.closest("dialog").classList.remove("is-card-modal"); });
    ["pointerdown", "click", "keydown"].forEach(function (n) { window.addEventListener(n, function () { if (lockTop === null) lastTop = sc.scrollTop; slice(); }, true); });
    slice();
  }
  if (EMBED) {
    document.addEventListener("DOMContentLoaded", function () {
      if (window.ResizeObserver) new ResizeObserver(reportHeight).observe(document.body);
      reportHeight(); watchDrawer();
    });
    window.addEventListener("load", reportHeight);
  }
  document.addEventListener("hb-live-ready", function () { renderBack(); reportHeight(); });

  window.HBMock = { ROLES: ROLES, role: role, applyRole: applyRole, applyRoleEls: applyRoleEls, card: CARD, embed: EMBED, syncHead: syncHead, closeCardOf: closeCardOf, slice: slice, openCard: openCard };
  document.addEventListener("DOMContentLoaded", function () { strip(); wire(); applyRole(); });

  /* выбранная вкладка страницы пишется в адрес (?t=панель): «Назад» и перезагрузка открывают её же, читает shell.js */
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest('.kab__page [role="tab"][aria-controls]');
    if (!t || t.closest("dialog") || EMBED) return;
    var u = new URL(location.href);
    u.searchParams.set("t", t.getAttribute("aria-controls"));
    history.replaceState(history.state, "", u);
  });

  /* при открытии видно, по чему упорядочен список (страницы 47-95): стрелка у колонки, по которой строки уже стоят
     (сначала даты: новое сверху); ни по одной не стоят - сортируем по дате, иначе по названию */
  function defaultSort() {
    var n = /\/(\d\d)-/.exec(location.pathname);
    if (!n) return;
    var MONTHS = "янв фев мар апр мая июн июл авг сен окт ноя дек".split(" ");
    document.querySelectorAll(".kab__page .hbct").forEach(function (t) {
      var head = t.querySelector(":scope > .hbct__head");
      if (!head || head.querySelector("[aria-sort]")) return;
      var rows = Array.prototype.filter.call(t.querySelectorAll(":scope > .hbct__row"), function (r) { return !r.hidden; });
      var cols = Array.prototype.map.call(head.children, function (h, i) { return { h: h, i: i, b: h.querySelector(".sort") }; }).filter(function (c) { return c.b; });
      if (rows.length < 2 || !cols.length) return;
      var val = function (r, i) {
        var c = r.children[i];
        if (!c) return "";
        /* дата на экране важнее ключа сортировки: стрелка должна совпадать с тем, что видно */
        var seen = c.textContent.replace(/(\d\d)\.(\d\d)\.(20\d\d)/g, "$3-$2-$1").replace(/(\d{1,2})\s(янв|фев|мар|апр|мая|июн|июл|авг|сен|окт|ноя|дек)\s(20\d\d)/g, function (m, d, mo, y) { return y + "-" + String(100 + MONTHS.indexOf(mo) + 1).slice(1) + "-" + String(100 + +d).slice(1); }).trim();
        return /^20\d\d-/.test(seen) ? seen : (c.getAttribute("data-sort") || seen);
      };
      var ordered = function (c, sign) { return rows.every(function (r, k) { return !k || val(rows[k - 1], c.i).localeCompare(val(r, c.i), "ru", { numeric: true }) * sign <= 0; }); };
      var varies = function (c) { return rows.some(function (r) { return val(r, c.i) !== val(rows[0], c.i); }); };
      var date = cols.filter(function (c) { return /^20\d\d-/.test(val(rows[0], c.i)); });
      var pick = null, dir = "";
      date.concat(cols).some(function (c) {
        if (!varies(c)) return false;
        if (ordered(c, -1)) { pick = c; dir = "descending"; } else if (ordered(c, 1)) { pick = c; dir = "ascending"; }
        return !!pick;
      });
      if (pick) { pick.h.setAttribute("aria-sort", dir); var u = pick.b.querySelector("use"); if (u) u.setAttribute("href", "#i-arrow-up"); return; } /* вниз стрелку переворачивает стиль кита */
      t.__noSave = true;
      var c = date[0] || cols[0];
      c.b.click(); if (date[0]) c.b.click();
      t.__noSave = false;
    });
  }
  window.addEventListener("load", function () { setTimeout(defaultSort, 1200); });

  /* поля источника: видно только поле выбранного «Из чего» (A42) */
  function srcFields(seg) {
    var box = seg.closest("dialog, form, .card") || document, on = seg.querySelector('[aria-pressed="true"]');
    box.querySelectorAll("[data-src]").forEach(function (f) { f.hidden = !on || f.getAttribute("data-src") !== on.getAttribute("data-value"); });
  }
  function srcAll() { document.querySelectorAll('.seg[aria-label="Из чего"]').forEach(srcFields); }
  document.addEventListener("click", function () { setTimeout(srcAll, 0); });
  window.addEventListener("load", function () { setTimeout(srcAll, 300); });

  /* клавиатура и автозамена по смыслу поля (A34), страницы 47-95 */
  window.addEventListener("load", function () {
    var n = /\/(\d\d)-/.exec(location.pathname);
    if (!n || +n[1] < 47) return;
    setTimeout(function () {
      document.querySelectorAll(".field input").forEach(function (i) {
        var l = ((i.closest(".field").querySelector("label") || {}).textContent || "").trim();
        var code = /почта|^имя|фамилия|получатель|iban|swift|номер|кампания|адрес/i.test(l);
        if (/телефон|whatsapp/i.test(l)) i.setAttribute("inputmode", "tel");
        if (/почта/i.test(l)) { i.type = "email"; i.setAttribute("autocapitalize", "none"); }
        if (/iban|swift/i.test(l)) i.setAttribute("autocapitalize", "characters");
        if (code) { i.spellcheck = false; i.setAttribute("autocorrect", "off"); }
      });
    }, 300);
  });

  /* соседние флажки читаются как одна группа (A85), страницы 47-80 */
  window.addEventListener("load", function () {
    var n = /\/(\d\d)-/.exec(location.pathname);
    if (!n || +n[1] < 47 || +n[1] > 80) return;
    setTimeout(function () {
      document.querySelectorAll("label.check").forEach(function (l) {
        var box = l.parentElement;
        if (box.closest("fieldset, [role=group]") || box.querySelectorAll(":scope > label.check").length < 2) return;
        var head = box.closest("dialog, .card, section");
        var name = head && head.querySelector("h2, h3, .panel__t");
        box.setAttribute("role", "group");
        if (name) box.setAttribute("aria-label", name.textContent.trim());
      });
    }, 300);
  });

  /* один статус, один цвет на всех страницах (A66): словарь «слово - тон» поверх разметки и данных */
  var TONES = { "Активен": "ok", "Активна": "ok", "В работе": "ok", "Отправлена": "ok", "Готово": "ok", "Ожидает": "warn", "Отказ": "err", "Закрыт": "done", "На паузе": "muted" };
  var toneQueued = false;
  /* числовые даты в подписях и фразах пишем с месяцем словом (A75); поля ввода не трогаем */
  var MON = "янв фев мар апр мая июн июл авг сен окт ноя дек".split(" ");
  var NUMDATE = /(^|[^\d.,])(0[1-9]|[12]\d|3[01])\.(0[1-9]|1[0-2])(\.(20\d\d))?(?![\d.,]*\d|\s?(?:%|USD|EUR|THB|м²|тыс|млн))/g;
  function datesWords() {
    var box = document.querySelector(".kab__page");
    /* в «Заявках» даты числами «29.12 15:29», как на проде */
    if (!box || document.body.getAttribute("data-section") === "zayavki") return;
    var w = document.createTreeWalker(box, 4), t, list = [];
    while ((t = w.nextNode())) { NUMDATE.lastIndex = 0; if (NUMDATE.test(t.data) && !t.parentElement.closest(".mock-notes,textarea,script,style,.dpick,code")) list.push(t); }
    list.forEach(function (n) {
      n.data = n.data.replace(NUMDATE, function (m, pre, d, mo, y, year) { return pre + +d + " " + MON[mo - 1] + (year ? " " + year : ""); });
    });
  }
  function toneAll() {
    toneQueued = false;
    datesWords();
    /* обрезанный заголовок плитки читается по наведению (A98) */
    document.querySelectorAll(".kab__page [class*=kpi] [class*=label], .kab__page .kpi__l").forEach(function (e) {
      if (!e.title && e.scrollWidth > e.clientWidth + 1) e.title = e.textContent.trim();
    });
    /* значения-меню называют запись (A32) */
    document.querySelectorAll(".kab__page .hbct__row button.hbval:not([data-named])").forEach(function (b) {
      var name = b.closest(".hbct__row").querySelector(".hbct__l1"), al = b.getAttribute("aria-label");
      if (!al || !name || !name.textContent.trim()) return;
      b.setAttribute("aria-label", al + ", " + name.textContent.trim());
      b.setAttribute("data-named", "");
    });
    /* почему стрелка порядка не нажимается (A109) */
    document.querySelectorAll('button[disabled][aria-label^="Выше"], button[disabled][aria-label^="Ниже"]').forEach(function (b) {
      if (!b.title) b.title = /^Выше/.test(b.getAttribute("aria-label")) ? "Уже первое" : "Уже последнее";
    });
    document.querySelectorAll(".kab__page .badge:not(.hbval):not(.badge--n), dialog .badge:not(.hbval):not(.badge--n)").forEach(function (b) {
      var t = TONES[b.textContent.trim()];
      if (!t || b.classList.contains("badge--" + t)) return;
      ["ok", "warn", "err", "done", "muted", "info"].forEach(function (x) { b.classList.remove("badge--" + x); });
      b.classList.add("badge--" + t);
    });
  }
  window.addEventListener("load", function () {
    setTimeout(toneAll, 300);
    new MutationObserver(function () { if (!toneQueued) { toneQueued = true; setTimeout(toneAll, 100); } }).observe(document.body, { childList: true, subtree: true });
  });

  /* одинаковые подписи ссылок называют предмет (A53): «Открыть» читается как «Открыть: название строки» */
  window.addEventListener("load", function () {
    setTimeout(function () {
      var by = {};
      document.querySelectorAll(".kab__page a[href], dialog a[href]").forEach(function (a) {
        var t = a.textContent.trim();
        if (t && !a.getAttribute("aria-label")) (by[t] = by[t] || []).push(a);
      });
      Object.keys(by).forEach(function (t) {
        var list = by[t];
        if (list.length < 2 || list.every(function (a) { return a.getAttribute("href") === list[0].getAttribute("href"); })) return;
        list.forEach(function (a) {
          var row = a.closest(".hbct__row, tr, li, .kb__card");
          var first = row && row.querySelector(".hbct__l1, b, h3, td");
          var name = first && first !== a ? first.textContent.trim() : "";
          if (!name && a.target === "_blank") name = "во внешней системе";
          if (name && name !== t) a.setAttribute("aria-label", t + ": " + name);
        });
      });
    }, 900);
  });

  /* подвал списка: в макете загружена только первая страница, стрелка говорит об этом (A80) */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest('.clfoot [aria-label="Вперёд"]');
    if (b && window.HBLive && !/\/(06|79)-/.test(location.pathname)) window.HBLive.run("toast:В макете загружена только первая страница", b);
  });
})();
