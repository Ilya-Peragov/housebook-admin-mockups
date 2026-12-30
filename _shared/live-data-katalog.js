/* Данные демо раздела Каталог: HBLiveDefine({types, seed}). Загружается из mock.js после live-data.js (список HBLIVE_FILES), только в режиме «Обычная админка».
   Страницы 47-52. Канон: курсы - страница 59 (раздел Деньги); у каталога своя сущность cat (проект), dev (застройщик), devapp (заявка на кабинет), offer, feed, drfile и др. */
HBLiveDefine({
  types: {
    "cat": {
      "fields": {}
    },
    "imp": {
      "fields": {
        "state": {
          "values": {
            "created": { "label": "Черновик создан", "tone": "ok" },
            "merged": { "label": "Проект дополнен", "tone": "ok" },
            "wait": { "label": "Ждёт выбора", "tone": "warn" },
            "running": { "label": "Идёт", "tone": "info" }
          }
        }
      }
    },
    "dev": {
      "fields": {
        "adm": {
          "values": {
            "yes": {
              "label": "Проекты публикуем",
              "tone": "ok"
            },
            "no": {
              "label": "Допуска нет",
              "tone": "warn"
            },
            "wait": {
              "label": "Ждём вторую подпись",
              "tone": "muted"
            }
          }
        },
        "admRow": {
          "values": {
            "yes": {
              "label": "Да",
              "tone": "ok"
            },
            "no": {
              "label": "Нет",
              "tone": "warn"
            },
            "wait": {
              "label": "Ждёт подписи",
              "tone": "muted"
            }
          }
        },
        "acc": {
          "values": {
            "linked": {
              "label": "Связана",
              "tone": "ok"
            },
            "none": {
              "label": "Не связана",
              "tone": "muted"
            }
          }
        },
        "tok": {
          "values": {
            "active": {
              "label": "Активен",
              "tone": "ok"
            },
            "none": {
              "label": "Нет",
              "tone": "muted"
            }
          }
        }
      }
    },
    "devapp": {
      "fields": {
        "status": {
          "values": {
            "wait": {
              "label": "Ждёт решения",
              "tone": "warn"
            },
            "admitted": {
              "label": "Допущен",
              "tone": "ok"
            },
            "rejected": {
              "label": "Отклонена",
              "tone": "err"
            }
          }
        }
      }
    },
    "devreg": {
      "fields": {
        "status": {
          "values": {
            "wait": {
              "label": "Ждёт решения",
              "tone": "warn"
            },
            "ok": {
              "label": "Подтверждена",
              "tone": "ok"
            },
            "no": {
              "label": "Отклонена",
              "tone": "err"
            }
          }
        }
      }
    },
    "drfile": {
      "fields": {
        "status": {
          "values": {
            "matched": {
              "label": "сопоставлено",
              "tone": "ok"
            },
            "block": {
              "label": "нужно одобрение",
              "tone": "warn"
            },
            "nomatch": {
              "label": "не сопоставлено",
              "tone": "muted"
            },
            "manual": {
              "label": "конфликт происхождения",
              "tone": "warn"
            },
            "err": {
              "label": "ошибка",
              "tone": "err"
            },
            "applied": {
              "label": "применено",
              "tone": "done"
            },
            "rejected": {
              "label": "отклонено",
              "tone": "muted"
            }
          }
        }
      }
    },
    "tgch": {
      "fields": {
        "status": {
          "values": {
            "ok": {
              "label": "в порядке",
              "tone": "ok"
            },
            "nocard": {
              "label": "нет карточки",
              "tone": "warn"
            },
            "matched": {
              "label": "карточка привязана",
              "tone": "ok"
            },
            "off": {
              "label": "выключен",
              "tone": "muted"
            },
            "check": {
              "label": "проверить",
              "tone": "warn"
            },
            "err": {
              "label": "ошибка",
              "tone": "err"
            },
            "new": {
              "label": "не проверялся",
              "tone": "muted"
            }
          }
        }
      }
    },
    "tglog": {
      "fields": {
        "status": {
          "values": {
            "pick": {
              "label": "нужен выбор",
              "tone": "warn"
            },
            "nocard": {
              "label": "нет карточки",
              "tone": "warn"
            },
            "matched": {
              "label": "сопоставлено",
              "tone": "ok"
            },
            "skipped": {
              "label": "пропущено",
              "tone": "muted"
            }
          }
        }
      }
    },
    "unm": {
      "fields": {
        "status": {
          "values": {
            "wait": {
              "label": "в очереди",
              "tone": "warn"
            },
            "created": {
              "label": "проект создан",
              "tone": "ok"
            },
            "linked": {
              "label": "привязана",
              "tone": "ok"
            },
            "hidden": {
              "label": "скрыта",
              "tone": "muted"
            }
          }
        }
      }
    },
    "offer": {
      "fields": {
        "status": {
          "values": {
            "draft": {
              "label": "Черновик",
              "tone": "warn"
            },
            "review": {
              "label": "На проверке",
              "tone": "neutral"
            },
            "translate": {
              "label": "На перевод",
              "tone": "neutral"
            },
            "ready": {
              "label": "Готово",
              "tone": "ok"
            },
            "published": {
              "label": "Опубликовано",
              "tone": "ok"
            },
            "hidden": {
              "label": "Скрыто",
              "tone": "muted"
            },
            "archive": {
              "label": "Архив",
              "tone": "muted"
            }
          }
        }
      }
    },
    "feed": {
      "fields": {
        "status": {
          "values": {
            "clean": {
              "label": "Без замечаний",
              "tone": "ok"
            },
            "warn": {
              "label": "Предупреждения",
              "tone": "warn"
            },
            "err": {
              "label": "Ошибки",
              "tone": "err"
            }
          }
        }
      }
    }
  },
  seed: {
    "cfg:adapt": {"used": 12},
    "cfg:export": {"done": 0},
    "cat:p1": {"priceOld": "0", "handPast": "0", "announce": "0", "photos": 24, "layouts": 6, "owner": "Анна Петрова", "qbad": "0", "pub": "1", "fav": "1", "top": "0", "locked": "0", "corridor": "none", "comm": "set", "src": "bound", "priceReview": 1, "srcUrl": "drive.google.com/drive/folders/1AbC", "exists": 1, "name": "Juniper Row Residences", "dev": "Emirates Homes", "country": "ОАЭ", "price": "420 000 USD", "prjId": "prj_8f31c2", "type": "Апартаменты", "city": "Дубай", "slug": "juniper-row-residences", "slugAuto": "juniper-row-residences", "subRu": "Квартиры у парка Dubai Hills", "subEn": "Apartments by Amberfold Park", "nameRu": "Парк Ридж Резиденс", "cur": "USD", "priceFrom": "420000", "priceTo": "1150000", "units": "34", "unitsAll": "210", "addr": "Amberfold Estate, Дубай", "lat": "25.1138", "lon": "55.2442", "commState": "Договорились", "commPct": "5", "commWhen": "После оплаты порога", "commDays": "14", "commThr": "30", "commText": "5% от цены, агентам не видна", "payText": "14 дней после оплаты 30% цены", "manualText": "Анна Петрова, 09.12.2026", "commStateText": "Есть договорённость", "priceNew": "418 000 USD", "brand": "Housebook", "region": "Дубай", "maybe": 0, "created": "2026-12-02", "updated": "2026-12-12", "areaFrom": "62", "areaTo": "180", "handover": "2027-09-30", "descRu": "Жилой комплекс у парка в Amberfold Estate: квартиры с видом на гольф-поле, школа и торговый центр рядом.", "descEn": "Residential complex by the park in Amberfold Estate with golf course views.", "brief": ""},
    "cat:p2": {"priceOld": "1", "handPast": "0", "announce": "0", "photos": 0, "layouts": 0, "owner": "Сергей Ким", "qbad": "1", "pub": "0", "fav": "0", "top": "0", "locked": "0", "corridor": "none", "comm": "none", "src": "bound", "priceReview": 0, "srcUrl": "drive.google.com/drive/folders/1AbC", "exists": 1, "name": "Sunset Villas Phuket", "dev": "Siam Estate", "country": "Таиланд", "price": "310 000 USD", "prjId": "prj_2c7d19", "type": "Вилла", "city": "Пхукет", "slug": "sunset-villas-phuket", "slugAuto": "sunset-villas-phuket", "subRu": "Виллы с бассейном у моря", "subEn": "Pool villas by the sea", "nameRu": "Сансет Виллас Пхукет", "cur": "USD", "priceFrom": "310000", "priceTo": "890000", "units": "12", "unitsAll": "40", "addr": "Rawai, Пхукет", "lat": "7.7797", "lon": "98.3254", "commState": "Не выяснили", "commPct": "0", "commWhen": "После оплаты порога", "commDays": "0", "commThr": "Нет порога", "commText": "не заведена", "payText": "не заведено", "manualText": "не правили", "commStateText": "Не выяснили", "priceNew": "310 000 USD", "brand": "Housebook Asia", "region": "Пхукет", "maybe": 0, "created": "2026-12-08", "updated": "2026-12-13", "areaFrom": "120", "areaTo": "340", "handover": "2027-03-31", "descRu": "Виллы с бассейном в Раваи, пять минут до моря.", "descEn": "Pool villas in Rawai, five minutes to the sea.", "brief": ""},
    "cat:p3": {"priceOld": "1", "handPast": "1", "announce": "0", "photos": 12, "layouts": 4, "owner": "Анна Петрова", "qbad": "1", "pub": "1", "fav": "0", "top": "0", "locked": "0", "corridor": "set", "comm": "set", "src": "bound", "priceReview": 0, "srcUrl": "drive.google.com/drive/folders/1AbC", "exists": 1, "name": "Marbella Hills", "dev": "Costa Sol Group", "country": "Испания", "price": "395 000 EUR", "prjId": "prj_91be40", "type": "Таунхаус", "city": "Марбелья", "slug": "marbella-hills", "slugAuto": "marbella-hills", "subRu": "Таунхаусы на холмах Марбельи", "subEn": "Townhouses in the Marbella hills", "nameRu": "Марбелья Хиллс", "cur": "EUR", "priceFrom": "395000", "priceTo": "760000", "units": "6", "unitsAll": "48", "addr": "Nueva Andalucia, Марбелья", "lat": "36.5099", "lon": "-4.9593", "commState": "Договорились", "commPct": "4", "commWhen": "После сдачи дома", "commDays": "30", "commThr": "50", "commText": "4% от цены, агентам не видна", "payText": "30 дней после сдачи дома", "manualText": "Сергей Ким, 28.11.2026", "commStateText": "Есть договорённость", "priceNew": "395 000 EUR", "brand": "Housebook", "region": "Андалусия", "maybe": 1, "created": "2026-11-21", "updated": "2026-11-28", "areaFrom": "95", "areaTo": "210", "handover": "2026-09-30", "descRu": "Таунхаусы на холмах Марбельи с видом на море.", "descEn": "", "brief": ""},
    "cat:p4": {"priceOld": "0", "handPast": "0", "announce": "0", "photos": 8, "layouts": 0, "owner": "-", "qbad": "1", "pub": "0", "fav": "0", "top": "0", "locked": "0", "corridor": "set", "comm": "none", "src": "none", "priceReview": 1, "srcUrl": "drive.google.com/drive/folders/1AbC", "exists": 1, "name": "Antalya Bay Towers", "dev": "Нет в справочнике", "country": "Турция", "price": "145 000 USD", "prjId": "prj_a40c77", "type": "Апартаменты", "city": "Анталья", "slug": "antalya-bay-towers", "slugAuto": "antalya-bay-towers", "subRu": "Башни у залива Анталии", "subEn": "Towers on the Antalya bay", "nameRu": "Анталья Бэй Тауэрс", "cur": "USD", "priceFrom": "145000", "priceTo": "320000", "units": "", "unitsAll": "96", "addr": "Konyaalti, Анталья", "lat": "36.8578", "lon": "30.6301", "commState": "Не выяснили", "commPct": "0", "commWhen": "После оплаты порога", "commDays": "0", "commThr": "Нет порога", "commText": "не заведена", "payText": "не заведено", "manualText": "не правили", "commStateText": "Не выяснили", "priceNew": "139 000 USD", "brand": "Housebook", "region": "", "maybe": 0, "created": "2026-12-10", "updated": "2026-12-10", "areaFrom": "48", "areaTo": "", "handover": "", "descRu": "", "descEn": "Towers on the Antalya bay.", "brief": ""},
    "cat:p5": {"priceOld": "0", "handPast": "1", "announce": "0", "photos": 16, "layouts": 3, "owner": "Павел Зимин", "qbad": "1", "pub": "0", "fav": "0", "top": "0", "locked": "0", "corridor": "set", "comm": "set", "src": "bound", "priceReview": 0, "srcUrl": "drive.google.com/drive/folders/1AbC", "exists": 1, "name": "Palm Gardens", "dev": "Bay Developments", "country": "ОАЭ", "price": "780 000 USD", "prjId": "prj_5d12ee", "type": "Пентхаус", "city": "Абу-Даби", "slug": "palm-gardens", "slugAuto": "palm-gardens", "subRu": "Пентхаусы на острове Саадият", "subEn": "Penthouses on Saadiyat Island", "nameRu": "Палм Гарденс", "cur": "USD", "priceFrom": "780000", "priceTo": "2400000", "units": "0", "unitsAll": "18", "addr": "Saadiyat Island, Абу-Даби", "lat": "24.5340", "lon": "54.4338", "commState": "Договорились", "commPct": "5", "commWhen": "После оплаты порога", "commDays": "14", "commThr": "30", "commText": "5% от цены, агентам не видна", "payText": "14 дней после оплаты 30% цены", "manualText": "Анна Петрова, 14.10.2026", "commStateText": "Есть договорённость", "priceNew": "780 000 USD", "brand": "Housebook Invest", "region": "Абу-Даби", "maybe": 0, "created": "2026-10-14", "updated": "2026-10-30", "areaFrom": "210", "areaTo": "520", "handover": "2026-06-30", "descRu": "Пентхаусы на острове Саадият.", "descEn": "Penthouses on Saadiyat Island.", "brief": ""},
    "cat:p6": {"priceOld": "1", "handPast": "0", "announce": "0", "photos": 9, "layouts": 2, "owner": "-", "qbad": "1", "pub": "1", "fav": "0", "top": "0", "locked": "0", "corridor": "set", "comm": "set", "src": "bound", "priceReview": 0, "srcUrl": "drive.google.com/drive/folders/1AbC", "exists": 1, "name": "Blue Coast Lofts", "dev": "Не указан", "country": "Турция", "price": "98 000 USD", "prjId": "prj_e2f8b3", "type": "Апарт-отель", "city": "Бодрум", "slug": "blue-coast-lofts", "slugAuto": "blue-coast-lofts", "subRu": "Лофты у побережья Бодрума", "subEn": "Lofts by the Bodrum coast", "nameRu": "Блю Коуст Лофтс", "cur": "USD", "priceFrom": "98000", "priceTo": "260000", "units": "21", "unitsAll": "64", "addr": "Yalikavak, Бодрум", "lat": "37.1017", "lon": "27.2926", "commState": "Комиссии нет", "commPct": "0", "commWhen": "После оплаты порога", "commDays": "0", "commThr": "Нет порога", "commText": "комиссии нет", "payText": "не заведено", "manualText": "Павел Зимин, 03.09.2026", "commStateText": "Комиссии нет", "priceNew": "98 000 USD", "brand": "Housebook", "region": "Мугла", "maybe": 0, "created": "2026-09-03", "updated": "2026-09-11", "areaFrom": "41", "areaTo": "110", "handover": "2027-06-30", "descRu": "Лофты у побережья Бодрума.", "descEn": "", "brief": ""},
    "cat:new": {"photos": 0, "layouts": 0, "owner": "-", "qbad": "1", "pub": "0", "fav": "0", "top": "0", "locked": "0", "corridor": "none", "comm": "none", "src": "none", "priceReview": 0, "srcUrl": "-", "name": "-", "exists": 0, "srcNew": "-", "prjId": "новый", "type": "Апартаменты", "city": "Дубай", "slug": "-", "slugAuto": "-", "subRu": "-", "subEn": "-", "nameRu": "-", "cur": "USD", "priceFrom": "", "priceTo": "", "units": "", "unitsAll": "", "addr": "", "lat": "", "lon": "", "commState": "Не выяснили", "commPct": "0", "commWhen": "После оплаты порога", "commDays": "0", "commThr": "Нет порога", "commText": "не заведена", "payText": "не заведено", "manualText": "не правили", "commStateText": "Не выяснили", "priceNew": "-", "country": "ОАЭ", "dev": "-", "price": "", "brand": "Housebook", "region": "", "maybe": 0, "created": "2026-12-14", "updated": "2026-12-14", "areaFrom": "", "areaTo": "", "handover": "", "descRu": "", "descEn": "", "brief": ""},
    "imp:i1": {"exists": 1, "state": "created"},
    "imp:i2": {"exists": 1, "state": "wait"},
    "imp:i3": {"exists": 0, "url": "-"},
    "imp:i4": {"exists": 0, "url": "-"},
    "lay:l1": {"exists": 1, "edit": 0},
    "lay:l2": {"exists": 1, "edit": 0},
    "cfg:comm": {"done": 0},
    "dev:d1": {"onSite": "0", "adm": "yes", "admRow": "yes", "acc": "linked", "tok": "active", "name": "Sunrise Development LLC", "exists": 1, "tokenAt": "выпущен 18.11.2026", "tg": "Бот Housebook Developers, @sunrise_dev_desk", "sign": 0, "sig1By": "", "sig2By": "", "sig1Why": "", "sig2Why": "", "title": "Sunrise Development LLC", "cardNo": "12", "dvId": "dv_4a91c2", "country": "ОАЭ", "site": "https://sunrise-dev.example", "contact": "Отдел партнёров, partners@sunrise-dev.example", "comment": "Работаем напрямую, отдельный договор на кабинет", "mail": "sunrise.cabinet@example.com"},
    "dev:d2": {"onSite": "1", "adm": "no", "admRow": "no", "acc": "none", "tok": "none", "name": "Marina Heights Group", "exists": 1, "tokenAt": "токен не выпускался", "tg": "Бот Housebook Developers, @marina_heights_desk", "sign": 0, "sig1By": "", "sig2By": "", "sig1Why": "", "sig2Why": "", "title": "Marina Heights Group", "cardNo": "7", "dvId": "dv_7be310", "country": "ОАЭ", "site": "https://marina-heights.example", "contact": "Отдел продаж, sales@marina-heights.example", "comment": "Заявка на кабинет не подавалась", "mail": "учётная запись не связана"},
    "dev:d3": {"onSite": "0", "adm": "yes", "admRow": "yes", "acc": "linked", "tok": "none", "name": "Andaman Builders Co.", "exists": 1, "tokenAt": "токен не выпускался", "tg": "Бот Housebook Developers, @andaman_desk", "sign": 0, "sig1By": "", "sig2By": "", "sig1Why": "", "sig2Why": "", "title": "Andaman Builders Co.", "cardNo": "5", "dvId": "dv_2c08fa", "country": "Таиланд", "site": "https://andaman-builders.example", "contact": "Менеджер по партнёрам, partners@andaman-builders.example", "comment": "Есть один демо-аккаунт", "mail": "andaman.cabinet@example.com"},
    "dev:d4": {"onSite": "0", "adm": "no", "admRow": "no", "acc": "none", "tok": "none", "name": "Costa Verde Promociones", "exists": 1, "tokenAt": "токен не выпускался", "tg": "Бот Housebook Developers, @costaverde_desk", "sign": 0, "sig1By": "", "sig2By": "", "sig1Why": "", "sig2Why": "", "title": "Costa Verde Promociones", "cardNo": "0", "dvId": "dv_91d5e7", "country": "Испания", "site": "https://costaverde.example", "contact": "Контакт не указан", "comment": "Нет карточек на сайте", "mail": "учётная запись не связана"},
    "dev:d5": {"onSite": "0", "adm": "yes", "admRow": "yes", "acc": "linked", "tok": "active", "name": "Bosphorus Estates", "exists": 1, "tokenAt": "выпущен 18.11.2026", "tg": "Бот Housebook Developers, @bosphorus_desk", "sign": 0, "sig1By": "", "sig2By": "", "sig1Why": "", "sig2Why": "", "title": "Bosphorus Estates", "cardNo": "9", "dvId": "dv_6f3a19", "country": "Турция", "site": "https://bosphorus-estates.example", "contact": "Отдел партнёров, partners@bosphorus-estates.example", "comment": "Работаем напрямую", "mail": "bosphorus.cabinet@example.com"},
    "dev:d6": {"onSite": "2", "adm": "no", "admRow": "no", "acc": "none", "tok": "none", "name": "Alma Group Development", "exists": 1, "tokenAt": "токен не выпускался", "tg": "Бот Housebook Developers, @alma_desk", "sign": 0, "sig1By": "", "sig2By": "", "sig1Why": "", "sig2Why": "", "title": "Alma Group Development", "cardNo": "3", "dvId": "dv_d20b64", "country": "Казахстан", "site": "https://alma-group.example", "contact": "Отдел продаж, sales@alma-group.example", "comment": "Допуск не оформлен", "mail": "учётная запись не связана"},
    "dev:d7": {"onSite": "0", "adm": "yes", "admRow": "yes", "acc": "linked", "tok": "none", "name": "Phuket Coast Homes", "exists": 1, "tokenAt": "токен не выпускался", "tg": "Бот Housebook Developers, @phuketcoast_desk", "sign": 0, "sig1By": "", "sig2By": "", "sig1Why": "", "sig2Why": "", "title": "Phuket Coast Homes", "cardNo": "6", "dvId": "dv_58e1a0", "country": "Таиланд", "site": "https://phuket-coast.example", "contact": "Менеджер по партнёрам, partners@phuket-coast.example", "comment": "Работаем напрямую", "mail": "phuketcoast.cabinet@example.com"},
    "dev:d8": {"onSite": "0", "adm": "yes", "admRow": "yes", "acc": "linked", "tok": "active", "name": "Palm Crest Properties", "exists": 1, "tokenAt": "выпущен 18.11.2026", "tg": "Бот Housebook Developers, @palmcrest_desk", "sign": 0, "sig1By": "", "sig2By": "", "sig1Why": "", "sig2Why": "", "title": "Palm Crest Properties", "cardNo": "14", "dvId": "dv_c7742d", "country": "ОАЭ", "site": "https://palm-crest.example", "contact": "Отдел партнёров, partners@palm-crest.example", "comment": "Отдельный договор на кабинет", "mail": "palmcrest.cabinet@example.com"},
    "dev:d9": {"onSite": "0", "adm": "no", "admRow": "no", "acc": "linked", "tok": "active", "name": "Horizon Gate Development", "exists": 0, "tokenAt": "выпущен 14.12.2026", "tg": "не привязан", "sign": 0, "sig1By": "", "sig2By": "", "sig1Why": "", "sig2Why": "", "title": "Horizon Gate Development", "cardNo": "4", "dvId": "dv_a3d915", "country": "ОАЭ", "site": "https://horizongate.example", "contact": "Контакт из заявки DA-1042", "comment": "Допущен по заявке DA-1042", "mail": "учётная запись создана при допуске"},
    "dev:new": {"adm": "no", "admRow": "no", "acc": "none", "tok": "none", "name": "-", "exists": 0, "tg": "не привязан", "sign": 0, "dvId": "новый", "country": "-", "site": "-", "contact": "-", "comment": "-", "mail": "учётная запись не связана", "title": "-", "cardNo": "0"},
    "devapp:a1": {"status": "wait", "company": "Horizon Gate Development", "num": "DA-1042", "reason": "-", "basis": "-", "exists": 1},
    "devapp:a2": {"status": "wait", "company": "Blue Lagoon Estates", "num": "DA-1041", "reason": "-", "basis": "-", "exists": 1},
    "devapp:a3": {"status": "wait", "company": "Iberia Coast Residences", "num": "DA-1039", "reason": "-", "basis": "-", "exists": 1},
    "devapp:r1": {"status": "admitted", "company": "Sunrise Development LLC", "num": "DA-1030", "reason": "-", "basis": "-", "exists": 1},
    "devapp:r2": {"status": "admitted", "company": "Palm Crest Properties", "num": "DA-1027", "reason": "-", "basis": "-", "exists": 1},
    "devapp:r3": {"status": "rejected", "company": "QuickBuild Group", "num": "DA-1024", "reason": "Нет в реестре", "basis": "-", "exists": 1},
    "devreg:g1": {"status": "wait"},
    "devreg:g2": {"status": "wait"},
    "devreg:g3": {"status": "ok"},
    "devrate:p1": {"rate": "6", "ok": 0},
    "drfile:f1": {"status": "matched", "file": "Juniper_Row_Dec.pdf", "pj": "Amberfold Estate", "appliedBy": "-"},
    "drfile:f2": {"status": "block", "file": "Siam_Beach_Q4.pdf", "pj": "Siam Beach Residences", "appliedBy": "-"},
    "drfile:f3": {"status": "nomatch", "file": "Costa_Sol_Prices_Dec.pdf", "pj": "не определён", "appliedBy": "-"},
    "drfile:f4": {"status": "manual", "file": "Marina_Gold.xlsx", "pj": "Marina Gold", "appliedBy": "-"},
    "drfile:f5": {"status": "err", "file": "Old_Price_2025.pdf", "pj": "Antalya Lux Park", "appliedBy": "-"},
    "drfile:f6": {"status": "applied", "file": "Hills_Nov.pdf", "pj": "Amberfold Estate", "appliedBy": "-"},
    "tgch:c1": {"status": "ok", "name": "@domus_prices_dubai", "card": "Amberfold Estate", "exists": 1, "last": "14.12 в 07:10", "files": "6"},
    "tgch:c2": {"status": "ok", "name": "@siam_estate_news", "card": "Siam Beach Residences", "exists": 1, "last": "08.12 в 07:11", "files": "3"},
    "tgch:c3": {"status": "check", "name": "@costa_sol_offers", "card": "не определена", "exists": 1, "last": "08.12 в 07:11", "files": "2"},
    "tgch:c4": {"status": "err", "name": "@antalya_lux_prices", "card": "Antalya Lux Park", "exists": 1, "last": "01.12 в 07:09", "files": "0"},
    "tgch:c5": {"status": "new", "name": "@new_dev_tower", "card": "не определена", "exists": 1, "last": "не проверялся", "files": "0"},
    "tgch:k1": {"status": "off", "name": "@kalinka_phuket_1", "card": "не определена", "last": "выключен", "files": "0", "exists": 1},
    "tgch:k2": {"status": "off", "name": "@kalinka_phuket_2", "card": "не определена", "last": "выключен", "files": "0", "exists": 1},
    "tgch:k3": {"status": "off", "name": "@kalinka_samui", "card": "не определена", "last": "выключен", "files": "0", "exists": 1},
    "tgch:k4": {"status": "off", "name": "@kalinka_pattaya", "card": "не определена", "last": "выключен", "files": "0", "exists": 1},
    "tgch:new": {"status": "nocard", "name": "-", "card": "-", "exists": 0, "last": "только что", "files": "0"},
    "tglog:l1": {"status": "pick", "card": "-", "name": "@costa_sol_offers-4412"},
    "tglog:l2": {"status": "nocard", "card": "-", "name": "@new_dev_tower-118"},
    "tglog:l3": {"status": "matched", "card": "-", "name": "@domus_prices_dubai-9120"},
    "tglog:l4": {"status": "matched", "card": "-", "name": "@siam_estate_news-3301"},
    "tglog:l5": {"status": "skipped", "card": "-", "name": "@siam_estate_news-3300"},
    "unm:u1": {"status": "wait", "title": "Marina Gold Residences", "pj": "-"},
    "unm:u2": {"status": "wait", "title": "Palm Villas (черновик)", "pj": "-"},
    "drsrc:s1": {"exists": 1, "name": "Dubai Hills: прайсы", "folder": "1xAq...Hills", "on": "1", "nested": "1", "inc": "прайс, price", "exc": "draft", "profile": "Авто"},
    "drsrc:s2": {"exists": 1, "name": "Siam Beach: папка застройщика", "folder": "1pQz...Siam", "on": "1", "nested": "1", "inc": "прайс, price", "exc": "draft", "profile": "Только прайс-лист"},
    "drsrc:s3": {"exists": 1, "name": "Costa Sol: ежемесячные прайсы", "folder": "1mTr...Costa", "on": "0", "nested": "1", "inc": "прайс, price", "exc": "draft", "profile": "Авто"},
    "drsrc:new": {"exists": 0, "name": "-", "folder": "-", "on": "1", "nested": "1", "inc": "-", "exc": "-", "profile": "Авто"},
    "drrun:r1": {"exists": 1, "who": "cron", "at": "14.12.2026, 02:00", "state": "завершено", "dur": "6 мин 12 с", "counts": "18 / 14 / 12 / 9 / 2 / 1 / 0", "steps": "сканирование, обработка, применение"},
    "drrun:r2": {"exists": 1, "who": "Админ", "at": "11.12.2026, 15:40", "state": "завершено", "dur": "3 мин 40 с", "counts": "6 / 6 / 5 / 5 / 0 / 0 / 0", "steps": "сканирование, обработка, применение"},
    "drrun:r3": {"exists": 1, "who": "cron", "at": "07.12.2026, 02:00", "state": "ошибка", "dur": "1 мин 05 с", "counts": "11 / 4 / 0 / 0 / 0 / 0 / 4", "steps": "сканирование, обработка, применение"},
    "drrun:r4": {"exists": 1, "who": "cron", "at": "30.11.2026, 02:00", "state": "ждёт подтверждения", "dur": "4 мин 02 с", "counts": "15 / 15 / 13 / 0 / 1 / 1 / 0", "steps": "сканирование, обработка, применение"},
    "drrun:n1": {"exists": 0, "kind": "Админ, только что", "who": "Админ", "at": "Сегодня", "state": "идёт", "dur": "-", "counts": "0 / 0 / 0 / 0 / 0 / 0 / 0", "steps": "сканирование, обработка, применение"},
    "cfg:dr": {"auto": 1, "sched": 1},
    "ofadd:pt": {"exists": 0},
    "ofadd:risk": {"exists": 0},
    "ofadd:doc": {"exists": 0},
    "ofadd:faq": {"exists": 0},
    "ofadd:ai": {"voice": 0, "done": 0},
    "offmed:m1": {"exists": 1},
    "offmed:m2": {"exists": 1},
    "offmed:m3": {"exists": 0, "type": "Фото", "url": "-"},
    "offer:o1": {"status": "published", "blocked": 0, "fav": 1, "title": "Seafront Land Plot, Phuket", "exists": 1, "offerId": "offer_4c91d2", "cat": "Земельные участки", "sort": "10", "nameRu": "Участок у моря, Пхукет", "slugEn": "seafront-land-plot-phuket", "slugRu": "uchastok-u-morya-phuket", "essence": "Первая линия, 2,4 га, готовые разрешения", "country": "Таиланд", "region": "Пхукет", "city": "Тямбанг", "cur": "USD", "price": "6800000", "minEntry": "250000", "yld": "11", "horizon": "Среднесрочный", "format": "Миноритарная доля", "collateral": "1"},
    "offer:o2": {"status": "review", "blocked": 0, "fav": 0, "title": "Kata Beach Boutique Hotel", "exists": 1, "offerId": "offer_71ab05", "cat": "Отели", "sort": "20", "nameRu": "Бутик-отель на Ката-Бич", "slugEn": "kata-beach-boutique-hotel", "slugRu": "butik-otel-kata-bich", "essence": "Действующий отель на 24 номера, 300 м до пляжа", "country": "Таиланд", "region": "Пхукет", "city": "Ката", "cur": "USD", "price": "4200000", "minEntry": "150000", "yld": "9", "horizon": "Среднесрочный", "format": "Полное приобретение", "collateral": "0"},
    "offer:o3": {"status": "draft", "blocked": 1, "fav": 0, "title": "Retail Block Dubai Marina", "exists": 1, "offerId": "offer_a02d93", "cat": "Коммерческая недвижимость", "sort": "30", "nameRu": "Торговый блок в Дубай Марина", "slugEn": "retail-block-dubai-marina", "slugRu": "torgovyi-blok-dubai-marina", "essence": "Торговые помещения с арендаторами на первой линии", "country": "ОАЭ", "region": "Дубай", "city": "Дубай Марина", "cur": "AED", "price": "12500000", "minEntry": "500000", "yld": "8", "horizon": "Долгосрочный", "format": "Полное приобретение", "collateral": "0"},
    "offer:o4": {"status": "ready", "blocked": 0, "fav": 1, "title": "Costa Sol Residences Co-Invest", "exists": 1, "offerId": "offer_5be8c1", "cat": "Соинвестирование", "sort": "40", "nameRu": "Резиденции Коста-дель-Соль, соинвест", "slugEn": "costa-sol-residences-co-invest", "slugRu": "rezidencii-costa-sol-soinvest", "essence": "Соинвестирование жилого комплекса на побережье", "country": "Испания", "region": "Андалусия", "city": "Марбелья", "cur": "EUR", "price": "2900000", "minEntry": "100000", "yld": "10", "horizon": "Среднесрочный", "format": "Соинвестирование", "collateral": "0"},
    "offer:o5": {"status": "translate", "blocked": 0, "fav": 0, "title": "Limassol Secured Loan Note", "exists": 1, "offerId": "offer_c9f402", "cat": "Финансирование под залог", "sort": "50", "nameRu": "Заём под залог, Лимассол", "slugEn": "limassol-secured-loan-note", "slugRu": "zaem-pod-zalog-limassol", "essence": "Долговой инструмент под залог недвижимости", "country": "Кипр", "region": "Лимассол", "city": "Лимассол", "cur": "EUR", "price": "1500000", "minEntry": "50000", "yld": "7", "horizon": "Краткосрочный", "format": "Долговой инструмент", "collateral": "1"},
    "offer:o6": {"status": "hidden", "blocked": 0, "fav": 0, "title": "Antalya Residential Build Fund", "exists": 1, "offerId": "offer_0d37e7", "cat": "Инвестиции в строительство", "sort": "60", "nameRu": "Фонд строительства, Анталья", "slugEn": "antalya-residential-build-fund", "slugRu": "fond-stroitelstva-antalya", "essence": "Фонд жилой застройки в Анталье", "country": "Турция", "region": "Анталья", "city": "Коньяалты", "cur": "USD", "price": "3300000", "minEntry": "100000", "yld": "12", "horizon": "Среднесрочный", "format": "Миноритарная доля", "collateral": "0"},
    "offer:o7": {"status": "archive", "blocked": 0, "fav": 0, "title": "Zanzibar Beach Resort Stake", "exists": 1, "offerId": "offer_e4b19a", "cat": "Отели", "sort": "70", "nameRu": "Доля курорта на Занзибаре", "slugEn": "zanzibar-beach-resort-stake", "slugRu": "dolya-kurorta-zanzibar", "essence": "Миноритарная доля в курортном комплексе", "country": "Танзания", "region": "Занзибар", "city": "Нунгви", "cur": "USD", "price": "5400000", "minEntry": "200000", "yld": "13", "horizon": "Долгосрочный", "format": "Миноритарная доля", "collateral": "0"},
    "offer:o8": {"status": "draft", "blocked": 1, "fav": 0, "title": "-", "exists": 0, "offerId": "новое", "cat": "Земельные участки", "sort": "0", "nameRu": "-", "slugEn": "-", "slugRu": "-", "essence": "-", "country": "Таиланд", "region": "-", "city": "-", "cur": "USD", "price": "0", "minEntry": "0", "yld": "0", "horizon": "Среднесрочный", "format": "Миноритарная доля", "collateral": "0"},
    "feed:j1": {"appliedN": "1 188", "cNew": "0", "cUpd": "1 188", "cPrice": "214", "cSkip": "16", "warnText": "", "status": "clean", "runAt": "12.12.2026, 03:40", "appliedAt": "05.12.2026, 04:12", "name": "Vellora Properties", "exists": 1},
    "feed:j2": {"appliedN": "100", "cNew": "4", "cUpd": "96", "cPrice": "31", "cSkip": "7", "warnText": "39 квартир с ценой за метр вместо полной: они не попадут на сайт, пока партнёр не исправит. Ещё два объекта с одним номером и дом без объектов.", "status": "warn", "runAt": "11.12.2026, 17:25", "appliedAt": "приёма ещё не было", "name": "Sunrise Estates Thailand", "exists": 1},
    "feed:j3": {"appliedN": "0", "cNew": "0", "cUpd": "0", "cPrice": "0", "cSkip": "0", "warnText": "", "status": "err", "runAt": "10.12.2026, 04:05", "appliedAt": "03.12.2026, 04:18", "name": "Costa Verde Homes", "exists": 1},
    "feed:j4": {"appliedN": "0", "cNew": "0", "cUpd": "0", "cPrice": "0", "cSkip": "0", "warnText": "", "status": "clean", "runAt": "-", "appliedAt": "приёма ещё не было", "name": "-", "url": "-", "fmt": "-", "exists": 0}
  }
});
