/* Карточка клиента (страница 25): блоки строятся из заявок клиента (HBLive) и его истории (live-data-istorii.js), в разметке их значений нет.
   Подключается на странице после mock.js; перерисовывает блок, когда меняются данные. */
(function () {
  "use strict";
  var MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  var CODES = [["+971", "ОАЭ"], ["+77", "Казахстан"], ["+79", "Россия"], ["+90", "Турция"], ["+34", "Испания"], ["+66", "Таиланд"], ["+357", "Кипр"], ["+351", "Португалия"], ["+972", "Израиль"]];
  var KIND = { req: "Заявка клиента", app: "Подбор страны", prj: "Проект" };
  var PAGE = { req: "22-zayavki-card-request.html", app: "23-zayavki-card-cs.html", prj: "23-zayavki-card-cs.html" };
  var SEE = ' data-roles="admin rpo mpo mi"';
  function get(e, f) { return window.HBLive.get(e, f); }
  function has(v) { return v && v !== "-"; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  /* "ДД.ММ[.ГГГГ] ЧЧ:ММ" -> Date (год демо 2026) */
  function at(s) {
    var m = /(\d{2})\.(\d{2})(?:\.(\d{4}))?(?:,?\s+(\d{1,2}):(\d{2}))?/.exec(String(s || ""));
    return m ? new Date(+(m[3] || 2026), m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)) : null;
  }
  function full(d) { return p2(d.getDate()) + "." + p2(d.getMonth() + 1) + "." + d.getFullYear() + " " + p2(d.getHours()) + ":" + p2(d.getMinutes()); }
  function iso(d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + "T" + p2(d.getHours()) + ":" + p2(d.getMinutes()); }
  function plus(d, min) { return new Date(d.getTime() + min * 60000); }
  function num(e) { var n = get(e, "number"); if (!has(n)) n = get(e, "hb"); return has(n) ? n : e.slice(e.indexOf(":") + 1); }
  var ALL = null;
  function ofType(t) {
    return Object.keys(window.HBLIVE_DATA.seed).filter(function (k) { return k.indexOf(t + ":") === 0; });
  }
  function apps(client) {
    return ofType("req").concat(ofType("app"), ofType("prj")).filter(function (e) { return get(e, "client") === client && get(e, "exists") !== "0"; });
  }
  function partnerOf(e) { var p = get(e, "partner"); return has(p) && p.indexOf("partner:") === 0 ? { name: get(p, "name"), who: get(p, "closer"), country: get(p, "country") } : null; }

  /* всё о клиенте одним объектом: им же пользуется проверка данных */
  function model(client) {
    var H = window.HB_ISTORII[client] || { t: [], s: [], note: "" }, list = apps(client), ev = [], msgs = 0, sent = 0;
    var name = get(client, "name"), closedAt = null, said = [];
    (H.t || []).forEach(function (line) {
      var i = line.indexOf("|"), j = line.indexOf("|", i + 1), d = at(line.slice(0, i)), code = line.slice(i + 1, j), text = line.slice(j + 1);
      var cut = code.indexOf("@"), c = cut < 0 ? code : code.slice(0, cut), who = cut < 0 ? "" : code.slice(cut + 1);
      var e = { d: d, text: text, type: "sys", tone: "sys", icon: "file-text" };
      if (c === "c" || c === "ct") { e.type = c === "c" ? "wa" : "tg"; e.tone = "wa"; e.icon = "message-circle"; e.title = "Клиент написал"; e.meta = (c === "c" ? "WhatsApp" : "Telegram") + " · клиент"; msgs++; }
      else if (c === "cf") { e.title = "Обращение клиента"; e.meta = "Платформа · клиент"; e.tone = "in"; msgs++; }
      else if (c === "cp") { e.type = "wa"; e.tone = "in"; e.icon = "phone"; e.title = "Звонок"; e.meta = "Телефон"; msgs++; }
      else if (c === "a") { e.title = "Сообщение агента"; e.meta = "Платформа · " + who; said.push(who); e.icon = "users"; msgs++; }
      else if (c === "ai") { e.type = "wa"; e.tone = "ai"; e.icon = "sparkles"; e.title = "Ответил помощник"; e.meta = "WhatsApp · помощник"; }
      else if (c === "m") { e.type = "wa"; e.tone = "in"; e.icon = "send"; e.title = "Сообщение клиенту"; e.meta = "WhatsApp · " + who; sent++; }
      else if (c === "p") { e.title = "Заметка"; e.meta = "Платформа · " + who; e.icon = "pencil"; }
      else if (c === "x") { e.title = "Уведомление не доставлено"; e.meta = "Платформа"; e.tone = "bad"; e.icon = "triangle-alert"; e.to = who; }
      else { e.title = text; e.meta = "Платформа"; e.text = ""; e.icon = "check"; if (/^(Закрыт|Договор расторгнут|Договор закрыт|Покупка закрыта|Помечено)/.test(text)) closedAt = d; }
      e.code = c;
      ev.push(e);
    });
    var owners = [], notes = [];
    list.forEach(function (e) {
      var type = e.slice(0, 3), made = at(get(e, "created"));
      if (!made) return;
      ev.push({ d: made, type: "sys", tone: "sys", icon: "file-text", title: (type === "req" ? "Создана заявка клиента " : "Создана заявка " + KIND[type] + " ") + num(e), meta: "Платформа", text: "", card: e, page: PAGE[type] });
      var p = partnerOf(e), own = get(e, "owner"), st = get(e, "status");
      var closed = /^(lost|won|spam)$/.test(st), end = closed ? (closedAt && closedAt > made ? closedAt : plus(made, 60 * 24)) : null;
      if (p && type !== "req") {
        var acc = at(get(e, "acceptedAt"));
        var ac = get(e, "accept"); if (!acc && (ac === "accepted" || (!has(ac) && st !== "new"))) acc = plus(made, 14);
        notes.push({ d: plus(made, 1), k: "Новая заявка партнёру", to: p.who, ok: true });
        if (acc) {
          owners.push({ w: p.who, sub: p.name, r: "Партнёр, " + p.country, f: acc, t: end, app: num(e) });
          ev.push({ d: acc, type: "sys", tone: "sys", icon: "users", title: "Партнёр принял заявку " + num(e), meta: "Платформа · " + p.who, text: "", card: e, page: PAGE[type] });
        }
      }
      if (has(own)) owners.push({ w: own, sub: "Housebook", r: "Сотрудник", f: plus(made, 5), t: end, app: num(e) });
      if (st === "booking") notes.push({ d: plus(made, 90), k: "Клиенту: бронь принята", to: name, ok: true });
      if (/^(deal|won)$/.test(st)) notes.push({ d: plus(made, 90), k: "Клиенту: договор получен", to: name, ok: true });
    });
    ev = ev.filter(function (e) { return e.d; }).sort(function (a, b) { return b.d - a.d; });
    var spam = list.some(function (e) { return get(e, "status") === "spam"; });
    var first = ev.length ? ev[ev.length - 1].d : null;
    if (list.length && !spam && first) notes.push({ d: plus(first, 2), k: "Клиенту: обращение получено", to: name, ok: true });
    ev.forEach(function (e) { if (e.code === "x") notes.push({ d: e.d, k: "Заявка ждёт ответа партнёра", to: e.to, ok: false, why: e.text }); });
    if (H.fail) H.fail.forEach(function (f) { notes.push({ d: at(f[0]), k: f[1], to: f[2], ok: false, why: f[3] }); });
    notes.sort(function (a, b) { return b.d - a.d; });
    if (!owners.length) {
      var ai = ev.filter(function (e) { return e.tone === "ai"; }).pop();
      if (ai) owners.push({ w: "Помощник", sub: "Housebook", r: "Помощник", f: ai.d, t: null, app: list.length ? num(list[0]) : "-" });
    }
    owners.sort(function (a, b) { return b.f - a.f; });
    var colls = (H.s || []).map(function (line) {
      var a = line.split("|");
      return { d: at(a[0]), title: a[1], opens: +a[2], like: +a[3], dis: +a[4] };
    });
    ofType("coll").forEach(function (c) {
      if (get(c, "client") !== name || colls.some(function (x) { return x.title === get(c, "title"); })) return;
      var s = get(c, "state");
      colls.push({ title: get(c, "title"), opens: s === "draft" || s === "sent" ? 0 : 3, like: s === "react" ? 2 : 0, dis: 0, draft: s === "draft" });
    });
    var cold = (H.cold || []).slice();
    ofType("cold").forEach(function (c) {
      var card = get(c, "card");
      if (!has(card) || get(card, "client") !== client) return;
      var ag = get(card, "sourcer"), st = get(card, "status");
      cold.push({ who: has(ag) ? get(ag, "name") : "Агент", co: has(ag) ? get(ag, "company") : "", st: st === "lost" ? "lost" : "new",
        stLabel: st === "lost" ? "Закрыт" : "Новый", text: has(get(c, "owner")) ? "Обзванивает " + get(c, "owner") : "Ждёт звонка", at: get(card, "created").slice(0, 10) });
    });
    var agents = [];
    list.forEach(function (e) { var a = get(e, "sourcer"); if (has(a) && agents.indexOf(a) < 0) agents.push(a); });
    var linked = client === "client:morozov" ? ["lnk:rq_u9a11", "lnk:rq_u9a27"].filter(function (l) { return get(l, "linked") === "1"; }).length : 0;
    return { client: client, name: name, note: H.note, ev: ev, owners: owners, notes: notes, colls: colls, cold: cold, apps: list,
      countries: list.filter(function (e) { return e.indexOf("req:") !== 0; }).length + linked,
      reqs: list.filter(function (e) { return e.indexOf("req:") === 0; }).length + linked,
      agents: agents.map(function (a) { return get(a, "name"); }).concat(said).filter(function (a, i, all) { return all.indexOf(a) === i; }), msgs: msgs, last: ev.length ? ev[0].d : null };
  }

  function cell(a, b, sort) { return "<hb-cell" + (sort != null ? ' sort="' + sort + '"' : "") + '><span class="hbct__l1">' + esc(a) + "</span>" + (b ? '<span class="hbct__l2">' + esc(b) + "</span>" : "") + "</hb-cell>"; }
  function badge(st, label) { return '<hb-cell><hb-badge status="' + st + '">' + esc(label) + "</hb-badge></hb-cell>"; }
  function panel(title, id, body, extra) { return '<hb-panel title="' + title + '" id="' + id + '">' + (extra || "") + body + "</hb-panel>"; }
  function note(t) { return '<p class="note">' + esc(t) + "</p>"; }
  function table(id, label, min, cols, rows) {
    return '<hb-col-table id="' + id + '" label="' + label + '" min-width="' + min + 'px">' + cols.map(function (c, i) {
      return '<hb-col key="c' + i + '" label="' + c[0] + '" width="' + c[1] + '"' + (c[2] ? " " + c[2] : "") + "></hb-col>";
    }).join("") + rows.map(function (r, i) { return '<hb-row key="' + id + i + '">' + r + "</hb-row>"; }).join("") + "</hb-col-table>";
  }

  var PARTS = {
    kpi: function (m) {
      return '<hb-kpi-grid cols="4"><hb-kpi label="Заявок" value="' + m.countries + '" note="без заявок клиента со странами" tip="Считаются подборы стран, проекты и заявки клиента без страны."></hb-kpi>' +
        '<hb-kpi label="Заявки клиента" value="' + m.reqs + '" note="заявки клиента в Bitrix"></hb-kpi>' +
        '<hb-kpi label="Агентов" value="' + m.agents.length + '"' + (m.agents.length > 1 ? ' tone="warn"' : "") + ' note="' + esc(m.agents.join(", ") || "пришёл без агента") + '"></hb-kpi>' +
        '<hb-kpi label="Обращений" value="' + m.msgs + '" note="за всё время"></hb-kpi></hb-kpi-grid>';
    },
    cold: function (m) {
      if (!m.cold.length) return "";
      return panel("Холодные контакты агентов", "sec-cold", table("cold-list", "Холодные контакты", 720,
        [["Кто передал", "minmax(160px, 1fr)", "primary"], ["Статус", "150px"], ["Комментарий", "minmax(200px, 1.4fr)"], ["Дата", "110px"]],
        m.cold.map(function (c) { return cell(c.who, c.co) + badge(c.st, c.stLabel) + cell(c.text) + cell(c.at, "", iso(at(c.at))); })),
        '<a slot="actions" class="btn btn--s" href="13-zayavki-b2b-cold.html"' + SEE + ">Холодная база</a>");
    },
    colls: function (m) {
      if (!m.colls.length) return panel("Подборки и реакции", "sec-collections", note(m.note || "Подборку ещё не отправляли, заявка только пришла."));
      return panel("Подборки и реакции", "sec-collections", table("coll-list", "Подборки клиента", 760,
        [["Подборка", "minmax(200px, 1.4fr)", "primary"], ["Статус", "130px"], ["Открытия", "100px", "numeric"], ["Реакции", "170px"], ["Ссылка", "160px"]],
        m.colls.map(function (c) {
          var st = c.draft ? ["paused", "Черновик"] : c.opens ? ["in-work", "Отправлена"] : ["new", "Не открыта"];
          return cell(c.title, c.d ? full(c.d) : "") + badge(st[0], st[1]) + cell(String(c.opens), "", c.opens) +
            cell(c.like + " нравится, " + c.dis + " нет") + '<hb-cell><a class="hbct__l1" href="43-agenty-collections.html"' + SEE + ">Открыть ссылку</a></hb-cell>";
        })));
    },
    owners: function (m) {
      if (!m.owners.length) return panel("Кто вёл чат", "sec-owners", note(m.apps.length ? "Чат ещё никто не взял." : "Переписки с этим клиентом ещё не было."));
      return panel("Кто вёл чат", "sec-owners", table("owners-list", "Кто и когда вёл чат", 760,
        [["Кто вёл", "minmax(180px, 1.2fr)", "primary"], ["Роль", "160px"], ["С", "140px"], ["По", "140px"], ["Заявка", "130px"]],
        m.owners.map(function (o) { return cell(o.w, o.sub) + cell(o.r) + cell(full(o.f), "", iso(o.f)) + cell(o.t ? full(o.t) : "идёт сейчас") + cell(o.app === "-" ? "Без заявки" : o.app); })));
    },
    notes: function (m) {
      if (!m.notes.length) return panel("Уведомления", "sec-notices", note("Уведомлять было не о чем: партнёр не назначен, клиенту писать не нужно."));
      return panel("Уведомления", "sec-notices", table("notices-list", "Уведомления клиенту и о клиенте", 860,
        [["Когда", "140px"], ["Тип", "minmax(180px, 1.2fr)", "primary"], ["Получатель", "minmax(160px, 1fr)"], ["Доставка", "140px"], ["Причина", "minmax(180px, 1fr)"]],
        m.notes.map(function (n) { return cell(full(n.d), "", iso(n.d)) + cell(n.k) + cell(n.to) + badge(n.ok ? "in-work" : "lost", n.ok ? "Доставлено" : "Не доставлено") + cell(n.ok ? "Без ошибок" : n.why); })));
    },
    events: function (m) {
      var days = [], byDay = {};
      m.ev.forEach(function (e) {
        if (e.code === "s") return; /* служебные строки программы собраны отдельно */
        var k = e.d.getDate() + " " + MONTHS[e.d.getMonth()];
        if (!byDay[k]) { byDay[k] = []; days.push(k); }
        byDay[k].push('<hb-event type="' + e.type + '" tone="' + e.tone + '" icon="' + e.icon + '" title="' + esc(e.title) + '" meta="' + esc(e.meta) + '" time="' + p2(e.d.getHours()) + ":" + p2(e.d.getMinutes()) + '"' +
          (e.card ? ' href="' + e.page + '" data-card="' + e.card + '"' : "") + ">" + esc(e.to ? e.to + ": " + e.text : e.text) + "</hb-event>");
      });
      return panel("Лента событий", "sec-events", '<hb-day-timeline label="Лента событий клиента" lg data-events="$">' +
        '<hb-option value="all" selected>Все каналы</hb-option><hb-option value="wa">WhatsApp</hb-option><hb-option value="tg">Telegram</hb-option><hb-option value="sys">Платформа</hb-option>' +
        days.map(function (k) { return '<hb-day label="' + k + '">' + byDay[k].join("") + "</hb-day>"; }).join("") + "</hb-day-timeline>" +
        (m.ev.length ? "" : note(m.note || "Событий ещё не было.")) + service(m));
    },
    tree: function (m) { return m.apps.length ? "" : note("Заявок у клиента ещё нет."); }
  };

  function service(m) {
    var s = m.ev.filter(function (e) { return e.code === "s"; });
    return s.length ? '<hb-disclose summary="Служебные события: ' + s.length + '">' + s.map(function (e) { return note(full(e.d) + " · " + e.title); }).join("") + "</hb-disclose>" : "";
  }

  function facts(card, m) {
    var phone = get(m.client, "phone").replace(/\s/g, ""), digits = phone.replace(/\D/g, "");
    var code = CODES.filter(function (c) { return phone.indexOf(c[0]) === 0; })[0];
    var v = {
      country: code ? code[1] : "Номер не записан",
      wa: digits ? "wa_" + digits + " (основной)" + (m.client === "client:morozov" ? ", wa_" + digits + "-add (линия 28)" : "") : "Нет чата",
      last: m.last ? full(m.last) : "Ещё не было"
    };
    Object.keys(v).forEach(function (k) {
      card.querySelectorAll('[data-cc-fact="' + k + '"]').forEach(function (el) { if (el.textContent !== v[k]) el.textContent = v[k]; });
    });
  }

  var busy = false;
  function render() {
    if (busy || !window.HBLive || !window.HB_ISTORII) return;
    var card = document.querySelector('[data-card-tpl="client"]');
    if (!card) return;
    var client = card.getAttribute("data-ent"), m = model(client), changed = false;
    facts(card, m);
    card.querySelectorAll("[data-cc]").forEach(function (host) {
      var html = PARTS[host.getAttribute("data-cc")](m);
      if (host.__html === html) return;
      host.__html = html; host.innerHTML = html; changed = true;
    });
    /* живые события действий (store) дописываются в только что построенную ленту */
    if (changed) { busy = true; window.HBLive.apply(); busy = false; }
  }
  window.HBClientCard = { model: model };
  document.addEventListener("hb-live-applied", render);
  document.addEventListener("hb-live-ready", render);
})();
