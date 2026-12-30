/* Данные демо раздела Переписки и карточек заявки (страницы 20-29): HBLiveDefine({types, seed}).
   Загружается из mock.js после live-data.js и live-data-zayavki.js, только в режиме «Обычная админка».

   Свои типы сущностей:
     dlg:d1..d8, dlg:a5     диалоги с агентами (страницы 26 и 28; поля state, owner, human, unread, bound)
     cls:c1..c7             клиентские сессии (27)
     orph:p1,p2,r1,r2       переписки без хозяина (29)
     bk:HB-30199 ...        брони (20)
     deal:HB-30202 ...      сделки (21)
     lnk:rq_u9a11 ...       заявки, которые можно связать с клиентом (25)
     thr:...                ленты переписки карточек (24), на них держатся отправленные сообщения
   Общие сущности заявок (app, req, prj, client, agent, partner) описаны в live-data-zayavki.js. Здесь к ним дописаны только
   свои поля (глубокое слияние): step, contactWith, share, pauseUntil, pauseReason, pausedFrom, addComment, addBudget, addTerm,
   email, tg, interests, а также заявки, которых там нет (app:HB-30170, строки-заготовки новых стран и проекта). */
(function () {
  var staff = {
    "-": { label: "Не назначен", tone: "neutral" },
    "Анна Петрова": { label: "Анна Петрова", tone: "neutral" },
    "Илья Волков": { label: "Илья Волков", tone: "neutral" },
    "Сергей Ким": { label: "Сергей Ким", tone: "neutral" }
  };
  var flag01 = function (on, off) { return { values: { "0": { label: off || "-", tone: "neutral" }, "1": on } }; };

  /* Шаги блока статуса карточки 23 (в списках статус хранится отдельно полем status) */
  var step = { values: {
    "new": { label: "Новая", status: "new" },
    contact: { label: "Установление контакта", status: "qualification" },
    selection: { label: "Подбор", status: "selection" },
    showing: { label: "Показ", status: "showing" },
    booking: { label: "Бронь", status: "booking" },
    spa: { label: "Договор SPA", status: "deal" },
    won: { label: "Покупка закрыта", status: "won" },
    paused: { label: "Пауза", status: "paused" },
    lost: { label: "Потеряна", status: "lost" },
    spam: { label: "Спам", status: "spam" }
  } };
  var contactWith = { values: { client: { label: "Client", tone: "neutral" }, agent: { label: "Agent", tone: "neutral" } } };
  var share = { values: { "30": { label: "Доля 30%", tone: "neutral" }, "35": { label: "Доля 35%", tone: "neutral" }, "40": { label: "Доля 40%", tone: "neutral" } } };
  var extraFields = { step: step, contactWith: contactWith, share: share };
  var contractReasons = { values: {
    rechoice: { label: "Перевыбор юнита", tone: "err" },
    termination: { label: "Расторжение", tone: "err" },
    terms: { label: "Не договорились по условиям договора", tone: "err" },
    "dup-contract": { label: "Повторное обращение, дубль заявки", tone: "err" },
    "no-lot": { label: "Нет подходящего лота", tone: "err" },
    "dq-nolead": { label: "Клиент не оставлял заявку", tone: "err" },
    "dq-irrelevant": { label: "Нерелевантный запрос", tone: "err" }
  } };

  var extraPartners = { values: {
    "partner:costa-prime": { label: "Costa Prime", tone: "neutral" },
    "partner:marbella-select": { label: "Marbella Select", tone: "neutral" },
    "partner:lisboa-prime": { label: "Lisboa Prime Lda", tone: "neutral" },
    "partner:athens-homes": { label: "Athens Homes", tone: "neutral" },
    "partner:algarve-invest": { label: "Algarve Invest", tone: "neutral" }
  } };

  HBLiveDefine({
    types: {
      app: { fields: { step: step, contactWith: contactWith, share: share, partner: extraPartners, lostReason: contractReasons } },
      req: { fields: { step: step, contactWith: contactWith, share: share, partner: extraPartners, lostReason: contractReasons } },
      prj: { fields: { step: step, contactWith: contactWith, share: share, partner: extraPartners, lostReason: contractReasons } },
      client: { fields: { dup: { values: { "1": { label: "Дубль", tone: "warn" }, "0": { label: "-", tone: "neutral" } } } } },

      /* Диалог с агентом (26, 28) */
      dlg: { fields: {
        state: { values: {
          waiting: { label: "Ждёт ответа", tone: "warn" },
          work: { label: "В работе", tone: "neutral" },
          toclose: { label: "Можно завершить", tone: "neutral" },
          finished: { label: "Завершён", tone: "ok" },
          bitrix: { label: "Закрыт в Bitrix", tone: "neutral" },
          refused: { label: "Закрыт по отказу", tone: "neutral" },
          answered: { label: "Отвечено", tone: "ok" }
        } },
        owner: { values: staff },
        human: flag01({ label: "Позвали человека", tone: "err" }),
        unread: flag01({ label: "Непрочитано", tone: "ok" }),
        bound: flag01({ label: "Отнесена к клиенту", tone: "neutral" })
      } },
      /* Клиентская сессия по закрытой покупке (27) */
      cls: { fields: { state: { values: {
        waiting: { label: "Ждёт ответа", tone: "warn" },
        answered: { label: "Отвечено", tone: "ok" },
        buy: { label: "Покупка", status: "deal" },
        lost: { label: "Отказ", status: "lost" },
        other: { label: "Иное", tone: "neutral" }
      } } } },
      /* Переписка без хозяина (29) */
      orph: { fields: { bound: { values: {
        "0": { label: "Без хозяина", tone: "err" },
        "1": { label: "Отнесена", tone: "ok" }
      } } } },
      ornote: { fields: {} },
      /* Бронь (20) */
      bk: { fields: {
        state: { values: {
          active: { label: "Бронь", status: "booking" },
          cancelled: { label: "Бронь отменена", status: "lost" }
        } },
        contract: { values: {
          draft: { label: "Черновик", tone: "neutral" },
          spa: { label: "Договор SPA", tone: "ok" },
          deal: { label: "Покупка", tone: "ok" },
          lost: { label: "Отказ", tone: "err" }
        } },
        viewing: { values: { done: { label: "Показ состоялся", tone: "ok" }, cancel: { label: "Показ отменён", tone: "warn" } } },
        expiring: flag01({ label: "Истекает", tone: "warn" }),
        noterm: flag01({ label: "Без срока", tone: "neutral" })
      } },
      /* Сделка (21) */
      deal: { fields: {
        state: { values: {
          active: { label: "Покупка", tone: "ok" },
          paid: { label: "Оплачена полностью", tone: "ok" },
          closed: { label: "Покупка закрыта", tone: "ok" },
          refused: { label: "Отказ", tone: "err" }
        } },
        contract: { values: {
          spa: { label: "Договор SPA", tone: "ok" },
          deal: { label: "Покупка", tone: "ok" },
          lost: { label: "Отказ", tone: "err" }
        } },
        viewing: { values: { done: { label: "Показ состоялся", tone: "ok" }, cancel: { label: "Показ отменён", tone: "warn" }, none: { label: "-", tone: "neutral" } } },
        suff: { values: { "1": { label: "Да", tone: "ok" }, "0": { label: "Нет", tone: "warn" } } },
        nodocs: flag01({ label: "Нет документов", tone: "warn" })
      } },
      lnk: { fields: {} },
      thr: { fields: {} }
    },

    seed: {
      /* ===== 26 и 28: диалоги с агентами ===== */
      "dlg:d1": { lastAt: "14.12.2026 10:42", key: "d1", company: "Prime Realty", channels: "WhatsApp, Telegram, Кабинет", msgs: "9", reqText: "ОАЭ, Таиланд, Испания · 58210", state: "waiting", owner: "Анна Петрова", human: "1", unread: "1", bound: "0", title: "Ирина Соколова", sub: "Prime Realty · HB-30141", lastWho: "Ответил Анна Петрова", lastWhen: "вчера, 09:40", comment: "Агент ждёт подтверждения показа от партнёра." },
      "dlg:d2": { lastAt: "14.12.2026 10:15", key: "d2", company: "Alma Invest", channels: "Telegram", msgs: "2", reqText: "Заявка HB-30160", state: "waiting", owner: "-", human: "1", unread: "0", bound: "1", title: "Марат Алиев", sub: "Alma Invest · HB-30160", lastWho: "Комментарий Илья Волков", lastWhen: "вчера, 16:20", comment: "-" },
      "dlg:d3": { lastAt: "14.12.2026 09:58", key: "d3", company: "Номер без карточки", channels: "WhatsApp", msgs: "1", reqText: "Нет, номер без карточки", state: "waiting", owner: "-", human: "0", unread: "0", bound: "0", title: "+7 700 000 00 42", sub: "Номер без карточки", lastWho: "-", lastWhen: "-", comment: "-" },
      "dlg:d4": { lastAt: "13.12.2026 17:30", key: "d4", company: "Kim Estate", channels: "Кабинет, WhatsApp Additional", msgs: "2", reqText: "Заявка HB-30194", state: "work", owner: "Анна Петрова", human: "0", unread: "0", bound: "0", title: "Ольга Ким", sub: "Kim Estate · HB-30194", lastWho: "Взял в работу Сергей Ким", lastWhen: "вчера, 12:05", comment: "-" },
      "dlg:d5": { lastAt: "08.12.2026 12:00", key: "d5", company: "Orlov Estate", channels: "Кабинет", msgs: "2", reqText: "Заявка HB-30118", state: "toclose", owner: "-", human: "0", unread: "0", bound: "0", title: "Денис Орлов", sub: "Orlov Estate · HB-30118", lastWho: "Ответил Анна Петрова", lastWhen: "8 дек, 15:10", comment: "-" },
      "dlg:d6": { lastAt: "05.12.2026 11:20", key: "d6", company: "Orlov Estate", channels: "WhatsApp Additional", msgs: "1", reqText: "Заявка HB-30152, покупка закрыта", state: "finished", owner: "-", human: "0", unread: "0", bound: "0", title: "Денис Орлов", sub: "Orlov Estate · HB-30152", lastWho: "-", lastWhen: "-", comment: "-" },
      "dlg:d7": { lastAt: "03.12.2026 12:30", key: "d7", company: "Белов Недвижимость", channels: "Telegram", msgs: "2", reqText: "Заявка HB-30331, закрыта в Bitrix24", state: "bitrix", owner: "-", human: "0", unread: "0", bound: "0", title: "Артём Белов", sub: "Белов Недвижимость · HB-30331", lastWho: "-", lastWhen: "-", comment: "-" },
      "dlg:d8": { lastAt: "08.12.2026 16:05", key: "d8", company: "Prime Realty", channels: "Кабинет", msgs: "1", reqText: "Заявка HB-30119, отказ по заявке", state: "refused", owner: "-", human: "0", unread: "0", bound: "0", title: "Ирина Соколова", sub: "Prime Realty · HB-30119", lastWho: "-", lastWhen: "-", comment: "-" },
      "dlg:b2": { state: "toclose", owner: "-", human: "0", unread: "0", bound: "0", title: "Ольга Ким", sub: "Kim Estate", lastWho: "-", lastWhen: "-", comment: "-" },
      "dlg:b3": { state: "toclose", owner: "-", human: "0", unread: "0", bound: "0", title: "+7 700 000 00 17", sub: "Номер без карточки", lastWho: "-", lastWhen: "-", comment: "-" },
      "dlg:a5": { lastAt: "08.12.2026 15:10", key: "a5", state: "answered", owner: "-", human: "0", unread: "0", bound: "0", title: "Денис Орлов", sub: "Orlov Estate", lastWho: "Ответил Анна Петрова", lastWhen: "8 дек, 15:10", comment: "-" },

      /* ===== 27: клиентские сессии ===== */
      "cls:c1": { key: "c1", outcome: "Покупка", country: "ОАЭ", reqText: "Подбор страны HB-30141", phone: "+971 50 000 00 01", state: "waiting", title: "Андрей Морозов", sub: "HB-30141 · ОАЭ" },
      "cls:c2": { key: "c2", outcome: "Покупка", country: "Турция", reqText: "Подбор страны HB-30119", phone: "+90 530 000 00 02", state: "waiting", title: "Евгений Лебедев", sub: "HB-30119 · Турция" },
      "cls:c3": { key: "c3", outcome: "Покупка", country: "Таиланд", reqText: "Подбор страны HB-30088", phone: "+66 80 000 00 03", state: "waiting", title: "Бибигуль Ахметова", sub: "HB-30088 · Таиланд" },
      "cls:c4": { key: "c4", outcome: "Покупка", country: "Испания", reqText: "Подбор страны HB-30012", phone: "+34 600 00 00 04", state: "buy", title: "Виктор Исаев", sub: "HB-30012 · Испания" },
      "cls:c5": { key: "c5", outcome: "Отказ", country: "ОАЭ", reqText: "Подбор страны HB-29979", phone: "+971 50 000 00 05", state: "lost", title: "Диана Романова", sub: "HB-29979 · ОАЭ" },
      "cls:c6": { key: "c6", outcome: "Иное", country: "Кипр", reqText: "Подбор страны HB-29931", phone: "+357 99 00 00 06", state: "other", title: "Елена Петросян", sub: "HB-29931 · Кипр" },
      "cls:c7": { key: "c7", outcome: "Покупка", country: "Турция", reqText: "Подбор страны HB-29902", phone: "+90 530 000 00 07", state: "buy", title: "Жанар Ким", sub: "HB-29902 · Турция" },

      /* ===== 29: переписки без хозяина ===== */
      /* Сессии клиентов, которые появляются на 27, когда переписку без хозяина на 29 относят к клиенту */
      "cls:c8": { exists: "0", key: "c8", state: "waiting", outcome: "Привязана вручную", country: "-", reqText: "Переписка OL-5120", phone: "+971 50 000 00 01", title: "Переписка OL-5120", target: "Андрей Морозов", sub: "OL-5120" },
      "cls:c9": { exists: "0", key: "c9", state: "waiting", outcome: "Привязана вручную", country: "-", reqText: "Переписка WA-7702", phone: "без телефона", title: "Переписка WA-7702", target: "Андрей Морозов", sub: "WA-7702" },
      "cls:c10": { exists: "0", key: "c10", state: "waiting", outcome: "Привязана вручную", country: "-", reqText: "Переписка WA-7688", phone: "+971 55 000 00 06", title: "Переписка WA-7688", target: "Елизавета Тарасова", sub: "WA-7688" },
      "orph:p1": { bound: "0", channel: "partner", code: "WA-7731", basis: "Клиент не определён", wait: "9 дек, 11:20", replies: "6", line: "WhatsApp партнёров", phone: "+7 700 000 00 42", title: "Переписка WA-7731", sub: "Партнёрский канал" },
      "orph:p2": { bound: "0", channel: "partner", code: "WA-7702", basis: "По последней активности", wait: "10 дек, 15:05", replies: "3", line: "WhatsApp партнёров", phone: "без телефона", title: "Переписка WA-7702", sub: "Партнёрский канал" },
      "orph:r1": { bound: "0", channel: "rest", code: "OL-5120", basis: "Клиент не определён", wait: "8 дек, 09:10", replies: "9", line: "Открытая линия", phone: "+971 50 000 00 01", title: "Переписка OL-5120", sub: "Разбор переписки" },
      "orph:r2": { bound: "0", channel: "rest", code: "WA-7688", basis: "По последней активности", wait: "11 дек, 13:40", replies: "4", line: "WhatsApp", phone: "+971 55 000 00 06", title: "Переписка WA-7688", sub: "Разбор переписки" },
      "ui:orph": { view: "all" },
      "ornote:last": { done: "0", target: "HB-30141, Андрей Морозов" },

      /* ===== 20: брони (строки реестра) ===== */
      "bk:HB-30199": { cc: "ОАЭ", ptn: "Emirates Homes LLC", bdate: "03.12.2026", status: "booking", bkRow: "1", phase: "agreed", state: "active", contract: "draft", tag: "Agreed to Paid Booking", viewing: "done", expiring: "1", noterm: "0", title: "HB-30199", sub: "Николай Громов · Amberfold Estate" },
      "bk:HB-30144": { cc: "Испания", ptn: "Costa Homes", bdate: "05.12.2026", status: "booking", bkRow: "1", phase: "spa", state: "active", contract: "spa", tag: "SPA (Main Agreement)", viewing: "done", expiring: "0", noterm: "0", title: "HB-30144", sub: "Екатерина Мартынова · Marbella Heights" },
      "bk:HB-30288": { cc: "Турция", ptn: "Antalya Prime", bdate: "08.12.2026", status: "booking", bkRow: "1", phase: "paid", state: "active", contract: "draft", tag: "Booking Payment Completed", viewing: "done", expiring: "0", noterm: "0", title: "HB-30288", sub: "Денис Крылов · Aqua Residences" },
      "bk:HB-30310": { cc: "Португалия", ptn: "Lisboa Homes", bdate: "09.12.2026", status: "booking", bkRow: "1", phase: "agreed", state: "active", contract: "draft", tag: "Agreed to Paid Booking", viewing: "done", expiring: "0", noterm: "0", title: "HB-30310", sub: "Скрыто · Tejo Gardens" },
      "bk:HB-30153": { cc: "Таиланд", ptn: "Siam Estate Co.", bdate: "10.12.2026", status: "booking", bkRow: "1", phase: "signed", state: "active", contract: "draft", tag: "Booking Agreement Signed", viewing: "cancel", expiring: "1", noterm: "0", title: "HB-30153", sub: "Татьяна Белова · Blue Marina Phuket" },
      "bk:HB-30200": { cc: "ОАЭ", ptn: "Emirates Homes LLC", bdate: "11.12.2026", status: "booking", bkRow: "1", phase: "lost", state: "active", contract: "lost", tag: "отказ по договору", viewing: "done", expiring: "0", noterm: "0", title: "HB-30200", sub: "Роман Захаров · Creek Harbour Tower" },
      "bk:HB-30201": { cc: "Кипр", ptn: "Cyprus Prime", bdate: "11.12.2026", status: "booking", bkRow: "1", phase: "none", state: "active", contract: "draft", tag: "тег не задан", viewing: "done", expiring: "0", noterm: "1", title: "HB-30201", sub: "Станислав Ким · Limassol Bay" },
      "bk:HB-30162": { cc: "Турция", ptn: "Antalya Prime", bdate: "12.12.2026", status: "booking", bkRow: "1", phase: "spa", state: "active", contract: "spa", tag: "SPA (Main Agreement)", viewing: "done", expiring: "0", noterm: "0", title: "HB-30162", sub: "Оксана Лебедева · Konyaalti Sky" },

      /* ===== 21: сделки ===== */
      "deal:HB-30202": { cc: "ОАЭ", ptn: "Emirates Homes LLC", viewing: "done", spad: "03.12.2026", status: "deal", dealRow: "1", state: "active", contract: "spa", tag: "SPA Payment", suff: "1", nodocs: "0", fullTxt: "03.06.2027", reason: "-", reasonNote: "-", refusedAt: "-", title: "HB-30202", sub: "Платон Данилов · Amberfold Estate" },
      "deal:HB-30088": { cc: "Таиланд", ptn: "Siam Estate Co.", viewing: "done", spad: "28.11.2026", status: "deal", dealRow: "1", state: "paid", contract: "deal", tag: "покупка полностью оплачена", suff: "1", nodocs: "0", fullTxt: "Оплачена полностью", reason: "-", reasonNote: "-", refusedAt: "-", title: "HB-30088", sub: "Бибигуль Ахметова · Jasmine Views" },
      "deal:HB-29977": { cc: "Испания", ptn: "Costa Sol Partners", viewing: "done", spad: "20.11.2026", status: "deal", dealRow: "1", state: "active", contract: "spa", tag: "SPA (Main Agreement)", suff: "0", nodocs: "1", fullTxt: "20.05.2027", reason: "-", reasonNote: "-", refusedAt: "-", title: "HB-29977", sub: "Вадим Кузнецов · Marbella Hills" },
      "deal:HB-29850": { cc: "ОАЭ", ptn: "Emirates Homes LLC", viewing: "cancel", spad: "12.11.2026", status: "deal", dealRow: "1", state: "active", contract: "spa", tag: "SPA Payment", suff: "1", nodocs: "1", fullTxt: "12.02.2027", reason: "-", reasonNote: "-", refusedAt: "-", title: "HB-29850", sub: "Григорий Лебедев · Business Bay Tower" },
      "deal:HB-29702": { cc: "Турция", ptn: "Antalya Prime", viewing: "done", spad: "02.11.2026", status: "deal", dealRow: "1", state: "active", contract: "spa", tag: "SPA (Main Agreement)", suff: "0", nodocs: "1", fullTxt: "02.05.2027", reason: "-", reasonNote: "-", refusedAt: "-", title: "HB-29702", sub: "Диана Романова · Antalya Coast" },
      "deal:ref": { state: "refused", reason: "-" },
      "deal:HB-30112": { cc: "ОАЭ", ptn: "Emirates Homes LLC", viewing: "done", spad: "25.11.2026", status: "lost", dealRow: "1", state: "refused", contract: "lost", reason: "Перевыбор юнита", refusedAt: "09.12.2026", card: "app:HB-30112" },
      "deal:HB-30104": { cc: "ОАЭ", ptn: "Emirates Homes LLC", viewing: "done", spad: "20.11.2026", status: "lost", dealRow: "1", state: "refused", contract: "lost", reason: "Перевыбор юнита", refusedAt: "08.12.2026", card: "app:HB-30104" },
      "deal:HB-30095": { cc: "Таиланд", ptn: "Siam Estate Co.", viewing: "done", spad: "10.11.2026", status: "lost", dealRow: "1", state: "refused", contract: "lost", reason: "Расторжение", refusedAt: "07.12.2026", card: "app:HB-30095" },
      "deal:HB-30071": { cc: "Испания", ptn: "Costa Sol Partners", viewing: "cancel", spad: "05.11.2026", status: "lost", dealRow: "1", state: "refused", contract: "lost", reason: "Не договорились по условиям договора", refusedAt: "04.12.2026", card: "app:HB-30071" },
      "deal:HB-30049": { cc: "Турция", ptn: "Antalya Prime", viewing: "none", spad: "28.10.2026", status: "lost", dealRow: "1", state: "refused", contract: "lost", reason: "Повторное обращение, дубль заявки", refusedAt: "03.12.2026", card: "app:HB-30049" },
      "deal:HB-30033": { cc: "ОАЭ", ptn: "Emirates Homes LLC", viewing: "done", spad: "18.10.2026", status: "lost", dealRow: "1", state: "refused", contract: "lost", reason: "Нет подходящего лота", refusedAt: "01.12.2026", card: "app:HB-30033" },
      "deal:HB-30018": { cc: "Таиланд", ptn: "Siam Estate Co.", viewing: "done", spad: "02.10.2026", status: "lost", dealRow: "1", state: "refused", contract: "lost", reason: "Неизвестно", refusedAt: "28.11.2026", card: "app:HB-30018" },
      "deal:HB-30199": { cc: "ОАЭ", ptn: "Emirates Homes LLC", viewing: "none", spad: "14.12.2026", exists: "0", status: "deal", dealRow: "1", state: "active", contract: "spa", tag: "SPA (Main Agreement)", suff: "1", nodocs: "0", fullTxt: "14.06.2027", reason: "-", reasonNote: "-", refusedAt: "-", title: "HB-30199" },
      "deal:HB-30144": { cc: "Испания", ptn: "Costa Homes", viewing: "none", spad: "14.12.2026", exists: "1", status: "deal", dealRow: "1", state: "active", contract: "spa", tag: "SPA (Main Agreement)", suff: "1", nodocs: "0", fullTxt: "14.06.2027", reason: "-", reasonNote: "-", refusedAt: "-", title: "HB-30144" },
      "deal:HB-30288": { cc: "Турция", ptn: "Antalya Prime", viewing: "none", spad: "14.12.2026", exists: "0", status: "deal", dealRow: "1", state: "active", contract: "spa", tag: "SPA (Main Agreement)", suff: "1", nodocs: "0", fullTxt: "14.06.2027", reason: "-", reasonNote: "-", refusedAt: "-", title: "HB-30288" },
      "deal:HB-30310": { cc: "Португалия", ptn: "Lisboa Homes", viewing: "none", spad: "14.12.2026", exists: "0", status: "deal", dealRow: "1", state: "active", contract: "spa", tag: "SPA (Main Agreement)", suff: "1", nodocs: "0", fullTxt: "14.06.2027", reason: "-", reasonNote: "-", refusedAt: "-", title: "HB-30310" },
      "deal:HB-30153": { cc: "Таиланд", ptn: "Siam Estate Co.", viewing: "none", spad: "14.12.2026", exists: "0", status: "deal", dealRow: "1", state: "active", contract: "spa", tag: "SPA (Main Agreement)", suff: "1", nodocs: "0", fullTxt: "14.06.2027", reason: "-", reasonNote: "-", refusedAt: "-", title: "HB-30153" },
      "deal:HB-30201": { cc: "Кипр", ptn: "Cyprus Prime", viewing: "none", spad: "14.12.2026", exists: "0", status: "deal", dealRow: "1", state: "active", contract: "spa", tag: "SPA (Main Agreement)", suff: "1", nodocs: "0", fullTxt: "14.06.2027", reason: "-", reasonNote: "-", refusedAt: "-", title: "HB-30201" },

      /* ===== 25: связать заявку с клиентом ===== */
      "lnk:rq_u9a11": { linked: "0", merge: "1", title: "HB-31097" },
      "lnk:rq_u9a27": { linked: "0", merge: "0", title: "HB-31073" },

      /* ===== 24: ленты переписки карточек (сообщения сохраняются как события этих сущностей) ===== */
      "thr:b2b-client": { title: "С клиентом" }, "thr:b2b-tg": { title: "Telegram" }, "thr:b2b-pc": { title: "Партнёр и клиент" },
      "thr:b2b-partner": { title: "С партнёром" }, "thr:b2b-sourcer": { title: "Со Sourcer" },
      "thr:b2c-client": { title: "С клиентом" }, "thr:req-client": { title: "С клиентом" }, "thr:req-sourcer": { title: "Со Sourcer" },
      "thr:b2c-card": { title: "Заявка сайта HB-20418" }, "thr:req-card": { title: "Заявка 58233" }, "thr:cs-agent": { title: "Sourcer" }, "thr:cs-closer": { title: "Closer" }, "thr:req-chat-agent": { title: "Sourcer" },

      /* ===== Дописанные поля общих заявок (карточки 22, 23, 24, 25) ===== */
      "req:58210": { bkRow: "1", dealRow: "1", refused: "0", step: "contact", contactWith: "client", addBudget: "до 1,2 млн USD", addTerm: "до 3 месяцев", addComment: "Клиент готов внести бронь на этой неделе.", email: "a.morozov@example.com", pauseUntil: "-", pauseReason: "-" },
      "req:rq_k2m91": { bkRow: "1", dealRow: "1", refused: "0", addBudget: "-", addTerm: "-", addComment: "-", pauseUntil: "-", pauseReason: "-" },
      "app:HB-30141": { bkRow: "1", dealRow: "1", refused: "0", stReason: "Клиент просил вернуться к выбору объектов", stComment: "Показ отложен, партнёр подтвердил по телефону", stBy: "Анна Петрова, 12.12.2026 10:20", step: "selection", contactWith: "client", share: "40", addBudget: "450 000 - 600 000 USD", addTerm: "до 3 месяцев", addComment: "Клиент готов внести бронь на этой неделе, рассматривает рассрочку застройщика.", pauseUntil: "-", pauseReason: "-", pausedFrom: "selection" },
      "app:HB-30142": { bkRow: "1", dealRow: "1", refused: "0", step: "contact", contactWith: "client" },
      "app:HB-30143": { bkRow: "1", dealRow: "1", refused: "0", stReason: "-", stComment: "0", stBy: "-", step: "new", contactWith: "client", pauseUntil: "-", pauseReason: "-", pausedFrom: "new" },
      "app:HB-30119": { bkRow: "1", dealRow: "1", refused: "0", stReason: "Дубль заявки", stComment: "Тот же клиент уже ведётся по другой заявке", stBy: "Анна Петрова, 10.12.2026", step: "lost", contactWith: "client", pauseUntil: "-", pauseReason: "-", pausedFrom: "selection" },
      "prj:58301": { bkRow: "1", dealRow: "1", refused: "0", stReason: "-", stComment: "0", stBy: "-", step: "showing", contactWith: "client", share: "40", pauseUntil: "-", pauseReason: "-", pausedFrom: "showing" },
      "app:HB-30170": { bkRow: "1", dealRow: "1", refused: "0", stReason: "-", stComment: "0", stBy: "-", kind: "country", status: "in-work", step: "selection", chan: "media", stage: "preparing", partner: "partner:emirates-homes", accept: "accepted", acceptedAt: "10.12.2026 11:02", contactWith: "client", po: "PO-10761", country: "ОАЭ, Абу-Даби", counted: "1", created: "10.12.2026 10:40", title: "HB-30170", sub: "PO-10761 · ОАЭ, Абу-Даби", pauseUntil: "-", pauseReason: "-", pausedFrom: "selection" },
      "client:lebedev": { dup: "1", phone: "+7 700 000 00 03" },
      "client:sidorov": { dup: "0" },
      "client:kovaleva": { dup: "0" },
      "client:morozov": { dup: "1", email: "a.morozov@example.com", tg: "@a_morozov", interests: "ОАЭ, Таиланд, Испания, Португалия, Турция", keyNote: "971500000001" },

      /* ===== Строки-заготовки: новые страны и проекты (создаются кнопками «Добавить страну», «Добавить проект») ===== */
      "app:HB-30341": { bkRow: "1", dealRow: "1", refused: "0", exists: "0", kind: "country", status: "new", step: "new", chan: "b2b", partner: "-", accept: "-", parent: "req:58210", client: "client:morozov", po: "PO-10701", country: "Португалия", counted: "1", title: "HB-30341", sub: "PO-10701 · Андрей Морозов · Португалия" },
      "app:HB-30342": { bkRow: "1", dealRow: "1", refused: "0", exists: "0", kind: "country", status: "new", step: "new", chan: "b2b", partner: "-", accept: "-", parent: "req:58210", client: "client:morozov", po: "PO-10702", country: "Греция", counted: "1", title: "HB-30342", sub: "PO-10702 · Андрей Морозов · Греция" },
      "app:HB-30343": { exists: "0", kind: "country", status: "new", step: "new", chan: "b2b", partner: "-", accept: "-", parent: "req:58210", client: "client:morozov", po: "PO-10703", country: "-", counted: "1", title: "HB-30343", sub: "PO-10703 · Андрей Морозов" },
      "app:HB-30344": { exists: "0", kind: "country", status: "new", step: "new", chan: "b2b", partner: "-", accept: "-", parent: "req:rq_k2m91", client: "client:lebedev", po: "PO-10704", country: "-", counted: "1", title: "HB-30344", sub: "PO-10704 · Владимир Лебедев" },
      "prj:58601": { bkRow: "1", dealRow: "1", refused: "0", exists: "0", kind: "project", status: "new", step: "new", chan: "b2b", partner: "partner:emirates-homes", accept: "-", parent: "app:HB-30141", client: "client:morozov", po: "PO-10705", country: "-", counted: "1", title: "58601", sub: "PO-10705 · Андрей Морозов" }
    }
  });
})();

/* Очередь диалогов (26-29): ожидание ответа, кто отвечает, «Отложить до даты», шаблоны, черновики */
(function () {
  var snoozed = { label: "Отложен", tone: "neutral" };
  var who = { fields: { state: { values: { snoozed: snoozed, waiting: { label: "Ждёт ответа", tone: "warn" }, answered: { label: "Отвечено", tone: "ok" } } } } };
  /* с какого времени ждут ответа (демо-«сейчас» 14.12.2026 12:00) и отвечает ли помощник AI */
  var wait = {
    "dlg:d1": "14.12.2026 10:42", "dlg:d2": "14.12.2026 10:15", "dlg:d3": "14.12.2026 09:58",
    "cls:c1": "14.12.2026 10:31", "cls:c2": "14.12.2026 09:50", "cls:c3": "13.12.2026 18:12",
    "cls:c8": "14.12.2026 09:10", "cls:c9": "13.12.2026 15:05", "cls:c10": "13.12.2026 13:40",
    "orph:p1": "09.12.2026 11:20", "orph:p2": "10.12.2026 15:05", "orph:r1": "08.12.2026 09:10", "orph:r2": "11.12.2026 13:40"
  };
  var bot = { "cls:c3": "1", "orph:r1": "1" }; /* в переписках с агентами ИИ выключен (решение владельца №6) */
  var seed = {};
  ["d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "a5"].forEach(function (k) { seed["dlg:" + k] = { bot: "0" }; });
  for (var i = 1; i <= 10; i++) seed["cls:c" + i] = { owner: "-", bot: "0" };
  ["p1", "p2", "r1", "r2"].forEach(function (k) { seed["orph:" + k] = { owner: "-", bot: "0", state: "waiting" }; });
  seed["xcfg:aiag"] = { on: "0" };
  Object.keys(wait).forEach(function (e) { seed[e].waitFrom = wait[e]; });
  Object.keys(bot).forEach(function (e) { seed[e].bot = bot[e]; });
  HBLiveDefine({ types: { dlg: who, cls: who, orph: who }, seed: seed });

  var FIELDS = ".mcomp textarea, #ag-reply, #orph-reason";
  var timer = null;
  function entOf(el) { return window.HBLive && HBLive.ctx(el); }
  function isDialog(e) { return /^(dlg|cls|orph):/.test(e || ""); }

  function line(cell, key, text) {
    var el = cell.querySelector("[data-hb-" + key + "]");
    if (!el) {
      el = document.createElement("span");
      el.className = "hbct__l2";
      el.setAttribute("data-hb-" + key, "");
      cell.appendChild(el);
    }
    if (el.textContent !== text) el.textContent = text;
    el.hidden = !text;
  }

  function queue(table) {
    if (!table) return;
    var rows = [].slice.call(table.querySelectorAll("[data-ent]")).filter(function (r) {
      return isDialog(r.getAttribute("data-ent")) && !r.parentElement.closest("[data-ent]");
    });
    var list = rows.map(function (r, i) {
      var e = r.getAttribute("data-ent");
      var state = HBLive.get(e, "state");
      var w = state === "waiting" ? HBWork.get(e, "wait") : null;
      var badge = r.querySelector('[data-f="$.state"]');
      if (badge) {
        var owner = HBLive.get(e, "owner");
        line(badge.parentElement, "wait", w && w.sort ? "Ждёт " + w.text : state === "snoozed" ? "до " + HBLive.get(e, "snoozeTo") : "");
        line(badge.parentElement, "who", owner && owner !== "-" ? "Взял: " + owner : HBLive.get(e, "bot") === "1" ? "Отвечает помощник AI" : "Никто не взял");
      }
      if (!r.hasAttribute("data-hb-order")) r.setAttribute("data-hb-order", i);
      return { row: r, sort: w && w.sort ? w.sort : 0, order: +r.getAttribute("data-hb-order") };
    });
    /* свою сортировку по заголовку пользователя не перебиваем */
    if (table.querySelector('[aria-sort="ascending"], [aria-sort="descending"]')) return;
    var want = list.slice().sort(function (a, b) { return b.sort - a.sort || a.order - b.order; }).map(function (x) { return x.row; });
    var changed = want.some(function (r, i) { return r !== rows[i]; });
    if (changed && want.every(function (r) { return r.parentElement === want[0].parentElement; })) {
      want.forEach(function (r) { r.parentElement.appendChild(r); });
    }
  }

  /* черновик ответа у каждого диалога свой и переживает перезагрузку */
  function restore() {
    [].forEach.call(document.querySelectorAll(FIELDS), function (ta) {
      var e = entOf(ta);
      if (!isDialog(e) || ta.getAttribute("data-hb-draft") === e) return;
      var first = !ta.hasAttribute("data-hb-draft");
      var draft = HBLive.get(e, "draft");
      ta.setAttribute("data-hb-draft", e);
      if (draft && draft !== "-") ta.value = draft;
      else if (!first && ta.id !== "orph-reason") ta.value = "";
      else return;
      ta.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }

  function render() {
    if (!window.HBLive || !window.HBWork || !document.body || document.body.getAttribute("data-section") !== "perepiski") return;
    ["pp-list", "ag-list", "cl-list"].forEach(function (id) { queue(document.getElementById(id)); });
    restore();
  }
  document.addEventListener("hb-live-applied", render);
  document.addEventListener("hb-live-ready", render);
  document.addEventListener("click", function () { setTimeout(restore, 50); });

  document.addEventListener("input", function (ev) {
    var ta = ev.target;
    if (!ta.matches || !ta.matches(FIELDS)) return;
    var e = entOf(ta);
    if (!isDialog(e) || localStorage.getItem("hbmock-role") === "okk") return; /* ОКК только читает */
    var value = ta.value;
    clearTimeout(timer);
    timer = setTimeout(function () { HBLive.set(e, "draft", value || "-"); }, 300);
  });

  /* ответ отправлен: диалог больше не ждёт, черновик не нужен */
  document.addEventListener("hb-send", function (ev) {
    var e = entOf(ev.target);
    if (!isDialog(e)) return;
    clearTimeout(timer);
    HBLive.set(e, "draft", "-");
    if (HBLive.get(e, "state") === "waiting") HBLive.set(e, "state", "answered");
  });

  document.addEventListener("click", function (ev) {
    var item = ev.target.closest && ev.target.closest("[data-hb-tpl]");
    if (!item) return;
    var box = item.closest("#pp-detail, #cl-detail, dialog");
    if (!box) return;
    var ta = [].filter.call(box.querySelectorAll(".mcomp textarea, #ag-reply"), function (x) { return x.offsetParent; })[0];
    if (!ta) return;
    ta.value = item.getAttribute("data-hb-tpl");
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.focus();
  });
})();

/* HBR-501 №32: в «Все переписки» и агенты, и клиенты */
(function () {
  var s = window.HBLIVE_DATA.seed;
  Object.keys(s).forEach(function (k) { if (k.indexOf("dlg:") === 0) s[k].kind = "agent"; if (/^cls:c[1-7]$/.test(k)) s[k].kind = "client"; });
  s["ppc:1"] = { kind: "client", state: "waiting", unread: "1", name: "Андрей Морозов", req: "HB-30141 · можно показ в субботу?", ref: "app:HB-30141", time: "09:05" };
  s["ppc:2"] = { kind: "client", state: "waiting", unread: "0", name: "Елизавета Тарасова", req: "HB-30180 · жду варианты", ref: "app:HB-30180", time: "08:40" };
})();
