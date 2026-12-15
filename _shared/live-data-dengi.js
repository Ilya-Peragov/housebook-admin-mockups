/* Данные демо раздела Деньги: HBLiveDefine({types, seed}). Загружается из mock.js после live-data.js (список HBLIVE_FILES), только в режиме «Обычная админка».
   Страницы 53-59. Канон: партия выплат и ключ - страница 54 (batch:usd-2026-12-A), курсы - страница 59 (fx:snapshot), получатели - страница 58. */
HBLiveDefine({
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
              "label": "просрочено на 7 дней",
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
    "rcpt:PU-2041": {"code": "PU-2041", "status": "wait", "delta": "match", "buy": "PU-2041, Park Ridge, юнит 1204", "part": "Часть 1 из 2", "payer": "Emirates Developments LLC", "sumText": "42 000,00 AED (около 11 440 USD)", "expected": "11 440 USD", "deltaText": "нет", "doc": "PP-884120", "date": "11.12.2026"},
    "rcpt:PU-2038": {"code": "PU-2038", "status": "wait", "delta": "under", "buy": "PU-2038, Marina Bay Towers, юнит 807", "part": "Часть 1 из 1", "payer": "Gulf Prime Development", "sumText": "28 500,00 USD", "expected": "30 000,00 USD", "deltaText": "-1 500,00 USD, вне допуска", "doc": "PP-884077", "date": "10.12.2026"},
    "rcpt:PU-2036": {"code": "PU-2036", "status": "fxwait", "delta": "unknown", "buy": "PU-2036, Siam Beach Residences, вилла 12", "part": "Часть 2 из 2", "payer": "Siam Estate Holding", "sumText": "610 000,00 THB (курс не записан)", "expected": "нельзя оценить", "deltaText": "нельзя оценить, курсовая разница", "doc": "PP-883990", "date": "09.12.2026"},
    "rcpt:PU-2033": {"code": "PU-2033", "status": "wait", "delta": "over", "buy": "PU-2033, Costa Sol Gardens, апартаменты 3B", "part": "Часть 1 из 3", "payer": "Costa Sol Partners SL", "sumText": "19 400,00 EUR (около 20 300 USD)", "expected": "19 000,00 EUR", "deltaText": "+400,00 EUR, в допуске", "doc": "PP-883915", "date": "08.12.2026"},
    "rcpt:PU-new": {"code": "PU-2052", "exists": "0", "status": "wait", "delta": "match", "buy": "Новая покупка", "part": "Часть 1", "payer": "-", "sumText": "-", "expected": "-", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-2050": {"code": "PU-2050", "phase": "ontime", "status": "expect", "buy": "PU-2050, Dubai Hills Estate, юнит 22", "part": "-", "payer": "Emirates Developments LLC", "sumText": "31 500,00 USD", "expected": "31 500,00 USD", "deltaText": "-", "doc": "-", "date": "20.12.2026"},
    "rcpt:PU-2050": {"code": "PU-2050", "exists": "0", "status": "wait", "delta": "match", "buy": "PU-2050, Dubai Hills Estate, юнит 22", "part": "Часть 1", "payer": "Emirates Developments LLC", "sumText": "31 500,00 USD", "expected": "31 500,00 USD", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-2047": {"code": "PU-2047", "phase": "overdue", "status": "expect", "buy": "PU-2047, Park Ridge, юнит 1411", "part": "-", "payer": "Emirates Developments LLC", "sumText": "24 800,00 USD", "expected": "24 800,00 USD", "deltaText": "-", "doc": "-", "date": "05.12.2026"},
    "rcpt:PU-2047": {"code": "PU-2047", "exists": "0", "status": "wait", "delta": "match", "buy": "PU-2047, Park Ridge, юнит 1411", "part": "Часть 1", "payer": "Emirates Developments LLC", "sumText": "24 800,00 USD", "expected": "24 800,00 USD", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-2044": {"code": "PU-2044", "phase": "nosum", "status": "expect", "buy": "PU-2044, Marina Bay Towers, юнит 1502", "part": "-", "payer": "Gulf Prime Development", "sumText": "сумма не известна", "expected": "сумма не известна", "deltaText": "-", "doc": "-", "date": "28.12.2026"},
    "rcpt:PU-2044": {"code": "PU-2044", "exists": "0", "status": "wait", "delta": "match", "buy": "PU-2044, Marina Bay Towers, юнит 1502", "part": "Часть 1", "payer": "Gulf Prime Development", "sumText": "сумма не известна", "expected": "сумма не известна", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-2040": {"code": "PU-2040", "phase": "srv", "status": "expect", "buy": "PU-2040, Antalya Lux Park, юнит 18", "part": "-", "payer": "Antalya Prime", "sumText": "15 200,00 EUR", "expected": "15 200,00 EUR", "deltaText": "-", "doc": "-", "date": "15.12.2026"},
    "rcpt:PU-2040": {"code": "PU-2040", "exists": "0", "status": "wait", "delta": "match", "buy": "PU-2040, Antalya Lux Park, юнит 18", "part": "Часть 1", "payer": "Antalya Prime", "sumText": "15 200,00 EUR", "expected": "15 200,00 EUR", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:HB-30118": {"code": "HB-30118", "phase": "none", "status": "expect", "title": "HB-30118, Park Ridge, юнит 1204", "buy": "HB-30118, Park Ridge, юнит 1204", "part": "-", "payer": "Emirates Developments LLC", "sumText": "-", "expected": "-", "deltaText": "-", "doc": "-", "date": "-", "sum": "-", "due": "-", "event": "-"},
    "rcpt:HB-30118": {"code": "HB-30118", "exists": "0", "status": "wait", "delta": "match", "buy": "HB-30118, Park Ridge, юнит 1204", "part": "Часть 1", "payer": "Emirates Developments LLC", "sumText": "-", "expected": "-", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:HB-30102": {"code": "HB-30102", "phase": "none", "status": "expect", "title": "HB-30102, Siam Beach Residences, вилла 12", "buy": "HB-30102, Siam Beach Residences, вилла 12", "part": "-", "payer": "Siam Estate Holding", "sumText": "-", "expected": "-", "deltaText": "-", "doc": "-", "date": "-", "sum": "-", "due": "-", "event": "-"},
    "rcpt:HB-30102": {"code": "HB-30102", "exists": "0", "status": "wait", "delta": "match", "buy": "HB-30102, Siam Beach Residences, вилла 12", "part": "Часть 1", "payer": "Siam Estate Holding", "sumText": "-", "expected": "-", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:HB-30096": {"code": "HB-30096", "phase": "none", "status": "expect", "title": "HB-30096, Costa Sol Gardens, 3B", "buy": "HB-30096, Costa Sol Gardens, 3B", "part": "-", "payer": "Costa Sol Partners SL", "sumText": "-", "expected": "-", "deltaText": "-", "doc": "-", "date": "-", "sum": "-", "due": "-", "event": "-"},
    "rcpt:HB-30096": {"code": "HB-30096", "exists": "0", "status": "wait", "delta": "match", "buy": "HB-30096, Costa Sol Gardens, 3B", "part": "Часть 1", "payer": "Costa Sol Partners SL", "sumText": "-", "expected": "-", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "rexp:PU-NEW": {"code": "PU-2054", "exists": "0", "phase": "await", "status": "expect", "title": "Новое ожидание", "buy": "Новое ожидание", "part": "-", "payer": "-", "sumText": "-", "expected": "-", "deltaText": "-", "doc": "-", "date": "-", "sum": "-", "due": "-", "event": "-"},
    "rcpt:PU-NEWX": {"code": "PU-2053", "exists": "0", "status": "wait", "delta": "match", "buy": "Новое ожидание", "part": "Часть 1", "payer": "-", "sumText": "-", "expected": "-", "deltaText": "нет", "doc": "-", "date": "Сегодня"},
    "batch:usd-2026-12-A": {"status": "built", "currency": "USD", "recipients": 14, "total_usd": 48250, "rows": 39, "approvedAt": "ещё нет", "approvedBy": "-"},
    "batch:aed-2026-12-A": {"exists": "0", "status": "built", "currency": "AED", "recipients": 5, "total": 31000},
    "sess:stepup": {"ok": "0"},
    "binstr:i1": {"status": "wait", "tries": 0, "doneAt": "-"},
    "binstr:i2": {"status": "wait", "tries": 0, "doneAt": "-"},
    "preq:r1": {"partner": "Ирина С.", "code": "4F7A-0201", "amount": "7 400,00 USD", "cur": "USD", "usd": 7400, "filed": "12.12.2026, 09:42", "status": "new", "reason": "-", "decided": "-"},
    "preq:r2": {"partner": "Марат А.", "code": "4F7A-0188", "amount": "5 200,00 USD", "cur": "USD", "usd": 5200, "filed": "11.12.2026, 17:05", "status": "new", "reason": "-", "decided": "-"},
    "preq:r3": {"partner": "Ольга К.", "code": "4F7A-0175", "amount": "148 000,00 THB", "cur": "THB", "usd": 4100, "filed": "10.12.2026, 11:20", "status": "new", "reason": "-", "decided": "-"},
    "preq:r4": {"partner": "Денис О.", "code": "4F7A-0162", "amount": "3 850,00 USD", "cur": "USD", "usd": 3850, "filed": "09.12.2026, 14:12", "status": "work", "reason": "-", "decided": "-"},
    "preq:r5": {"partner": "Сергей К.", "code": "4F7A-0149", "amount": "1 500,00 USD", "cur": "USD", "usd": 1500, "filed": "08.12.2026, 10:31", "status": "work", "reason": "-", "decided": "-"},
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
    "sdisp:sd1": {"status": "open", "share": "43,75%", "card": "co_8f2a41", "side": "Sourcer, Ирина С.", "filed": "08.12.2026, 14:05", "due": "15.12.2026", "held": 3, "claims": 2, "outcome": "-", "claimTitle": "-", "claimNote": "-"},
    "sdisp:sd2": {"status": "open", "share": "35%", "card": "co_71c0d9", "side": "Closer, Emirates Homes LLC", "filed": "04.12.2026, 09:40", "due": "12.12.2026", "held": 1, "claims": 1, "outcome": "-"},
    "sdisp:sd3": {"status": "open", "share": "50%", "card": "co_3b9e57", "side": "Сотрудник платформы", "filed": "10.12.2026, 10:00", "due": "17.12.2026", "held": 2, "claims": 1, "outcome": "-", "claimTitle": "Решение сотрудника записано с неверным шагом", "claimNote": "Подавший считает верной долю 45%; платформа проверила: нужен разбор человеком"},
    "sdisp:sd4": {"exists": "0", "status": "open", "share": "40%", "card": "co_5d1c88", "side": "Sourcer, Марат А.", "filed": "Сегодня", "due": "через 7 дней", "held": 0, "claims": 1, "outcome": "-", "claimTitle": "Доля посчитана без учёта второго участника", "claimNote": "Подавший считает верной долю 45%; платформа проверила: нужен разбор человеком"},
    "catq:c1": {"status": "pending", "closer": "emirates", "outcome": "-"},
    "catq:c2": {"status": "pending", "closer": "siam", "outcome": "-"},
    "csd:d1": {"status": "open", "outcome": "-", "partner": "Emirates Homes LLC", "reason": "Теплота клиента", "ask": "Проект, горячий: доля агента 45%", "cardApp": "HB-30141", "desc": "Клиент подтвердил покупку и внёс бронь, категория должна быть горячей."},
    "csd:d2": {"status": "open", "outcome": "-", "partner": "Siam Estate Co.", "reason": "Не мой клиент", "ask": "-", "cardApp": "HB-30142", "desc": "Клиент не мой, по нему работал другой агент: прошу снять с меня категорию."},
    "rcl:r6": {"status": "wait", "delta": 900, "note": "", "reason": "-", "app": "HB-30141"},
    "rcl:r5": {"status": "wait", "delta": 350, "note": "", "reason": "-", "app": "HB-30142"},
    "rcl:r4": {"status": "wait", "delta": 675, "note": "", "reason": "-", "app": "HB-30143"},
    "rcl:r3": {"status": "approved", "delta": 300, "note": "", "reason": "-", "app": "HB-30150"},
    "rcl:r2": {"status": "rejected", "delta": -500, "note": "", "reason": "тип сменили по ошибке", "app": "HB-30160"},
    "rcl:r1": {"status": "approved", "delta": 600, "note": "", "reason": "-", "app": "HB-30152"},
    "ptid:pt_30418": {"status": "not-confirmed", "method": "-"},
    "ptrej:all": {"hidden": 0},
    "app:HB-30141": {"moneyNote": "-"},
    "app:HB-30142": {"moneyNote": "-"},
    "app:HB-30143": {"moneyNote": "-"},
    "app:HB-30150": {"moneyNote": "-"},
    "app:HB-30160": {"moneyNote": "-"},
    "app:HB-30152": {"moneyNote": "-"},
    "payee:PT-1042": {"review": "pending", "record": "active", "flagId": 1, "flagDup": 1, "basis": "-", "name": "Emirates Homes LLC (PT-1042)", "corridor": "ОАЭ", "channel": "через лицензированного брокера", "cur": "AED", "changed": "затронуты имя, банк или страна: нужна повторная сверка личности", "holder": "Emirates Homes LLC", "bank": "Emirates Example Bank", "country": "AE"},
    "payee:AG-2210": {"review": "pending", "record": "active", "flagId": 0, "flagDup": 0, "basis": "-", "name": "Ирина Соколова (AG-2210)", "corridor": "Казахстан", "channel": "прямая выплата", "cur": "USD", "changed": "сменился только счёт в том же банке", "holder": "Irina Sokolova", "bank": "Example Bank Kazakhstan", "country": "KZ"},
    "payee:PT-1077": {"review": "pending", "record": "held", "flagId": 1, "flagDup": 0, "basis": "-", "name": "Siam Estate Co. (PT-1077)", "corridor": "Таиланд", "channel": "через шлюз", "cur": "THB", "changed": "первое заведение", "holder": "Siam Estate Co. Ltd", "bank": "Example Bank Thailand", "country": "TH"},
    "fx:snapshot": {"quoteAt": "12.12, 09:00", "ageText": "0,4 ч из 6 допустимых"}
  }
});
