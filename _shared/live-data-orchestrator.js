/* Данные демо экрана «Заявки - Оркестратор» (92): задачи пробного режима, клиенты пилота, страны дневного отчёта. */
HBLiveDefine({
 "types": {
  "orc": {
   "fields": {
    "status": {
     "values": {
      "dry_run": {
       "label": "Пробный: записана",
       "tone": "neutral"
      },
      "blocked": {
       "label": "Остановлена шлюзом",
       "tone": "overdue"
      },
      "done": {
       "label": "Выполнен",
       "tone": "won"
      },
      "sched": {
       "label": "Одобрено, уйдёт 13.12 в 09:00 по времени клиента",
       "tone": "warn"
      }
     }
    },
    "tpl": {
     "values": {
      "a02c": {
       "label": "Первое сообщение: по какому вопросу консультация"
      },
      "a02f": {
       "label": "Первое касание: страна и запрос из анкеты"
      },
      "a02r": {
       "label": "Получили вашу заявку"
      },
      "d12": {
       "label": "Актуален ли ещё вопрос о покупке"
      },
      "d02": {
       "label": "Напоминание: рассматривали недвижимость в стране"
      },
      "d06": {
       "label": "Проверка связи: пообщались ли с экспертами"
      }
     }
    }
   }
  }
 },
 "seed": {
  "orc:t1": {
   "exists": "1",
   "deal": "3968",
   "name": "Антон Морозов",
   "nameSrc": "из контакта Bitrix24",
   "phone": "+971 50 000 01 01",
   "country": "ОАЭ",
   "place": "в ОАЭ",
   "tpl": "a02f",
   "pick": "a02f",
   "status": "dry_run",
   "night": "0",
   "mark": "0"
  },
  "orc:t2": {
   "exists": "1",
   "deal": "3971",
   "name": "Ирина Белова",
   "nameSrc": "из профиля WhatsApp",
   "phone": "+7 900 000 00 02",
   "country": "Таиланд",
   "place": "в Таиланде",
   "tpl": "a02r",
   "pick": "a02r",
   "status": "dry_run",
   "night": "0",
   "mark": "0"
  },
  "orc:t3": {
   "exists": "1",
   "deal": "3974",
   "name": "Павел Гусев",
   "nameSrc": "из формы на сайте",
   "phone": "+7 900 000 00 03",
   "country": "Испания",
   "place": "в Испании",
   "tpl": "d02",
   "pick": "d02",
   "status": "dry_run",
   "night": "1",
   "mark": "0"
  },
  "orc:t4": {
   "exists": "1",
   "deal": "3979",
   "name": "Ольга Демидова",
   "nameSrc": "из контакта Bitrix24",
   "phone": "+7 900 000 00 04",
   "country": "не указана",
   "place": "",
   "tpl": "d12",
   "pick": "d12",
   "status": "dry_run",
   "night": "0",
   "mark": "0"
  },
  "orc:t5": {
   "exists": "1",
   "deal": "3982",
   "name": "Руслан Ахметов",
   "nameSrc": "из профиля WhatsApp",
   "phone": "+7 700 000 00 05",
   "country": "Турция",
   "place": "в Турции",
   "tpl": "d06",
   "pick": "d06",
   "status": "blocked",
   "night": "0",
   "mark": "0"
  },
  "orc:t6": {
   "exists": "1",
   "deal": "3985",
   "name": "Светлана Юдина",
   "nameSrc": "из формы на сайте",
   "phone": "+7 900 000 00 06",
   "country": "ОАЭ",
   "place": "в ОАЭ",
   "tpl": "a02c",
   "pick": "a02c",
   "status": "blocked",
   "night": "0",
   "mark": "0"
  },
  "orc:t7": {
   "exists": "1",
   "deal": "3990",
   "name": "Марк Левин",
   "nameSrc": "из контакта Bitrix24",
   "phone": "+972 50 000 00 07",
   "country": "ОАЭ",
   "place": "в ОАЭ",
   "tpl": "d06",
   "pick": "d06",
   "status": "done",
   "night": "0",
   "mark": "0"
  },
  "orc:t8": {
   "exists": "1",
   "deal": "3993",
   "name": "Вера Соболева",
   "nameSrc": "из формы на сайте",
   "phone": "+7 900 000 00 08",
   "country": "Таиланд",
   "place": "в Таиланде",
   "tpl": "d12",
   "pick": "d12",
   "status": "dry_run",
   "night": "0",
   "mark": "0"
  },
  "orcp:p1": {
   "exists": "1",
   "group": "A",
   "consent": "1",
   "assigned": "1",
   "held": "1",
   "stop": "0",
   "complaint": "0"
  },
  "orcp:p2": {
   "exists": "1",
   "group": "A",
   "consent": "1",
   "assigned": "1",
   "held": "0",
   "stop": "0",
   "complaint": "0"
  },
  "orcp:p3": {
   "exists": "1",
   "group": "A",
   "consent": "0",
   "assigned": "1",
   "held": "0",
   "stop": "1",
   "complaint": "0"
  },
  "orcp:p4": {
   "exists": "1",
   "group": "A",
   "consent": "0",
   "assigned": "0",
   "held": "0",
   "stop": "0",
   "complaint": "0"
  },
  "orcp:p5": {
   "exists": "1",
   "group": "A",
   "consent": "1",
   "assigned": "0",
   "held": "0",
   "stop": "0",
   "complaint": "1"
  },
  "orcp:p6": {
   "exists": "1",
   "group": "B",
   "consent": "1",
   "assigned": "1",
   "held": "1",
   "stop": "0",
   "complaint": "0"
  },
  "orcp:p7": {
   "exists": "1",
   "group": "B",
   "consent": "0",
   "assigned": "0",
   "held": "0",
   "stop": "1",
   "complaint": "0"
  },
  "orcp:p8": {
   "exists": "1",
   "group": "B",
   "consent": "0",
   "assigned": "1",
   "held": "1",
   "stop": "0",
   "complaint": "0"
  },
  "orcp:p9": {
   "exists": "1",
   "group": "B",
   "consent": "0",
   "assigned": "0",
   "held": "0",
   "stop": "0",
   "complaint": "0"
  },
  "orcd:ae": {
   "exists": "1",
   "cc": "ОАЭ"
  },
  "orcd:th": {
   "exists": "1",
   "cc": "Таиланд"
  },
  "orcd:es": {
   "exists": "1",
   "cc": "Испания"
  },
  "orcd:tr": {
   "exists": "1",
   "cc": "Турция"
  },
  "orcd:none": {
   "exists": "1",
   "cc": "не указана"
  }
 }
});

/* Рабочие поля списков заявок (07-19, 92). Файл грузится последним, поэтому здесь все сущности уже объявлены;
   значения ставятся только там, где их нет. «Сейчас» = 14.12.2026 12:00. */
(function () {
  "use strict";
  var S = window.HBLIVE_DATA.seed, NOW = new Date(2026, 11, 14, 12, 0);
  var TEAM = ["Анна Петрова", "Дмитрий Орлов", "Елена Ким", "Илья Волков", "-"];
  var put = function (ent, o) { var r = S[ent] || (S[ent] = {}); Object.keys(o).forEach(function (k) { if (r[k] === undefined) r[k] = o[k]; }); };
  var at = function (h) { var d = new Date(NOW.getTime() + h * 3600000), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return p(d.getDate()) + "." + p(d.getMonth() + 1) + "." + d.getFullYear() + " " + p(d.getHours()) + ":" + p(d.getMinutes()); };
  /* waitH: сколько часов ждут нас (0 - не ждут); dueH: срок через столько часов (минус - просрочено); next - следующий шаг */
  var work = function (ent, waitH, dueH, next, owner) {
    put(ent, { owner: owner || "-" });
    var who = S[ent].owner && S[ent].owner !== "-" ? S[ent].owner : "-";
    put(ent, { waitFrom: waitH ? at(-waitH) : "-", due: dueH === null ? "-" : at(dueH), nextText: next || "-", nextAt: next && dueH !== null ? at(dueH) : "-", nextOwner: next ? who : "-", lastAt: "-" });
  };
  /* ответственные: у части открытых заявок сотрудника нет, это вид «Без ответственного» */
  var keep = { "req:rq_k2m91": 1, "req:rq_p4t77": 1 };
  Object.keys(S).forEach(function (ent) {
    var r = S[ent], h = 0, i;
    if (!/^(req|app|prj):/.test(ent) || keep[ent] || r.tpl === "1" || /^(lost|spam|deal|won)$/.test(r.status || "")) return;
    if (r.owner && r.owner !== "-") return;
    for (i = 0; i < ent.length; i++) h = (h * 31 + ent.charCodeAt(i)) % 9973;
    r.owner = r.r07 === "1" ? ["-", "-", "-", "Дмитрий Орлов", "Елена Ким"][h % 5] : TEAM[h % TEAM.length];
  });
  work("unc:PO-20931", 50, -26, "Разобрать обращение");
  work("unc:PO-20927", 51, -27, "Разобрать обращение");
  work("unc:PO-20915", 43, -19, "Разобрать обращение");
  work("unc:ld_e1f44", 50, -26, "Разобрать обращение");
  work("unc:PO-20898", 40, -16, "Разобрать обращение");
  work("unc:PO-20902", 0, null, "");
  work("unc:PO-20880", 0, 5, "Повторить запись в Bitrix");
  /* 09: ждут человека (числа ожидания как в строках очереди) */
  [["dev-call", 26, -22, "Ответить застройщику", "-"], ["wa-unknown", 6.2, -5, "Опознать номер и ответить", "-"], ["rq_k2m91", 4.1, -3, "Найти клиента в файле агента", "Анна Петрова"],
    ["HB-30141", 3.2, -2, "Дать контакт ответственного", "Дмитрий Орлов"], ["58210", 1.35, -0.3, "Подтвердить Португалию", "Елена Ким"], ["58301", 0.75, 1, "Объяснить подготовку договора", "Анна Петрова"],
    ["58277", 0.66, 2, "Назначить созвон", "-"], ["cl_7d20c4", 0.6, 3, "Объяснить рассрочку", "Илья Волков"], ["agent-no-app", 0.4, 4, "Восстановить привязку бота", "-"], ["HB-30150", 0.2, 5, "Ответить про ВНЖ", "-"]
  ].forEach(function (x) { work("chat:" + x[0], x[1], x[2], x[3], x[4]); });
  /* 10: очередь спама (сами заявки закрыты, поэтому срок проверки у записи очереди) */
  [["1", 50, -26, "Проверить: похоже, живой клиент", "Анна Петрова"], ["2", 0, 90, "Удалить после проверки", "-"], ["3", 0, 76, "Удалить после проверки", "-"],
    ["4", 68, -20, "Проверить: похоже, живой клиент", "-"], ["5", 97, -49, "Проверить: похоже, живой клиент", "Елена Ким"]
  ].forEach(function (x) { work("spam:" + x[0], x[1], x[2], x[3], x[4]); });
  /* 13: холодная база (ответственный - «Кто звонит», поле caller) */
  [["c1", 0, -2, "Перезвонить"], ["c2", 70, -46, "Позвонить первым"], ["c3", 0, null, ""], ["c4", 0, 20, "Написать повторно"], ["c5", 0, null, ""], ["c6", 0, null, ""], ["c7", 0, 48, "Позвонить в среду"], ["c8", 98, -74, ""]
  ].forEach(function (x) { work("cold:" + x[0], x[1], x[2], x[3], (S["cold:" + x[0]] || {}).caller); });
  /* 17: журнал распределения; срок есть только там, где партнёра всё ещё нет или он не принял */
  [["rd-0877", "Павел Белкин", "HB-30139", 52, -50, "Назначить партнёра вручную", "Дмитрий Орлов"], ["rd-1544", "Игорь Воронцов", "HB-30169", 0, -18, "Проверить, принял ли новый партнёр", "Анна Петрова"],
    ["rd-1502", "Ботагоз Ахметова", "HB-30122", 0, null, "", "Анна Петрова"], ["rd-1488", "Галина Ковалёва", "HB-30127", 0, 6, "Проверить, принял ли новый партнёр", "Елена Ким"],
    ["rd-0912", "Андрей Морозов", "HB-30141", 0, null, "", "-"], ["rd-0615", "Матвей Яшин", "HB-30108", 78, -76, "Назначить партнёра вручную", "-"], ["rd-0411", "Артём Григорьев", "HB-29004", 0, null, "", "-"],
    ["rd-m1", "Павел Белкин", "HB-30139", 0, null, "", "Анна Петрова"], ["rd-m2", "Матвей Яшин", "HB-30108", 0, null, "", "Анна Петрова"]
  ].forEach(function (x) { put("route:" + x[0], { clientName: x[1], hb: x[2] }); work("route:" + x[0], x[3], x[4], x[5], x[6]); });
  /* 18: переоткрытие: решение за 2 дня с отправки */
  Object.keys(S).forEach(function (ent) {
    var r = S[ent], m, sent, open;
    if (ent.indexOf("reopen:") !== 0) return;
    open = r.state === "review";
    m = /(\d\d)\.(\d\d)\.(\d{4}) (\d\d):(\d\d)/.exec(r.created || "");
    sent = m ? (NOW - new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5])) / 3600000 : 24;
    work(ent, open ? sent : 0, open ? 48 - sent : null, open ? "Принять решение по запросу" : "", open ? "Анна Петрова" : (r.by && r.by !== "none" ? r.by : "-"));
  });
  /* 19: разговоры. Отложившие и на паузе: срок = дата возврата, рядом причина */
  var DAY = { "c1": [2, 6, "Позвонить клиенту"], "c2": [0, "15.02.2027", "Вернуться к разговору", "Отложил покупку до весны"], "c3": [0.7, -0.5, "Назначить ответственного и ответить"],
    "c4": [0, 6, "Написать подборку"], "c5": [0, "20.12.2026", "Вернуться к разговору", "Ждём документы от клиента"], "c6": [0, null, ""] };
  var WHY = ["Ждёт продажи своей квартиры", "Ждёт решения банка по ипотеке", "Перенёс поездку", "Копит первый взнос", "Ждёт окончания учебного года"], n = 0;
  Object.keys(S).forEach(function (ent) {
    var r = S[ent], k = ent.slice(6), d = DAY[k], back, due;
    if (ent.indexOf("dconv:") !== 0) return;
    back = r.status === "postponed" || r.status === "pause";
    if (!d) {
      due = r.nextDue ? r.nextDue.replace("Срок: ", "") : "";
      d = r.status === "closed" || r.status === "transferred" ? [0, null, ""]
        : [r.status === "waiting" ? 1 + n % 30 : 0, due === "сегодня" ? 6 : /\d{4}/.test(due) ? due : r.status === "waiting" ? -2 : null, r.nextWhat || (r.status === "waiting" ? "Ответить клиенту" : ""), back ? (r.pauseWhy && r.pauseWhy !== "-" ? r.pauseWhy : WHY[n % WHY.length]) : ""];
      n++;
    }
    var fixed = typeof d[1] === "string";
    work(ent, d[0], fixed ? null : d[1], "", r.owner);
    if (fixed) { r.due = d[1] + " 18:00"; r.nextAt = d[2] ? r.due : "-"; }
    else if (d[1] !== null) r.nextAt = d[2] ? at(d[1]) : "-";
    r.nextText = d[2] || "-"; r.nextOwner = d[2] && r.owner && r.owner !== "-" ? r.owner : "-";
    r.backDate = back && r.due !== "-" ? r.due.split(" ")[0] : "-";
    r.backWhy = back ? d[3] || "Причина не указана" : "-";
  });
  /* 19: заявки на паузе: срок возврата и причина из карточки */
  Object.keys(S).forEach(function (ent) {
    var r = S[ent];
    if (!/^(req|app|prj):/.test(ent) || r.status !== "paused") return;
    if (r.pauseUntil && r.pauseUntil !== "-") r.due = /\d\d:\d\d/.test(r.pauseUntil) ? r.pauseUntil : r.pauseUntil + " 18:00";
    r.backDate = r.pauseUntil || "-"; r.backWhy = r.pauseReason && r.pauseReason !== "-" ? r.pauseReason : "Причина не указана";
  });
  /* 16: у этих заявок срок принятия партнёром уже прошёл */
  [["app:HB-30192", "13.12.2026 09:49"], ["app:HB-30150", "13.12.2026 12:20"]].forEach(function (x) {
    var r = S[x[0]]; r.due = x[1]; r.nextText = "Передать другому партнёру"; r.nextAt = x[1]; r.nextOwner = r.owner && r.owner !== "-" ? r.owner : "-";
  });
  /* 92: шаги оркестратора */
  [["t1", 51, -50, "Одобрить шаг", "Анна Петрова"], ["t2", 51, -49, "Одобрить шаг", "Дмитрий Орлов"], ["t3", 50, -49, "Одобрить шаг", "-"], ["t4", 50, -48, "Одобрить шаг", "-"],
    ["t5", 66, -41, "Ответить клиенту в переписке", "Анна Петрова"], ["t6", 0, -43, "Закрыть шаг: писать клиенту нельзя", "-"], ["t7", 0, null, "", "Анна Петрова"], ["t8", 49, -47, "Одобрить шаг", "Елена Ким"]
  ].forEach(function (x) { work("orc:" + x[0], x[1], x[2], x[3], x[4]); });
})();

/* 19: пока клиент ждёт нашего ответа, срок в строке - срок ответа, а дата возврата стоит отдельно (HBR-501 №3) */
HBLiveDefine({ seed: {
  "dconv:c17": { due: "14.12.2026 09:00", nextAt: "14.12.2026 09:00", nextText: "Позвонить клиенту", backDate: "18.12.2026" },
  "dconv:c12": { due: "13.12.2026 11:00", nextAt: "13.12.2026 11:00", nextText: "Позвонить клиенту", backDate: "10.01.2027" },
  "dconv:c27": { due: "12.12.2026 18:00", nextAt: "12.12.2026 18:00", nextText: "Позвонить клиенту", backDate: "15.02.2027" }
} });

/* свободные места для заявок, переданных из карточки («Передать в оркестратор», просьба Дарьи от 29.12) */
(function () {
  var seed = {};
  [1, 2, 3, 4].forEach(function (i) {
    seed["orc:n" + i] = { exists: "0", deal: "-", name: "Клиент", phone: "-", country: "-", place: "за рубежом", tpl: "a02r", pick: "a02r", status: "dry_run", night: "0", mark: "0", owner: "-", waitFrom: "-", due: "-", nextText: "Одобрить шаг", nextAt: "-", nextOwner: "-", lastAt: "-" };
  });
  HBLiveDefine({ seed: seed });
})();
