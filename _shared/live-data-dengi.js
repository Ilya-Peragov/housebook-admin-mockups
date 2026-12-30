/* Данные демо раздела Деньги: HBLiveDefine({types, seed}). Загружается из mock.js после live-data.js (список HBLIVE_FILES), только в режиме «Обычная админка».
   Страницы 53-59. Канон: партия выплат и ключ - страница 54 (batch:usd-2026-12-A), курсы - страница 59 (fx:snapshot), получатели - страница 58. */
(function () {
var DATA = {
  types: {
    "rcpt": {
      "fields": {
        "status": {
          "values": {
            "wait": {
              "label": "ждёт подтверждения",
              "tone": "warn"
            },
            "fxwait": {
              "label": "ждёт курса валюты",
              "tone": "muted"
            },
            "confirmed": {
              "label": "подтверждено",
              "tone": "ok"
            }
          }
        }
      }
    },
    "rexp": {
      "fields": {
        "phase": {
          "values": {
            "ontime": {
              "label": "в срок",
              "tone": "ok"
            },
            "overdue": {
              "label": "просрочено",
              "tone": "err"
            },
            "nosum": {
              "label": "ожидание без суммы",
              "tone": "muted"
            },
            "srv": {
              "label": "отказ сервера, часть графика закрыта",
              "tone": "muted"
            },
            "none": {
              "label": "не заведено",
              "tone": "muted"
            },
            "await": {
              "label": "в срок",
              "tone": "ok"
            },
            "received": {
              "label": "поступила",
              "tone": "done"
            }
          }
        },
        "invSt": {
          "values": {
            "issued": {"label": "не оплачен", "tone": "warn"},
            "overdue": {"label": "просрочен", "tone": "err"},
            "paid": {"label": "оплачен", "tone": "ok"},
            "none": {"label": "не выставлен", "tone": "muted"}
          }
        },
        "status": {
          "values": {
            "expect": {
              "label": "ожидается оплата",
              "tone": "neutral"
            }
          }
        }
      }
    },
    "batch": {
      "fields": {
        "status": {
          "values": {
            "built": {
              "label": "Собрана",
              "status": "in-work"
            },
            "approved": {
              "label": "Утверждена",
              "status": "won"
            },
            "sent": {
              "label": "Отправлена",
              "tone": "done"
            },
            "cancelled": {
              "label": "Отменена",
              "status": "lost"
            }
          }
        }
      }
    },
    "preq": {
      "fields": {
        "status": {
          "values": {
            "new": {
              "label": "Новая",
              "status": "new"
            },
            "work": {
              "label": "В работе",
              "status": "in-work"
            },
            "approved": {
              "label": "Одобрена",
              "tone": "ok"
            },
            "inbatch": {
              "label": "В партии",
              "tone": "done"
            },
            "paid": {
              "label": "Выплачена",
              "status": "won"
            },
            "done": {
              "label": "Обработана",
              "status": "won"
            },
            "rejected": {
              "label": "Отклонена",
              "status": "lost"
            }
          }
        }
      }
    },
    "sdisp": {
      "fields": {
        "status": {
          "values": {
            "open": {
              "label": "Открыт",
              "tone": "warn"
            },
            "closed": {
              "label": "Закрыт",
              "tone": "ok"
            }
          }
        },
        "outcome": {
          "values": {
            "rejected": {
              "label": "отказано",
              "tone": "neutral"
            },
            "upheld": {
              "label": "в пользу подавшего",
              "tone": "ok"
            },
            "-": {
              "label": "закрыт",
              "tone": "ok"
            }
          }
        }
      }
    },
    "catq": {
      "fields": {
        "status": {
          "values": {
            "pending": {
              "label": "ждёт подтверждения",
              "tone": "warn"
            },
            "closed": {
              "label": "решено",
              "tone": "ok"
            }
          }
        },
        "outcome": {
          "values": {
            "approve": {
              "label": "Понижение подтверждено",
              "tone": "ok"
            },
            "reject": {
              "label": "Понижение отклонено",
              "tone": "ok"
            },
            "uphold": {
              "label": "Понижение оставлено",
              "tone": "ok"
            },
            "restore": {
              "label": "Категория возвращена",
              "tone": "ok"
            }
          }
        }
      }
    },
    "csd": {
      "fields": {
        "status": {
          "values": {
            "open": {
              "label": "Открыт",
              "tone": "warn"
            },
            "closed": {
              "label": "Закрыт",
              "tone": "ok"
            }
          }
        },
        "outcome": {
          "values": {
            "accept": {
              "label": "Принято: категория меняется",
              "tone": "ok"
            },
            "reject": {
              "label": "Отклонено: категория остаётся",
              "tone": "ok"
            }
          }
        }
      }
    },
    "rcl": {
      "fields": {
        "status": {
          "values": {
            "wait": {
              "label": "Ждёт",
              "tone": "warn"
            },
            "approved": {
              "label": "Одобрено",
              "status": "won"
            },
            "rejected": {
              "label": "Отклонено",
              "status": "lost"
            }
          }
        }
      }
    },
    "payee": {
      "fields": {
        "review": {
          "values": {
            "pending": {
              "label": "ждёт проверки",
              "tone": "warn"
            },
            "verified": {
              "label": "подтверждена",
              "tone": "ok"
            },
            "rejected": {
              "label": "отклонена",
              "tone": "err"
            }
          }
        },
        "record": {
          "values": {
            "active": {
              "label": "действует",
              "tone": "ok"
            },
            "held": {
              "label": "остановлена",
              "tone": "err"
            }
          }
        }
      }
    },
    "binstr": {
      "fields": {
        "status": {
          "values": {
            "wait": {
              "label": "Ждёт утверждения",
              "tone": "neutral"
            },
            "issued": {
              "label": "Выдана провайдеру",
              "status": "in-work"
            },
            "done": {
              "label": "Исполнено",
              "tone": "done"
            }
          }
        }
      }
    },
    "ptid": {
      "fields": {
        "status": {
          "values": {
            "not-confirmed": {
              "label": "Личность не подтверждена",
              "tone": "warn"
            },
            "confirmed": {
              "label": "Личность подтверждена",
              "tone": "ok"
            }
          }
        }
      }
    },
    "fx": {
      "fields": {}
    }
  },
  seed: {
    "rcpt:PU-2041": {"code": "PU-2041", "status": "wait", "delta": "match", "buy": "PU-2041, Juniper Row, юнит 1308", "part": "Часть 1 из 2", "payer": "Emirates Developments LLC", "sumText": "42 000,00 AED (около 11 440 USD)", "expected": "11 440 USD", "deltaText": "нет", "doc": "PP-884120", "date": "11.12.2026"},
    "rcpt:PU-2038": {"code": "PU-2038", "status": "wait", "delta": "under", "buy": "PU-2038, Marina Bay Towers, юнит 807", "part": "Часть 1 из 1", "payer": "Gulf Prime Development", "sumText": "28 500,00 USD", "expected": "30 000,00 USD", "deltaText": "-1 500,00 USD, вне допуска", "doc": "PP-884077", "date": "10.12.2026"},
    "rcpt:PU-2036": {"code": "PU-2036", "status": "fxwait", "delta": "unknown", "buy": "PU-2036, Siam Beach Residences, вилла 12", "part": "Часть 2 из 2", "payer": "Siam Estate Holding", "sumText": "610 000,00 THB (курс не записан)", "expected": "нельзя оценить", "deltaText": "нельзя оценить, курсовая разница", "doc": "PP-883990", "date": "09.12.2026"},
    "rcpt:PU-2033": {"code": "PU-2033", "status": "wait", "delta": "over", "buy": "PU-2033, Costa Sol Gardens, апартаменты 3B", "part": "Часть 1 из 3", "payer": "Costa Sol Partners SL", "sumText": "19 400,00 EUR (около 20 300 USD)", "expected": "19 000,00 EUR", "deltaText": "+400,00 EUR, в допуске", "doc": "PP-883915", "date": "08.12.2026"},
    "rcpt:PU-new": {"code": "PU-2052", "exists": "0", "status": "wait", "delta": "match", "buy": "Новая покупка", "part": "Часть 1", "payer": "-", "sumText": "-", "expected": "-", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-2050": {"inv": "INV-2026-114", "invSt": "issued", "debt": "1", "over": "0", "usd": 31500, "code": "PU-2050", "phase": "ontime", "status": "expect", "buy": "PU-2050, Amberfold Estate, Juniper Row кв. 1204", "part": "-", "payer": "Emirates Developments LLC", "sumText": "31 500,00 USD", "expected": "31 500,00 USD", "deltaText": "-", "doc": "-", "date": "20.12.2026"},
    "rcpt:PU-2050": {"code": "PU-2050", "exists": "0", "status": "wait", "delta": "match", "buy": "PU-2050, Amberfold Estate, Juniper Row кв. 1204", "part": "Часть 1", "payer": "Emirates Developments LLC", "sumText": "31 500,00 USD", "expected": "31 500,00 USD", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-2032": {"code": "PU-2032", "phase": "received", "status": "expect", "buy": "PU-2032, Jasmine Views, вилла 7", "payer": "Siam Estate Holding", "sumText": "12 400,00 USD", "date": "10.12.2026", "inv": "INV-2026-088", "invSt": "paid", "debt": "0", "over": "0", "usd": 12400},
    "rexp:PU-2047": {"inv": "INV-2026-097", "invSt": "overdue", "debt": "1", "over": "1", "usd": 24800, "code": "PU-2047", "phase": "overdue", "status": "expect", "buy": "PU-2047, Business Bay Tower, студия 905", "part": "-", "payer": "Emirates Developments LLC", "sumText": "24 800,00 USD", "expected": "24 800,00 USD", "deltaText": "-", "doc": "-", "date": "05.12.2026"},
    "rcpt:PU-2047": {"code": "PU-2047", "exists": "0", "status": "wait", "delta": "match", "buy": "PU-2047, Business Bay Tower, студия 905", "part": "Часть 1", "payer": "Emirates Developments LLC", "sumText": "24 800,00 USD", "expected": "24 800,00 USD", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-1987": {"inv": "INV-2026-071", "invSt": "overdue", "debt": "1", "over": "1", "usd": 8600, "code": "PU-1987", "phase": "overdue", "status": "expect", "buy": "PU-1987, Jasmine Views, вилла 9", "part": "-", "payer": "Siam Estate Holding", "sumText": "8 600,00 USD", "expected": "8 600,00 USD", "deltaText": "-", "doc": "-", "date": "30.10.2026"},
    "rcpt:PU-1987": {"code": "PU-1987", "exists": "0", "status": "wait", "delta": "match", "buy": "PU-1987, Jasmine Views, вилла 9", "part": "Часть 1", "payer": "Siam Estate Holding", "sumText": "8 600,00 USD", "expected": "8 600,00 USD", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-1951": {"inv": "INV-2026-052", "invSt": "overdue", "debt": "1", "over": "1", "usd": 6200, "code": "PU-1951", "phase": "overdue", "status": "expect", "buy": "PU-1951, Marbella Heights, апартаменты 2A", "part": "-", "payer": "Costa Sol Partners SL", "sumText": "6 200,00 USD", "expected": "6 200,00 USD", "deltaText": "-", "doc": "-", "date": "01.10.2026"},
    "rcpt:PU-1951": {"code": "PU-1951", "exists": "0", "status": "wait", "delta": "match", "buy": "PU-1951, Marbella Heights, апартаменты 2A", "part": "Часть 1", "payer": "Costa Sol Partners SL", "sumText": "6 200,00 USD", "expected": "6 200,00 USD", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-1874": {"inv": "INV-2026-031", "invSt": "overdue", "debt": "1", "over": "1", "usd": 4150, "code": "PU-1874", "phase": "overdue", "status": "expect", "buy": "PU-1874, Aqua Residences, апартамент 2C", "part": "-", "payer": "Aqua Development", "sumText": "4 150,00 USD", "expected": "4 150,00 USD", "deltaText": "-", "doc": "-", "date": "20.08.2026"},
    "rcpt:PU-1874": {"code": "PU-1874", "exists": "0", "status": "wait", "delta": "match", "buy": "PU-1874, Aqua Residences, апартамент 2C", "part": "Часть 1", "payer": "Aqua Development", "sumText": "4 150,00 USD", "expected": "4 150,00 USD", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-2044": {"inv": "-", "invSt": "none", "debt": "0", "over": "0", "usd": 0, "code": "PU-2044", "app": "HB-30288", "phase": "nosum", "status": "expect", "buy": "PU-2044, Aqua Residences, апартамент 5B", "part": "-", "payer": "Aqua Development", "sumText": "не известна", "expected": "-", "deltaText": "-", "doc": "-", "date": "28.12.2026"},
    "rcpt:PU-2044": {"code": "PU-2044", "exists": "0", "status": "wait", "delta": "match", "buy": "PU-2044, Aqua Residences, апартамент 5B", "part": "Часть 1", "payer": "Aqua Development", "sumText": "4 200,00 USD", "expected": "4 200,00 USD", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-2040": {"inv": "INV-2026-118", "invSt": "issued", "debt": "1", "over": "0", "usd": 15910, "code": "PU-2040", "phase": "srv", "status": "expect", "buy": "PU-2040, Marbella Heights, вилла 7", "part": "-", "payer": "Costa Homes S.L.", "sumText": "15 200,00 EUR", "expected": "15 200,00 EUR", "deltaText": "-", "doc": "-", "date": "15.12.2026"},
    "rcpt:PU-2040": {"code": "PU-2040", "exists": "0", "status": "wait", "delta": "match", "buy": "PU-2040, Marbella Heights, вилла 7", "part": "Часть 1", "payer": "Costa Homes S.L.", "sumText": "15 200,00 EUR", "expected": "15 200,00 EUR", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:HB-30118": {"invSt": "none", "debt": "0", "over": "0", "usd": 0, "code": "HB-30118", "phase": "none", "status": "expect", "title": "HB-30118, Seaside Residences, апартамент 1204", "buy": "HB-30118, Seaside Residences, апартамент 1204", "part": "-", "payer": "Emirates Developments LLC", "sumText": "-", "expected": "-", "deltaText": "-", "doc": "-", "date": "-", "sum": "-", "due": "-", "event": "-"},
    "rcpt:HB-30118": {"code": "HB-30118", "exists": "0", "status": "wait", "delta": "match", "buy": "HB-30118, Seaside Residences, апартамент 1204", "part": "Часть 1", "payer": "Emirates Developments LLC", "sumText": "-", "expected": "-", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:HB-30331": {"invSt": "none", "debt": "0", "over": "0", "usd": 0, "code": "HB-30331", "phase": "none", "status": "expect", "title": "HB-30331, Marina Lantern, апартамент 1102", "buy": "HB-30331, Marina Lantern, апартамент 1102", "part": "-", "payer": "Emirates Developments LLC", "sumText": "-", "expected": "-", "deltaText": "-", "doc": "-", "date": "-", "sum": "-", "due": "-", "event": "-"},
    "rcpt:HB-30331": {"code": "HB-30331", "exists": "0", "status": "wait", "delta": "match", "buy": "HB-30331, Marina Lantern, апартамент 1102", "part": "Часть 1", "payer": "Emirates Developments LLC", "sumText": "-", "expected": "-", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:HB-30012": {"invSt": "none", "debt": "0", "over": "0", "usd": 0, "code": "HB-30012", "phase": "none", "status": "expect", "title": "HB-30012, Marbella Hills, апартамент 7A", "buy": "HB-30012, Marbella Hills, апартамент 7A", "part": "-", "payer": "Costa Sol Partners SL", "sumText": "-", "expected": "-", "deltaText": "-", "doc": "-", "date": "-", "sum": "-", "due": "-", "event": "-"},
    "rcpt:HB-30012": {"code": "HB-30012", "exists": "0", "status": "wait", "delta": "match", "buy": "HB-30012, Marbella Hills, апартамент 7A", "part": "Часть 1", "payer": "Costa Sol Partners SL", "sumText": "-", "expected": "-", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-NEW": {"invSt": "none", "debt": "0", "over": "0", "usd": 0, "code": "PU-2054", "exists": "0", "phase": "await", "status": "expect", "title": "Новое ожидание", "buy": "Новое ожидание", "part": "-", "payer": "-", "sumText": "-", "expected": "-", "deltaText": "-", "doc": "-", "date": "-", "sum": "-", "due": "-", "event": "-"},
    "rcpt:PU-NEWX": {"code": "PU-2053", "exists": "0", "status": "wait", "delta": "match", "buy": "Новое ожидание", "part": "Часть 1", "payer": "-", "sumText": "-", "expected": "-", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "batch:usd-2026-12-A": {"builtBy": "Финансист Р.", "status": "built", "currency": "USD", "recipients": 14, "total_usd": 48250, "rows": 39, "approvedAt": "ещё нет", "approvedBy": "-", "comp": "", "totalText": "48 250", "fp": "a91f 3c7d 0be2 58aa 77d1", "addedText": "", "changed": "-", "resigned": "0"},
    "batch:aed-2026-12-A": {"builtBy": "Финансист Р.", "exists": "0", "status": "built", "currency": "AED", "recipients": 5, "total": 31000},
    "sess:stepup": {"ok": "0"},
    "binstr:i1": {"status": "wait", "amount": "7 400,00 USD", "tries": 0, "doneAt": "-"},
    "binstr:i2": {"status": "wait", "amount": "5 200,00 USD", "tries": 0, "doneAt": "-"},
    "preq:r1": {"account": "IBAN KZ00 0000 0000 0000 4821, Example Bank Kazakhstan", "partner": "Ирина С.", "code": "4F7A-0201", "amount": "7 400,00 USD", "cur": "USD", "usd": 7400, "filed": "12.12.2026, 09:42", "status": "new", "reason": "-", "decided": "-"},
    "preq:r2": {"account": "IBAN AE00 0000 0000 0000 0188, Emirates Example Bank", "partner": "Марат А.", "code": "4F7A-0188", "amount": "5 200,00 USD", "cur": "USD", "usd": 5200, "filed": "11.12.2026, 17:05", "status": "new", "reason": "-", "decided": "-"},
    "preq:r3": {"account": "счёт 000-0-00175-0, Example Bank Thailand", "partner": "Ольга К.", "code": "4F7A-0175", "amount": "148 000,00 THB", "cur": "THB", "usd": 4100, "filed": "10.12.2026, 11:20", "status": "new", "reason": "-", "decided": "-"},
    "preq:r4": {"dup": "1", "idok": "1", "dupText": "Уже есть выплата от 11.12.2026: PI-77120, USD", "account": "IBAN AE00 0000 0000 0000 0162, Emirates Example Bank", "partner": "Денис О.", "code": "4F7A-0162", "amount": "3 850,00 USD", "cur": "USD", "usd": 3850, "filed": "09.12.2026, 14:12", "status": "work", "reason": "-", "decided": "-"},
    "preq:r5": {"idok": "0", "account": "IBAN KZ00 0000 0000 0000 0149, Example Bank Kazakhstan", "partner": "Сергей К.", "code": "4F7A-0149", "amount": "1 500,00 USD", "cur": "USD", "usd": 1500, "filed": "08.12.2026, 10:31", "status": "work", "reason": "-", "decided": "-"},
    "preq:r6": {"partner": "Анна П.", "code": "4F7A-0131", "amount": "2 100,00 EUR", "cur": "EUR", "usd": 2300, "filed": "05.12.2026, 12:00", "status": "done", "reason": "-", "decided": "08.12.2026, 15:30"},
    "preq:r7": {"partner": "Илья В.", "code": "4F7A-0117", "amount": "900,00 USD", "cur": "USD", "usd": 900, "filed": "03.12.2026, 16:48", "status": "rejected", "reason": "Не подтверждена личность. Подтвердите её в карточке и подайте заявку снова.", "decided": "04.12.2026, 11:02"},
    "preq:r8": {"partner": "Партнёр без имени", "code": "4F7A-0098", "amount": "600,00 AED", "cur": "AED", "usd": 163, "filed": "28.11.2026, 09:15", "status": "done", "reason": "-", "decided": "30.11.2026, 10:20"},
    "preq:r9": {"partner": "Алексей Р.", "code": "4F7A-0090", "amount": "1 200,00 USD", "cur": "USD", "usd": 1200, "filed": "26.11.2026, 10:05", "status": "done", "reason": "-", "decided": "27.11.2026, 12:10"},
    "preq:r10": {"partner": "Мария Т.", "code": "4F7A-0086", "amount": "2 450,00 USD", "cur": "USD", "usd": 2450, "filed": "25.11.2026, 15:40", "status": "done", "reason": "-", "decided": "26.11.2026, 11:00"},
    "preq:r11": {"partner": "Игорь Н.", "code": "4F7A-0081", "amount": "31 000,00 THB", "cur": "THB", "usd": 880, "filed": "24.11.2026, 09:12", "status": "done", "reason": "-", "decided": "25.11.2026, 16:30"},
    "preq:r12": {"partner": "Светлана Д.", "code": "4F7A-0077", "amount": "1 750,00 EUR", "cur": "EUR", "usd": 1870, "filed": "22.11.2026, 13:25", "status": "done", "reason": "-", "decided": "24.11.2026, 10:15"},
    "preq:r13": {"partner": "Павел Г.", "code": "4F7A-0072", "amount": "4 100,00 USD", "cur": "USD", "usd": 4100, "filed": "21.11.2026, 11:08", "status": "done", "reason": "-", "decided": "23.11.2026, 14:45"},
    "preq:r14": {"partner": "Екатерина Л.", "code": "4F7A-0068", "amount": "700,00 USD", "cur": "USD", "usd": 700, "filed": "19.11.2026, 17:30", "status": "done", "reason": "-", "decided": "20.11.2026, 09:50"},
    "preq:r15": {"partner": "Тимур Б.", "code": "4F7A-0063", "amount": "2 900,00 AED", "cur": "AED", "usd": 790, "filed": "18.11.2026, 12:02", "status": "done", "reason": "-", "decided": "19.11.2026, 15:20"},
    "preq:r16": {"partner": "Наталья Ш.", "code": "4F7A-0059", "amount": "1 050,00 USD", "cur": "USD", "usd": 1050, "filed": "15.11.2026, 10:44", "status": "done", "reason": "-", "decided": "17.11.2026, 11:35"},
    "preq:r17": {"partner": "Георгий М.", "code": "4F7A-0054", "amount": "3 300,00 USD", "cur": "USD", "usd": 3300, "filed": "13.11.2026, 16:15", "status": "done", "reason": "-", "decided": "14.11.2026, 12:40"},
    "preq:r18": {"partner": "Дарья Ф.", "code": "4F7A-0049", "amount": "950,00 EUR", "cur": "EUR", "usd": 1015, "filed": "11.11.2026, 09:58", "status": "done", "reason": "-", "decided": "12.11.2026, 10:05"},
    "preq:r19": {"partner": "Руслан К.", "code": "4F7A-0044", "amount": "5 600,00 USD", "cur": "USD", "usd": 5600, "filed": "09.11.2026, 14:20", "status": "done", "reason": "-", "decided": "11.11.2026, 13:55"},
    "preq:r20": {"partner": "Оксана В.", "code": "4F7A-0040", "amount": "1 300,00 USD", "cur": "USD", "usd": 1300, "filed": "06.11.2026, 11:30", "status": "done", "reason": "-", "decided": "07.11.2026, 16:00"},
    "preq:r21": {"partner": "Виктор С.", "code": "4F7A-0036", "amount": "800,00 USD", "cur": "USD", "usd": 800, "filed": "04.11.2026, 15:05", "status": "rejected", "reason": "Данные для выплаты не совпали с карточкой партнёра. Исправьте реквизиты и подайте заявку снова.", "decided": "05.11.2026, 09:30"},
    "sdisp:sd1": {"status": "open", "share": "43,75%", "card": "co_8f2a41", "side": "Агент, Ирина С.", "filed": "08.12.2026, 14:05", "due": "15.12.2026", "held": 3, "claims": 2, "outcome": "-", "claimTitle": "-", "claimNote": "-"},
    "sdisp:sd2": {"status": "open", "share": "35%", "card": "co_71c0d9", "side": "Локальный партнёр, Emirates Homes LLC", "filed": "04.12.2026, 09:40", "due": "12.12.2026", "held": 1, "claims": 1, "outcome": "-"},
    "sdisp:sd3": {"status": "open", "share": "50%", "card": "co_3b9e57", "side": "Сотрудник платформы", "filed": "10.12.2026, 10:00", "due": "17.12.2026", "held": 2, "claims": 1, "outcome": "-", "claimTitle": "Решение сотрудника записано с неверным шагом", "claimNote": "Подавший считает верной долю 45%; платформа проверила: нужен разбор человеком"},
    "sdisp:sd4": {"exists": "0", "status": "open", "share": "40%", "card": "co_5d1c88", "side": "Агент, Марат А.", "filed": "Сегодня", "due": "через 7 дней", "held": 0, "claims": 1, "outcome": "-", "claimTitle": "Доля посчитана без учёта второго участника", "claimNote": "Подавший считает верной долю 45%; платформа проверила: нужен разбор человеком"},
    "catq:c1": {"status": "pending", "closer": "emirates", "outcome": "-"},
    "catq:c2": {"status": "pending", "closer": "siam", "outcome": "-"},
    "csd:d1": {"status": "open", "outcome": "-", "partner": "Emirates Homes LLC", "reason": "Теплота клиента", "ask": "Проект, горячий: доля агента 55%", "cardApp": "HB-30141", "cardRef": "app:HB-30141", "desc": "Клиент назвал бюджет и срок и назначил показ, категория должна быть горячей."},
    "csd:d2": {"status": "open", "outcome": "-", "partner": "Siam Estate Co.", "reason": "Не мой клиент", "ask": "-", "cardApp": "HB-30142", "cardRef": "app:HB-30142", "desc": "Клиент не мой, по нему работал другой агент: прошу снять с меня категорию."},
    "rcl:r6": {"appEnt": "app:HB-30141", "was": "2 400 USD", "now": "3 300 USD", "status": "wait", "delta": 900, "note": "", "reason": "-", "app": "HB-30141"},
    "rcl:r5": {"appEnt": "app:HB-30142", "was": "1 050 USD", "now": "1 400 USD", "status": "wait", "delta": 350, "note": "", "reason": "-", "app": "HB-30142"},
    "rcl:r4": {"appEnt": "app:HB-30088", "was": "4 960 USD", "now": "6 820 USD", "status": "wait", "delta": 1860, "note": "", "reason": "-", "app": "HB-30088"},
    "rcl:r3": {"status": "approved", "delta": 300, "note": "", "reason": "-", "app": "HB-30150"},
    "rcl:r2": {"status": "rejected", "delta": -500, "note": "", "reason": "тип сменили по ошибке", "app": "HB-30160"},
    "rcl:r1": {"status": "approved", "delta": 600, "note": "", "reason": "-", "app": "HB-30152"},
    "ptid:pt_30418": {"status": "not-confirmed", "method": "-"},
    "ptrej:all": {"hidden": 0},
    "app:HB-30141": {"moneyNote": "-"},
    "app:HB-30142": {"moneyNote": "-", "share": "30"},
    "app:HB-30143": {"moneyNote": "-"},
    "app:HB-30150": {"moneyNote": "-"},
    "app:HB-30088": {"moneyNote": "-"},
    "app:HB-30160": {"moneyNote": "-"},
    "app:HB-30152": {"moneyNote": "-"},
    "payee:PT-1042": {"acct": "IBAN AE00 0000 0000 0000 0000 000", "review": "pending", "record": "active", "flagId": 1, "flagDup": 1, "basis": "-", "name": "Emirates Homes LLC (PT-1042)", "corridor": "ОАЭ", "channel": "через лицензированного брокера", "cur": "AED", "changed": "затронуты имя, банк или страна: нужна повторная сверка личности", "holder": "Emirates Homes LLC", "bank": "Emirates Example Bank", "country": "AE"},
    "payee:AG-2210": {"acct": "IBAN KZ00 0000 0000 0000 4821", "review": "pending", "record": "active", "flagId": 0, "flagDup": 0, "basis": "-", "name": "Ирина Соколова (AG-2210)", "corridor": "Казахстан", "channel": "прямая выплата", "cur": "USD", "changed": "сменился только счёт в том же банке", "holder": "Irina Sokolova", "bank": "Example Bank Kazakhstan", "country": "KZ"},
    "payee:PT-1077": {"acct": "счёт 000-0-00000-0", "review": "pending", "record": "held", "flagId": 1, "flagDup": 0, "basis": "-", "name": "Siam Estate Co. (PT-1077)", "corridor": "Таиланд", "channel": "через шлюз", "cur": "THB", "changed": "первое заведение", "holder": "Siam Estate Co. Ltd", "bank": "Example Bank Thailand", "country": "TH"},
    "fx:snapshot": {"quoteAt": "12.12, 09:00", "ageText": "0,4 ч из 6 допустимых"}
  }
};
/* Дебиторка: демо-«сейчас» 14.12.2026. Возраст долга считается от срока инвойса; сотрудник, адрес плательщика и напоминания - по инвойсу. */
var NOW = Date.UTC(2026, 11, 14);
var INV = {
  "PU-2050": ["Финансист Е.", "billing@emirates-dev.example.com", "-"],
  "PU-2047": ["Финансист Е.", "billing@emirates-dev.example.com", "07.12.2026, письмо"],
  "PU-2040": ["Финансист Р.", "finance@costahomes.example.com", "-"],
  "PU-2032": ["Финансист Е.", "accounts@siam-estate.example.com", "-"],
  "PU-2044": ["Финансист Е.", "accounts@aqua-development.example.com", "-"],
  "PU-1987": ["Финансист Р.", "accounts@siam-estate.example.com", "12.11.2026, письмо; 27.11.2026, звонок"],
  "PU-1951": ["Финансист Р.", "finance@costasol.example.com", "20.10.2026, письмо; 16.11.2026, письмо"],
  "PU-1874": ["Финансист Е.", "billing@aqua-dev.example.com", "03.09.2026, письмо; 05.10.2026, письмо; 20.11.2026, звонок"]
};
Object.keys(INV).forEach(function (code) {
  var e = DATA.seed["rexp:" + code], p = e.date.split("."), days = Math.round((NOW - Date.UTC(+p[2], p[1] - 1, +p[0])) / 864e5);
  e.collector = INV[code][0]; e.email = INV[code][1]; e.remHist = INV[code][2];
  e.lastRem = INV[code][2] === "-" ? "не было" : INV[code][2].split("; ").pop();
  e.expDate = e.date; e.expWhy = "-";
  e.days = String(e.debt === "1" && days > 0 ? days : 0);
  e.age = e.debt !== "1" ? "-" : days <= 0 ? "cur" : days <= 30 ? "d30" : days <= 60 ? "d60" : days <= 90 ? "d90" : "d90p";
  e.ageText = e.age === "-" ? "долга нет" : days <= 0 ? "не наступил срок" : "просрочен, " + days + " дн.";
  if (e.debt === "1" && days > 0) { e.phase = "overdue"; e.over = "1"; e.invSt = "overdue"; }
});
/* Числа записей поступлений: сверка при подтверждении идёт с ними. outTol - расхождение вне допуска (текст разницы). */
var S = DATA.seed;
function num(t) { var m = /^\s*([\d\s\u00a0]+(?:,\d+)?)\s*([A-Z]{3})/.exec(t || ""); return m ? [String(parseFloat(m[1].replace(/[\s\u00a0]/g, "").replace(",", "."))), m[2]] : ["", ""]; }
S["rcpt:PU-2038"].outTol = "недоплата 1 500,00 USD";
[["PU-2050", "HB-30202"], ["PU-2047", "HB-29850"], ["PU-2040", "HB-30144"]].forEach(function (x) { S["rexp:" + x[0]].app = x[1]; });
S["rexp:PU-2032"].app = "HB-30088";
Object.keys(S).forEach(function (k) {
  if (k.indexOf("rcpt:") !== 0) return;
  var r = S[k], e = S["rexp:" + k.slice(5)], n = num(r.sumText);
  if (e && r.exists === "0") {
    r.from = k.slice(5); r.inv = e.inv || "-"; r.due = e.date; n = num(e.sumText);
    if (!n[1]) r.sumText = "-";
  }
  r.sumNum = n[0]; r.cur = n[1] || "AED";
});
/* Подтверждённые поступления (с них посчитаны доли и вознаграждения) */
function done(code, o) { S["rcpt:" + code] = Object.assign({ code: code, status: "confirmed", delta: "match", part: "Часть 1", deltaText: "нет", confirmed: "1" }, o); }
done("PU-1802", { app: "HB-29760", buy: "PU-1802, HB-29760, Juniper Row, юнит 514", payer: "Emirates Developments LLC", sumText: "8 100,00 USD", doc: "PP-882410", date: "05.11.2026", confirmedAt: "09.11.2026", confirmedBy: "Финансист Е." });
done("PU-1896", { app: "HB-30244", buy: "PU-1896, HB-30244, Siam Beach Residences, кондо 7", payer: "Siam Estate Holding", sumText: "3 600,00 USD", doc: "PP-883102", date: "26.11.2026", confirmedAt: "27.11.2026", confirmedBy: "Финансист Р." });
done("PU-2032", { app: "HB-30088", buy: "PU-2032, Jasmine Views, вилла 7", payer: "Siam Estate Holding", sumText: "12 400,00 USD", doc: "PP-883871", date: "10.12.2026", confirmedAt: "10.12.2026", confirmedBy: "Финансист Е." });
done("PU-2039", { app: "HB-29760", buy: "PU-2039, HB-29760, Juniper Row, юнит 514", part: "Часть 2", payer: "Emirates Developments LLC", sumText: "4 200,00 USD", doc: "PP-884050", date: "11.12.2026", confirmedAt: "11.12.2026", confirmedBy: "Финансист Е." });
/* Начисления долей по поступлениям (вымышленные суммы): появляются после подтверждения поступления */
var ACR = {
  "PU-2041": [["Ирина Соколова", "Агент", 4576], ["Emirates Homes LLC", "Локальный партнёр", 2288]],
  "PU-2038": [["Марат Алиев", "Агент", 11400], ["Emirates Homes LLC", "Локальный партнёр", 5700]],
  "PU-2036": [["Ольга Ким", "Агент", 6800], ["Siam Estate Co.", "Локальный партнёр", 3400]],
  "PU-2033": [["Денис Орлов", "Агент", 8120], ["Costa Sol Partners", "Локальный партнёр", 4060]],
  "PU-2050": [["Марат Алиев", "Агент", 12600], ["Emirates Homes LLC", "Локальный партнёр", 6300]],
  "PU-2047": [["Ирина Соколова", "Агент", 9920], ["Emirates Homes LLC", "Локальный партнёр", 4960]],
  "PU-1987": [["Ольга Ким", "Агент", 3440], ["Siam Estate Co.", "Локальный партнёр", 1720]],
  "PU-1951": [["Денис Орлов", "Агент", 2480], ["Costa Sol Partners", "Локальный партнёр", 1240]],
  "PU-1874": [["Сергей Климов", "Агент", 1660], ["Emirates Homes LLC", "Локальный партнёр", 830]],
  "PU-2040": [["Марат Алиев", "Агент", 6364], ["Costa Homes", "Локальный партнёр", 3182]],
  "PU-2044": [["Tavrel Media", "Медиапартнёр", 1240]],
  "PU-2032": [["Ольга Ким", "Агент", 4960], ["Siam Estate Co.", "Локальный партнёр", 2480]],
  "PU-1802": [["Tavrel Media", "Медиапартнёр", 2700]],
  "PU-1896": [["Tavrel Media", "Медиапартнёр", 1100]],
  "PU-2039": [["Tavrel Media", "Медиапартнёр", 1240]]
};
Object.keys(ACR).forEach(function (code) {
  var r = S["rcpt:" + code], was = r && r.status === "confirmed";
  if (r) r.acrN = String(ACR[code].length);
  ACR[code].forEach(function (a, i) {
    S["acr:" + code + "-" + i] = { rcpt: "rcpt:" + code, code: code, who: a[0], role: a[1], sumText: String(a[2]).replace(/\B(?=(\d{3})+$)/g, " ") + " USD", usd: a[2], exists: was ? "1" : "0" };
  });
});
/* Закрытые покупки без записи о комиссии (стоят в «Без ожидания»); остальные закрытые в демо уже имеют поступления или ожидание */
[["HB-30152", "Jasmine Views, вилла 11", "05.12.2026"], ["HB-29004", "Siam Beach Residences, кондо 2", "18.11.2026"], ["HB-29902", "Bosphorus Gate, квартира 14", "30.11.2026"], ["58490", "Seaside Residences, апартамент 807", "07.12.2026"]].forEach(function (x) {
  S["rexp:" + x[0]] = { code: x[0], phase: "none", status: "expect", invSt: "none", debt: "0", over: "0", usd: 0, auto: "1", buy: x[0] + ", " + x[1], title: x[0] + ", " + x[1], prj: x[1], closed: x[2], app: x[0], payer: "-", sumText: "-", expected: "-", deltaText: "-", doc: "-", date: "-", sum: "-", due: "-", event: "-" };
});
/* Медиапартнёры: деньги только из подтверждённых поступлений; задачи и суммы считаются из самих выплат */
[["po1", 1240], ["po2", 1100], ["po3", 2700], ["new", 1240]].forEach(function (x) { S["mppo:" + x[0]] = { usd: x[1] }; });
S["mp:tavrel"] = { toApprove: "1240", toApproveText: "1 240 USD", approveN: "1", openPlan: "1" };
["HB-30118", "HB-30331", "HB-30012"].forEach(function (c) { if (S["rexp:" + c]) S["rexp:" + c].app = c; });
HBLiveDefine(DATA);
/* Закрыли покупку - финансист начинает ждать комиссию; подтвердили поступление - долг гасится и появляются начисления долей */
var KNOWN = { "HB-30244": 1, "HB-29760": 1, "HB-30088": 1 };
Object.keys(S).forEach(function (k) { if (k.indexOf("rexp:") === 0 && S[k].app) KNOWN[S[k].app] = 1; });
function role() { try { return localStorage.getItem("hbmock-role" + (sessionStorage.getItem("hb-ns") || "")) || "admin"; } catch (e) { return "admin"; } }
function sync(ent) {
  var L = window.HBLive; if (!L) return;
  var g = L.get, set = function (e, o) { Object.keys(o).forEach(function (f) { if (g(e, f) !== String(o[f])) L.set(e, f, o[f]); }); };
  if (/^mppo:/.test(ent)) {
    var n = 0, sum = 0;
    ["po1", "new"].forEach(function (i) { var e = "mppo:" + i; if (g(e, "exists") !== "0" && g(e, "status") === "plan") { n++; sum += +g(e, "usd"); } });
    set("mp:tavrel", { approveN: n, toApprove: sum, toApproveText: String(sum).replace(/\B(?=(\d{3})+$)/g, " ") + " USD",
      openPlan: g("mppo:po1", "status") !== "cancelled" || (g("mppo:new", "exists") === "1" && g("mppo:new", "status") !== "cancelled") ? "1" : "0" });
    return;
  }
  if (/^(app|prj):/.test(ent)) {
    var code = ent.slice(4);
    if (KNOWN[code]) return;
    var won = g(ent, "status") === "won" || g(ent, "step") === "won", x = "rexp:" + code;
    if (!won) { if (g(x, "dyn") === "1" && g(x, "phase") !== "received") set(x, { exists: "0" }); return; }
    if (g(x, "phase") === "received") return; /* поступление уже подтверждено: ожидание не возвращаем */
    var prj = g(ent, "projectName") || g(ent, "project"), dev = g(ent, "developer");
    if (!prj) {
      /* проект берём из покупки: дочерняя заявка проекта, где он записан как «застройщик · проект» */
      Object.keys(window.HBLIVE_DATA.seed).some(function (k) {
        if (k.indexOf("prj:") !== 0 || g(k, "parent") !== ent || g(k, "exists") === "0") return false;
        var p = String(g(k, "country")).split(" · ");
        if (p.length < 2) return false;
        prj = p[1]; if (!dev || dev === "-" || dev === "нет") dev = p[0];
        return true;
      });
    }
    if (!prj) prj = "проект не записан в заявке";
    if (!dev || dev === "нет" || dev === "-") dev = "Застройщик не записан в заявке";
    var buy = code + ", " + prj;
    /* dyn ставим последним: строка списка строится по нему и должна уже знать номер */
    set(x, { code: code, app: code, buy: buy, title: buy, payer: dev, phase: "nosum", status: "expect", invSt: "none", inv: "-", debt: "0", over: "0", usd: 0, sumText: "не известна", expected: "-", exists: "1", dyn: "1" });
    /* заведённый черновик (есть документ) не перетираем: в нём сумма, с которой идёт сверка */
    if (!g("rcpt:" + code, "doc")) set("rcpt:" + code, { code: code, from: code, buy: buy, payer: dev, part: "Часть 1", sumText: "-", sumNum: "", cur: "AED", inv: "-", due: "-", dyn: "1" });
    else set("rcpt:" + code, { code: code, from: code, buy: buy, dyn: "1" });
    if (g("rcpt:" + code, "status") !== "confirmed") set("rcpt:" + code, { exists: g("rcpt:" + code, "doc") ? "1" : "0" });
  } else if (/^rcpt:/.test(ent)) {
    var from = g(ent, "from"), e = from ? "rexp:" + from : "";
    if (g(ent, "status") === "confirmed") {
      if (g(ent, "confirmed") === "1") return;
      set(ent, { confirmed: "1", confirmedAt: "14.12.2026", confirmedBy: (window.HBLIVE_DATA.people || {})[role()] || "Финансист" });
      if (e) set(e, { phase: "received", debt: "0", over: "0", invSt: "paid", check: "0" });
      var i = 0; while (g("acr:" + ent.slice(5) + "-" + i, "code")) { set("acr:" + ent.slice(5) + "-" + i, { exists: "1", fresh: "1" }); i++; }
    } else if (e && g(ent, "exists") === "1" && g(e, "check") !== "1" && g(e, "phase") !== "received") set(e, { check: "1" });
  }
}
document.addEventListener("hb-ent-changed", function (ev) { var ent = ev.detail; queueMicrotask(function () { sync(ent); }); });
document.addEventListener("hb-live-ready", function () {
  Object.keys(window.HBLive._t.store().fields).forEach(sync);
});
})();
/* Состав партии: сумма, число, отпечаток и «что добавили после сборки» считаются из заявок в партии; изменение состава снимает подпись */
(function () {
var BATCH = "batch:usd-2026-12-A", BASE_N = 14, BASE_SUM = 48250, BASE_FP = "a91f 3c7d 0be2 58aa 77d1";
function space(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, " "); }
function hash(str) { var out = [], h = 2166136261; for (var k = 0; k < 5; k++) { for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i) + k; h = Math.imul(h, 16777619) >>> 0; } out.push(("000" + (h & 0xffff).toString(16)).slice(-4)); } return out.join(" "); }
function added() {
  var L = window.HBLive;
  return Object.keys(window.HBLIVE_DATA.seed).filter(function (e) { return /^preq:/.test(e) && /^(inbatch|paid)$/.test(L.get(e, "status")); });
}
function sync() {
  var L = window.HBLive, list = added(), key = list.join(","), was = String(L.get(BATCH, "comp") || "");
  if (key === was) return;
  var sum = BASE_SUM, names = list.map(function (e) { sum += +L.get(e, "usd"); return L.get(e, "partner") + ", " + space(+L.get(e, "usd")) + " USD"; });
  var who = (window.HBLIVE_DATA.people || {})[localStorage.getItem("hbmock-role") || "fin"] || "Финансист";
  var v = { comp: key, recipients: BASE_N + list.length, total_usd: sum, totalText: space(sum), fp: list.length ? hash(key) : BASE_FP,
    addedText: list.length ? "Добавлено после сборки: " + list.length + ". " + names.join("; ") : "", changed: "Состав менял: " + who + ", 14.12.2026, 12:00" };
  if (L.get(BATCH, "status") === "approved") { v.status = "built"; v.approvedAt = "ещё нет"; v.approvedBy = "-"; v.resigned = "1"; }
  Object.keys(v).forEach(function (f) { L.set(BATCH, f, String(v[f])); });
}
window.HBBatch = { added: added, sync: sync };
document.addEventListener("hb-ent-changed", function (ev) {
  if (/^preq:/.test(ev.detail)) queueMicrotask(sync);
  if (ev.detail === BATCH && window.HBLive.get(BATCH, "status") === "approved" && window.HBLive.get(BATCH, "resigned") === "1") window.HBLive.set(BATCH, "resigned", "0");
});
document.addEventListener("hb-live-ready", sync);
})();
/* Прогноз комиссии (страница 21). Вероятности этапов и пороги без движения - демо. Комиссия по сделкам без инвойса - оценка 4% цены в USD.
   rexp: сумма и ожидаемая дата берутся из инвойса на странице 53; iso - ожидаемая дата инвойса по сделке без инвойса. */
window.HB_FORECAST = {
  now: "2026-12-14",
  stages: { booking: ["Бронь", 40, 7], spa: ["Договор покупки (SPA)", 65, 14], fee: ["Взнос внесён, инвойс не выставлен", 80, 10], inv: ["Инвойс выставлен", 95, 14], late: ["Инвойс просрочен", 80, 7] },
  deals: [
    { id: "HB-30202", who: "Платон Данилов", rexp: "PU-2050", moved: "2026-12-05" },
    { id: "HB-29850", who: "Григорий Лебедев", rexp: "PU-2047", moved: "2026-11-14" },
    { id: "HB-30144", who: "Екатерина Мартынова", rexp: "PU-2040", moved: "2026-12-10" },
    { id: "PU-1987", who: "Jasmine Views, вилла 9", rexp: "PU-1987", moved: "2026-11-27" },
    { id: "PU-1951", who: "Marbella Heights, апартаменты 2A", rexp: "PU-1951", moved: "2026-11-16" },
    { id: "PU-1874", who: "Aqua Residences, апартамент 2C", rexp: "PU-1874", moved: "2026-11-20" },
    { id: "HB-29977", who: "Вадим Кузнецов", stage: "spa", usd: 17600, iso: "2027-02-15", moved: "2026-11-20" },
    { id: "HB-29702", who: "Диана Романова", stage: "spa", usd: 12400, iso: "2027-01-20", moved: "2026-11-02" },
    { id: "HB-30199", who: "Николай Громов", stage: "booking", usd: 27000, iso: "2027-01-31", moved: "2026-12-03" },
    { id: "HB-30310", who: "Клиент скрыт", stage: "booking", usd: 22600, iso: "2027-02-10", moved: "2026-12-09" },
    { id: "HB-30153", who: "Татьяна Белова", stage: "booking", usd: 9000, iso: "2027-01-25", moved: "2026-12-10" },
    { id: "HB-30201", who: "Станислав Ким", stage: "booking", usd: 17600, iso: "2027-02-20", moved: "2026-12-11" }
  ]
};
/* Подписи тега брони и договора по-русски (значения остаются как в учёте). */
HBLiveDefine({ types: { bk: { fields: { tag: { values: {"Agreed to Paid Booking": {"label": "Согласен на платную бронь"}, "Booking Agreement Signed": {"label": "Бронь подписана"}, "Booking Payment Completed": {"label": "Платёж за бронь получен"}, "SPA (Main Agreement)": {"label": "Основной договор покупки (SPA)"}, "SPA Payment": {"label": "Оплата по договору покупки"}} } } } } });
