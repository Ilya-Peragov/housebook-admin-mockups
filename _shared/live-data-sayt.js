/* Данные демо раздела Сайт: HBLiveDefine({types, seed}). Загружается из mock.js после live-data.js (список HBLIVE_FILES), только в режиме «Обычная админка».
   Страницы 72-79. Канон: сущности ssrc (72), tcfg/tctry/ttpl/tlast/tnext (73), sq (74), sh (75), gsc (76), blog (77), ssq (79). Журнал страницы - сущность page:<имя>. */
HBLiveDefine({
  types: {
   "scfg": {
    "fields": {
     "on": {
      "values": {
       "1": {
        "label": "Включена",
        "tone": "won"
       },
       "0": {
        "label": "Выключена",
        "tone": "lost"
       }
      }
     }
    }
   },
   "ssrc": {
    "fields": {
     "status": {
      "values": {
       "active": {
        "label": "Активен",
        "tone": "won"
       },
       "paused": {
        "label": "На паузе",
        "tone": "warning"
       },
       "archived": {
        "label": "В архиве",
        "tone": "muted"
       }
      }
     }
    }
   },
   "tctry": {
    "fields": {
     "on": {
      "values": {
       "1": {
        "label": "Включена",
        "tone": "won"
       },
       "0": {
        "label": "Выключена",
        "tone": "lost"
       }
      }
     }
    }
   },
   "ttpl": {
    "fields": {
     "on": {
      "values": {
       "1": {
        "label": "Включён",
        "tone": "won"
       },
       "0": {
        "label": "Выключен",
        "tone": "lost"
       }
      }
     }
    }
   },
   "tlast": {
    "fields": {
     "state": {
      "values": {
       "published": {
        "label": "опубликована",
        "tone": "won"
       },
       "taken": {
        "label": "взята в работу",
        "tone": "warning"
       },
       "rejected": {
        "label": "отклонена",
        "tone": "lost"
       }
      }
     }
    }
   },
   "sq": {
    "fields": {
     "status": {
      "values": {
       "review": {"label": "На одобрении", "tone": "warning"},
       "found": {
        "label": "Найдено",
        "tone": "inWork"
       },
       "await-tr": {
        "label": "Ожидает",
        "tone": "warning"
       },
       "error": {
        "label": "Ошибка",
        "tone": "err"
       },
       "generated": {
        "label": "Готова",
        "tone": "won"
       },
       "queued": {
        "label": "В очереди",
        "tone": "neutral"
       },
       "series": {
        "label": "Серия",
        "tone": "inWork"
       },
       "sent-tr": {
        "label": "Отправлено",
        "tone": "warning"
       },
       "tr-ok": {
        "label": "Получено",
        "tone": "inWork"
       },
       "cancelled": {
        "label": "Отменён",
        "tone": "muted"
       },
       "published": {
        "label": "Опубликован",
        "tone": "won"
       }
      }
     }
    }
   },
   "gsc": {
    "fields": {
     "verdict": {
      "values": {
       "err": {
        "label": "Ошибка",
        "tone": "err"
       },
       "partial": {
        "label": "Частично",
        "tone": "warn"
       },
       "neutral": {
        "label": "Нейтрально",
        "tone": "muted"
       }
      }
     }
    }
   },
   "blog": {
    "fields": {
     "status": {
      "values": {
       "published": {
        "label": "Опубликовано",
        "tone": "won"
       },
       "pending": {
        "label": "На одобрении",
        "tone": "warning"
       },
       "rejected": {
        "label": "Отклонена",
        "tone": "err"
       },
       "archived": {
        "label": "В архиве",
        "tone": "muted"
       },
       "draft": {
        "label": "Черновик",
        "tone": "neutral"
       },
       "1": {
        "label": "Опубликовано",
        "tone": "won"
       },
       "0": {
        "label": "Черновик",
        "tone": "neutral"
       }
      }
     }
    }
   },
   "ssq": {
    "fields": {
     "res": {
      "values": {
       "empty": {
        "label": "пусто",
        "tone": "err"
       },
       "found": {
        "label": "найдено",
        "tone": "ok"
       }
      }
     }
    }
   }
  },
  seed: {
   "scfg:srcform": {"type": "YouTube"},
   "scfg:seo-auto": {
    "on": "1"
   },
   "scfg:seo-flt": {
    "onlyEmpty": "0"
   },
   "ssrc:yt1": {
    "k": "yt1",
    "name": "Phuket Property Show",
    "type": "YouTube",
    "ref": "@phuketpropertyshow",
    "mode": "Каждые 24 ч",
    "status": "active",
    "pub": "412",
    "pubNext": "413",
    "last": "12 дек 2026, 07:40",
    "ran": "0",
    "cursor": "",
    "instr": "",
    "seeds": "",
    "exists": "1"
   },
   "ssrc:yt2": {
    "k": "yt2",
    "name": "Dubai Market Talks",
    "type": "YouTube",
    "ref": "@dubaimarkettalks",
    "mode": "Каждые 48 ч",
    "status": "paused",
    "pub": "128",
    "pubNext": "129",
    "last": "3 дек 2026, 09:10",
    "ran": "0",
    "cursor": "",
    "instr": "",
    "seeds": "",
    "exists": "1"
   },
   "ssrc:tg1": {
    "k": "tg1",
    "name": "Новости рынка Пхукета",
    "type": "Telegram-канал",
    "ref": "phuket_market_news",
    "mode": "Сразу",
    "status": "active",
    "pub": "236",
    "pubNext": "237",
    "last": "12 дек 2026, 06:15",
    "ran": "0",
    "cursor": "",
    "instr": "",
    "seeds": "",
    "exists": "1"
   },
   "ssrc:kw1": {
    "k": "kw1",
    "name": "Пхукет: ипотека и налоги",
    "type": "Кластер ключей",
    "ref": "phuket-taxes",
    "mode": "0 7 * * *",
    "status": "active",
    "pub": "87",
    "pubNext": "88",
    "last": "12 дек 2026, 07:00",
    "ran": "0",
    "cursor": "",
    "instr": "",
    "seeds": "",
    "exists": "1"
   },
   "ssrc:nw1": {
    "k": "nw1",
    "name": "Новости Пхукета",
    "type": "Новости",
    "ref": "phuket-news",
    "mode": "0 5,9,13,17 * * *",
    "status": "active",
    "pub": "540",
    "pubNext": "541",
    "last": "12 дек 2026, 05:00",
    "ran": "0",
    "cursor": "",
    "instr": "",
    "seeds": "",
    "exists": "1"
   },
   "ssrc:ex1": {
    "k": "ex1",
    "name": "Exa A: новости Пхукета",
    "type": "Exa-кластер",
    "ref": "exa-a",
    "mode": "0 7 * * *",
    "status": "active",
    "pub": "64",
    "pubNext": "65",
    "last": "12 дек 2026, 07:00",
    "ran": "0",
    "cursor": "",
    "instr": "",
    "seeds": "",
    "exists": "1"
   },
   "ssrc:tb1": {
    "k": "tb1",
    "name": "Банк тем контент-стратегии",
    "type": "Банк тем",
    "ref": "topic-bank",
    "mode": "0 20 * * *",
    "status": "active",
    "pub": "151",
    "pubNext": "152",
    "last": "11 дек 2026, 20:00",
    "ran": "0",
    "cursor": "",
    "instr": "",
    "seeds": "",
    "exists": "1"
   },
   "ssrc:new": {
    "k": "new",
    "name": "Новый источник",
    "type": "YouTube",
    "ref": "-",
    "mode": "Каждые 24 ч",
    "status": "active",
    "pub": "0",
    "pubNext": "1",
    "last": "-",
    "ran": "0",
    "exists": "0"
   },
   "page:sayt-seo-sources": {},
   "bcap:main": {
    "n": "3"
   },
   "tcfg:cap": {
    "value": "12",
    "label": "12 в сутки",
    "busy": "9"
   },
   "tctry:uae": {
    "name": "ОАЭ",
    "free": "64",
    "used": "212",
    "on": "1"
   },
   "tctry:th": {
    "name": "Таиланд",
    "free": "48",
    "used": "160",
    "on": "1"
   },
   "tctry:es": {
    "name": "Испания",
    "free": "37",
    "used": "121",
    "on": "1"
   },
   "tctry:tr": {
    "name": "Турция",
    "free": "52",
    "used": "144",
    "on": "1"
   },
   "tctry:cy": {
    "name": "Кипр",
    "free": "29",
    "used": "78",
    "on": "0"
   },
   "tctry:me": {
    "name": "Черногория",
    "free": "18",
    "used": "46",
    "on": "1"
   },
   "tctry:id": {
    "name": "Индонезия (Бали)",
    "free": "0",
    "used": "0",
    "on": "0"
   },
   "ttpl:t1": {
    "title": "Налоги на покупку недвижимости в Турции для иностранцев",
    "on": "1"
   },
   "ttpl:t2": {
    "title": "Как получить ВНЖ при покупке недвижимости в Турции",
    "on": "1"
   },
   "ttpl:t3": {
    "title": "Доходность аренды в Турции: расчёт для инвестора",
    "on": "1"
   },
   "ttpl:t4": {
    "title": "Рассрочка от застройщиков в Турции: условия и риски",
    "on": "0"
   },
   "ttpl:t5": {
    "title": "Как агенту сопровождать сделку в Турции: чек-лист",
    "on": "1"
   },
   "tclu:k1": {
    "free": "71",
    "total": "214"
   },
   "tclu:k2": {
    "free": "54",
    "total": "188"
   },
   "tclu:k3": {
    "free": "43",
    "total": "167"
   },
   "tclu:k4": {
    "free": "46",
    "total": "231"
   },
   "tclu:k5": {
    "free": "34",
    "total": "209"
   },
   "tlast:l1": {
    "state": "published",
    "exists": "1"
   },
   "tlast:l2": {
    "state": "taken",
    "exists": "1"
   },
   "tlast:l3": {
    "state": "published",
    "exists": "1"
   },
   "tlast:l4": {
    "state": "rejected",
    "exists": "1"
   },
   "tlast:l5": {
    "state": "published",
    "exists": "1"
   },
   "tlast:l6": {
    "state": "taken",
    "exists": "0"
   },
   "tnext:main": {
    "state": "free"
   },
   "page:sayt-seo-topics": {},
   "sq:q1": {
    "src": "Phuket Property Show",
    "title": "Phuket condo market 2027: what changed",
    "status": "found",
    "exists": "1"
   },
   "sq:q2": {
    "src": "Phuket Property Show",
    "title": "Rawai vs Kata: where to buy",
    "status": "await-tr",
    "exists": "1"
   },
   "sq:q3": {
    "src": "Dubai Market Talks",
    "title": "Off-plan payment plans explained",
    "status": "error",
    "exists": "1"
   },
   "sq:q4": {
    "src": "Новости рынка Пхукета",
    "title": "Новые правила аренды для иностранцев",
    "status": "generated",
    "exists": "1"
   },
   "sq:q5": {
    "src": "Пхукет: ипотека и налоги",
    "title": "налоги иностранцев Таиланд",
    "status": "queued",
    "exists": "1"
   },
   "sq:q6": {
    "src": "Пхукет: ипотека и налоги",
    "title": "ипотека для нерезидентов Пхукет",
    "status": "error",
    "exists": "1"
   },
   "sq:q7": {
    "src": "Phuket Property Show",
    "title": "Гид по районам Пхукета, часть 2 из 4",
    "status": "series",
    "exists": "1"
   },
   "sq:q8": {
    "src": "Новости рынка Пхукета",
    "title": "Бангкок и Пхукет: прямые рейсы и спрос на жильё",
    "status": "sent-tr",
    "exists": "1"
   },
   "sq:q9": {
    "src": "Dubai Market Talks",
    "title": "Dubai Marina: итоги квартала",
    "status": "tr-ok",
    "exists": "1"
   },
   "sq:q10": {
    "src": "Банк тем контент-стратегии",
    "title": "Налоги при покупке квартиры в Таиланде иностранцем",
    "status": "queued",
    "exists": "0"
   },
   "page:sayt-seo-queue": {},
   "sh:h1": {
    "articles": "1",
    "exists": "1"
   },
   "sh:h2": {
    "articles": "2",
    "exists": "1"
   },
   "sh:h3": {
    "articles": "1",
    "exists": "1"
   },
   "sh:h4": {
    "articles": "1",
    "exists": "1"
   },
   "sh:h5": {
    "articles": "2",
    "exists": "1"
   },
   "sh:h6": {
    "articles": "1",
    "exists": "1"
   },
   "sh:h7": {
    "articles": "1",
    "exists": "1"
   },
   "sh:h8": {
    "source": "Источник",
    "title": "Новый материал",
    "articles": "1",
    "exists": "0"
   },
   "sh:h9": {
    "source": "Банк тем контент-стратегии",
    "title": "Новый материал",
    "articles": "1",
    "exists": "0"
   },
   "page:sayt-seo-history": {},
   "gsc:g1": {
    "verdict": "err",
    "canon": "0"
   },
   "gsc:g2": {
    "verdict": "err",
    "canon": "0"
   },
   "gsc:g3": {
    "verdict": "err",
    "canon": "0"
   },
   "gsc:g4": {
    "verdict": "partial",
    "canon": "0"
   },
   "gsc:g5": {
    "verdict": "neutral",
    "canon": "0"
   },
   "gsc:g6": {
    "verdict": "neutral",
    "canon": "1"
   },
   "gsc:g7": {
    "verdict": "neutral",
    "canon": "1"
   },
   "gsc:g8": {
    "verdict": "neutral",
    "canon": "0"
   },
   "page:sayt-seo-gsc": {},
   "blog:a1": {
    "status": "published",
    "title": "Инвестиции в недвижимость Дубая в 2027 году: с чего начать",
    "pubToday": "0",
    "updated": "",
    "reason": "",
    "exists": "1"
   },
   "blog:a2": {
    "status": "pending",
    "since": "12.12",
    "title": "Rental yields in Phuket: condos versus villas",
    "pubToday": "0",
    "updated": "",
    "reason": "",
    "exists": "1"
   },
   "blog:a3": {
    "status": "pending",
    "since": "12.12",
    "title": "Как купить квартиру в Испании нерезиденту",
    "pubToday": "0",
    "updated": "",
    "reason": "",
    "exists": "1"
   },
   "blog:a4": {
    "status": "pending",
    "since": "11.12",
    "title": "Налоги на аренду в Таиланде для иностранцев",
    "pubToday": "0",
    "updated": "",
    "reason": "",
    "exists": "1"
   },
   "blog:a5": {
    "status": "rejected",
    "title": "Off-plan или готовое жильё: что выгоднее в ОАЭ",
    "pubToday": "0",
    "updated": "",
    "reason": "",
    "exists": "1"
   },
   "blog:a6": {
    "status": "archived",
    "title": "Golden Visa в Дубае: порог в 2 млн дирхамов",
    "pubToday": "0",
    "updated": "",
    "reason": "",
    "exists": "1"
   },
   "blog:a7": {
    "status": "draft",
    "title": "Гид по районам Пхукета, часть 3",
    "pubToday": "0",
    "updated": "",
    "reason": "",
    "exists": "1"
   },
   "blog:a8": {
    "status": "published",
    "title": "Рынок Марбельи: итоги осени",
    "pubToday": "0",
    "updated": "",
    "reason": "",
    "exists": "1"
   },
   "blog:a9": {
    "status": "pending",
    "title": "Материал источника",
    "pubToday": "0",
    "exists": "0"
   },
   "blog:a10": {
    "status": "pending",
    "title": "Материал из банка тем",
    "pubToday": "0",
    "exists": "0"
   },
   "blog:new": {
    "status": "draft",
    "title": "Новая статья",
    "slug": "",
    "pubToday": "0",
    "exists": "0"
   },
   "page:sayt-blog": {},
   "page:sayt-search": {},
   "ssq:q0": {
    "res": "empty"
   },
   "ssq:q1": {
    "res": "empty"
   },
   "ssq:q2": {
    "res": "found"
   },
   "ssq:q3": {
    "res": "empty"
   },
   "ssq:q4": {
    "res": "empty"
   },
   "ssq:q5": {
    "res": "empty"
   },
   "ssq:q6": {
    "res": "found"
   },
   "ssq:q7": {
    "res": "found"
   },
   "ssq:q8": {
    "res": "empty"
   },
   "ssq:q9": {
    "res": "empty"
   }
  }
});

/* Доработка 2: поля статьи для шторок просмотра и правки (страница 77) */
HBLiveDefine({ seed: {
  "blog:a1": { slug: "dubai-investment-2027", lang: "RU, EN", tags: "Дубай, инвестиции, 2027" },
  "blog:a2": { slug: "rental-yields-phuket", lang: "RU, EN", tags: "Phuket, yields, rental" },
  "blog:a3": { slug: "kupit-kvartiru-v-ispanii", lang: "RU", tags: "Испания, нерезидент" },
  "blog:a4": { slug: "nalogi-arenda-tailand", lang: "RU, EN", tags: "Таиланд, налоги" },
  "blog:a5": { slug: "off-plan-ili-gotovoe", lang: "RU", tags: "ОАЭ, off-plan" },
  "blog:a6": { slug: "golden-visa-dubai", lang: "RU, EN", tags: "Дубай, Golden Visa" },
  "blog:a7": { slug: "phuket-districts-3", lang: "RU", tags: "Пхукет, районы" },
  "blog:a8": { slug: "marbella-autumn", lang: "RU, EN", tags: "Марбелья, рынок" },
  "blog:a9": { slug: "source-material", lang: "RU", tags: "-" },
  "blog:a10": { slug: "topic-material", lang: "RU", tags: "-" },
  "blog:new": { slug: "new-article", lang: "RU", tags: "-" }
} });
