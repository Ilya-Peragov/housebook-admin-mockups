/* Люди платформы для «Сводки» и списка агентов (HBR-269, Ксения): имена, страны и даты регистрации берутся из общих данных,
   здесь только то, чего в них нет: источник регистрации, входы, инструменты и причина отключения (всё вымышленное). */
(function () {
  var EXTRA = {
    "agent:usr_a1c9f2": { source: "Приглашение агента", logins: 48, last: 0, tools: ["Передача клиента", "Подборки", "Сайт агента"] },
    "agent:usr_b7e310": { source: "Сайт Housebook", logins: 6, last: 2, tools: ["Передача клиента", "Подборки"] },
    "agent:usr_c04d77": { source: "Telegram-бот", logins: 12, last: 40, tools: ["Сайт агента"], reason: "Заблокирована за спам клиентам" },
    "agent:usr_d19a03": { source: "Сайт Housebook", logins: 3, last: 120, tools: ["Передача клиента"], reason: "Приостановлен: не подписано новое соглашение" },
    "agent:usr_e55b19": { source: "Прямая ссылка", logins: 1, last: 4, tools: [] },
    "agent:usr_g4m0v8": { source: "Приглашение компании", logins: 15, last: 1, tools: ["Передача клиента"] },
    "puser:usr_8f21c4": { source: "Приглашение отдела", logins: 61, last: 0, tools: ["Подборки"], reg: "2026-03-12" },
    "puser:usr_3a97d0": { source: "Приглашение отдела", logins: 9, last: 20, tools: ["Подборки"], reg: "2026-05-18", reason: "Доступ закрыт: договор на переподписании" },
    "puser:usr_52b6e8": { source: "Приглашение отдела", logins: 22, last: 5, tools: [], reg: "2026-09-30" },
    "puser:usr_77ab10": { source: "Заявка на подключение", logins: 0, last: null, tools: [], reg: "2026-12-09", reason: "Доступ ещё не выдан" }
  };
  var DEV = ["2026-02-10", "2026-04-22", "2026-07-15", "2026-08-03", "2026-10-11", "2026-11-05", "2026-11-27", "2026-12-11"];
  var DAYS = { "Неделя": 7, "Месяц": 30, "Квартал": 90, "Год": 365 };
  var TODAY = new Date(2026, 11, 14);
  function ago(iso) { return Math.round((TODAY - new Date(iso + "T00:00:00")) / 86400000); }
  function get(e, f) { var v = window.HBLive.get(e, f); return v && v !== "-" ? String(v) : ""; }
  function all() {
    var out = [];
    Object.keys(EXTRA).forEach(function (k) {
      var x = EXTRA[k], agent = k.indexOf("agent:") === 0;
      if (agent ? get(k, "asPartner") === "1" : get(k, "kind") === "agent") return;
      var p = { ent: k, role: agent ? "Агент" : "Локальный партнёр", name: get(k, "name"), country: get(k, "country") || "Страна не указана",
        reg: agent ? get(k, "registered") : x.reg, source: x.source, logins: x.logins, last: x.last, tools: x.tools };
      var off = agent ? /blocked|suspended|off/.test(get(k, "status")) : get(k, "access") === "closed";
      p.off = off ? x.reason || "Причина не записана" : "";
      out.push(p);
    });
    /* агент, переведённый в локальные партнёры, считается один раз: партнёром */
    Object.keys(EXTRA).forEach(function (k) {
      if (k.indexOf("agent:") || get(k, "asPartner") !== "1") return;
      var x = EXTRA[k];
      out.push({ ent: k, role: "Локальный партнёр", name: get(k, "name"), country: get(k, "country"), reg: get(k, "registered"), source: x.source, logins: x.logins, last: x.last, tools: x.tools, off: "" });
    });
    Object.keys(window.HBLIVE_DATA.seed).filter(function (k) { return /^dev:d\d$/.test(k) && get(k, "exists") === "1"; }).forEach(function (k) {
      var n = Number(k.slice(5)) - 1;
      if (DEV[n]) out.push({ ent: k, role: "Застройщик", name: get(k, "name"), country: get(k, "country"), reg: DEV[n], tools: [], logins: n % 3 ? 4 : 1, last: n * 9, off: "" });
    });
    return out;
  }
  function href(p) {
    var cards = { "agent:usr_a1c9f2": 1, "agent:usr_b7e310": 2, "agent:usr_c04d77": 3, "agent:usr_d19a03": 4, "agent:usr_e55b19": 5 };
    var pc = { "puser:usr_8f21c4": 1, "puser:usr_3a97d0": 2, "puser:usr_52b6e8": 3 };
    if (p.ent === "agent:usr_g4m0v8") return "37-agenty-list.html?open=a-card-staff";
    if (cards[p.ent]) return "37-agenty-list.html?open=a-card-" + cards[p.ent];
    if (pc[p.ent]) return "30-partnery-list.html?open=p-card-" + pc[p.ent];
    return p.role === "Застройщик" ? "49-katalog-developers.html" : "30-partnery-list.html";
  }
  window.HBPeople = { all: all, extra: EXTRA };
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  var lists = [];
  function num(n, title, people, col) {
    lists.push({ title: title, people: people, col: col });
    return '<button type="button" class="btn btn--link btn--s" data-hb-proxy data-who="' + (lists.length - 1) + '" data-roles="admin rpo mpo rm mar mi">' + n + "</button>";
  }
  function table(head, rows) {
    return '<table class="tbl tbl--stack"><thead><tr>' + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return '<td data-label="' + head[i] + '">' + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
  }
  var closed = {};
  function block(title, body) { return '<details class="disclose"' + (closed[title] ? "" : " open") + ' data-people="' + title + '"><summary>' + title + "</summary>" + body + "</details>"; }
  function render() {
    var box = document.getElementById("people-box");
    if (!box || !window.HBLive) return;
    var period = get("ovp:svodka", "period") || "Неделя", country = get("ovp:svodka", "country") || "Все страны", days = DAYS[period] || 7;
    var u = all().filter(function (p) { return country === "Все страны" || p.country === country; });
    var key = period + country + JSON.stringify(u);
    if (box.__key === key) return;
    box.__key = key; lists = [];
    var roles = ["Агент", "Локальный партнёр", "Застройщик"];
    var by = function (list, role) { return list.filter(function (p) { return p.role === role; }); };
    var html = block("Пользователи за период", table(["Роль", "Регистрации", "Возвраты", "Активные"], roles.map(function (r) {
      var a = by(u, r), reg = a.filter(function (p) { return p.reg && ago(p.reg) <= days; });
      var back = a.filter(function (p) { return p.last !== null && p.last <= days && p.logins > 1 && ago(p.reg) > days; });
      var act = a.filter(function (p) { return p.logins > 1; });
      return [r, num(reg.length, r + ": регистрации", reg), num(back.length, r + ": вернулись", back), num(act.length, r + ": вошли больше раза", act)];
    })));
    html += block("Удержание", table(["Срок", "Вернулись", "Доля"], [7, 30, 90].map(function (n) {
      var base = u.filter(function (p) { return p.reg && ago(p.reg) >= n; }), back = base.filter(function (p) { return p.logins > 1 && p.last !== null && p.last <= n; });
      return [n + " дней", num(back.length, "Удержание " + n + " дней", back), base.length ? Math.round(back.length / base.length * 100) + "%" : "нет данных"];
    })));
    var off = u.filter(function (p) { return p.off; }), reasons = {};
    off.forEach(function (p) { var k = p.role + "|" + p.off; (reasons[k] = reasons[k] || []).push(p); });
    html += block("Отключены сейчас", '<p class="note">Всего: ' + num(off.length, "Отключены сейчас", off, "off") + "</p>" + (off.length ? table(["Роль", "Причина", "Людей"], Object.keys(reasons).sort().map(function (k) {
      var a = reasons[k]; return [a[0].role, a[0].off, num(a.length, a[0].role + ": " + a[0].off, a, "off")]; })) : ""));
    var countries = {};
    u.forEach(function (p) { if (p.role !== "Застройщик") (countries[p.country] = countries[p.country] || []).push(p); });
    html += block("Страны агентов и партнёров", table(["Страна", "Агенты", "Локальные партнёры"], Object.keys(countries).sort(function (a, b) { return countries[b].length - countries[a].length; }).map(function (c) {
      var ag = by(countries[c], "Агент"), pa = by(countries[c], "Локальный партнёр"); return [c, num(ag.length, c + ": агенты", ag), num(pa.length, c + ": локальные партнёры", pa)]; })));
    var src = {};
    by(u, "Агент").forEach(function (p) { (src[p.source] = src[p.source] || []).push(p); });
    html += block("Источник регистрации агентов", table(["Источник", "Агенты"], Object.keys(src).sort().map(function (s) { return [s, num(src[s].length, "Источник: " + s, src[s])]; })));
    html += block("Инструменты за период", table(["Инструмент", "Пользователей"], ["Передача клиента", "Подборки", "Сайт агента"].map(function (t) {
      var a = u.filter(function (p) { return p.tools.indexOf(t) >= 0 && p.last !== null && p.last <= days; }); return [t, num(a.length, t + ": кто пользовался", a)]; })));
    box.innerHTML = '<p class="note">Период: ' + esc(period) + ". Страна: " + esc(country) + ". Число открывает список людей.</p>" + html;
  }
  function open(i, opener) {
    var l = lists[i], old = document.getElementById("who-people");
    if (old) old.closest("[data-who-box]").remove();
    var w = document.createElement("div"); w.setAttribute("data-who-box", "");
    var head = l.col === "off" ? ["Имя", "Роль", "Причина"] : ["Имя", "Роль", "Страна"];
    w.innerHTML = '<hb-drawer id="who-people" title="' + esc(l.title) + '" width="620">' + (l.people.length ? table(head, l.people.map(function (p) {
      return ['<a href="' + href(p) + '">' + esc(p.name) + "</a>", p.role, esc(l.col === "off" ? p.off : p.country)]; })) : '<p class="note">Людей нет.</p>') + "</hb-drawer>";
    document.body.appendChild(w);
    window.HB.open(document.getElementById("who-people"), opener);
  }
  window.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-who]");
    if (b) open(Number(b.getAttribute("data-who")), b);
  });
  document.addEventListener("toggle", function (e) { var t = e.target.getAttribute && e.target.getAttribute("data-people"); if (t) closed[t] = !e.target.open; }, true);
  ["hb-live-ready", "hb-live-applied", "click", "hb-change"].forEach(function (n) { document.addEventListener(n, function () { setTimeout(render, 80); }); });
})();
