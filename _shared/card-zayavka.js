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
  var copy = function (what) { return ' <button type="button" class="btn btn--s btn--quiet" data-act="toast:' + what + ' скопирован">Копировать</button>'; };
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
    '<div data-show-if="$.sourcer; $.sourcer!=-"><p class="eyebrow">Проверка перед передачей партнёру</p><p class="note" data-zk-ok data-show-if="$.confirmed!=1">Ждёт подтверждения сотрудника Housebook</p><p class="note" data-show-if="$.confirmed=1">Заявка подтверждена</p><div class="row--gap"><button type="button" class="btn btn--s btn--acc" data-zk-confirm data-show-if="$.confirmed!=1" data-act="$.confirmed=1; log:$|status|check|in|Заявка подтверждена|Сотрудник подтвердил заявку перед передачей локальному партнёру; toast:Заявка подтверждена, уходит локальному партнёру">Подтвердить заявку</button></div></div>' +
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

  /* 5. порядок сверху вниз, одна колонка */
  var order = [head, agent, manage, client, tree, deal, money, score, comments, history, chat, heat, quality, closer, src, addprj];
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
