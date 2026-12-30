/* Напоминания себе: демо-данные и их показ. Страницы 91 (календарь), 01 (ближайшие) и 37 (карточка агента).
   Сущность rem:ID: owner (роль того, кто поставил), to (кому поручено, по умолчанию я; отбор «Мои / Все»), date (ГГГГ-ММ-ДД), time, text, ref (app:, req:, agent: или пусто), done ("0" или "1"), repeat ("", day, week, month): у повторяющегося «Сделано» переносит на следующий раз. Отмена - exists=0 (с «Отменить»).
   Разметка: <div data-rem-list="next"> ближайшие, "all" календарь по дням, "agent:ID" напоминания об агенте;
   кнопка data-hb-rem-new (значение - сущность, о которой напоминание, или пусто). */
(function () {
  var TODAY = "2026-12-14"; /* «сегодня» демо, как в отборе по периоду live.js */
  var AGENT_CARD = { "agent:usr_a1c9f2": "a-card-1", "agent:usr_b7e310": "a-card-2", "agent:usr_c04d77": "a-card-3", "agent:usr_d19a03": "a-card-4",
    "agent:usr_e55b19": "a-card-5", "agent:usr_8f21c4": "a-card-6", "agent:usr_g4m0v8": "a-card-staff" };
  var ME = "Анна Петрова", STAFF = [ME, "Илья Волков", "Сергей Ким", "Дмитрий Орлов"];
  var BY_ROLE = { admin: ME, rpo: "Илья Волков", mpo: "Сергей Ким", fin: "Дарья Лебедева" };
  var seed = {};
  [["1", "admin", "2026-12-14", "11:00", "Проверить, принял ли партнёр заявку", "app:HB-30150"],
    ["2", "rpo", "2026-12-12", "17:00", "Позвонить Марату Алиеву про договор", "agent:usr_b7e310"],
    ["3", "rpo", "2026-12-14", "12:30", "Напомнить партнёру о принятии заявки", "app:HB-30150"],
    ["4", "rpo", "2026-12-16", "10:00", "Согласовать показ с клиентом", "req:58210"],
    ["5", "mpo", "2026-12-14", "10:00", "Ответить Ирине Соколовой по комиссии", "agent:usr_a1c9f2"],
    ["6", "mpo", "2026-12-15", "15:00", "Проверить таймер принятия", "app:HB-30192"],
    ["7", "mpo", "2026-12-18", "11:00", "Уточнить у Ольги Ким причину блокировки", "agent:usr_c04d77"],
    ["8", "admin", "2026-12-17", "16:00", "Разобрать новые заявки на подключение", ""],
    ["9", "fin", "2026-12-15", "09:30", "Проверить выплаты на одобрение", ""]
  ].forEach(function (r) { seed["rem:" + r[0]] = { owner: r[1], date: r[2], time: r[3], text: r[4], ref: r[5], to: BY_ROLE[r[1]] || ME, done: "0", repeat: r[0] === "6" ? "week" : "" }; });
  HBLiveDefine({ types: { rem: { fields: {} } }, seed: seed });

  var TYPES = [["req", "Заявка"], ["client", "Клиент"], ["partner", "Партнёр"], ["agent", "Агент"], ["project", "Проект"]];
  var PROJECTS = ["Amberfold Estate", "Dubai Marina Lantern", "Marina Heights", "Marina Sorrel", "Seaside Residences", "Costa Verde Homes"];
  var scope = "mine";
  var REPEAT = { day: "каждый день", week: "каждую неделю", month: "каждый месяц" };
  var shown = "week", weekShift = 0;
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function addDays(s, n) { var p = s.split("-"); return iso(new Date(+p[0], +p[1] - 1, +p[2] + n)); }
  function nextDate(s, rep) { var p = s.split("-"); return rep === "month" ? iso(new Date(+p[0], +p[1], +p[2])) : addDays(s, rep === "week" ? 7 : 1); }
  function role() { try { return localStorage.getItem("hbmock-role") || "admin"; } catch (e) { return "admin"; } }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function get(e, f) { return window.HBLive.get(e, f); }
  function ru(iso) { return iso.split("-").reverse().join("."); }
  function ids(type) {
    var seen = {};
    [window.HBLIVE_DATA.seed, window.HBLive._t.store().fields].forEach(function (m) {
      Object.keys(m).forEach(function (k) { if (k.indexOf(type + ":") === 0 && get(k, "exists") !== "0") seen[k] = 1; });
    });
    return Object.keys(seen);
  }
  function whom(e) { var t = get(e, "to"); return t && t !== "-" ? t : ME; }
  /* кто я при этой роли; чужие задачи («Все») видит только администратор */
  function me() { return BY_ROLE[role()] || ""; }
  function mine() {
    var r = role();
    return ids("rem").filter(function (e) { return (scope === "all" && r === "admin") || get(e, "owner") === r || (!!me() && whom(e) === me()); })
      .sort(function (a, b) { return (get(a, "date") + get(a, "time")).localeCompare(get(b, "date") + get(b, "time")); });
  }
  function refName(ref) {
    if (ref.indexOf("agent:") === 0) return "Агент: " + get(ref, "name");
    if (ref.indexOf("client:") === 0) return "Клиент: " + get(ref, "name");
    if (ref.indexOf("partner:") === 0) return "Партнёр: " + get(ref, "name");
    if (ref.indexOf("project:") === 0) return "Проект: " + ref.slice(8);
    var n = ref.slice(ref.indexOf(":") + 1);
    if (ref.indexOf("req:") !== 0) return "Заявка " + n;
    var c = get(ref, "placeTitle");
    return (c || "Страна не выбрана") + " · " + n;
  }
  function refLink(ref) {
    if (!ref) return '<span class="note">Без ссылки</span>';
    var t = ref.slice(0, ref.indexOf(":")), card = /^(req|app|prj)$/.test(t);
    var href = t === "agent" ? "37-agenty-list.html#" + (AGENT_CARD[ref] || "") : t === "client" ? "25-zayavki-card-client.html?card=" + ref :
      t === "partner" ? "30-partnery-list.html" : t === "project" ? "47-katalog-projects.html" : (t === "req" ? "22-zayavki-card-request.html" : "23-zayavki-card-cs.html") + "?card=" + ref;
    return '<a class="hbct__l1" href="' + esc(href) + '"' + (card ? ' data-card="' + esc(ref) + '"' : "") + ">" + esc(refName(ref)) + "</a>";
  }
  function badge(e) {
    if (get(e, "done") === "1") return '<hb-badge tone="ok">Сделано</hb-badge>';
    var d = get(e, "date");
    return d < TODAY ? '<hb-badge tone="err">Просрочено</hb-badge>' : d === TODAY ? '<hb-badge tone="warn">Сегодня</hb-badge>' : "";
  }
  function buttons(e) {
    var done = get(e, "done") === "1";
    return '<div class="row--gap"><button type="button" class="btn btn--s" data-hb-rem-done="' + esc(e) + '">' + (done ? "Вернуть" : "Сделано") + "</button>" +
      (done ? "" : '<button type="button" class="btn btn--s btn--quiet" data-hb-rem-move="' + esc(e) + '">Перенести</button><button type="button" class="btn btn--s btn--quiet" data-hb-rem-cancel="' + esc(e) + '">Отменить</button>') + "</div>";
  }
  function toCell(e) { return '<hb-cell><span class="hbct__l1">' + esc(whom(e)) + "</span></hb-cell>"; }
  function what(e) {
    var r = REPEAT[get(e, "repeat")];
    return '<span class="hbct__l1">' + esc(get(e, "text")) + "</span>" + (r ? '<span class="hbct__l2">Повтор: ' + r + "</span>" : "") + badge(e);
  }
  function table(list, id, label) {
    if (!list.length) return '<p class="note">Напоминаний нет.</p>';
    return '<hb-col-table id="' + id + '" label="' + esc(label) + '" min-width="860px"><hb-col key="when" label="Когда" width="130px"></hb-col>' +
      '<hb-col key="what" label="Что сделать" primary width="minmax(180px, 1.4fr)"></hb-col><hb-col key="ref" label="О ком" width="minmax(140px, 1fr)"></hb-col><hb-col key="to" label="Кому" width="140px"></hb-col>' +
      '<hb-col key="go" label="" width="300px"></hb-col>' +
      list.map(function (e) {
        return '<hb-row key="' + esc(e) + '"><hb-cell><span class="hbct__l1">' + ru(get(e, "date")) + '</span><span class="hbct__l2">' + esc(get(e, "time")) + "</span></hb-cell>" +
          "<hb-cell>" + what(e) + "</hb-cell><hb-cell>" + refLink(get(e, "ref")) + "</hb-cell>" + toCell(e) + "<hb-cell>" + buttons(e) + "</hb-cell></hb-row>";
      }).join("") + "</hb-col-table>";
  }
  /* неделя: по строке на напоминание, пустые дни видны строкой «Свободно» */
  /* дела по заявкам того же сотрудника и тем же отбором, что на Сводке (HBR-501 №34) */
  function deals() {
    var who = window.HBLIVE_DATA.people[role()];
    return Object.keys(window.HBLIVE_DATA.seed).filter(function (e) {
      if (!/^(req|app|prj):/.test(e) || get(e, "exists") === "0" || /^(lost|spam|deal|won)$/.test(get(e, "status"))) return false;
      return get(e, "owner") === who || (who !== ME && get(e, "nextOwner") === who);
    }).map(function (e) {
      var due = get(e, "due") || "", ok = /^\d\d\.\d\d\.\d{4}/.test(due), day = ok ? due.slice(6, 10) + "-" + due.slice(3, 5) + "-" + due.slice(0, 2) : "";
      var next = get(e, "nextText");
      return { e: e, iso: day, time: ok ? due.slice(11) : "", over: get(e, "dueState") === "overdue", text: next && next !== "-" ? next : "Назначить следующий шаг" };
    }).filter(function (x) { return x.over || !!x.iso; });
  }
  var kind = "all", opened = false;
  function cells(x) {
    if (x.rem) return "<hb-cell><span class=\"hbct__l2\">" + esc(x.time) + "</span>" + what(x.rem) + "</hb-cell><hb-cell>" + refLink(get(x.rem, "ref")) + "</hb-cell>" + toCell(x.rem) + "<hb-cell>" + buttons(x.rem) + "</hb-cell>";
    var hb = get(x.e, "hb"), num = hb && hb !== "-" ? hb : x.e.slice(x.e.indexOf(":") + 1);
    var href = (x.e.indexOf("req:") === 0 ? "22-zayavki-card-request.html" : "23-zayavki-card-cs.html") + "?card=" + x.e;
    var client = field(x.e, "clientName") || (field(x.e, "client") && field(field(x.e, "client"), "name"));
    return '<hb-cell><span class="hbct__l2">' + esc(x.time) + '</span><span class="hbct__l1">' + esc(x.text) + '</span></hb-cell><hb-cell><a class="hbct__l1" href="' + href + '" data-card="' + x.e + '">' + esc(client || "Заявка " + num) + "</a>" +
      (client ? '<span class="hbct__l2">' + esc(num) + "</span>" : "") + "</hb-cell><hb-cell></hb-cell><hb-cell><a class=\"btn btn--s\" href=\"" + href + '">Открыть</a></hb-cell>';
  }
  function week(open) {
    var start = addDays(TODAY, weekShift * 7), names = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];
    var all = kind === "rem" ? [] : deals(), rems = kind === "deal" ? [] : open;
    /* пауза уже стоит напоминанием о возврате: та же заявка второй строкой не идёт (HBR-501 №67) */
    all = all.filter(function (x) { return !rems.some(function (e) { return e === "rem:pause-" + x.e.replace(/:/g, "-"); }); });
    var item = function (e) { return { rem: e, iso: get(e, "date"), time: get(e, "time") }; };
    var byTime = function (a, b) { return (a.iso + a.time).localeCompare(b.iso + b.time); };
    var late = all.filter(function (x) { return x.over; }).concat(rems.filter(function (e) { return get(e, "date") < TODAY; }).map(item)).sort(byTime);
    var rows = "", empty = "<hb-cell></hb-cell><hb-cell></hb-cell><hb-cell></hb-cell>";
    for (var n = 0; n < 7; n++) {
      var d = addDays(start, n), list = d < TODAY ? [] : all.filter(function (x) { return !x.over && x.iso === d; }).concat(rems.filter(function (e) { return get(e, "date") === d; }).map(item)).sort(byTime);
      var overdue = d === TODAY ? late.length : 0;
      var day = '<hb-cell><span class="hbct__l1">' + names[n] + '</span><span class="hbct__l2">' + ru(d) + (d === TODAY ? ", сегодня" : "") + (list.length ? " · дел " + list.length : "") + "</span></hb-cell>";
      if (overdue) {
        rows += '<hb-row key="o' + n + '">' + day + '<hb-cell><span class="hbct__l1">Просрочено, дел: ' + overdue + '</span></hb-cell><hb-cell></hb-cell><hb-cell></hb-cell><hb-cell><button type="button" class="btn btn--s" data-hb-rem-late aria-expanded="' + opened + '">' + (opened ? "Свернуть" : "Показать") + "</button></hb-cell></hb-row>";
        if (opened) late.forEach(function (x, k) { rows += '<hb-row key="l' + k + '">' + day + cells(x.rem ? { rem: x.rem, time: ru(x.iso) + " " + x.time } : { e: x.e, time: (x.iso ? ru(x.iso) + " " : "") + x.time, text: x.text }) + "</hb-row>"; });
      }
      list.forEach(function (x, k) { rows += '<hb-row key="d' + n + "-" + k + '">' + day + cells(x) + "</hb-row>"; });
      if (!list.length && !overdue) rows += '<hb-row key="f' + n + '">' + day + '<hb-cell><span class="hbct__l2">Свободно</span></hb-cell>' + empty + "</hb-row>";
    }
    var kinds = '<div class="seg seg--s" role="group" aria-label="Что показывать">' + [["all", "Всё"], ["deal", "Заявки"], ["rem", "Напоминания"]].map(function (v) {
      return '<button type="button" aria-pressed="' + (kind === v[0]) + '" data-hb-rem-kind="' + v[0] + '">' + v[1] + "</button>";
    }).join("") + "</div>";
    return '<hb-panel title="Неделя с ' + ru(start) + '"><div class="row--gap">' + kinds + '<button type="button" class="btn btn--s" data-hb-rem-week="-1">Предыдущая неделя</button>' +
      (weekShift ? '<button type="button" class="btn btn--s" data-hb-rem-week="0">Эта неделя</button>' : "") + '<button type="button" class="btn btn--s" data-hb-rem-week="1">Следующая неделя</button></div>' +
      '<hb-col-table id="rem-week" label="Неделя" min-width="900px"><hb-col key="day" label="День" width="150px"></hb-col><hb-col key="what" label="Что сделать" primary width="minmax(180px, 1.4fr)"></hb-col><hb-col key="ref" label="О ком" width="minmax(120px, 1fr)"></hb-col><hb-col key="to" label="Кому" width="140px"></hb-col><hb-col key="go" label="" width="300px"></hb-col>' +
      rows + "</hb-col-table></hb-panel>";
  }
  function view(mode, i) {
    var all = mine(), open = all.filter(function (e) { return get(e, "done") !== "1"; });
    if (mode === "next") return table(open.slice(0, 5), "rem-next", "Ближайшие напоминания");
    if (mode !== "all") return table(open.filter(function (e) { return get(e, "ref") === mode; }), "rem-ref-" + i, "Напоминания об агенте");
    var seg = '<div class="seg seg--s" role="group" aria-label="Вид календаря">' + [["week", "Неделя"], ["list", "Список"]].map(function (v) {
      return '<button type="button" aria-pressed="' + (shown === v[0]) + '" data-hb-rem-view="' + v[0] + '">' + v[1] + "</button>";
    }).join("") + "</div>";
    if (role() === "admin") seg = '<div class="row--gap"><div class="seg seg--s" role="group" aria-label="Чьи задачи">' + [["mine", "Мои"], ["all", "Все"]].map(function (v) {
      return '<button type="button" aria-pressed="' + (scope === v[0]) + '" data-hb-rem-scope="' + v[0] + '">' + v[1] + "</button>";
    }).join("") + "</div>" + seg + "</div>";
    if (shown === "week") return seg + week(open);
    var done = all.filter(function (e) { return get(e, "done") === "1"; });
    var groups = [["Просроченные", open.filter(function (e) { return get(e, "date") < TODAY; })]];
    open.filter(function (e) { return get(e, "date") >= TODAY; }).forEach(function (e) {
      var d = get(e, "date"), name = (d === TODAY ? "Сегодня, " : "") + ru(d), g = groups[groups.length - 1];
      if (g[0] === name) g[1].push(e); else groups.push([name, [e]]);
    });
    groups.push(["Сделанные", done]);
    var html = groups.filter(function (g) { return g[1].length; }).map(function (g, n) {
      return '<hb-panel title="' + esc(g[0]) + '">' + table(g[1], "rem-g" + n, g[0]) + "</hb-panel>";
    }).join("");
    return seg + (html || '<p class="note">Напоминаний нет. Поставьте первое кнопкой «Напомнить».</p>');
  }
  function render() {
    document.querySelectorAll("[data-rem-list]").forEach(function (box, i) { box.innerHTML = view(box.getAttribute("data-rem-list"), i); });
    window.HBLive.apply();
  }

  /* окно «Напомнить» и «Перенести»: одно на страницу, создаётся при первом открытии */
  var editing = "";
  function modal() {
    var d = document.getElementById("rem-modal");
    if (d) return d;
    var box = document.createElement("div");
    box.innerHTML = '<hb-modal id="rem-modal" title="Новое напоминание" icon="calendar"><div class="stack">' +
      '<hb-textarea id="rem-text" label="Что сделать" rows="2"></hb-textarea><hb-when id="rem-when" label="Когда" past></hb-when>' +
      '<div data-rem-rep><hb-select label="Повтор"><hb-option value="" selected>Не повторять</hb-option><hb-option value="day">Каждый день</hb-option><hb-option value="week">Каждую неделю</hb-option><hb-option value="month">Каждый месяц</hb-option></hb-select></div>' +
      '<div data-rem-to><hb-select label="Кому">' + STAFF.map(function (n) { return '<hb-option value="' + n + '"' + ">" + n + "</hb-option>"; }).join("") + "</hb-select></div>" +
      '<div data-rem-type><hb-select label="Привязать к"><hb-option value="" selected>Без ссылки</hb-option>' + TYPES.map(function (t) { return '<hb-option value="' + t[0] + '">' + t[1] + "</hb-option>"; }).join("") + '</hb-select></div>' +
      '<div data-rem-ref></div></div><button slot="foot" type="button" class="btn btn--acc" data-hb-rem-save>Сохранить</button></hb-modal>';
    document.body.appendChild(box);
    return document.getElementById("rem-modal");
  }
  function refsOf(type) {
    if (type === "project") return PROJECTS.map(function (n) { return "project:" + n; });
    if (type === "req") return ids("req").concat(ids("app")).filter(function (e) { return !!get(e, "client") && get(e, "status") !== "lost"; });
    /* дубли одной записи (то же имя и телефон) показываются один раз */
    var seen = {};
    return ids(type).filter(function (e) {
      var n = get(e, "name"), k = n + "|" + field(e, "phone");
      if (!n || n === "-" || seen[k]) return false;
      return (seen[k] = true);
    });
  }
  function field(e, f) { var v = get(e, f); return v && v !== "-" ? String(v) : ""; }
  var STAGE = { "new": "Новая", unclassified: "Неразобранная", qualification: "Квалификация", "in-work": "В работе", selection: "Подбор", showing: "Показ", booking: "Бронь", deal: "Покупка", won: "Покупка закрыта", paused: "Пауза", lost: "Потеряна", spam: "Спам" };
  /* вторая строка результата поиска: по ней различаются одинаковые имена */
  function second(e, type) {
    var parts = type === "client" ? [field(e, "phone")] : type === "agent" ? [field(e, "company") || field(e, "phone")] : type === "partner" ? [field(e, "country")] :
      type === "req" ? [field(e, "hb") || e.slice(e.indexOf(":") + 1), field(e, "country"), STAGE[field(e, "status")]] : [];
    return parts.filter(Boolean).join(" · ");
  }
  /* второй шаг привязки: поиск только по выбранному типу */
  function fillRef(d, type, ref) {
    var box = d.querySelector("[data-rem-ref]");
    var label = (TYPES.filter(function (t) { return t[0] === type; })[0] || [])[1];
    box.innerHTML = !type ? "" : '<hb-select id="rem-ref" label="' + label + ': имя или номер" placeholder="Найти по имени или номеру" search="on">' + refsOf(type).map(function (e) {
      var name = type === "req" ? field(e, "clientName") || (field(e, "client") && field(field(e, "client"), "name")) || refName(e) : refName(e).replace(/^(Агент|Клиент|Партнёр|Проект): /, ""), sub = second(e, type);
      return '<hb-option value="' + esc(e) + '" short="' + esc(name + (type === "req" ? " · " + (field(e, "hb") || e.slice(e.indexOf(":") + 1)) : "")) + '"' + (e === ref ? " selected" : "") + "><span>" + esc(name) + (sub ? '<br><span class="note">' + esc(sub) + "</span>" : "") + "</span></hb-option>"; }).join("") + "</hb-select>";
  }
  function openModal(id, ref, opener) {
    var d = modal();
    editing = id;
    d.querySelector(".modal__head h2").textContent = id ? "Перенести напоминание" : "Новое напоминание";
    document.getElementById("rem-text").value = id ? get(id, "text") : "";
    document.getElementById("rem-when-d").value = ru(id ? get(id, "date") : "2026-12-15");
    document.getElementById("rem-when-t").value = id ? get(id, "time") : "10:00";
    var link = (id ? get(id, "ref") : ref) || "", type = link === "-" ? "" : link.slice(0, link.indexOf(":"));
    if (type === "app" || type === "prj") type = "req";
    window.HB.selectSet(d.querySelector("[data-rem-type] .cs"), type);
    window.HB.selectSet(d.querySelector("[data-rem-to] .cs"), id ? whom(id) : me() || ME);
    fillRef(d, type, link);
    window.HB.selectSet(d.querySelector("[data-rem-rep] .cs"), id ? get(id, "repeat") : "");
    window.HB.open(d, opener);
  }
  function save() {
    var text = document.getElementById("rem-text").value.trim();
    var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(document.getElementById("rem-when-d").value.trim());
    var time = document.getElementById("rem-when-t").value.trim();
    if (!text || !m || !/^([01]?\d|2[0-3]):[0-5]\d$/.test(time)) { window.HBLive.toast("Заполните текст, дату и время в виде ЧЧ:ММ", "info"); return; }
    var id = editing || "rem:u" + Date.now(), pick = modal().querySelector("[data-rem-ref] .cs"), ref = (pick && window.HB.selectValue(pick)) || "";
    var vals = { owner: role(), date: m[3] + "-" + m[2] + "-" + m[1], time: (time.length === 4 ? "0" : "") + time, text: text, ref: ref, to: window.HB.selectValue(modal().querySelector("[data-rem-to] .cs")) || ME, done: "0", repeat: window.HB.selectValue(modal().querySelector("[data-rem-rep] .cs")) || "" };
    Object.keys(vals).forEach(function (f) { window.HBLive.set(id, f, vals[f]); });
    if (ref && ref.indexOf("project:") !== 0) window.HBLive.run("log:" + ref + "|status|calendar|in|" + (editing ? "Напоминание перенесено" : "Поставлено напоминание") + " на " + ru(vals.date) + " " + vals.time + "|{#rem-text}; toast:-");
    window.HB.close(modal());
    render();
    window.HBLive.toast(editing ? "Напоминание перенесено на " + ru(vals.date) : "Напоминание поставлено на " + ru(vals.date), "ok");
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var b;
    if ((b = t.closest("[data-hb-rem-new]"))) openModal("", b.getAttribute("data-hb-rem-new"), b);
    else if ((b = t.closest("[data-hb-rem-move]"))) openModal(b.getAttribute("data-hb-rem-move"), "", b);
    else if ((b = t.closest("[data-hb-rem-done]"))) {
      var id = b.getAttribute("data-hb-rem-done"), was = get(id, "done") === "1", rep = get(id, "repeat"), date = get(id, "date");
      var next = !was && rep ? nextDate(date, rep) : "";
      if (next) window.HBLive.set(id, "date", next); else window.HBLive.set(id, "done", was ? "0" : "1");
      render();
      window.HBLive.toast(was ? "Напоминание возвращено" : next ? "Сделано, следующее " + ru(next) : "Отмечено сделанным", "ok", function () {
        if (next) window.HBLive.set(id, "date", date); else window.HBLive.set(id, "done", was ? "1" : "0");
        render();
      });
    } else if ((b = t.closest("[data-hb-rem-cancel]"))) {
      var gone = b.getAttribute("data-hb-rem-cancel");
      window.HBLive.set(gone, "exists", "0");
      render();
      window.HBLive.toast("Напоминание отменено", "ok", function () { window.HBLive.set(gone, "exists", "1"); render(); });
    } else if ((b = t.closest("[data-hb-rem-view]"))) { shown = b.getAttribute("data-hb-rem-view"); render(); }
    else if ((b = t.closest("[data-hb-rem-week]"))) { var step = +b.getAttribute("data-hb-rem-week"); weekShift = step ? weekShift + step : 0; render(); }
    else if ((b = t.closest("[data-hb-rem-kind]"))) { kind = b.getAttribute("data-hb-rem-kind"); render(); }
    else if (t.closest("[data-hb-rem-late]")) { opened = !opened; render(); }
    else if ((b = t.closest("[data-hb-rem-scope]"))) { scope = b.getAttribute("data-hb-rem-scope"); render(); }
    else if (t.closest("[data-rem-type] [role=option]")) setTimeout(function () { var d = modal(); fillRef(d, window.HB.selectValue(d.querySelector("[data-rem-type] .cs")) || "", ""); }, 0);
    else if (t.closest("[data-hb-rem-save]")) save();
    else if (t.closest("[data-mock-role-btn]")) setTimeout(render, 0);
  });
  document.addEventListener("hb-live-ready", render);
  window.addEventListener("storage", function () { if (window.HBLive) render(); });
})();
