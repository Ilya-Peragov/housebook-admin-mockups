/* Оболочка новой админки для макетов: боковое меню, шапка и нижняя панель телефона, шторка «Ещё», шапка раздела и вкладки.
   Разметка и классы как в HbFrame и AdminShell (kab, kab__side, knav, kab__top, kab__bar, drawer--bottom, tabs).
   Подключать до mock.js:  <script src="_shared/shell.js"></script><script src="_shared/mock.js"></script>
   Страница задаёт текущее место: <body data-section="zayavki" data-tab="b2c">.
   NAV сгенерирован из pages.json и строк «Смотреть» таблиц прав плана (раздел 3). Не править руками. */
(function () {
  var NAV = [
    {"id":"obzor","title":"Обзор","icon":"layout-dashboard","groups":[{"title":"","tabs":[{"id":"svodka","title":"Сводка","file":"01-obzor-svodka.html","roles":["admin","fin","rpo","mpo","rk","mk","rm","mar","mi"]}]},{"title":"Отчёты","tabs":[{"id":"otchety-ist","title":"Источники","file":"02-obzor-otchety-ist.html","roles":["admin","fin","rpo","mpo","rk","mk","rm","mar","mi"]},{"id":"otchety-speed","title":"Скорость ответа","file":"03-obzor-otchety-speed.html","roles":["admin","fin","rpo","mpo","rk","mk","rm","mar","mi"]},{"id":"otchety-defer","title":"Отложили покупку","file":"04-obzor-otchety-defer.html","roles":["admin","fin","rpo","mpo","mi"]},{"id":"otchety-nums","title":"Номера","file":"05-obzor-otchety-nums.html","roles":["admin","fin","rpo","mpo","rk","mk","rm","mar","mi"]},{"id":"otchety-convo","title":"Разбор переписок","file":"06-obzor-otchety-convo.html","roles":["admin","fin","rpo","mpo","rk","mi"]}]}]},
    {"id":"zayavki","title":"Заявки","icon":"inbox","groups":[{"title":"","tabs":[{"id":"sorting","title":"Сортировка","file":"07-zayavki-sorting.html","roles":["admin","fin","rpo","mpo","mi"],"count":"60","cnt":"req.r07=1"}]},{"title":"","tabs":[{"id":"unclassified","title":"Неразобранные","file":"08-zayavki-unclassified.html","roles":["admin","fin","rpo","mpo","mi"],"count":"5","cnt":"req.r10=1 & req.tstat=new,in-work & req.status!=spam,deleted"}]},{"title":"","tabs":[{"id":"b2c","title":"B2C","file":"11-zayavki-b2c.html","roles":["admin","fin","rpo","mpo","mi"]}]},{"title":"","tabs":[{"id":"b2b","title":"B2B агентов","file":"12-zayavki-b2b.html","roles":["admin","fin","rpo","mpo","mi"]}]},{"title":"","tabs":[{"id":"media","title":"Медиапартнёры","file":"15-zayavki-media.html","roles":["admin","fin","rpo","mpo","rm","mar","mi"]}]},{"title":"","tabs":[{"id":"closer","title":"Closer","file":"16-zayavki-closer.html","roles":["admin","fin","rpo","mpo","mi"]}]},{"title":"","tabs":[{"id":"routing","title":"Распределение","file":"17-zayavki-routing.html","roles":["admin","rpo","mpo","mi"]}]},{"title":"","tabs":[{"id":"reopen","title":"Переоткрытие","file":"18-zayavki-reopen.html","roles":["admin","rpo","mpo"]}]},{"title":"","tabs":[{"id":"deferred","title":"Отложили покупку","file":"19-zayavki-deferred.html","roles":["admin","fin","rpo","mpo","mi"]}]},{"title":"","tabs":[{"id":"bookings","title":"Бронирования","file":"20-zayavki-bookings.html","roles":["admin","fin","rpo","mpo"]}]},{"title":"","tabs":[{"id":"deals","title":"Покупки","file":"21-zayavki-deals.html","roles":["admin","fin","rpo","mpo"]}]}],"sub":[{"id":"needs","title":"Требуется сотрудник","file":"09-zayavki-needs.html","roles":["admin","fin","rpo","mpo","mi"],"parent":"b2b"},{"id":"spam","title":"Спам","file":"10-zayavki-spam.html","roles":["admin","fin","rpo","mpo","mi"],"parent":"sorting"},{"id":"b2b-cold","title":"Холодная база","file":"13-zayavki-b2b-cold.html","roles":["admin","fin","rpo","mpo","mi"],"parent":"b2b"},{"id":"b2b-clients","title":"Клиенты B2B","file":"14-zayavki-b2b-clients.html","roles":["admin","fin","rpo","mpo","mi"],"parent":"b2b"},{"id":"card-request","title":"Request","file":"22-zayavki-card-request.html","roles":["admin","fin","rpo","mpo","mi"],"parent":""},{"id":"card-cs","title":"Country Selection","file":"23-zayavki-card-cs.html","roles":["admin","fin","rpo","mpo","rm","mar","mi"],"parent":""},{"id":"card-comms","title":"Общение","file":"24-zayavki-card-comms.html","roles":["admin","fin","rpo","mpo","mi"],"parent":""},{"id":"card-client","title":"Клиент","file":"25-zayavki-card-client.html","roles":["admin","rpo","mpo","mi"],"parent":""}]},
    {"id":"perepiski","title":"Переписки","icon":"messages-square","groups":[{"title":"","tabs":[{"id":"all","title":"Все переписки","file":"26-perepiski-all.html","roles":["admin","rpo","mpo","mi"]}]},{"title":"","tabs":[{"id":"clients","title":"Клиенты","file":"27-perepiski-clients.html","roles":["admin","rpo","mpo","mi"]}]},{"title":"","tabs":[{"id":"agents","title":"Сообщения агентов","file":"28-perepiski-agents.html","roles":["admin","rpo","mpo","mi"]}]},{"title":"","tabs":[{"id":"orphan","title":"Без хозяина","file":"29-perepiski-orphan.html","roles":["admin","rpo","mpo","mi"]}]}]},
    {"id":"partnery","title":"Локальные партнёры","icon":"handshake","groups":[{"title":"","tabs":[{"id":"list","title":"Партнёры","file":"30-partnery-list.html","roles":["admin","rpo","mpo","rk","rm","mar","mi"]}]},{"title":"Набор","tabs":[{"id":"waitlist","title":"Лист ожидания","file":"31-partnery-waitlist.html","roles":["admin","rpo","mpo"]},{"id":"applications","title":"Заявки","file":"32-partnery-applications.html","roles":["admin","rpo","mpo","mi"]},{"id":"admission","title":"Подключение","file":"33-partnery-admission.html","roles":["admin","rpo","mpo","mi","compl"]}]},{"title":"","tabs":[{"id":"terms","title":"Условия","file":"34-partnery-terms.html","roles":["admin","fin","rpo","mpo"]}]},{"title":"","tabs":[{"id":"rules","title":"Правила страны","file":"35-partnery-rules.html","roles":["admin","rpo"]}]},{"title":"","tabs":[{"id":"hours","title":"Рабочее время","file":"36-partnery-hours.html","roles":["admin","rpo"]}]}],"short":"Партнёры"},
    {"id":"agenty","title":"Агенты","icon":"users-round","groups":[{"title":"","tabs":[{"id":"list","title":"Агенты","file":"37-agenty-list.html","roles":["admin","rpo","mpo","rm","mar","mi"]}]},{"title":"","tabs":[{"id":"orphans","title":"Без карточки","file":"38-agenty-orphans.html","roles":["admin","rpo","mpo","rm","mar","mi"]}]},{"title":"","tabs":[{"id":"distribution","title":"Распределение","file":"39-agenty-distribution.html","roles":["admin","rpo","mpo","rm","mar","mi"]}]},{"title":"","tabs":[{"id":"cases","title":"Кейсы рефералки","file":"40-agenty-cases.html","roles":["admin","rpo","mpo","rm","mi"]}]},{"title":"","tabs":[{"id":"ratings","title":"Оценки","file":"41-agenty-ratings.html","roles":["admin","rpo","mpo"]}]},{"title":"","tabs":[{"id":"sites","title":"Сайты агентов","file":"42-agenty-sites.html","roles":["admin","rpo","mpo"]}]},{"title":"","tabs":[{"id":"collections","title":"Подборки","file":"43-agenty-collections.html","roles":["admin","rpo","mpo"]}]},{"title":"","tabs":[{"id":"curated","title":"Подборки Housebook","file":"44-agenty-curated.html","roles":["admin","rpo","mpo"]}]},{"title":"","tabs":[{"id":"mail","title":"Рассылка","file":"45-agenty-mail.html","roles":["admin","rpo","mpo","rm","mar","mi"]}]},{"title":"","tabs":[{"id":"legal","title":"Правовые документы","file":"46-agenty-legal.html","roles":["admin","rpo","rm","mi"]}]}]},
    {"id":"katalog","title":"Каталог","icon":"building-2","groups":[{"title":"","tabs":[{"id":"projects","title":"Проекты","file":"47-katalog-projects.html","roles":["admin","rpo","mpo","rk","mk","mi"]}]},{"title":"","tabs":[{"id":"markets","title":"Рынки","file":"48-katalog-markets.html","roles":["admin","rk","mk","rm","mar","mi"]}]},{"title":"","tabs":[{"id":"developers","title":"Застройщики","file":"49-katalog-developers.html","roles":["admin","rpo","mpo","rk","mk","mi","compl"]}]},{"title":"","tabs":[{"id":"prices","title":"Цены","file":"50-katalog-prices.html","roles":["admin","rk","mk","mi"]}]},{"title":"","tabs":[{"id":"offers","title":"Инвест-предложения","file":"51-katalog-offers.html","roles":["admin","rk","mk"]}]},{"title":"","tabs":[{"id":"feed","title":"Приём фида","file":"52-katalog-feed.html","roles":["admin","mi"]}]}]},
    {"id":"dengi","title":"Деньги","icon":"wallet","groups":[{"title":"","tabs":[{"id":"receipts","title":"Поступления комиссии","file":"53-dengi-receipts.html","roles":["admin","fin","rpo","mpo","compl"]}]},{"title":"Выплаты","tabs":[{"id":"payouts-batches","title":"Партии","file":"54-dengi-payouts-batches.html","roles":["admin","fin","compl"]},{"id":"payouts-requests","title":"Заявки","file":"55-dengi-payouts-requests.html","roles":["admin","fin","compl"]},{"id":"payouts-disputes","title":"Споры","file":"56-dengi-payouts-disputes.html","roles":["admin","fin","rpo","compl"]},{"id":"payouts-approval","title":"Одобрение","file":"57-dengi-payouts-approval.html","roles":["admin","fin","utv"]}]},{"title":"","tabs":[{"id":"payees","title":"Реквизиты","file":"58-dengi-payees.html","roles":["admin","fin","compl"]}]},{"title":"","tabs":[{"id":"fx","title":"Курсы валют","file":"59-dengi-fx.html","roles":["admin","fin","rpo","mpo","rk","mk","mi"]}]}]},
    {"id":"marketing","title":"Маркетинг","icon":"megaphone","groups":[{"title":"","tabs":[{"id":"home","title":"Главная","file":"60-marketing-home.html","roles":["admin","rm","mar","smm"]}]},{"title":"Производство","tabs":[{"id":"content","title":"Контент","file":"61-marketing-content.html","roles":["admin","rm","mar","smm"]},{"id":"plan","title":"План","file":"62-marketing-plan.html","roles":["admin","rm","mar","smm"]},{"id":"publish","title":"Публикации","file":"63-marketing-publish.html","roles":["admin","rm","mar","smm"]},{"id":"brand","title":"Память бренда","file":"64-marketing-brand.html","roles":["admin","rm","mar","smm"]},{"id":"video","title":"Видео","file":"65-marketing-video.html","roles":["admin","rpo","mpo","rk","mk","rm","mar","mi"]},{"id":"promo","title":"Промо-наборы","file":"66-marketing-promo.html","roles":["admin","rpo","mpo","rm","mar","smm"]}]},{"title":"Привлечение","tabs":[{"id":"ads","title":"Реклама","file":"67-marketing-ads.html","roles":["admin","rm","mar","mi"]},{"id":"media","title":"Медиапартнёры","file":"68-marketing-media.html","roles":["admin","fin","rpo","mpo","rm","mar","utv"]},{"id":"broadcasts","title":"Рассылки","file":"69-marketing-broadcasts.html","roles":["admin","rm"]},{"id":"mleads","title":"Маркетинговые заявки","file":"70-marketing-mleads.html","roles":["admin","rpo","mpo","rm"]}]},{"title":"Управление","tabs":[{"id":"ops","title":"Расходы","file":"71-marketing-ops.html","roles":["admin","rm","mar"]}]}]},
    {"id":"sayt","title":"Сайт","icon":"globe","groups":[{"title":"SEO","tabs":[{"id":"seo-sources","title":"Источники","file":"72-sayt-seo-sources.html","roles":["admin","rk","mk","rm","mar","smm","mi"]},{"id":"seo-topics","title":"Банк тем","file":"73-sayt-seo-topics.html","roles":["admin","rk","mk","rm","mar","smm","mi"]},{"id":"seo-queue","title":"Очередь","file":"74-sayt-seo-queue.html","roles":["admin","rk","mk","rm","mar","smm","mi"]},{"id":"seo-history","title":"История","file":"75-sayt-seo-history.html","roles":["admin","rk","mk","rm","mar","smm","mi"]},{"id":"seo-gsc","title":"Search Console","file":"76-sayt-seo-gsc.html","roles":["admin","rk","mk","rm","mar","smm","mi"]}]},{"title":"","tabs":[{"id":"blog","title":"Блог","file":"77-sayt-blog.html","roles":["admin","rk","mk","rm","mar","smm","mi"]}]},{"title":"","tabs":[{"id":"web","title":"Веб-аналитика","file":"78-sayt-web.html","roles":["admin","rk","mk","rm","mar","smm"]}]},{"title":"","tabs":[{"id":"search","title":"Поиск","file":"79-sayt-search.html","roles":["admin","rpo","mpo","rk","mk","rm","mar"]}]}]},
    {"id":"sistema","title":"Система","icon":"settings","groups":[{"title":"","tabs":[{"id":"staff","title":"Сотрудники","file":"80-sistema-staff.html","roles":["admin"]}]},{"title":"Источники заявок","tabs":[{"id":"sources-messengers","title":"Мессенджеры","count":"14","cnt":"srule.group=msg","file":"81-sistema-sources-messengers.html","roles":["admin","rpo","rm","mi"]},{"id":"sources-providers","title":"Провайдеры","count":"6","cnt":"srule.group=prov","file":"82-sistema-sources-providers.html","roles":["admin","rpo","rm","mi"]},{"id":"sources-platforms","title":"Площадки","count":"7","cnt":"srule.group=plat","file":"83-sistema-sources-platforms.html","roles":["admin","rpo","rm","mi"]},{"id":"sources-landings","title":"Лендинги","count":"5","cnt":"srule.group=land","file":"84-sistema-sources-landings.html","roles":["admin","rpo","rm","mi"]}]},{"title":"","tabs":[{"id":"integrations","title":"Интеграции","file":"85-sistema-integrations.html","roles":["admin","mi"]}]},{"title":"","tabs":[{"id":"settings","title":"Настройки","file":"86-sistema-settings.html","roles":["admin"]}]},{"title":"","tabs":[{"id":"alerts","title":"Технические тревоги","file":"87-sistema-alerts.html","roles":["admin"]}]},{"title":"","tabs":[{"id":"feedback","title":"Разбор обращений","file":"88-sistema-feedback.html","roles":["admin","rpo","mi"]}]}]}
  ];
  var ROLE_NAME = {
    admin: "Администратор", fin: "Финансист", rpo: "Руководитель партнёрского отдела", mpo: "Менеджер партнёрского отдела",
    rk: "Руководитель контента", mk: "Менеджер контента", rm: "Руководитель маркетинга", mar: "Маркетолог",
    smm: "SMM", mi: "Менеджер интеграций", compl: "Комплаенс", utv: "Утверждение выплат"
  };
  var PERSONAL = [
    { title: "Мой аккаунт", icon: "circle-user" },
    { title: "Обратная связь", icon: "message-square-plus" },
    { title: "Гид по платформе", icon: "book-open" }
  ];
  var KEY = "hbmock-role", RAIL = "hb-kab-rail";
  var cur = { section: "", tab: "" };
  var el = {};

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function ic(name, cls) { return '<svg class="ic ' + (cls || "ic--20") + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  function role() { try { return localStorage.getItem(KEY) || "admin"; } catch (e) { return "admin"; } }
  function canSee(tab, r) { return tab.roles.indexOf(r) >= 0; }
  function openTabs(sec, r) {
    var out = [];
    sec.groups.forEach(function (g) { g.tabs.forEach(function (t) { if (canSee(t, r)) out.push(t); }); });
    return out;
  }
  function visibleSections(r) { return NAV.filter(function (s) { return openTabs(s, r).length > 0; }); }
  function sectionById(id) { return NAV.filter(function (s) { return s.id === id; })[0] || null; }

  /* ---------- разметка ---------- */
  function brand() {
    return '<a class="brand" href="index.html"><svg viewBox="0 0 300 45" role="img" aria-label="Housebook"><use href="#hb-logo"/></svg></a>';
  }
  function bellBtn() {
    return '<button type="button" class="btn btn--icon btn--quiet btn--round" data-shell-bell aria-label="Уведомления, 3">' + ic("bell") +
      '<span class="badge badge--n" aria-hidden="true">3</span></button>';
  }
  function buildSide() {
    return '<div class="kab__head">' + brand() + bellBtn() +
      '<button type="button" class="btn btn--icon btn--quiet btn--round" data-shell-rail aria-controls="k-side" aria-expanded="true" aria-label="Свернуть меню">' + ic("panel-left-close") + "</button></div>" +
      '<div class="kab__me"><span class="avatar avatar--s" aria-hidden="true" data-shell-ava>А</span><span><b data-shell-me>Администратор</b></span></div>' +
      '<nav class="knav" aria-label="Разделы админки"><div><ul data-shell-menu></ul></div></nav>' +
      '<div class="kab__foot"><nav class="knav knav--pin" aria-label="Личное меню"><ul>' +
      PERSONAL.map(function (p) { return '<li><a href="#" data-shell-personal>' + ic(p.icon) + "<span>" + esc(p.title) + "</span></a></li>"; }).join("") +
      '</ul></nav><p class="note">anna.petrova@housebook.example</p>' +
      '<div class="kab__row"><button type="button" class="btn btn--s btn--quiet" data-shell-logout>' + ic("log-out") + "<span>Выйти</span></button></div></div>";
  }
  function buildTop() {
    return '<div class="kab__me">' + brand() + "</div>" + bellBtn();
  }
  function buildMore() {
    var d = document.createElement("dialog");
    d.className = "drawer drawer--bottom";
    d.id = "k-more";
    d.setAttribute("aria-labelledby", "k-more-h");
    d.innerHTML = '<div class="drawer__head"><h2 id="k-more-h">Ещё</h2>' +
      '<button type="button" class="btn btn--icon btn--quiet btn--round x" data-shell-more-close aria-label="Закрыть">' + ic("x") + "</button></div>" +
      '<div class="drawer__body"><ul class="sheet-list" data-shell-sheet></ul></div>';
    return d;
  }

  function firstFile(sec, r) { var t = openTabs(sec, r)[0]; return t ? t.file : "#"; }
  function itemLink(sec, r, withBadge) {
    var on = sec.id === cur.section;
    return '<a href="' + esc(firstFile(sec, r)) + '"' + (on ? ' aria-current="page"' : "") + ">" + ic(sec.icon) + "<span>" + esc(sec.title) + "</span></a>";
  }

  /* ---------- вкладки раздела: первая строка группы и одиночные вкладки, вторая строка вкладки группы ---------- */
  /* счётчик на строке вкладки (count в NAV): разметка счётчика HbTabs кита */
  function tabCount(t) { return t.count ? ' <span class="badge badge--n badge--muted"' + (t.cnt ? ' data-cnt="' + esc(t.cnt) + '"' : "") + ">" + esc(t.count) + "</span>" : ""; }
  /* страница без своей вкладки (запись в sub раздела): подсвечивается вкладка-родитель, у карточек (parent пустой) подсветки нет */
  function activeTab(sec) {
    var s = (sec.sub || []).filter(function (t) { return t.id === cur.tab; })[0];
    return s ? s.parent : cur.tab;
  }
  function buildTabs(sec, r) {
    var rows = [], second = "";
    sec.groups.forEach(function (g) {
      var vis = g.tabs.filter(function (t) { return canSee(t, r); });
      if (!vis.length) return;
      var act = activeTab(sec), inGroup = vis.some(function (t) { return t.id === act; });
      if (!g.title) {
        var t = vis[0];
        rows.push('<a href="' + esc(t.file) + '"' + (t.id === act ? ' aria-current="page"' : "") + ">" + esc(t.title) + tabCount(t) + "</a>");
      } else {
        rows.push('<a href="' + esc(vis[0].file) + '"' + (inGroup ? ' aria-current="page"' : "") + ">" + esc(g.title) + "</a>");
        if (inGroup && vis.length > 1) {
          second = '<nav class="tabs__list" aria-label="' + esc(g.title) + '" data-shell-tabs2>' + vis.map(function (t) {
            return '<a href="' + esc(t.file) + '"' + (t.id === act ? ' aria-current="page"' : "") + ">" + esc(t.title) + tabCount(t) + "</a>";
          }).join("") + "</nav>";
        }
      }
    });
    if (!rows.length) return "";
    return '<div class="tabs" data-shell-tabbox><nav class="tabs__list" aria-label="Вкладки раздела ' + esc(sec.title) + '" data-shell-tabs1>' + rows.join("") + "</nav>" + second + "</div>";
  }

  function renderHead() {
    var page = document.querySelector(".kab__page");
    if (!page) return;
    var box = page.querySelector("[data-shell-head]");
    if (!box) {
      box = document.createElement("div");
      box.setAttribute("data-shell-head", "");
      page.insertBefore(box, page.firstChild);
    }
    var sec = sectionById(cur.section);
    var title = sec ? sec.title : (document.body.getAttribute("data-section-title") || "Оболочка админки");
    box.innerHTML = '<section class="phead phead--kab"><div class="wrap"><div class="phead__row"><div class="phead__main"><h1>' + esc(title) + "</h1></div></div></div></section>";
    box.setAttribute("data-section-id", cur.section);
  }

  function render(r) {
    var secs = visibleSections(r);
    var me = ROLE_NAME[r] || r;
    el.me.textContent = me;
    el.ava.textContent = me.charAt(0);
    // колокольчик скрыт у SMM (решение владельца 03.12.2026)
    document.querySelectorAll("[data-shell-bell]").forEach(function (b) { b.hidden = r === "smm"; });
    // боковое меню
    el.menu.innerHTML = secs.map(function (s) { return "<li>" + itemLink(s, r) + "</li>"; }).join("");
    // нижняя панель: первые четыре раздела и «Ещё»
    var bar = secs.slice(0, 4), more = secs.slice(4);
    var moreCur = more.some(function (s) { return s.id === cur.section; });
    el.bar.innerHTML = bar.map(function (s) {
      var on = s.id === cur.section;
      return '<a href="' + esc(firstFile(s, r)) + '"' + (on ? ' aria-current="page"' : "") + ' data-tip="' + esc(s.title) + '">' + ic(s.icon) + "<span>" + esc(s.short || s.title) + "</span></a>";
    }).join("") + '<button type="button" data-shell-more aria-haspopup="dialog"' + (moreCur ? ' aria-current="page"' : "") + ">" + ic("ellipsis") + "<span>Ещё</span></button>";
    // шторка «Ещё»: остальные разделы, личное меню, выход
    el.sheet.innerHTML = more.map(function (s) { return "<li>" + itemLink(s, r) + "</li>"; }).join("") +
      PERSONAL.map(function (p) { return '<li><a href="#" data-shell-personal>' + ic(p.icon) + "<span>" + esc(p.title) + "</span></a></li>"; }).join("") +
      '<li class="is-sep"><button type="button" data-shell-logout>' + ic("log-out") + "<span>Выйти</span></button></li>";
    // шапка раздела и вкладки
    renderHead();
    var box = document.querySelector("[data-shell-head]");
    if (box) {
      var old = box.querySelector("[data-shell-tabbox]");
      if (old) old.remove();
      var sec = sectionById(cur.section);
      if (sec) box.insertAdjacentHTML("beforeend", buildTabs(sec, r));
    }
  }

  function applyRole(r) { r = r || role(); if (el.menu) render(r); }

  function init() {
    cur.section = document.body.getAttribute("data-section") || "";
    cur.tab = document.body.getAttribute("data-tab") || "";
    var kab = document.querySelector(".kab");
    if (!kab) { kab = document.createElement("div"); kab.className = "kab"; document.body.appendChild(kab); }
    // Решение владельца 12.12.2026: один вид всех кабинетов; вид агента (hb-kab-ag-v2*) общий, в макете включается здесь одним классом.
    kab.classList.add("kab--agent");
    var main = kab.querySelector(".kab__main");
    if (!main) { main = document.createElement("main"); main.className = "kab__main"; kab.appendChild(main); }
    if (!main.querySelector(".kab__page")) { var pg = document.createElement("div"); pg.className = "kab__page"; main.appendChild(pg); }
    if (!document.getElementById("sprite")) {
      var sp = document.createElement("div"); sp.id = "sprite"; document.body.insertBefore(sp, document.body.firstChild);
    }
    var side = document.createElement("aside"); side.className = "kab__side"; side.id = "k-side"; side.setAttribute("aria-label", "Боковая колонка админки"); side.innerHTML = buildSide();
    var top = document.createElement("header"); top.className = "kab__top"; top.innerHTML = buildTop();
    var bar = document.createElement("nav"); bar.className = "kab__bar"; bar.setAttribute("aria-label", "Разделы админки");
    kab.insertBefore(side, main); kab.insertBefore(top, main); main.insertAdjacentElement("afterend", bar);
    var more = buildMore(); kab.insertAdjacentElement("afterend", more);
    el = { kab: kab, bar: bar, more: more, menu: side.querySelector("[data-shell-menu]"), sheet: more.querySelector("[data-shell-sheet]"),
      me: side.querySelector("[data-shell-me]"), ava: side.querySelector("[data-shell-ava]") };

    try { if (localStorage.getItem(RAIL) === "1") setRail(true); } catch (e) { /* хранилище закрыто */ }

    document.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest("[data-shell-rail]")) { setRail(!kab.classList.contains("kab--rail")); return; }
      if (t.closest("[data-shell-more]")) { if (more.showModal && !more.open) more.showModal(); else more.setAttribute("open", ""); return; }
      if (t.closest("[data-shell-more-close]")) { more.close ? more.close() : more.removeAttribute("open"); return; }
      if (t.closest("[data-shell-personal],[data-shell-logout],[data-shell-bell]")) { e.preventDefault(); if (more.open) more.close(); }
    });
    // клик по фону шторки закрывает её
    more.addEventListener("click", function (e) { if (e.target === more) more.close(); });

    fetch("_shared/sprite.html").then(function (r) { return r.text(); }).then(function (h) {
      var box = document.getElementById("sprite"); if (box) { box.innerHTML = h; box.hidden = false; box.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; }
    }).catch(function () { /* без спрайта значки пустые: макет открыт не через сервер */ });

    render(role());
  }
  function setRail(on) {
    el.kab.classList.toggle("kab--rail", on);
    var b = el.kab.querySelector("[data-shell-rail]");
    if (b) {
      b.setAttribute("aria-expanded", on ? "false" : "true");
      b.setAttribute("aria-label", on ? "Развернуть меню" : "Свернуть меню");
      b.innerHTML = ic(on ? "panel-left-open" : "panel-left-close");
    }
    try { localStorage.setItem(RAIL, on ? "1" : "0"); } catch (e) { /* выбор не запомнился */ }
  }

  window.HBShell = { NAV: NAV, ROLE_NAME: ROLE_NAME, applyRole: applyRole, visibleSections: visibleSections, openTabs: openTabs };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
