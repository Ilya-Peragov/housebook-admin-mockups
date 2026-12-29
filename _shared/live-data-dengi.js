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
    "rexp:PU-2044": {"inv": "INV-2026-121", "invSt": "paid", "debt": "0", "over": "0", "usd": 4200, "code": "PU-2044", "phase": "received", "status": "expect", "buy": "PU-2044, Aqua Residences, апартамент 5B", "part": "-", "payer": "Aqua Development", "sumText": "4 200,00 USD", "expected": "4 200,00 USD", "deltaText": "-", "doc": "-", "date": "11.12.2026"},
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
    "batch:usd-2026-12-A": {"builtBy": "Финансист Р.", "status": "built", "currency": "USD", "recipients": 14, "total_usd": 48250, "rows": 39, "approvedAt": "ещё нет", "approvedBy": "-"},
    "batch:aed-2026-12-A": {"builtBy": "Финансист Р.", "exists": "0", "status": "built", "currency": "AED", "recipients": 5, "total": 31000},
    "sess:stepup": {"ok": "0"},
    "binstr:i1": {"status": "wait", "tries": 0, "doneAt": "-"},
    "binstr:i2": {"status": "wait", "tries": 0, "doneAt": "-"},
    "preq:r1": {"account": "IBAN KZ00 0000 0000 0000 4821, Example Bank Kazakhstan", "partner": "Ирина С.", "code": "4F7A-0201", "amount": "7 400,00 USD", "cur": "USD", "usd": 7400, "filed": "12.12.2026, 09:42", "status": "new", "reason": "-", "decided": "-"},
    "preq:r2": {"account": "IBAN AE00 0000 0000 0000 0188, Emirates Example Bank", "partner": "Марат А.", "code": "4F7A-0188", "amount": "5 200,00 USD", "cur": "USD", "usd": 5200, "filed": "11.12.2026, 17:05", "status": "new", "reason": "-", "decided": "-"},
    "preq:r3": {"account": "счёт 000-0-00175-0, Example Bank Thailand", "partner": "Ольга К.", "code": "4F7A-0175", "amount": "148 000,00 THB", "cur": "THB", "usd": 4100, "filed": "10.12.2026, 11:20", "status": "new", "reason": "-", "decided": "-"},
    "preq:r4": {"account": "IBAN AE00 0000 0000 0000 0162, Emirates Example Bank", "partner": "Денис О.", "code": "4F7A-0162", "amount": "3 850,00 USD", "cur": "USD", "usd": 3850, "filed": "09.12.2026, 14:12", "status": "work", "reason": "-", "decided": "-"},
    "preq:r5": {"account": "IBAN KZ00 0000 0000 0000 0149, Example Bank Kazakhstan", "partner": "Сергей К.", "code": "4F7A-0149", "amount": "1 500,00 USD", "cur": "USD", "usd": 1500, "filed": "08.12.2026, 10:31", "status": "work", "reason": "-", "decided": "-"},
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
    "rcl:r6": {"status": "wait", "delta": 900, "note": "", "reason": "-", "app": "HB-30141"},
    "rcl:r5": {"status": "wait", "delta": 350, "note": "", "reason": "-", "app": "HB-30142"},
    "rcl:r4": {"status": "wait", "delta": 1860, "note": "", "reason": "-", "app": "HB-30088"},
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
HBLiveDefine(DATA);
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
