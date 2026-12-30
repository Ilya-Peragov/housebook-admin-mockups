/* Данные демо раздела Система: HBLiveDefine({types, seed, people}). Загружается из mock.js после live-data.js (список HBLIVE_FILES), только в режиме «Обычная админка».
   Страницы 80-88. people приведены к штату страницы 80 (Сотрудники и роли): события демо подписываются по роли. Журнал страницы - сущность page:<имя>. */
HBLiveDefine({
  people: {
   "admin": "Анна Петрова",
   "rpo": "Илья Волков",
   "mpo": "Сергей Ким",
   "fin": "Дарья Лебедева",
   "utv": "Олег Карпов",
   "compl": "Вера Нестерова",
   "rk": "Мария Седова",
   "mk": "Павел Зимин",
   "rm": "Елена Орлова",
   "mar": "Тимур Беков",
   "smm": "Алина Громова",
   "mi": "Роман Исаев"
  },
  types: {
   "staff": {
    "fields": {
     "status": {
      "values": {
       "active": {
        "label": "Активен",
        "tone": "ok"
       },
       "closed": {
        "label": "Вход закрыт",
        "tone": "err"
       },
       "nopass": {
        "label": "Без пароля",
        "tone": "warn"
       }
      }
     },
     "subrole": {
      "values": {
       "okk": {"label": "Отдел контроля качества (ОКК)", "tone": "muted"},
       "full": {
        "label": "Полные права",
        "tone": "done"
       },
       "rpo": {
        "label": "Руководитель партнёрского отдела",
        "tone": "muted"
       },
       "mpo": {
        "label": "Менеджер партнёрского отдела",
        "tone": "muted"
       },
       "fin": {
        "label": "Финансист",
        "tone": "muted"
       },
       "compl": {
        "label": "Проверки и комплаенс",
        "tone": "muted"
       },
       "utv": {
        "label": "Утверждение выплат",
        "tone": "muted"
       },
       "rk": {
        "label": "Руководитель контента",
        "tone": "muted"
       },
       "mk": {
        "label": "Менеджер контента",
        "tone": "muted"
       },
       "rm": {
        "label": "Руководитель маркетинга",
        "tone": "muted"
       },
       "mar": {
        "label": "Маркетолог",
        "tone": "muted"
       },
       "smm": {
        "label": "SMM-менеджер",
        "tone": "muted"
       },
       "mi": {
        "label": "Менеджер интеграций",
        "tone": "muted"
       }
      }
     },
     "role": {
      "values": {
       "admin": {
        "label": "Администратор"
       },
       "developer": {
        "label": "Разработчик"
       },
       "Администратор": {
        "label": "Администратор"
       },
       "Брокер": {
        "label": "Брокер"
       },
       "Партнёр": {
        "label": "Партнёр"
       },
       "Разработчик": {
        "label": "Разработчик"
       }
      }
     }
    }
   },
   "srule": {
    "fields": {
     "on": {
      "values": {
       "1": {
        "label": "Активно",
        "tone": "done"
       },
       "0": {
        "label": "Неактивно",
        "tone": "muted"
       }
      }
     },
     "outcome": {
      "values": {
       "added": {
        "label": "Добавлено",
        "tone": "ok"
       },
       "exists": {
        "label": "Уже есть",
        "tone": "ok"
       },
       "nofield": {
        "label": "Нет поля",
        "tone": "warn"
       },
       "running": {
        "label": "Идёт",
        "tone": "muted"
       }
      }
     }
    }
   },
   "bxq": {
    "fields": {
     "state": {
      "values": {
       "wait": {
        "label": "Ожидание",
        "tone": "inWork"
       },
       "done": {
        "label": "Завершено",
        "tone": "won"
       },
       "error": {
        "label": "Ошибка",
        "tone": "lost"
       }
      }
     }
    }
   },
   "uacc": {
    "fields": {
     "role": {
      "values": {
       "Агент": {
        "label": "Агент",
        "tone": "muted"
       },
       "Локальный партнёр": {
        "label": "Локальный партнёр",
        "tone": "muted"
       },
       "Застройщик": {
        "label": "Застройщик",
        "tone": "muted"
       }
      }
     }
    }
   },
   "alert": {
    "fields": {
     "st": {
      "values": {
       "open": {
        "label": "Открыта",
        "tone": "warn"
       },
       "taken": {
        "label": "Взята",
        "tone": "done"
       },
       "done": {
        "label": "Разобрана",
        "tone": "ok"
       },
       "deferred": {
        "label": "Отложена",
        "tone": "neutral"
       }
      }
     }
    }
   },
   "fbk": {
    "fields": {
     "sev": {
      "values": {
       "crit": {
        "label": "Критично",
        "tone": "err"
       },
       "high": {
        "label": "Высокая",
        "tone": "warn"
       },
       "mid": {
        "label": "Средняя",
        "tone": "neutral"
       },
       "low": {
        "label": "Низкая",
        "tone": "neutral"
       }
      }
     },
     "st": {
      "values": {
       "new": {
        "label": "Новое",
        "tone": "warn"
       },
       "accepted": {
        "label": "Принято",
        "tone": "neutral"
       },
       "work": {
        "label": "В работе",
        "tone": "inWork"
       },
       "review": {
        "label": "На проверке",
        "tone": "inWork"
       },
       "resolved": {
        "label": "Решено",
        "tone": "won"
       },
       "declined": {
        "label": "Отклонено",
        "tone": "refused"
       },
       "postponed": {
        "label": "Отложено",
        "tone": "muted"
       },
       "reopened": {
        "label": "Переоткрыто",
        "tone": "warn"
       }
      }
     }
    }
   },
   "fbl": {
    "fields": {
     "st": {
      "values": {
       "draft": {
        "label": "Черновик",
        "tone": "muted"
       },
       "pub": {
        "label": "Опубликовано",
        "tone": "ok"
       }
      }
     }
    }
   },
   "xcfg": {
    "fields": {
     "mode": {
      "values": {
       "off": { "label": "Выключено", "tone": "muted" },
       "list": { "label": "По списку", "tone": "info" },
       "all": { "label": "Всем", "tone": "ok" }
      }
     },
     "tg": {
      "values": {
       "off": { "label": "Выключено", "tone": "muted" },
       "list": { "label": "По списку", "tone": "info" },
       "all": { "label": "Всем", "tone": "ok" }
      }
     },
     "sp": {
      "values": {
       "off": { "label": "Выключено", "tone": "muted" },
       "list": { "label": "По списку", "tone": "info" },
       "all": { "label": "Всем", "tone": "ok" }
      }
     },
     "vo": {
      "values": {
       "off": { "label": "Выключено", "tone": "muted" },
       "list": { "label": "По списку", "tone": "info" },
       "all": { "label": "Всем", "tone": "ok" }
      }
     },
     "st": {
      "values": {
       "off": { "label": "Выключено", "tone": "muted" },
       "list": { "label": "По списку", "tone": "info" },
       "all": { "label": "Всем", "tone": "ok" }
      }
     },
     "cd": {
      "values": {
       "off": { "label": "Выключено", "tone": "muted" },
       "list": { "label": "По списку", "tone": "info" },
       "all": { "label": "Всем", "tone": "ok" }
      }
     },
     "pu": {
      "values": {
       "off": { "label": "Выключено", "tone": "muted" },
       "list": { "label": "По списку", "tone": "info" },
       "all": { "label": "Всем", "tone": "ok" }
      }
     },
     "push": {
      "values": {
       "1": { "label": "включены", "tone": "ok" },
       "0": { "label": "выключены", "tone": "muted" }
      }
     },
     "on": {
      "values": {
       "1": { "label": "включена", "tone": "ok" },
       "0": { "label": "выключена", "tone": "muted" }
      }
     },
     "gate": {
      "values": {
       "1": {
        "label": "включён",
        "tone": "ok"
       },
       "0": {
        "label": "выключен",
        "tone": "muted"
       }
      }
     }
    }
   }
  },
  seed: {
   "page:sistema-staff": {},
   "staff:anna": {
    "handover": "настройки панели и 2 утверждения",
    "name": "Анна Петрова",
    "email": "anna.petrova@housebook.example",
    "role": "Администратор",
    "dept": "Руководство",
    "subrole": "full",
    "countries": "Все страны",
    "status": "active",
    "login": "сегодня",
    "exists": "1"
   },
   "staff:ilya": {
    "handover": "14 открытых заявок, 3 партнёра без замены",
    "name": "Илья Волков",
    "email": "ilya.v@housebook.test",
    "role": "Администратор",
    "dept": "Партнёрский отдел",
    "subrole": "rpo",
    "countries": "ОАЭ, Таиланд, Испания",
    "status": "active",
    "login": "сегодня, 09:40",
    "exists": "1"
   },
   "staff:sergey": {
    "handover": "9 открытых заявок в ОАЭ",
    "name": "Сергей Ким",
    "email": "sergey.k@housebook.test",
    "role": "Администратор",
    "dept": "Партнёрский отдел",
    "subrole": "mpo",
    "countries": "ОАЭ",
    "status": "active",
    "login": "вчера",
    "exists": "1"
   },
   "staff:daria": {
    "handover": "5 поступлений в работе",
    "name": "Дарья Лебедева",
    "email": "daria.l@housebook.test",
    "role": "Администратор",
    "dept": "Финансы",
    "subrole": "fin",
    "countries": "Все страны",
    "status": "active",
    "login": "сегодня, 08:15",
    "exists": "1"
   },
   "staff:oleg": {
    "handover": "2 проверки получателей",
    "name": "Олег Карпов",
    "email": "oleg.k@housebook.test",
    "role": "Администратор",
    "dept": "Финансы, служебная",
    "subrole": "utv",
    "countries": "Все страны",
    "status": "active",
    "login": "10.12.2026",
    "exists": "1"
   },
   "staff:vera": {
    "name": "Вера Нестерова",
    "email": "vera.n@housebook.test",
    "role": "Администратор",
    "dept": "Финансы, служебная",
    "subrole": "compl",
    "countries": "Все страны",
    "status": "closed",
    "login": "28.11.2026",
    "exists": "1"
   },
   "staff:maria": {
    "handover": "7 карточек проектов на разборе",
    "name": "Мария Седова",
    "email": "maria.s@housebook.test",
    "role": "Администратор",
    "dept": "Контент",
    "subrole": "rk",
    "countries": "Все страны",
    "status": "active",
    "login": "вчера",
    "exists": "1"
   },
   "staff:pavel": {
    "handover": "3 статьи в очереди",
    "name": "Павел Зимин",
    "email": "pavel.z@housebook.test",
    "role": "Администратор",
    "dept": "Контент",
    "subrole": "mk",
    "countries": "Все страны",
    "status": "active",
    "login": "09.12.2026",
    "exists": "1"
   },
   "staff:elena": {
    "handover": "4 кампании и 2 рассылки",
    "name": "Елена Орлова",
    "email": "elena.o@housebook.test",
    "role": "Администратор",
    "dept": "Маркетинг",
    "subrole": "rm",
    "countries": "Все страны",
    "status": "active",
    "login": "сегодня, 10:02",
    "exists": "1"
   },
   "staff:timur": {
    "handover": "6 материалов в производстве",
    "name": "Тимур Беков",
    "email": "timur.b@housebook.test",
    "role": "Администратор",
    "dept": "Маркетинг",
    "subrole": "mar",
    "countries": "Все страны",
    "status": "nopass",
    "login": "входа не было",
    "exists": "1"
   },
   "staff:alina": {
    "handover": "3 публикации в очереди",
    "name": "Алина Громова",
    "email": "alina.g@housebook.test",
    "role": "Администратор",
    "dept": "Маркетинг",
    "subrole": "smm",
    "countries": "Все страны",
    "status": "active",
    "login": "вчера",
    "exists": "1"
   },
   "staff:roman": {
    "handover": "очередь Bitrix24 и 2 источника фида",
    "name": "Роман Исаев",
    "email": "roman.i@housebook.test",
    "role": "Администратор",
    "dept": "Интеграции",
    "subrole": "mi",
    "countries": "Все страны",
    "status": "active",
    "login": "сегодня, 07:50",
    "exists": "1"
   },
   "staff:kirill": {
    "handover": "ничего",
    "name": "Кирилл Назаров",
    "email": "kirill.n@housebook.test",
    "role": "Разработчик",
    "dept": "Руководство",
    "subrole": "mi",
    "countries": "Все страны",
    "status": "active",
    "login": "08.12.2026",
    "exists": "1"
   },
   "staff:new": {
    "name": "Новый сотрудник",
    "email": "",
    "role": "Администратор",
    "dept": "Новое приглашение",
    "subrole": "mk",
    "countries": "Все страны",
    "status": "nopass",
    "login": "входа не было",
    "exists": "0"
   },
   "xcfg:who": {"p0": "Анна Петрова, 09.12", "p1": "Илья Волков, 08.12", "p2": "Анна Петрова, 12.12", "p3": "Анна Петрова, 02.12", "p4": "Мария Седова, 28.11", "p5": "Анна Петрова, 05.12", "p6": "Илья Волков, 11.12", "p7": "Роман Исаев, 10.12", "p8": "Роман Исаев, 04.12", "p9": "Анна Петрова, 14.12", "p10": "Анна Петрова, 30.11", "p11": "Анна Петрова, 01.12", "p12": "Анна Петрова, 13.12", "p13": "Анна Петрова, 01.12", "p14": "Дарья Лебедева, 07.12", "p15": "Елена Орлова, 03.12", "p16": "Илья Волков, 27.11"},
   "srule:m1": {
    "group": "msg",
    "name": "WhatsApp ОАЭ: Blue Marina",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "channel": "WhatsApp",
    "line": "@housebook_uae",
    "number": "",
    "cond": "шаблон",
    "value": "Hello! I came across an ad for [Название проекта]...",
    "typesrc": "B2C",
    "cat": "Landing Pages",
    "lead": "Blue Marina",
    "form": "Click-to-WhatsApp",
    "prov": "",
    "route": "0",
    "to": "",
    "funnel": ""
   },
   "srule:m2": {
    "group": "msg",
    "name": "Instagram Ads - Direct",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "channel": "Instagram",
    "line": "@housebook_global",
    "number": "",
    "cond": "реклама в Direct",
    "value": "",
    "typesrc": "B2C",
    "cat": "Social Media",
    "lead": "Instagram",
    "form": "Instagram Ads - Direct",
    "prov": "Tavrel Media",
    "route": "0",
    "to": "",
    "funnel": ""
   },
   "srule:m3": {
    "group": "msg",
    "name": "Instagram Ads - Lead Form",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "channel": "Instagram",
    "line": "@housebook_global",
    "number": "",
    "cond": "лид-форма Instagram",
    "value": "",
    "typesrc": "B2C",
    "cat": "Social Media",
    "lead": "Instagram",
    "form": "Instagram Ads - Lead Form",
    "prov": "",
    "route": "0",
    "to": "",
    "funnel": ""
   },
   "srule:m4": {
    "group": "msg",
    "name": "Instagram Direct",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "channel": "Instagram",
    "line": "@housebook_global",
    "number": "",
    "cond": "любое",
    "value": "",
    "typesrc": "B2C",
    "cat": "Social Media",
    "lead": "Instagram",
    "form": "Instagram Direct",
    "prov": "",
    "route": "0",
    "to": "",
    "funnel": ""
   },
   "srule:m5": {
    "group": "msg",
    "name": "Facebook Ads - Lead Form",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "channel": "Facebook",
    "line": "любая линия",
    "number": "",
    "cond": "лид-форма Facebook",
    "value": "",
    "typesrc": "B2C",
    "cat": "Social Media",
    "lead": "Facebook",
    "form": "Facebook Ads - Lead Form",
    "prov": "",
    "route": "0",
    "to": "",
    "funnel": ""
   },
   "srule:m6": {
    "group": "msg",
    "name": "Facebook Messenger",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "channel": "Facebook Messenger",
    "line": "@housebook_global",
    "number": "",
    "cond": "любое",
    "value": "",
    "typesrc": "B2C",
    "cat": "Social Media",
    "lead": "Facebook",
    "form": "Facebook Messenger",
    "prov": "",
    "route": "0",
    "to": "",
    "funnel": ""
   },
   "srule:m7": {
    "group": "msg",
    "name": "WhatsApp Таиланд: реклама, партнёру",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "channel": "WhatsApp",
    "line": "@housebook_thailand",
    "number": "",
    "cond": "содержит",
    "value": "villa phuket",
    "typesrc": "B2C",
    "cat": "Landing Pages",
    "lead": "Phuket Villas",
    "form": "Click-to-WhatsApp",
    "prov": "",
    "route": "1",
    "to": "closer",
    "funnel": "cs"
   },
   "srule:m8": {
    "group": "msg",
    "name": "WhatsApp Partnership",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "channel": "WhatsApp",
    "line": "Partnership",
    "number": "",
    "cond": "любое",
    "value": "",
    "typesrc": "B2B",
    "cat": "Messengers",
    "lead": "WhatsApp",
    "form": "Housebook Partnership",
    "prov": "",
    "route": "1",
    "to": "",
    "funnel": "b2b"
   },
   "srule:m9": {
    "group": "msg",
    "name": "Telegram Partnership",
    "on": "0",
    "edited": "0",
    "exists": "1",
    "channel": "Telegram",
    "line": "Partnership",
    "number": "",
    "cond": "любое",
    "value": "",
    "typesrc": "B2B",
    "cat": "Messengers",
    "lead": "Telegram",
    "form": "Telegram Partnership",
    "prov": "",
    "route": "0",
    "to": "",
    "funnel": ""
   },
   "srule:m10": {
    "group": "msg",
    "name": "WhatsApp Global",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "channel": "WhatsApp",
    "line": "@housebook_global",
    "number": "",
    "cond": "любое",
    "value": "",
    "typesrc": "B2C",
    "cat": "Messengers",
    "lead": "WhatsApp",
    "form": "Housebook Global",
    "prov": "",
    "route": "0",
    "to": "",
    "funnel": ""
   },
   "srule:m11": {
    "group": "msg",
    "name": "WhatsApp Таиланд",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "channel": "WhatsApp",
    "line": "@housebook_thailand",
    "number": "",
    "cond": "любое",
    "value": "",
    "typesrc": "B2C",
    "cat": "Messengers",
    "lead": "WhatsApp",
    "form": "Housebook Thailand",
    "prov": "",
    "route": "0",
    "to": "",
    "funnel": ""
   },
   "srule:m12": {
    "group": "msg",
    "name": "WhatsApp ОАЭ",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "channel": "WhatsApp",
    "line": "@housebook_uae",
    "number": "",
    "cond": "любое",
    "value": "",
    "typesrc": "B2C",
    "cat": "Messengers",
    "lead": "WhatsApp",
    "form": "Housebook UAE",
    "prov": "",
    "route": "0",
    "to": "",
    "funnel": ""
   },
   "srule:m13": {
    "group": "msg",
    "name": "Telegram Client",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "channel": "Telegram",
    "line": "любая линия",
    "number": "",
    "cond": "любое",
    "value": "",
    "typesrc": "B2C",
    "cat": "Messengers",
    "lead": "Telegram",
    "form": "Telegram Client",
    "prov": "",
    "route": "0",
    "to": "",
    "funnel": ""
   },
   "srule:m14": {
    "group": "msg",
    "name": "WhatsApp: любая линия",
    "on": "0",
    "edited": "0",
    "exists": "1",
    "channel": "WhatsApp",
    "line": "любая линия",
    "number": "",
    "cond": "любое",
    "value": "",
    "typesrc": "B2C",
    "cat": "Messengers",
    "lead": "WhatsApp",
    "form": "Housebook Global",
    "prov": "",
    "route": "0",
    "to": "",
    "funnel": ""
   },
   "srule:m15": {
    "channel": "Instagram",
    "line": "@housebook_global",
    "number": "",
    "cond": "реклама в Direct",
    "value": "",
    "typesrc": "B2C",
    "cat": "Social Media",
    "lead": "Instagram",
    "form": "Instagram Ads - Direct",
    "prov": "Tavrel Media",
    "route": "1",
    "to": "closer",
    "funnel": "cs",
    "name": "Новое правило",
    "on": "1",
    "exists": "0",
    "edited": "0",
    "group": "msg"
   },
   "srule:m15b": {
    "channel": "Instagram",
    "line": "@housebook_global",
    "number": "",
    "cond": "реклама в Direct",
    "value": "",
    "typesrc": "B2C",
    "cat": "Social Media",
    "lead": "Instagram",
    "form": "Instagram Ads - Direct",
    "prov": "Tavrel Media",
    "route": "1",
    "to": "closer",
    "funnel": "cs",
    "name": "Новое правило",
    "on": "1",
    "exists": "0",
    "edited": "0",
    "group": "msg"
   },
   "srule:m15c": {
    "channel": "Instagram",
    "line": "@housebook_global",
    "number": "",
    "cond": "реклама в Direct",
    "value": "",
    "typesrc": "B2C",
    "cat": "Social Media",
    "lead": "Instagram",
    "form": "Instagram Ads - Direct",
    "prov": "Tavrel Media",
    "route": "1",
    "to": "closer",
    "funnel": "cs",
    "name": "Новое правило",
    "on": "1",
    "exists": "0",
    "edited": "0",
    "group": "msg"
   },
   "srule:m15d": {
    "channel": "Instagram",
    "line": "@housebook_global",
    "number": "",
    "cond": "реклама в Direct",
    "value": "",
    "typesrc": "B2C",
    "cat": "Social Media",
    "lead": "Instagram",
    "form": "Instagram Ads - Direct",
    "prov": "Tavrel Media",
    "route": "1",
    "to": "closer",
    "funnel": "cs",
    "name": "Новое правило",
    "on": "1",
    "exists": "0",
    "edited": "0",
    "group": "msg"
   },
   "srule:m15e": {
    "channel": "Instagram",
    "line": "@housebook_global",
    "number": "",
    "cond": "реклама в Direct",
    "value": "",
    "typesrc": "B2C",
    "cat": "Social Media",
    "lead": "Instagram",
    "form": "Instagram Ads - Direct",
    "prov": "Tavrel Media",
    "route": "1",
    "to": "closer",
    "funnel": "cs",
    "name": "Новое правило",
    "on": "1",
    "exists": "0",
    "edited": "0",
    "group": "msg"
   },
   "srule:p1": {
    "group": "prov",
    "name": "Провайдер Мераб",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "outcome": "added",
    "param": "utm_provider",
    "cond": "содержит",
    "value": "tavrel",
    "prov": "Tavrel Media"
   },
   "srule:p2": {
    "group": "prov",
    "name": "Провайдер Нова",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "outcome": "exists",
    "param": "utm_provider",
    "cond": "равно",
    "value": "nova",
    "prov": "Nova Leads"
   },
   "srule:p3": {
    "group": "prov",
    "name": "Провайдер Атлас",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "outcome": "nofield",
    "param": "utm_provider",
    "cond": "начинается с",
    "value": "atlas",
    "prov": "Atlas Digital"
   },
   "srule:p4": {
    "group": "prov",
    "name": "Провайдер Орион",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "outcome": "running",
    "param": "utm_provider",
    "cond": "содержит",
    "value": "orion",
    "prov": "Orion Partners"
   },
   "srule:p5": {
    "group": "prov",
    "name": "Провайдер Дельта",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "param": "utm_provider",
    "cond": "равно",
    "value": "delta",
    "prov": ""
   },
   "srule:p6": {
    "group": "prov",
    "name": "Провайдер Кларус (старое)",
    "on": "0",
    "edited": "0",
    "exists": "1",
    "param": "utm_campaign",
    "cond": "содержит",
    "value": "clarus",
    "prov": "Clarus Ads"
   },
   "srule:p7": {
    "group": "prov",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "param": "utm_provider",
    "cond": "содержит",
    "value": "",
    "prov": "Tavrel Media"
   },
   "srule:p7b": {
    "group": "prov",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "param": "utm_provider",
    "cond": "содержит",
    "value": "",
    "prov": "Tavrel Media"
   },
   "srule:p7c": {
    "group": "prov",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "param": "utm_provider",
    "cond": "содержит",
    "value": "",
    "prov": "Tavrel Media"
   },
   "srule:p7d": {
    "group": "prov",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "param": "utm_provider",
    "cond": "содержит",
    "value": "",
    "prov": "Tavrel Media"
   },
   "srule:p7e": {
    "group": "prov",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "param": "utm_provider",
    "cond": "содержит",
    "value": "",
    "prov": "Tavrel Media"
   },
   "srule:pl1": {
    "group": "plat",
    "name": "Площадка Facebook",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "param": "utm_source",
    "cond": "равно",
    "value": "facebook",
    "plat": "Facebook"
   },
   "srule:pl2": {
    "group": "plat",
    "name": "Площадка Instagram",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "param": "utm_source",
    "cond": "равно",
    "value": "instagram",
    "plat": "Instagram"
   },
   "srule:pl3": {
    "group": "plat",
    "name": "Площадка Google",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "param": "utm_source",
    "cond": "равно",
    "value": "google",
    "plat": "Google"
   },
   "srule:pl4": {
    "group": "plat",
    "name": "Площадка TikTok",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "param": "utm_source",
    "cond": "равно",
    "value": "tiktok",
    "plat": "TikTok"
   },
   "srule:pl5": {
    "group": "plat",
    "name": "Площадка LinkedIn",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "param": "utm_source",
    "cond": "равно",
    "value": "linkedin",
    "plat": "LinkedIn"
   },
   "srule:pl6": {
    "group": "plat",
    "name": "Площадка ChatGPT",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "param": "utm_source",
    "cond": "любое из списка",
    "value": "chatgpt.com\nchatgpt",
    "plat": "ChatGPT"
   },
   "srule:pl7": {
    "group": "plat",
    "name": "Площадка Facebook: meta",
    "on": "1",
    "note": "utm_source равно «meta» → Ad Platform: Facebook",
    "edited": "0",
    "exists": "1",
    "param": "utm_source",
    "cond": "равно",
    "value": "meta",
    "plat": "Facebook"
   },
   "srule:pl8": {
    "group": "plat",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "param": "utm_source",
    "cond": "равно",
    "value": "pinterest",
    "plat": "Facebook"
   },
   "srule:pl8b": {
    "group": "plat",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "param": "utm_source",
    "cond": "равно",
    "value": "pinterest",
    "plat": "Facebook"
   },
   "srule:pl8c": {
    "group": "plat",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "param": "utm_source",
    "cond": "равно",
    "value": "pinterest",
    "plat": "Facebook"
   },
   "srule:pl8d": {
    "group": "plat",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "param": "utm_source",
    "cond": "равно",
    "value": "pinterest",
    "plat": "Facebook"
   },
   "srule:pl8e": {
    "group": "plat",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "param": "utm_source",
    "cond": "равно",
    "value": "pinterest",
    "plat": "Facebook"
   },
   "srule:l1": {
    "group": "land",
    "name": "Blue Marina",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "host": "blue-marina.housebook.global",
    "form1": "blue-marina-quiz",
    "form2": "blue-marina-contact",
    "source": "blue-marina",
    "urlpart": "",
    "referrer": "eventsmanager.facebook.com",
    "typesrc": "B2C",
    "cat": "Landing Pages",
    "lead": "Blue Marina",
    "form": "Blue Marina Quiz",
    "prov": "Tavrel Media",
    "funnel": "cs"
   },
   "srule:l2": {
    "group": "land",
    "name": "Phuket Villas",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "host": "phuket.housebook.global",
    "form1": "phuket-quiz",
    "form2": "",
    "source": "",
    "urlpart": "",
    "referrer": "",
    "typesrc": "B2C",
    "cat": "Landing Pages",
    "lead": "Phuket Villas",
    "form": "Phuket Villas Quiz",
    "prov": "",
    "funnel": "request"
   },
   "srule:l3": {
    "group": "land",
    "name": "Dubai Creek",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "host": "creek.housebook.global",
    "form1": "creek-quiz",
    "form2": "creek-callback",
    "source": "",
    "urlpart": "/contact",
    "referrer": "",
    "typesrc": "B2C",
    "cat": "Landing Pages",
    "lead": "Dubai Creek",
    "form": "Dubai Creek Quiz",
    "prov": "Adline",
    "funnel": ""
   },
   "srule:l4": {
    "group": "land",
    "name": "Главная Housebook",
    "on": "1",
    "edited": "0",
    "exists": "1",
    "host": "housebook.global",
    "form1": "lead-form",
    "form2": "",
    "source": "",
    "urlpart": "",
    "referrer": "",
    "typesrc": "B2C",
    "cat": "Landing Pages",
    "lead": "Housebook Home",
    "form": "Homepage Lead Form",
    "prov": "",
    "funnel": ""
   },
   "srule:l5": {
    "group": "land",
    "name": "Poetry Villa (условное)",
    "on": "0",
    "edited": "0",
    "exists": "1",
    "host": "",
    "form1": "",
    "form2": "",
    "source": "",
    "urlpart": "",
    "referrer": "",
    "typesrc": "B2C",
    "cat": "Landing Pages",
    "lead": "Poetry Villa",
    "form": "Poetry Villa Quiz",
    "prov": "",
    "funnel": ""
   },
   "srule:l6": {
    "group": "land",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "host": "",
    "form1": "",
    "form2": "",
    "source": "",
    "urlpart": "",
    "referrer": "",
    "typesrc": "B2C",
    "cat": "Landing Pages",
    "lead": "Blue Marina",
    "form": "Blue Marina Quiz",
    "prov": "",
    "funnel": "cs"
   },
   "srule:l6b": {
    "group": "land",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "host": "",
    "form1": "",
    "form2": "",
    "source": "",
    "urlpart": "",
    "referrer": "",
    "typesrc": "B2C",
    "cat": "Landing Pages",
    "lead": "Blue Marina",
    "form": "Blue Marina Quiz",
    "prov": "",
    "funnel": "cs"
   },
   "srule:l6c": {
    "group": "land",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "host": "",
    "form1": "",
    "form2": "",
    "source": "",
    "urlpart": "",
    "referrer": "",
    "typesrc": "B2C",
    "cat": "Landing Pages",
    "lead": "Blue Marina",
    "form": "Blue Marina Quiz",
    "prov": "",
    "funnel": "cs"
   },
   "srule:l6d": {
    "group": "land",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "host": "",
    "form1": "",
    "form2": "",
    "source": "",
    "urlpart": "",
    "referrer": "",
    "typesrc": "B2C",
    "cat": "Landing Pages",
    "lead": "Blue Marina",
    "form": "Blue Marina Quiz",
    "prov": "",
    "funnel": "cs"
   },
   "srule:l6e": {
    "group": "land",
    "name": "Новое правило",
    "on": "1",
    "edited": "0",
    "exists": "0",
    "host": "",
    "form1": "",
    "form2": "",
    "source": "",
    "urlpart": "",
    "referrer": "",
    "typesrc": "B2C",
    "cat": "Landing Pages",
    "lead": "Blue Marina",
    "form": "Blue Marina Quiz",
    "prov": "",
    "funnel": "cs"
   },
   "page:sistema-srlog": {},
   "scfg:srhide": {
    "on": "0"
   },
   "scfg:land-unknown": {
    "on": "0"
   },
   "scfg:bfill": {
    "done": "0"
   },
   "scfg:srchk": {
    "done": "0"
   },
   "adp:new": {
    "name": "Pinterest",
    "exists": "0"
   },
   "sdict:new": {
    "name": "Новое значение",
    "exists": "0"
   },
   "bx:main": {
    "qclear": "0",
    "enabled": "1",
    "old": "38",
    "failed": "1",
    "err": "2",
    "on": "1",
    "checked": "12.12.2026 09:14",
    "diag": "12.12.2026 09:20"
   },
   "bxmap:f1": {
    "name": "Имя клиента",
    "on": "1",
    "exists": "1"
   },
   "bxmap:f2": {
    "name": "Телефон",
    "on": "1",
    "exists": "1"
   },
   "bxmap:f3": {
    "name": "Email",
    "on": "1",
    "exists": "1"
   },
   "bxmap:f4": {
    "name": "Источник заявки (авто)",
    "on": "1",
    "exists": "1"
   },
   "bxmap:f5": {
    "name": "Бюджет",
    "on": "0",
    "exists": "1"
   },
   "bxmap:f6": {
    "name": "Комментарии (авто)",
    "on": "1",
    "exists": "1"
   },
   "bxmap:new": {
    "name": "Название проекта",
    "on": "1",
    "exists": "0"
   },
   "bxsub:e1": {
    "exists": "1"
   },
   "bxsub:e2": {
    "exists": "1"
   },
   "bxsub:e3": {
    "exists": "1"
   },
   "bxavail:a1": {
    "sub": "0"
   },
   "bxavail:a2": {
    "sub": "0"
   },
   "bxavail:a3": {
    "sub": "0"
   },
   "bxq:q1": {
    "op": "Статус заявки 58196 в Bitrix24",
    "state": "wait",
    "exists": "1"
   },
   "bxq:q2": {
    "op": "Комментарий к неразобранной заявке 41872",
    "state": "wait",
    "exists": "1"
   },
   "bxq:q3": {
    "op": "Контакт клиента для заявки 58180",
    "state": "error",
    "exists": "1"
   },
   "bxrun:r3": {
    "exists": "0"
   },
   "page:sistema-bx": {},
   "sched:0": {
    "zone": "МСК (UTC+3)"
   },
   "sched:1": {
    "zone": "МСК (UTC+3)"
   },
   "sched:2": {
    "zone": "Дубай (UTC+4)"
   },
   "sched:3": {
    "zone": "МСК (UTC+3)"
   },
   "uacc:ag0": {
    "name": "Ирина Соколова",
    "role": "Агент"
   },
   "uacc:ag1": {
    "name": "Марат Алиев",
    "role": "Агент"
   },
   "uacc:ag2": {
    "name": "Ольга Ким",
    "role": "Агент"
   },
   "uacc:cl0": {
    "name": "Emirates Homes LLC (Д. Орлов)",
    "role": "Локальный партнёр"
   },
   "uacc:cl1": {
    "name": "Siam Estate Co. (Н. Прасерт)",
    "role": "Локальный партнёр"
   },
   "xcfg:cc": {
    "mode": "list"
   },
   "xcfg:site": {
    "gate": "1"
   },
   "xcfg:li": {
    "on": "1",
    "published": "0"
   },
   "xcfg:carousel": {
    "on": "1"
   },
   "xcfg:wa": {
    "ae": "+971 50 000 00 10",
    "th": "",
    "es": "+34 600 000 013",
    "pa": "",
    "ge": "+995 500 000 014",
    "tr": "+90 530 000 00 15",
    "nc": "",
    "az": "",
    "id": "+62 800 000 016",
    "cy": "+357 90 000017",
    "sa": "",
    "cl": ""
   },
   "xcfg:app": {
    "mode": "list",
    "tg": "list",
    "sp": "list",
    "vo": "off",
    "st": "off",
    "cd": "off",
    "pu": "off",
    "build": "412",
    "push": "0",
    "bot": "1"
   },
   "xcfg:voice": {
    "sec": "600",
    "wal": "75",
    "shr": "40",
    "spd": "1.5",
    "ans": "60",
    "pck": "10",
    "len": "300"
   },
   "xcfg:an": {
    "stage": "all"
   },
   "xcfg:kyc": {
    "last": "12.12.2026"
   },
   "ccl:cc1": {
    "name": "d.orlov@partner.test",
    "exists": "1"
   },
   "ccl:cc2": {
    "name": "n.praset@partner.test",
    "exists": "1"
   },
   "ccl:new": {
    "name": "новый",
    "note": "-",
    "exists": "0"
   },
   "car:c1": {
    "name": "Emirates Homes LLC",
    "wa": "+971 50 000 00 02",
    "tg": "https://t.me/emirates_homes",
    "mx": "",
    "exists": "1"
   },
   "car:c2": {
    "name": "Siam Estate Co.",
    "wa": "+66 80 000 00 03",
    "tg": "",
    "mx": "",
    "exists": "1"
   },
   "car:new": {
    "name": "новый",
    "wa": "",
    "tg": "",
    "mx": "",
    "exists": "0"
   },
   "adr:k1": {
    "name": "it_whatsapp",
    "mgr": "Анна Петрова",
    "exists": "1"
   },
   "adr:k2": {
    "name": "th_meta_dec",
    "mgr": "не назначен",
    "exists": "1"
   },
   "adr:new": {
    "name": "кампания",
    "mgr": "менеджер",
    "exists": "0"
   },
   "appl:p1": {
    "name": "Ирина Соколова",
    "exists": "1"
   },
   "appl:p2": {
    "name": "Марат Алиев",
    "exists": "1"
   },
   "appl:new": {
    "name": "новый",
    "note": "-",
    "exists": "0"
   },
   "page:sistema-settings": {},
   "alert:a1": {
    "alert": "Расход рекламы выше лимита",
    "by": "Никто не взял",
    "urgent": "1",
    "esc": "1",
    "st": "open",
    "human": "0",
    "told": "0",
    "src": "Автоматизация рекламы",
    "reps": "7",
    "opened": "12.12.2026, 06:10",
    "last": "12.12.2026, 10:45",
    "taken": "Нет",
    "text": "Кампания Meta №4471: расход выше лимита на 12%, пауза не прошла."
   },
   "alert:a2": {
    "alert": "Очередь Bitrix24 не разбирается",
    "by": "Никто не взял",
    "urgent": "0",
    "esc": "0",
    "st": "open",
    "human": "0",
    "told": "1",
    "src": "Очередь Bitrix24",
    "reps": "3",
    "opened": "12.12.2026, 09:02",
    "last": "12.12.2026, 10:30",
    "taken": "Нет",
    "text": "В очереди 38 событий старше часа.",
    "queue": "1"
   },
   "alert:a3": {
    "alert": "Каталог из Core: проекты отсечены",
    "by": "Claude, обход",
    "urgent": "0",
    "esc": "1",
    "st": "taken",
    "human": "0",
    "told": "1",
    "src": "Загрузка каталога из Core",
    "reps": "2",
    "opened": "11.12.2026, 03:00",
    "last": "11.12.2026, 04:20",
    "taken": "Claude, обход",
    "text": "Отсечено 14 проектов без цены."
   },
   "alert:a4": {
    "alert": "Платёж партнёру завис",
    "by": "Анна Петрова",
    "urgent": "1",
    "esc": "0",
    "st": "taken",
    "human": "1",
    "told": "1",
    "src": "Сторож выплат",
    "reps": "2",
    "opened": "12.12.2026, 07:40",
    "last": "12.12.2026, 07:55",
    "taken": "Анна Петрова",
    "text": "Выплата в обработке более 48 часов."
   },
   "alert:a5": {
    "alert": "Проглоченная ошибка записи",
    "by": "Claude, сессия",
    "urgent": "0",
    "esc": "0",
    "st": "taken",
    "human": "0",
    "told": "1",
    "src": "Сторож проглоченных ошибок",
    "reps": "1",
    "opened": "12.12.2026, 08:15",
    "last": "12.12.2026, 08:30",
    "taken": "Claude, сессия",
    "text": "Новое нарушение в коде сверх базы сторожа."
   },
   "alert:a6": {
    "alert": "Письмо агентам не ушло",
    "by": "Анна Петрова",
    "urgent": "0",
    "esc": "0",
    "st": "done",
    "human": "1",
    "told": "1",
    "src": "Рассылки",
    "reps": "4",
    "opened": "10.12.2026, 14:00",
    "last": "10.12.2026, 16:35",
    "taken": "Анна Петрова",
    "text": "Сбой провайдера, повтор прошёл."
   },
   "page:sistema-alerts": {},
   "fbk:147": {
    "st": "new",
    "owner": "Не назначен",
    "linear": "0",
    "replied": "0",
    "num": "ОС-147",
    "cat": "Не могу работать",
    "title": "Не открывается карточка заявки",
    "role": "Локальный партнёр",
    "filed": "12.12.2026, 10:45",
    "body": "После входа нажимаю на заявку HB-30141, окно открывается и сразу закрывается. Работать с клиентами не могу.",
    "need": "1",
    "sev": "crit",
    "brand": "Housebook",
    "org": "Emirates Homes LLC",
    "page": "/partner/requests/HB-30141",
    "sys": "macOS 14",
    "screen": "1440 x 900",
    "browser": "Safari 17",
    "draft": "Исправили открытие карточки заявки: окно больше не закрывается само. Если проблема повторится, напишите нам номер заявки.",
    "hist": "1",
    "att": "1"
   },
   "fbk:148": {
    "st": "new",
    "owner": "Не назначен",
    "linear": "0",
    "replied": "0",
    "num": "ОС-148",
    "cat": "Требует разбора",
    "title": "Обращение без разбора",
    "role": "Агент",
    "filed": "12.12.2026, 11:02",
    "body": "Текст обращения ждёт разбора.",
    "need": "0",
    "sev": "mid",
    "brand": "Housebook",
    "org": "Prime Realty",
    "page": "/partner/requests",
    "sys": "Android 14",
    "screen": "412 x 915",
    "browser": "Chrome 131 Mobile",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:149": {
    "st": "new",
    "owner": "Не назначен",
    "linear": "0",
    "replied": "0",
    "num": "ОС-149",
    "cat": "Есть предложение",
    "title": "Предложение по списку проектов",
    "role": "Сотрудник",
    "filed": "12.12.2026, 11:30",
    "body": "Хочу видеть цену за метр в списке проектов.",
    "need": "0",
    "sev": "low",
    "brand": "Housebook",
    "org": "Housebook",
    "page": "/partner/projects",
    "sys": "iOS 17",
    "screen": "390 x 844",
    "browser": "Safari 17 Mobile",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:141": {
    "st": "accepted",
    "owner": "Анна Петрова",
    "linear": "0",
    "replied": "0",
    "num": "ОС-141",
    "cat": "Работает не так",
    "title": "Платёж показывается дважды",
    "role": "Агент",
    "filed": "09.12.2026, 16:20",
    "body": "В карточке заявки один и тот же платёж стоит два раза.",
    "need": "0",
    "sev": "high",
    "brand": "Housebook Pro",
    "org": "Prime Realty",
    "page": "/partner/requests",
    "sys": "Android 14",
    "screen": "412 x 915",
    "browser": "Chrome 131 Mobile",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:139": {
    "st": "accepted",
    "owner": "Анна Петрова",
    "linear": "0",
    "replied": "0",
    "num": "ОС-139",
    "cat": "Неудобно или непонятно",
    "title": "Не найти фильтр по странам",
    "role": "Локальный партнёр",
    "filed": "08.12.2026, 12:10",
    "body": "Фильтр по странам спрятан, искал долго.",
    "need": "0",
    "sev": "mid",
    "brand": "Housebook",
    "org": "Emirates Homes LLC",
    "page": "/partner/requests",
    "sys": "macOS 14",
    "screen": "1440 x 900",
    "browser": "Safari 17",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:132": {
    "st": "work",
    "owner": "Илья Волков",
    "linear": "0",
    "replied": "0",
    "num": "ОС-132",
    "cat": "Ошибка в данных",
    "title": "Неверная дата сдачи в проекте",
    "role": "Застройщик",
    "filed": "08.12.2026, 09:05",
    "body": "В проекте стоит дата сдачи 2026, а нужна 2027.",
    "need": "0",
    "sev": "high",
    "brand": "Housebook",
    "org": "Skyline Development",
    "page": "/partner/projects",
    "sys": "macOS 14",
    "screen": "1440 x 900",
    "browser": "Safari 17",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:128": {
    "st": "work",
    "owner": "Илья Волков",
    "linear": "0",
    "replied": "0",
    "num": "ОС-128",
    "cat": "Спор о комиссии",
    "title": "Не сошлась комиссия по покупке",
    "role": "Агент",
    "filed": "06.12.2026, 15:40",
    "body": "Комиссия в выплате меньше, чем в договоре.",
    "need": "0",
    "sev": "mid",
    "brand": "Housebook Pro",
    "org": "Alma Invest",
    "page": "/partner/payouts",
    "sys": "iOS 17",
    "screen": "390 x 844",
    "browser": "Safari 17 Mobile",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:125": {
    "st": "review",
    "owner": "Анна Петрова",
    "linear": "0",
    "replied": "0",
    "num": "ОС-125",
    "cat": "Долго грузится",
    "title": "Список проектов открывается минуту",
    "role": "Сотрудник",
    "filed": "05.12.2026, 13:30",
    "body": "Список проектов грузится около минуты.",
    "need": "0",
    "sev": "mid",
    "brand": "Housebook",
    "org": "Housebook",
    "page": "/partner/requests",
    "sys": "Android 14",
    "screen": "412 x 915",
    "browser": "Chrome 131 Mobile",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:118": {
    "st": "resolved",
    "owner": "Анна Петрова",
    "linear": "0",
    "replied": "0",
    "num": "ОС-118",
    "cat": "Не понимаю, как это работает",
    "title": "Как считается срок брони",
    "role": "Агент",
    "filed": "01.12.2026, 10:00",
    "body": "Не понимаю, как считается срок брони.",
    "need": "0",
    "sev": "low",
    "brand": "Housebook",
    "org": "Prime Realty",
    "page": "/partner/requests",
    "sys": "Windows 11",
    "screen": "1920 x 1080",
    "browser": "Chrome 131",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:109": {
    "st": "declined",
    "owner": "Сергей Ким",
    "linear": "0",
    "replied": "0",
    "num": "ОС-109",
    "cat": "Есть предложение",
    "title": "Добавить экспорт в Excel",
    "role": "Локальный партнёр",
    "filed": "29.11.2026, 17:20",
    "body": "Добавьте выгрузку заявок в Excel.",
    "need": "0",
    "sev": "low",
    "brand": "Housebook",
    "org": "Emirates Homes LLC",
    "page": "/partner/projects",
    "sys": "macOS 14",
    "screen": "1440 x 900",
    "browser": "Safari 17",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:103": {
    "st": "reopened",
    "owner": "Илья Волков",
    "linear": "0",
    "replied": "0",
    "num": "ОС-103",
    "cat": "Работает не так",
    "title": "Статус заявки не меняется",
    "role": "Агент",
    "filed": "27.11.2026, 11:10",
    "body": "Статус заявки не меняется после действия.",
    "need": "0",
    "sev": "high",
    "brand": "Housebook Pro",
    "org": "Alma Invest",
    "page": "/partner/requests",
    "sys": "Windows 11",
    "screen": "1920 x 1080",
    "browser": "Chrome 131",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:98": {
    "st": "reopened",
    "owner": "Илья Волков",
    "linear": "0",
    "replied": "0",
    "num": "ОС-98",
    "cat": "Работает не так",
    "title": "Не сохраняется фильтр заявок",
    "role": "Агент",
    "filed": "20.11.2026, 17:30",
    "body": "Фильтр заявок снова не сохраняется после выхода.",
    "need": "0",
    "sev": "high",
    "brand": "Housebook Pro",
    "org": "Alma Invest",
    "page": "/partner/requests",
    "sys": "iOS 17",
    "screen": "390 x 844",
    "browser": "Safari 17 Mobile",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:112": {
    "st": "resolved",
    "owner": "Илья Волков",
    "linear": "0",
    "replied": "0",
    "num": "ОС-112",
    "cat": "Работает не так",
    "title": "Не уходит уведомление о брони",
    "role": "Локальный партнёр",
    "filed": "29.11.2026, 09:40",
    "body": "После брони уведомление клиенту не приходит.",
    "need": "0",
    "sev": "high",
    "brand": "Housebook",
    "org": "Emirates Homes LLC",
    "page": "/partner/requests",
    "sys": "Android 14",
    "screen": "412 x 915",
    "browser": "Chrome 131 Mobile",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:115": {
    "st": "resolved",
    "owner": "Анна Петрова",
    "linear": "0",
    "replied": "0",
    "num": "ОС-115",
    "cat": "Не понимаю, как это работает",
    "title": "Как закрепить клиента за агентом",
    "role": "Агент",
    "filed": "30.11.2026, 12:00",
    "body": "Не понимаю, как закрепить клиента за агентом.",
    "need": "0",
    "sev": "low",
    "brand": "Housebook",
    "org": "Prime Realty",
    "page": "/partner/requests",
    "sys": "iOS 17",
    "screen": "390 x 844",
    "browser": "Safari 17 Mobile",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:122": {
    "st": "review",
    "owner": "Анна Петрова",
    "linear": "0",
    "replied": "0",
    "num": "ОС-122",
    "cat": "Неудобно или непонятно",
    "title": "Мелкий шрифт в таблице выплат",
    "role": "Сотрудник",
    "filed": "03.12.2026, 13:05",
    "body": "В таблице выплат очень мелкий шрифт.",
    "need": "0",
    "sev": "low",
    "brand": "Housebook",
    "org": "Housebook",
    "page": "/partner/requests",
    "sys": "macOS 14",
    "screen": "1440 x 900",
    "browser": "Safari 17",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:130": {
    "st": "work",
    "owner": "Илья Волков",
    "linear": "0",
    "replied": "0",
    "num": "ОС-130",
    "cat": "Долго грузится",
    "title": "Карточка заявки открывается долго",
    "role": "Локальный партнёр",
    "filed": "02.12.2026, 09:30",
    "body": "Карточка заявки открывается секунд десять.",
    "need": "0",
    "sev": "mid",
    "brand": "Housebook",
    "org": "Emirates Homes LLC",
    "page": "/partner/requests",
    "sys": "Windows 11",
    "screen": "1920 x 1080",
    "browser": "Chrome 131",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:134": {
    "st": "work",
    "owner": "Сергей Ким",
    "linear": "0",
    "replied": "0",
    "num": "ОС-134",
    "cat": "Спор о комиссии",
    "title": "Комиссия посчитана без бонуса",
    "role": "Агент",
    "filed": "03.12.2026, 15:45",
    "body": "В выплате не учтён бонус по договору с застройщиком.",
    "need": "0",
    "sev": "high",
    "brand": "Housebook Pro",
    "org": "Alma Invest",
    "page": "/partner/payouts",
    "sys": "Android 14",
    "screen": "412 x 915",
    "browser": "Chrome 131 Mobile",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:136": {
    "st": "work",
    "owner": "Анна Петрова",
    "linear": "0",
    "replied": "0",
    "num": "ОС-136",
    "cat": "Ошибка в данных",
    "title": "Дубль проекта в каталоге",
    "role": "Застройщик",
    "filed": "04.12.2026, 11:20",
    "body": "Проект показан в каталоге два раза с разной ценой.",
    "need": "0",
    "sev": "mid",
    "brand": "Housebook",
    "org": "Skyline Development",
    "page": "/partner/projects",
    "sys": "iOS 17",
    "screen": "390 x 844",
    "browser": "Safari 17 Mobile",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:138": {
    "st": "work",
    "owner": "Илья Волков",
    "linear": "0",
    "replied": "0",
    "num": "ОС-138",
    "cat": "Работает не так",
    "title": "Фильтр по цене сбрасывается",
    "role": "Агент",
    "filed": "04.12.2026, 16:00",
    "body": "После перехода на другую страницу фильтр по цене сбрасывается.",
    "need": "0",
    "sev": "high",
    "brand": "Housebook",
    "org": "Prime Realty",
    "page": "/partner/requests",
    "sys": "Windows 11",
    "screen": "1920 x 1080",
    "browser": "Chrome 131",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:143": {
    "st": "accepted",
    "owner": "Сергей Ким",
    "linear": "0",
    "replied": "0",
    "num": "ОС-143",
    "cat": "Есть предложение",
    "title": "Показывать срок сдачи в списке",
    "role": "Агент",
    "filed": "07.12.2026, 10:15",
    "body": "Хочу видеть срок сдачи прямо в списке проектов.",
    "need": "0",
    "sev": "low",
    "brand": "Housebook Pro",
    "org": "Alma Invest",
    "page": "/partner/projects",
    "sys": "iOS 17",
    "screen": "390 x 844",
    "browser": "Safari 17 Mobile",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:144": {
    "st": "accepted",
    "owner": "Анна Петрова",
    "linear": "0",
    "replied": "0",
    "num": "ОС-144",
    "cat": "Нужно доработать",
    "title": "Добавить фильтр по застройщику",
    "role": "Локальный партнёр",
    "filed": "07.12.2026, 14:50",
    "body": "В списке проектов нужен фильтр по застройщику.",
    "need": "0",
    "sev": "mid",
    "brand": "Housebook",
    "org": "Emirates Homes LLC",
    "page": "/partner/projects",
    "sys": "Windows 11",
    "screen": "1920 x 1080",
    "browser": "Chrome 131",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:151": {
    "st": "new",
    "owner": "Не назначен",
    "linear": "0",
    "replied": "0",
    "num": "ОС-151",
    "cat": "Неудобно или непонятно",
    "title": "Непонятно, где скачать договор",
    "role": "Сотрудник",
    "filed": "12.12.2026, 12:30",
    "body": "Не нашёл, где в карточке заявки скачать договор.",
    "need": "0",
    "sev": "low",
    "brand": "Housebook",
    "org": "Housebook",
    "page": "/partner/requests",
    "sys": "macOS 14",
    "screen": "1440 x 900",
    "browser": "Safari 17",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbk:150": {
    "st": "new",
    "owner": "Не назначен",
    "linear": "0",
    "replied": "0",
    "num": "ОС-150",
    "cat": "Ошибка в данных",
    "title": "Неверная цена за метр в проекте",
    "role": "Агент",
    "filed": "12.12.2026, 12:05",
    "body": "В проекте цена за метр указана на 15% ниже, чем в прайсе застройщика.",
    "need": "0",
    "sev": "mid",
    "brand": "Housebook",
    "org": "Prime Realty",
    "page": "/partner/projects",
    "sys": "Windows 11",
    "screen": "1920 x 1080",
    "browser": "Chrome 131",
    "draft": "Мы разобрали обращение и поправили. Если проблема повторится, напишите нам ещё раз и укажите, что именно вы делали.",
    "hist": "0",
    "att": "0"
   },
   "fbt:t1": {
    "title": "Исправлено, проверьте",
    "text": "Мы исправили ошибку. Проверьте, пожалуйста, и напишите, если осталось.",
    "exists": "1"
   },
   "fbt:t2": {
    "title": "Не будем делать",
    "text": "Спасибо за идею. Сейчас мы это делать не будем, потому что...",
    "exists": "1"
   },
   "fbt:new": {
    "title": "Новая заготовка",
    "text": "-",
    "exists": "0"
   },
   "fbl:log1": {
    "title": "Статус заявки теперь меняется сразу",
    "st": "draft",
    "people": "уйдёт 2 чел.",
    "exists": "1"
   },
   "fbl:log2": {
    "title": "Список проектов открывается быстрее",
    "st": "pub",
    "people": "написали 6 чел.",
    "exists": "1"
   },
   "fbl:log3": {
    "title": "Новый фильтр по странам в заявках",
    "st": "pub",
    "people": "написали 11 чел.",
    "exists": "1"
   },
   "fbl:log4": {
    "title": "Исправили даты сдачи в каталоге",
    "st": "draft",
    "people": "уйдёт 1 чел.",
    "exists": "1"
   },
   "fbl:log5": {
    "title": "Новая запись",
    "st": "draft",
    "people": "уйдёт 2 чел.",
    "exists": "0"
   },
   "page:sistema-feedback": {}
  }
});
/* получатели уведомлений (86), страны правил (81, 84), схемы по странам (17), рабочее время (36), обращения с сайтов агентов (42) */
HBLiveDefine({"seed":{"srule:m1":{"country":"ОАЭ"},"srule:m2":{"country":"Без страны"},"srule:m3":{"country":"Без страны"},"srule:m4":{"country":"Без страны"},"srule:m5":{"country":"Без страны"},"srule:m6":{"country":"Без страны"},"srule:m7":{"country":"Таиланд"},"srule:m8":{"country":"Без страны"},"srule:m9":{"country":"Без страны"},"srule:m10":{"country":"Без страны"},"srule:m11":{"country":"Таиланд"},"srule:m12":{"country":"ОАЭ"},"srule:m13":{"country":"Без страны"},"srule:m14":{"country":"Без страны"},"srule:m15":{"country":"Без страны"},
   "srule:m15b":{"country":"Без страны"},
   "srule:m15c":{"country":"Без страны"},
   "srule:m15d":{"country":"Без страны"},
   "srule:m15e":{"country":"Без страны"},"srule:l1":{"country":"ОАЭ"},"srule:l2":{"country":"Таиланд"},"srule:l3":{"country":"ОАЭ"},"srule:l4":{"country":"Без страны"},"srule:l5":{"country":"Без страны"},"srule:l6":{"country":"Без страны"},
   "srule:l6b":{"country":"Без страны"},
   "srule:l6c":{"country":"Без страны"},
   "srule:l6d":{"country":"Без страны"},
   "srule:l6e":{"country":"Без страны"},"tgr:anna":{"on":"1","name":"Анна Петрова","exists":"1"},"tgr:ilya":{"on":"1","name":"Илья Волков","exists":"1"},"tgr:sergey":{"on":"1","name":"Сергей Ким","exists":"1"},"tgr:daria":{"on":"0","name":"Дарья Лебедева","exists":"1"},"tgr:elena":{"on":"0","name":"Елена Орлова","exists":"1"},"tgr:roman":{"on":"0","name":"Роман Исаев","exists":"1"},"tgr:kirill":{"on":"0","name":"Кирилл Назаров","exists":"1"},"worktime:rule":{"skip":"0","exists":"1"},"rsch:ae":{"s":"4","exists":"1"},"rsch:th":{"s":"4","exists":"1"},"rsch:es":{"s":"4","exists":"1"},"rsch:tr":{"s":"4","exists":"1"},"rsch:pt":{"s":"4","exists":"1"},"srq:s1-1":{"site":"site:s1","date":"11.12.2026","name":"Антон Морозов","src":"Бот из подбора","client":"1","kind":"Клиент","who":"Ирина Соколова","exists":"1"},"srq:s1-2":{"site":"site:s1","date":"11.12.2026","name":"Мария Юдина","src":"Форма сайта","client":"1","kind":"Клиент","who":"Ирина Соколова","exists":"1"},"srq:s1-3":{"site":"site:s1","date":"11.12.2026","name":"Игорь Панин","src":"Форма сайта","client":"1","kind":"Клиент","who":"Ирина Соколова","exists":"1"},"srq:s1-4":{"site":"site:s1","date":"11.12.2026","name":"Елена Ковач","src":"Бот из подбора","client":"1","kind":"Клиент","who":"Ирина Соколова","exists":"1"},"srq:s1-5":{"site":"site:s1","date":"11.12.2026","name":"Роман Белов","src":"Форма сайта","client":"1","kind":"Клиент","who":"Ирина Соколова","exists":"1"},"srq:s1-6":{"site":"site:s1","date":"10.12.2026","name":"Дарина Левина","src":"Форма сайта","client":"1","kind":"Клиент","who":"Ирина Соколова","exists":"1"},"srq:s1-7":{"site":"site:s1","date":"10.12.2026","name":"Степан Исаев","src":"Бот из подбора","client":"1","kind":"Клиент","who":"Ирина Соколова","exists":"1"},"srq:s1-8":{"site":"site:s1","date":"10.12.2026","name":"Полина Носкова","src":"Форма сайта","client":"1","kind":"Клиент","who":"Ирина Соколова","exists":"1"},"srq:s1-9":{"site":"site:s1","date":"10.12.2026","name":"Артём Гусев","src":"Форма сайта","client":"1","kind":"Клиент","who":"Ирина Соколова","exists":"1"},"srq:s1-10":{"site":"site:s1","date":"10.12.2026","name":"Лидия Соболева","src":"Бот из подбора","client":"1","kind":"Клиент","who":"Ирина Соколова","exists":"1"},"srq:s1-11":{"site":"site:s1","date":"09.12.2026","name":"Георгий Лыков","src":"Форма сайта","client":"1","kind":"Клиент","who":"Ирина Соколова","exists":"1"},"srq:s1-12":{"site":"site:s1","date":"09.12.2026","name":"Яна Морозова","src":"Форма сайта","client":"1","kind":"Клиент","who":"Ирина Соколова","exists":"1"},"srq:s1-13":{"site":"site:s1","date":"09.12.2026","name":"Виктор Юдин","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-14":{"site":"site:s1","date":"09.12.2026","name":"Антон Панин","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-15":{"site":"site:s1","date":"09.12.2026","name":"Мария Ковач","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-16":{"site":"site:s1","date":"08.12.2026","name":"Игорь Белов","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-17":{"site":"site:s1","date":"08.12.2026","name":"Елена Левина","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-18":{"site":"site:s1","date":"08.12.2026","name":"Роман Исаев","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-19":{"site":"site:s1","date":"08.12.2026","name":"Дарина Носкова","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-20":{"site":"site:s1","date":"08.12.2026","name":"Степан Гусев","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-21":{"site":"site:s1","date":"07.12.2026","name":"Полина Соболева","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-22":{"site":"site:s1","date":"07.12.2026","name":"Артём Лыков","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-23":{"site":"site:s1","date":"07.12.2026","name":"Лидия Морозова","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-24":{"site":"site:s1","date":"07.12.2026","name":"Георгий Юдин","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-25":{"site":"site:s1","date":"07.12.2026","name":"Яна Панина","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-26":{"site":"site:s1","date":"06.12.2026","name":"Виктор Ковач","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-27":{"site":"site:s1","date":"06.12.2026","name":"Антон Белов","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-28":{"site":"site:s1","date":"06.12.2026","name":"Мария Левина","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-29":{"site":"site:s1","date":"06.12.2026","name":"Игорь Исаев","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-30":{"site":"site:s1","date":"06.12.2026","name":"Елена Носкова","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-31":{"site":"site:s1","date":"05.12.2026","name":"Роман Гусев","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-32":{"site":"site:s1","date":"05.12.2026","name":"Дарина Соболева","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-33":{"site":"site:s1","date":"05.12.2026","name":"Степан Лыков","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s1-34":{"site":"site:s1","date":"05.12.2026","name":"Полина Морозова","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Ирина Соколова","exists":"1"},"srq:s2-1":{"site":"site:s2","date":"12.12.2026","name":"Артём Юдин","src":"Бот из подбора","client":"1","kind":"Клиент","who":"Марат Алиев","exists":"1"},"srq:s2-2":{"site":"site:s2","date":"12.12.2026","name":"Лидия Панина","src":"Форма сайта","client":"1","kind":"Клиент","who":"Марат Алиев","exists":"1"},"srq:s2-3":{"site":"site:s2","date":"12.12.2026","name":"Георгий Ковач","src":"Форма сайта","client":"1","kind":"Клиент","who":"Марат Алиев","exists":"1"},"srq:s2-4":{"site":"site:s2","date":"12.12.2026","name":"Яна Белова","src":"Бот из подбора","client":"1","kind":"Клиент","who":"Марат Алиев","exists":"1"},"srq:s2-5":{"site":"site:s2","date":"11.12.2026","name":"Виктор Левин","src":"Форма сайта","client":"1","kind":"Клиент","who":"Марат Алиев","exists":"1"},"srq:s2-6":{"site":"site:s2","date":"11.12.2026","name":"Антон Исаев","src":"Форма сайта","client":"1","kind":"Клиент","who":"Марат Алиев","exists":"1"},"srq:s2-7":{"site":"site:s2","date":"11.12.2026","name":"Мария Носкова","src":"Бот из подбора","client":"1","kind":"Клиент","who":"Марат Алиев","exists":"1"},"srq:s2-8":{"site":"site:s2","date":"10.12.2026","name":"Игорь Гусев","src":"Форма сайта","client":"1","kind":"Клиент","who":"Марат Алиев","exists":"1"},"srq:s2-9":{"site":"site:s2","date":"10.12.2026","name":"Елена Соболева","src":"Форма сайта","client":"1","kind":"Клиент","who":"Марат Алиев","exists":"1"},"srq:s2-10":{"site":"site:s2","date":"10.12.2026","name":"Роман Лыков","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-11":{"site":"site:s2","date":"10.12.2026","name":"Дарина Морозова","src":"Форма сайта","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-12":{"site":"site:s2","date":"09.12.2026","name":"Степан Юдин","src":"Форма сайта","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-13":{"site":"site:s2","date":"09.12.2026","name":"Полина Панина","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-14":{"site":"site:s2","date":"09.12.2026","name":"Артём Ковач","src":"Форма сайта","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-15":{"site":"site:s2","date":"08.12.2026","name":"Лидия Белова","src":"Форма сайта","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-16":{"site":"site:s2","date":"08.12.2026","name":"Георгий Левин","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-17":{"site":"site:s2","date":"08.12.2026","name":"Яна Исаева","src":"Форма сайта","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-18":{"site":"site:s2","date":"07.12.2026","name":"Виктор Носков","src":"Форма сайта","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-19":{"site":"site:s2","date":"07.12.2026","name":"Антон Гусев","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-20":{"site":"site:s2","date":"07.12.2026","name":"Мария Соболева","src":"Форма сайта","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-21":{"site":"site:s2","date":"07.12.2026","name":"Игорь Лыков","src":"Форма сайта","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-22":{"site":"site:s2","date":"06.12.2026","name":"Елена Морозова","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-23":{"site":"site:s2","date":"06.12.2026","name":"Роман Юдин","src":"Форма сайта","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-24":{"site":"site:s2","date":"06.12.2026","name":"Дарина Панина","src":"Форма сайта","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-25":{"site":"site:s2","date":"05.12.2026","name":"Степан Ковач","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-26":{"site":"site:s2","date":"05.12.2026","name":"Полина Белова","src":"Форма сайта","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s2-27":{"site":"site:s2","date":"05.12.2026","name":"Артём Левин","src":"Форма сайта","client":"0","kind":"Обращение","who":"Марат Алиев","exists":"1"},"srq:s3-1":{"site":"site:s3","date":"10.12.2026","name":"Лидия Исаева","src":"Бот из подбора","client":"1","kind":"Клиент","who":"Ольга Ким","exists":"1"},"srq:s3-2":{"site":"site:s3","date":"10.12.2026","name":"Георгий Носков","src":"Форма сайта","client":"1","kind":"Клиент","who":"Ольга Ким","exists":"1"},"srq:s3-3":{"site":"site:s3","date":"10.12.2026","name":"Яна Гусева","src":"Форма сайта","client":"1","kind":"Клиент","who":"Ольга Ким","exists":"1"},"srq:s3-4":{"site":"site:s3","date":"09.12.2026","name":"Виктор Соболев","src":"Бот из подбора","client":"1","kind":"Клиент","who":"Ольга Ким","exists":"1"},"srq:s3-5":{"site":"site:s3","date":"09.12.2026","name":"Антон Лыков","src":"Форма сайта","client":"1","kind":"Клиент","who":"Ольга Ким","exists":"1"},"srq:s3-6":{"site":"site:s3","date":"08.12.2026","name":"Мария Морозова","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ольга Ким","exists":"1"},"srq:s3-7":{"site":"site:s3","date":"08.12.2026","name":"Игорь Юдин","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Ольга Ким","exists":"1"},"srq:s3-8":{"site":"site:s3","date":"08.12.2026","name":"Елена Панина","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ольга Ким","exists":"1"},"srq:s3-9":{"site":"site:s3","date":"07.12.2026","name":"Роман Ковач","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ольга Ким","exists":"1"},"srq:s3-10":{"site":"site:s3","date":"07.12.2026","name":"Дарина Белова","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Ольга Ким","exists":"1"},"srq:s3-11":{"site":"site:s3","date":"06.12.2026","name":"Степан Левин","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ольга Ким","exists":"1"},"srq:s3-12":{"site":"site:s3","date":"06.12.2026","name":"Полина Исаева","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ольга Ким","exists":"1"},"srq:s3-13":{"site":"site:s3","date":"06.12.2026","name":"Артём Носков","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Ольга Ким","exists":"1"},"srq:s3-14":{"site":"site:s3","date":"05.12.2026","name":"Лидия Гусева","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ольга Ким","exists":"1"},"srq:s3-15":{"site":"site:s3","date":"05.12.2026","name":"Георгий Соболев","src":"Форма сайта","client":"0","kind":"Обращение","who":"Ольга Ким","exists":"1"},"srq:s4-1":{"site":"site:s4","date":"07.12.2026","name":"Яна Лыкова","src":"Бот из подбора","client":"1","kind":"Клиент","who":"Денис Орлов","exists":"1"},"srq:s4-2":{"site":"site:s4","date":"07.12.2026","name":"Виктор Морозов","src":"Форма сайта","client":"1","kind":"Клиент","who":"Денис Орлов","exists":"1"},"srq:s4-3":{"site":"site:s4","date":"06.12.2026","name":"Антон Юдин","src":"Форма сайта","client":"0","kind":"Обращение","who":"Денис Орлов","exists":"1"},"srq:s4-4":{"site":"site:s4","date":"06.12.2026","name":"Мария Панина","src":"Бот из подбора","client":"0","kind":"Обращение","who":"Денис Орлов","exists":"1"},"srq:s4-5":{"site":"site:s4","date":"05.12.2026","name":"Игорь Ковач","src":"Форма сайта","client":"0","kind":"Обращение","who":"Денис Орлов","exists":"1"},"srq:s4-6":{"site":"site:s4","date":"05.12.2026","name":"Елена Белова","src":"Форма сайта","client":"0","kind":"Обращение","who":"Денис Орлов","exists":"1"},"srq:s5-1":{"site":"site:s5","date":"05.12.2026","name":"Роман Левин","src":"Бот из подбора","client":"1","kind":"Клиент","who":"Анна Петрова","exists":"1"},"srq:s5-2":{"site":"site:s5","date":"05.12.2026","name":"Дарина Исаева","src":"Форма сайта","client":"0","kind":"Обращение","who":"Анна Петрова","exists":"1"},"srq:s5-3":{"site":"site:s5","date":"05.12.2026","name":"Степан Носков","src":"Форма сайта","client":"0","kind":"Обращение","who":"Анна Петрова","exists":"1"}}});

/* Страницы 81-84: «Проверка на образце» считает по правилам из списка сверху вниз и называет сработавшее */
(function () {
  if (typeof document === "undefined") return;
  var LINES = { "16": "@housebook_global", "22": "@housebook_uae", "24": "@housebook_thailand", "20": "Partnership" };
  var low = function (v) { return String(v || "").trim().toLowerCase(); };
  function fields(panel) {
    var f = {};
    panel.querySelectorAll("input:not([type=hidden]):not([type=checkbox]), textarea").forEach(function (i) {
      var l = (i.labels && i.labels[0] && i.labels[0].textContent) || i.getAttribute("aria-label") || ""; f[l.replace("*", "").trim()] = i.value;
    });
    panel.querySelectorAll(".cs").forEach(function (cs) {
      var k = cs.querySelector("[id]"); if (k) f[k.id.indexOf("chk-ln") >= 0 ? "line" : "channel"] = window.HB.selectValue(cs);
    });
    return f;
  }
  function params(url) { try { return new URL(url).searchParams; } catch (e) { return new URLSearchParams(); } }
  function match(e, f) {
    var g = function (k) { var v = HBLive.get(e, k); return v === "-" || v == null ? "" : String(v); };
    if (g("group") === "msg") {
      if (low(f.channel).indexOf(low(g("channel"))) !== 0) return false;
      var line = g("line");
      if (line && line !== "любая линия" && LINES[f.line] !== line) return false;
      if (g("cond") === "любое") return true; /* остальные условия (реклама, лид-форма) по тексту образца не проверить */
      if (g("cond") !== "шаблон") return false;
      var re = g("value").replace(/\.{3}$/, "").split(/\[[^\]]*\]/).map(function (p) { return p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join(".+");
      return new RegExp(re, "i").test(f["Первое сообщение"] || "");
    }
    if (g("group") === "land") {
      if (low(f["Хост лендинга"]) !== low(g("host"))) return false;
      var form = low(f["Форма"]);
      if (g("form1") && form !== low(g("form1")) && form !== low(g("form2"))) return false;
      return !g("source") || low(f["Source"]) === low(g("source"));
    }
    var v = low(params(f["Адрес с метками"]).get(g("param")));
    return !!v && g("value").split(/[,\n]/).some(function (x) {
      x = low(x).trim(); var c = low(g("cond"));
      return c.indexOf("содерж") === 0 ? v.indexOf(x) >= 0 : c.indexOf("начина") === 0 ? v.indexOf(x) === 0 : v === x;
    });
  }
  function check(panel) {
    var f = fields(panel), seen = {}, n = 0, hit = null;
    var group = (location.pathname.match(/8([1-4])-/) || [])[1];
    document.querySelectorAll('.kab__page [data-ent^="srule:"]').forEach(function (el) {
      var e = el.getAttribute("data-ent");
      if (hit || seen[e] || el.closest("dialog") || HBLive.get(e, "group") !== ["", "msg", "prov", "plat", "land"][group] || HBLive.get(e, "exists") === "0") return;
      seen[e] = 1; n++;
      if (HBLive.get(e, "on") !== "0" && match(e, f)) hit = { n: n, name: HBLive.get(e, "name"), e: e };
    });
    var box = document.getElementById("sr-verdict");
    if (!box) {
      box = document.createElement("p"); box.id = "sr-verdict"; box.setAttribute("role", "status");
      (panel.querySelector(".ov-grid") || panel).appendChild(box);
    }
    panel.querySelectorAll(".ov-grid > [data-show-if], .ov-grid > .stack + .stack, .ov-grid > [data-hide-if]").forEach(function (x) { if (x !== box) x.style.display = "none"; });
    var res = hit && ["prov", "plat"].map(function (k) { var v = HBLive.get(hit.e, k); return v && v !== "-" ? (k === "prov" ? "провайдер " : "площадка ") + v : ""; }).filter(Boolean).join(", ");
    box.textContent = hit
      ? "Сработало правило № " + hit.n + " «" + hit.name + "»" + (res ? ": " + res : "") + ". Правила выше не подошли, ниже не проверялись. Ничего не записано."
      : "Не сработало ни одно правило из " + n + ": заявка попадёт в неразобранные или поле останется пустым. Ничего не записано.";
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("#sr-check-panel button.btn");
    if (b && /Проверить/.test(b.textContent)) setTimeout(function () { check(document.getElementById("sr-check-panel")); }, 80);
  });
})();

/* журнал входов, выгрузок и удалений сотрудников (страница 80) */
HBLiveDefine({"seed":{"slog:0":{"at":"2026-12-14","who":"Илья Волков","kind":"Вход","what":"Вход в админку"},"slog:1":{"at":"2026-12-14","who":"Анна Петрова","kind":"Вход","what":"Вход в админку"},"slog:2":{"at":"2026-12-13","who":"Дарья Лебедева","kind":"Выгрузка","what":"Выплаты партий, 34 строки, CSV"},"slog:3":{"at":"2026-12-12","who":"Сергей Ким","kind":"Выгрузка","what":"Список агентов, 248 строк, XLSX"},"slog:4":{"at":"2026-12-12","who":"Анна Петрова","kind":"Удаление","what":"Приглашение test@example.com"},"slog:5":{"at":"2026-12-11","who":"Сергей Ким","kind":"Неудачный вход","what":"Неверный пароль, 3 раза"},"slog:6":{"at":"2026-12-09","who":"Роман Исаев","kind":"Удаление","what":"Правило источника «Лендинг, тест»"},"slog:7":{"at":"2026-12-04","who":"Вера Нестерова","kind":"Выгрузка","what":"Получатели выплат, 16 строк, CSV"},"slog:8":{"at":"2026-11-20","who":"Илья Волков","kind":"Удаление","what":"Подборка «Пхукет, виллы»"}}});
