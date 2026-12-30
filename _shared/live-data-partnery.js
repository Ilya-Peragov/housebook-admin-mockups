/* Данные демо раздела Партнёры (страницы 30-36): HBLiveDefine({types, seed}). Загружается из mock.js после live-data.js (список HBLIVE_FILES), только в режиме «Обычная админка».
   Общие сущности заявок (app, prj, partner, puser) описывает файл раздела Заявки; здесь только свои типы и свои поля (глубокое слияние).
   Свои сущности: puser:usr_8f21c4 usr_3a97d0 usr_52b6e8 usr_new30 (карточки партнёров-людей страницы 30; у Заявок puser идёт по slug Closer, id другие),
   puser:adm-r1..r6 (досье допуска страницы 33: кандидат в допуске, kind=candidate, по завершении kind=partner и строка появляется на 30),
   pq (обращения партнёров, 30), wait (31), appl (32), terms (34), rules и rl (35), holiday (36), page:partnery-* (журналы страниц). */
(function () {
  function steps(n) { var o = {}; [4, 3, 2, 1].forEach(function (i) { o[String(i)] = { label: "шагов: " + i, tone: "warning" }; }); o["0"] = { label: "допущен", tone: "won" }; return o; }
  HBLiveDefine({
    types: {
      puser: { fields: {
        showcase: { values: { "1": { label: "Активна", tone: "ok" }, "0": { label: "Скрыта", tone: "neutral" }, none: { label: "Не заведена", tone: "warn" } } },
        kind: { values: { candidate: { label: "Кандидат в допуске", tone: "neutral" }, denied: { label: "Отказано", tone: "err" } } },
        stepsLeft: { values: steps() },
        docs: { values: { "0": { label: "Не подтверждён", tone: "warning" }, "1": { label: "Действует", tone: "won" } } },
        listed: { values: { "0": { label: "Нет в списке ОАЭ", tone: "warning" }, "1": { label: "В списке страны", tone: "won" } } },
        receives: { values: { "0": { label: "Клиентов не получает", tone: "warning" }, "1": { label: "Получает клиентов", tone: "won" } } },
        decision: { values: { none: { label: "решения пока нет", tone: "neutral" }, cleared: { label: "Допустил", tone: "ok" }, denied: { label: "Отказал", tone: "err" }, escalated: { label: "Передал выше", tone: "warn" } } },
        docKind: { values: { license: { label: "Лицензия", tone: "neutral" }, broker_card: { label: "Карта брокера", tone: "neutral" }, power_of_attorney: { label: "Доверенность", tone: "neutral" } } },
        enrWork: { values: { closer: { label: "Локальный партнёр, частное лицо", tone: "neutral" }, closer_company: { label: "Локальный партнёр, компания", tone: "neutral" } } },
        basis: { values: { fail: { label: "проверки не пройдены", tone: "warn" }, ok: { label: "проверки пройдены", tone: "ok" } } }
      } },
      pq: { fields: { state: { values: { wait: { label: "Ждёт ответа", tone: "warn" }, done: { label: "Отвечено", tone: "ok" } } } } },
      wait: { fields: { state: { values: { pending: { label: "Ждёт разбора", tone: "warn" }, taken: { label: "В работе", tone: "info" } } } } },
      appl: { fields: {
        source: { values: { wait: { label: "Из листа ожидания", tone: "info" } } },
        state: { values: {
          "new": { label: "Новая", tone: "muted" }, review: { label: "В разборе", tone: "muted" },
          awaitAct: { label: "Ждёт активации", tone: "warn" }, done: { label: "Подключена", tone: "ok" }, rejected: { label: "Отказ", tone: "err" }
        } },
        step: { values: {
          untaken: { label: "не взята", tone: "warn" }, contact: { label: "Связаться", tone: "neutral" }, interview: { label: "Собеседование", tone: "neutral" },
          docs: { label: "Документы получены", tone: "neutral" }, decide: { label: "Ждёт решения", tone: "neutral" }
        } }
      } },
      terms: { fields: {
        contract: { values: {
          signed: { label: "Подписан", tone: "ok" }, sent: { label: "Отправлен", tone: "done" },
          resign: { label: "Переподписать", tone: "warn" }, terminated: { label: "Расторгнут", tone: "err" }
        } },
        search: { values: {
          yes: { label: "Ищем", tone: "ok" }, careful: { label: "Аккуратно", tone: "warn" },
          no: { label: "Не ищем", tone: "neutral" }, banned: { label: "Запрещено", tone: "err" }
        } }
      } },
      holiday: { fields: { listed: { values: { "1": { label: "В списке", tone: "ok" }, "0": { label: "Убран", tone: "neutral" } } } } }
    },
    seed: {
      "page:partnery-list": { name: "Журнал страницы 30" },
      "page:partnery-waitlist": { name: "Журнал страницы 31" },
      "page:partnery-applications": { name: "Журнал страницы 32" },
      "page:partnery-admission": { name: "Журнал страницы 33" },
      "page:partnery-hours": { name: "Журнал страницы 36" },

      /* ===== 30: партнёры-люди и обращения ===== */
      "puser:usr_8f21c4": { days: "Пн-Пт", hours: "10:00-19:00", zone: "Дубай (UTC+4)", off: "Нет", emailOk: "1", onboarded: "0", name: "Ахмед Рашид", company: "partner:emirates-homes", country: "ОАЭ", kind: "partner", access: "open", password: "1", showcase: "1", countries: "ОАЭ", brands: "Emirates Homes LLC", email: "ahmed.rashid@example.com", first: "Ахмед", last: "Рашид", firstEn: "Ahmed", lastEn: "Rashid", wa: "+971 50 000 01 31", tg: "@ahmed_ae", max: "", exp: "7", bio: "", role: "Локальный партнёр", manager: "Ахмед Рашид", cleared: "ОАЭ, Таиланд" },
      "puser:usr_3a97d0": { days: "Пн-Пт", hours: "10:00-19:00", zone: "Бангкок (UTC+7)", off: "Нет", emailOk: "0", onboarded: "0", name: "Сомчай Вонг", company: "partner:siam-estate", country: "Таиланд", kind: "partner", access: "closed", password: "0", showcase: "1", countries: "Таиланд", brands: "Siam Estate Co.", email: "somchai.wong@example.com", first: "Сомчай", last: "Вонг", firstEn: "Somchai", lastEn: "Wong", wa: "", tg: "", max: "", exp: "4", bio: "", role: "Локальный партнёр", manager: "Илья Волков", closedAt: "30.11.2026", cleared: "Таиланд" },
      "puser:usr_52b6e8": { days: "Пн-Пт", hours: "10:00-19:00", zone: "Мадрид (UTC+1)", off: "Нет", emailOk: "0", onboarded: "0", name: "Карлос Руис", company: "partner:costa-sol", country: "Испания", kind: "partner", access: "open", password: "0", showcase: "none", countries: "Испания", brands: "Costa Sol Partners", email: "carlos.ruiz@example.com", first: "Карлос", last: "Руис", firstEn: "Carlos", lastEn: "Ruiz", wa: "", tg: "", max: "", exp: "3", bio: "", role: "Локальный партнёр", manager: "Илья Волков", cleared: "Испания" },
      "puser:usr_77ab10": { name: "Лариса Н.", company: "", country: "", kind: "partner", access: "closed", password: "0", showcase: "none", countries: "", brands: "Nova Homes", email: "larisa.n@example.com", first: "Лариса", last: "Н.", wa: "", tg: "", manager: "", role: "Локальный партнёр" },
      "puser:ag_a1c9f2": { exists: "0", kind: "none", name: "Ирина Соколова", email: "", phone: "", country: "ОАЭ", countries: "ОАЭ", brands: "Prime Realty", access: "open", password: "0", showcase: "none" },
      "puser:ag_b7e310": { exists: "0", kind: "none", name: "Марат Алиев", email: "", phone: "", country: "Казахстан", countries: "Казахстан", brands: "Alma Invest", access: "open", password: "0", showcase: "none" },
      "puser:ag_c04d77": { exists: "0", kind: "none", name: "Ольга Ким", email: "", phone: "", country: "Таиланд", countries: "Таиланд", brands: "Kim Estate", access: "open", password: "0", showcase: "none" },
      "puser:ag_d19a03": { exists: "0", kind: "none", name: "Денис Орлов", email: "", phone: "", country: "Испания", countries: "Испания", brands: "Orlov Estate", access: "open", password: "0", showcase: "none" },
      "puser:ag_e55b19": { exists: "0", kind: "none", name: "Надежда Ершова", email: "", phone: "", country: "Казахстан", countries: "Казахстан", brands: "", access: "open", password: "0", showcase: "none" },
      "puser:new30": { exists: "0", name: "Новый партнёр", kind: "partner", access: "open", password: "0", showcase: "1", countries: "", brands: "", first: "", last: "", firstEn: "", lastEn: "", wa: "", tg: "", max: "", exp: "", bio: "", role: "Локальный партнёр", manager: "" },
      "pq:q1": { name: "Сергей Ким", state: "wait" },
      "pq:q2": { name: "Ольга Ким", state: "wait" },

      /* ===== 31: лист ожидания ===== */
      "wait:w0": { name: "Тимур Р.", state: "taken" }, "wait:w1": { name: "Ана М.", state: "taken" },
      "wait:w6": { name: "Карим Л.", state: "pending" }, "wait:w7": { name: "Рустам Н.", state: "pending" }, "wait:w8": { name: "Хорхе Р.", state: "pending" }, "wait:w4": { name: "Сомчай П.", state: "taken" }, "wait:w5": { name: "Ёлдаш А.", state: "taken" },

      /* ===== 32: заявки на подключение ===== */
      "appl:ra_8f3k21": { name: "Тимур Р.", company: "Skyline Realty FZ-LLC", source: "wait", state: "awaitAct", step: "untaken", taken: "0", proposal: "approve", phone: "+971 50 000 01 19", email: "timur.r@example.com" },
      "appl:ra_2m9d77": { name: "Ана М.", company: "Costa Homes S.L.", state: "done", step: "docs", taken: "1", proposal: "approve", docs: "1", phone: "+34 600 000 012", email: "ana.m@example.com" },
      "appl:ra_5t1c90": { name: "Сомчай П.", company: "Andaman Property Co.", source: "wait", state: "awaitAct", step: "contact", taken: "1", proposal: "approve", phone: "+66 80 000 0015", email: "somchai.p@example.com" },
      "appl:ra_7q4b18": { name: "Ёлдаш А.", company: "Bosphorus Invest", source: "wait", state: "awaitAct", step: "interview", taken: "1", proposal: "approve", phone: "+90 500 000 00 16", email: "yoldash.a@example.com" },
      "appl:ra_9w6e04": { name: "Клиент-партнёр Д.", state: "new", step: "untaken", taken: "0", proposal: "-", phone: "+7 701 000 00 19", email: "d.partner@example.com", proposer: "" },
      "appl:ra_4k7m12": { exists: "0", name: "Карим Л.", company: "Marina Bay Realty", state: "new", step: "untaken", taken: "0", proposal: "-", phone: "+971 50 000 01 21", email: "karim.l@example.com", proposer: "" },
      "appl:ra_6b2p48": { name: "Лукас Д.", company: "Sunline Estate S.L.", state: "review", step: "docs", taken: "1", proposal: "approve", docs: "1", phone: "+34 600 000 021", email: "lukas.d@example.com", proposer: "Илья Волков" },
      "appl:ra_8c5t63": { name: "Зарина К.", company: "Almaty Home Group", state: "review", step: "contact", taken: "1", proposal: "reject", phone: "+7 700 000 00 23", email: "zarina.k@example.com", proposer: "Сергей Ким" },
      "appl:ap_41d7a8": { name: "Мария К.", company: "Maria K. Realty", state: "awaitAct", step: "decide", taken: "1", proposal: "approve", docs: "1", phone: "+971 50 000 00 17", email: "maria.k@example.com" },
      "appl:ra_1a4z62": { name: "Рустам Б.", state: "rejected" }, "appl:ra_4d7h30": { name: "Нино К.", state: "rejected" },

      /* ===== 33: досье допуска (puser-кандидаты) ===== */
      "puser:adm-r1": { appId: "ra_8f3k21", decidedAt: "11.12.2026 16:20", uid: "u_91b4c2", regCountry: "AE", regNo: "1234567", site: "https://skyline-realty.example", name: "Тимур Р.", email: "timur.r@example.com", phone: "+971 50 000 01 19", countries: "ОАЭ", brands: "Skyline Realty FZ-LLC", org: "Skyline Realty FZ-LLC", confirmedBy: "Анна Петрова, Илья Волков", asKind: "Локальный партнёр, компания", kind: "candidate", access: "closed", idok: "0", docs: "0", training: "0", listed: "0", receives: "0", stepsLeft: "4", leftA: "личность, документы", leftB: "обучение, список страны", basis: "fail", decision: "none" },
      "puser:adm-r2": { appId: "ra_5t1c90", confirmedBy: "Анна Петрова, Илья Волков", asKind: "Локальный партнёр, компания", decidedAt: "10.12.2026 12:10", uid: "u_5a10c3", regCountry: "TH", regNo: "0105561000012", site: "https://andaman-property.example", name: "Сомчай П.", email: "somchai.p@example.com", phone: "+66 80 000 0015", countries: "Таиланд", brands: "Andaman Property Co.", org: "Andaman Property Co.", kind: "candidate", access: "closed", idok: "1", docs: "0", training: "0", listed: "0", receives: "0", stepsLeft: "3", leftA: "документы, обучение", leftB: "список страны", basis: "fail", decision: "cleared" },
      "puser:adm-r3": { appId: "ra_7q4b18", confirmedBy: "Анна Петрова, Илья Волков", asKind: "Локальный партнёр, компания", decidedAt: "09.12.2026 10:45", uid: "u_77d2e8", regCountry: "TR", regNo: "TR-445521", site: "https://bosphorus-invest.example", name: "Ёлдаш А.", email: "yoldash.a@example.com", phone: "+90 500 000 00 16", countries: "Турция", brands: "Bosphorus Invest", org: "Bosphorus Invest", kind: "candidate", access: "closed", idok: "1", docs: "1", training: "0", listed: "0", receives: "0", stepsLeft: "2", leftA: "обучение, список страны", leftB: "", basis: "fail", decision: "cleared" },
      "puser:adm-r4": { appId: "ap_41d7a8", confirmedBy: "Анна Петрова, Илья Волков", asKind: "Локальный партнёр, компания", decidedAt: "30.11.2026 15:30", uid: "u_3c9f01", regCountry: "AE", regNo: "7654321", site: "https://maria-k-realty.example", name: "Мария К.", email: "maria.k@example.com", phone: "+971 50 000 00 17", countries: "ОАЭ", brands: "Maria K. Realty", org: "Maria K. Realty", kind: "candidate", access: "closed", idok: "1", docs: "1", training: "1", listed: "0", receives: "0", stepsLeft: "1", leftA: "список страны", leftB: "", basis: "fail", decision: "cleared" },
      "puser:adm-r5": { appId: "ra_2m9d77", confirmedBy: "Анна Петрова, Илья Волков", asKind: "Локальный партнёр, частное лицо", decidedAt: "11.12.2026 10:42", uid: "u_20ffa8", regCountry: "ES", regNo: "B12345678", site: "https://marbella-homes.example", name: "Ана М.", email: "ana.m@example.com", phone: "+34 600 000 012", countries: "Испания", brands: "Costa Homes S.L.", org: "Costa Homes S.L.", kind: "partner", access: "open", idok: "1", docs: "1", training: "1", listed: "1", receives: "1", stepsLeft: "0", leftA: "", leftB: "", basis: "ok", decision: "cleared", place: "T1, основной", langs: "русский, английский, испанский" },
      "puser:adm-n1": { exists: "0", appId: "ra_9w6e04", decidedAt: "сегодня", uid: "u_d4c7e1", regCountry: "-", regNo: "-", site: "-", name: "Клиент-партнёр Д.", email: "d.partner@example.com", phone: "+7 701 000 00 19", countries: "Панама", brands: "компания не указана", org: "компания не указана", confirmedBy: "Анна Петрова, Илья Волков", asKind: "Локальный партнёр, частное лицо", kind: "candidate", access: "closed", idok: "0", docs: "0", training: "0", listed: "0", receives: "0", stepsLeft: "4", leftA: "личность, документы", leftB: "обучение, список страны", basis: "fail", decision: "none" },
      "puser:adm-n2": { exists: "0", appId: "ra_4k7m12", decidedAt: "сегодня", uid: "u_a9e302", regCountry: "AE", regNo: "-", site: "https://marinabay-realty.example", name: "Карим Л.", email: "karim.l@example.com", phone: "+971 50 000 01 21", countries: "ОАЭ", brands: "Marina Bay Realty", org: "Marina Bay Realty", confirmedBy: "Анна Петрова, Илья Волков", asKind: "Локальный партнёр, компания", kind: "candidate", access: "closed", idok: "0", docs: "0", training: "0", listed: "0", receives: "0", stepsLeft: "4", leftA: "личность, документы", leftB: "обучение, список страны", basis: "fail", decision: "none" },
      "puser:adm-n3": { exists: "0", appId: "ra_6b2p48", decidedAt: "сегодня", uid: "u_b5d710", regCountry: "ES", regNo: "-", site: "-", name: "Лукас Д.", email: "lukas.d@example.com", phone: "+34 600 000 021", countries: "Испания", brands: "Sunline Estate S.L.", org: "Sunline Estate S.L.", confirmedBy: "Анна Петрова, Илья Волков", asKind: "Локальный партнёр, компания", kind: "candidate", access: "closed", idok: "0", docs: "0", training: "0", listed: "0", receives: "0", stepsLeft: "4", leftA: "личность, документы", leftB: "обучение, список страны", basis: "fail", decision: "none" },
      "puser:adm-r6": { appId: "ap_6f02d9", decidedAt: "21.11.2026 14:05", uid: "u_8b61e4", regCountry: "KZ", regNo: "BIN 180340012345", site: "https://nurlan-estate.example", name: "Нурлан С.", email: "nurlan.s@example.com", phone: "+7 700 000 00 18", countries: "Казахстан", brands: "Nurlan Estate", org: "Nurlan Estate", kind: "partner", access: "open", idok: "1", docs: "1", training: "1", listed: "1", receives: "1", stepsLeft: "0", leftA: "", leftB: "", basis: "ok", decision: "cleared", place: "T2, основной", langs: "русский, английский" },

      /* ===== 34: условия по странам ===== */
      "terms:tr": { expired: "1", crm: "0", signed: "2025-03-01", until: "2026-02-28", note: "", searchNote: "", country: "Турция", contract: "terminated", royalty: "8%", marketing: "не назначено", crmLabel: "аккаунты CRM: 0", search: "yes", editNote: "Правка 05.12, Анна Петрова", created: "1" },
      "terms:th": { expired: "0", crm: "3", signed: "2026-01-01", until: "2026-12-31", note: "", searchNote: "Сначала согласовать с владельцем", country: "Таиланд", contract: "resign", royalty: "9% или 2000 USD", marketing: "1500 USD", crmLabel: "аккаунты CRM: 3", search: "careful", editNote: "Правка 28.11, Илья Волков", created: "1" },
      "terms:ae": { expired: "0", crm: "5", signed: "2026-09-02", until: "2027-09-01", note: "", searchNote: "", country: "ОАЭ", contract: "signed", royalty: "10%", marketing: "3000 USD", crmLabel: "аккаунты CRM: 5", search: "yes", editNote: "Правка 20.11, Анна Петрова", created: "1" },
      "terms:es": { expired: "0", crm: "2", signed: "", until: "", note: "", searchNote: "", country: "Испания", contract: "sent", royalty: "7%", marketing: "1000 USD", crmLabel: "аккаунты CRM: 2", search: "no", editNote: "Заведено автоматически", created: "1" },
      "terms:pa": { expired: "1", crm: "1", signed: "2025-10-14", until: "2026-10-13", note: "", searchNote: "", country: "Панама", contract: "signed", royalty: "6%", marketing: "не назначено", crmLabel: "аккаунты CRM: 1", search: "banned", editNote: "Правка 14.10, Илья Волков", created: "1" },
      "terms:cy": { country: "Кипр", created: "0" }, "terms:me": { country: "Черногория", created: "0" }, "terms:gr": { country: "Греция", created: "0" },

      /* ===== 35: правила страны (Таиланд) ===== */
      "rules:th": { version: "14", verText: "Версия 14 от 05.12.2026 11:20.", lastField: "-", lastNow: "-", lastWhy: "-" },
      "rl:hours": { from: "10", to: "19", tz: "Asia/Bangkok", off: "420", label: "Рабочие часы", value: "10:00-19:00", value2: "Asia/Bangkok, UTC+07:00", done: "0" },
      "rl:lang": { label: "Языки", value: "русский, английский, тайский", done: "0" },
      "rl:sla": { a1: "15", b1: "30", c1: "20", d1: "60", a2: "30", b2: "60", c2: "45", d2: "120", label: "Сроки ответа", value: "Заявка клиента: 15 / 30 / 20 / 60", value2: "Подбор страны: 30 / 60 / 45 / 120", done: "0" },
      "rl:cover": { queueMin: "120", label: "Покрытие и очередь", value: "Несколько партнёров, без соревнования", value2: "Очередь: партнёрский отдел, 120 мин", done: "0" },
      "rl:doc": { label: "Юридическое условие", value: "Документ № TH-2026/14 от 01.01.2026", done: "0" },
      "rl:check": { label: "Проверка застройщика", value: "Выписка о праве на землю", fixed: "0", done: "0" },
      "rl:u1": { label: "Проверка застройщика", decided: "0", done: "0" },
      "rl:u2": { label: "Ставка налога", decided: "0", done: "0" },

      /* ===== 36: праздники ===== */
      "holiday:2026-12-31": { listed: "1" }, "holiday:2027-01-01": { listed: "1" }, "holiday:2027-01-07": { listed: "1" },
      "holiday:2027-02-23": { listed: "1" }, "holiday:2027-03-08": { listed: "1" },
      "holiday:new1": { listed: "0", date: "-" }
    }
  });
})();

/* Лист ожидания: поля строк для отбора и поиска. */
HBLiveDefine({ seed: {
  "wait:w0": { role: "Локальный партнёр", name: "Тимур Р.", phone: "+971 50 000 01 19", email: "timur.r@example.com", country: "ОАЭ" },
  "wait:w1": { role: "Локальный партнёр", name: "Ана М.", phone: "+34 600 000 012", email: "ana.m@example.com", country: "Испания" },
  "wait:w7": { role: "Локальный партнёр", name: "Рустам Н.", phone: "+7 700 000 00 29", email: "rustam.n@example.com", country: "Казахстан" },
  "wait:w8": { role: "Локальный партнёр", name: "Хорхе Р.", phone: "+507 6000 0007", email: "jorge.r@example.com", country: "Панама" },
  "wait:w2": { role: "Агент", name: "Дмитрий К.", phone: "+7 700 000 00 13", email: "dmitry.k@example.com", country: "Казахстан", state: "none" },
  "wait:w3": { role: "Застройщик", name: "Reef Development", phone: "+971 50 000 01 18", email: "info@reef-dev.example", country: "ОАЭ", state: "pending" },
  "wait:w4": { role: "Локальный партнёр", name: "Сомчай П.", phone: "+66 80 000 0015", email: "somchai.p@example.com", country: "Таиланд" },
  "wait:w5": { role: "Локальный партнёр", name: "Ёлдаш А.", phone: "+90 500 000 00 16", email: "yoldash.a@example.com", country: "Турция" },
  "wait:w6": { role: "Локальный партнёр", name: "Карим Л.", phone: "+971 50 000 01 21", email: "karim.l@example.com", country: "ОАЭ" }
} });

/* HBR-501 №25: часовой пояс объектов - часть «Правил страны» (минуты от UTC). Таиланд берёт сдвиг из рабочих часов. */
(function () {
  var s = window.HBLIVE_DATA.seed;
  [["ОАЭ", "240"], ["Испания", "60"], ["Турция", "180"], ["Кипр", "120"], ["Черногория", "60"], ["Греция", "120"], ["Панама", "-300"], ["Португалия", "0"]].forEach(function (z) {
    s["zone:" + z[0]] = { off: z[1] };
  });
})();
