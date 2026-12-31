/* Данные демо раздела Заявки: HBLiveDefine({types, seed}). Загружается из mock.js после live-data.js (список HBLIVE_FILES), только в режиме «Обычная админка».

   ВЛАДЕЛЕЦ ОБЩИХ СУЩНОСТЕЙ ЗАЯВОК (страницы 07-29, канон verify/live/canon-zayavki.md). Другие разделы ссылаются на эти id.
   Идентификаторы:
     app:HB-30141      Подбор страны (страна), номер HB-xxxxx
     req:58210         Request (сделка без страны, «58210»); без сделки req:rq_k2m91
     prj:58301         Project («58301»)
     srt:ld_e1f44      запись очереди «Сортировка входящих» (страница 07): лид без номера, sortSt и тип при разборе
     client:morozov    клиент (латиница)
     agent:usr_a1c9f2  агент (Sourcer)
     partner:emirates-homes  партнёр-компания; puser:ahmed-rashid  учётная запись партнёра-человека (Closer)
   Типы app, req, prj одинаковы по полям (поля общего словаря appFields), счётчики считают по типу отдельно.
   Значения поля partner хранятся как id партнёра ("partner:emirates-homes") или "-", owner - имя сотрудника или "-".
   Главные поля, которые меняют действия: status, stage, accept, partner, owner, counted, lostReason, exists.
   Свой набор данных страниц раздела: unc (08), chat (09 и переписки), spam (10), cold (13), route и conflict и queue (17),
   reopen (18), dconv (19), журнал решений rd (17). Добавлять в чужой файл ничего не нужно, свои поля к общим сущностям
   дописывают глубоким слиянием в своём файле (чужие поля и начальные значения не переопределять). */
(function () {
  var S;
  var staff = {
    "-": { label: "Не назначен", tone: "neutral" },
    "Анна Петрова": { label: "Анна Петрова", tone: "neutral" },
    "Дмитрий Орлов": { label: "Дмитрий Орлов", tone: "neutral" },
    "Елена Ким": { label: "Елена Ким", tone: "neutral" },
    "Илья Волков": { label: "Илья Волков", tone: "neutral" },
    "Сергей Ким": { label: "Сергей Ким", tone: "neutral" },
    "Дарья Осокина": { label: "Дарья Осокина", tone: "neutral" },
    "Мария Орлова": { label: "Мария Орлова", tone: "neutral" },
    "Мария Соколова": { label: "Мария Соколова", tone: "neutral" }
  };
  var partners = {
    "-": { label: "Не назначен", tone: "neutral" },
    "partner:emirates-homes": { label: "Emirates Homes LLC", tone: "neutral" },
    "partner:siam-estate": { label: "Siam Estate Co.", tone: "neutral" },
    "partner:costa-sol": { label: "Costa Sol Partners", tone: "neutral" },
    "partner:lisboa-homes": { label: "Lisboa Homes", tone: "neutral" },
    "partner:antalya-prime": { label: "Antalya Prime", tone: "neutral" },
    "partner:gulf-key": { label: "Gulf Key Realty", tone: "neutral" },
    "partner:palm-real": { label: "Palm Real Estate", tone: "neutral" },
    "partner:gulf-prop": { label: "Gulf Properties FZ", tone: "neutral" },
    "partner:marina-brokers": { label: "Marina Brokers", tone: "neutral" },
    "partner:costa-homes": { label: "Costa Homes", tone: "neutral" },
    "partner:cyprus-prime": { label: "Cyprus Prime", tone: "neutral" }
  };
  var appFields = {
    kind: { values: {
      request: { label: "Заявка клиента", tone: "info" },
      country: { label: "Подбор страны", tone: "info" },
      project: { label: "Проект", tone: "info" },
      lead: { label: "Заявка (до разбора)", tone: "neutral" }
    } },
    /* STATUS из hb.js; на этапах карточки 23: new Новая, qualification Установление контакта, selection Подбор, showing Показ,
       booking Бронь, deal Договор SPA, won Покупка закрыта, paused Пауза, lost Потеряна. Подписи по ТЗ bit145/spec-closer.md (15.12.2026): одни и те же в кнопках, бейджах и тостах. */
    status: { values: {
      "new": { label: "Новая", status: "new" },
      unclassified: { label: "Неразобранная", status: "unclassified" },
      qualification: { label: "Установление контакта", status: "qualification" },
      "in-work": { label: "В работе", status: "in-work" },
      selection: { label: "Подбор", status: "selection" },
      showing: { label: "Показ", status: "showing" },
      booking: { label: "Бронь", status: "booking" },
      deal: { label: "Договор SPA", status: "deal" },
      won: { label: "Покупка закрыта", status: "won" },
      paused: { label: "Пауза", status: "paused" },
      overdue: { label: "Просрочена", status: "overdue" },
      lost: { label: "Потеряна", status: "lost" },
      spam: { label: "Спам", status: "spam" },
      deferred: { label: "Отложили покупку", status: "deferred" }
    } },
    stage: { values: {
      "-": { label: "-", tone: "neutral" },
      trying: { label: "Пытается связаться", tone: "neutral" },
      reached: { label: "Связался с клиентом", tone: "neutral" },
      preparing: { label: "Готовит подборку", tone: "neutral" },
      waiting: { label: "Ждёт клиента", tone: "neutral" },
      viewings: { label: "Показы", tone: "neutral" },
      "viewing-confirmed": { label: "Показ назначен", tone: "ok" },
      "viewing-done": { label: "Показ прошёл", tone: "ok" },
      "viewing-cancel": { label: "Показ отменён", tone: "warn" },
      "agreed-booking": { label: "Согласен на платную бронь", tone: "ok" },
      "booking-signed": { label: "Бронь подписана", tone: "ok" },
      "booking-paid": { label: "Бронь оплачена", tone: "ok" },
      "booking-reg": { label: "Регистрация брони", tone: "info" },
      spa: { label: "Договор покупки (SPA)", tone: "ok" },
      "spa-pay": { label: "Оплата по SPA", tone: "ok" },
      draft: { label: "Черновик", tone: "neutral" }
    } },
    accept: { values: {
      "-": { label: "-", tone: "neutral" },
      waiting: { label: "Ждёт принятия", tone: "warn" },
      accepted: { label: "Принята", tone: "ok" },
      refused: { label: "Отказался", tone: "err" },
      timeout: { label: "Не принят", tone: "warn" }
    } },
    partner: { values: partners },
    owner: { values: staff },
    cat: { values: {
      "-": { label: "-", tone: "neutral" },
      Messengers: { label: "Мессенджеры", tone: "neutral" },
      "Social Media": { label: "Соцсети", tone: "neutral" },
      Platform: { label: "Платформа", tone: "neutral" },
      "Landing Pages": { label: "Лендинги", tone: "neutral" }
    } },
    mode: { values: {
      "text-ai": { label: "Текст AI", tone: "info" },
      "voice-ai": { label: "Голос AI", tone: "info" },
      staff: { label: "Сотрудник", tone: "ok" }
    } },
    chan: { values: {
      b2b: { label: "От агентов", tone: "neutral" },
      b2c: { label: "С сайта и рекламы", tone: "neutral" },
      media: { label: "Медиапартнёр", tone: "neutral" },
      site: { label: "Сайт, реклама", tone: "neutral" }
    } },
    /* Тип источника после сортировки (страница 07): определяет, в какой список уходит заявка */
    type: { values: {
      "-": { label: "Не определён", tone: "neutral" },
      b2c: { label: "B2C", tone: "neutral" },
      b2b: { label: "B2B", tone: "neutral" },
      media: { label: "Медиапартнёр", tone: "neutral" },
      spam: { label: "Спам", tone: "err" }
    } },
    sortSt: { values: {
      unclassified: { label: "Неразобранная", status: "unclassified" },
      "new": { label: "Новая", status: "new" },
      progress: { label: "В квалификации", tone: "inWork" },
      done: { label: "Передана", tone: "won" },
      lost: { label: "Потеряна", status: "lost" }
    } },
    lostReason: { values: {
      "no-offers": { label: "Нет предложений под потребности", tone: "err" },
      "criteria": { label: "Изменились критерии", tone: "err" },
      "other-country": { label: "Выбрал другую страну", tone: "err" },
      "no-reply": { label: "Не выходит на связь", tone: "err" },
      "no-contact": { label: "Не оставил контакт", tone: "err" },
      "bad-phone": { label: "Неверный номер", tone: "err" },
      "declined": { label: "Отказался от консультации", tone: "err" },
      "not-buying": { label: "Не собирался покупать", tone: "err" },
      "sell-not-buy": { label: "Хочет продать, не купить", tone: "err" },
      "fixation": { label: "Истекла фиксация", tone: "err" },
      "tech": { label: "Техническая", tone: "err" },
      "unknown": { label: "Неизвестно", tone: "err" },
      "not-unique": { label: "Не уникален", tone: "err" },
      "type-changed": { label: "Изменился тип заявки", tone: "err" },
      "duplicate": { label: "Дубль заявки", tone: "err" },
      "no-contact-ban": { label: "Запрет связи (не беспокоить)", tone: "err" },
      "budget": { label: "Бюджет ниже порога", tone: "err" },
      "not-target": { label: "Не целевой запрос", tone: "err" },
      "bought-else": { label: "Купил у другого агентства", tone: "err" }
    } },
    sla: { values: {
      ok: { label: "Обработана вовремя", tone: "ok" },
      overdue: { label: "Просрочена", tone: "warn" },
      norep: { label: "Без ответа клиента", tone: "neutral" }
    } },
    counted: { values: { "1": { label: "Считается", tone: "ok" }, "0": { label: "Не считается", tone: "neutral" } } },
    confirmed: { values: { "0": { label: "Ждёт подтверждения", tone: "warn" }, "1": { label: "Подтверждена", tone: "ok" } } }
  };
  var heat = { values: { cold: { label: "Холодный", tone: "info" }, warm: { label: "Тёплый", tone: "warn" }, hot: { label: "Горячий", tone: "err" } } };

  HBLiveDefine({
    types: {
      app: { fields: appFields },
      req: { fields: appFields },
      prj: { fields: appFields },
      /* srt: запись очереди «Сортировка входящих» (страница 07): sortSt, type, pending; у каждой входящей заявки своя запись */
      srt: { fields: { sortSt: appFields.sortSt, type: appFields.type, pending: appFields.type, status: appFields.status } },
      client: { fields: { name: {}, phone: {}, heat: heat } },
      agent: { fields: {
        status: { values: {
          active: { label: "Активен", tone: "ok" },
          blocked: { label: "Вход закрыт", tone: "err" },
          suspended: { label: "Приостановлен", tone: "warn" },
          pending: { label: "Ожидает", tone: "neutral" },
          off: { label: "Отключён", tone: "neutral" }
        } },
        responsible: { values: staff },
        onboarded: { values: { "0": { label: "Нет", tone: "neutral" }, "1": { label: "Онбординг пройден", tone: "ok" } } },
        blacklist: { values: { "0": { label: "-", tone: "neutral" }, "1": { label: "В чёрном списке", tone: "err" } } }
      } },
      partner: { fields: { status: { values: { active: { label: "Допущен", tone: "ok" }, paused: { label: "Пауза", tone: "warn" } } } } },
      puser: { fields: {
        access: { values: { open: { label: "Доступ открыт", tone: "ok" }, closed: { label: "Вход закрыт", tone: "err" } } },
        password: { values: { "1": { label: "Пароль задан", tone: "ok" }, "0": { label: "Пароль не задан", tone: "warn" } } },
        kind: { values: { partner: { label: "Локальный партнёр", tone: "info" }, agent: { label: "Агент", tone: "neutral" }, legacy: { label: "Архив наследия", tone: "neutral" } } }
      } },

      /* Неразобранное обращение, страница 08 */
      unc: { fields: {
        status: { values: {
          "new": { label: "Новая", status: "new" },
          "in-work": { label: "В работе", status: "in-work" },
          done: { label: "Разобрана", tone: "done" },
          failed: { label: "Сбой Bitrix", tone: "err" },
          spam: { label: "Спам", status: "spam" }
        } },
        owner: { values: staff },
        category: { values: {
          "-": { label: "-", tone: "neutral" }, messengers: { label: "Messengers", tone: "neutral" }, social: { label: "Social Media", tone: "neutral" },
          platform: { label: "Platform", tone: "neutral" }, landing: { label: "Landing Pages", tone: "neutral" }
        } },
        apptype: { values: { "-": { label: "-", tone: "neutral" }, request: { label: "Заявка клиента", tone: "info" }, country: { label: "Подбор страны", tone: "info" }, project: { label: "Проект", tone: "info" } } }
      } },
      /* Беседа «нужен человек», страница 09 */
      chat: { fields: {
        flagged: { values: { "0": { label: "-", tone: "neutral" }, "1": { label: "Нужен человек", tone: "warn" } } },
        owner: { values: staff }
      } },
      /* Спам-заявка, страница 10 */
      spam: { fields: { state: { values: {
        spam: { label: "Спам", status: "spam" },
        restored: { label: "Не спам", tone: "ok" },
        deleted: { label: "Удалён", tone: "neutral" }
      } } } },
      /* Холодный контакт, страница 13 */
      cold: { fields: {
        status: { values: {
          "new": { label: "Новая", tone: "neutral" },
          answered: { label: "Ответил", tone: "neutral" },
          calling: { label: "Звонок", tone: "inWork" },
          nurturing: { label: "Прогрев", tone: "inWork" },
          converted: { label: "Передана", tone: "won" },
          closed: { label: "Закрыта", tone: "neutral" },
          lost: { label: "Отказ", tone: "overdue" },
          none: { label: "Без статуса", tone: "neutral" }
        } },
        caller: { values: staff }
      } },
      /* Журнал решений и конфликты маршрутизации, страница 17 */
      route: { fields: { state: { values: {
        assigned: { label: "Клиент назначен", tone: "won" },
        manual: { label: "Назначено вручную", tone: "won" },
        none: { label: "Никто не подошёл", tone: "overdue" },
        timeout: { label: "Не принят", tone: "overdue" },
        refused: { label: "Отказался", tone: "refused" }
      } } } },
      conflict: { fields: { kind: {}, state: { values: { open: { label: "Открыт", tone: "warn" }, resolved: { label: "Разобрано", tone: "ok" } } } } },
      queue: { fields: {
        mode: { values: { rotation: { label: "По очереди", tone: "info" }, single: { label: "Все на одного", tone: "info" }, schedule: { label: "По графику", tone: "info" } } },
        inQueue: { values: { "1": { label: "В очереди", tone: "ok" }, "0": { label: "Снят с очереди", tone: "neutral" } } },
        single: {}, unpinned: {}
      } },
      /* Запрос на переоткрытие, страница 18 */
      reopen: { fields: { tgt: {}, state: { values: {
        review: { label: "На рассмотрении", tone: "warn" },
        approved: { label: "Одобрен", tone: "ok" },
        partial: { label: "Одобрен частично", tone: "warning" },
        rejected: { label: "Отклонён", tone: "refused" }
      } } } },
      /* Разговор WhatsApp страницы 19 «Отложили покупку» (поле status, как у заявок: в одном списке и разговоры, и заявки на паузе) */
      dconv: { fields: {
        status: { values: {
          waiting: { label: "Ждёт нашего ответа", tone: "err" },
          postponed: { label: "Отложил покупку", tone: "warn" },
          work: { label: "В работе", tone: "inWork" },
          pause: { label: "Пауза до даты", tone: "warn" },
          closed: { label: "Закрыт", tone: "won" },
          transferred: { label: "Передан партнёру", tone: "won" }
        } },
        exception: { values: { "0": { label: "-", tone: "neutral" }, "1": { label: "Есть исключение", tone: "warn" } } },
        owner: { values: staff }
      } },
      pause: { fields: { state: { values: { due: { label: "Пора вернуться", tone: "warn" }, set: { label: "Срок до даты", tone: "neutral" }, done: { label: "Возвращена в работу", tone: "ok" } } } } }
    },

    seed: S = {
      /* ===== Клиенты ===== */
      "client:morozov": { name: "Андрей Морозов", phone: "+971 50 000 00 01", heat: "warm" },
      "client:lebedev": { name: "Владимир Лебедев", phone: "+7 700 000 00 03" },
      "client:lebedev-e": { name: "Евгений Лебедев", phone: "+971 50 000 00 04", heat: "cold" },
      "client:kovaleva": { name: "Галина Ковалёва", phone: "+7 702 000 00 04", heat: "hot" },
      "client:sidorov": { name: "Дамир Сидоров", phone: "+34 600 000 117", heat: "warm" },
      "client:tarasova": { name: "Елизавета Тарасова", phone: "+971 55 000 00 06", heat: "hot" },
      "client:frolov": { name: "Лев Фролов", phone: "+971 50 000 00 32" },
      "client:andreeva": { name: "Мария Андреева", phone: "+7 701 000 00 32" },
      "client:sokolova": { name: "Нина Соколова", phone: "+971 55 000 00 33" },
      "client:timofeev": { name: "Остап Тимофеев", phone: "+90 500 000 00 34" },
      "client:voronin": { name: "Пётр Воронин", phone: "+7 702 000 00 35" },
      "client:ahmetova": { name: "Ботагоз Ахметова", phone: "+7 700 000 00 02" },
      "client:zaharov": { name: "Роман Захаров", phone: "+971 50 000 00 41" },
      "client:belova": { name: "Татьяна Белова", phone: "+7 701 000 00 42" },
      "client:krylov": { name: "Денис Крылов", phone: "+90 500 000 00 43" },
      "client:martynova": { name: "Екатерина Мартынова", phone: "+34 600 000 118" },
      "client:isaeva": { name: "Наталья Исаева", phone: "+351 910 000 000" },
      "client:zaharova": { name: "Жанна Захарова", phone: "+971 50 000 01 11" },
      "client:ilin": { name: "Захар Ильин", phone: "+7 701 000 00 12" },
      "client:romanova": { name: "Инна Романова", phone: "+7 702 000 00 13" },
      "client:nurlanov": { name: "Канат Нурланов", phone: "+7 705 000 00 14" },
      "client:fedorov": { name: "Лука Фёдоров", phone: "+7 777 000 00 15" },
      "client:sokolov-m": { name: "Максим Соколов", phone: "+971 55 000 01 16" },
      "client:belov-n": { name: "Никита Белов", phone: "+7 903 000 00 17" },
      "client:zaitsev": { name: "Леонид Зайцев", phone: "+971 50 000 00 45" },

      /* ===== Агенты (Sourcer) ===== */
      "agent:usr_a1c9f2": { source: "Приглашение агента", name: "Ирина Соколова", company: "Prime Realty", status: "active", responsible: "-", blacklist: "0", onboarded: "1" },
      "agent:usr_b7e310": { source: "Сайт Housebook", name: "Марат Алиев", company: "Alma Invest", status: "active", responsible: "-", blacklist: "0", onboarded: "0" },
      "agent:usr_c04d77": { source: "Telegram-бот", name: "Ольга Ким", company: "Kim Estate", status: "blocked", responsible: "-", blacklist: "0" },
      "agent:usr_d19a03": { source: "Сайт Housebook", name: "Денис Орлов", company: "Orlov Estate", status: "suspended", responsible: "-", blacklist: "0" },

      /* ===== Партнёры (компании) и их Closer (учётные записи) ===== */
      "partner:emirates-homes": { name: "Emirates Homes LLC", closer: "Ахмед Рашид", country: "ОАЭ", status: "active" },
      "partner:siam-estate": { name: "Siam Estate Co.", closer: "Сомчай Вонг", country: "Таиланд", status: "active" },
      "partner:costa-sol": { name: "Costa Sol Partners", closer: "Карлос Руис", country: "Испания", status: "active" },
      "partner:lisboa-homes": { name: "Lisboa Homes", closer: "Жуан Силва", country: "Португалия", status: "active" },
      "partner:antalya-prime": { name: "Antalya Prime", closer: "Мехмет Языджи", country: "Турция", status: "active" },
      "partner:gulf-key": { name: "Gulf Key Realty", closer: "Рашид Хан", country: "ОАЭ", status: "active" },
      "partner:palm-real": { name: "Palm Real Estate", closer: "Лейла Насер", country: "ОАЭ", status: "active" },
      "partner:gulf-prop": { name: "Gulf Properties FZ", closer: "Фарид Хан", country: "ОАЭ", status: "active" },
      "partner:marina-brokers": { name: "Marina Brokers", closer: "Лейла Хассан", country: "ОАЭ", status: "active" },
      "partner:costa-homes": { name: "Costa Homes", closer: "Диего Руис", country: "Испания", status: "active" },
      "partner:cyprus-prime": { name: "Cyprus Prime", closer: "Андреас Георгиу", country: "Кипр", status: "active" },
      "puser:ahmed-rashid": { name: "Ахмед Рашид", company: "partner:emirates-homes", country: "ОАЭ", kind: "partner", access: "open", password: "1" },
      "puser:somchai-wong": { name: "Сомчай Вонг", company: "partner:siam-estate", country: "Таиланд", kind: "partner", access: "open", password: "1" },
      "puser:carlos-ruiz": { name: "Карлос Руис", company: "partner:costa-sol", country: "Испания", kind: "partner", access: "open", password: "1" },
      "puser:joao-silva": { name: "Жуан Силва", company: "partner:lisboa-homes", country: "Португалия", kind: "partner", access: "open", password: "1" },
      "puser:mehmet-yazici": { name: "Мехмет Языджи", company: "partner:antalya-prime", country: "Турция", kind: "partner", access: "open", password: "1" },
      "puser:rashid-khan": { name: "Рашид Хан", company: "partner:gulf-key", country: "ОАЭ", kind: "partner", access: "open", password: "1" },
      "puser:leila-naser": { name: "Лейла Насер", company: "partner:palm-real", country: "ОАЭ", kind: "partner", access: "open", password: "1" },

      /* ===== Андрей Морозов: канон карточек 22-24, списков 12 и 14 ===== */
      "req:ld_9f001": { kind: "lead", tpl: "1", r07: "1", status: "new", type: "-", sortSt: "-", chan: "site", mode: "text-ai", number: "ld_9f001", hb: "HB-31041", title: "Заявка ld_9f001", clientName: "Алина Ветрова", clientPhone: "+971 50 000 00 61", created: "14.12.2026 09:20", po: "PO-10660", country: "ОАЭ", owner: "-", partner: "-", accept: "-", stage: "-", counted: "1", catL: "Платформа", source: "Homepage", provider: "-", utm: "google / organic", modeL: "Текст AI", path: "Сайт, ждёт разбора", waitFrom: "14.12.2026 09:20", due: "14.12.2026 13:20", lastAt: "14.12.2026 09:20", lastBy: "Алина Ветрова", lastChannel: "WhatsApp", nextText: "-", nextAt: "-", nextOwner: "-" },
      "req:ld_9f002": { kind: "lead", tpl: "1", r07: "1", status: "new", type: "-", sortSt: "-", chan: "site", mode: "text-ai", number: "ld_9f002", hb: "HB-31042", title: "Заявка ld_9f002", clientName: "Руслан Оспанов", clientPhone: "+7 701 000 00 62", created: "14.12.2026 10:45", po: "PO-10661", country: "не выбрана", owner: "-", partner: "-", accept: "-", stage: "-", counted: "1", catL: "Платформа", source: "Homepage", provider: "-", utm: "google / organic", modeL: "Текст AI", path: "Сайт, ждёт разбора", waitFrom: "14.12.2026 10:45", due: "14.12.2026 14:45", lastAt: "14.12.2026 10:45", lastBy: "Руслан Оспанов", lastChannel: "WhatsApp", nextText: "-", nextAt: "-", nextOwner: "-" },
      "req:58210": { kind: "request", status: "in-work", chan: "b2b", mode: "staff", client: "client:morozov", sourcer: "agent:usr_a1c9f2", po: "PO-10482", owner: "-", counted: "0", country: "ОАЭ, Таиланд, Испания", created: "09.12.2026 18:05" },
      "app:HB-30141": { kind: "country", status: "selection", chan: "b2b", stage: "preparing", partner: "partner:emirates-homes", accept: "accepted", acceptedAt: "10.12.2026 09:19", sla: "ok", parent: "req:58210", client: "client:morozov", sourcer: "agent:usr_a1c9f2", po: "PO-10483", country: "ОАЭ, Дубай", counted: "1", created: "09.12.2026 18:05" },
      "prj:58301": { kind: "project", status: "showing", chan: "b2b", stage: "viewing-confirmed", partner: "partner:emirates-homes", accept: "-", parent: "app:HB-30141", client: "client:morozov", sourcer: "agent:usr_a1c9f2", po: "PO-10486", country: "Amberfold Estate · Juniper Row", counted: "1", created: "11.12.2026 14:10" },
      "app:HB-30142": { kind: "country", status: "qualification", chan: "b2b", stage: "trying", partner: "partner:siam-estate", accept: "accepted", acceptedAt: "09.12.2026 18:20", sla: "overdue", parent: "req:58210", client: "client:morozov", sourcer: "agent:usr_a1c9f2", po: "PO-10484", country: "Таиланд, Пхукет", counted: "1", created: "09.12.2026 18:05" },
      "app:HB-30143": { kind: "country", status: "new", chan: "b2b", stage: "-", partner: "-", accept: "-", parent: "req:58210", client: "client:morozov", sourcer: "agent:usr_a1c9f2", po: "PO-10485", country: "Испания, Марбелья", counted: "1", created: "10.12.2026 11:05" },
      "req:58277": { kind: "request", status: "qualification", chan: "b2b", mode: "staff", client: "client:morozov", sourcer: "agent:usr_a1c9f2", po: "PO-10495", owner: "-", counted: "0", country: "Португалия", created: "12.12.2026 10:15" },
      "app:HB-30150": { kind: "country", status: "qualification", chan: "b2b", stage: "-", partner: "partner:lisboa-homes", accept: "waiting", parent: "req:58277", client: "client:morozov", sourcer: "agent:usr_a1c9f2", po: "PO-10496", country: "Португалия, Лиссабон", counted: "1", created: "12.12.2026 10:15" },
      "req:58481": { kind: "request", status: "new", chan: "b2b", mode: "staff", client: "client:morozov", sourcer: "agent:usr_b7e310", po: "PO-10497", owner: "-", counted: "0", country: "Турция", created: "12.12.2026 11:02" },
      "app:HB-30195": { kind: "country", status: "new", chan: "b2b", stage: "-", partner: "-", accept: "-", parent: "req:58481", client: "client:morozov", sourcer: "agent:usr_b7e310", po: "PO-10617", country: "Турция, Анталья", counted: "1", created: "12.12.2026 11:02" },

      /* ===== Request без сделки rq_k2m91: владелец Анна Петрова (решение ведущего 14.12.2026, как на карточке 22) ===== */
      "req:rq_k2m91": { kind: "request", status: "new", type: "b2b", sortSt: "done", chan: "b2b", mode: "staff", client: "client:lebedev", sourcer: "agent:usr_b7e310", po: "PO-10490", owner: "Анна Петрова", counted: "1", country: "не выбрана", confirmed: "1", created: "11.12.2026 21:14", leadSource: "Telegram-бот" },
      "req:58311": { kind: "request", status: "in-work", chan: "b2b", mode: "staff", client: "client:lebedev", sourcer: "agent:usr_d19a03", po: "PO-10618", owner: "-", counted: "0", country: "Таиланд", created: "12.12.2026 12:20" },
      "app:HB-30161": { kind: "country", status: "selection", chan: "b2b", stage: "preparing", partner: "partner:siam-estate", accept: "accepted", parent: "req:58311", client: "client:lebedev", sourcer: "agent:usr_d19a03", po: "PO-10511", country: "Таиланд, Бангкок", counted: "1", created: "12.12.2026 12:20" },
      "app:HB-30160": { kind: "country", status: "selection", chan: "b2b", stage: "preparing", partner: "partner:costa-sol", accept: "accepted", acceptedAt: "11.12.2026 17:15", sla: "ok", client: "client:sidorov", sourcer: "agent:usr_b7e310", po: "PO-10500", country: "Испания, Аликанте", counted: "1", created: "11.12.2026 17:00" },
      "req:58482": { kind: "request", status: "new", chan: "b2b", mode: "staff", client: "client:sidorov", sourcer: "agent:usr_c04d77", po: "PO-10619", owner: "-", counted: "0", country: "Португалия", created: "12.12.2026 14:40" },
      "app:HB-30196": { kind: "country", status: "new", chan: "b2b", stage: "-", partner: "-", accept: "-", parent: "req:58482", client: "client:sidorov", sourcer: "agent:usr_c04d77", po: "PO-10620", country: "Португалия, Порту", counted: "1", created: "12.12.2026 14:40" },
      "req:rq_p4t77": { kind: "request", status: "paused", chan: "b2b", mode: "staff", client: "client:sidorov", sourcer: "agent:usr_a1c9f2", po: "PO-10621", owner: "-", counted: "0", country: "не выбрана", created: "14.09.2026 12:00" },
      "req:58196": { kind: "request", status: "lost", chan: "b2b", mode: "staff", client: "client:lebedev-e", sourcer: "agent:usr_a1c9f2", po: "PO-10461", owner: "-", counted: "0", country: "Турция", lostReason: "duplicate", created: "08.12.2026 12:40" },
      "app:HB-30119": { kind: "country", status: "lost", chan: "b2b", stage: "-", partner: "partner:antalya-prime", accept: "accepted", acceptedAt: "08.12.2026 12:49", sla: "norep", parent: "req:58196", client: "client:lebedev-e", sourcer: "agent:usr_a1c9f2", po: "PO-10462", country: "Турция, Анталья", lostReason: "duplicate", counted: "1", created: "08.12.2026 12:40" },
      "req:58260": { kind: "request", status: "won", chan: "b2b", mode: "staff", client: "client:kovaleva", sourcer: "agent:usr_d19a03", po: "PO-10477", owner: "-", counted: "0", country: "Таиланд", created: "05.12.2026 11:00" },
      "app:HB-30152": { kind: "country", status: "won", chan: "b2b", stage: "spa-pay", partner: "partner:siam-estate", accept: "accepted", acceptedAt: "05.12.2026 11:02", sla: "ok", parent: "req:58260", client: "client:kovaleva", sourcer: "agent:usr_d19a03", po: "PO-10478", country: "Таиланд, Паттайя", counted: "1", created: "05.12.2026 11:00" },
      "prj:58290": { kind: "project", status: "booking", chan: "b2b", stage: "booking-paid", partner: "partner:siam-estate", accept: "-", parent: "app:HB-30152", client: "client:kovaleva", sourcer: "agent:usr_d19a03", po: "PO-10479", country: "Seaside Residences", counted: "1", created: "08.12.2026 14:20" },
      "req:58483": { kind: "request", status: "booking", chan: "b2b", mode: "staff", client: "client:tarasova", sourcer: "agent:usr_c04d77", po: "PO-10540", owner: "-", counted: "0", country: "ОАЭ", created: "10.12.2026 09:00" },
      "app:HB-30180": { kind: "country", status: "booking", chan: "b2b", stage: "booking-paid", partner: "partner:emirates-homes", accept: "accepted", parent: "req:58483", client: "client:tarasova", sourcer: "agent:usr_c04d77", po: "PO-10541", country: "ОАЭ, Абу-Даби", counted: "1", created: "10.12.2026 09:00" },

      /* ===== Страница партнёра 16 (Ахмед Рашид, Emirates Homes) ===== */
      "app:HB-30192": { kind: "country", status: "new", chan: "site", stage: "-", partner: "partner:emirates-homes", accept: "waiting", acceptDeadline: "09:49", po: "PO-10614", country: "ОАЭ, Абу-Даби", counted: "1", created: "12.12.2026 09:34", client: "client:ahmetova" },
      "app:HB-30193": { kind: "country", status: "qualification", chan: "b2b", stage: "reached", partner: "partner:emirates-homes", accept: "accepted", acceptedAt: "11.12.2026 12:08", parent: "req:58333", client: "client:lebedev", sourcer: "agent:usr_b7e310", po: "PO-10523", country: "ОАЭ, Рас-эль-Хайма", counted: "1", created: "11.12.2026 12:00" },
      "req:58333": { kind: "request", status: "in-work", chan: "b2b", mode: "staff", client: "client:lebedev", sourcer: "agent:usr_b7e310", po: "PO-10615", owner: "-", counted: "0", country: "ОАЭ", created: "11.12.2026 11:50" },
      "app:HB-30194": { kind: "country", status: "booking", chan: "b2b", stage: "booking-signed", partner: "partner:emirates-homes", accept: "accepted", acceptedAt: "08.12.2026 10:41", parent: "req:58340", client: "client:sidorov", sourcer: "agent:usr_c04d77", po: "PO-10530", country: "ОАЭ, Дубай", counted: "1", created: "08.12.2026 10:30" },
      "req:58340": { kind: "request", status: "in-work", chan: "b2b", mode: "staff", client: "client:sidorov", sourcer: "agent:usr_c04d77", po: "PO-10528", owner: "-", counted: "0", country: "ОАЭ", created: "08.12.2026 10:20" },
      "prj:58344": { kind: "project", status: "booking", chan: "b2b", stage: "booking-signed", partner: "partner:emirates-homes", accept: "-", parent: "app:HB-30194", client: "client:sidorov", sourcer: "agent:usr_c04d77", po: "PO-10533", country: "Marina Sorrel, Dubai Marina", counted: "1", created: "10.12.2026 12:00" },
      "app:HB-30118": { kind: "country", status: "won", chan: "b2b", stage: "spa-pay", partner: "partner:emirates-homes", accept: "accepted", acceptedAt: "02.12.2026 09:15", parent: "req:58489", client: "client:kovaleva", sourcer: "agent:usr_d19a03", po: "PO-10616", country: "ОАЭ, Шарджа", counted: "1", created: "02.12.2026 09:00" },
      "req:58489": { kind: "request", status: "deal", chan: "b2b", mode: "staff", client: "client:kovaleva", sourcer: "agent:usr_d19a03", po: "PO-10455", owner: "-", counted: "0", country: "ОАЭ", created: "02.12.2026 08:50" },
      "prj:58490": { kind: "project", status: "won", chan: "b2b", stage: "spa", partner: "partner:emirates-homes", accept: "-", parent: "app:HB-30118", client: "client:kovaleva", sourcer: "agent:usr_d19a03", po: "PO-10464", country: "Seaside Residences, Шарджа", counted: "1", created: "05.12.2026 12:00" },
      "app:HB-30090": { kind: "country", status: "lost", chan: "site", stage: "-", partner: "partner:emirates-homes", accept: "accepted", acceptedAt: "27.11.2026 16:02", po: "PO-10410", country: "ОАЭ, Дубай", counted: "1", created: "27.11.2026 16:00", lostReason: "bought-else" },
      "app:HB-30169": { kind: "country", status: "new", chan: "b2b", partner: "partner:emirates-homes", accept: "timeout", country: "ОАЭ, Дубай", counted: "1", created: "11.12.2026 17:05" },
      "app:HB-30127": { kind: "country", status: "new", chan: "b2b", partner: "partner:emirates-homes", accept: "refused", country: "ОАЭ, Шарджа", counted: "1", created: "10.12.2026 11:56" },
      "app:HB-30133": { kind: "country", status: "new", chan: "b2b", partner: "partner:emirates-homes", accept: "timeout", country: "ОАЭ, Абу-Даби", counted: "1", created: "06.12.2026 09:32" },

      /* ===== B2C (11) ===== */
      "req:58310": { kind: "request", status: "qualification", chan: "b2c", mode: "text-ai", client: "client:frolov", po: "PO-10520", counted: "0", country: "не выбрана", created: "12.12.2026 10:20" },
      "req:58298": { kind: "request", status: "in-work", chan: "b2c", mode: "staff", client: "client:andreeva", po: "PO-10517", counted: "0", country: "ОАЭ, Таиланд", created: "10.12.2026 15:05" },
      "app:HB-30171": { kind: "country", status: "in-work", chan: "b2c", partner: "partner:emirates-homes", accept: "accepted", parent: "req:58298", client: "client:andreeva", po: "PO-10518", country: "ОАЭ", counted: "1", created: "10.12.2026 15:40" },
      "prj:58320": { kind: "project", status: "showing", chan: "b2c", partner: "partner:emirates-homes", parent: "app:HB-30171", client: "client:andreeva", po: "PO-10519", country: "Dubai Marina Lantern", counted: "1", created: "11.12.2026 12:10" },
      "app:HB-30172": { kind: "country", status: "new", chan: "b2c", partner: "-", accept: "-", parent: "req:58298", client: "client:andreeva", po: "PO-10521", country: "Таиланд", counted: "1", created: "10.12.2026 15:41" },
      "req:rq_b7d20": { kind: "request", status: "new", chan: "b2c", mode: "text-ai", client: "client:sokolova", po: "PO-10522", counted: "1", confirmed: "0", country: "ОАЭ, из рекламы", created: "12.12.2026 09:10" },
      "app:HB-30190": { exists: "0", kind: "country", status: "new", chan: "b2c", partner: "-", accept: "-", parent: "req:rq_b7d20", client: "client:sokolova", country: "ОАЭ", counted: "1" },
      "req:58281": { kind: "request", status: "in-work", chan: "b2c", mode: "voice-ai", client: "client:timofeev", sourcer: "agent:usr_a1c9f2", po: "PO-10512", counted: "0", country: "Турция", created: "06.12.2026 14:30" },
      "app:HB-30165": { kind: "country", status: "deal", chan: "b2c", partner: "partner:antalya-prime", accept: "accepted", parent: "req:58281", client: "client:timofeev", po: "PO-10513", country: "Турция", counted: "1", created: "06.12.2026 15:02" },
      "req:58240": { kind: "request", status: "lost", chan: "b2c", mode: "text-ai", client: "client:voronin", po: "PO-10498", counted: "0", country: "Испания", lostReason: "no-reply", created: "03.12.2026 11:15" },
      "app:HB-30158": { kind: "country", status: "lost", chan: "b2c", partner: "partner:costa-sol", accept: "accepted", parent: "req:58240", client: "client:voronin", po: "PO-10499", country: "Испания", lostReason: "no-reply", counted: "1", created: "03.12.2026 11:40" },
      "req:58330": { kind: "request", status: "qualification", chan: "b2c", mode: "text-ai", client: "client:andreeva", po: "PO-10525", counted: "0", country: "ОАЭ, Португалия", created: "12.12.2026 11:30" },
      "app:HB-30181": { kind: "country", status: "new", chan: "b2c", partner: "-", accept: "-", parent: "req:58330", client: "client:andreeva", po: "PO-10526", country: "Португалия", counted: "1", created: "12.12.2026 11:32" },

      /* ===== Медиапартнёры (15) ===== */
      "app:HB-30301": { kind: "country", status: "in-work", chan: "media", partner: "-", client: "client:zaharov", po: "PO-10602", country: "ОАЭ, Дубай", counted: "1", created: "10.12.2026 12:00", parent: "req:58412" },
      "req:58412": { kind: "request", status: "in-work", chan: "media", client: "client:zaharov", po: "PO-10601", counted: "0", country: "ОАЭ, Таиланд, Испания", created: "10.12.2026 11:50" },
      "prj:58430": { kind: "project", status: "showing", chan: "media", client: "client:zaharov", po: "PO-10605", country: "Amberfold Estate", counted: "1", created: "11.12.2026 12:00", parent: "app:HB-30301" },
      "app:HB-30302": { kind: "country", status: "qualification", chan: "media", partner: "-", client: "client:zaharov", po: "PO-10603", country: "Таиланд, Пхукет", counted: "1", created: "10.12.2026 12:05", parent: "req:58412" },
      "app:HB-30311": { kind: "country", status: "new", chan: "media", partner: "-", client: "client:zaharov", po: "PO-10612", country: "Испания, Марбелья", counted: "1", created: "12.12.2026 10:00", parent: "req:58420" },
      "req:58420": { kind: "request", status: "qualification", chan: "media", client: "client:zaharov", po: "PO-10611", counted: "0", country: "Испания", created: "12.12.2026 09:55" },
      "req:rq_m4c18": { kind: "request", status: "new", chan: "media", mode: "voice-ai", client: "client:belova", po: "PO-10608", counted: "1", country: "без страны", created: "12.12.2026 11:00" },
      "app:HB-30288": { kind: "country", status: "deal", chan: "media", partner: "-", client: "client:krylov", po: "PO-10591", country: "Турция, Анталья", counted: "1", created: "05.12.2026 12:00", parent: "req:58377" },
      "req:58377": { kind: "request", status: "deal", chan: "media", client: "client:krylov", po: "PO-10590", counted: "0", country: "Турция", created: "05.12.2026 11:50" },
      "prj:58391": { kind: "project", status: "booking", chan: "media", client: "client:krylov", po: "PO-10594", country: "Aqua Residences", counted: "1", created: "08.12.2026 12:00", parent: "app:HB-30288" },
      "app:HB-30295": { kind: "country", status: "lost", chan: "media", partner: "-", client: "client:martynova", po: "PO-10599", country: "Испания, Аликанте", counted: "1", created: "06.12.2026 12:00", parent: "req:58390" },
      "req:58390": { kind: "request", status: "lost", chan: "media", client: "client:martynova", po: "PO-10598", counted: "0", country: "Испания", created: "06.12.2026 11:50" },
      "app:HB-30310": { kind: "country", status: "in-work", chan: "media", partner: "-", client: "client:isaeva", po: "PO-10609", country: "Португалия, Лиссабон", counted: "1", created: "03.12.2026 12:00" },

      /* ===== Сортировка входящих (07): запись srt на каждую строку списка; лиды ld_* без номера, тип определяется при разборе ===== */
      "srt:ld_7a21c": { sortSt: "new", type: "b2c", pending: "-", client: "client:zaharova", po: "PO-10627", key: "ld_7a21c" },
      "srt:ld_5be90": { sortSt: "progress", type: "b2c", pending: "-", client: "client:ilin", po: "PO-10509", key: "ld_5be90" },
      "srt:58305": { sortSt: "done", type: "b2c", pending: "-", key: "58305" },
      "srt:HB-30191": { sortSt: "done", type: "b2c", pending: "-", key: "HB-30191" },
      "srt:58312": { sortSt: "done", type: "media", pending: "-", key: "58312" },
      "srt:ld_c93d0": { sortSt: "lost", type: "media", pending: "-", client: "client:fedorov", po: "PO-10507", key: "ld_c93d0" },
      "srt:ld_e1f44": { sortSt: "unclassified", type: "-", pending: "-", client: "client:sokolov-m", po: "-", key: "ld_e1f44", typeSource: "-", sourceCategory: "-", leadSource: "-", formName: "-" },
      "srt:58210": { sortSt: "done", type: "b2b", pending: "-", key: "58210" },
      "srt:HB-30141": { sortSt: "done", type: "b2b", pending: "-", key: "HB-30141" },
      "srt:58301": { sortSt: "done", type: "b2b", pending: "-", key: "58301" },
      "srt:rq_k2m91": { sortSt: "done", type: "b2b", pending: "-", key: "rq_k2m91" },
      "srt:58277": { sortSt: "done", type: "b2b", pending: "-", key: "58277" },
      "srt:ld_0a118": { sortSt: "progress", type: "-", pending: "-", client: "client:belov-n", po: "PO-09877", key: "ld_0a118" },
      /* ld_e1f44 после разбора как спам/медиа/B2B/B2C появляется строкой в списках 10, 11, 12, 15 (show-if по srt:ld_e1f44.type) */
      "spam:ld_e1f44": { exists: "0", name: "Максим Соколов", state: "spam", score: "-", manual: "1", alive: "0" },

      "req:58305": { kind: "request", status: "new", chan: "b2c", mode: "voice-ai", client: "client:romanova", po: "PO-10508", counted: "0", country: "Таиланд", created: "12.12.2026 11:22" },
      "app:HB-30191": { kind: "country", status: "new", chan: "b2c", partner: "-", accept: "-", parent: "req:58305", client: "client:romanova", po: "PO-10613", country: "Таиланд", counted: "1", created: "12.12.2026 11:25" },
      "req:58312": { kind: "request", status: "new", chan: "media", mode: "staff", client: "client:nurlanov", po: "PO-10628", counted: "0", country: "не выбрана", created: "11.12.2026 20:10" },


      /* ===== ld_e1f44 после разбора на 07: свои заготовки для списков 12 (B2B), 11 (B2C), 15 (медиа); действие на 07 ставит exists=1 ===== */
      "req:rq_e1f44": { exists: "0", kind: "request", status: "new", type: "b2b", chan: "b2b", mode: "staff", client: "client:sokolov-m", sourcer: "-", partner: "-", accept: "-", stage: "-", po: "-", owner: "-", counted: "1", country: "не выбрана", created: "11.12.2026 09:31", lsrc: "-", scat: "-", form: "-", tsrc: "B2B" },
      "req:rq_e1f44c": { exists: "0", kind: "request", status: "new", type: "b2c", chan: "b2c", mode: "staff", client: "client:sokolov-m", sourcer: "-", partner: "-", accept: "-", stage: "-", po: "-", owner: "-", counted: "1", country: "не выбрана", created: "11.12.2026 09:31", lsrc: "-", scat: "-", form: "-", tsrc: "B2C" },
      "req:rq_e1f44m": { exists: "0", kind: "request", status: "new", type: "media", chan: "media", mode: "staff", client: "client:sokolov-m", sourcer: "-", partner: "-", accept: "-", stage: "-", po: "-", owner: "-", counted: "1", country: "не выбрана", created: "11.12.2026 09:31", lsrc: "-", scat: "-", form: "-", tsrc: "B2C" },

      /* ===== Неразобранные обращения (08) ===== */
      "unc:PO-20931": { name: "Аркадий Лебедев", status: "new", owner: "-", category: "-", apptype: "-", created: "12.12.2026 09:41" },
      "unc:PO-20927": { name: "Белла Соколова", status: "in-work", owner: "Анна Петрова", category: "-", apptype: "-", created: "12.12.2026 08:15" },
      "unc:PO-20915": { name: "Валерий Орлов", status: "in-work", owner: "Илья Волков", category: "-", apptype: "-", created: "11.12.2026 17:02" },
      "unc:ld_e1f44": { card: "req:ld_e1f44", name: "Максим Соколов", status: "new", owner: "-", category: "-", apptype: "-", created: "11.12.2026 09:31" },
      "unc:PO-20898": { name: "Даурен Ахметов", status: "new", owner: "-", category: "-", apptype: "-", created: "10.12.2026 19:48" },
      "unc:PO-20902": { name: "Герман Ким", status: "done", owner: "Анна Петрова", category: "-", apptype: "-", created: "11.12.2026 11:30" },
      "unc:PO-20880": { name: "Елисей Титов", status: "done", owner: "Илья Волков", category: "-", apptype: "-", created: "10.12.2026 10:05", bitrix: "failed" },

      /* ===== Спам (10) ===== */
      "spam:1": { name: "Артур Орлов", state: "spam", score: "31", manual: "1", alive: "1" }, "spam:2": { name: "Богдан Сидоров", state: "spam", score: "92", manual: "0", alive: "0" },
      "spam:3": { name: "Вадим Кузнецов", state: "spam", score: "78", manual: "0", alive: "0" }, "spam:4": { name: "Гульнара Ахметова", state: "spam", score: "44", manual: "0", alive: "1" },
      "spam:5": { name: "Дмитрий Волков", state: "spam", score: "27", manual: "1", alive: "1" },

      /* ===== Требуется сотрудник (09): флаг «нужен человек» у бесед ===== */
      "chat:dev-call": { flagged: "1", owner: "-", cause: "ai", late: "1", kind: "noapp" }, "chat:wa-unknown": { flagged: "1", owner: "-", cause: "closer", late: "1", kind: "noapp" },
      "chat:rq_k2m91": { flagged: "1", owner: "-", cause: "sourcer", late: "1", kind: "app" }, "chat:HB-30141": { flagged: "1", owner: "-", cause: "closer", late: "1", kind: "app" },
      "chat:58210": { flagged: "1", owner: "-", cause: "sourcer", late: "1", kind: "app" }, "chat:58301": { flagged: "1", owner: "-", cause: "closer", late: "0", kind: "app" },
      "chat:58277": { flagged: "1", owner: "-", cause: "ai", late: "0", kind: "app" }, "chat:cl_7d20c4": { flagged: "1", owner: "-", cause: "ai", late: "0", kind: "app" },
      "chat:agent-no-app": { flagged: "1", owner: "-", cause: "sourcer", late: "0", kind: "noapp" }, "chat:HB-30150": { flagged: "1", owner: "-", cause: "ai", late: "0", kind: "app" },

      /* ===== Холодная база (13) ===== */
      "cold:c1": { name: "Аркадий Лебедев", status: "calling", caller: "Анна Петрова" },
      "cold:c2": { name: "Бауыржан Нурпеисов", status: "answered", caller: "-" },
      "cold:c3": { name: "Виталий Сидоров", status: "converted", caller: "Илья Волков" },
      "cold:c4": { name: "Глеб Ковалёв", status: "nurturing", caller: "-" },
      "cold:c5": { name: "Даниил Беляев", status: "closed", caller: "Сергей Ким" },
      "cold:c6": { name: "Ефим Панин", status: "lost", caller: "Анна Петрова" },
      "cold:c7": { name: "Ждан Тимофеев", status: "calling", caller: "Сергей Ким" },
      "cold:c8": { name: "Зиновий Назаров", status: "none", caller: "-" },
      "app:HB-30197": { kind: "country", status: "selection", chan: "b2b", partner: "-", accept: "-", client: "client:sidorov", po: "PO-10492", country: "ОАЭ", counted: "1", created: "10.12.2026 12:00" },
      "app:HB-30198": { kind: "country", status: "new", chan: "b2b", partner: "-", accept: "-", client: "client:sidorov", po: "PO-10493", country: "Таиланд", counted: "1", created: "10.12.2026 12:00" },

      /* ===== Маршрутизация (17): очередь канона страницы 39 и журнал решений ===== */
      "queue:main": { mode: "rotation", onduty: "Анна Петрова", next: "Илья Волков", single: "Анна Петрова", unpinned: "7" },
      "queue:m-anna": { name: "Анна Петрова", inQueue: "1" }, "queue:m-ilya": { name: "Илья Волков", inQueue: "1" },
      "queue:m-sergey": { name: "Сергей Ким", inQueue: "1" }, "queue:m-darya": { name: "Дарья Осокина", inQueue: "1" },
      "queue:m-maria": { name: "Мария Орлова", inQueue: "0" },
      "route:rd-0877": { state: "none", out: "nobody", by: "auto", cc: "Таиланд", created: "12.12.2026 08:07" }, "route:rd-1544": { state: "timeout", out: "timeout", by: "auto", cc: "ОАЭ", created: "11.12.2026 17:20" },
      "route:rd-1502": { state: "manual", out: "assigned", by: "manual", cc: "Испания", created: "11.12.2026 15:02" },
      "route:rd-1488": { state: "refused", out: "declined", by: "auto", cc: "ОАЭ", created: "10.12.2026 12:08" }, "route:rd-0912": { state: "assigned", out: "assigned", by: "auto", cc: "ОАЭ", created: "10.12.2026 09:12" },
      "route:rd-0615": { state: "none", out: "nocover", by: "auto", cc: "Турция", created: "10.12.2026 06:15" },
      "route:rd-0411": { state: "assigned", out: "assigned", by: "auto", cc: "Таиланд", created: "02.08.2026 04:11" },
      "route:rd-m1": { exists: "0", state: "manual", src: "rd-0877", out: "assigned", by: "manual", cc: "Таиланд", created: "14.12.2026 12:00" }, "route:rd-m2": { exists: "0", state: "manual", src: "rd-0615", out: "assigned", by: "manual", cc: "Турция", created: "14.12.2026 12:00" },
      "conflict:1": { state: "open", kind: "dual" }, "conflict:2": { state: "open", kind: "dual" }, "conflict:3": { state: "open", kind: "identity" },

      /* ===== Переоткрытие (18): запросы и их карточки (id по странице 18, переименованы каноном) ===== */
      "reopen:r-58486": { atype: "request", sourcer: "Ирина Соколова", cause: "none", by: "none", created: "11.12.2026 16:20", state: "review", tgt: "t1", title: "Переоткрытие · 58486", sub: "Обращение FB-2041" }, "reopen:r-30142": { atype: "country", sourcer: "Марат Алиев", cause: "none", by: "none", created: "11.12.2026 11:05", state: "review", tgt: "t2", title: "Переоткрытие · HB-30324", sub: "Обращение FB-2038" }, "reopen:r-30144": { atype: "project", sourcer: "Ирина Соколова", cause: "none", by: "none", created: "10.12.2026 18:40", state: "review", tgt: "t3", title: "Переоткрытие · HB-30326", sub: "Обращение FB-2036" },
      "reopen:r-rq-k2m91": { atype: "request", sourcer: "Ольга Ким", cause: "none", by: "none", created: "10.12.2026 09:12", state: "review", tgt: "t4", title: "Переоткрытие · Всеволод Соколов", sub: "Заявка HB-31036" }, "reopen:r-30119": { atype: "country", sourcer: "Денис Орлов", cause: "Клиент снова готов", by: "Анна Петрова", created: "08.12.2026 14:30", state: "approved", tgt: "t5", title: "Переоткрытие · HB-30327", sub: "Обращение FB-2019" }, "reopen:r-58487": { atype: "request", sourcer: "Марат Алиев", cause: "Ошибка менеджера", by: "Илья Волков", created: "05.12.2026 12:00", state: "partial", tgt: "t6", title: "Переоткрытие · 58487", sub: "Обращение FB-2012" },
      "reopen:r-30133": { atype: "project", sourcer: "Ирина Соколова", cause: "Ошибка менеджера", by: "Сергей Ким", created: "03.12.2026 10:15", state: "approved", tgt: "t7", title: "Переоткрытие · HB-30328", sub: "Обращение FB-2004" }, "reopen:r-30127": { atype: "country", sourcer: "Ольга Ким", cause: "Клиент снова готов", by: "Анна Петрова", created: "02.12.2026 17:50", state: "rejected", tgt: "t8", title: "Переоткрытие · HB-30329", sub: "Обращение FB-1998" },
      "req:58486": { kind: "request", status: "lost", chan: "b2b", client: "client:zaitsev", sourcer: "agent:usr_a1c9f2", po: "PO-10631", counted: "0", country: "3 закрытые страны", created: "08.12.2026 10:00" },
      "app:HB-30324": { kind: "country", status: "lost", chan: "b2b", partner: "partner:siam-estate", accept: "-", client: "client:ahmetova", sourcer: "agent:usr_b7e310", po: "PO-10633", country: "Таиланд, Пхукет", counted: "1" },
      "prj:30326": { kind: "project", status: "lost", chan: "b2b", partner: "partner:emirates-homes", accept: "-", client: "client:zaitsev", sourcer: "agent:usr_a1c9f2", po: "PO-10635", country: "Amberfold Estate, Juniper Row", counted: "1" },
      "req:rq_n7d31": { kind: "request", status: "lost", chan: "b2b", sourcer: "agent:usr_c04d77", po: "-", counted: "0", country: "без страны" },
      "app:HB-30327": { kind: "country", status: "new", chan: "b2b", partner: "-", accept: "-", sourcer: "agent:usr_d19a03", po: "PO-10636", country: "Турция, Анталья", counted: "1" },
      "req:58487": { kind: "request", status: "new", chan: "b2b", sourcer: "agent:usr_b7e310", po: "PO-10637", counted: "0", country: "3 закрытые страны" },
      "prj:30328": { kind: "project", status: "new", chan: "b2b", partner: "-", sourcer: "agent:usr_a1c9f2", po: "PO-10470", country: "Marina Heights, 2BR", counted: "1" },
      "app:HB-30329": { kind: "country", status: "lost", chan: "b2b", partner: "-", sourcer: "agent:usr_c04d77", po: "PO-10466", country: "Испания, Марбелья", counted: "1" },

      /* ===== Разговоры страницы 19 «Отложили покупку» (40 штук: c1-c6 нарисованы в разметке, c7-c40 строит код ниже) ===== */
      "dconv:c1": { name: "Алексей Иванов", phone: "+971 50 000 00 31", status: "waiting", exception: "1", owner: "Анна Петрова", lead: "Чарли (AI-ассистент)", line: "WhatsApp, основная", ready: "R2", noans: "1", today: "1" },
      "dconv:c2": { name: "Борис Петров", phone: "+66 80 000 00 32", status: "postponed", exception: "0", owner: "Илья Волков", lead: "Илья Волков", line: "WhatsApp, Таиланд", ready: "R3", noans: "0", today: "0" },
      "dconv:c3": { name: "Имя не получено", phone: "-", status: "waiting", exception: "1", owner: "-", lead: "никто", line: "Линия не определена", ready: "Не оценена", noans: "1", today: "0" },
      "dconv:c4": { name: "Гаухар Ахметова", phone: "+7 701 000 00 34", status: "work", exception: "0", owner: "Мария Соколова", lead: "Чарли (AI-ассистент)", line: "WhatsApp, основная", ready: "R1", noans: "0", today: "1" },
      "dconv:c5": { name: "Давлет Волков", phone: "+971 55 000 00 35", status: "pause", exception: "0", owner: "Анна Петрова", lead: "Анна Петрова", line: "WhatsApp, основная", ready: "R2", noans: "0", today: "0" },
      "dconv:c6": { name: "Екатерина Мартынова", phone: "+34 600 000 118", status: "closed", exception: "0", owner: "Мария Соколова", lead: "никто", line: "WhatsApp, основная", ready: "R0", noans: "0", today: "0" },
      "pause:p1": { state: "due" }, "pause:p2": { state: "set" }, "pause:p3": { state: "set" },
      "req:58485": { kind: "request", status: "new", chan: "b2b", client: "client:morozov", counted: "0", country: "ОАЭ" }
    },
    people: { admin: "Анна Петрова" }
  });

  /* Заголовок и подпись шторок (title, sub) для общих окон: показываются через data-f="$.title" и "$.sub" при открытии из строки */
  var extra = {};
  Object.keys(S).forEach(function (id) {
    var m = /^(app|req|prj|srt):(.+)$/.exec(id), e = S[id];
    if (!m) return;
    var k = m[2], c = e.client && S[e.client] ? S[e.client].name : "", num;
    if (m[1] === "srt") num = /^ld_/.test(k) ? k : (/^HB-/.test(k) ? k : (/^rq_/.test(k) ? e.hb || k : k));
    else if (/^HB-/.test(k)) num = k; else if (/^rq_/.test(k)) num = e.hb || k; else num = k;
    var sub = [e.po && e.po !== "-" ? e.po : "", c, e.country || ""].filter(Boolean).join(" · ");
    extra[id] = { title: num, sub: sub };
  });
  /* srt берёт данные у одноимённой заявки */
  Object.keys(extra).forEach(function (id) {
    if (id.indexOf("srt:") !== 0) return;
    var k = id.slice(4), twin = ["app:", "req:", "prj:"].map(function (p) { return extra[p + k]; }).filter(Boolean)[0];
    if (twin && !/^ld_/.test(k)) extra[id].sub = twin.sub;
  });
  Object.keys(S).forEach(function (id) {
    var m = /^unc:(.+)$/.exec(id);
    if (m) extra[id] = { title: S[id].name, sub: m[1] + " · принята " + (S[id].created || "") };
  });

  /* Данные для общих шторок (доработка 2): факты шторки показывают данные нажатой строки.
     Поля собираются из канона: номер, родитель, клиент и телефон, Sourcer, партнёр, даты, а также источник (страницы 11 и 15) из строк списков. */
  var dupClients = { "client:morozov": 1, "client:lebedev": 1, "client:sidorov": 1 };
  var srcFacts = {"req:58310": {"tsrc": "B2C","scat": "Social Media","lsrc": "Instagram","form": "Instagram DM","adp": "Tavrel Media","adpl": "Instagram","utm": "instagram / paid / dec_reels"},"req:58298": {"tsrc": "B2C","scat": "Messengers","lsrc": "WhatsApp","form": "WhatsApp Sales Line","adp": "-","adpl": "-","utm": "-"},"app:HB-30171": {"tsrc": "B2C","scat": "Messengers","lsrc": "WhatsApp","form": "WhatsApp Sales Line","adp": "-","adpl": "-","utm": "-"},"prj:58320": {"tsrc": "B2C","scat": "Messengers","lsrc": "WhatsApp","form": "WhatsApp Sales Line","adp": "-","adpl": "-","utm": "-"},"app:HB-30172": {"tsrc": "B2C","scat": "Messengers","lsrc": "WhatsApp","form": "WhatsApp Sales Line","adp": "-","adpl": "-","utm": "-"},"req:rq_b7d20": {"tsrc": "B2C","scat": "Landing Pages","lsrc": "Facebook","form": "Blue Marina Quiz","adp": "Tavrel Media","adpl": "Facebook","utm": "facebook / cpc / bluemarina_dec"},"req:58281": {"tsrc": "B2C","scat": "Platform","lsrc": "Catalog","form": "Personal Consultation Modal","adp": "-","adpl": "-","utm": "google / organic"},"app:HB-30165": {"tsrc": "B2C","scat": "Platform","lsrc": "Catalog","form": "Personal Consultation Modal","adp": "-","adpl": "-","utm": "google / organic"},"req:58240": {"tsrc": "B2C","scat": "Messengers","lsrc": "Telegram","form": "Telegram Bot Чарли","adp": "-","adpl": "-","utm": "-"},"app:HB-30158": {"tsrc": "B2C","scat": "Messengers","lsrc": "Telegram","form": "Telegram Bot Чарли","adp": "-","adpl": "-","utm": "-"},"req:58330": {"tsrc": "B2C","scat": "Landing Pages","lsrc": "Google","form": "Португалия Landing","adp": "-","adpl": "-","utm": "google / cpc / pt_golden_visa"},"app:HB-30181": {"tsrc": "B2C","scat": "Landing Pages","lsrc": "Google","form": "Португалия Landing","adp": "-","adpl": "-","utm": "google / cpc / pt_golden_visa"},"app:HB-30301": {"tsrc": "B2C","scat": "Social Media","lsrc": "Instagram","form": "Instagram DM","adp": "Tavrel Media","adpl": "Instagram","utm": "instagram / paid / dec_reels","link": "Текст и заказ"},"prj:58430": {"tsrc": "B2C","scat": "Social Media","lsrc": "Instagram","form": "Instagram DM","adp": "Tavrel Media","adpl": "Instagram","utm": "instagram / paid / dec_reels","link": "Текст и заказ"},"app:HB-30302": {"tsrc": "B2C","scat": "Social Media","lsrc": "Instagram","form": "Instagram DM","adp": "Tavrel Media","adpl": "Instagram","utm": "instagram / paid / dec_reels","link": "Текст и заказ"},"app:HB-30311": {"tsrc": "B2C","scat": "Social Media","lsrc": "Instagram","form": "Instagram DM","adp": "Tavrel Media","adpl": "Instagram","utm": "instagram / paid / dec_reels","link": "Текст и заказ"},"req:rq_m4c18": {"tsrc": "B2C","scat": "Landing Pages","lsrc": "Facebook","form": "Blue Marina Quiz","adp": "Tavrel Media","adpl": "Facebook","utm": "facebook / cpc / bluemarina_dec","link": "Только заказ"},"app:HB-30288": {"tsrc": "B2C","scat": "Landing Pages","lsrc": "Google","form": "Portugal Landing","adp": "Tavrel Media","adpl": "Google","utm": "google / cpc / pt_dec","link": "Только текст"},"prj:58391": {"tsrc": "B2C","scat": "Landing Pages","lsrc": "Google","form": "Portugal Landing","adp": "Tavrel Media","adpl": "Google","utm": "google / cpc / pt_dec","link": "Только текст"},"app:HB-30295": {"tsrc": "B2C","scat": "Landing Pages","lsrc": "Facebook","form": "Blue Marina Quiz","adp": "Tavrel Media","adpl": "Facebook","utm": "facebook / cpc / bluemarina_dec","link": "Текст и заказ"},"app:HB-30310": {"tsrc": "B2C","scat": "Landing Pages","lsrc": "Google","form": "Portugal Landing","adp": "Tavrel Media","adpl": "Google","utm": "google / cpc / pt_dec","link": "Только текст"}};
  Object.keys(S).forEach(function (id) {
    var m = /^(app|req|prj):(.+)$/.exec(id), e = S[id];
    if (!m) return;
    var cl = e.client && S[e.client] ? S[e.client] : null, sr = e.sourcer && S[e.sourcer] ? S[e.sourcer] : null;
    var pt = e.partner && S[e.partner] ? S[e.partner] : null, par = e.parent && S[e.parent] ? S[e.parent] : null;
    var created = e.created || "", f = extra[id] || (extra[id] = {});
    f.clientName = cl ? cl.name : e.clientName && e.clientName !== "-" ? e.clientName : "Без имени";
    f.clientPhone = cl ? cl.phone : e.clientPhone || "-";
    f.sourcerName = sr ? sr.name : "-";
    f.sourcerCo = sr ? sr.company : "-";
    f.sourcerFull = sr ? sr.name + ", " + sr.company : "-";
    f.partnerFull = pt ? pt.closer + " (" + pt.name + ")" : "Не назначен";
    f.dateSent = created ? created.split(" ")[0] : "-";
    f.sentFull = created ? created.replace(" ", ", ") : "-";
    f.idLine = /^rq_/.test(m[2]) ? m[2] + ", в Bitrix нет" : (extra[id].title || m[2]);
    f.today = created.indexOf("12.12.2026") === 0 ? "1" : "0";
    if (m[1] === "prj") f.viewing = id === "prj:58301" ? "19.12.2026, 12:00, подтверждён 12.12 12:05" : "Не назначен";
    if (par) {
      var pe = extra[e.parent] || {}, pk = e.parent.split(":")[0];
      f.parentRef = pk === "req" ? pe.title + " · " + par.po : pe.title + " · " + String(par.country || "").split(",")[0];
      f.parentRef2 = pk === "req" ? (par.country || "Страна не выбрана") + " · " + e.parent.split(":")[1] + " · " + par.po : f.parentRef;
    } else { f.parentRef = "-"; f.parentRef2 = "-"; }
    if (e.chan === "b2b") f.multiAgent = e.client && dupClients[e.client] ? "1" : "0";
    var sf = srcFacts[id];
    if (sf) Object.keys(sf).forEach(function (k) { f[k] = sf[k]; });
  });
  ["rq_e1f44c", "rq_e1f44m"].forEach(function (k) { if (extra["req:" + k]) extra["req:" + k].title = "Request rq_e1f44"; });
  /* Разговоры 19, c7-c40: распределение равно сводке страницы (состояния: ждёт 7, в работе 9, отложил 9, пауза 3, закрыт 11, передан 1; готовность R0 6, R1 11, R2 9, R3 4, R4 1, не оценена 9) */
  (function () {
    var st = [], ready = [], rep = function (arr, v, n) { for (var i = 0; i < n; i++) arr.push(v); };
    rep(st, "waiting", 5); rep(st, "work", 8); rep(st, "postponed", 8); rep(st, "pause", 2); rep(st, "closed", 10); rep(st, "transferred", 1);
    rep(ready, "R0", 5); rep(ready, "R1", 10); rep(ready, "R2", 7); rep(ready, "R3", 3); rep(ready, "R4", 1); rep(ready, "Не оценена", 8);
    var sur = ["Громов", "Исаев", "Лаптев", "Макаров", "Никитин", "Овчинников", "Панов", "Рябов", "Савин", "Тихонов", "Ушаков", "Фомин", "Хохлов", "Цветков", "Чернов", "Шубин", "Щербаков", "Яковлев", "Абрамов", "Баранов", "Воронцов", "Гусев", "Дьяков", "Ермолов", "Зуев", "Игнатов", "Калинин", "Лукин", "Мельников", "Носов", "Осокин", "Попов", "Родин", "Сафонов"];
    var first = ["Антон", "Борис", "Вадим", "Глеб", "Денис", "Егор", "Ждан", "Захар", "Игорь", "Кирилл", "Леонид", "Максим", "Никита", "Олег", "Павел", "Роман", "Семён", "Тимур", "Ульян", "Фёдор"], pre = ["+971 50", "+7 701", "+90 500", "+34 600", "+66 80"];
    var leads = ["Чарли (AI-ассистент)", "Анна Петрова", "Илья Волков", "Мария Соколова", "никто"], lines = ["WhatsApp, основная", "WhatsApp, Таиланд", "Линия не определена"];
    var ctry = ["ОАЭ", "Таиланд", "Испания", "Турция"], asks = ["Апартаменты у моря до 400 тыс.", "Вилла для семьи, весной", "Инвестиция с арендой", "Квартира для переезда", "Нужны цены и планировки", "Ипотека или рассрочка", "Участок под строительство", "Дом рядом со школой"];
    var due = ["сегодня", "14.12.2026", "16.12.2026", "18.12.2026", "22.12.2026", "10.01.2027", "15.02.2027"], what = ["Позвонить", "Написать", "Вернуться к разговору"];
    var back = ["вчера", "2 дн. назад", "3 дн. назад", "5 дн. назад", "9 дн. назад", "14 дн. назад"];
    var out = {}, todayLeft = 3;
    for (var i = 0; i < 34; i++) {
      var n = i + 7, sx = st[(i * 7) % 34], rx = ready[(i * 11) % 34], ld = leads[i % 5], tod = 0;
      if (todayLeft && (sx === "waiting" || sx === "work")) { tod = 1; todayLeft--; }
      var own = ld === "никто" ? "Ответственного нет" : "Ответственный: " + (ld.indexOf("Чарли") === 0 ? "Анна Петрова" : ld);
      out["dconv:c" + n] = {
        gen: "1", name: first[i % first.length] + " " + sur[i], title: first[i % first.length] + " " + sur[i], sub: "Разговор WhatsApp", pauseUntil: "-", pauseWhy: "-", phone: pre[i % 5] + (i === 4 || i === 9 ? " 000 02 " : " 000 00 ") + (50 + i), ask: asks[i % 8], status: sx, exception: "0",
        owner: ld === "никто" ? "-" : (ld.indexOf("Чарли") === 0 ? "Анна Петрова" : ld), lead: ld, ownerLine: own, line: i % 7 === 0 ? lines[2] : lines[i % 2], country: ctry[i % 4], countryLine: "Страна: " + ctry[i % 4],
        ready: rx, noans: sx === "waiting" ? "1" : "0", today: String(tod), lastIn: "Клиент: " + back[i % 6], lastOut: "Мы: " + (sx === "waiting" ? "не писали" : back[(i + 2) % 6]),
        msgs: "Сообщений " + (3 + (i * 5) % 14), nextDue: sx === "closed" || sx === "transferred" ? "Не назначен" : "Срок: " + due[i % 7], nextWhat: sx === "closed" || sx === "transferred" ? "" : what[i % 3]
      };
    }
    HBLiveDefine({ seed: out });
  })();
  /* разговоры 19: заголовок шторки, дата паузы и последний срок возврата (новые поля) */
  Object.keys(S).forEach(function (id) {
    if (id.indexOf("dconv:") !== 0) return;
    extra[id] = { title: S[id].name, sub: "Разговор WhatsApp", pauseUntil: "-", pauseWhy: "-" };
  });
  Object.keys(dupClients).forEach(function (c) { extra[c] = { multiAgent: "1" }; });
  ["client:kovaleva", "client:tarasova", "client:lebedev-e"].forEach(function (c) { extra[c] = { multiAgent: "0" }; });
  HBLiveDefine({ seed: extra });

  /* ===== Поля карточки (режим ?card=ID на страницах 22 и 23, шаблоны data-card-tpl) =====
     Список полей, их смысл и где они показываются: LIVE.md, раздел «Карточка», подраздел «Поля карточки»; verify/card/templates.md.
     Здесь: поля цепочки 58210 (req:58210, app:HB-30141..30143, prj:58301, req:rq_k2m91 и соседи по клиенту Морозову) со значениями,
     равными нынешнему тексту страниц 22 и 23. Поля, которые уже есть у заявок в других файлах (step, contactWith, stReason, addBudget, addTerm,
     addComment, email, pauseUntil ...), здесь не задаются. hist=full - у сущности есть своя статичная история и переписка в шаблоне карточки
     (у остальных в шаблоне пустые состояния); ad=1 - заявка из рекламы (шаблон «Request сайта»); addCountry=1, addProject=1 - у заявки работают
     кнопки «Добавить страну» и «Добавить проект» (заготовки HB-30341, HB-30342, HB-30344, prj:58601). */
  var MON = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  var NA = "не рекламная заявка";
  var srcOwn = { provider: NA, platform: NA, typeSource: "B2B", cat: "Platform", source: "Sourcer Portal", form: "Sourcer Transfer" };
  function mix(a, b) { var o = {}; Object.keys(a).forEach(function (k) { o[k] = a[k]; }); Object.keys(b).forEach(function (k) { o[k] = b[k]; }); return o; }
  var none = { budget: "-", goal: "-", criteria: "-", rooms: "-", agentComment: "-" };
  var card = {
    "req:58210": { number: "58210", rid: "rq_p7c20d", bitrix: "58210", provider: "-", platform: "-", typeSource: "B2B", cat: "Platform", source: "Sourcer Portal", form: "Передача клиента",
      typeLine: "Заявка клиента, 3 страны", budget: "до 1,2 млн USD", criteria: "Вилла, первая линия, сдача в 2027", rooms: "4", goal: "Для жизни и сдачи в аренду",
      agentComment: "Рассматривает рассрочку, готов приехать на показы в декабре.", addAt: "12.12.2026 08:50", addSet: "Бюджет, срок покупки, комментарий",
      addNotice: "О новых данных 12.12.2026 в 08:51: партнёрам ОАЭ и Таиланда.", dateText: "9 декабря", addCountry: "1", hist: "full",
      foreign: "Турция · 58044", foreignCard: "req:58044", foreignPlace: "Турция · Анталья", foreignDate: "12 декабря" },
    "req:rq_k2m91": { number: "-", rid: "rq_k2m91", bitrix: "-", provider: "mp-4410", platform: "meta-act-73920", typeSource: "B2B", cat: "Social Media", source: "Instagram",
      form: "Квиз «Подбор виллы»", typeLine: "Заявка клиента без страны", ad: "1", contactWith: "client", email: "v.lebedev@example.com", budget: "500-800 тыс. USD",
      criteria: "Апартаменты у моря", rooms: "2", goal: "Инвестиция", agentComment: "-", campaign: "mp-4410 · Дубай, виллы, декабрь", quizBudget: "500-800 тыс. USD",
      quizObject: "Апартаменты", quizTerm: "В течение полугода", srcLine: "Instagram, платная реклама", developer: "Vellora Properties", transferCat: "Реклама, с квизом",
      path: "Instagram, объявление mp-4410, переход 11.12.2026 21:10, форма на лендинге 21:14", score: "72", addCountry: "1", dateText: "11 декабря" },
    "app:HB-30141": mix(srcOwn, { number: "HB-30141", rid: "co_8f3a21", bitrix: "61204", head: "ОАЭ · Дубай", createdLong: "9 декабря 2026, 18:05", sentLong: "9 декабря 2026",
      dateText: "9 декабря", budget: "450 000 - 600 000 USD", goal: "Инвестиции с арендным доходом", criteria: "Апартаменты у моря, готовый объект, рассрочка от застройщика", rooms: "2-3",
      agentComment: "Рассматривает рассрочку, готов приехать на показы в декабре.", addAt: "12 декабря 2026, 08:50", addSet: "Бюджет, срок покупки, комментарий",
      addNotice: "Ахмед Рашид, Emirates Homes LLC, получил новые данные 12 декабря в 08:51.", srcLine: "Sourcer Portal", developer: "нет", transferCat: "Hot",
      scoreLine: "82 балла, доля 40%", path: "Прямая ссылка агента: Ирина Соколова (Prime Realty)", acceptSla: "7 из 15 мин", askedAt: "11 декабря 2026, 16:20", hist: "full", addCountry: "1", addProject: "1" }),
    "app:HB-30142": mix(srcOwn, mix(none, { number: "HB-30142", rid: "co_3c81f7", bitrix: "61205", head: "Таиланд · Пхукет", createdLong: "9 декабря 2026, 18:05", sentLong: "9 декабря 2026",
      dateText: "9 декабря", srcLine: "Sourcer Portal", developer: "нет", transferCat: "-", scoreLine: "-", path: "Прямая ссылка агента: Ирина Соколова (Prime Realty)", acceptSla: "-", addCountry: "1" })),
    "app:HB-30143": mix(srcOwn, mix(none, { number: "HB-30143", rid: "co_5d70e9", bitrix: "61210", head: "Испания · Марбелья", createdLong: "10 декабря 2026, 11:05", sentLong: "10 декабря 2026",
      dateText: "10 декабря", createdFrom: "HB-30141 (ОАЭ), страна своя", srcLine: "Sourcer Portal", developer: "нет", transferCat: "-", scoreLine: "-", path: "Прямая ссылка агента: Ирина Соколова (Prime Realty)", addCountry: "1" })),
    "prj:58301": mix(srcOwn, mix(none, { budget: "450 000 - 600 000 USD", goal: "Инвестиции с арендным доходом", criteria: "Апартаменты у моря, готовый объект, рассрочка от застройщика", rooms: "2-3", srcLine: "Sourcer Portal", developer: "нет", transferCat: "Hot", scoreLine: "82 балла, доля 40%", path: "Прямая ссылка агента: Ирина Соколова (Prime Realty)", number: "58301", rid: "pr_41c7d2", bitrix: "58301", head: "Amberfold Estate · Juniper Row", createdLong: "11 декабря 2026, 14:10",
      sentLong: "11 декабря 2026", dateText: "11 декабря", parentLine: "HB-30141 · co_8f3a21 · ОАЭ", countryLine: "ОАЭ · Дубай (родитель HB-30141)", addedLine: "11 декабря 2026, 14:10 · Анна Петрова", hist: "full" })),
    "app:HB-30119": mix(srcOwn, { number: "HB-30119", rid: "-", bitrix: "61102", head: "Турция · Анталья", createdLong: "8 декабря 2026, 12:40", sentLong: "8 декабря 2026", dateText: "8 декабря",
      budget: "200 000 - 300 000 USD", goal: "Вторая недвижимость для семьи", criteria: "Квартира у моря, до 3 комнат", rooms: "2-3", agentComment: "-", srcLine: "Sourcer Portal", developer: "нет",
      transferCat: "-", scoreLine: "-", path: "Прямая ссылка агента: Ирина Соколова (Prime Realty)", acceptSla: "9 из 15 мин" }),
    "req:58277": { foreign: "ОАЭ, Таиланд, Испания · 58210", foreignCard: "req:58210", foreignPlace: "ОАЭ · Дубай", foreignDate: "12 декабря" },
    "client:lebedev-e": { email: "client.e@example.com" },
    /* заготовки, которые создают кнопки «Добавить страну» и «Добавить проект» (данные узлов дерева) */
    "app:HB-30341": { number: "HB-30341", head: "Португалия", dateText: "14 декабря", budget: "-", goal: "-", criteria: "-", rooms: "-" },
    "app:HB-30342": { number: "HB-30342", head: "Греция", dateText: "14 декабря", budget: "-", goal: "-", criteria: "-", rooms: "-" },
    "app:HB-30344": { number: "HB-30344", head: "Португалия", dateText: "14 декабря", budget: "-", goal: "-", criteria: "-", rooms: "-" },
    "prj:58601": { number: "58601", head: "Новый проект", dateText: "14 декабря", budget: "-", goal: "-", criteria: "-", rooms: "-" }
  };
  /* для остальных основных заявок (app, req, prj) без своих значений: номер, заголовок шапки и даты строятся из уже имеющихся полей (число, страна, created) */
  Object.keys(S).forEach(function (id) {
    var m = /^(app|req|prj):(.+)$/.exec(id), e = S[id];
    if (!m) return;
    var k = m[2], c = card[id] || (card[id] = {}), d = /^(\d\d)\.(\d\d)\.(\d{4})(?: (\d\d:\d\d))?/.exec(e.created || "");
    if (c.number == null) c.number = /^HB-/.test(k) ? k : (/^rq_/.test(k) ? "-" : k);
    if (c.head == null && m[1] !== "req" && e.country) c.head = m[1] === "app" ? String(e.country).replace(/, /g, " · ") : e.country;
    if (d) {
      var day = String(parseInt(d[1], 10)), mon = MON[parseInt(d[2], 10) - 1];
      if (c.dateText == null) c.dateText = day + " " + mon;
      if (c.sentLong == null) c.sentLong = day + " " + mon + " " + d[3];
      if (c.createdLong == null) c.createdLong = day + " " + mon + " " + d[3] + (d[4] ? ", " + d[4] : "");
    }
  });
  HBLiveDefine({ seed: card });
})();

/* Списки заявок (07-19, 92): порядок по сроку («что делать первым»), вид «Мои» по текущей роли,
   выпадающие списки прямо в строке (data-q="поле") и подпись ответственного (data-q-text) из состояния. */
(function () {
  "use strict";
  if (window.HBZayavki) return;
  var SORT = ["sorting-list", "spam-list", "unc-list", "needs-list", "b2c-list", "b2b-list", "media-list", "closer-list", "closer-list-ro", "cold-list", "rr-list", "df-list", "orc-list", "ro-list"];
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function me() {
    var role = window.HBMock ? window.HBMock.role() : "admin", people = (window.HBLIVE_DATA || {}).people || {};
    return people[role] || people.admin;
  }
  function entOf(el) {
    var own = el.getAttribute("data-q-ent"), row = el.closest("[data-ent]");
    return own || (row && row.getAttribute("data-ent"));
  }
  function byDue(t) {
    var btn = all(":scope > .hbct__head > [role=columnheader]", t).filter(function (h) { return h.textContent.trim().indexOf("Срок") === 0; })[0];
    btn = btn && btn.querySelector(".sort");
    if (btn && !t.querySelector(":scope > .hbct__head [aria-sort]")) btn.click();
  }
  /* список клиентов сгруппирован: переставляются группы целиком, по самой срочной заявке внутри */
  function byDueGroups(t) {
    var groups = [], cur = null;
    Array.prototype.forEach.call(t.children, function (n) {
      if (n.classList.contains("hbct__grp")) { cur = { nodes: [n], due: 9e9 }; groups.push(cur); return; }
      if (!cur || !n.classList.contains("hbct__row")) return;
      cur.nodes.push(n);
      var cell = n.querySelector('[data-work="due"]'), d = cell && cell.closest('[role="cell"]').getAttribute("data-sort");
      if (d) cur.due = Math.min(cur.due, Number(d));
    });
    var due = function (n) { var c = n.querySelector('[data-work="due"]'), d = c && c.closest('[role="cell"]').getAttribute("data-sort"); return d ? Number(d) : 9e9; };
    groups.forEach(function (g) { g.nodes = g.nodes.slice(0, 1).concat(g.nodes.slice(1).sort(function (a, b) { return due(a) - due(b); })); });
    groups.sort(function (a, b) { return a.due - b.due; });
    groups.forEach(function (g) { g.nodes.forEach(function (n) { t.appendChild(n); }); });
  }
  function sync() {
    var name = me();
    all('[data-view-name="Мои"]').forEach(function (v) {
      var f = (v.getAttribute("data-view-mine") || "owner") + "=" + name;
      if (v.getAttribute("data-view-filters") !== f) v.setAttribute("data-view-filters", f);
    });
    all(".cs[data-q], [data-q] .cs").forEach(function (cs) {
      var box = cs.closest("[data-q]"), ent = entOf(box);
      if (!ent) return;
      var v = window.HBLive.get(ent, box.getAttribute("data-q")) || "-";
      if (window.HB.selectValue(cs) !== v) window.HB.selectSet(cs, v);
    });
    /* кнопки без data-act: у роли «только просмотр» выключаются так же, как остальные действия */
    if (document.documentElement.getAttribute("data-mock-role") === "okk") all("[data-q-lock]:not([data-okk])").forEach(function (b) {
      b.setAttribute("data-okk", ""); b.classList.add("is-readonly"); b.disabled = true; b.title = "Только просмотр";
    });
    all("[data-q] .hbmenu").forEach(function (menu) {
      var box = menu.closest("[data-q]"), ent = entOf(box);
      if (!ent) return;
      if (box.getAttribute("data-q") === "status" && window.HBLive.wordAs) menu.querySelectorAll("[data-q-val]").forEach(function (it) {
        var t = window.HBLive.wordAs(ent, it.getAttribute("data-q-val")), own = it.querySelector("span") || it;
        if (own.textContent !== t) own.textContent = t;
      });
      var v = window.HBLive.get(ent, box.getAttribute("data-q")) || "-";
      var item = menu.querySelector('[data-q-val="' + v + '"]'), btn = menu.querySelector("[aria-haspopup]"), label = btn.querySelector(":scope > span");
      if (!item || !label) return;
      var text = item.textContent.trim();
      if (btn.classList.contains("hbval--badge")) {
        /* статус показывается одним из восьми слов, в меню выбирается этап */
        var w = box.getAttribute("data-q") === "status" && window.HBLive.word(ent), key = v + (w ? w.label + w.stage : "");
        if (btn.__v !== key || btn.textContent.trim() !== (w ? w.label : text)) { btn.__v = key; btn.innerHTML = window.HB.valueBadgeHtml(w ? w.label : text, w ? w.tone : v); }
        if (w) {
          var note = box.nextElementSibling && box.nextElementSibling.hasAttribute("data-stage") ? box.nextElementSibling : null;
          if (!note) { note = document.createElement("span"); note.className = "hbct__l2"; note.setAttribute("data-stage", ""); box.parentNode.insertBefore(note, box.nextSibling); }
          if (note.textContent !== w.stage) note.textContent = w.stage;
          note.hidden = !w.stage;
        }
        return;
      }
      if (btn.classList.contains("hbval")) btn.classList.toggle("is-none", v === "-");
      if (label.textContent !== text) label.textContent = text;
    });
    all("[data-q-field]").forEach(function (el) {
      var ent = entOf(el);
      if (!ent) return;
      var f = el.getAttribute("data-q-field"), v = window.HBLive.get(ent, f);
      v = !v || v === "-" ? "" : (f === "backDate" ? "Вернуться " + v : v);
      /* сравнивается с тем, что писали сами: typeset.js переписывает дату по-своему, и сравнение с текстом зацикливало страницу */
      if (el.__src !== v) { el.__src = v; el.textContent = v; }
    });
    all("[data-q-text]").forEach(function (el) {
      var ent = entOf(el);
      if (!ent) return;
      var v = window.HBLive.get(ent, el.getAttribute("data-q-text"));
      v = !v || v === "-" ? "Не назначен" : v;
      if (el.textContent !== v) el.textContent = v;
    });
    all(".hbct").forEach(function (t) {
      var ready = t.querySelector('[data-work="due"]');
      if (t.__due || !ready || !ready.firstChild) return;
      t.__due = 1;
      if (t.id === "cl-list") byDueGroups(t); else if (SORT.indexOf(t.id) >= 0) byDue(t);
    });
  }
  var timer = 0;
  function soon() { clearTimeout(timer); timer = setTimeout(sync, 90); }
  window.HBZayavki = { me: me, sync: soon };
  document.addEventListener("hb-live-ready", function () {
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
    soon();
  });
  document.addEventListener("click", soon);
})();

/* партии загрузок клиентов: отмена помечает партию */
HBLiveDefine({ seed: { "upl:i1": { off: "0" }, "upl:i2": { off: "0" }, "upl:g1": { off: "0" }, "upl:g2": { off: "0" } } });

/* заявки страны, которые создаёт окно «Страны интереса» (HBR-501 №61): пустые места до создания */
HBLiveDefine({ seed: {
  "app:HB-30351": { exists: "0", kind: "country", status: "new", step: "new", chan: "b2c", partner: "-", accept: "-", number: "HB-30351", hb: "HB-30351", title: "HB-30351", country: "-", counted: "1" },
  "app:HB-30352": { exists: "0", kind: "country", status: "new", step: "new", chan: "b2c", partner: "-", accept: "-", number: "HB-30352", hb: "HB-30352", title: "HB-30352", country: "-", counted: "1" },
  "app:HB-30353": { exists: "0", kind: "country", status: "new", step: "new", chan: "b2c", partner: "-", accept: "-", number: "HB-30353", hb: "HB-30353", title: "HB-30353", country: "-", counted: "1" }
} });
