/* Карточка заявки (22, 23): блоки и порядок с рисунков Ирины (HBR-500, п. 73-84): шапка, Sourcer, «Управление заявкой»,
   «Параметры запроса клиента», «Страны интереса и проекты», внутренние комментарии, история, переписка.
   Подключается ПЕРЕД hb.js: переставляет готовые блоки в разметке, пока компоненты кита её не нарисовали. */
(function () {
  "use strict";
  var card = document.querySelector("[data-card-tpl]");
  if (!card) return;
  var p = card.getAttribute("data-card-tpl") === "cs" ? "cs" : "rq";
  var grid = card.querySelector(".admapp__card");
  if (!grid) return;
  function q(s) { return grid.querySelector(s); }
  function frag(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function f(field, as, empty) { return '<span data-f="$.' + field + '" data-f-as="' + (as || "text") + '">' + (empty || "-") + "</span>"; }
  /* пустое поле не выводится, как в живой карточке */
  function fact(label, body, attrs) {
    var m = /data-f="\$\.([a-zA-Z.]+)"/.exec(body);
    if (m && !/data-show-if/.test((attrs || "") + body)) attrs = (attrs || "") + ' data-show-if="$.' + m[1] + "; $." + m[1] + '!=-"';
    return '<hb-fact label="' + label + '"' + (attrs || "") + ">" + body + "</hb-fact>";
  }
  var kindName = p === "cs" ? "Country Selection" : "Request", numField = p === "cs" ? "number" : "hb";
  var seeContacts = ' data-roles="admin fin rpo mpo mi"';

  /* 1. шапка: клиент, идентификаторы, источники, данные по рекламе, этап */
  var copy = function (what) { return ' <button type="button" class="btn btn--s btn--quiet" data-act="toast:' + what + ' скопирован">Скопировать</button>'; };
  var head = frag('<section class="panel" data-zk="head"><div class="zk-cols">' +
    '<div class="zk-col zk-col--client"><p class="eyebrow">Клиент</p><hb-kv>' +
      fact("Имя", '<a href="25-zayavki-card-client.html" data-card="$.client" data-roles="admin rpo mpo mi">' + f("client.name") + "</a><span data-hb-except=\"admin rpo mpo mi\">" + f("client.name") + "</span>") +
      fact("Телефон", f("client.phone") + ' <button type="button" class="btn btn--s" data-act="tab:' + p + '-client">Написать</button> <button type="button" class="btn btn--s btn--quiet" data-act="toast:Телефон скопирован">Скопировать</button>', seeContacts) +
      fact("Telegram", f("client.tg", "text", "не указан"), seeContacts) +
      fact("Email", f("client.email", "text", "не указан"), seeContacts) +
    '</hb-kv></div><div class="zk-col"><p class="eyebrow">Opportunity ID</p><hb-kv>' +
      fact("Platform Opportunity ID", f("po") + copy("Номер")) +
      fact("Lead Number", f(numField) + copy("Номер")) +
      fact("Bitrix ID", '<a href="#" data-act="toast:Открывается сделка в Bitrix24">' + f("bitrix") + "</a>") +
      fact("Родительская заявка", '<a href="22-zayavki-card-request.html" data-card="$.parent"><span data-show-if="$.parent.hb">' + f("parent.hb") + '</span><span data-hide-if="$.parent.hb">' + f("parent.number") + "</span></a>", ' data-show-if="$.parent; $.parent!=-"') +
    '</hb-kv></div><div class="zk-col"><p class="eyebrow">Источники</p><hb-kv>' +
      fact("Type Source", f("typeSource")) + fact("Source Category", f("cat", "label")) + fact("Lead Source", f("source")) + fact("Form Name", f("form")) +
    '</hb-kv></div><div class="zk-col"><p class="eyebrow">Данные по AD</p><hb-kv>' +
      fact("AD Provider", f("provider")) + fact("AD Platform ID", f("platform")) +
    '</hb-kv></div><div class="zk-col"><p class="eyebrow">Этап заявки</p><hb-kv>' +
      fact("Этап", kindName) + fact("Страна", f("country")) + fact("Дата создания", f("created")) + fact("Обновлена", f("lastAt")) +
      fact("Contact With", '<span data-show-if="$.contactWith!=agent">Клиент</span><span data-show-if="$.contactWith=agent">Агент</span>') +
    "</hb-kv></div></div></section>");

  var manage = q('[data-card-group="manage"]'), client = q('[data-card-group="client"]'), tree = q('[data-card-group="tree"]'),
    agent = q('[data-card-group="agent"]'), closer = q('[data-card-group="closer"]'), src = q('[data-card-group="src"]'), score = q('[data-card-group="score"]');
  function retitle(sec, title) {
    var d = sec && sec.querySelector("hb-disclose");
    if (d) { d.setAttribute("summary", title); d.setAttribute("open", ""); }
  }
  retitle(agent, "Sourcer (агент, передавший заявку)");
  retitle(manage, "Управление заявкой");
  retitle(client, "Параметры запроса клиента");
  retitle(tree, p === "cs" ? "Все заявки клиента" : "Страны интереса и проекты");

  /* п. 101: единый список причин закрытия вместо своего */
  var why = q("#" + p + "-lostr");
  if (why) {
    why.innerHTML = [["Unrealistic requirements", "Нет предложений под потребности клиента"], ["Client Requirements Changed", "Изменились критерии подбора"], ["Client Is Not Responding", "Клиент не выходит на связь"],
      ["Invalid Phone Number", "Некорректный номер"], ["Declined Consultation", "Отказ от консультации"], ["Ad", "Реклама, предложение услуг, запрос"], ["Never Considered Buying Real Estate", "Никогда не интересовала покупка недвижимости"],
      ["Looking for a Job", "Ищет работу"], ["Bot", "Бот"], ["Already Purchased Outside Housebook", "Уже купил не в Housebook"], ["Already Purchased Through Housebook", "Уже купил в Housebook"], ["Platform Support", "Вопросы по работе платформы"],
      ["Wants to Sell, Not Buy", "Нужно продать, а не купить"], ["Technical", "Техническая"], ["Unknown", "Неизвестно"], ["Not Unique", "Не уникален"], ["Application Type Changed", "Изменился тип заявки"], ["Duplicate", "Повторное обращение, дубль заявки"],
      ["B2B Fixation Expired", "Истекла фиксация"]].map(function (x) { return '<hb-option value="' + x[0] + '">' + x[0] + " (" + x[1] + ")</hb-option>"; }).join("");
  }

  var run = manage && manage.querySelector("hb-disclose > div");
  if (run) run.appendChild(frag('<div class="stack stack--s" data-zk="steps" data-roles="admin rpo mpo" data-view="fin">' +
    '<div data-show-if="$.sourcer; $.sourcer!=-"><p class="eyebrow">Проверка перед передачей партнёру</p><p class="note" data-zk-ok data-show-if="$.confirmed!=1">Ждёт подтверждения сотрудника Housebook</p><p class="note" data-show-if="$.confirmed=1">Заявка подтверждена</p><div class="row--gap"><button type="button" class="btn btn--s" data-zk-confirm data-show-if="$.confirmed!=1" data-act="$.confirmed=1; log:$|status|check|in|Заявка подтверждена|Сотрудник подтвердил заявку перед передачей локальному партнёру; toast:Заявка подтверждена, уходит локальному партнёру">Подтвердить заявку</button></div></div>' +
    '<hb-textarea id="zk-closer-note" label="Комментарий для клоузера" rows="2" hint="Уходит в карточку заявки локального партнёра. Видят сотрудники Housebook и партнёр."></hb-textarea><div class="row--gap"><button type="button" class="btn btn--s" data-act="need:#zk-closer-note; log:$|note|message-circle|in|Комментарий для клоузера|{#zk-closer-note}; toast:Комментарий передан клоузеру">Передать клоузеру</button></div>' +
    '<div class="row--gap"><button type="button" class="btn btn--s" data-show-if="$.mode!=text-ai" data-act="$.mode=text-ai; toast:Клиент возвращён нейросотруднику; undo">Вернуть нейросотруднику</button>' +
    '<button type="button" class="btn btn--s" data-act="log:$|status|send|in|Передана в оркестратор|Задача первого касания поставлена в оркестратор; toast:Заявка передана в оркестратор">В оркестратор</button></div></div>'));

  /* 2. внутренние комментарии: поле ввода уходит из «Ленты» в свой блок */
  var comments = frag('<hb-panel title="Внутренние комментарии" data-roles="admin fin rpo mpo mi" data-zk="comments"><p class="note">Только для Housebook. Cabinet: HB Global.</p></hb-panel>');
  var note = q("#" + p + "-note");
  if (note) {
    var box = note.parentElement;
    var send = box.querySelector("button[data-act^='need:#" + p + "-note']");
    if (send) {
      send.textContent = "Отправить";
      send.parentElement.appendChild(frag('<button type="button" class="btn btn--quiet" data-roles="admin rpo mpo mi" data-view="fin" data-act="toast:Файл прикреплён к комментарию">Прикрепить файл</button>'));
    }
    comments.appendChild(box);
  }

  /* п. 79, Д8-Д10: записи с автором, кабинетом и номером попытки */
  comments.appendChild(frag('<div class="stack stack--s" data-zk="log">' + [["10.12.2026 09:19", "Ахмед Рашид", "Локальный партнёр", "Заявку принял 10.12.2026 в 09:19"],
    ["10.12.2026 11:20", "Анна Петрова", "HB Global", "Попытка 1. 10.12.2026 11:20. Сообщение WhatsApp"], ["11.12.2026 15:05", "Анна Петрова", "HB Global", "Попытка 2. 11.12.2026 15:05. Звонок, не ответил"],
    ["12.12.2026 10:30", "Анна Петрова", "HB Global", "Закрыл оркестратор: попытка связи по прошлому шагу"], ["12.12.2026 16:40", "Анна Петрова", "HB Global", "Жалоба разобрана: извинились, повторных сообщений не шлём"]]
    .map(function (x) { return '<p class="note">' + x[0] + "<br>Housebook Employee: " + x[1] + " | Cabinet: " + x[2] + " | Comment: " + x[3] + "</p>"; }).join("") + "</div>"));

  /* 3. история: бывшая «Лента»; переписка: с клиентом, с локальным партнёром, с сорсером */
  var chat = q("hb-panel[title='Общение']"), history = null;
  if (chat) {
    var feed = chat.querySelector("#" + p + "-feed");
    history = frag('<hb-panel title="История действий" data-roles="admin fin rpo mpo mi" data-zk="history"></hb-panel>');
    if (feed) history.appendChild(feed);
    chat.setAttribute("title", "Переписка");
    chat.setAttribute("data-roles", "admin rpo mpo mi");
    var tabs = chat.querySelector("hb-tabs");
    var tab = function (id) { return tabs.querySelector('hb-tab[panel="' + p + "-" + id + '"]'); };
    if (tab("feed")) tab("feed").remove();
    if (tab("client")) tab("client").setAttribute("selected", "");
    var cl = tab("closer"), so = tab("sourcer");
    if (cl) { cl.textContent = "С локальным партнёром"; tabs.appendChild(cl); }
    if (so) { so.textContent = "С сорсером"; tabs.appendChild(so); }
    chat.appendChild(frag('<div class="row--gap" data-roles="admin rpo mpo" data-view="fin"><button type="button" class="btn btn--s" data-hb-proxy data-a501-bind>Привязать переписку по другому номеру</button></div>'));
  }

  /* 4. Д29 теплота лида и Д30 качество обработки: только у заявок агентов */
  var b2b = ' data-show-if="$.sourcer; $.sourcer!=-"';
  var heat = frag('<section class="panel" data-roles="admin fin rpo mpo mi" data-zk="heat"' + b2b + '><hb-disclose summary="Теплота лида" open><div class="stack stack--s"><hb-kv>' +
    fact("Теплота", '<hb-badge tone="warn">Тёплый</hb-badge>') +
    fact("Срок сделки до 3 месяцев", "Нет") + fact("Бюджет", "Указан") + fact("Цель покупки", "Указана") + fact("Key Preferences", "Заполнены") +
    '</hb-kv><p class="eyebrow">История изменения категории</p><hb-kv>' +
    fact("Первоначальная оценка", "Горячий. Ирина Соколова, 09.12.2026 18:05") +
    fact("Решение клоузера", "Тёплый. Ахмед Рашид, 10.12.2026 11:20") +
    fact("Причина изменения", "Клиент планирует сделку не раньше чем через полгода") +
    fact("Спор", "Ирина Соколова, 10.12.2026 15:00: клиент готов к брони в январе") +
    fact("Итоговое решение отдела партнёрки", "Тёплый. Анна Петрова, 11.12.2026 10:30") +
    "</hb-kv></div></hb-disclose></section>");
  var quality = frag('<section class="panel" data-roles="admin fin rpo mpo mi" data-zk="quality"' + b2b + '><hb-disclose summary="Качество обработки" open><div class="stack stack--s"><hb-kv>' +
    ["Закрыта без контакта", "«Не выходит на связь» при малом числе попыток", "Без действий слишком долго", "Клиент писал, исполнитель не ответил", "Разговор без заметки и галок"]
      .map(function (name, i) { return fact(name, '<span data-zk-q="' + i + '">Нет</span>'); }).join("") +
    "</hb-kv></div></hb-disclose></section>");

  /* 4а. п. 76, 77, 80: у стран «Подробнее» и «Написать», «Добавить проект», «Запросить статус»; комиссия только показывается */
  if (tree) {
    Array.prototype.forEach.call(tree.querySelectorAll("template"), function (t) {
      (function walk(root) {
        Array.prototype.forEach.call(root.querySelectorAll('hb-node[kind="country"][data-card="$"]'), function (n) {
          var first = n.querySelector("template, hb-node");
          ['<button slot="actions" type="button" class="btn btn--s" data-card="$">Подробнее</button>',
            '<button slot="actions" type="button" class="btn btn--s" data-roles="admin rpo mpo mi" data-act="tab:' + p + '-closer">Написать</button>'].forEach(function (h) { n.insertBefore(frag(h), first); });
        });
        Array.prototype.forEach.call(root.querySelectorAll('hb-node[kind="project"]'), function (n) {
          n.insertBefore(frag('<hb-badge slot="actions" tone="neutral">Добавил: клиент</hb-badge>'), n.querySelector("template, hb-node"));
        });
        Array.prototype.forEach.call(root.querySelectorAll("template"), function (x) { walk(x.content); });
      })(t.content);
    });
    var body = tree.querySelector("hb-disclose > div");
    if (body) {
      body.insertBefore(frag('<div class="row--gap" data-roles="admin rpo mpo mi" data-view="fin"><button type="button" class="btn btn--s" data-open="zk-addprj">Добавить проект</button>' +
        '<button type="button" class="btn btn--s" data-act="log:$|status|message-circle|in|Запрошен статус|Партнёру отправлен запрос статуса; toast:Запрос статуса отправлен партнёру">Запросить статус</button></div>'), body.firstElementChild);
      body.appendChild(frag('<p class="note">При добавлении страны или проекта комиссия по заявке может измениться, пересчёт проходит согласование.</p>'));
    }
  }
  var addprj = frag('<hb-modal id="zk-addprj" title="Добавить проект"><hb-select id="zk-prj" label="Проект" placeholder="Все проекты, без отбора по стране заявки" search required>' +
    ["Amberfold Estate · ОАЭ", "Dubai Marina Lantern · ОАЭ", "Marina Heights · ОАЭ", "Marina Sorrel · ОАЭ", "Seaside Residences · Таиланд", "Palm Shore Villas · Таиланд", "Costa Verde Homes · Испания"]
      .map(function (n) { return '<hb-option value="' + n + '">' + n + "</hb-option>"; }).join("") +
    '</hb-select><button slot="foot" type="button" class="btn btn--acc" data-act="need:#zk-prj; log:$|project|plus|in|Добавлен проект|{#zk-prj}. Housebook added a new project to the application.; close; toast:Проект добавлен, клиенту и партнёру ушло сообщение">Добавить</button></hb-modal>');

  var money = frag('<section class="panel" data-roles="admin fin rpo" data-zk="money"' + ' data-show-if="$.sourcer; $.sourcer!=-"><hb-disclose summary="Комиссия по заявке" open><div class="stack stack--s"><hb-kv>' +
    fact("Доля агента", "По типу заявки") + fact("Статус расчёта", "На согласовании") + fact("Сумма", "Не рассчитана") + fact("Примечание", "Пересчитывается после смены типа заявки") +
    '</hb-kv><div class="row--gap"><button type="button" class="btn btn--s" data-act="toast:Оспаривание комиссии появится позже">Оспорить</button></div></div></hb-disclose></section>');

  var deal = frag('<section class="panel" data-roles="admin fin rpo mpo mi" data-zk="deal"><hb-disclose summary="Бронирование и SPA"><div class="stack stack--s"><hb-kv>' +
    ["Agreed to Paid Booking", "Booking Agreement Signed", "Booking Payment Completed", "Booking Registration", "SPA", "SPA подписан", "Первый платёж по SPA выполнен", "Сделка полностью оплачена"]
      .map(function (n) { return fact(n, "Нет"); }).join("") +
    '</hb-kv><p class="note">Статусы отмечает локальный партнёр в своём кабинете, документы остаются там и в Bitrix.</p></div></hb-disclose></section>');


  /* ---------- «как на проде» (решение владельца 30.12) поверх порядка с рисунков Ирины ---------- */
  var pf = p, cs = p === "cs", stF = cs ? "step" : "status";
  var openSt = "new,qualification,contact,in-work,selection,showing,booking,deal,spa,paused,unclassified";
  function ic(n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  var headEl = card.querySelector("hb-card-head"), menu = headEl && headEl.querySelector("hb-menu");

  /* меню «Действия» словами прода */
  if (menu) {
    var old = {};
    Array.prototype.slice.call(menu.querySelectorAll("hb-item")).forEach(function (i) { old[i.textContent.trim()] = i; i.remove(); });
    var item = function (label, icon, attrs, from, tone) {
      var el = from && old[from];
      if (!el) { if (from) return; el = frag('<hb-item icon="' + icon + '" data-roles="admin rpo mpo mi"></hb-item>'); }
      el.textContent = label;
      Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
      if (tone) el.setAttribute("tone", tone);
      menu.appendChild(el);
    };
    var live = "$." + stF + "=" + openSt;
    if (!cs) item("Взять в квалификацию", "user-check", { "data-view": "fin", "data-show-if": "$.status=new", open: "m-take" });
    item("Сменить статус", "refresh", { "data-view": "fin", "data-show-if": live, open: "zk-status" });
    item("Закрыть заявку", "x", { "data-view": "fin", "data-show-if": live, open: "hbr-lost" });
    item("Вернуть в работу", "rotate-ccw", { "data-view": "fin", "data-show-if": "$." + stF + "=lost", open: "hbr-reopen" });
    if (cs) {
      item("Назначить партнёра", "user-plus", { "data-roles": "admin rpo mpo", "data-show-if": "$.partner=-; $.step!=won,lost,spam", open: "cs-pick" });
      item("Сменить партнёра", "users", {}, "Сменить партнёра");
      item("Снять партнёра", "users", { "data-show-if": "$.partner; $.partner!=-; $.step!=won,lost,spam" }, "Снять исполнителя");
      item("Добавить страну", "map-pin", { "data-show-if": "$.addCountry!=1", open: "cs-add-country" });
    } else {
      item("Назначить партнёра", "user-plus", { "data-roles": "admin rpo mpo", "data-show-if": "$.hasCloser!=1; $.status!=won,lost,spam", open: "m-transfer" });
      item("Сменить партнёра", "users", { "data-show-if": "$.hasCloser=1; $.status!=won,lost,spam" }, "Перенести другому");
      item("Снять партнёра", "users", { "data-show-if": "$.owner; $.owner!=-; $.status!=won,lost,spam" }, "Снять исполнителя");
      item("Добавить страну", "map-pin", { "data-show-if": "$.ad!=1", open: "m-countries" });
    }
    item("Изменить имя и почту", "pencil", { "data-view": "fin", open: "zk-name" });
    item("Изменить телефон", "phone", { "data-view": "fin", open: "m-phone" });
    item("Пометить спамом", "shield-alert", {}, "Отметить как спам");
    item("Вернуть из спама", "rotate-ccw", {}, "Восстановить из спама");
    item("Отклонить рекламную", "ban", {}, "Дисквалифицировать");
    item("Запросить статус", "bell", { "data-view": "fin", "data-show-if": cs ? "$.partner!=-; $.step!=won,lost,spam" : "$.hasCloser=1; $.status!=won,lost,spam", open: cs ? "cs-status-req" : "m-status-ask" });
    item("Открыть в «Клиентах»", "user", { "data-act": "go:25-zayavki-card-client.html" });
    ["Записать дополнение от агента", "Партнёр принял", "Партнёр отказался", "Не ответил за 15 минут"].forEach(function (n) { if (old[n]) menu.appendChild(old[n]); });
    menu.removeAttribute("icon-only");
    menu.setAttribute("label", "Действия");
  }

  /* прилипающая шапка: контакты, строка заявки, главные кнопки */
  var bar = frag('<section class="panel zk-bar" data-roles="admin fin rpo mpo mi"><div class="row--gap">' +
    '<button type="button" class="btn btn--s btn--quiet" data-act="toast:Телефон скопирован">' + ic("copy") + f("client.phone") + "</button>" +
    '<a class="btn btn--s" href="#" data-act="toast:Звонок на телефон клиента">' + ic("phone") + "Позвонить</a>" +
    '<a class="btn btn--s" href="#" data-act="toast:Открывается WhatsApp клиента">WhatsApp</a>' +
    '<a class="btn btn--s" href="#" data-act="toast:Открывается Telegram клиента" data-show-if="$.client.tg; $.client.tg!=-">' + f("client.tg") + "</a>" +
    '<a class="btn btn--s btn--quiet" href="#" data-act="toast:Открывается письмо клиенту" data-show-if="$.client.email; $.client.email!=-">' + f("client.email") + "</a></div>" +
    '<p class="note">' + f(numField) + " · создана " + f("created") + " · " + f("source") + "</p>" +
    '<div class="row--gap" data-zk-acts><button type="button" class="btn btn--acc btn--s" data-roles="admin rpo mpo mi" data-act="tab:' + pf + '-client">Написать</button>' +
    '<button type="button" class="btn btn--s" data-roles="admin rpo mpo mi" data-view="fin" data-show-if="$.' + stF + "=" + openSt + '" data-open="zk-status">Сменить статус</button>' +
    '<button type="button" class="btn btn--s" data-roles="admin rpo mpo mi" data-view="fin" data-show-if="$.' + stF + '=lost" data-open="hbr-reopen">Вернуть в работу</button></div></section>');
  if (menu) bar.querySelector("[data-zk-acts]").appendChild(menu);

  var now = frag('<section class="panel zk-now" data-show-if="$.nextText; $.nextText!=-"><div class="row--gap"><p><b>Сейчас:</b> ' + f("nextText") + '<span data-show-if="$.nextAt; $.nextAt!=-">, до ' + f("nextAt") + '</span></p>' +
    '<button type="button" class="btn btn--s btn--acc" data-roles="admin rpo mpo mi" data-view="fin" data-open="card-done">Сделано, дальше</button></div></section>');

  if (!document.getElementById("zk-css")) {
    var sticky = document.createElement("style"); sticky.id = "zk-css";
    sticky.textContent = ".zk-bar{position:sticky;top:0;z-index:5}@media(max-width:767px){.zk-bar{position:static}[data-zk-acts]{position:fixed;left:0;right:0;bottom:calc(64px + env(safe-area-inset-bottom));z-index:30;justify-content:center;padding:8px 12px;background:var(--surface,#fff);border-top:1px solid var(--line,#e5e7eb)}[data-zk-acts]>[data-open]{display:none!important}}";
    document.head.appendChild(sticky);
  }

  /* «Смена статуса» уходит в окно, «Ведение» - короткое */
  var statusBox = manage && manage.querySelector("[id$='-st']");
  statusBox = statusBox && statusBox.closest(".stack");
  var stModal = frag('<hb-modal id="zk-status" title="Сменить статус" size="m" stack></hb-modal>');
  if (statusBox) stModal.appendChild(statusBox);
  var confirmBox = null, dealBox = null;
  if (manage) {
    var d = manage.querySelector("hb-disclose"), body = d.firstElementChild;
    d.setAttribute("summary", "Ведение");
    var steps = body.querySelector('[data-zk="steps"]');
    if (steps) {
      var closerArea = steps.querySelector("#zk-closer-note");
      if (closerArea) closerArea.remove();
      confirmBox = frag('<section class="panel" data-zk="confirm" data-roles="admin rpo mpo" data-view="fin"><hb-disclose summary="Проверка и передача" open></hb-disclose></section>');
      confirmBox.firstElementChild.appendChild(steps);
    }
    var sort = body.querySelector("#" + pf + "-type");
    if (sort) sort.closest(".stack").remove();
    var inner = body.firstElementChild;
    if (cs && inner) {
      var rest = Array.prototype.slice.call(inner.children).filter(function (x) { return x.querySelector(".eyebrow") && /Партнёр и принятие/.test(x.querySelector(".eyebrow").textContent); });
      if (rest.length) {
        dealBox = frag('<section class="panel" data-zk="partner" data-roles="admin rpo mpo mi" data-view="fin"><hb-disclose summary="Партнёр и принятие" open><div class="stack stack--s"></div></hb-disclose></section>');
        rest.forEach(function (x) { dealBox.firstElementChild.firstElementChild.appendChild(x); });
      }
    }
    var mode = body.querySelector("#" + pf + "-mode");
    if (mode) { mode.setAttribute("label", "Режим связи"); var fld = mode.closest("hb-field"); if (fld) fld.setAttribute("label", "Режим связи"); }
    Array.prototype.forEach.call(body.querySelectorAll("#rq-owner"), function (x) { (x.closest("hb-field") || x).remove(); });
    Array.prototype.forEach.call(body.querySelectorAll("hb-info-tip"), function (x) { x.remove(); });
    Array.prototype.forEach.call(body.querySelectorAll("p.note"), function (x) { if (/Ответственный не назначается/.test(x.textContent)) x.remove(); });
    body.appendChild(frag('<hb-select id="' + pf + '-owner" label="Ответственный" placeholder="Выберите сотрудника" hint="Сотрудник Housebook, который ведёт заявку." data-roles="admin rpo mpo mi" data-view="fin" data-f="$.owner">' +
      ["Анна Петрова", "Дмитрий Орлов", "Елена Ким", "Илья Волков", "Сергей Ким"].map(function (n) { return '<hb-option value="' + n + '">' + n + "</hb-option>"; }).join("") + "</hb-select>"));
    var act = "chg:#" + pf + "-mode,mode|log:$|status|check|in|Режим связи изменён|Режим: {#" + pf + "-mode:label}\\; toast:Режим связи сохранён; " +
      "chg:#" + pf + "-owner,owner|log:$|status|check|in|Ответственный изменён|Ответственный: {#" + pf + "-owner}\\; toast:Ответственный сохранён; $.owner=#" + pf + "-owner; " + "$.mode=#" + pf + "-mode";
    body.appendChild(frag('<div class="row--gap" data-zk-save><button type="button" class="btn btn--acc btn--s" data-roles="admin rpo mpo mi" data-view="fin" data-act="' + act + '">Сохранить</button></div>'));
    body.appendChild(frag('<hb-kv>' +
      fact("Партнёр", cs ? f("partner.name", "text", "не назначен") : '<span data-show-if="$.partner; $.partner!=-">' + f("partner.name") + '</span><span data-hide-if="$.partner">не назначен</span>', ' data-show-if="$.id!=0"') +
      fact("Агент видит", '<span data-show-if="$.sourcer; $.sourcer!=-"><span data-f="$.' + stF + '" data-f-as="label">-</span></span><span data-hide-if="$.sourcer">заявка не от агента</span>') +
      fact("Взял", f("owner"), ' data-show-if="$.owner; $.owner!=-"') + "</hb-kv>"));
  }

  /* агент: в конце «Запроса клиента», отдельного блока нет */
  if (client) {
    var cbody = client.querySelector("hb-disclose > div");
    client.querySelector("hb-disclose").setAttribute("summary", "Запрос клиента");
    cbody.appendChild(frag('<div class="stack stack--s" data-zk="agent" data-roles="admin fin rpo mpo mi" data-show-if="$.sourcer; $.sourcer!=-"><p class="eyebrow">Агент</p><hb-kv>' +
      fact("Имя", '<a href="37-agenty-list.html" data-roles="admin rpo mpo mi">' + f("sourcer.name") + '</a><span data-hb-except="admin rpo mpo mi">' + f("sourcer.name") + "</span>") +
      fact("Компания", f("sourcer.company")) + fact("Телефон", f("sourcer.phone"), ' data-roles="admin rpo mpo mi"') + fact("Telegram", f("sourcer.tg"), ' data-roles="admin rpo mpo mi"') + "</hb-kv></div>"));
  }
  if (agent) agent.remove();
  if (agent) agent = null;

  /* страна не выбрана: выбор прямо в блоке стран */
  if (tree && !cs) {
    var tb = tree.querySelector("hb-disclose > div");
    Array.prototype.forEach.call(tb.querySelectorAll('[data-open="m-countries"]'), function (b) { if (!b.hasAttribute("data-show-if") && !b.hasAttribute("data-hide-if")) b.setAttribute("data-hide-if", "$.country=не выбрана,без страны"); });
    tb.insertBefore(frag('<div class="row--gap" data-zk="land" data-roles="admin rpo mpo mi" data-view="fin" data-show-if="$.country=не выбрана,без страны"><hb-select id="zk-land" label="Страна" placeholder="Выберите страну">' +
      ["ОАЭ", "Таиланд", "Португалия", "Испания", "Греция", "Кипр", "Турция"].map(function (c) { return '<hb-option value="' + c + '">' + c + "</hb-option>"; }).join("") +
      '</hb-select><button type="button" class="btn btn--s btn--acc" data-act="need:#zk-land; $.country=#zk-land; log:$|project|plus|in|Указана страна|{#zk-land}; toast:Страна указана">Указать страну</button></div>'), tb.firstChild);
  }

  /* комментарии, как на проде: новый комментарий и комментарий для партнёра */
  comments.setAttribute("title", "Комментарии");
  var na = comments.querySelector("#" + pf + "-note");
  if (na) na.setAttribute("label", "Новый комментарий");
  Array.prototype.forEach.call(comments.querySelectorAll("button"), function (b) { if (b.textContent.trim() === "Отправить") b.textContent = "Добавить комментарий"; });
  comments.insertBefore(frag('<div class="stack stack--s" data-zk="forpartner" data-roles="admin rpo mpo mi" data-view="fin"><hb-textarea id="zk-closer-note" label="Комментарий для партнёра" rows="2"></hb-textarea>' +
    '<div class="row--gap"><button type="button" class="btn btn--s" data-act="need:#zk-closer-note; $.closerNote=#zk-closer-note; clear:#zk-closer-note; toast:Комментарий для партнёра сохранён">Сохранить для партнёра</button></div>' +
    '<p class="note" data-show-if="$.closerNote; $.closerNote!=-">Сейчас партнёр видит: ' + f("closerNote") + '</p><p class="note" data-hide-if="$.closerNote">Партнёру ничего не написано.</p></div>'), comments.querySelector('[data-zk="log"]'));
  if (history) history.setAttribute("title", "История");

  /* переписка: вкладки и пустые состояния прода */
  if (chat) {
    var tabs2 = chat.querySelector("hb-tabs");
    Array.prototype.forEach.call(tabs2.querySelectorAll("hb-tab"), function (t) {
      var id = t.getAttribute("panel");
      if (id === pf + "-closer") t.textContent = "С партнёром";
      if (id === pf + "-sourcer") t.textContent = "С агентом";
    });
    tabs2.appendChild(frag('<hb-tab panel="' + pf + '-pc" data-roles="admin rpo mpo mi" data-show-if="' + (cs ? "$.partner!=-" : "$.hasCloser=1") + '">Партнёр с клиентом</hb-tab>'));
    tabs2.parentElement.insertBefore(frag('<div id="' + pf + '-pc" class="stack"><hb-thread label="Переписка партнёра с клиентом" title="Партнёр и клиент" subtitle="Только чтение" empty="Переписки по этой заявке нет."></hb-thread></div>'), chat.querySelector('[data-a501-bind]').parentElement);
    var cl = chat.querySelector('hb-tab[panel="' + pf + '-client"]');
    if (cl) cl.textContent = "С клиентом · ждёт ответа";
    var clp = chat.querySelector("#" + pf + "-client");
    if (clp) clp.insertBefore(frag('<div class="row--gap" data-roles="admin rpo mpo mi"><button type="button" class="btn btn--s" data-act="go:25-zayavki-card-client.html">Досье клиента</button><span class="note">Вся переписка клиента, в том числе WhatsApp.</span></div>'), clp.firstChild);
    [["sourcer", "агента"], ["closer", "партнёра"]].forEach(function (w) {
      var box = chat.querySelector("#" + pf + "-" + w[0]);
      if (box) box.appendChild(frag('<p class="note">Уйдёт в кабинет ' + w[1] + " от имени отдела партнёров.</p>"));
    });
    Array.prototype.forEach.call(chat.querySelectorAll("hb-thread[empty]"), function (t) { t.setAttribute("empty", "Переписки по этой заявке нет."); });
  }

  /* свёрнутые блоки прода и подвал */
  function closed(title, inner, attrs) { return frag('<section class="panel" data-zk="more"' + (attrs || "") + '><hb-disclose summary="' + title + '"><div class="stack stack--s">' + inner + "</div></hb-disclose></section>"); }
  function shut(sec, title) { var d = sec && sec.querySelector("hb-disclose"); if (d) { d.setAttribute("summary", title); d.removeAttribute("open"); } }
  shut(src, "Источник и реклама"); shut(score, "Качество и балл");
  var others = closed("Другие заявки клиента", '<p class="note"><a href="25-zayavki-card-client.html">Все заявки клиента</a></p>', ' data-zk-others');
  var bx = closed("Обработка и Bitrix", "<hb-kv>" + fact("ID в Bitrix", f("bitrix")) + fact("Способ связи", f("mode", "label")) + fact("Обновлена", f("lastAt")) + "</hb-kv>");
  var consent = closed("Согласие и подписки", "<hb-kv>" + fact("Согласие на обработку", "Получено") + fact("Подписка на рассылку", "Нет") + "</hb-kv>");
  var service = closed("Служебное", "<hb-kv>" + fact("Внутренний ID", f("po")) + fact("Тип записи", kindName) + "</hb-kv>", ' data-roles="admin"');
  var foot = frag('<p class="note" data-zk="foot">ID ' + f(numField) + " · Создана " + f("created") + " · Обновлена " + f("lastAt") + "</p>");

  var nameModal = frag('<hb-modal id="zk-name" title="Изменить имя и почту" size="m" stack data-act="need:#zk-nm; $.client.name=#zk-nm; $.client.email=#zk-em; $.email=#zk-em; log:$|client|pencil|in|Изменены имя и почта|{#zk-nm}; toast:Сохранено">' +
    '<hb-field label="Имя" required><input class="input" id="zk-nm"></hb-field><hb-field label="Почта"><input class="input" id="zk-em" type="email"></hb-field>' +
    '<button slot="foot" type="button" class="btn" data-hb-close>Отмена</button><button slot="foot" type="submit" class="btn btn--acc">Изменить имя и почту</button></hb-modal>');

  /* 5. порядок сверху вниз, одна колонка: рисунки Ирины, «Переписка» выше «Комментариев» */
  var order = [bar, now, head, manage, confirmBox, dealBox, client, tree, deal, money, chat, comments, history, heat, quality, closer, src, others, score, bx, consent, service, foot, addprj, stModal, nameModal];
  var col = frag('<div class="stack"></div>');
  order.forEach(function (x) { if (x) col.appendChild(x); });
  grid.parentElement.insertBefore(col, grid);
  grid.remove();
  /* сводка, этапы и следующий шаг (их нет у Ирины) убраны вниз, свёрнутыми */
  var top = card.querySelector("[data-card-top]");
  if (top) {
    var extra = frag('<section class="panel" data-zk="extra"><hb-disclose summary="Сводка, этапы и следующий шаг"></hb-disclose></section>');
    extra.firstElementChild.appendChild(top);
    col.appendChild(extra);
  }
  var hd = card.querySelector("hb-card-head");
  if (hd) { hd.setAttribute("data-f-title", kindName + " · {$." + numField + "}"); hd.setAttribute("data-f-sub", "Создана {$.created}"); hd.setAttribute("eyebrow", "Заявка"); }

  /* флаги качества из данных демо: у этой заявки и её стран */
  var FLAG = { nocontact: 0, fewtries: 1, idle: 2 };
  function paintQuality() {
    var ent = card.getAttribute("data-ent"), seed = (window.HBLIVE_DATA || {}).seed || {};
    var on = {};
    Object.keys(seed).forEach(function (k) {
      if (k !== ent && seed[k].parent !== ent) return;
      String(window.HBLive.get(k, "qflags") || "").split(",").forEach(function (x) { if (x in FLAG) on[FLAG[x]] = String(window.HBLive.get(k, "country") || "").split(",")[0]; });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-zk-q]"), function (el) {
      var land = on[el.getAttribute("data-zk-q")], text = land === undefined ? "Нет" : "Да" + (land ? ", " + land : "");
      if (el.textContent !== text) el.textContent = text;
    });
  }
  document.addEventListener("hb-live-ready", function () { setTimeout(paintQuality, 100); });
  document.addEventListener("hb-live-applied", paintQuality);
})();

/* Окна действий карточки, как на проде (CardActionDialog.tsx): заголовок глаголом, «Что произойдёт», «Кто это увидит», «Отмена» и тот же
   глагол; закрытие, возврат и телефон спрашивают второй раз «Да, ...» */
(function () {
  var TEAM = "Команда Housebook.", BOTH = "Команда Housebook; партнёр и агент увидят изменение в своих кабинетах.";
  var W = {
    "m-countries": ["Добавить страну", "Откроется карточка страны, в Bitrix появится новая заявка «Подбор страны».", "Команда Housebook; партнёр новой страны, если он назначится."],
    "m-rm-closer": ["Снять партнёра", "Карточка вернётся в очередь страны без преемника.", "Прежний партнёр потеряет доступ к клиенту."],
    "zk-status": ["Сменить статус", "Статус заявки изменится, причина сохранится в комментариях.", "Команда Housebook; партнёр получит уведомление без текста причины."],
    "hbr-lost": ["Закрыть заявку", "Заявка закроется и выйдет из работы.", "Команда Housebook; партнёр и агент увидят закрытие.", 1],
    "hbr-reopen": ["Вернуть в работу", "Заявка снова откроется, закрепление клиента за агентом вернётся.", "Партнёр и агент получат сообщение.", 1],
    "m-take": ["Взять в квалификацию", "Заявка перейдёт в квалификацию, вы станете тем, кто её взял.", TEAM],
    "m-transfer": ["Сменить партнёра", "Клиент перейдёт другому партнёру, у прежнего заявка уйдёт в «Потерянные».", "Оба партнёра получат сообщение; причину увидит только команда Housebook."],
    "cs-swap": ["Сменить партнёра", "Клиент по стране перейдёт другому партнёру, у прежнего заявка уйдёт в «Потерянные».", "Оба партнёра получат сообщение; причину увидит только команда Housebook."],
    "cs-pick": ["Назначить партнёра", "Партнёр по стране получит заявку и контакты клиента.", "Партнёр получит уведомление."],
    "cs-unassign": ["Снять партнёра", "Карточка вернётся в очередь страны без преемника.", "Прежний партнёр потеряет доступ к клиенту."],
    "cs-add-country": ["Добавить страну", "Откроется карточка страны, появится заявка «Подбор страны».", "Команда Housebook; партнёр новой страны, если он назначится."],
    "cs-add-project": ["Добавить проект", "Проект добавится в заявку клиента по этой стране.", "Команда Housebook; партнёр страны получит сообщение."],
    "zk-name": ["Изменить имя и почту", "Имя и почта изменятся в заявке и в карточке клиента.", BOTH],
    "m-phone": ["Изменить телефон", "Номер клиента изменится в заявке и в контакте Bitrix.", BOTH, 1],
    "hbr-spam": ["Пометить спамом", "Заявка уйдёт в спам и выйдет из работы.", TEAM],
    "m-unspam": ["Вернуть из спама", "Заявка вернётся в работу с прежним статусом.", TEAM],
    "cs-unspam": ["Вернуть из спама", "Заявка вернётся в работу с прежним статусом.", TEAM],
    "m-disq": ["Отклонить рекламную", "Лид закроется и уйдёт из «Ждут подтверждения».", "Команда Housebook и рекламный кабинет Meta."],
    "cs-disq": ["Отклонить рекламную", "Лид закроется и уйдёт из «Ждут подтверждения».", "Команда Housebook и рекламный кабинет Meta."],
    "m-status-ask": ["Запросить статус", "Партнёру уйдёт просьба отметить, что сделано.", "Партнёр получит уведомление."],
    "cs-status-req": ["Запросить статус", "Партнёру уйдёт просьба отметить, что сделано.", "Партнёр получит уведомление."]
  };
  function okButton(d) { return d.querySelector("[data-hbr-ok], .modal__foot button[type=submit], .modal__foot .btn--acc, .modal__foot .btn--danger"); }
  function dress() {
    Object.keys(W).forEach(function (id) {
      var d = document.getElementById(id), w = W[id];
      if (!d || d.localName !== "dialog" || d.querySelector("[data-zk-what]")) return;
      var body = d.querySelector(".modal__body"), h = d.querySelector("h2, h3");
      if (!body) return;
      if (h) h.textContent = w[0];
      var box = document.createElement("div"); box.setAttribute("data-zk-what", ""); box.className = "stack stack--s";
      box.innerHTML = '<p class="note"><b>Что произойдёт.</b> ' + w[1] + '</p><p class="note"><b>Кто это увидит.</b> ' + w[2] + "</p>";
      body.insertBefore(box, body.firstChild);
      if (id === "zk-status") {
        var saves = Array.prototype.filter.call(body.querySelectorAll("button"), function (x) { return x.textContent.trim() === "Сохранить"; });
        saves.forEach(function (x) { x.textContent = w[0]; });
        if (saves[0]) saves[0].parentNode.appendChild(Object.assign(document.createElement("button"), { type: "button", className: "btn", textContent: "Отмена" })).setAttribute("data-hb-close", "");
        return;
      }
      var ok = okButton(d);
      if (ok) { ok.textContent = w[0]; if (w[3]) ok.setAttribute("data-zk-yes", "Да, " + w[0].charAt(0).toLowerCase() + w[0].slice(1)); }
    });
  }
  /* «Другие заявки клиента (N)» */
  function others() {
    var L = window.HBLive, box = document.querySelector("[data-zk-others]"), card = box && box.closest("[data-card-tpl]");
    if (!L || !L._t || !box || !card) return;
    var e = card.getAttribute("data-ent"), who = L.get(e, "client"), ids = {}, n = 0;
    if (!who || who === "-") return;
    [window.HBLIVE_DATA.seed, L._t.store().fields].forEach(function (m) { Object.keys(m).forEach(function (k) { if (k.indexOf("req:") === 0) ids[k] = 1; }); });
    Object.keys(ids).forEach(function (k) { if (k !== e && L.get(k, "client") === who) n++; });
    var t = box.querySelector("summary"), text = "Другие заявки клиента (" + n + ")";
    if (!t) return;
    var walk = document.createTreeWalker(t, NodeFilter.SHOW_TEXT), node;
    while ((node = walk.nextNode())) if (/^\s*Другие заявки/.test(node.nodeValue)) { if (node.nodeValue !== text) node.nodeValue = text; break; }
  }
  document.addEventListener("hb-live-applied", others);
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-zk-yes]");
    if (b && !b.__armed) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      b.__armed = 1; b.__label = b.textContent; b.textContent = b.getAttribute("data-zk-yes");
      b.closest("dialog").addEventListener("close", function () { b.__armed = 0; b.textContent = b.__label; }, { once: true });
      return;
    }
    setTimeout(dress, 0);
  }, true);
  document.addEventListener("hb-live-ready", dress);
  window.addEventListener("load", dress);
})();
