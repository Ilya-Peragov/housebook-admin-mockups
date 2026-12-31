/* Оболочка новой админки для макетов: боковое меню, шапка и нижняя панель телефона, шторка «Ещё», шапка раздела и вкладки.
   Разметка и классы как в HbFrame и AdminShell (kab, kab__side, knav, kab__top, kab__bar, drawer--bottom, tabs).
   Подключать до mock.js:  <script src="_shared/shell.js"></script><script src="_shared/mock.js"></script>
   Страница задаёт текущее место: <body data-section="zayavki" data-tab="b2c">.
   NAV сгенерирован из pages.json и строк «Смотреть» таблиц прав плана (раздел 3); группы вкладок и названия заданы здесь (27.12.2026). */
(function () {
  var NAV = [
    {"id":"obzor","title":"Обзор","icon":"layout-dashboard","groups":[{"title":"","tabs":[{"id":"svodka","title":"Сводка","file":"01-obzor-svodka.html","roles":["admin","fin","rpo","mpo","rk","mk","rm","mar","mi","smm","compl","utv","okk"]}]},{"title":"","tabs":[{"id":"calendar","title":"Календарь","file":"91-obzor-calendar.html","roles":["admin","fin","rpo","mpo","rk","mk","rm","mar","smm","mi","compl","utv"]}]},{"title":"Отчёты","tabs":[{"id":"otchety-ist","title":"Источники","file":"02-obzor-otchety-ist.html","roles":["admin","fin","rpo","mpo","rk","mk","rm","mar","mi"]},{"id":"otchety-speed","title":"Скорость ответа","file":"03-obzor-otchety-speed.html","roles":["admin","fin","rpo","mpo","rk","mk","rm","mar","mi","okk"]},{"id":"otchety-defer","title":"Отложили покупку","file":"04-obzor-otchety-defer.html","roles":["admin","fin","rpo","mpo","mi"]},{"id":"otchety-nums","title":"Номера","file":"05-obzor-otchety-nums.html","roles":["admin","fin","rpo","mpo","rk","mk","rm","mar","mi"]},{"id":"otchety-convo","title":"Разбор переписок","file":"06-obzor-otchety-convo.html","roles":["admin","fin","rpo","mpo","rk","mi","okk"]},{"id":"otchety-media","title":"Медиапартнёры","file":"90-obzor-otchety-media.html","roles":["admin","fin","rm","mar"]}]}]},
    {"id":"klienty","title":"Клиенты","icon":"id-card","nobar":1,"groups":[{"title":"","tabs":[{"id":"card-client","title":"Клиенты","file":"25-zayavki-card-client.html","roles":["admin","rpo","mpo","mi","okk"]}]}]},
    {"id":"zayavki","title":"Заявки","icon":"inbox","groups":[{"title":"","tabs":[{"id":"sorting","title":"Сортировка","file":"07-zayavki-sorting.html","roles":["admin","fin","rpo","mpo","mi","okk"],"count":"63","now":1,"cnt":"req,app.r07=1"}]},{"title":"","tabs":[{"id":"unclassified","title":"Неразобранные","file":"08-zayavki-unclassified.html","roles":["admin","fin","rpo","mpo","mi","okk"],"count":"5","cnt":"req.r10=1 & req.tstat=new,in-work & req.status!=spam,deleted"}]},{"title":"","tabs":[{"id":"b2c","title":"B2C","file":"11-zayavki-b2c.html","roles":["admin","fin","rpo","mpo","mi","okk"],"count":"12","now":1,"cnt":"req,app,prj.v11=1"}]},{"title":"","tabs":[{"id":"b2b","title":"B2B агентов","file":"12-zayavki-b2b.html","roles":["admin","fin","rpo","mpo","mi","okk"],"count":"14","now":1,"cnt":"req,app,prj.v12=1"}]},{"title":"","tabs":[{"id":"closer","title":"Партнёры","file":"16-zayavki-closer.html","roles":["admin","fin","rpo","mpo","mi","okk"],"now":1,"cnt":"app,prj.v16=1"}]},{"title":"","tabs":[{"id":"media","title":"Медиапартнёры","file":"15-zayavki-media.html","roles":["admin","fin","rpo","mpo","rm","mar","mi","okk"],"now":1,"cnt":"req,app,prj.v15=1"}]}],"sub":[{"id":"spam","title":"Спам","file":"10-zayavki-spam.html","roles":["admin","fin","rpo","mpo","mi","okk"],"parent":"sorting"},{"id":"b2b-cold","title":"Холодная база","file":"13-zayavki-b2b-cold.html","roles":["admin","fin","rpo","mpo","mi","okk"],"parent":"b2b"},{"id":"b2b-clients","title":"Клиенты B2B","file":"14-zayavki-b2b-clients.html","roles":["admin","fin","rpo","mpo","mi","okk"],"parent":"b2b"},{"id":"b2b-referral","title":"Referral Leads","file":"95-zayavki-referral.html","roles":["admin","fin","rpo","mpo","mi","okk"],"parent":"b2b"},{"id":"card-request","title":"Заявка клиента","file":"22-zayavki-card-request.html","roles":["admin","fin","rpo","mpo","mi","okk"],"parent":""},{"id":"card-cs","title":"Подбор страны","file":"23-zayavki-card-cs.html","roles":["admin","fin","rpo","mpo","rm","mar","mi","okk"],"parent":""},{"id":"card-comms","title":"Общение","file":"24-zayavki-card-comms.html","roles":["admin","fin","rpo","mpo","mi","okk"],"parent":""},{"id":"needs","title":"Требуется сотрудник","file":"09-zayavki-needs.html","roles":["admin","fin","rpo","mpo","mi","okk"],"parent":"b2b"},{"id":"reopen","title":"Переоткрытие","file":"18-zayavki-reopen.html","roles":["admin","rpo","mpo"],"parent":"sorting"},{"id":"deferred","title":"Отложили покупку","file":"19-zayavki-deferred.html","roles":["admin","fin","rpo","mpo","mi"],"parent":"sorting"},{"id":"types","title":"Смены Application Type","file":"94-zayavki-smeny-tipa.html","roles":["admin","rpo","mpo"],"parent":"sorting"}]},
    {"id":"broni","title":"Бронирования","icon":"calendar","nobar":1,"groups":[{"title":"","tabs":[{"id":"bookings","title":"Бронирования","file":"20-zayavki-bookings.html","roles":["admin","fin","rpo","mpo"]}]}]},
    {"id":"sdelki","title":"Сделки","icon":"handshake","nobar":1,"groups":[{"title":"","tabs":[{"id":"deals","title":"Сделки","file":"21-zayavki-deals.html","roles":["admin","fin","rpo","mpo"]}]}]},
    {"id":"orkestrator","title":"Оркестратор","icon":"bot","nobar":1,"groups":[{"title":"","tabs":[{"id":"orchestrator","title":"Оркестратор","file":"92-zayavki-orchestrator.html","roles":["admin","rpo"]}]}]},
    {"id":"perepiski","title":"Переписки","icon":"messages-square","count":"3","cnt":"dlg.state=waiting","query":"?f=pp-list|dlg.state=waiting","groups":[{"title":"","tabs":[{"id":"all","title":"Все переписки","file":"26-perepiski-all.html","roles":["admin","rpo","mpo","mi","okk"]}]},{"title":"","tabs":[{"id":"clients","title":"Клиенты","file":"27-perepiski-clients.html","roles":["admin","rpo","mpo","mi","okk"]}]},{"title":"","tabs":[{"id":"orphan","title":"Без хозяина","file":"29-perepiski-orphan.html","roles":["admin","rpo","mpo","mi","okk"]}]}],"sub":[{"id":"agents","title":"Сообщения агентов","file":"28-perepiski-agents.html","roles":["admin","rpo","mpo","mi","okk"],"parent":"all"}]},
    {"id":"partnery","title":"Локальные партнёры","icon":"briefcase","count":"1","cnt":"appl.state=new","cntRoles":["admin","rpo","mpo","mi"],"groups":[{"title":"","tabs":[{"id":"list","title":"Партнёры","file":"30-partnery-list.html","roles":["admin","rpo","mpo","rk","rm","mar","mi"]}]},{"title":"Набор","tabs":[{"id":"waitlist","title":"Лист ожидания","file":"31-partnery-waitlist.html","roles":["admin","rpo","mpo"]},{"id":"applications","title":"Заявки","file":"32-partnery-applications.html","count":"1","cnt":"appl.state=new","roles":["admin","rpo","mpo","mi"]},{"id":"admission","title":"Подключение","file":"33-partnery-admission.html","roles":["admin","rpo","mpo","mi","compl"]}]},{"title":"","tabs":[{"id":"terms","title":"Условия","file":"34-partnery-terms.html","roles":["admin","fin","rpo","mpo"]}]},{"title":"","tabs":[{"id":"rules","title":"Правила страны","file":"35-partnery-rules.html","roles":["admin","rpo"]}]},{"title":"","tabs":[{"id":"hours","title":"Рабочее время","file":"36-partnery-hours.html","roles":["admin","rpo"]}]}],"short":"Партнёры"},
    {"id":"raspredelenie","title":"Распределение клиентов","icon":"route","count":"3","cnt":"route.state=none,timeout,refused & route.dueState=overdue","nobar":1,"groups":[{"title":"","tabs":[{"id":"routing","title":"Распределение клиентов","file":"17-zayavki-routing.html","roles":["admin","rpo","mpo","rm","mar","mi"]}]}]},
    {"id":"agenty","title":"Агенты","icon":"users-round","groups":[{"title":"Работа","tabs":[{"id":"list","title":"Агенты","file":"37-agenty-list.html","roles":["admin","rpo","mpo","rm","mar","mi"]},{"id":"orphans","title":"Без карточки","file":"38-agenty-orphans.html","roles":["admin","rpo","mpo","rm","mar","mi"]},{"id":"distribution","title":"Распределение","file":"39-agenty-distribution.html","roles":["admin","rpo","mpo","rm","mar","mi"]},{"id":"cases","title":"Кейсы рефералки","file":"40-agenty-cases.html","roles":["admin","rpo","mpo","rm","mi"]},{"id":"ratings","title":"Оценки","file":"41-agenty-ratings.html","roles":["admin","rpo","mpo"]}]},{"title":"Инструменты агентов","tabs":[{"id":"sites","title":"Сайты","file":"42-agenty-sites.html","roles":["admin","rpo","mpo"]},{"id":"collections","title":"Подборки","file":"43-agenty-collections.html","roles":["admin","rpo","mpo"]},{"id":"curated","title":"Подборки Housebook","file":"44-agenty-curated.html","roles":["admin","rpo","mpo"]}]},{"title":"Рассылки и документы","tabs":[{"id":"mail","title":"Рассылка","file":"45-agenty-mail.html","roles":["admin","rpo","mpo","rm","mar","mi"]},{"id":"legal","title":"Правовые документы","file":"46-agenty-legal.html","roles":["admin","rpo","rm","mi"]}]}]},
    {"id":"katalog","title":"Каталог","icon":"building-2","groups":[{"title":"","tabs":[{"id":"projects","title":"Проекты","file":"47-katalog-projects.html","roles":["admin","rpo","mpo","rk","mk","mi"]}]},{"title":"","tabs":[{"id":"markets","title":"Рынки","file":"48-katalog-markets.html","roles":["admin","rk","mk","rm","mar","mi"]}]},{"title":"","tabs":[{"id":"developers","title":"Застройщики","file":"49-katalog-developers.html","roles":["admin","rpo","mpo","rk","mk","mi","compl"]}]},{"title":"","tabs":[{"id":"prices","title":"Цены","file":"50-katalog-prices.html","roles":["admin","rk","mk","mi"]}]},{"title":"","tabs":[{"id":"offers","title":"Инвест-предложения","file":"51-katalog-offers.html","roles":["admin","rk","mk"]}]},{"title":"","tabs":[{"id":"feed","title":"Приём фида","file":"52-katalog-feed.html","roles":["admin","mi"]}]}]},
    {"id":"dengi","title":"Деньги","icon":"wallet","groups":[{"title":"","tabs":[{"id":"receipts","title":"Поступления комиссии","file":"53-dengi-receipts.html","roles":["admin","fin","rpo","mpo","compl"]}]},{"title":"Выплаты","tabs":[{"id":"payouts-batches","title":"Партии","file":"54-dengi-payouts-batches.html","roles":["admin","fin","compl"]},{"id":"payouts-requests","title":"Заявки","file":"55-dengi-payouts-requests.html","roles":["admin","fin","compl"]},{"id":"payouts-disputes","title":"Споры","file":"56-dengi-payouts-disputes.html","roles":["admin","fin","rpo","compl"]},{"id":"payouts-approval","title":"Одобрение","file":"57-dengi-payouts-approval.html","roles":["admin","fin","utv"]}]},{"title":"","tabs":[{"id":"payees","title":"Реквизиты","count":"16","cnt":"payee.review=pending","file":"58-dengi-payees.html","roles":["admin","fin","compl"]}]},{"title":"","tabs":[{"id":"fx","title":"Курсы валют","file":"59-dengi-fx.html","roles":["admin","fin","rpo","mpo","rk","mk","mi"]}]},{"title":"","tabs":[{"id":"budget","title":"Бюджет отделов","file":"89-dengi-budget.html","roles":["admin","fin","rpo","rk","rm"]}]}]},
    {"id":"marketing","title":"Маркетинг","icon":"megaphone","groups":[{"title":"","tabs":[{"id":"home","title":"Главная","file":"60-marketing-home.html","roles":["admin","rm","mar","smm"]}]},{"title":"Производство","tabs":[{"id":"content","title":"Контент","file":"61-marketing-content.html","roles":["admin","rm","mar","smm"]},{"id":"plan","title":"План","file":"62-marketing-plan.html","roles":["admin","rm","mar","smm"]},{"id":"publish","title":"Публикации","file":"63-marketing-publish.html","roles":["admin","rm","mar","smm"]},{"id":"brand","title":"Память бренда","file":"64-marketing-brand.html","roles":["admin","rm","mar","smm"]},{"id":"video","title":"Видео","file":"65-marketing-video.html","roles":["admin","rk","mk","rm","mar","mi"]},{"id":"promo","title":"Промо-наборы","file":"66-marketing-promo.html","roles":["admin","rm","mar","smm"]}]},{"title":"Привлечение","tabs":[{"id":"ads","title":"Реклама","file":"67-marketing-ads.html","roles":["admin","rm","mar","mi"]},{"id":"media","title":"Медиапартнёры","file":"68-marketing-media.html","roles":["admin","fin","rm","mar","utv"]},{"id":"broadcasts","title":"Рассылки","file":"69-marketing-broadcasts.html","roles":["admin","rm"]},{"id":"mleads","title":"Маркетинговые заявки","file":"70-marketing-mleads.html","roles":["admin","rm"]}]},{"title":"Управление","tabs":[{"id":"ops","title":"Расходы","file":"71-marketing-ops.html","roles":["admin","rm","mar"]}]}]},
    {"id":"sayt","title":"Сайт","icon":"globe","groups":[{"title":"SEO","tabs":[{"id":"seo-sources","title":"Источники","file":"72-sayt-seo-sources.html","roles":["admin","rk","mk","rm","mar","smm","mi"]},{"id":"seo-topics","title":"Банк тем","file":"73-sayt-seo-topics.html","roles":["admin","rk","mk","rm","mar","smm","mi"]},{"id":"seo-queue","title":"Очередь","file":"74-sayt-seo-queue.html","roles":["admin","rk","mk","rm","mar","smm","mi"]},{"id":"seo-history","title":"История","file":"75-sayt-seo-history.html","roles":["admin","rk","mk","rm","mar","smm","mi"]},{"id":"seo-gsc","title":"Search Console","file":"76-sayt-seo-gsc.html","roles":["admin","rk","mk","rm","mar","smm","mi"]}]},{"title":"","tabs":[{"id":"blog","title":"Блог","file":"77-sayt-blog.html","roles":["admin","rk","mk","rm","mar","smm","mi"]}]},{"title":"","tabs":[{"id":"web","title":"Веб-аналитика","file":"78-sayt-web.html","roles":["admin","rk","mk","rm","mar","smm"]}]},{"title":"","tabs":[{"id":"search","title":"Поиск","file":"79-sayt-search.html","roles":["admin","rk","mk","rm","mar"]}]}]},
    {"id":"sistema","title":"Система","icon":"settings","groups":[{"title":"","tabs":[{"id":"staff","title":"Сотрудники","file":"80-sistema-staff.html","roles":["admin"]}]},{"title":"Источники заявок","tabs":[{"id":"sources-messengers","title":"Мессенджеры","file":"81-sistema-sources-messengers.html","roles":["admin","rpo","rm","mi"]},{"id":"sources-providers","title":"Провайдеры","file":"82-sistema-sources-providers.html","roles":["admin","rpo","rm","mi"]},{"id":"sources-platforms","title":"Площадки","file":"83-sistema-sources-platforms.html","roles":["admin","rpo","rm","mi"]},{"id":"sources-landings","title":"Лендинги","file":"84-sistema-sources-landings.html","roles":["admin","rpo","rm","mi"]}]},{"title":"","tabs":[{"id":"integrations","title":"Интеграции","file":"85-sistema-integrations.html","roles":["admin","mi"]}]},{"title":"","tabs":[{"id":"settings","title":"Настройки","file":"86-sistema-settings.html","roles":["admin","rpo","mi"]}]},{"title":"","tabs":[{"id":"alerts","title":"Технические тревоги","file":"87-sistema-alerts.html","roles":["admin"]}]},{"title":"","tabs":[{"id":"feedback","title":"Разбор обращений","file":"88-sistema-feedback.html","roles":["admin","rpo","mi"]}]}]}
  ];;
  /* вкладки «Заявок»: заголовок один, подпись своя (как в живой админке) */
  var Z_LEAD = {
    sorting: "Все входящие заявки: первичная обработка и распределение",
    unclassified: "Не определён источник: заявки не подошли ни под одну категорию, нужен ручной разбор",
    b2c: "Квалифицированные обращения клиентов (тип источника B2C)",
    b2b: "Заявки, переданные агентами (тип источника B2B)",
    "b2b-cold": "Заявки, переданные агентами (тип источника B2B)",
    "b2b-clients": "Заявки, переданные агентами (тип источника B2B)",
    "b2b-referral": "Заявки, переданные агентами (тип источника B2B)",
    needs: "Заявки, переданные агентами: где ждут сотрудника Housebook",
    closer: "Заявки по локальным партнёрам",
    media: "Заявки по рекламе медиапартнёров"
  };
  /* кнопки раздела «Заявки» справа от заголовка: «Смены типа» и «Обновить» как в живой админке, остальные входы в очереди раздела */
  function zTools(tab) {
    function link(file, title, roles, over) { return '<a class="btn btn--s" href="' + file + '" data-roles="' + roles + '">' + title + (over ? overBadge(over) : "") + "</a>"; }
    var html = link("94-zayavki-smeny-tipa.html", "Смены типа", "admin rpo mpo");
    if (tab !== "media") html += link("18-zayavki-reopen.html", "Переоткрытие", "admin rpo mpo") + link("19-zayavki-deferred.html", "Отложили покупку", "admin fin rpo mpo mi", "dconv,app,req,prj.status=waiting,work,postponed,pause,paused,deferred,closed,transferred & dconv,app,req,prj.dueState=overdue" + overMine("dconv,app,req,prj")) +
      link("09-zayavki-needs.html", "Требуется сотрудник", "admin fin rpo mpo mi okk", "chat.flagged=1 & chat.late=1") +
      link("10-zayavki-spam.html", "Спам", "admin fin rpo mpo mi okk");
    return '<div class="row--gap hbtop">' + html + '<button type="button" class="btn btn--s btn--quiet" data-act="toast:Список обновлён">Обновить</button></div>';
  }
  var ROLE_NAME = {
    admin: "Администратор", fin: "Финансист", rpo: "Руководитель партнёрского отдела", mpo: "Менеджер партнёрского отдела",
    rk: "Руководитель контента", mk: "Менеджер контента", rm: "Руководитель маркетинга", mar: "Маркетолог",
    smm: "SMM", mi: "Менеджер интеграций", compl: "Комплаенс", utv: "Утверждение выплат", okk: "Отдел контроля качества"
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
      '<div class="kab__row"><button type="button" class="btn btn--s" data-shell-search aria-keyshortcuts="Control+K Meta+K" title="Клиент, телефон, номер HB, агент, партнёр, проект, страница">' + ic("search") + "<span>Поиск</span><kbd class=\"shell-kbd\">Ctrl+K</kbd></button></div>" +
      '<nav class="knav" aria-label="Разделы админки"><div><ul data-shell-menu></ul></div></nav>' +
      '<div class="kab__foot"><nav class="knav knav--pin" aria-label="Личное меню"><ul>' +
      PERSONAL.map(function (p) { return '<li><a href="#" data-shell-personal>' + ic(p.icon) + "<span>" + esc(p.title) + "</span></a></li>"; }).join("") +
      '</ul></nav><div class="kab__row shell-acc"><p class="note" title="anna.petrova@housebook.example">anna.petrova@housebook.example</p>' +
      '<button type="button" class="btn btn--icon btn--quiet btn--round" data-shell-logout aria-label="Выйти" title="Выйти">' + ic("log-out") + "</button></div></div>";
  }
  function searchBtn() {
    return '<button type="button" class="btn btn--icon btn--quiet btn--round" data-shell-search aria-label="Поиск по админке (Ctrl+K)" title="Поиск по админке (Ctrl+K или Cmd+K)">' + ic("search") + "</button>";
  }
  function buildTop() {
    return '<div class="kab__me">' + brand() + "</div>" + searchBtn() + bellBtn();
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

  var TAB_KEY = "hbmock-tab-";
  /* раздел открывается на вкладке, где его оставили; отбор раздела (query) только у первой вкладки */
  function firstFile(sec, r) {
    var vis = openTabs(sec, r), last = null;
    try { var id = localStorage.getItem(TAB_KEY + sec.id); last = vis.filter(function (t) { return t.id === id; })[0]; } catch (e) { /* без хранилища первая вкладка */ }
    var t = last || vis[0];
    return t ? t.file + (t === vis[0] ? sec.query || "" : "") : "#";
  }
  /* счётчик раздела (count и cnt у раздела в NAV): в боковом меню, нижней панели и шторке «Ещё» */
  function secCount(sec) { return sec.count && (!sec.cntRoles || sec.cntRoles.indexOf(window.HBShell ? window.HBShell.role() : "admin") >= 0) ? '<span class="badge badge--n" data-cnt="' + esc(sec.cnt) + '">' + esc(sec.count) + "</span>" : ""; }
  /* мои просроченные заявки: число ставит applyMine, щелчок по нему ведёт в отобранный список */
  function myCount(sec, r) {
    return sec.id === "zayavki" && openTabs(sec, r).some(function (t) { return t.id === "sorting"; }) ? '<span class="badge badge--n" data-my-overdue hidden></span>' : "";
  }
  function itemLink(sec, r) {
    var on = sec.id === cur.section;
    return '<a href="' + esc(firstFile(sec, r)) + '"' + (on ? ' aria-current="page"' : "") + ">" + ic(sec.icon) + "<span>" + esc(sec.title) + "</span>" + secCount(sec) + myCount(sec, r) + "</a>";
  }
  function myName() { var d = window.HBLIVE_DATA; return (d && d.people && d.people[role()]) || ""; }
  function applyMine() {
    document.querySelectorAll(".knav .badge[data-cnt], .kab__bar .badge[data-cnt], [data-shell-sheet] .badge[data-cnt]").forEach(function (b) { if (Number(b.textContent) > 99) b.textContent = "99+"; });
    var W = window.HBWork, n = W ? W.mine(myName()).length : 0;
    document.querySelectorAll("[data-my-overdue]").forEach(function (b) {
      b.hidden = !n; b.textContent = n || "";
      b.setAttribute("title", "Мои просроченные заявки: " + n); b.setAttribute("aria-label", "Мои просроченные заявки: " + n);
    });
  }
  function myUrl() {
    return "01-obzor-svodka.html?who=" + encodeURIComponent(myName()) + "&over=1";
  }

  /* ---------- вкладки раздела: первая строка группы и одиночные вкладки, вторая строка вкладки группы ---------- */
  /* счётчик на строке вкладки (count в NAV): разметка счётчика HbTabs кита */
  /* у очереди «Заявок» красным только просроченные (HBR-501 №28) */
  var OVER = { sorting: ["req,app", "r07=1"], unclassified: ["req", "r10=1"], b2c: ["req,app,prj", "v11=1"], b2b: ["req,app,prj", "v12=1"], closer: ["app,prj", "v16=1"], media: ["req,app,prj", "v15=1"] };
  /* менеджер видит свои и ничьи просрочки, руководитель и администратор все */
  function overMine(kind) { var r = ""; try { r = localStorage.getItem("hbmock-role") || ""; } catch (e) { /* без хранилища считаем всё */ } return r === "mpo" ? " & " + kind + ".owner=Сергей Ким,-" : ""; }
  function overBadge(expr) { return ' <span class="badge badge--n" data-a501-over data-cnt-now="' + esc(expr) + '" title="Просрочено" hidden>0</span>'; }
  function tabOver(t) {
    var o = OVER[t.id];
    return o ? overBadge(o[0] + "." + o[1] + " & " + o[0] + ".dueState=overdue & " + o[0] + ".status!=lost,spam,deal,won,deleted" + overMine(o[0])) : "";
  }
  function tabCount(t) { return tabOver(t) + (t.count ? ' <span class="badge badge--n badge--muted" data-tab-badge="' + esc(t.id) + '"' + (t.cnt ? (t.now ? ' data-cnt-now="' : ' data-cnt="') + esc(t.cnt) + '"' : "") + ">" + esc(t.count) + "</span>" : ""); }
  /* счётчик группы = сумма счётчиков её видимых вкладок; live.js пересчитывает его по data-cnt-of после счётчиков вкладок */
  function groupCount(vis) {
    var with_ = vis.filter(function (t) { return t.count; });
    if (!with_.length) return "";
    var sum = with_.reduce(function (n, t) { return n + Number(t.count); }, 0);
    return ' <span class="badge badge--n badge--muted" data-cnt-of="' + esc(with_.map(function (t) { return t.id; }).join(" ")) + '">' + sum + "</span>";
  }
  /* страница без своей вкладки (запись в sub раздела): подсвечивается вкладка-родитель, у карточек (parent пустой) подсветки нет */
  function activeTab(sec) {
    var s = (sec.sub || []).filter(function (t) { return t.id === cur.tab; })[0];
    return s ? s.parent : cur.tab;
  }
  function buildTabs(sec, r) {
    var rows = [], second = "";  /* вторые строки всех групп в разметке (скрыты, кроме активной): их счётчики идут в сумму группы */
    sec.groups.forEach(function (g) {
      var vis = g.tabs.filter(function (t) { return canSee(t, r); });
      if (!vis.length) return;
      var act = activeTab(sec), inGroup = vis.some(function (t) { return t.id === act; });
      if (!g.title) {
        var t = vis[0];
        rows.push('<a href="' + esc(t.file) + '"' + (t.id === act ? ' aria-current="page"' : "") + ">" + esc(t.title) + tabCount(t) + "</a>");
      } else {
        rows.push('<a href="' + esc(vis[0].file) + '"' + (inGroup ? ' aria-current="page"' : "") + ">" + esc(g.title) + groupCount(vis) + "</a>");
        second += '<nav class="tabs__list" aria-label="' + esc(g.title) + '"' + (inGroup && vis.length > 1 ? " data-shell-tabs2" : " hidden") + ">" + vis.map(function (t) {
          return '<a href="' + esc(t.file) + '"' + (t.id === act ? ' aria-current="page"' : "") + ">" + esc(t.title) + tabCount(t) + "</a>";
        }).join("") + "</nav>";
      }
    });
    if (!rows.length) return "";
    return '<div class="tabs" data-shell-tabbox><nav class="tabs__list" aria-label="Вкладки раздела ' + esc(sec.title) + '" data-shell-tabs1>' + rows.join("") + "</nav>" + second + "</div>";
  }

  /* вкладка или sub-страница по data-tab: даёт название страницы (h1 и document.title) */
  function pageTab(sec) {
    return (sec.sub || []).concat.apply(sec.sub || [], sec.groups.map(function (g) { return g.tabs; })).filter(function (t) { return t.id === cur.tab; })[0] || null;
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
    if (box.getAttribute("data-section-id") === cur.section) return; /* шапка уже есть: в ней стоят кнопки страницы (compact.js), смена роли их не стирает */
    var sec = sectionById(cur.section), tab = sec && pageTab(sec);
    var lead = cur.section === "zayavki" ? Z_LEAD[cur.tab] : "";
    var title = lead ? "Заявки" : cur.section === "perepiski" ? "Переписки" : tab ? tab.title : sec ? sec.title : (document.body.getAttribute("data-section-title") || "Оболочка админки");
    box.innerHTML = '<section class="phead phead--kab"><div class="wrap"><div class="phead__row"><div class="phead__main">' +
      (/-card-/.test(location.pathname) && !window.frameElement ? '<p class="eyebrow"><a href="07-zayavki-sorting.html">Заявки</a></p>' : tab && !lead && sec.title !== title ? '<p class="eyebrow">' + esc(sec.title) + "</p>" : "") + "<h1>" + esc(title) + "</h1>" + (lead ? '<p class="note">' + esc(lead) + "</p>" : "") + "</div>" + (lead ? zTools(cur.tab) : "") + "</div></div></section>";
    if (tab) document.title = lead ? tab.title + " · Заявки" : tab.title === sec.title ? tab.title : tab.title + " · " + sec.title;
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
    el.menu.innerHTML = secs.map(function (s) { return (s.id === "katalog" ? '<li class="shell-sep">' : "<li>") + itemLink(s, r) + "</li>"; }).join("");
    // нижняя панель: первые четыре раздела и «Ещё»
    var bar = secs.filter(function (s) { return !s.nobar; }).slice(0, 4), more = secs.filter(function (s) { return bar.indexOf(s) < 0; });
    var moreCur = more.some(function (s) { return s.id === cur.section; });
    el.bar.innerHTML = bar.map(function (s) {
      var on = s.id === cur.section;
      return '<a href="' + esc(firstFile(s, r)) + '"' + (on ? ' aria-current="page"' : "") + ' data-tip="' + esc(s.title) + '">' + ic(s.icon) + "<span>" + esc(s.short || s.title) + "</span>" + secCount(s) + myCount(s, r) + "</a>";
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
    /* телефон: вкладки одной прокручиваемой строкой, выбранная видна */
    document.querySelectorAll(".tabs__list [aria-current]").forEach(function (t) { t.parentElement.scrollLeft = t.offsetLeft - t.parentElement.offsetLeft - 16; });
    /* меню перерисовано заново: счётчики пересчитываются по состоянию демо */
    if (window.HBLive) window.HBLive.apply();
    applyMine();
  }

  function applyRole(r) { r = r || role(); if (el.menu) render(r); }

  function init() {
    cur.section = document.body.getAttribute("data-section") || "";
    cur.tab = document.body.getAttribute("data-tab") || "";
    var here = sectionById(cur.section);
    if (here && openTabs(here, role()).some(function (t) { return t.id === cur.tab; })) { try { localStorage.setItem(TAB_KEY + cur.section, cur.tab); } catch (e) { /* не запомнилось */ } }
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

    document.addEventListener("hb-live-applied", applyMine);
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest("[data-my-overdue]")) { e.preventDefault(); location.href = myUrl(); return; }
      if (t.closest("[data-shell-search]")) { if (more.open) more.close(); if (window.HBSearch) window.HBSearch.open(); return; }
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
    document.addEventListener("hb-live-ready", urlFilter, { once: true });
  }
  /* подпись отбора называет сами условия: служебные признаки списка (r07, counted) не называются */
  var F_NAME = { status: "Статус", st: "Статус", state: "Статус", stage: "Этап", owner: "Ответственный", partner: "Партнёр", country: "Страна", chan: "Канал" };
  var F_VAL = { "new": "новые", pending: "ждут", waiting: "ждут ответа", open: "открытые", error: "с ошибкой", approval: "на согласовании", "-": "не назначен" };
  function describe(cond) {
    var out = [], data = window.HBLIVE_DATA || {};
    cond.split("&").forEach(function (part) {
      var m = /^\s*([\w,]+)\.(\w+)\s*(!=|=)\s*(.*?)\s*$/.exec(part);
      if (!m || /^(r\d+|counted|exists|kind)$/.test(m[2])) return;
      var field = m[2], vals = m[4].split(","), type = m[1].split(",")[0];
      if (field === "dueState") { out.push("Просрочено"); return; }
      if (field === "hasNext") { out.push("Без следующего шага"); return; }
      if (field === "pub") { out.push(vals[0] === "0" ? "Скрытые" : "Опубликованные"); return; }
      if (m[3] === "!=") { out.push("Открытые"); return; }
      var dict = (((data.types || {})[type] || {}).fields || {})[field];
      out.push((F_NAME[field] || "Отбор") + ": " + vals.map(function (v) {
        var d = dict && dict.values && dict.values[v], ent = (data.seed || {})[v];
        return (d && d.label) || (ent && ent.name) || F_VAL[v] || v;
      }).join(", "));
    });
    return out.join(" · ") || "Отобрано из сводки";
  }
  /* отбор из адреса: ?f=ID_списка|условие (как data-l-filter), &t=ID_панели вкладки. Над списком встаёт чип «Только неразобранные», его снимает щелчок;
     ID shell-page отбирает по всей странице (доска без своего id). */
  function urlFilter() {
    var q = new URLSearchParams(location.search), f = q.get("f"), t = q.get("t");
    if (t) { var tb = document.querySelector('[role="tab"][aria-controls="' + CSS.escape(t) + '"]'); if (tb) tb.click(); }
    if (!f) return;
    var id = f.split("|")[0], page = document.querySelector(".kab__page");
    if (id === "shell-page" && page) page.id = id;
    var list = document.getElementById(id);
    if (!list) return;
    var label = q.get("fl") || describe(f.slice(f.indexOf("|") + 1));
    var box = document.createElement("div");
    box.className = "chips"; box.setAttribute("data-url-filter", "");
    box.innerHTML = '<button type="button" class="pill" aria-pressed="false" data-l-filter="' + esc(f) + '">' + esc(label) + "</button>";
    if (id === "shell-page") page.insertBefore(box, page.children[1] || null); else list.parentNode.insertBefore(box, list);
    box.firstChild.click();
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

  /* свёрнутое меню: подсказка с названием пункта под курсором и на фокусе */
  function railTip(e) {
    var a = e.target.closest && e.target.closest(".kab--rail .knav a, .kab--rail .knav button, .kab--rail .kab__row button");
    if (a && !a.title) a.title = a.textContent.replace(/\s+/g, " ").replace(/\s*\d+$/, "").trim() || a.getAttribute("aria-label") || "";
  }
  document.addEventListener("mouseover", railTip);
  document.addEventListener("focusin", railTip);

  /* телефон: главное действие не на первом экране - дублируем его кнопкой над нижним меню; пока оригинал на экране, копии нет.
     data-cta на элементе выбирает главное действие; с текстом (data-cta="К лимитам") кнопка только ведёт к нему, не нажимая. */
  function phoneCta() {
    if (!window.matchMedia("(max-width: 720px)").matches) return;
    var page = document.querySelector(".kab__page");
    if (!page || document.querySelector(".shell-cta")) return;
    var list = [].concat(Array.from(page.querySelectorAll("[data-cta]")), Array.from(page.querySelectorAll(".btn--acc"))), main = null;
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      /* кнопка строки списка не становится общей нижней: она действует на одну запись и закрывала бы первую карточку */
      if (!b.offsetHeight || !b.textContent.trim() || b.disabled || b.closest("dialog, .hbct__row, .zk-tree, .zk-hi, td")) continue;
      if (!b.hasAttribute("data-cta") && /^(Сохранить|Применить)/.test(b.textContent.trim())) continue;
      main = b; break;
    }
    if (!main) return;
    var label = main.getAttribute("data-cta"), c = document.createElement("button");
    c.type = "button"; c.className = "btn btn--acc shell-cta"; c.textContent = label || main.textContent.replace(/\s+/g, " ").trim();
    c.addEventListener("click", function () { main.scrollIntoView({ block: "center" }); if (!label) main.click(); });
    document.body.appendChild(c);
    var show = function (on) { c.hidden = !on; document.body.classList.toggle("has-cta", on); };
    show(main.getBoundingClientRect().bottom > window.innerHeight - 64);
    var io = new IntersectionObserver(function (es) { show(!es[es.length - 1].isIntersecting && !main.disabled && main.offsetHeight > 0); }, { rootMargin: "0px 0px -64px 0px" });
    io.observe(main);
    c.__main = main; c.__io = io;
  }
  window.addEventListener("load", function () { setTimeout(phoneCta, 600); });
  /* действие могло исчезнуть (заявку закрыли, поставили на паузу): копия кнопки собирается заново */
  document.addEventListener("click", function () {
    setTimeout(function () {
      var c = document.querySelector(".shell-cta");
      if (c && !c.__main.offsetHeight) { c.__io.disconnect(); c.remove(); document.body.classList.remove("has-cta"); c = null; }
      if (!c) phoneCta();
    }, 900);
  });

  window.HBShell = { NAV: NAV, ROLE_NAME: ROLE_NAME, applyRole: applyRole, visibleSections: visibleSections, openTabs: openTabs, role: role };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
