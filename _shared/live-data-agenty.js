/* Данные демо раздела Агенты (страницы 37-46). Агенты agent:usr_* описаны в live-data-zayavki.js (статус, компания, чёрный список), здесь только свои поля
   (resp, partner, exempt, keyRevoked, deleted, email) и недостающая сущность agent:usr_e55b19. */
(function () {
  HBLiveDefine({
    types: {
      agent: { fields: {
        emailOk: { values: { "0": { label: "Не подтверждена", tone: "warn" }, "1": { label: "Подтверждена", tone: "ok" } } },
        resp: { values: {} },
        contactWith: { values: { agent: { label: "Связь с агентом", tone: "info" }, client: { label: "Связь с клиентом", tone: "ok" } } },
        stage: { values: { reg: { label: "Зарегистрировался", tone: "neutral" }, signed: { label: "Подписал", tone: "ok" }, invited: { label: "Пригласил", tone: "info" }, lead: { label: "Передал клиента", tone: "ok" } } },
        account: { values: { company: { label: "Компания", tone: "neutral" }, staff: { label: "Сотрудник компании", tone: "neutral" } } },
        exempt: { values: { "0": { label: "не освобождён", tone: "neutral" }, "1": { label: "освобождён от подтверждения", tone: "ok" } } },
        tgBot: { values: { on: { label: "Подключён", tone: "ok" }, off: { label: "Не подключён", tone: "neutral" } } },
        tgLink: { values: { none: { label: "Нет активной ссылки", tone: "neutral" }, issued: { label: "Выдана, ждёт подключения", tone: "info" } } },
        keyRevoked: { values: { "0": { label: "live и test выданы", tone: "ok" }, "1": { label: "ключ отозван", tone: "err" }, "2": { label: "не выданы", tone: "neutral" } } }
      } },
      case: { fields: { state: { values: {
        frozen: { label: "Заморожено", tone: "warn" }, voided: { label: "Аннулировано", tone: "err" }, unchecked: { label: "Не проверено", tone: "warn" },
        taken: { label: "В работе", tone: "info" }, resolved: { label: "Решён", tone: "ok" } } } } },
      site: { fields: {
        status: { values: { published: { label: "Опубликован", tone: "ok" }, off: { label: "Агент выключен", tone: "warn" }, draft: { label: "Черновик", tone: "muted" }, disabled: { label: "Отключён", tone: "muted" } } },
        bitrix: { values: { listed: { label: "В списке", tone: "ok" }, none: { label: "Не добавлен", tone: "err" } } }
      } },
      coll: { fields: { state: { values: {
        pub: { label: "Опубликована", tone: "ok" }, react: { label: "С реакциями", tone: "ok" }, draft: { label: "Черновик", tone: "muted" },
        open: { label: "Открыта", tone: "warn" }, sent: { label: "Отправлена", tone: "neutral" }, archived: { label: "В архиве", tone: "muted" } } } } },
      cc: { fields: { state: { values: { pub: { label: "Опубликована", tone: "ok" }, draft: { label: "Черновик", tone: "muted" } } } } },
      ccp: { fields: { listed: { values: { "1": { label: "В подборке", tone: "ok" }, "0": { label: "Убран", tone: "neutral" } } } } },
      legal: { fields: {
        doc: { values: { offer: { label: "Оферта для партнёров", tone: "neutral" }, privacy: { label: "Политика конфиденциальности", tone: "neutral" }, commission: { label: "Положение о комиссии", tone: "neutral" }, referral: { label: "Реферальная программа", tone: "neutral" } } },
        type: { values: { worsening: { label: "Ухудшающее", tone: "warn" }, other: { label: "Прочее", tone: "muted" } } },
        brand: { values: { housebook: { label: "Housebook", tone: "neutral" }, "partner-brand": { label: "Бренд-партнёр", tone: "neutral" } } }
      } },
      rev: { fields: { state: { values: { "new": { label: "Новая", tone: "neutral" }, accepted: { label: "Принята", tone: "ok" }, disputed: { label: "Оспорена", tone: "err" } } } } }
    },
    seed: {
      "page:agenty-list": { name: "Журнал страницы 37" },
      "agent:usr_a1c9f2": { source: "Приглашение агента", tgBot: "on", tgLink: "none", thr: "owner", apiPaused: "0", otpCode: "0", otpKind: "Договор", otpShown: "-", otpAt: "0", leadN: "0", leadName: "-", leadPhone: "-", leadC: "-", brandName: "Prime Realty", accType: "Компания", refCode: "PRIME-7K2", inviter: "a5", tg: "@irina_prime", contactWith: "agent", clients: "2", movedTo: "", movedN: "", resp: "Анна Мельник", email: "irina.sokolova@example.com", partner: "Emirates Homes LLC (Ахмед Рашид)", first: "Ирина", last: "Соколова", phone: "+971 50 000 00 11", account: "company", stage: "lead", exempt: "0", keyRevoked: "0" },
      "agent:usr_b7e310": { source: "Сайт Housebook", tgBot: "on", tgLink: "none", thr: "owner", apiPaused: "0", otpCode: "0", otpKind: "Договор", otpShown: "-", otpAt: "0", leadN: "0", leadName: "-", leadPhone: "-", leadC: "-", keyRevoked: "0", brandName: "Alma Invest", accType: "Компания", refCode: "ALMA-3M9", inviter: "a1", tg: "Не указан", contactWith: "client", clients: "3", movedTo: "", movedN: "", resp: "Не назначен", email: "marat.aliev@example.com", first: "Марат", last: "Алиев", phone: "+7 700 000 00 22", account: "company", stage: "signed" },
      "agent:usr_c04d77": { source: "Telegram-бот", tgBot: "off", tgLink: "none", thr: "owner", apiPaused: "0", otpCode: "0", otpKind: "Договор", otpShown: "-", otpAt: "0", leadN: "0", leadName: "-", leadPhone: "-", leadC: "-", keyRevoked: "2", brandName: "Kim Estate", accType: "Компания", refCode: "KIM-5T1", inviter: "a2", tg: "Не указан", contactWith: "agent", clients: "2", movedTo: "", movedN: "", resp: "Анна Мельник", email: "olga.kim.agent@example.com", first: "Ольга", last: "Ким", phone: "+66 80 000 00 33", account: "company", stage: "invited" },
      "agent:usr_d19a03": { source: "Сайт Housebook", tgBot: "off", tgLink: "none", thr: "owner", apiPaused: "0", otpCode: "0", otpKind: "Договор", otpShown: "-", otpAt: "0", leadN: "0", leadName: "-", leadPhone: "-", leadC: "-", keyRevoked: "0", brandName: "Orlov Estate", accType: "Компания", refCode: "ORLOV-8E4", inviter: "a1", tg: "Не указан", contactWith: "agent", clients: "0", movedTo: "", movedN: "", resp: "Марина Ли", email: "denis.orlov@example.com", first: "Денис", last: "Орлов", phone: "+34 600 00 00 44", account: "company", stage: "lead" },
      "case:c1": { state: "frozen", prevState: "frozen", outcome: "", basis: "", by: "", pair: "" }, "case:c2": { state: "frozen", prevState: "frozen", outcome: "", basis: "", by: "", pair: "" }, "case:c3": { state: "voided", prevState: "voided", outcome: "", basis: "", by: "", pair: "" },
      "case:c4": { state: "frozen", prevState: "frozen", outcome: "", basis: "", by: "", pair: "" }, "case:c5": { state: "unchecked", prevState: "unchecked", outcome: "", basis: "", by: "", pair: "" }, "case:c6": { state: "frozen", prevState: "frozen", outcome: "", basis: "", by: "", pair: "" },
      "rev:r1": { state: "new" }, "rev:r2": { state: "new" }, "rev:r3": { state: "new" }, "rev:r4": { state: "new" }, "rev:r5": { state: "new" }, "rev:r6": { state: "new" },
      "site:s1": { status: "published", bitrix: "listed" }, "site:s2": { status: "published", bitrix: "listed" }, "site:s3": { status: "disabled", bitrix: "none" },
      "site:s4": { status: "off", bitrix: "listed" }, "site:s5": { status: "off", bitrix: "listed" }, "site:s6": { status: "draft", bitrix: "listed" }, "site:s7": { status: "disabled", bitrix: "listed" },
      "coll:c1": { client: "Андрей Морозов", clientEmail: "a.morozov@example.com", msg: "Здравствуйте! Подобрали для вас несколько проектов в Дубае рядом со школами.", lang: "ru", cur: "USD", link: "https://housebook.example.com/c/Xk3p9", title: "Дубай для семьи Морозова", author: "Ирина Соколова, Prime Realty", state: "pub" },
      "coll:c2": { client: "Белла Соколова", clientEmail: "b.sokolova@example.com", msg: "Добрый день! Собрали три виллы на Пхукете у моря.", lang: "ru", cur: "THB", link: "https://housebook.example.com/c/Hm4q2", title: "Таиланд: Пхукет, 3 виллы", author: "Марат Алиев, Alma Invest", state: "react" },
      "coll:c3": { client: "Валерий Орлов", clientEmail: "v.orlov@example.com", msg: "", lang: "en", cur: "EUR", link: "https://housebook.example.com/c/Rt7w8", title: "Испания у моря, до 400 тыс. EUR", author: "Ольга Ким, Kim Estate", state: "draft" },
      "coll:c4": { client: "Гульнара Ахметова", clientEmail: "g.akhmetova@example.com", msg: "Подборка проектов с лучшей доходностью в ОАЭ.", lang: "ru", cur: "AED", link: "https://housebook.example.com/c/Lp2z5", title: "Инвестиции в ОАЭ, доходность", author: "Денис Орлов, Orlov Estate", state: "open" },
      "coll:c5": { client: "Даурен Ахметов", clientEmail: "d.akhmetov@example.com", msg: "Варианты в Анталье с рассрочкой от застройщика.", lang: "ru", cur: "USD", link: "https://housebook.example.com/c/Wn9v1", title: "Турция: Анталья, рассрочка", author: "Анна Петрова, Emirates Homes", state: "sent" },
      "coll:r1": { title: "Греция: Афины, золотая виза", author: "Ирина Соколова, Prime Realty", state: "archived", prev: "draft" },
      "coll:r2": { title: "Грузия: Батуми, апарт-отели", author: "Марат Алиев, Alma Invest", state: "archived", prev: "sent" },
      "cfg:curated": { country: "ОАЭ" },
      "cc:ae": { state: "pub", rebuilt: "10.12.2026" },
      "ccp:p1": { listed: "1" }, "ccp:p2": { listed: "1" }, "ccp:p3": { listed: "1" }, "ccp:p4": { listed: "1" }, "ccp:p5": { listed: "1" },
      "cfg:digest": { auto: "1", weekend: "0", ai: "1" },
      "mail:manual": { status: "draft", sentN: "0", n: "126", toText: "все агенты", testAt: "12:00", queuedAt: "0" },
      "legal:j1": { sent: "412", fail: "6" }, "legal:j2": { sent: "405", fail: "0" }, "legal:j3": { sent: "366", fail: "5" }, "legal:j4": { sent: "0", fail: "0" },
      "legal:j5": { exists: "0", sent: "0", fail: "0", ver: "-", doc: "offer", type: "worsening", brand: "housebook" },
      "agent:usr_e55b19": { source: "Прямая ссылка", tgBot: "off", tgLink: "none", thr: "owner", apiPaused: "0", otpCode: "0", otpKind: "Договор", otpShown: "-", otpAt: "0", leadN: "0", leadName: "-", leadPhone: "-", leadC: "-", keyRevoked: "2", brandName: "Housebook", accType: "Частный агент", refCode: "ERSH-2K6", inviter: "self", tg: "Не указан", contactWith: "agent", name: "Надежда Ершова", company: "Без компании", status: "pending", responsible: "-", blacklist: "0", onboarded: "0", resp: "Не назначен", email: "ershova.n@example.com", first: "Надежда", last: "Ершова", phone: "+7 701 000 00 55", account: "company", stage: "reg", clients: "0", movedTo: "", movedN: "" },
      "agent:usr_g4m0v8": { source: "Приглашение компании", tgBot: "off", tgLink: "none", thr: "owner", apiPaused: "0", otpCode: "0", otpKind: "Договор", otpShown: "-", otpAt: "0", leadN: "0", leadName: "-", leadPhone: "-", leadC: "-", keyRevoked: "2", brandName: "Prime Realty", accType: "Сотрудник компании", refCode: "Нет, код у компании", inviter: "a1", tg: "Не указан", contactWith: "agent", name: "Пётр Громов", company: "Prime Realty", status: "active", responsible: "-", blacklist: "0", onboarded: "0", resp: "Анна Мельник", email: "petr.gromov@example.com", first: "Пётр", last: "Громов", phone: "+971 50 000 00 12", account: "staff", stage: "lead", clients: "1", movedTo: "", movedN: "" },
      "agent:usr_8f21c4": { source: "Приглашение отдела", tgBot: "off", tgLink: "none", thr: "owner", apiPaused: "0", otpCode: "0", otpKind: "Договор", otpShown: "-", otpAt: "0", leadN: "0", leadName: "-", leadPhone: "-", leadC: "-", brandName: "Housebook", accType: "Компания", refCode: "EMIR-4H2", inviter: "dept", tg: "Не указан", contactWith: "agent", exists: "0", name: "Ахмед Рашид", company: "Emirates Homes LLC", status: "active", responsible: "-", blacklist: "0", onboarded: "0", resp: "Не назначен", email: "ahmed.rashid@example.com", first: "Ахмед", last: "Рашид", phone: "+971 50 000 01 31", account: "company", stage: "reg", exempt: "0", keyRevoked: "2", clients: "0", movedTo: "", movedN: "" }
  } });
  /* касания, отметка «Разобрано», поля фильтров и сортировки списка 37 */
  HBLiveDefine({ seed: {
      "agent:usr_a1c9f2": { source: "Приглашение агента", contactWith: "agent", touch: "2026-12-13T09:12", touchTxt: "13.12.2026 09:12", registered: "2026-09-01", login: "2026-12-13", act: "2026-12-13", onb: "done", country: "ОАЭ", nopwd: "0", emailOk: "1", parsed: "0", podb: "14", story: "0", video: "2", reqs: "3", refs: "2" },
      "agent:usr_b7e310": { source: "Сайт Housebook", contactWith: "client", touch: "2026-12-11T16:20", touchTxt: "11.12.2026 16:20", registered: "2026-11-14", login: "2026-12-10", act: "2026-12-11", onb: "noclient", country: "Казахстан", nopwd: "0", emailOk: "0", parsed: "0", podb: "3", story: "1", video: "0", reqs: "0", refs: "0" },
      "agent:usr_c04d77": { source: "Telegram-бот", contactWith: "agent", touch: "2026-12-09T12:05", touchTxt: "09.12.2026 12:05", registered: "2026-08-20", login: "2026-12-01", act: "2026-12-09", onb: "nosign", country: "Таиланд", nopwd: "0", emailOk: "0", parsed: "1", podb: "0", story: "0", video: "0", reqs: "0", refs: "1" },
      "agent:usr_d19a03": { source: "Сайт Housebook", contactWith: "agent", touch: "2026-12-12T11:00", touchTxt: "12.12.2026 11:00", registered: "2026-06-03", login: "2026-12-12", act: "2026-12-12", onb: "out", country: "Испания", nopwd: "0", emailOk: "1", parsed: "1", podb: "5", story: "0", video: "0", reqs: "12", refs: "0" },
      "agent:usr_e55b19": { source: "Прямая ссылка", contactWith: "agent", touch: "2026-12-10T18:40", touchTxt: "10.12.2026 18:40", registered: "2026-12-10", login: "2026-12-10", act: "2026-12-10", onb: "nosign", country: "Казахстан", nopwd: "1", emailOk: "0", parsed: "1", podb: "0", story: "0", video: "0", reqs: "0", refs: "0" },
      "agent:usr_8f21c4": { source: "Приглашение отдела", contactWith: "agent", touch: "2026-12-14T08:30", touchTxt: "14.12.2026 08:30", registered: "2026-12-14", login: "2026-12-14", act: "2026-12-14", onb: "out", country: "ОАЭ", nopwd: "0", emailOk: "0", parsed: "0", podb: "0", story: "0", video: "0", reqs: "0", refs: "0" },
      "agent:usr_g4m0v8": { source: "Приглашение компании", contactWith: "agent", touch: "2026-12-08T10:15", touchTxt: "08.12.2026 10:15", registered: "2026-10-05", login: "2026-12-05", act: "2026-12-08", onb: "out", country: "ОАЭ", nopwd: "0", emailOk: "1", parsed: "1", podb: "1", story: "0", video: "0", reqs: "1", refs: "0" }
    
    }
  });
})();
