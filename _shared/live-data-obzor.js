/* Данные демо раздела Обзор (страницы 01-06): HBLiveDefine({types, seed}). Загружается из mock.js после live-data.js (список HBLIVE_FILES), только в режиме «Обычная админка».
   Обзор - сводка и отчёты: сам почти ничего не хранит, а ОТРАЖАЕТ сущности других разделов (счётчики data-cnt по app, req, alert, preq, mat, unc, bxq, cat, agent, fbk, pq).
   Свои сущности:
     ovr:*    пункт «Требует меня сейчас» на 01: read (прочитано), exists (0 = скрыт); name - название для журнала
     obtg:main состояние личного Telegram-бота на 01 (on: 0 или 1)
     ovp:*    выбор в фильтрах страниц 01-06 (период, страна, партнёр, плотность), stale - плашка «данные из кэша» на 03, stuck - «Только застрявшие» на 04
     wcl:*    клиент прогрева (04): phase (холодный, тёплый, почти готов, реактивирован), act (режим прогрева: идёт, пауза, эскалирован, отписан, у менеджера, нет согласия), stuck, changed
     cvd:*    разбор диалога (06): verdict, sent, step, rerun
     page:obzor-*  журнал действий страницы (data-events)
   Отчёты 01-06: период и страна (01), период и партнёр (02) выбирают готовый набор блоков (ovp:*.period, ovp:*.country, ovp:*.partner в data-show-if); суммы в наборах согласованы между плитками, графиками и таблицами. «Свои даты» показывают набор «Месяц».
   Базовые числа живых строк «Требует меня сейчас» (03, live-only) равны числу сущностей в seed других разделов на 14.12.2026 (см. verify/live/wire-obzor.md). */
HBLiveDefine({
  types: {
    ovr: { fields: {
      read: { values: { "0": { label: "Не прочитано", tone: "warn" }, "1": { label: "Прочитано", tone: "muted" } } }
    } },
    obtg: { fields: {
      on: { values: { "0": { label: "Не подключён", tone: "warn" }, "1": { label: "Подключён", tone: "ok" } } }
    } },
    ovp: { fields: {
      stale: { values: { "1": { label: "Данные из кэша", tone: "warn" }, "0": { label: "Данные свежие", tone: "ok" } } },
      stuck: { values: { "1": { label: "Только застрявшие", tone: "warn" }, "0": { label: "Все клиенты", tone: "neutral" } } }
    } },
    wcl: { fields: {
      phase: { values: {
        cold: { label: "Холодный", tone: "info" },
        warm: { label: "Тёплый", tone: "warn" },
        hot: { label: "Почти готов", tone: "ok" },
        react: { label: "Реактивирован", tone: "ok" }
      } },
      act: { values: {
        active: { label: "Прогрев идёт", tone: "ok" },
        paused: { label: "Пауза 90 дней", tone: "warn" },
        escalated: { label: "Эскалирован партнёру", tone: "info" },
        optout: { label: "Отписан", tone: "err" },
        manager: { label: "Ведёт менеджер", tone: "info" },
        noconsent: { label: "Заблокировано: нет согласия", tone: "err" }
      } },
      stuck: { values: { "1": { label: "Застрял", tone: "warn" }, "0": { label: "Не застрял", tone: "neutral" } } },
      changed: { values: { "0": { label: "Без изменений", tone: "neutral" }, "1": { label: "Журнал обновлён", tone: "ok" } } }
    } },
    cvd: { fields: {
      verdict: { values: {
        problem: { label: "проблема", tone: "err" },
        watch: { label: "на контроле", tone: "warn" },
        ok: { label: "ок", tone: "ok" }
      } },
      sent: { values: {
        neg: { label: "негативный", tone: "err" },
        mixed: { label: "смешанный", tone: "warn" },
        neutral: { label: "нейтральный", tone: "neutral" },
        pos: { label: "позитивный", tone: "ok" }
      } },
      step: { values: { yes: { label: "да", tone: "ok" }, no: { label: "нет", tone: "warn" } } },
      rerun: { values: { "0": { label: "Разбор как был", tone: "neutral" }, "1": { label: "Пересчёт запущен", tone: "info" } } }
    } }
  },
  seed: {
    /* ===== 01: пункты «Требует меня сейчас» ===== */
    "ovr:bitrix": { name: "Связь с Bitrix24", read: "0" },
    "ovr:notpub": { name: "Не попали на сайт", read: "0" },
    "ovr:apps": { name: "Заявки на подключение", read: "0" },
    "ovr:wait": { name: "Лист ожидания", read: "0" },
    "ovr:newapps": { name: "Новые заявки", read: "0" },
    "ovr:accept": { name: "Ждут принятия партнёром", read: "0" },
    "ovr:unc": { name: "Неразобранные обращения", read: "0" },
    "ovr:alerts": { name: "Тревоги", read: "0" },
    "ovr:payouts": { name: "Выплаты на одобрение", read: "0" },
    "ovr:mats": { name: "Материалы на согласовании", read: "0" },
    "ovr:fbk": { name: "Обращения сотрудников", read: "0" },
    "ovr:dlg": { name: "Переписки, ждут ответа", read: "0" },
    "ovr:pq": { name: "Обращения партнёров", read: "0" },

    /* ===== 01: личный Telegram-бот (admin), на странице сейчас «не подключён» ===== */
    "obtg:main": { on: "0" },

    /* ===== выбор в фильтрах страниц ===== */
    "ovp:svodka": { period: "Неделя", country: "Все страны" },
    "ovp:ist": { period: "Месяц", partner: "Все партнёры" },
    "ovp:speed": { period: "Месяц", density: "Обычные", stale: "1" },
    "ovp:defer": { period: "Месяц", stuck: "0" },
    "ovp:nums": { period: "Месяц" },
    "ovp:convo": { period: "Месяц" },

    /* ===== 04: клиенты прогрева (канон 14.12.2026: Морозов 58210 на 04 заменён на А. Иванова, Сделка 58485, как на странице 19) ===== */
    "wcl:ivanov": { phone: "+971 50 000 00 31", name: "Алексей Иванов", deal: "Заявка 58485", phase: "cold", act: "active", stuck: "1", changed: "0" },
    "wcl:ahmetova": { phone: "+7 700 000 00 02", name: "Ботагоз Ахметова", deal: "Заявка 58177", phase: "warm", act: "active", stuck: "0", changed: "0" },
    "wcl:lim": { phone: "+66 80 000 00 03", name: "Виктория Лим", deal: "Заявка 58102", phase: "hot", act: "active", stuck: "0", changed: "0" },
    "wcl:orlova": { phone: "+34 600 00 00 04", name: "Галия Орлова", deal: "Заявка 57990", phase: "cold", act: "noconsent", stuck: "1", changed: "0" },
    "wcl:han": { phone: "+971 50 000 00 05", name: "Дина Хан", deal: "Заявка 57884", phase: "react", act: "active", stuck: "0", changed: "0" },
    "wcl:novak": { phone: "+971 50 000 00 06", name: "Ева Новак", deal: "Заявка 57712", phase: "cold", act: "paused", stuck: "0", changed: "0" },

    /* ===== 06: разборы диалогов (лента) ===== */
    "cvd:d58104": { deal: "58104", partner: "Phuket Homes Ltd", verdict: "problem", sent: "neg", step: "no", rerun: "0" },
    "cvd:d58087": { deal: "58087", partner: "Dubai Prime Estates", verdict: "problem", sent: "mixed", step: "no", rerun: "0" },
    "cvd:d58190": { deal: "58190", partner: "Costa Sol Partners", verdict: "watch", sent: "neutral", step: "yes", rerun: "0" },
    "cvd:d58203": { deal: "58203", partner: "Antalya Prime", verdict: "ok", sent: "pos", step: "yes", rerun: "0" },
    "cvd:d58231": { deal: "58231", partner: "Phuket Homes Ltd", verdict: "ok", sent: "neutral", step: "yes", rerun: "0" },
    "cvd:d58491": { deal: "58491", partner: "Dubai Prime Estates", verdict: "ok", sent: "neg", step: "no", rerun: "0" },

    /* ===== журналы страниц ===== */
    "page:obzor-svodka": { name: "Журнал страницы 01" },
    "page:obzor-ist": { name: "Журнал страницы 02" },
    "page:obzor-speed": { name: "Журнал страницы 03" },
    "page:obzor-defer": { name: "Журнал страницы 04" },
    "page:obzor-nums": { name: "Журнал страницы 05" },
    "page:obzor-convo": { name: "Журнал страницы 06" }
  }
});

/* 01 «Моя работа сегодня»: у руководителя и менеджера партнёрского отдела свои следующие шаги (остальные поля заявок задают разделы) */
(function () {
  var seed = {};
  [["app:HB-30150", "Елена Ким", "Напомнить партнёру принять заявку", "14.12.2026 13:00", "-"],
    ["app:HB-30192", "Елена Ким", "Проверить, принял ли партнёр заявку", "14.12.2026 10:00", "-"],
    ["app:HB-30142", "Елена Ким", "Ответить партнёру по клиенту", "13.12.2026 18:00", "13.12.2026 15:20"],
    ["app:HB-30169", "Дмитрий Орлов", "Передать другому партнёру: время принятия вышло", "12.12.2026 18:00", "-"],
    ["app:HB-30141", "Дмитрий Орлов", "Проверить подборку партнёра", "14.12.2026 16:00", "-"]
  ].forEach(function (r) { seed[r[0]] = { nextOwner: r[1], nextText: r[2], nextAt: r[3], due: r[3], waitFrom: r[4] }; });
  HBLiveDefine({ seed: seed });
})();
/* 01 «Команда»: медиана первого ответа за месяц, минуты (вымышленные) */
window.HB_TEAM_RESP = { "Анна Петрова": 18, "Илья Волков": 42, "Сергей Ким": 26 };
