/* Карточка заявки (22, 23) по образцу сайта (ApplicationCardDrawer): шапка, «Сейчас», слева «Запрос клиента», «Страны и партнёры», «Ведение»
   и свёрнутые блоки, справа «Переписка», «Комментарии», «История». Поля, которых нет на сайте (BIT-145, HBR-500), лежат в свёрнутых блоках.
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

  var copy = function (what) { return ' <button type="button" class="btn btn--s btn--quiet" data-act="toast:' + what + ' скопирован">Скопировать</button>'; };

  var manage = q('[data-card-group="manage"]'), client = q('[data-card-group="client"]'), tree = q('[data-card-group="tree"]'),
    closer = q('[data-card-group="closer"]'), src = q('[data-card-group="src"]'), score = q('[data-card-group="score"]');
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
    '<hb-textarea id="zk-closer-note" label="Комментарий для клоузера" rows="2" hint="Уходит в карточку заявки локального партнёра. Видят сотрудники Housebook и партнёр."></hb-textarea><div class="row--gap"><button type="button" class="btn btn--s" data-act="need:#zk-closer-note; log:$|note|message-circle|in|Комментарий для клоузера|{#zk-closer-note}; toast:Комментарий передан клоузеру">Передать клоузеру</button></div>' +
    '<div class="row--gap"><button type="button" class="btn btn--s" data-show-if="$.mode!=text-ai" data-act="$.mode=text-ai; toast:Клиент возвращён нейросотруднику; undo">Вернуть нейросотруднику</button>' +
    '<button type="button" class="btn btn--s" data-show-if="$.orc!=1; $.' + (p === "cs" ? "step" : "status") + '!=won,lost,spam" data-open="zk-orc">Передать в оркестратор</button></div></div>'));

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
  comments.appendChild(frag('<hb-disclose summary="Записи команды (5)"><div class="stack stack--s" data-zk="log">' + [["10.12.2026 09:19", "Ахмед Рашид", "Локальный партнёр", "Заявку принял 10.12.2026 в 09:19"],
    ["10.12.2026 11:20", "Анна Петрова", "HB Global", "Попытка 1: сообщение WhatsApp"], ["11.12.2026 15:05", "Анна Петрова", "HB Global", "Попытка 2: звонок, не ответил"],
    ["12.12.2026 10:30", "Анна Петрова", "HB Global", "Закрыл оркестратор: шаг «Связаться с клиентом»"], ["12.12.2026 16:40", "Анна Петрова", "HB Global", "Жалоба клиента: извинились, повторных сообщений не шлём", "Разобрано"]]
    .map(function (x) { return '<p class="note">' + x[0] + "<br>Housebook Employee: " + x[1] + " | Cabinet: " + x[2] + " | Comment: " + x[3] + (x[4] ? '<br><span class="badge badge--muted">' + x[4] + "</span> видно только в админке" : "") + "</p>"; }).join("") + "</div></hb-disclose>"));

  /* 3. история: бывшая «Лента»; переписка: с клиентом, с локальным партнёром, с сорсером */
  var chat = q("hb-panel[title='Общение']"), history = null;
  if (chat) {
    var feed = chat.querySelector("#" + p + "-feed");
    history = frag('<hb-panel title="История действий" data-roles="admin fin rpo mpo mi" data-zk="history"></hb-panel>');
    history.appendChild(frag('<div class="row--gap" data-zk="first"><p class="note">Первый контакт <b data-zk-first></b></p><button type="button" class="btn btn--s" data-keep data-act="toast:Файл {$.number}.xlsx сформирован: история заявки и время первого контакта">Выгрузить в Excel</button></div>'));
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
    var chan = chat.querySelector("#" + p + "-chan"), from = chat.querySelector("#" + p + "-from");
    if (chan && from) {
      var pick = frag('<div class="zk-line"></div>'), wa = frag('<div data-hide-if="$.chan=tg"></div>');
      chan.parentNode.insertBefore(pick, chan);
      wa.appendChild(from);
      pick.appendChild(chan); pick.appendChild(wa);
    }
    chat.appendChild(frag('<div class="row--gap" data-roles="admin rpo mpo" data-view="fin"><button type="button" class="btn btn--s" data-hb-proxy data-a501-bind>Привязать переписку по другому номеру</button><span class="note" data-show-if="$.phone2; $.phone2!=-">Привязан второй номер: <span data-f="$.phone2" data-f-as="text"></span></span></div>'));
  }

  /* 4. Д29 теплота лида и Д30 качество обработки: только у заявок агентов */
  var b2b = ' data-show-if="$.sourcer; $.sourcer!=-"';
  var heat = frag('<div class="stack stack--s" data-roles="admin fin rpo mpo mi" data-zk="heat"' + b2b + '><p class="eyebrow">Теплота лида</p><hb-kv>' +
    fact("Теплота", '<hb-badge tone="warn">Тёплый</hb-badge>') +
    fact("Срок сделки до 3 месяцев", "Нет") + fact("Бюджет", "Указан") + fact("Цель покупки", "Указана") + fact("Key Preferences", "Заполнены") +
    '</hb-kv><p class="eyebrow">История изменения категории</p><hb-kv>' +
    fact("Первоначальная оценка", "Горячий. Ирина Соколова, 09.12.2026 18:05") +
    fact("Решение клоузера", "Тёплый. Ахмед Рашид, 10.12.2026 11:20") +
    fact("Причина изменения", "Клиент планирует сделку не раньше чем через полгода") +
    fact("Спор", "Ирина Соколова, 10.12.2026 15:00: клиент готов к брони в январе") +
    fact("Итоговое решение отдела партнёрки", "Тёплый. Анна Петрова, 11.12.2026 10:30") +
    "</hb-kv></div>");
  var quality = frag('<div class="stack stack--s" data-roles="admin fin rpo mpo mi" data-zk="quality"' + b2b + '><p class="eyebrow">Качество обработки</p><hb-kv>' +
    ["Закрыта без контакта", "«Не выходит на связь» при малом числе попыток", "Без действий слишком долго", "Клиент писал, исполнитель не ответил", "Разговор без заметки и галок"]
      .map(function (name, i) { return fact(name, '<span data-zk-q="' + i + '">Нет</span>'); }).join("") +
    "</hb-kv></div>");

  /* 4а. п. 76, 77, 80: у стран «Написать», «Добавить проект», «Запросить статус»; комиссия только показывается */
  if (tree) {
    Array.prototype.forEach.call(tree.querySelectorAll("template"), function (t) {
      (function walk(root) {
        Array.prototype.forEach.call(root.querySelectorAll('hb-node[kind="country"][data-card="$"]'), function (n) {
          var first = n.querySelector("template, hb-node");
          n.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s" data-roles="admin rpo mpo mi" data-act="tab:' + p + '-closer">Написать</button>'), first);
        });
        Array.prototype.forEach.call(root.querySelectorAll('hb-node[kind="project"]'), function (n) {
          n.insertBefore(frag('<hb-badge slot="actions" tone="neutral">Добавил: клиент</hb-badge>'), n.querySelector("template, hb-node"));
        });
        Array.prototype.forEach.call(root.querySelectorAll("template"), function (x) { walk(x.content); });
      })(t.content);
    });
    var body = tree.querySelector("hb-disclose > div");
    if (body) {
      var at = ' slot="actions" type="button" class="btn btn--s" data-roles="admin rpo mpo mi" data-view="fin" ';
      body.parentNode.insertBefore(frag("<button" + at + 'data-open="zk-addprj">Добавить проект</button>'), body);
      body.parentNode.insertBefore(frag("<button" + at + 'data-act="log:$|status|message-circle|in|Запрошен статус|Партнёру отправлен запрос статуса; toast:Запрос статуса отправлен партнёру">Запросить статус</button>'), body);
      body.appendChild(frag('<p class="note">При добавлении страны или проекта комиссия по заявке может измениться, пересчёт проходит согласование.</p>'));
    }
  }
  var addprj = frag('<hb-modal id="zk-addprj" title="Добавить проект"><hb-select id="zk-prj" label="Проект" placeholder="Все проекты, без отбора по стране заявки" search required>' +
    ["Amberfold Estate · ОАЭ", "Dubai Marina Lantern · ОАЭ", "Marina Heights · ОАЭ", "Marina Sorrel · ОАЭ", "Seaside Residences · Таиланд", "Palm Shore Villas · Таиланд", "Costa Verde Homes · Испания"]
      .map(function (n) { return '<hb-option value="' + n + '">' + n + "</hb-option>"; }).join("") +
    '</hb-select><button slot="foot" type="button" class="btn btn--acc" data-act="need:#zk-prj; log:$|project|plus|in|Добавлен проект|{#zk-prj}. Housebook added a new project to the application.; close; toast:Проект добавлен, клиенту и партнёру ушло сообщение">Добавить</button></hb-modal>');

  var money = frag('<section class="panel" data-roles="admin fin rpo" data-zk="money" data-card-group="more" data-show-if="$.sourcer; $.sourcer!=-; $.status=booking,deal,won"><hb-disclose summary="Комиссия по заявке"><div class="stack stack--s"><hb-kv>' +
    fact("Доля агента", "По типу заявки") + fact("Статус расчёта", "На согласовании") + fact("Сумма", "Не рассчитана") + fact("Примечание", "Пересчитывается после смены типа заявки") +
    '</hb-kv><div class="row--gap"><button type="button" class="btn btn--s" data-act="toast:Оспаривание комиссии появится позже">Оспорить</button></div></div></hb-disclose></section>');

  var deal = frag('<section class="panel" data-roles="admin fin rpo mpo mi" data-zk="deal" data-card-group="more" data-show-if="$.status=booking,deal,won"><hb-disclose summary="Бронирование и SPA" open><div class="stack stack--s"><hb-kv>' +
    ["Agreed to Paid Booking", "Booking Agreement Signed", "Booking Payment Completed", "Booking Registration", "SPA", "SPA подписан", "Первый платёж по SPA выполнен", "Сделка полностью оплачена"]
      .map(function (n, i) { return fact(n, '<span data-zk-spa="' + i + '">Нет</span>'); }).join("") +
    '</hb-kv><p class="note">Статусы отмечает локальный партнёр в своём кабинете, документы остаются там и в Bitrix.</p></div></hb-disclose></section>');


  /* ---------- «как на проде» (решение владельца 30.12) поверх порядка с рисунков Ирины ---------- */
  var pf = p, cs = p === "cs", stF = cs ? "step" : "status";
  var openSt = "new,qualification,contact,in-work,selection,showing,booking,deal,spa,paused,unclassified";
  function ic(n) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  var headEl = card.querySelector("hb-card-head"), menu = headEl && headEl.querySelector("hb-menu");

  /* меню «Действия» словами прода */
  if (menu) {
    var old = {}, dels = [];
    Array.prototype.slice.call(menu.querySelectorAll("hb-item")).forEach(function (i) { old[i.textContent.trim()] = i; if (i.textContent.trim() === "Удалить заявку") dels.push(i); i.remove(); });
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
    item("Передать в оркестратор", "bot", { "data-roles": "admin rpo mpo", "data-view": "fin", "data-show-if": "$.orc!=1; $." + stF + "!=won,lost,spam", open: "zk-orc" });
    item("Открыть в оркестраторе", "bot", { "data-roles": "admin rpo", "data-show-if": "$.orc=1", "data-act": "go:92-zayavki-orchestrator.html?zadacha={$.orcTask}" });
    item("Открыть в «Клиентах»", "user", { "data-act": "go:25-zayavki-card-client.html?card={$.client}" });
    ["Написать агенту", "Написать партнёру", "Партнёр принял", "Партнёр отказался", "Не ответил за 15 минут"].forEach(function (n) { if (old[n]) menu.appendChild(old[n]); });
    /* на проде одиночных «…» у блоков карточки нет: их действия переезжают в «Действия» вместе с условиями показа блока */
    Array.prototype.forEach.call(grid.querySelectorAll('hb-menu[aria-label^="Действия блока"]'), function (m) {
      Array.prototype.slice.call(m.querySelectorAll("hb-item")).forEach(function (i) {
        ["data-roles", "data-view", "data-show-if"].forEach(function (a) { if (m.hasAttribute(a) && !i.hasAttribute(a)) i.setAttribute(a, m.getAttribute(a)); });
        menu.appendChild(i);
      });
      m.remove();
    });
    dels.forEach(function (i) { menu.appendChild(i); });
    menu.removeAttribute("icon-only");
    menu.setAttribute("label", "Действия");
    menu.setAttribute("icon", "ellipsis");
  }

  /* шапка: телефон и связь, строка заявки, справа главные кнопки; имя и статус в заголовке */
  var idCopy = function (key, what) { return ' <button type="button" class="btn btn--icon btn--quiet btn--s" aria-label="Скопировать ' + what + '" title="Скопировать" data-zk-id="' + key + '" data-rid-copy="">' + ic("copy") + "</button>"; };
  var bar = frag('<header class="zk-top" data-zk="top" data-roles="admin fin rpo mpo mi"><div class="stack stack--s"><div class="row--gap">' +
    '<span><b>' + f("client.phone") + '</b> <button type="button" class="btn btn--icon btn--quiet btn--s" aria-label="Скопировать телефон" data-act="toast:Телефон скопирован">' + ic("copy") + "</button></span>" +
    '<a class="more" href="#" data-act="toast:Звонок на телефон клиента">Позвонить</a>' +
    '<a class="more" href="#" data-act="toast:Открывается WhatsApp клиента">WhatsApp</a>' +
    '<a class="more" href="#" data-act="toast:Открывается Telegram клиента" data-show-if="$.client.tg; $.client.tg!=-">' + f("client.tg") + "</a>" +
    '<a class="more" href="#" data-act="toast:Открывается письмо клиенту" data-show-if="$.client.email; $.client.email!=-">' + f("client.email") + "</a></div>" +
    '<p class="note">' + f(numField) + idCopy(numField, "номер заявки") + " · создана <span data-zk-made></span> · " + f("source") + "</p></div>" +
    '<div class="row--gap zk-acts" data-zk-acts><button type="button" class="btn btn--acc" data-roles="admin rpo mpo mi" data-act="tab:' + pf + '-client">' + ic("send") + "Написать</button></div></header>"); /* «Сменить статус» и «Вернуть в работу», как на проде, только в «Действиях» */
  if (menu) bar.querySelector("[data-zk-acts]").appendChild(menu);

  /* «Сейчас»: одна фраза и одна кнопка по состоянию, какие именно - решает paintNow() */
  var nowBtn = function (key, label, attrs) { return '<button type="button" class="btn btn--acc" data-zk-b="' + key + '" ' + attrs + " hidden>" + label + "</button>"; };
  var now = frag('<section class="nstep nstep--warn zk-now" data-zk="now">' + ic("clock") + '<p class="nstep__l">Сейчас</p><p class="nstep__t" data-zk-say></p><div class="nstep__act row--gap" data-roles="admin rpo mpo mi" data-view="fin">' +
    nowBtn("take", "Взять в квалификацию", 'data-open="m-take"') + nowBtn("land", "Добавить страну", 'data-open="m-countries"') +
    nowBtn("kid", "Назначить партнёра", 'data-card=""') + nowBtn("assign", "Назначить партнёра", 'data-open="' + (cs ? "cs-pick" : "m-transfer") + '"') +
    nowBtn("confirm", "Подтвердить и передать партнёру", 'data-open="zk-confirm"') + nowBtn("unspam", "Вернуть из спама", 'data-open="' + (cs ? "cs-unspam" : "m-unspam") + '"') + nowBtn("reopen", "Вернуть в работу", 'data-open="hbr-reopen"') +
    nowBtn("done", "Сделано, дальше", 'data-open="card-done"') +
    nowBtn("ask", "Запросить статус", 'data-open="' + (cs ? "cs-status-req" : "m-status-ask") + '"') + "</div></section>");

  /* «Передать в оркестратор» (просьба Дарьи от 29.12): заявка встаёт задачей первого касания, клиенту ничего не уходит без одобрения */
  var orcModal = frag('<hb-modal id="zk-orc" title="Передать в оркестратор" size="m" stack><p>На странице «Оркестратор» появится задача первого сообщения клиенту.</p>' +
    '<p class="note">Клиенту ничего не уйдёт, пока текст не одобрят.</p><p class="note" data-zk-orc-full hidden>Сначала разберите уже переданные заявки: свободных мест в очереди макета нет.</p>' +
    '<button slot="foot" type="button" class="btn" data-hb-close>Отмена</button><button slot="foot" type="submit" class="btn btn--acc">Передать</button></hb-modal>');
  card.parentNode.appendChild(orcModal);
  var PLACE = { "ОАЭ": "в ОАЭ", "Таиланд": "в Таиланде", "Испания": "в Испании", "Турция": "в Турции", "Кипр": "на Кипре", "Грузия": "в Грузии", "Индонезия": "в Индонезии" };
  function orcAct() {
    var L = window.HBLive, box = document.getElementById("zk-orc"), ent = box && box.getAttribute("data-live-ctx") || CARD_ENT();
    if (!L || !box) return;
    var slot = ["orc:n1", "orc:n2", "orc:n3", "orc:n4"].filter(function (x) { return L.get(x, "exists") === "0"; })[0];
    var full = box.querySelector("[data-zk-orc-full]"), ok = box.querySelector('button[type="submit"]');
    if (full) full.hidden = !!slot;
    if (ok) ok.disabled = !slot;
    var land = String(ent && L.get(ent, "country") || "").split(",")[0].trim();
    if (!slot) return;
    var act = "undo; " + [["name", "{$.client.name}"], ["phone", "{$.client.phone}"], ["deal", "{$." + numField + "}"], ["country", PLACE[land] ? land : "не указана"], ["place", PLACE[land] || "за рубежом"], ["owner", "{$.owner:raw}"], ["status", "dry_run"], ["tpl", "a02r"], ["exists", "1"]]
      .map(function (x) { return slot + "." + x[0] + "=" + x[1]; }).join("; ") +
      "; $.orc=1; $.orcTask=" + slot.slice(4) + "; log:$|status|send|in|Передана в оркестратор|Задача первого сообщения ждёт одобрения; toast:Задача ждёт одобрения; close";
    if (box.getAttribute("data-act") !== act) box.setAttribute("data-act", act);
  }
  function CARD_ENT() { return window.HBMock && window.HBMock.card || new URLSearchParams(location.search).get("card") || ""; }
  document.addEventListener("hb-live-applied", orcAct);
  document.addEventListener("hb-live-ready", orcAct);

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
      confirmBox = steps;
    }
    var sort = body.querySelector("#" + pf + "-type");
    if (sort) sort.closest(".stack").remove();
    var inner = body.firstElementChild;
    if (cs && inner) {
      var rest = Array.prototype.slice.call(inner.children).filter(function (x) { return x.querySelector(".eyebrow") && /Партнёр и принятие/.test(x.querySelector(".eyebrow").textContent); });
      if (rest.length) {
        dealBox = frag('<div class="stack stack--s" data-zk="partner" data-roles="admin rpo mpo mi" data-view="fin"></div>');
        rest.forEach(function (x) { dealBox.appendChild(x); });
      }
    }
    var mode = body.querySelector("#" + pf + "-mode");
    if (mode) { mode.setAttribute("label", "Режим связи"); var fld = mode.closest("hb-field"); if (fld) fld.setAttribute("label", "Режим связи"); }
    Array.prototype.forEach.call(body.querySelectorAll("#rq-owner"), function (x) { (x.closest("hb-field") || x).remove(); });
    Array.prototype.forEach.call(body.querySelectorAll("hb-info-tip"), function (x) { x.remove(); });
    Array.prototype.forEach.call(body.querySelectorAll("p.note"), function (x) { if (/Ответственный не назначается/.test(x.textContent)) x.remove(); });
    body.appendChild(frag('<hb-select id="' + pf + '-owner" label="Ответственный" placeholder="Выберите сотрудника" data-roles="admin rpo mpo mi" data-view="fin" data-f="$.owner">' +
      ["Анна Петрова", "Дмитрий Орлов", "Елена Ким", "Илья Волков", "Сергей Ким"].map(function (n) { return '<hb-option value="' + n + '">' + n + "</hb-option>"; }).join("") + "</hb-select>"));
    var act = "chg:#" + pf + "-mode,mode|log:$|status|check|in|Режим связи изменён|Режим: {#" + pf + "-mode:label}\\; toast:Режим связи сохранён; " +
      "chg:#" + pf + "-owner,owner|log:$|status|check|in|Ответственный изменён|Ответственный: {#" + pf + "-owner}\\; toast:Ответственный сохранён; $.owner=#" + pf + "-owner; " + "$.mode=#" + pf + "-mode";
    var care = frag('<div class="zk-care"></div>');
    body.appendChild(care);
    care.appendChild(body.querySelector("#" + pf + "-owner"));
    care.appendChild(frag('<div class="row--gap" data-zk-save><button type="button" class="btn btn--acc btn--s" data-roles="admin rpo mpo mi" data-view="fin" data-act="' + act + '">Сохранить</button></div>'));
    body.appendChild(frag('<hb-kv>' +
      fact("Партнёр", cs ? f("partner.name", "text", "не назначен") : '<span data-show-if="$.partner; $.partner!=-">' + f("partner.name") + '</span><span data-hide-if="$.partner">не назначен</span>', ' data-show-if="$.id!=0"') +
      fact("Агент видит", "<span data-zk-word></span>", b2b) +
      fact("Взял", f("owner"), ' data-show-if="$.owner; $.owner!=-"') + "</hb-kv>"));
  }

  /* «Запрос клиента»: параметры, «Контакты и связь», «Агент и условия», последним «Агент» */
  if (client) {
    var cbody = client.querySelector("hb-disclose > div");
    client.querySelector("hb-disclose").setAttribute("summary", "Запрос клиента");
    var cwf = cbody.querySelector("#" + pf + "-cw"); cwf = cwf && cwf.closest("hb-field");
    if (cwf) {
      cwf.parentNode.insertBefore(frag('<h3 class="zk-sub" data-roles="admin rpo mpo mi" data-view="fin">Контакты и связь</h3>'), cwf);
      var terms = frag('<div class="stack stack--s" data-zk="terms"><h3 class="zk-sub">Агент и условия</h3></div>');
      var said = cbody.querySelector('hb-fact[label="Комментарий агента"]');
      if (said) { var kv = document.createElement("hb-kv"); kv.appendChild(said); terms.appendChild(kv); }
      var added = cwf.nextElementSibling;
      cwf.parentNode.insertBefore(terms, cwf.nextSibling);
      if (added) {
        var more = frag('<hb-disclose summary="Дополнение от агента" data-roles="admin fin rpo mpo mi" data-show-if="$.addAt; $.addAt!=-"></hb-disclose>'), title = added.querySelector(".eyebrow");
        if (title) title.remove();
        more.appendChild(added); terms.appendChild(more);
      }
    }
    cbody.appendChild(frag('<div class="stack stack--s" data-zk="agent" data-roles="admin fin rpo mpo mi" data-show-if="$.sourcer; $.sourcer!=-"><h3 class="zk-sub">Агент</h3><hb-kv>' +
      fact("Имя", '<a href="37-agenty-list.html" data-roles="admin rpo mpo mi">' + f("sourcer.name") + '</a><span data-hb-except="admin rpo mpo mi">' + f("sourcer.name") + "</span>") +
      fact("Компания", f("sourcer.company")) + fact("Телефон", f("sourcer.phone"), ' data-roles="admin rpo mpo mi"') + fact("Telegram", f("sourcer.tg"), ' data-roles="admin rpo mpo mi"') + "</hb-kv></div>"));
  }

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
  if (na) {
    na.setAttribute("label", "Новый комментарий");
    na.setAttribute("rows", "1");
    var line = frag('<div class="zk-line"></div>'), acts = na.nextElementSibling;
    na.parentNode.insertBefore(line, na);
    line.appendChild(na);
    if (acts) line.appendChild(acts);
  }
  Array.prototype.forEach.call(comments.querySelectorAll("button"), function (b) { if (b.textContent.trim() === "Отправить") b.textContent = "Добавить комментарий"; });
  comments.insertBefore(frag('<div class="stack stack--s" data-zk="forpartner" data-roles="admin rpo mpo mi" data-view="fin"><h3 class="zk-sub">Комментарий для партнёра</h3><div class="zk-line"><hb-textarea id="zk-closer-note" label="Текст для партнёра" rows="1"></hb-textarea>' +
    '<div class="row--gap"><button type="button" class="btn btn--s" data-act="need:#zk-closer-note; $.closerNote=#zk-closer-note; clear:#zk-closer-note; toast:Комментарий для партнёра сохранён">Сохранить для партнёра</button></div></div>' +
    '<p class="note" data-show-if="$.closerNote; $.closerNote!=-">Сейчас партнёр видит: ' + f("closerNote") + '</p><p class="note" data-hide-if="$.closerNote">Партнёру ничего не написано.</p></div>'), comments.querySelector('[data-zk="log"]').closest("hb-disclose"));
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
    if (clp) clp.insertBefore(frag('<div class="row--gap" data-roles="admin rpo mpo mi"><button type="button" class="btn btn--s" data-act="go:25-zayavki-card-client.html?card={$.client}">Досье клиента</button><span class="note">Вся переписка клиента, в том числе WhatsApp.</span></div>'), clp.firstChild);
    [["sourcer", "агента"], ["closer", "партнёра"]].forEach(function (w) {
      var box = chat.querySelector("#" + pf + "-" + w[0]);
      if (box) box.appendChild(frag('<p class="note">Уйдёт в кабинет ' + w[1] + " от имени отдела партнёров.</p>"));
    });
    Array.prototype.forEach.call(chat.querySelectorAll("hb-thread[empty]"), function (t) { t.setAttribute("empty", "Переписки по этой заявке нет."); });
  }

  /* свёрнутые блоки и подвал */
  function closed(title, inner, attrs) { return frag('<section class="panel" data-zk="more" data-card-group="more"' + (attrs || "") + '><hb-disclose summary="' + title + '"><div class="stack stack--s">' + inner + "</div></hb-disclose></section>"); }
  function shut(sec, title) { var d = sec && sec.querySelector("hb-disclose"); if (d) { d.setAttribute("summary", title); d.removeAttribute("open"); } return d && d.querySelector(":scope > div"); }
  var srcBody = shut(src, "Источник и реклама"), scoreBody = shut(score, "Качество и балл");
  if (score) score.removeAttribute("data-show-if");
  if (scoreBody) [heat, quality].forEach(function (x) { scoreBody.appendChild(x); });
  var others = closed("Другие заявки клиента", '<template data-repeat="req|client={$.client} & rid!={$.' + (cs ? "parent." : "") + 'rid}"><p><a class="more" href="22-zayavki-card-request.html" data-card="$">{$.placeTitle} · {$.hb}</a></p></template><p class="note"><a href="25-zayavki-card-client.html">Все заявки клиента</a></p><hb-kv>' +
    fact("Родительская заявка", '<a href="22-zayavki-card-request.html" data-card="$.parent"><span data-show-if="$.parent.hb">' + f("parent.hb") + '</span><span data-hide-if="$.parent.hb">' + f("parent.number") + "</span></a>", ' data-show-if="$.parent; $.parent!=-"') + "</hb-kv>", " data-zk-others");
  var bx = closed("Обработка и Bitrix", "<hb-kv>" + fact("ID в Bitrix", '<a href="#" data-act="toast:Открывается сделка в Bitrix24">' + f("bitrix") + "</a>") +
    fact("Platform Opportunity ID", f("po") + copy("Номер")) + "</hb-kv>");
  var bxBody = bx.querySelector("hb-disclose > div");
  [confirmBox, dealBox].forEach(function (x) { if (x) bxBody.appendChild(x); });
  var closerKids = closer && closer.querySelector("hb-disclose > div");
  if (closerKids) {
    var pn = frag('<div class="stack stack--s" data-zk="closer" data-roles="admin fin rpo mpo mi" data-show-if="' + closer.getAttribute("data-show-if") + '"><p class="eyebrow">Локальный партнёр: о клиенте и по этапам</p></div>');
    pn.appendChild(closerKids); bxBody.appendChild(pn); closer.remove();
  }
  var top = card.querySelector("[data-card-top]");
  if (top) bxBody.appendChild(top);
  var consent = closed("Согласие и подписки", "<hb-kv>" + fact("Согласие на обработку", "Получено") + fact("Подписка на рассылку", "Нет") + "</hb-kv>");
  var service = closed("Служебное", "<hb-kv>" + fact("Путь приёма", "intake:web_form") + fact("Проверка дублей при приёме", "выполнена") + "</hb-kv>");
  var foot = frag('<div class="stack stack--s" data-zk="foot"><p class="note" data-show-if="$.rid; $.rid!=-">ID: <code>' + f("rid") + "</code>" + idCopy("rid", "ID заявки") + '</p><p class="note"><span data-show-if="$.created; $.created!=-">Создана: ' + f("created") + '</span> <span data-show-if="$.lastAt; $.lastAt!=-">Обновлена: ' + f("lastAt") + "</span></p></div>");

  var nameModal = frag('<hb-modal id="zk-name" title="Изменить имя и почту" size="m" stack data-act="need:#zk-nm; $.client.name=#zk-nm; $.client.email=#zk-em; $.email=#zk-em; log:$|client|pencil|in|Изменены имя и почта|{#zk-nm}; toast:Сохранено">' +
    '<hb-field label="Имя" required><input class="input" id="zk-nm"></hb-field><hb-field label="Почта"><input class="input" id="zk-em" type="email"></hb-field>' +
    '<button slot="foot" type="button" class="btn" data-hb-close>Отмена</button><button slot="foot" type="submit" class="btn btn--acc">Изменить имя и почту</button></hb-modal>');

  /* п. 47: заявку агента до передачи партнёру подтверждает сотрудник Housebook */
  var confirmModal = frag('<hb-modal id="zk-confirm" title="Подтвердить и передать партнёру" size="m" stack><p class="note">Партнёр получит заявку и контакты клиента только после подтверждения.</p>' +
    '<hb-select id="zk-pt" label="Локальный партнёр" placeholder="Выберите партнёра" required>' + [["emirates-homes", "Emirates Homes LLC · ОАЭ"], ["siam-estate", "Siam Estate Co. · Таиланд"], ["costa-sol", "Costa Sol Partners · Испания"], ["antalya-prime", "Antalya Prime · Турция"], ["lisboa-homes", "Lisboa Homes · Португалия"]]
      .map(function (x) { return '<hb-option value="partner:' + x[0] + '">' + x[1] + "</hb-option>"; }).join("") +
    '</hb-select><button slot="foot" type="button" class="btn" data-hb-close>Отмена</button><button slot="foot" type="submit" class="btn btn--acc">Подтвердить и передать</button></hb-modal>');

  /* 5. порядок: шапка, «Сейчас», слева 40%, справа 60%; на телефоне один столбец по data-o (порядок сайта) */
  [[manage, "Ведение"], [client, "Запрос клиента"], [tree, "Страны и партнёры"]].forEach(function (x) {
    var sec = x[0], d = sec && sec.querySelector("hb-disclose");
    if (!d) return;
    var panel = frag('<hb-panel title="' + x[1] + '"></hb-panel>');
    while (d.firstChild) panel.appendChild(d.firstChild);
    sec.replaceChild(panel, d);
    sec.classList.remove("panel");
  });
  /* отсутствующее поле не показывается */
  [src, score, client].forEach(function (sec) { if (sec) Array.prototype.forEach.call(sec.querySelectorAll("hb-fact[data-f]"), factShown); });
  function factShown(x) { var k = x.getAttribute("data-f"); if (!x.hasAttribute("data-show-if")) x.setAttribute("data-show-if", k + "; " + k + "!=-"); }
  function column(cls, list) {
    var col = frag('<div class="' + cls + '"></div>');
    list.forEach(function (x) { if (!x[1]) return; var w = frag('<div data-o="' + x[0] + '"></div>'); w.appendChild(x[1]); col.appendChild(w); });
    return col;
  }
  var folded = frag('<div class="stack stack--s"></div>');
  if (deal) deal.querySelector("hb-disclose").removeAttribute("open");
  /* чего на проде нет («Бронирование и SPA», «Комиссия»), стоит свёрнутым ниже «Служебного» */
  [src, others, score, bx, consent, service, deal, money].forEach(function (x) { if (x) folded.appendChild(x); });
  var box = frag('<div class="zk-card"></div>'), cols = frag('<div class="zk-grid"></div>');
  cols.appendChild(column("zk-col", [[3, client], [4, tree], [5, manage], [6, folded], [6, foot]]));
  cols.appendChild(column("zk-col", [[1, chat], [2, comments], [7, history]]));
  [bar, now, cols, addprj, stModal, nameModal, confirmModal].forEach(function (x) { box.appendChild(x); });
  grid.parentElement.insertBefore(box, grid);
  grid.remove();
  /* в заголовке имя клиента, над ним «Заявка · B2C/B2B», рядом статус тем же словом, что в списке */
  var hd = card.querySelector("hb-card-head");
  if (hd) { hd.setAttribute("data-f-title", "{$.client.name}"); hd.setAttribute("data-f-sub", "Заявка · {$.tkind}"); hd.setAttribute("eyebrow", "Заявка"); }

  function get(ent, key) { var v = window.HBLive.get(ent, key); return v === "-" || v == null ? "" : String(v); }
  function paintNow() {
    var L = window.HBLive, say = card.querySelector("[data-zk-say]");
    if (!L || !L._t || !say) return;
    var e = card.getAttribute("data-ent"), st = get(e, "status"), land = get(e, "country"), next = get(e, "nextText"), at = get(e, "nextAt"), text = "", btn = "", kid = "";
    var open = !/^(lost|spam|won|deal|booking)$/.test(st);
    var unconfirmed = get(e, "agentWait") === "1";
    var then = next ? next + (at ? ", до " + at : "") + "." : "", noLand = !cs && /^(не выбрана|без страны)?$/.test(land);
    if (!cs) Object.keys(window.HBLIVE_DATA.seed).forEach(function (k) {
      if (!kid && k.indexOf("app:") === 0 && get(k, "parent") === e && get(k, "exists") !== "0" && !get(k, "partner") && !/^(lost|spam|won|deal)$/.test(get(k, "status"))) kid = k;
    });
    var dlg = document.getElementById("zk-confirm");
    if (dlg && unconfirmed) {
      var to = kid || e;
      dlg.setAttribute("data-act", "need:#zk-pt; $.confirmed=1; " + (to === e ? "$" : to) + ".partner=#zk-pt; " + (to === e && !cs ? "$.hasCloser=1; " : "") + "log:$|status|check|in|Заявка подтверждена и передана|Подтвердил сотрудник Housebook, партнёр: {#zk-pt:label}; close; toast:Заявка подтверждена и передана партнёру");
    }
    Array.prototype.forEach.call(card.querySelectorAll(".hbmenu__i, [role=menuitem]"), function (i) { if (i.textContent.trim() === "Назначить партнёра") (i.closest("li") || i).hidden = unconfirmed; });
    if (unconfirmed && st !== "spam") { text = "Партнёру не передана: заявку агента подтверждает сотрудник Housebook."; btn = "confirm"; }
    else if (st === "spam") { text = "Заявка в спаме, работать по ней не нужно."; btn = "unspam"; }
    else if (st === "lost") { text = "Заявка закрыта как потеря."; btn = "reopen"; }
    else if (st === "won") text = "Покупка закрыта.";
    else if (!cs && get(e, "uword") === "new") { text = "Заявка не взята в квалификацию. Ход за нами."; btn = "take"; }
    else if (noLand) { text = "Страна не указана: уточните её у клиента. " + (then || "Ход за нами."); btn = "land"; }
    else if (cs && !get(e, "partner")) { text = land + ": партнёр не назначен. Ход за нами."; btn = "assign"; }
    else if (kid) { text = get(kid, "country").split(",")[0] + ": партнёр не назначен. Ход за нами."; btn = "kid"; }
    else if (then) { text = then; btn = "done"; }
    else if (cs) { text = land.split(",")[0] + ": заявку ведёт партнёр, ход за ним."; btn = "ask"; }
    say.closest("[data-zk=now]").hidden = !text;
    if (say.textContent !== text) say.textContent = text;
    Array.prototype.forEach.call(card.querySelectorAll("[data-zk-b]"), function (b) {
      b.hidden = b.getAttribute("data-zk-b") !== btn;
      if (kid && b.getAttribute("data-zk-b") === "kid") b.setAttribute("data-card", kid);
    });
    Array.prototype.forEach.call(card.querySelectorAll("[data-zk-id]"), function (b) { b.setAttribute("data-rid-copy", get(e, b.getAttribute("data-zk-id"))); });
    var made = card.querySelector("[data-zk-made]"), madeText = get(e, "created").replace(/\.\d{4}/, "") || "-";
    if (made && made.textContent !== madeText) made.textContent = madeText;
    var first = card.querySelector("[data-zk-first]");
    if (first) first.textContent = get(e, "firstIn") && get(e, "firstIn") !== "-" ? get(e, "firstIn") : "ещё не было";
    var badge = card.querySelector("[data-card-head] .tbar__end > .badge");
    Array.prototype.forEach.call(card.querySelectorAll("[data-zk-word]"), function (x) { if (badge && x.textContent !== badge.textContent) x.textContent = badge.textContent; });
    var terms = card.querySelector("[data-zk=terms]");
    if (terms) terms.hidden = !get(e, "sourcer") || !(get(e, "agentComment") || get(e, "addAt"));
    if (score) score.hidden = get(e, "hasInfo") !== "1" && !get(e, "sourcer");
  }
  /* п. 132: сообщения с привязанного второго номера видны в переписке с клиентом */
  function paintSecond() {
    var num = window.HBLive && window.HBLive._t && get(card.getAttribute("data-ent"), "phone2");
    Array.prototype.forEach.call(document.querySelectorAll("#" + pf + "-client .thread"), function (thread) {
      var was = thread.querySelector("[data-zk-phone2]");
      if (was && was.getAttribute("data-zk-phone2") === num) return;
      if (was) was.remove();
      if (!num) return;
      var empty = thread.querySelector(":scope > .empty"); if (empty) empty.hidden = true;
      thread.appendChild(frag('<div class="bub bub--last" data-zk-phone2="' + window.HB.esc(num) + '"><p class="bub__who">Клиент, второй номер ' + window.HB.esc(num) + '</p><div class="md"><p>Это мой второй номер, пишите и сюда.</p></div><div class="bub__f"><time>сейчас</time></div></div>'));
      thread.scrollTop = thread.scrollHeight;
    });
  }
  document.addEventListener("hb-live-ready", function () { setTimeout(paintSecond, 150); });
  document.addEventListener("hb-live-applied", paintSecond);
  document.addEventListener("hb-live-ready", function () { setTimeout(paintNow, 100); });
  document.addEventListener("hb-live-applied", paintNow);

  /* флаги качества из данных демо: у этой заявки и её стран */
  var FLAG = { nocontact: 0, fewtries: 1, idle: 2 };
  /* п. 142: что из бронирования и SPA партнёр уже отметил, по статусу заявки */
  var DONE = { booking: 3, deal: 6, won: 8 };
  function paintDeal() {
    var n = window.HBLive && window.HBLive._t ? DONE[get(card.getAttribute("data-ent"), "status")] || 0 : 0;
    Array.prototype.forEach.call(document.querySelectorAll("[data-zk-spa]"), function (el) {
      var text = +el.getAttribute("data-zk-spa") < n ? "Да" : "Нет";
      if (el.textContent !== text) el.textContent = text;
    });
  }
  document.addEventListener("hb-live-ready", function () { setTimeout(paintDeal, 100); });
  document.addEventListener("hb-live-applied", paintDeal);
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
