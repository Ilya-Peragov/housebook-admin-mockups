/* Данные демо раздела Агенты (страницы 37-46). Агенты agent:usr_* описаны в live-data-zayavki.js (статус, компания, чёрный список), здесь только свои поля
   (resp, partner, exempt, keyRevoked, deleted, email) и недостающая сущность agent:usr_e55b19. */
(function () {
  HBLiveDefine({
    types: {
      agent: { fields: {
        resp: { values: {} },
        stage: { values: { reg: { label: "Зарегистрировался", tone: "neutral" }, signed: { label: "Подписал", tone: "ok" }, invited: { label: "Пригласил", tone: "info" }, lead: { label: "Передал клиента", tone: "ok" } } },
        account: { values: { company: { label: "Компания", tone: "neutral" }, staff: { label: "Сотрудник компании", tone: "neutral" } } },
        exempt: { values: { "0": { label: "не освобождён", tone: "neutral" }, "1": { label: "освобождён от подтверждения", tone: "ok" } } },
        tgBot: { values: { on: { label: "Подключён", tone: "ok" }, off: { label: "Не подключён", tone: "neutral" } } },
        tgLink: { values: { none: { label: "Нет активной ссылки", tone: "neutral" }, issued: { label: "Выдана, ждёт подключения", tone: "info" } } },
        keyRevoked: { values: { "0": { label: "live и test выданы", tone: "ok" }, "1": { label: "ключ отозван", tone: "err" } } }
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
      "agent:usr_a1c9f2": { resp: "Анна Мельник", email: "irina.sokolova@example.com", partner: "Emirates Homes LLC (Анна Петрова)", first: "Ирина", last: "Соколова", phone: "+971 50 000 00 11", account: "company", stage: "lead", exempt: "0", keyRevoked: "0" },
      "agent:usr_b7e310": { resp: "Не назначен", email: "marat.aliev@example.com", first: "Марат", last: "Алиев", phone: "+7 700 000 00 22", account: "company", stage: "signed" },
      "agent:usr_c04d77": { resp: "Анна Мельник", email: "olga.kim.agent@example.com", first: "Ольга", last: "Ким", phone: "+66 80 000 00 33", account: "company", stage: "invited" },
      "agent:usr_d19a03": { resp: "Марина Ли", email: "denis.orlov@example.com", first: "Денис", last: "Орлов", phone: "+34 600 00 00 44", account: "company", stage: "lead" },
      "case:c1": { state: "frozen" }, "case:c2": { state: "frozen" }, "case:c3": { state: "voided" },
      "case:c4": { state: "frozen" }, "case:c5": { state: "unchecked" }, "case:c6": { state: "frozen" },
      "rev:r1": { state: "new" }, "rev:r2": { state: "new" }, "rev:r3": { state: "new" }, "rev:r4": { state: "new" }, "rev:r5": { state: "new" }, "rev:r6": { state: "new" },
      "site:s1": { status: "published", bitrix: "listed" }, "site:s2": { status: "published", bitrix: "listed" }, "site:s3": { status: "published", bitrix: "none" },
      "site:s4": { status: "published", bitrix: "listed" }, "site:s5": { status: "off", bitrix: "listed" }, "site:s6": { status: "draft", bitrix: "listed" }, "site:s7": { status: "disabled", bitrix: "listed" },
      "coll:c1": { client: "Клиент А.", clientEmail: "client-a@example.com", msg: "Здравствуйте! Подобрали для вас несколько проектов в Дубае рядом со школами.", lang: "ru", cur: "USD", link: "https://housebook.example.com/c/Xk3p9", title: "Дубай для семьи Клиента А.", author: "Ирина Соколова, Prime Realty", state: "pub" },
      "coll:c2": { client: "Клиент Б.", clientEmail: "client-b@example.com", msg: "Добрый день! Собрали три виллы на Пхукете у моря.", lang: "ru", cur: "THB", link: "https://housebook.example.com/c/Hm4q2", title: "Таиланд: Пхукет, 3 виллы", author: "Марат Алиев, Alma Invest", state: "react" },
      "coll:c3": { client: "Клиент В.", clientEmail: "client-v@example.com", msg: "", lang: "en", cur: "EUR", link: "https://housebook.example.com/c/Rt7w8", title: "Испания у моря, до 400 тыс. EUR", author: "Ольга Ким, Kim Estate", state: "draft" },
      "coll:c4": { client: "Клиент Г.", clientEmail: "client-g@example.com", msg: "Подборка проектов с лучшей доходностью в ОАЭ.", lang: "ru", cur: "AED", link: "https://housebook.example.com/c/Lp2z5", title: "Инвестиции в ОАЭ, доходность", author: "Денис Орлов, Orlov Estate", state: "open" },
      "coll:c5": { client: "Клиент Д.", clientEmail: "client-d@example.com", msg: "Варианты в Анталье с рассрочкой от застройщика.", lang: "ru", cur: "USD", link: "https://housebook.example.com/c/Wn9v1", title: "Турция: Анталья, рассрочка", author: "Анна Петрова, Emirates Homes", state: "sent" },
      "coll:r1": { title: "Греция: Афины, золотая виза", author: "Ирина Соколова, Prime Realty", state: "archived", prev: "draft" },
      "coll:r2": { title: "Грузия: Батуми, апарт-отели", author: "Марат Алиев, Alma Invest", state: "archived", prev: "sent" },
      "cfg:curated": { country: "ОАЭ" },
      "cc:ae": { state: "pub", rebuilt: "10.12.2026" },
      "ccp:p1": { listed: "1" }, "ccp:p2": { listed: "1" }, "ccp:p3": { listed: "1" }, "ccp:p4": { listed: "1" }, "ccp:p5": { listed: "1" },
      "cfg:digest": { auto: "1", weekend: "0", ai: "1" },
      "mail:manual": { status: "draft", sentN: "0" },
      "legal:j1": { sent: "412", fail: "6" }, "legal:j2": { sent: "405", fail: "0" }, "legal:j3": { sent: "366", fail: "5" }, "legal:j4": { sent: "0", fail: "0" },
      "legal:j5": { exists: "0", sent: "0", fail: "0", ver: "-", doc: "offer", type: "worsening", brand: "housebook" },
      "agent:usr_e55b19": { name: "Клиент Н. Ершова", company: "Без компании", status: "pending", responsible: "-", blacklist: "0", onboarded: "0", resp: "Не назначен", email: "ershova.n@example.com", first: "Клиент Н.", last: "Ершова", phone: "+7 701 000 00 55", account: "company", stage: "reg" },
      "agent:usr_g4m0v8": { name: "Пётр Громов", company: "Prime Realty", status: "active", responsible: "-", blacklist: "0", onboarded: "0", resp: "Анна Мельник", email: "petr.gromov@example.com", first: "Пётр", last: "Громов", phone: "+971 50 000 00 12", account: "staff", stage: "lead" },
      "agent:usr_8f21c4": { exists: "0", name: "Анна Петрова", company: "Emirates Homes LLC", status: "active", responsible: "-", blacklist: "0", onboarded: "0", resp: "Не назначен", email: "anna.petrova@example.com", first: "Анна", last: "Петрова", phone: "+971 50 000 00 31", account: "company", stage: "reg", exempt: "0", keyRevoked: "0" }
    }
  });
})();
