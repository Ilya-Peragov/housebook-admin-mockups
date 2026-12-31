/* Движок «Обычная админка» для макетов (спецификация: _shared/LIVE.md, разделы 3 и 4).
   Подключается из mock.js (после live-data.js), всегда (режим один). Страницы его не подключают.
   В режиме «Макет» ничего не делает. Разметка размечается атрибутами: data-ent, data-f, data-f-as, data-show-if, data-hide-if,
   data-act, data-act-change, data-ctx, data-keep, data-cnt, data-cnt-sum, data-cnt-target, data-events, data-l-filter.
   Публичный интерфейс: window.HBLive = { get, set, apply, reset, run, toast }. */
(function () {
  "use strict";
  if (typeof window === "undefined" || (window.HBLive && window.HBLive.version)) return;

  var doc = typeof document !== "undefined" ? document : null;
  var NS = (function () { try { return sessionStorage.getItem("hb-ns") || ""; } catch (e) { return ""; } })(); /* своё пространство ключей для вкладки (параллельные проверки) */
  var KEY = "hblive-v1" + NS;
  var ROLE_KEY = "hbmock-role" + NS;

  /* ---------- данные демо ---------- */
  function deepMerge(dst, src) {
    if (!src || typeof src !== "object") return dst;
    Object.keys(src).forEach(function (k) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") return;
      var v = src[k];
      if (v && typeof v === "object" && !Array.isArray(v)) {
        if (!dst[k] || typeof dst[k] !== "object" || Array.isArray(dst[k])) dst[k] = {};
        deepMerge(dst[k], v);
      } else dst[k] = v;
    });
    return dst;
  }
  function ensureData() {
    var d = window.HBLIVE_DATA = window.HBLIVE_DATA || {};
    d.types = d.types || {}; d.seed = d.seed || {}; d.people = d.people || {};
    var pend = window.HBLIVE_PENDING;
    if (pend && pend.length) { window.HBLIVE_PENDING = []; pend.forEach(function (x) { deepMerge(d, x); }); }
    if (typeof window.HBLiveDefine !== "function" || window.HBLiveDefine.__stub) {
      window.HBLiveDefine = function (x) { deepMerge(window.HBLIVE_DATA, x); };
    }
    return d;
  }
  var data = ensureData;

  /* ---------- хранилище: localStorage["hblive-v1"] = { fields, events, ctx } ---------- */
  function emptyStore() { return { fields: {}, events: {}, ctx: {} }; }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && typeof s === "object") return { fields: s.fields || {}, events: s.events || {}, ctx: s.ctx || {} };
    } catch (e) { /* пустое или битое хранилище: начинаем с начала */ }
    return emptyStore();
  }
  var store = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { warn("не удалось сохранить хранилище демо", e); }
  }
  function warn(msg, el) {
    if (typeof console !== "undefined") console.warn("hb-live: " + msg + (el ? " | " + desc(el) : ""));
  }
  function desc(el) {
    if (!el || !el.tagName) return String(el);
    return "<" + el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : "") + ">";
  }

  /* ---------- сущности и поля ---------- */
  function str(v) { return v == null ? "" : String(v); }
  function splitRef(s) {
    var i = s.lastIndexOf(".");
    return i < 0 ? null : { ent: s.slice(0, i).trim(), field: s.slice(i + 1).trim() };
  }
  /* Одна запись клиента на все очереди: «Неразобранные», «Холодная база», «Спам», «Распределение» берут срок, ответственного
     и следующий шаг из самой заявки (поле card). У очереди своё только то, почему заявка в неё попала. */
  var WORKF = /^(waitFrom|due|owner|nextText|nextAt|nextOwner|lastAt|lastBy|lastChannel)$/;
  var QUEUE_ENT = /^(unc|cold|spam|route):/;
  function home(ent, field) {
    if (!WORKF.test(field) || !QUEUE_ENT.test(ent)) return ent;
    var q = data().seed[ent], c = q && q.card;
    return c && data().seed[c] ? c : ent;
  }
  /* исходные значения макета: очередь знала о деле больше, чем заявка, поэтому переносим их в заявку один раз */
  function mergeQueues() {
    var seed = data().seed;
    ["route", "spam", "cold", "unc"].forEach(function (type) {
      Object.keys(seed).forEach(function (k) {
        var q = seed[k], c = q.card && seed[q.card];
        if (typeOf(k) !== type || !c || q.exists === "0") return;
        Object.keys(q).forEach(function (f) { if (WORKF.test(f) && !(type === "route" && q.state !== "none")) c[f] = q[f]; });
        /* кому звонят по холодной базе, тот уже в квалификации; отказ и закрытие звонка - потеря */
        if (type === "cold" && c.status === "new") c.status = /^(calling|answered)$/.test(q.status) ? "qualification" : /^(lost|closed)$/.test(q.status) ? "lost" : "new";
      });
    });
  }
  function seedOf(ent, field) {
    ent = home(ent, field);
    if (DERIVED[field] && !seedHas(ent, field)) return derive(ent, field, seedOf);
    var s = data().seed[ent];
    var v = s && Object.prototype.hasOwnProperty.call(s, field) ? s[field] : undefined;
    if (v === undefined && field === "exists") return "1";
    return str(v);
  }
  function seedHas(ent, field) { var m = data().seed[ent]; return !!(m && Object.prototype.hasOwnProperty.call(m, field)); }
  function changed(ent, field) { return !!(store.fields[ent] && Object.prototype.hasOwnProperty.call(store.fields[ent], field)); }
  function get(ent, field) {
    ent = home(ent, field);
    if (changed(ent, field)) return str(store.fields[ent][field]);
    if (DERIVED[field] && !seedHas(ent, field)) return derive(ent, field, get);
    return seedOf(ent, field);
  }
  function exists(ent) { return get(ent, "exists") !== "0"; }
  function typeOf(ent) { var i = ent.indexOf(":"); return i < 0 ? ent : ent.slice(0, i); }
  /* тип в счётчиках и фильтрах может быть списком: "app,req" */
  function typeIn(t, spec) { return String(spec).split(",").some(function (x) { return x.trim() === t; }); }
  function entitiesOf(type) {
    var seen = {}, out = [];
    [data().seed, store.fields].forEach(function (m) {
      Object.keys(m || {}).forEach(function (k) { if (typeIn(typeOf(k), type) && !seen[k]) { seen[k] = 1; out.push(k); } });
    });
    return out;
  }
  function valueDef(ent, field, value) {
    var t = data().types[typeOf(ent)];
    var f = t && t.fields && t.fields[field];
    var v = f && f.values && f.values[value];
    return v || null;
  }
  function hasDict(ent, field) {
    var t = data().types[typeOf(ent)];
    var f = t && t.fields && t.fields[field];
    return !!(f && f.values);
  }
  function setField(ent, field, value) {
    /* пауза: возврат на прежний этап, дата и причина видны в «Отложили покупку» (HBR-501 №12) */
    if (value === "@back") { var was = get(ent, "pausedFrom"); value = !was || was === "-" || was === "paused" ? (field === "step" ? "selection" : "in-work") : was; }
    if (field === "pauseUntil" && /\d/.test(String(value))) setField(ent, "backDate", /^\d{4}-/.test(String(value)) ? String(value).slice(0, 10).split("-").reverse().join(".") : String(value).slice(0, 10));
    if (field === "pauseReason") setField(ent, "backWhy", value);
    if (!ent || !field) return;
    ent = home(ent, field);
    if (moved && /^(req|app|prj):/.test(ent)) {
      if (/^(status|partner)$/.test(field) && str(value) !== get(ent, field)) (moved[ent] = moved[ent] || { from: get(ent, "status"), own: changed(ent, "nextText") ? get(ent, "nextText") : "" })[field] = 1;
      if (field === "nextText" && moved) explicit[ent] = 1;
    }
    if (journal) journal.f.push({ ent: ent, field: field, had: changed(ent, field), prev: changed(ent, field) ? store.fields[ent][field] : "" });
    if (!store.fields[ent]) store.fields[ent] = {};
    store.fields[ent][field] = str(value);
    if (field === "state" && /^(bk|deal):/.test(ent)) toCard(ent, str(value));
    doc.dispatchEvent(new CustomEvent("hb-ent-changed", { detail: ent })); /* строку подсветит polish.js */
  }

  /* бронь и покупка - та же заявка: отмена, отказ и закрытие пишутся в неё, брони и прогноз читают оттуда (HBR-501 №62) */
  function toCard(ent, state) {
    var card = get(ent, "card");
    if (!/^app:/.test(card)) return;
    var to = state === "cancelled" || state === "refused" ? (get(ent, "again") === "1" ? "selection" : "lost") : state === "closed" ? "won" : "";
    if (!to) {
      var back = get(card, "prevStatus");
      if ((state === "active" || state === "paid") && back && back !== "-") { setField(card, "status", back); setField(card, "step", back); setField(card, "prevStatus", "-"); }
      return;
    }
    if (get(card, "status") === to) return;
    setField(card, "prevStatus", get(card, "status"));
    setField(card, "status", to);
    setField(card, "step", to);
    if (to === "lost") setField(card, "lostReason", "Отказ по брони или договору");
    var bk = ent.replace(/^deal:/, "bk:");
    if (to === "won" && bk !== ent && get(bk, "card") === card) { setField(bk, "phase", "won"); setField(bk, "tag", "покупка закрыта"); setField(bk, "status", "won"); setField(bk, "contract", "deal"); setField(bk, "expiring", "0"); }
  }

  /* ---------- рабочие данные заявки: «Ждёт», «Срок», «Последнее касание», «Следующий шаг» ----------
     Поля сущности req, app, prj: waitFrom (с какого времени ждут нашего ответа, «-» не ждут), due (срок), nextText, nextAt, nextOwner,
     lastAt, lastBy, lastChannel. Даты «ДД.ММ.ГГГГ ЧЧ:ММ» (или ГГГГ-ММ-ДД). Производные поля (только чтение, годятся для фильтров и счётчиков):
     waitState none|ok|warn|err, dueState none|ok|soon|overdue, hasNext 1|0|- (у закрытой заявки «-»). Расчёт от демо-«сейчас». */
  var NOW = new Date(2026, 11, 14, 12, 0);
  var CLOSED = /^(lost|spam|deal|won)$/;
  var DERIVED = { waitState: 1, dueState: 1, hasNext: 1, uword: 1, agentWait: 1 };
  /* Восемь слов статуса (решение владельца 18.12.2026, unified-status.ts): одни и те же в строке, на плитке и в отборе */
  var UWORD = { "new": ["Новая", "new"], qual: ["В квалификации", "qualification"], done: ["Передана", "done"], work: ["В работе", "inWork"],
    potential: ["Потенциальная покупка", "booking"], postponed: ["Отложена", "paused"], won: ["Покупка", "won"], lost: ["Потеря", "lost"] };
  var STAGE = { "new": "Новая", unclassified: "Новая", qualification: "Контакт", selection: "Подбор", showing: "Показ", booking: "Бронь", deal: "Договор", won: "Покупка" };
  /* заявка агента до подтверждения сотрудником (п. 47): партнёра нет ни у неё, ни у её стран и проектов, и сама она не подтверждена */
  function agentWait(ent, read) {
    if (!/^(req|app|prj):/.test(ent) || !/^agent:/.test(read(ent, "sourcer"))) return false;
    if (/^(lost|spam|won|deal|booking|paused|deferred)$/.test(read(ent, "status")) || read(ent, "confirmed") === "1") return false;
    var up = read(ent, "parent");
    if (filled(up) && read(up, "confirmed") === "1") return false;
    return !filled(read(ent, "partner")) && !Object.keys(data().seed).some(function (k) {
      var p = /^(app|prj):/.test(k) ? read(k, "parent") : "";
      return (p === ent || (filled(p) && read(p, "parent") === ent)) && read(k, "exists") !== "0" && filled(read(k, "partner"));
    });
  }
  function uword(ent, read) {
    var s = read(ent, "status"), lead = read(ent, "kind") === "lead" || /^(cl_|PO-)/.test(ent.split(":")[1] || "");
    if (s === "lost" || s === "spam") return "lost";
    if (s === "won" || s === "deal") return "won";
    if (s === "booking") return "potential";
    if (s === "paused" || s === "deferred") return "postponed";
    if (agentWait(ent, read)) return "qual";
    /* неразобранную уже взял сотрудник: она в квалификации, пометка «Неразобранная» остаётся до передачи в страну */
    if (s === "unclassified" && filled(read(ent, "owner"))) return "qual";
    if (lead) return s === "new" || s === "unclassified" ? "new" : "qual";
    if (read(ent, "kind") === "request") return s === "new" || s === "unclassified" ? "done" : s === "qualification" ? "qual" : "work";
    return s === "new" || s === "unclassified" ? "done" : "work";
  }
  /* этап карточки страны второй строкой со словом «этап»; у спама и неразобранной вместо него пометка */
  function stageLine(ent) {
    var s = get(ent, "status"), w = uword(ent, get);
    if (s === "spam") return "отмечена как спам";
    if (s === "unclassified") return "Неразобранная";
    if (w === "lost" || w === "won" || w === "new") return "";
    var at = s === "paused" || s === "deferred" ? STAGE[get(ent, "pausedFrom")] : STAGE[get(ent, "step") === "contact" && s === "new" ? "qualification" : s];
    return at ? "этап: " + at : "";
  }
  /* что делать на этапе: текст, через сколько часов, чьё дело */
  var STEP = { "new": ["Связаться с клиентом", 2], qualification: ["Уточнить бюджет и сроки", 24], "in-work": ["Узнать решение клиента", 24],
    selection: ["Отправить подборку", 24], showing: ["Подтвердить показ", 24], booking: ["Проверить договор брони", 30],
    deal: ["Проверить оплату по договору", 48], won: ["Выставить инвойс застройщику", 24, "fin"], lost: ["-"], spam: ["-"] };
  function stageStep(ent, m) {
    var st = get(ent, "status"), owner = get(ent, "owner"), step = STEP[st], text, at = "-", who;
    if (m.partner && /^partner:/.test(get(ent, "partner")) && get(ent, "accept") === "waiting") {
      step = ["Ждём принятия партнёром", 0.25]; if (!parseAt(get(ent, "due"))) setField(ent, "due", fmtAt(new Date(NOW.getTime() + 15 * 60000)));
    } else if (st === "paused") {
      var till = parseAt(get(ent, "pauseUntil")); text = "Вернуться к клиенту"; at = till ? fmtAt(new Date(till.getFullYear(), till.getMonth(), till.getDate(), 12, 0)) : "-";
    } else if (!m.status) return null;
    if (step) { text = step[0]; at = step[1] ? fmtAt(new Date(NOW.getTime() + step[1] * 3600000)) : "-"; }
    if (!text) return null;
    who = text === "-" ? "-" : step && step[2] ? data().people[step[2]] || "-" : filled(owner) ? owner : author();
    return { nextText: text, nextAt: at, nextOwner: who, due: /^(Ждём принятия партнёром)$/.test(text) ? get(ent, "due") : at };
  }
  function putStep(ent, w) { Object.keys(w).forEach(function (f) { setField(ent, f, w[f]); }); pauseRem(ent); }
  /* возврат с паузы виден в «Календаре»; сняли паузу - напоминание уходит (HBR-501 №67) */
  function pauseRem(ent) {
    var id = "rem:pause-" + ent.replace(/:/g, "-"), till = get(ent, "status") === "paused" ? parseAt(get(ent, "pauseUntil")) : null;
    if (!till) { if (get(id, "exists") === "1") setField(id, "exists", "0"); return; }
    var role = "admin"; try { role = localStorage.getItem("hbmock-role") || "admin"; } catch (e) { /* без хранилища */ }
    var p2 = function (n) { return ("0" + n).slice(-2); };
    [["exists", "1"], ["owner", role], ["to", filled(get(ent, "owner")) ? get(ent, "owner") : author()], ["date", till.getFullYear() + "-" + p2(till.getMonth() + 1) + "-" + p2(till.getDate())], ["time", "12:00"], ["text", "Вернуться к клиенту"], ["ref", ent], ["done", "0"], ["repeat", ""]].forEach(function (f) { setField(id, f[0], f[1]); });
  }
  function parseAt(v) {
    v = str(v); var m = /(\d{4})-(\d{2})-(\d{2})(?:[ T,]+(\d{1,2}):(\d{2}))?/.exec(v);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 18, m[5] ? +m[5] : 0);
    m = /(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?(?:,?\s+(\d{1,2}):(\d{2}))?/.exec(v);
    return m ? new Date(m[3] ? +m[3] : NOW.getFullYear(), +m[2] - 1, +m[1], m[4] ? +m[4] : 18, m[5] ? +m[5] : 0) : null;
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function fmtAt(d) { return pad2(d.getDate()) + "." + pad2(d.getMonth() + 1) + "." + d.getFullYear() + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()); }
  function shortAt(d) {
    var days = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate())) / 86400000);
    var day = days === 0 ? "сегодня" : days === 1 ? "завтра" : days === -1 ? "вчера" : pad2(d.getDate()) + "." + pad2(d.getMonth() + 1);
    return day + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }
  function fullAt(d) { return d.getDate() + " " + ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"][d.getMonth()] + " " + d.getFullYear() + ", " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + " (время объекта)"; }
  function span(min) {
    min = Math.max(0, Math.round(Math.abs(min)));
    if (min < 60) return min + " мин";
    if (min < 1440) return Math.floor(min / 60) + " ч";
    return Math.floor(min / 1440) + " дн" + (Math.floor(min % 1440 / 60) ? " " + Math.floor(min % 1440 / 60) + " ч" : "");
  }
  function filled(v) { return v !== "" && v !== "-"; }
  function derive(ent, field, read) {
    if (field === "uword") return uword(ent, read);
    if (field === "agentWait") return agentWait(ent, read) ? "1" : "0";
    var closed = CLOSED.test(read(ent, "status"));
    if (field === "hasNext") return closed ? "-" : filled(read(ent, "nextText")) ? "1" : "0";
    var d = closed ? null : parseAt(read(ent, field === "waitState" ? "waitFrom" : "due"));
    if (!d) return "none";
    var min = (d - NOW) / 60000;
    if (field === "dueState") return min < 0 ? "overdue" : min <= 1440 ? "soon" : "ok";
    return -min >= 1440 ? "err" : -min >= 240 ? "warn" : "ok";
  }
  /* то же для страницы и других скриптов: kind = wait|due|touch|next -> { text, sub, tone, sort } */
  function work(ent, kind) {
    var closed = CLOSED.test(get(ent, "status")), d, min;
    if (kind === "wait") {
      d = closed ? null : parseAt(get(ent, "waitFrom"));
      return d ? { text: span((NOW - d) / 60000), sub: "", tone: { ok: "neutral", warn: "warn", err: "err" }[get(ent, "waitState")] || "neutral", sort: 1e9 - d.getTime() / 60000 }
        : { text: "Не ждёт", sub: "", tone: "", sort: 0 };
    }
    if (kind === "due") {
      d = closed ? null : parseAt(get(ent, "due"));
      if (!d) return { text: "Без срока", sub: "", tone: "", sort: 9e9 };
      min = (d - NOW) / 60000;
      var st = get(ent, "dueState");
      return { text: st === "overdue" ? "Просрочено" : st === "soon" ? "Скоро" : "В срок", sub: (st === "overdue" ? "на " + span(min) + ", был " : "до ") + shortAt(d),
        tone: st === "overdue" ? "err" : st === "soon" ? "warn" : "ok", sort: d.getTime() / 60000 };
    }
    if (kind === "touch") {
      d = parseAt(get(ent, "lastAt"));
      if (!d) return { text: "Не было", sub: "", tone: "", sort: 0 };
      return { text: shortAt(d), full: fullAt(d), sub: [get(ent, "lastBy"), get(ent, "lastChannel")].filter(filled).join(" · "), tone: "", sort: d.getTime() / 60000 };
    }
    d = parseAt(get(ent, "nextAt"));
    if (!filled(get(ent, "nextText"))) return { text: closed ? "-" : "Без следующего шага", sub: "", tone: closed ? "" : "warn", sort: closed ? 9e9 : 0 };
    var who = String(get(ent, "nextOwner")).replace(/ /g, "\u00a0");
    return { text: get(ent, "nextText"), sub: [d ? shortAt(d) : "", who].filter(filled).join(" · "), who: filled(who) ? who : "", at: d ? shortAt(d) : "", tone: "", sort: d ? d.getTime() / 60000 : 8e9,
      sameAt: !!d && !closed && String(parseAt(get(ent, "due"))) === String(d), sameWho: get(ent, "nextOwner") === get(ent, "owner") };
  }
  function workHtml(kind, w) {
    var HB = window.HB;
    var head = w.tone && w.tone !== "neutral" ? HB.badgeHtml(w.text, w.tone) : '<span class="hbct__l1' + (kind === "next" ? " hbct__l1--w" : "") + '" title="' + HB.esc(w.text) + '">' + HB.esc(w.text) + "</span>";
    var sub = HB.esc(w.sub);
    /* дата шага и имя стоят отдельно: в таблице, где рядом есть «Срок» и «Ответственный» с тем же значением, повтор не показывается (kit-additions.css) */
    if (kind === "next") sub = (w.at ? '<span class="hbstep__at' + (w.sameAt ? " is-same" : "") + '">' + HB.esc(w.at) + "</span>" : "") +
      (w.at && w.who ? '<span class="hbstep__sep' + (w.sameAt ? " is-same-at" : "") + (w.sameWho ? " is-same-who" : "") + '"> · </span>' : "") +
      (w.who ? '<span class="hbstep__who' + (w.sameWho ? " is-same" : "") + '">' + HB.esc(w.who) + "</span>" : "");
    if (w.full) head = '<span data-tip="' + HB.esc(w.full) + '">' + head + "</span>";
    return head + (w.sub ? '<span class="hbct__l2" title="' + HB.esc(w.sub) + '">' + sub + "</span>" : "");
  }
  function applyWork() {
    doc.querySelectorAll("[data-work]").forEach(function (el) {
      var kind = el.getAttribute("data-work"), ent = resolveEnt(el.getAttribute("data-work-ent") || "$", el);
      if (!ent) return;
      var w = work(ent, kind), html = workHtml(kind, w);
      if (el.__work === html) return;
      el.__work = html; el.innerHTML = html;
      el.setAttribute("data-work-tone", w.tone);
      var cell = el.closest('[role="cell"]');
      if (cell) cell.setAttribute("data-sort", String(Math.round(w.sort)));
    });
  }
  /* мои просроченные: заявки клиентов (req), где owner = имя */
  function mine(name) {
    /* все открытые заявки сотрудника: в разборе, у партнёров и по проектам (HBR-501 №16) */
    return ["req", "app", "prj"].reduce(function (all, t) { return all.concat(entitiesOf(t)); }, []).filter(function (e) { return exists(e) && get(e, "owner") === name && !/^(lost|spam|deal|won)$/.test(get(e, "status")) && get(e, "dueState") === "overdue"; });
  }
  /* демо-значения рабочих полей для заявок, у которых их нет в данных: постоянные, выводятся из id */
  var NEXT_TEXT = { unclassified: "Разобрать обращение", new: "Связаться с клиентом", qualification: "Уточнить бюджет и сроки", selection: "Отправить подборку",
    showing: "Подтвердить показ", booking: "Проверить договор брони", "in-work": "Узнать решение клиента", paused: "Вернуться к клиенту", deferred: "Вернуться к клиенту", overdue: "Позвонить клиенту" };
  function seedWork() {
    var seed = data().seed, ch = ["WhatsApp", "Telegram", "Звонок", "Email"];
    Object.keys(seed).forEach(function (ent) {
      var r = seed[ent];
      /* карточки клиента ещё нет: имя и контакты записаны в самой заявке, отсюда их берут шапка и окна */
      if (/^req:/.test(ent) && !filled(str(r.client)) && filled(str(r.clientName))) {
        r.client = "kl:" + ent.split(":")[1];
        seed[r.client] = { name: r.clientName, phone: str(r.clientPhone) || "-", email: str(r.email) || "-" };
      }
      if (!/^(req|app|prj):/.test(ent) || r.exists === "0" || CLOSED.test(str(r.status))) return;
      var h = 0, i;
      for (i = 0; i < ent.length; i++) h = (h * 31 + ent.charCodeAt(i)) % 9973;
      var p = seed[r.partner] || {}, who = filled(str(r.owner)) ? r.owner : str(p.closer) || "Анна Петрова";
      var made = parseAt(r.created), last = new Date(NOW.getTime() - (2 + h % 70) * 3600000);
      if (made && last < made) last = new Date(Math.min(NOW.getTime(), made.getTime() + 3600000));
      var waits = h % 3 === 0, next = h % 4 !== 1;
      var put = function (k, v) { if (r[k] === undefined) r[k] = v; };
      put("waitFrom", waits ? fmtAt(last) : "-");
      put("lastAt", fmtAt(last));
      put("lastBy", waits ? (str(r.clientName) || str((seed[r.client] || {}).name) || "Клиент") : who);
      put("lastChannel", ch[h % ch.length]);
      put("nextText", next ? NEXT_TEXT[r.status] || "Связаться с клиентом" : "-");
      put("nextAt", next ? fmtAt(new Date(NOW.getTime() + ((h % 96) - 30) * 3600000)) : "-");
      put("nextOwner", next ? who : "-");
      put("due", r.nextAt !== "-" ? r.nextAt : waits ? fmtAt(new Date(last.getTime() + 24 * 3600000)) : "-");
    });
  }

  /* ---------- разбор условий ---------- */
  /* "ent.field=a,b" | "ent.field!=a" | "ent.field" (непусто); ent может быть "$" или типом (для счётчиков) */
  function parseCond(part) {
    var s = part.trim();
    if (!s) return null;
    var m = /(!=|=)/.exec(s);
    var left = m ? s.slice(0, m.index) : s;
    var ref = splitRef(left.trim());
    if (!ref || !ref.ent || !ref.field) return null;
    var vals = m ? s.slice(m.index + m[0].length).split(",").map(function (x) { return x.trim(); }) : null;
    return { ent: ref.ent, field: ref.field, op: m ? m[0] : "?", vals: vals, sub: !!(vals && vals.some(hasSub)) };
  }
  /* значение условия с {$} или {$.поле}: подставляется id сущности контекста элемента (data-show-if, data-cnt, data-repeat) */
  function hasSub(v) { return /\{(\$|me\})/.test(String(v)); }
  function subVals(vals, el) {
    return vals.map(function (v) { return String(v).replace(/\{(\$[^{}]*)\}/g, function (m, x) { return resolveEnt(x, el); }).replace(/\{me\}/g, author); });
  }
  function parseConds(s, sep, el, attr) {
    var out = [];
    String(s || "").split(sep).forEach(function (p) {
      if (!p.trim()) return;
      var c = parseCond(p);
      if (!c) warn("не разобрано условие «" + p.trim() + "» в " + attr, el);
      else out.push(c);
    });
    return out;
  }
  function condHolds(c, cur, el) {
    if (c.op === "?") return cur !== "" && cur !== "0";
    var hit = (c.sub && el ? subVals(c.vals, el) : c.vals).indexOf(cur) >= 0;
    return c.op === "=" ? hit : !hit;
  }
  /* условия вида data-show-if на элементе el: все должны выполняться */
  function condsHold(conds, el) {
    return conds.every(function (c) {
      var ent = c.ent.charAt(0) === "$" ? resolveEnt(c.ent, el) : c.ent;
      if (!ent) return false;
      return condHolds(c, get(ent, c.field), el);
    });
  }

  /* ---------- контекст $ ---------- */
  function ctxEnt(el) {
    for (var p = el; p && p.nodeType === 1; p = p.parentElement) {
      if (p.__panelCtx) return p.__panelCtx; /* панель «список - карточка справа» (data-ctx-panel) */
      var dc = p.getAttribute("data-ctx");
      if (dc && dc !== "$") return dc;
      var e = p.getAttribute("data-ent");
      /* data-ent="$" - контекст родителя; data-ent="$.client" - связанная сущность контекста родителя */
      if (e) return e.charAt(0) === "$" ? followPath(e, ctxEnt(p.parentElement)) : e;
      if (p.localName === "dialog" && p.__ctx !== undefined) return p.__ctx;
    }
    return "";
  }
  /* "$.client.name": от сущности base идём по полям-ссылкам (значение поля - id другой сущности); пусто, если звено пустое */
  function followPath(s, base) {
    var parts = str(s).trim().split("."), cur = base;
    for (var i = 1; i < parts.length && cur; i++) cur = get(cur, parts[i].trim());
    return cur || "";
  }
  function resolveEnt(s, el) {
    s = str(s).trim();
    return s.charAt(0) === "$" ? followPath(s, ctxEnt(el)) : s;
  }

  /* ---------- значения полей ввода ---------- */
  /* hb-phone-field: полный номер «+код номер»; id бывает на самом поле, на кнопке кода страны или на поле номера (id-number) */
  function phoneValue(tel) {
    var inp = tel.querySelector("input[type=tel]"), num = inp ? inp.value.trim() : "";
    if (!num) return "";
    var sel = tel.querySelector('.cs__opt[aria-selected="true"]'), m = sel && /^\+\d+/.exec(sel.textContent.trim().replace(/\s/g, ""));
    return (m ? m[0] + " " : "") + num;
  }
  function valueOf(el) {
    if (!el) return "";
    var tel = el.closest ? el.closest(".tel") : null;
    if (!tel && el.querySelector && !el.matches("input,textarea,select")) tel = el.querySelector(".tel");
    if (tel) return phoneValue(tel);
    var tag = el.tagName;
    if (tag === "INPUT") {
      if (el.type === "checkbox") return el.checked ? "1" : "0";
      if (el.type === "radio") {
        var g = el.name && doc ? doc.querySelector('input[type="radio"][name="' + String(el.name).replace(/["\\]/g, "\\$&") + '"]:checked') : null;
        return g ? g.value : (el.checked ? el.value : "");
      }
      return el.value.trim();
    }
    if (tag === "TEXTAREA" || tag === "SELECT") return el.value.trim();
    var cs = el.classList && el.classList.contains("cs") ? el : el.closest && el.closest(".cs");
    if (cs && window.HB && window.HB.selectValue) {
      var v = window.HB.selectValue(cs);
      /* «Новое значение» в списке с addable: берём текст из соседнего поля, а не служебный код */
      if (v === "__new") {
        var nin = cs.nextElementSibling;
        return nin && nin.hasAttribute && nin.hasAttribute("data-hb-new") ? nin.value.trim() : "";
      }
      return Array.isArray(v) ? v.join(", ") : str(v).trim();
    }
    var pressed = el.querySelectorAll ? el.querySelectorAll('[aria-pressed="true"]') : [];
    if ((el.classList && (el.classList.contains("seg") || el.classList.contains("chips"))) || (el.matches && el.matches("[role=group]") && pressed.length)) {
      return Array.prototype.map.call(pressed, function (b) { return b.getAttribute("data-value") || b.textContent.trim(); }).join(", ");
    }
    var inner = el.querySelector ? el.querySelector("input:not([type=hidden]),textarea,.cs,.seg,.chips") : null;
    if (inner) {
      if (inner.type === "radio") { var ch = el.querySelector('input[type="radio"]:checked'); return ch ? ch.value : ""; }
      return valueOf(inner);
    }
    return (el.textContent || "").trim();
  }
  function readVal(id) {
    var el = doc && doc.getElementById(id);
    if (!el) {
      /* hb-when рисует два поля: id-d (дата) и id-t (время); значение есть, только когда заполнены оба */
      var d = doc && doc.getElementById(id + "-d"), t = d && doc.getElementById(id + "-t");
      if (t) { var day = valueOf(d), at = valueOf(t); return day && /^([01]?\d|2[0-3]):[0-5]\d$/.test(at) ? day + ", " + at : ""; }
      warn("нет поля с id «" + id + "»"); return "";
    }
    return valueOf(el);
  }

  /* {#id:label} - подпись выбранного варианта (сегмент, список), а не его значение: «Голос AI» вместо voice-ai */
  function labelVal(id) {
    var el = doc && doc.getElementById(id);
    if (!el) return "";
    var radio = el.querySelector ? el.querySelector('input[type="radio"]:checked') : null;
    if (radio && radio.parentElement) return radio.parentElement.textContent.replace(/\s+/g, " ").trim();
    var pressed = el.querySelector ? el.querySelector('[aria-pressed="true"]') : null;
    if (pressed) return pressed.textContent.replace(/\s+/g, " ").trim();
    var cs = el.classList && el.classList.contains("cs") ? el : (el.closest && el.closest(".cs")) || (el.querySelector && el.querySelector(".cs"));
    var li = cs && cs.querySelector('.cs__opt[aria-selected="true"]');
    var nm = li && (li.querySelector(".cs__t,.cs__n") || li);
    return nm ? nm.textContent.replace(/\s+/g, " ").trim() : readVal(id);
  }
  /* ---------- подстановки {#id} {$.field} {ent.field} {@value} в текстах ---------- */
  function fmt(text, env) {
    return str(text).replace(/\{([^{}]+)\}/g, function (m, expr) {
      expr = expr.trim();
      /* {$.поле:raw} - значение поля как оно хранится (ключ словаря), а не подпись: так «до спама» запоминает статус и возвращает его же */
      var raw = /:raw$/.test(expr);
      if (raw) expr = expr.replace(/:raw$/, "");
      if (expr === "@value") return env && env.value != null ? str(env.value) : "";
      if (expr === "now") return fmtAt(NOW);
      if (expr === "me") return author();
      if (expr.charAt(0) === "#") return /:label$/.test(expr) ? labelVal(expr.slice(1).replace(/:label$/, "")) : readVal(expr.slice(1));
      if (expr === "$") return resolveEnt("$", env && env.el);
      var ref = splitRef(expr);
      if (!ref) return m;
      var ent = resolveEnt(ref.ent, env && env.el);
      if (!ent) return "";
      var v = get(ent, ref.field), d = valueDef(ent, ref.field, v);
      return !raw && d && d.label ? d.label : v;
    });
  }

  /* ---------- разбор действий data-act ---------- */
  function splitOps(s) {
    var out = [], cur = "";
    String(s || "").split("").forEach(function (ch, i, a) {
      if (ch === ";" && a[i - 1] !== "\\") { out.push(cur); cur = ""; } else cur += ch;
    });
    out.push(cur);
    return out.map(function (x) { return x.replace(/\\;/g, ";").trim(); }).filter(Boolean);
  }
  var KW = ["need", "toast", "log", "open", "go", "each", "tab", "close", "clear", "who", "deny"];
  function parseOp(op) {
    if (op === "close") return { k: "close" };
    if (op === "undo") return { k: "undo" };
    var i = op.indexOf(":");
    var head = i > 0 ? op.slice(0, i) : "";
    if (KW.indexOf(head) >= 0) return { k: head, arg: op.slice(i + 1).trim() };
    var eq = op.indexOf("=");
    if (eq > 0) {
      var ref = splitRef(op.slice(0, eq).trim());
      if (ref && ref.ent && ref.field) return { k: "set", ent: ref.ent, field: ref.field, value: op.slice(eq + 1).trim() };
    }
    return { k: "bad", src: op };
  }

  /* ---------- окна ---------- */
  function dlgOf(el) { return el && el.closest ? el.closest("dialog") : null; }
  function openDlg(id, ent, opener) {
    var d = doc.getElementById(id);
    if (!d) { warn("нет окна с id «" + id + "»"); return false; }
    d.__ctx = ent || "";
    d.setAttribute("data-live-ctx", d.__ctx);
    apply();
    if (window.HB && window.HB.open) window.HB.open(d, opener || doc.activeElement);
    else { d.hidden = false; d.classList.add("is-open"); }
    return true;
  }
  function closeDlg(d) {
    if (!d) return;
    if (window.HB && window.HB.close) window.HB.close(d); else { d.classList.remove("is-open"); d.hidden = true; }
  }

  /* ---------- права на окно и запреты самой операции ---------- */
  function roleNow() { try { return localStorage.getItem(ROLE_KEY) || "admin"; } catch (e) { return "admin"; } }
  function inList(el, attr, role) { return String(el.getAttribute(attr) || "").split(/[\s,]+/).indexOf(role) >= 0; }
  function pageOpen(role) { var a = doc.body.getAttribute("data-page-roles"); return !a || inList(doc.body, "data-page-roles", role); }
  /* кто открывает окно: кнопки с data-open и операции open: / go:эта-страница#id (авторские «состояния макета» не в счёт) */
  function openersOf(id) {
    var here = location.pathname.split("/").pop(), re = new RegExp("(^|;)\\s*(open:\\s*#?|go:\\s*(" + here.replace(/\./g, "\\.") + ")?#)" + id + "\\s*(;|\\\\|$)");
    return Array.prototype.filter.call(doc.querySelectorAll('[data-open],[aria-controls],[data-act],[data-act-change],[data-opt-act]'), function (x) {
      return !x.closest("[data-mock-only]") && (x.getAttribute("data-open") === id || x.getAttribute("aria-controls") === id && x.getAttribute("aria-haspopup") === "dialog" || ["data-act", "data-act-change", "data-opt-act"].some(function (a) { return re.test(x.getAttribute(a) || ""); }));
    });
  }
  /* элемент в правах роли: ни он, ни предки не закрыты data-roles, data-view, data-hb-except */
  function roleShut(p, role) {
    if (p.hasAttribute("data-roles") && !inList(p, "data-roles", role)) return true;
    if (!p.hasAttribute("data-roles") && p.hasAttribute("data-view") && inList(p, "data-view", role)) return true;
    return p.hasAttribute("data-hb-except") && inList(p, "data-hb-except", role);
  }
  /* окно доступно роли, если его не закрывают права на самом окне и хотя бы одна открывающая его кнопка ей доступна;
     state=true (адрес с #id) учитывает и условия показа кнопки, а окно без кнопок и без своих прав не открывает никому */
  function mayOpen(d, state, seen) {
    var role = roleNow() === "okk" ? "mpo" : roleNow();
    if (!pageOpen(role)) return false;
    var own = false;
    for (var q = d; q && q !== doc.body; q = q.parentElement) { if (roleShut(q, role)) return false; if (q.hasAttribute("data-roles")) own = true; }
    if (roleNow() === "okk" && d.matches(".modal")) return false; /* ОКК только смотрит: окна действий ему не открываются, шторки читает */
    var list = openersOf(d.id);
    /* финансист в заявках только смотрит: окно с действием ему открывает только кнопка, где он назван */
    if (d.matches(".modal") && roleNow() === "fin" && /^(zayavki|klienty|broni|sdelki|orkestrator|raspredelenie)$/.test(doc.body.getAttribute("data-section")) && (d.hasAttribute("data-act") || d.querySelector("input,textarea,.cs,[data-act],.btn--acc,.btn--danger")) &&
        !list.some(function (x) { return x.hasAttribute("data-roles") && inList(x, "data-roles", "fin"); })) return false;
    if (!list.length) return own || !state;
    seen = seen || {}; seen[d.id] = 1;
    return list.some(function (x) {
      if (x.hasAttribute("data-blocked")) return false;
      for (var p = x; p && p !== doc.body; p = p.parentElement) {
        if (roleShut(p, role)) return false;
        if (state && p.classList.contains("is-live-off")) return false;
        /* кнопка массовой панели доступна только тому, кому доступны флажки её таблицы */
        if (p.classList.contains("hbbulk")) {
          var pick = doc.getElementById(p.getAttribute("data-for"));
          for (var t = pick && pick.querySelector("[data-hb-all]"); t && t !== doc.body; t = t.parentElement) if (roleShut(t, role)) return false;
        }
        if (p.localName === "dialog" && p !== d) return !!seen[p.id] || mayOpen(p, state, seen);
      }
      return true;
    });
  }
  /* партнёра отказной, купленной и закрытой заявки не меняют ни из какого окна */
  var SHUT = { lost: "отказ", won: "покупка закрыта", spam: "спам" };
  function shutWhy(ent) {
    for (var e = ent, i = 0; e && e !== "-" && i < 2; e = get(e, "parent"), i++) {
      var w = SHUT[get(e, "status")] || SHUT[get(e, "step")];
      if (w) return w;
    }
    return "";
  }
  /* отказ до первого присваивания: права на окно, who:роли|причина, deny:условие|причина, смена партнёра закрытой заявки */
  function refusal(ops, ctxEl) {
    var d = dlgOf(ctxEl);
    if (d && !mayOpen(d, false)) return "Действие недоступно для вашей роли";
    for (var i = 0; i < ops.length; i++) {
      var o = parseOp(ops[i]);
      if (o.k === "who" || o.k === "deny") {
        var cut = o.arg.indexOf("|"), head = o.arg.slice(0, cut), why = o.arg.slice(cut + 1);
        if (o.k === "who" ? head.split(",").indexOf(roleNow()) < 0 : condsHold(parseConds(head, ";", ctxEl, "deny:"), ctxEl)) return why;
      } else if (o.k === "set" && o.field === "partner" && o.value !== "-") {
        var t = resolveEnt(o.ent, ctxEl);
        if (t && /^(req|app|prj):/.test(t) && shutWhy(t)) return "Партнёра не меняют: заявка " + t.slice(t.indexOf(":") + 1) + " закрыта (" + shutWhy(t) + "). Сначала нажмите «Вернуть в работу»";
      }
    }
    return "";
  }

  /* ---------- ошибка поля для need: ---------- */
  function fieldBox(el) { return el.closest(".field") || el.closest(".check,.radio,.switch") || el.parentElement; }
  function esc0(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function errName(box) { var l = box.querySelector("label,legend"); return l ? l.textContent.replace(/\*/g, "").trim() : ""; }
  /* свой текст у каждого поля: что сделать и как называется поле */
  function errText(box, el) {
    var n = errName(box), q = n ? " «" + n + "»" : "";
    if (box.querySelector(".dpick")) return "Укажите дату" + q + ", например 15.12.2026";
    if (box.querySelector(".tel,[type=tel]")) return "Впишите номер с кодом страны";
    if (box.querySelector("[type=radio],.cs") || el.matches(".cs")) return n ? "Выберите из списка:" + q : "Выберите вариант из списка";
    if (box.querySelector("[type=file]")) return "Приложите файл" + q;
    return "Впишите" + (q || " значение");
  }
  /* пустых полей два и больше: сверху окна список со ссылками на них */
  function errSum(d) {
    if (!d) return;
    var bad = d.querySelectorAll(".field[data-live-need]"), s = d.querySelector("[data-live-sum]"), body = d.querySelector(".modal__body,.drawer__body");
    if (bad.length < 2 || !body) { if (s) s.remove(); return; }
    if (!s) { s = doc.createElement("div"); s.className = "ban ban--err hb-errsum"; s.setAttribute("role", "alert"); s.setAttribute("data-live-sum", ""); body.insertBefore(s, body.firstChild); }
    s.innerHTML = "<p>Осталось заполнить: </p>";
    Array.prototype.forEach.call(bad, function (b, i) {
      var a = doc.createElement("button");
      a.type = "button"; a.className = "btn btn--link btn--s"; a.setAttribute("data-hb-proxy", ""); a.textContent = errName(b) || "поле " + (i + 1);
      a.addEventListener("click", function () { var c = b.querySelector("input:not([type=hidden]),textarea,.cs__btn"); if (c) c.focus(); });
      s.firstChild.appendChild(a);
    });
  }
  function markErr(el) {
    var box = fieldBox(el);
    if (!box) return;
    box.classList.add("is-err");
    box.setAttribute("data-live-need", "");
    var ctl = el.matches && el.matches("input,textarea,select,button") ? el : el.querySelector("input,textarea,select,.cs__btn");
    if (ctl) ctl.setAttribute("aria-invalid", "true");
    if (box.classList.contains("field") && !box.querySelector(".field__err")) {
      var p = doc.createElement("p");
      p.className = "field__err"; p.setAttribute("role", "alert"); p.setAttribute("data-live-err", "");
      p.innerHTML = (window.HB ? window.HB.ic("circle-alert") : "") + esc0(errText(box, el));
      box.appendChild(p);
    }
    errSum(box.closest("dialog"));
    /* курсор в первое незаполненное поле, а не в последнее */
    var first = (box.closest("dialog") || doc).querySelector("[data-live-need]"), fc = first && first.querySelector("input:not([type=hidden]),textarea,.cs__btn");
    if (fc) { try { fc.focus({ preventScroll: false }); } catch (e) { /* поле не принимает фокус */ } }
  }
  function clearErr(el) {
    var box = el.closest && el.closest("[data-live-need]");
    if (!box) return;
    box.classList.remove("is-err");
    box.removeAttribute("data-live-need");
    box.querySelectorAll("[aria-invalid]").forEach(function (x) { x.removeAttribute("aria-invalid"); });
    var p = box.querySelector("[data-live-err]"); if (p) p.remove();
    errSum(box.closest("dialog"));
  }

  /* перед действием окна: пустое обязательное поле или показанная ошибка - окно не закрывается и успех не объявляется */
  function emptyCtl(box) {
    var file = box.querySelector("input[type=file]");
    if (file) return !box.querySelector(".files li");
    var cs = box.querySelector(".cs");
    if (cs && !box.querySelector(".tel")) return !cs.querySelector('.cs__opt[aria-selected="true"]:not([data-value=""])');
    var pills = box.querySelector(".chips,.seg,[role=radiogroup]");
    if (pills) return !pills.querySelector('[aria-pressed="true"],[aria-checked="true"],input:checked');
    var t = box.querySelector("textarea,input:not([type=hidden],[type=checkbox],[type=radio],.cs__q)");
    return !!t && !t.value.trim();
  }
  function gate(dlg, e) {
    var bad = Array.prototype.filter.call(dlg.querySelectorAll(".modal__body .field,.drawer__body .field"), function (f) {
      return f.getClientRects().length && (f.classList.contains("is-err") && !f.hasAttribute("data-live-need") || f.querySelector(":scope > label .field__req, :scope > legend .field__req") && emptyCtl(f) || f.hasAttribute("data-fmt"));
    });
    if (!bad.length) return;
    e.preventDefault(); e.stopImmediatePropagation();
    bad.forEach(function (f) { if (!f.classList.contains("is-err")) markErr(f.querySelector("textarea,input:not([type=hidden]),.cs,.chips,.seg") || f); });
    var first = bad[0].querySelector("input:not([type=hidden],[type=file]),textarea,.cs__btn,.pill"); if (first) first.focus();
  }
  if (doc) {
    window.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("dialog :is(.modal__foot,.drawer__foot) :is(.btn--acc,.btn--danger,[type=submit])");
      if (b && (!b.hasAttribute("data-hb-close") || b.hasAttribute("data-act")) && !b.hasAttribute("data-back")) gate(b.closest("dialog"), e);
    }, true);
    window.addEventListener("submit", function (e) { if (e.target.matches && e.target.matches("form.modal__in")) gate(e.target.closest("dialog"), e); }, true);
  }

  /* ---------- выполнение действий ---------- */
  function nowTime() { var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; }; return p(d.getHours()) + ":" + p(d.getMinutes()); }
  function author() {
    var role = "admin";
    try { role = localStorage.getItem(ROLE_KEY) || "admin"; } catch (e) { /* роль по умолчанию */ }
    return data().people[role] || role;
  }
  /* data-act-each="ID": операторы data-act выполняются для каждой отмеченной строки таблицы ID */
  function actsOf(h) {
    var id = h.getAttribute("data-act-each"), a = h.getAttribute("data-act");
    return id ? "each:" + id.trim() + "|" + String(a).replace(/;/g, "\\;") : a;
  }
  /* вкладка кита по id кнопки, id панели или ключу внутри блока вкладок; при дубле предпочитается видимая (не из режима «Макет») */
  function findTab(id, key) {
    var box = id ? doc.getElementById(id) : null, esc2 = function (x) { return String(x).replace(/["\\]/g, "\\$&"); }, list;
    if (key) {
      var scope = box || doc;
      list = Array.prototype.slice.call(scope.querySelectorAll('[role="tab"][data-group="' + esc2(key) + '"],[role="tab"][data-tab="' + esc2(key) + '"]'));
    } else if (box && box.getAttribute("role") === "tab") list = [box];
    else if (id) list = Array.prototype.slice.call(doc.querySelectorAll('[role="tab"][aria-controls="' + esc2(id) + '"]'));
    else list = [];
    return list.filter(function (b) { return b.offsetParent !== null; })[0] || list[0] || null;
  }
  /* opt:#id - вместо оператора подставляются действия выбранного пункта списка кита: data-opt-act на hb-option
     (так один «Сохранить» блока выполняет разные переходы статуса); пустой выбор не делает ничего */
  /* chg:#id,поле|оператор - оператор выполняется, только если поле ввода #id непустое и отличается от поля сущности
     (запись «сохранён режим» только при реальной смене); сравнение до присваиваний */
  /* исходное значение поля ввода (если у сущности поля ещё нет): запоминается до первого касания */
  function rememberBase(ev) {
    for (var p = ev.target; p && p.nodeType === 1; p = p.parentElement) {
      if (p.id && p.__base === undefined && (/^(HB-SEG|HB-SELECT)$/i.test(p.tagName) || p.classList.contains("seg") || p.classList.contains("cs__btn"))) { try { p.__base = valueOf(p); } catch (x) { p.__base = ""; } }
    }
  }
  ["pointerdown", "focusin", "keydown"].forEach(function (n) { document.addEventListener(n, rememberBase, true); });
  function expandOpt(ops, ctxEl) {
    var out = [];
    ops.forEach(function (o) {
      /* if:#id=значение|операторы и ifnot:... - операторы выполняются, только если поле ввода #id равно (не равно) значению;
         телефоны и числа сравниваются по цифрам; несколько операторов внутри через \; */
      var q = /^(if|ifnot):\s*#?([^=\s|]+)\s*=\s*([^|]*)\|([\s\S]+)$/.exec(o);
      if (q) {
        var a1 = readVal(q[2]).trim(), b1 = q[3].trim(), dg = /^[+\d][\d\s()+-]*$/.test(b1);
        var hit = dg ? a1.replace(/\D/g, "") === b1.replace(/\D/g, "") && !!a1 : a1.toLowerCase() === b1.toLowerCase();
        if ((q[1] === "if") === hit) splitOps(q[4]).forEach(function (x) { out.push(x); });
        return;
      }
      var c = /^chg:\s*#?([^,\s|]+)\s*,\s*([^|\s]+)\s*\|([\s\S]+)$/.exec(o);
      if (c) {
        var v = readVal(c[1]), e = ctxEnt(ctxEl);
        var cur = e ? get(e, c[2]) : "", el0 = doc.getElementById(c[1]), base = cur || (el0 && el0.__base !== undefined ? el0.__base : v); /* не трогали и поля нет: значит не менялось */
        if (v && v !== "-" && e && v !== base) splitOps(c[3]).forEach(function (x) { out.push(x); }); /* несколько операторов внутри ветки пишутся через \; */
        return;
      }
      var m = /^opt:\s*#?([^\s;]+)\s*$/.exec(o);
      if (!m) { out.push(o); return; }
      var el = doc.getElementById(m[1]), cs = el && (el.classList && el.classList.contains("cs") ? el : el.closest(".cs") || el.querySelector(".cs"));
      var li = cs && cs.querySelector('.cs__opt[aria-selected="true"]'), act = li && li.getAttribute("data-opt-act");
      if (act) splitOps(act).forEach(function (x) { out.push(x); });
    });
    return out;
  }
  function viewOnly() { return document.documentElement.getAttribute("data-mock-role") === "okk"; }
  /* журнал отмены: пишется, пока выполняется data-act с операцией undo (и его вложенные each:) */
  var journal = null, moved = null, explicit = {};
  function run(acts, ctxEl, extra) {
    var own = !journal && (splitOps(acts).indexOf("undo") >= 0 || reversible(acts, ctxEl)), top = !moved;
    if (own) journal = { f: [], e: [], v: [], c: extra && extra.was ? [extra.was] : [], o: Array.prototype.map.call(doc.querySelectorAll(".kab__page .hbct, .kab__page tbody"), function (l) { return { list: l, rows: Array.prototype.slice.call(l.children) }; }) };
    if (top) { moved = {}; explicit = {}; }
    try { return run0(acts, ctxEl, extra); } finally { if (own) journal = null; if (top) moved = null; }
  }
  /* «Отменить» есть после любой смены состояния, кроме необратимой: ушедшее сообщение, деньги, удаление. У необратимого остаётся подтверждение */
  var FINAL = /exists=0|\|msg\||(сообщени|письм|рассылк|приглашени|уведомлени)[а-яё]*[^;|]{0,40}(отправ|разосл|ушл)|(отправлен|отправлено|ушло)[^;|]{0,40}(клиенту|агенту|партн[её]ру|автору|на почту|в telegram|в whatsapp)|выплач|выплата проведена|оплачен|удал[её]н/i;
  function reversible(acts, ctxEl) {
    var d = ctxEl && ctxEl.closest && dlgOf(ctxEl);
    if (FINAL.test(String(acts)) || ctxEl && ctxEl.hasAttribute && ctxEl.hasAttribute("data-quiet")) return false;
    return !(d && /(удалить|выплат|разосл|отправить)/i.test((d.querySelector(".modal__title, .drawer__title, h2") || {}).textContent || "") && d.querySelector(".btn--danger, .btn--acc"));
  }
  /* дела по новому этапу; свой текст сотрудника молча не закрываем, а спрашиваем (hb-own-step слушает a501.js) */
  function settle(res) {
    var list = moved || {}, said = [], ask = [];
    moved = {};
    Object.keys(list).forEach(function (ent) {
      if (explicit[ent]) return;
      var w = stageStep(ent, list[ent]);
      if (!w) return;
      if (list[ent].own && list[ent].own !== "-" && w.nextText !== "-" && list[ent].own !== w.nextText && !/^(Ждём|Вернуться|Подтвердить|Уточнить|Отправить|Связаться|Проверить|Узнать|Выставить)/.test(list[ent].own)) { ask.push({ ent: ent, keep: list[ent].own, next: w }); return; }
      putStep(ent, w);
      if (w.nextText !== "-" && !said.length) said.push("Новое дело: " + w.nextText);
    });
    moved = null;
    if (ask.length) setTimeout(function () { doc.dispatchEvent(new CustomEvent("hb-own-step", { detail: ask[0] })); }, 0);
    if (said.length) res.toast = (res.toast ? res.toast + ". " : "") + said[0];
  }
  /* вернуть всё, что сделала операция: прежние значения полей, без добавленных записей журнала, текст очищенных полей */
  function undo(j) {
    store = load();
    j.f.slice().reverse().forEach(function (c) {
      if (!store.fields[c.ent]) return;
      if (c.had) store.fields[c.ent][c.field] = c.prev; else delete store.fields[c.ent][c.field];
      if (!Object.keys(store.fields[c.ent]).length) delete store.fields[c.ent];
    });
    j.e.forEach(function (x) {
      var list = store.events[x.ent] || [];
      for (var i = 0; i < list.length; i++) if (list[i].ts === x.ts && list[i].title === x.title) { list.splice(i, 1); break; }
    });
    save(); apply();
    /* переключатель, чьё поле не имеет исходного значения, apply сам не вернёт */
    (j.c || []).forEach(function (x) { if (x.el.isConnected) x.el.checked = x.checked; });
    j.v.forEach(function (x) {
      var f = doc.getElementById(x.id);
      if (f && !f.matches("textarea,input")) f = f.querySelector("textarea,input:not([type=hidden])");
      if (f) { f.value = x.value; f.dispatchEvent(new Event("input", { bubbles: true })); }
    });
    /* списки, переставленные самим действием, возвращаются в прежний порядок (после перерисовки страницы) */
    setTimeout(function () {
      (j.o || []).forEach(function (o) {
        var now = Array.prototype.filter.call(o.list.children, function (k) { return o.rows.indexOf(k) >= 0; });
        if (now.some(function (k, i) { return k !== o.rows.filter(function (r) { return r.parentNode === o.list; })[i]; })) o.rows.forEach(function (k) { if (k.parentNode === o.list) o.list.appendChild(k); });
      });
    }, 200);
    toast("Отменено", "info");
  }
  function run0(acts, ctxEl, extra) {
    var res = { ok: true, changed: false, opened: false, nav: false, closed: false, toast: null };
    var env = { el: ctxEl, value: extra && extra.value, label: extra && extra.label };
    var ops = expandOpt(splitOps(acts), ctxEl);
    /* ОКК смотрит без действий: из операторов остаются окна, переходы и выбор вкладки */
    if (viewOnly()) {
      var kept = ops.filter(function (o) { var p = parseOp(o); return p.k === "open" || p.k === "close" || p.k === "go" || p.k === "tab" || (p.k === "set" && p.field === "tab"); });
      if (kept.length !== ops.length) { toast("Только просмотр", "info"); ops = kept; res.ok = false; }
    }
    /* подстановка @value и {...} уже в разобранные части (значение с | или { не ломает разбор) */
    var sub = function (t) { var x = fmt(t, env); if (env.label != null) x = x.split("@label").join(str(env.label)); return env.value != null ? x.split("@value").join(str(env.value)) : x; };
    var no = refusal(ops, ctxEl);
    if (no) { toast(no, "info"); res.ok = false; return res; }
    /* сначала все need: (до любых присваиваний); отказ ничего не меняет */
    var needBad = [], needOk = [], fmtBad = [];
    ops.forEach(function (o) {
      var po = parseOp(o);
      if (po.k !== "need") return;
      po.arg.split(",").map(function (x) { return x.trim().replace(/^#/, ""); }).filter(Boolean).forEach(function (id) {
        var el = doc.getElementById(id), box = el && (el.closest(".field") || el.closest(".dpick"));
        /* поле с ошибкой формата или границ не считается заполненным */
        (box && box.hasAttribute("data-fmt") ? fmtBad : readVal(id) ? needOk : needBad).push(id);
      });
    });
    needOk.forEach(function (id) { var e = doc.getElementById(id) || doc.getElementById(id + "-t"); if (e) clearErr(e); });
    if (needBad.length || fmtBad.length) {
      needBad.forEach(function (id) { var e = doc.getElementById(id) || doc.getElementById(id + "-t"); if (e) markErr(e); });
      res.ok = false;
      return res;
    }
    for (var i = 0; i < ops.length; i++) {
      var raw = ops[i];
      var op = parseOp(raw);
      var ent = ctxEnt(ctxEl);
      if (op.k === "bad") { warn("не разобрано действие «" + op.src + "»", ctxEl); continue; }
      if (op.k === "need" || op.k === "undo" || op.k === "who" || op.k === "deny") continue;
      if (op.k === "set") {
        var target = resolveEnt(op.ent, ctxEl);
        if (!target) { warn("в «" + raw + "» нет сущности ($ без контекста)", ctxEl); continue; }
        var val = op.value;
        if (val.charAt(0) === "#") val = readVal(val.slice(1));
        else if (val === "@value") val = str(env.value);
        else val = sub(val);
        setField(target, op.field, val);
        res.changed = true;
        continue;
      }
      if (op.k === "log") {
        var parts = op.arg.split("|");
        var le = resolveEnt(parts[0], ctxEl);
        if (!le) { warn("в «" + raw + "» нет сущности ($ без контекста)", ctxEl); continue; }
        var title = sub(parts[4] || "");
        if (!title) { warn("у log: нет заголовка: «" + raw + "»", ctxEl); continue; }
        var evs = store.events[le] = store.events[le] || [];
        evs.unshift({ type: (parts[1] || "").trim() || "status", icon: (parts[2] || "").trim() || "check", tone: (parts[3] || "").trim() || "sys", title: title, note: sub(parts.slice(5).join("|")), meta: author(), time: nowTime(), ts: Date.now() });
        if (journal) journal.e.push({ ent: le, ts: evs[0].ts, title: title });
        res.changed = true;
        continue;
      }
      if (op.k === "toast") { res.toast = sub(op.arg); continue; }
      if (op.k === "clear") {
        /* clear:#id[,#id2] - очистить текстовое поле (поле заметки после «Добавить»); ставится после log и toast, которые читают значение */
        op.arg.split(",").forEach(function (cid) {
          var ce = doc.getElementById(cid.trim().replace(/^#/, ""));
          if (!ce) { warn("clear: нет поля с id «" + cid.trim() + "»", ctxEl); return; }
          var cf = ce.matches("textarea,input") ? ce : ce.querySelector("textarea,input:not([type=hidden])");
          if (cf && journal) journal.v.push({ id: cid.trim().replace(/^#/, ""), value: cf.value });
          if (cf) { cf.value = ""; cf.dispatchEvent(new Event("input", { bubbles: true })); }
        });
        continue;
      }
      if (op.k === "tab") {
        /* tab:ID - вкладка (id кнопки, либо id панели, которой она управляет); tab:ID_ГРУППЫ|ключ - вкладка с ключом в блоке вкладок с этим id */
        var tparts = op.arg.split("|"), tid2 = tparts[0].trim().replace(/^#/, ""), tkey = tparts.length > 1 ? tparts.slice(1).join("|").trim() : "";
        var tbtn = findTab(tid2, tkey);
        if (!tbtn) warn("tab: вкладка «" + op.arg + "» не найдена", ctxEl);
        else {
          tbtn.click();
          /* после перерисовки ведём взгляд к открытой вкладке: сначала к началу блока, курсор в поле ответа (на телефоне клавиатуру не открываем) */
          setTimeout(function (tb) {
            var pn = doc.getElementById(tb.getAttribute("aria-controls") || ""), ta = pn && pn.querySelector("textarea:not([disabled])");
            tb.scrollIntoView({ block: "start" });
            if (ta && window.matchMedia("(pointer: fine)").matches) ta.focus({ preventScroll: true }); else tb.focus({ preventScroll: true });
          }, 60, tbtn);
        }
        continue;
      }
      if (op.k === "each") {
        /* each:ID_ТАБЛИЦЫ|операторы: для каждой отмеченной строки hb-col-table ($ = её сущность); затем отметки снимаются */
        var bar = op.arg.indexOf("|"), tid = (bar < 0 ? op.arg : op.arg.slice(0, bar)).trim().replace(/^#/, ""), sub2 = bar < 0 ? "" : op.arg.slice(bar + 1);
        var tb = doc.getElementById(tid);
        if (!tb) { warn("each: нет таблицы с id «" + tid + "»", ctxEl); continue; }
        var picked = Array.prototype.filter.call(tb.querySelectorAll(":scope > .hbct__row"), function (r) {
          var pk = r.querySelector("[data-hb-pick]"); return !r.matches("[hidden],.is-live-off,.is-live-flt,.is-live-qf,[data-live-hide]") && pk && pk.checked && r.getAttribute("data-ent");
        });
        if (!picked.length) { toast("Сначала отметьте строки таблицы", "info"); res.ok = false; return res; }
        picked.forEach(function (r) { var r2 = run(sub2, r, { nested: true }); if (r2.changed) res.changed = true; });
        picked.forEach(function (r) { r.querySelector("[data-hb-pick]").checked = false; });
        if (window.HB && window.HB.tableSync) window.HB.tableSync(tb);
        continue;
      }
      if (op.k === "open") {
        res.opened = openDlg(op.arg.replace(/^#/, ""), ent, ctxEl) || res.opened;
        continue;
      }
      if (op.k === "close") { var cd = op.arg ? doc.getElementById(op.arg.replace(/^#/, "")) : dlgOf(ctxEl); if (cd) { closeDlg(cd); if (!op.arg) res.closed = true; } continue; }
      if (op.k === "go") {
        var parts2 = op.arg.split("#"), file = parts2[0].trim().replace(/\{(\$[^{}]*)\}/g, function (m, x) { return resolveEnt(x, ctxEl); }), hash = parts2.slice(1).join("#").trim();
        var here = (location.pathname.split("/").pop() || "");
        if (!file || file === here) { if (hash) res.opened = openDlg(hash, ent, ctxEl) || res.opened; }
        else {
          store.ctx.go = { id: hash, ent: ent };
          if (res.toast) store.ctx.toast = res.toast;
          if (journal && res.toast) store.ctx.undo = journal;
          save();
          res.nav = true;
          (window.HBMock && window.HBMock.embed && window.top ? window.top : window).location.href = file + (hash ? "#" + hash : ""); /* во фрейме шторки страница открывается во внешнем окне */
        }
        continue;
      }
    }
    if (extra && extra.nested) return res;
    settle(res);
    if (res.nav) { save(); return res; }
    save();
    apply();
    var back = journal && (journal.f.length || journal.e.length) ? journal : null;
    if (back && !res.toast) res.toast = "Изменения сохранены";
    if (res.toast && extra && extra.about) res.toast += ": " + extra.about;
    if (res.toast) toast(quietDemo(res.toast, ops, ctxEl), "ok", back);
    return res;
  }

  /* первая буква в строчную, но сокращения (CSV, PDF) не трогаем */
  function lowerFirst(t) { return /^[A-ZА-ЯЁ]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }

  /* действие только с сообщением ничего не меняет в демо: так и сказано (отказы и подсказки идут как есть) */
  function quietDemo(text, ops, el) {
    var quiet = ops.every(function (o) { var k = typeof o === "string" ? o.split(":")[0].trim() : o.k; return /^(toast|close|need|clear)$/.test(k); });
    if (!quiet || (el && el.closest && (el.closest("[data-hb-save],[data-hb-reset],[data-hb-field]") || el.matches("[data-open]")))) return text;
    if (/демо|скопирован|^(Недоступно|Нужен|Проверка не|Публикация закрыта|Нет|Больше|Предыдущей|Материал уже|Автопубликация выключена|Номер без|Чеклист|Сторис|Изменения не)/i.test(text)) return text;
    return "В демо: " + lowerFirst(text);
  }
  /* «скопировано»: действительно кладём в буфер: значение из сообщения или первую строку записи */
  doc.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest('[data-act*="скопирован"]');
    if (!b || !navigator.clipboard) return;
    var m = /toast:(?:Скопировано: ([^;]+)|[^;]*скопирован)/.exec(b.getAttribute("data-act"));
    if (!m) return;
    var row = b.closest(".hbct__row,.hb-field,.field,.panel,dialog"), src = row && (row.querySelector("input,textarea") || row.querySelector(".hbct__l1"));
    var v = m[1] && !/\{/.test(m[1]) ? m[1] : src ? src.value || src.textContent : "";
    if (v) navigator.clipboard.writeText(v.trim()).catch(function (er) { warn("буфер обмена недоступен", er); });
  }, true);
  /* data-hb-save="ключ" (кнопка или обёртка): значения полей переживают перезагрузку. data-hb-save-in="селектор" задаёт, чьи поля.
     data-hb-reset вернуть поля к исходным; data-hb-field="remove|add" убрать или добавить строку формы */
  var FORM_KEY = "hbmock-form";
  function formScope(el) { var sel = el.getAttribute("data-hb-save-in"); return sel ? doc.querySelector(sel) : el.hasAttribute("data-hb-save-dlg") ? el : el.hasAttribute("data-hb-save-change") ? el.parentNode : el.closest("dialog,.panel,.stack") || el; }
  function formFields(sc) { return Array.prototype.filter.call(sc.querySelectorAll("input,textarea"), function (i) { return !/^(search|file|password)$/.test(i.type); }); }
  function isOn(o) { return o.getAttribute("aria-selected") === "true" || o.getAttribute("aria-pressed") === "true"; }
  function formSaved() { try { return JSON.parse(localStorage.getItem(FORM_KEY)) || {}; } catch (e) { return {}; } }
  function formStore(el) {
    var sc = formScope(el), all = formSaved();
    if (!sc) return;
    all[el.getAttribute("data-hb-save")] = formFields(sc).map(function (i) { return /^(checkbox|radio)$/.test(i.type) ? i.checked : i.value; })
      .concat([Array.prototype.map.call(sc.querySelectorAll(".cs__opt,.pill"), isOn)]);
    try { localStorage.setItem(FORM_KEY, JSON.stringify(all)); } catch (e) { warn("не удалось сохранить поля формы", e); }
  }
  function formRestore() {
    var all = formSaved();
    doc.querySelectorAll("[data-hb-save]").forEach(function (el) {
      var v = all[el.getAttribute("data-hb-save")], sc = v && formScope(el);
      if (!sc) return;
      var f = formFields(sc);
      v.slice(0, -1).forEach(function (x, i) { if (!f[i]) return; if (/^(checkbox|radio)$/.test(f[i].type)) f[i].checked = x; else f[i].value = x; });
      var opts = sc.querySelectorAll(".cs__opt,.pill"), on = v[v.length - 1];
      opts.forEach(function (o, i) { if (on[i] !== isOn(o) && (on[i] || o.closest("[aria-multiselectable=true],[data-multiple]"))) o.click(); });
    });
  }
  doc.addEventListener("hb-live-ready", function () { setTimeout(formRestore, 60); });
  doc.addEventListener("click", function (e) {
    var pill = e.target.closest && e.target.closest(".pill"), own = pill && pill.parentNode.parentNode.querySelector(":scope > [data-hb-save-change]");
    if (own) setTimeout(function () { formStore(own); }, 0);
    var d = e.target.closest && e.target.closest("dialog .modal__foot .btn--acc, dialog .modal__foot .btn--danger, dialog [data-act]") && e.target.closest("dialog");
    if (d && d.id) doc.querySelectorAll('[data-hb-save-dlg="' + d.id + '"]').forEach(formStore);
    var t = e.target.closest && e.target.closest("[data-hb-save]:not([data-hb-save-change]):not([data-hb-save-dlg]),[data-hb-reset],[data-hb-field]");
    if (!t) return;
    if (t.hasAttribute("data-hb-reset")) { formFields(formScope(t)).forEach(function (i) { i.value = i.defaultValue; i.checked = i.defaultChecked; i.dispatchEvent(new Event("input", { bubbles: true })); }); return; }
    var kind = t.getAttribute("data-hb-field");
    if (kind === "remove") { var row = t.closest(".row--gap"); if (row) row.hidden = true; return; }
    if (kind === "add") {
      var sc = t.closest("dialog"), gone = sc && sc.querySelector(".row--gap[hidden]");
      if (gone) { gone.hidden = false; return; }
      var last = sc && sc.querySelector('[data-hb-field="remove"]');
      if (!last) return;
      var copy = last.closest(".row--gap").cloneNode(true);
      copy.querySelectorAll("input").forEach(function (i) { i.value = ""; i.removeAttribute("id"); });
      t.closest(".row--gap").before(copy); return;
    }
    if (t.hasAttribute("data-hb-save")) setTimeout(function () { formStore(t); }, 0);
  }, true);

  /* ---------- toast ---------- */
  function toast(text, kind, back) {
    if (!doc || !doc.body || !text || text === "-") return; /* «toast:-» гасит и сообщение по умолчанию */
    /* карточка во фрейме шторки удалена действием и шторка закрывается: сообщение показывает родитель (фрейм сейчас уберут) */
    try {
      if (CARD && window.frameElement && window.parent !== window && !exists(CARD) && window.parent.HBLive && window.parent.HBLive.toast) { window.parent.HBLive.toast(text, kind, back && JSON.parse(JSON.stringify(back))); return; }
    } catch (e) { /* silent-ok: родитель недоступен, сообщение остаётся во фрейме */ }
    /* сообщение с «Отменить» ставится после закрытия окна, из которого пришло действие: иначе кнопка окажется в закрытом или под модальным окном */
    if (back) setTimeout(function () { show(text, kind, back); }, 0); else show(text, kind);
  }
  function show(text, kind, back) {
    var box = doc.getElementById("hbl-toasts");
    if (!box) {
      box = doc.createElement("div");
      box.id = "hbl-toasts"; box.className = "toasts hbl-toasts"; box.setAttribute("role", "status"); box.setAttribute("aria-live", "polite");
      box.setAttribute("popover", "manual");
      doc.body.appendChild(box);
    }
    /* внутри открытого модального окна всё снаружи неактивно: сообщения переезжают в верхнее окно и обратно при его закрытии */
    var modals = Array.prototype.filter.call(doc.querySelectorAll("dialog[open]"), function (d) { return d.matches(":modal"); });
    var host = modals[modals.length - 1] || doc.body;
    if (box.parentNode !== host) {
      host.appendChild(box);
      if (host !== doc.body) host.addEventListener("close", function () { doc.body.appendChild(box); try { if (box.children.length) box.showPopover(); } catch (e) { /* без popover остаётся fixed */ } }, { once: true });
    }
    var t = doc.createElement("div");
    t.className = "toast toast--" + (kind || "ok");
    var ic = window.HB ? window.HB.ic(kind === "info" ? "info" : "check") : "";
    t.innerHTML = ic + '<p class="toast__t"></p>';
    t.querySelector(".toast__t").textContent = text;
    /* пришло следующее сообщение: прежнее с «Отменить» больше не нужно */
    Array.prototype.forEach.call(box.querySelectorAll(".toast[data-undo]"), function (o) { o.remove(); });
    if (window.HBMock && window.HBMock.slice) window.HBMock.slice(box); /* во фрейме карточки: у нижнего края видимой части */
    Array.prototype.forEach.call(box.querySelectorAll(".toast__t"), function (p) { if (p.textContent === text) p.parentElement.remove(); });
    while (box.children.length >= 3) box.removeChild(box.firstChild);
    box.appendChild(t);
    try { if (box.showPopover && !box.matches(":popover-open")) box.showPopover(); } catch (e) { /* без popover остаётся fixed */ }
    var timer = 0;
    var drop = function () {
      clearTimeout(timer);
      if (t.parentNode) t.parentNode.removeChild(t);
      if (!box.children.length) { try { if (box.hidePopover && box.matches(":popover-open")) box.hidePopover(); } catch (e) { /* уже закрыт */ } }
    };
    if (back) {
      /* по времени не исчезает: успеть нажать «Отменить» должен каждый. Уходит от крестика, от следующего сообщения и при уходе со страницы */
      t.setAttribute("data-undo", "");
      var b = doc.createElement("button");
      b.type = "button"; b.className = "btn btn--s"; b.setAttribute("data-hb-undo", ""); b.textContent = "Отменить";
      b.addEventListener("click", function () { drop(); if (typeof back === "function") back(); else undo(back); });
      t.appendChild(b);
    } else {
      var go = function () { clearTimeout(timer); timer = setTimeout(drop, Math.max(5000, text.length * 80)); };
      t.addEventListener("mouseenter", function () { clearTimeout(timer); }); t.addEventListener("mouseleave", go);
      go();
    }
    var x = doc.createElement("button");
    x.type = "button"; x.className = "btn btn--icon btn--s btn--quiet"; x.setAttribute("data-hb-toast-x", ""); x.setAttribute("aria-label", "Закрыть сообщение");
    x.innerHTML = window.HB ? window.HB.ic("x") : "";
    x.addEventListener("click", drop);
    t.appendChild(x);
  }

  /* ---------- привязки: data-ent / show-if / hide-if ---------- */
  function applyVisibility() {
    doc.querySelectorAll("[data-ent],[data-show-if],[data-hide-if]").forEach(function (el) {
      var off = false, e = el.getAttribute("data-ent");
      if (e && e.charAt(0) !== "$" && !exists(e)) off = true;
      /* заявка, отмеченная спамом, уходит из всех списков, кроме страницы «Спам» (и карточка самой заявки остаётся: у неё CARD) */
      if (!off && !CARD && e && /^(req|app|prj):/.test(e) && get(e, "status") === "spam" && doc.body && doc.body.getAttribute("data-tab") !== "spam" && doc.body.getAttribute("data-tab") !== "sorting") off = true;
      var si = el.getAttribute("data-show-if"), hi = el.getAttribute("data-hide-if");
      if (!off && si != null) { var c1 = el.__liveShow && el.__liveShow.src === si ? el.__liveShow.c : (el.__liveShow = { src: si, c: parseConds(si, ";", el, "data-show-if") }).c; if (!condsHold(c1, el)) off = true; }
      if (!off && hi != null) { var c2 = el.__liveHide && el.__liveHide.src === hi ? el.__liveHide.c : (el.__liveHide = { src: hi, c: parseConds(hi, ";", el, "data-hide-if") }).c; if (c2.length && condsHold(c2, el)) off = true; }
      el.classList.toggle("is-live-off", off);
    });
  }

  /* ---------- показ поля: data-f ---------- */
  function badgeFor(ent, field, value) {
    var d = valueDef(ent, field, value), HB = window.HB;
    if (!HB || !HB.badgeHtml) return null;
    var html;
    if (d && d.status && HB.STATUS && HB.STATUS[d.status]) html = HB.badgeHtml(d.label || "", d.status);
    else {
      var tone = (d && d.tone) || "neutral";
      html = HB.badgeHtml((d && d.label) || value, tone === "info" ? "done" : tone);
    }
    var tpl = doc.createElement("template"); tpl.innerHTML = html;
    return tpl.content.firstElementChild;
  }
  function as0(el) { return el.getAttribute("data-f-as") || ""; }
  function sameBadge(a, b) {
    var tone = function (x) { return (/badge--\w+/.exec(x.className) || [""])[0]; };
    return a.textContent.trim() === b.textContent.trim() && tone(a) === tone(b);
  }
  function applyFields() {
    doc.querySelectorAll("[data-f]").forEach(function (el) {
      var ref = splitRef(el.getAttribute("data-f") || "");
      if (!ref) { warn("не разобран data-f «" + el.getAttribute("data-f") + "»", el); return; }
      var ent = resolveEnt(ref.ent, el);
      /* внутри окна, открытого с контекстом: при каждом открытии показываем текущее или начальное значение поля сущности контекста,
         даже если оно не менялось (одна шторка на все строки); у сущности нет поля - элемент не трогаем */
      var inCtxDlg = ref.ent.trim().charAt(0) === "$" && !!(el.closest && el.closest("dialog,[data-live-panel],[data-live-card],[data-live-rep],[data-live-host]"));
      if (!ent) return;
      var chg = changed(ent, ref.field) || (inCtxDlg && seedHas(ent, ref.field));
      /* бейдж (сам бейдж, data-f-as="badge", узел дерева, карточка доски): при загрузке подпись по словарю типа из live-data
         (хранилище или seed), а не подпись STATUS из hb.js; только если у типа есть словарь поля и значение в нём есть */
      var badgeLoad = !chg && !!valueDef(ent, ref.field, get(ent, ref.field)) &&
        (el.matches(".zk-hi,.zk-tree,article.panel--s") || el.getAttribute("data-f-as") === "badge" || (el.matches(".badge") && !el.getAttribute("data-f-as")));
      if (!chg && !badgeLoad) { if (el.__orig !== undefined && el.textContent !== el.__orig) el.textContent = el.__orig; return; }
      var val = get(ent, ref.field), d = valueDef(ent, ref.field, val);
      /* hb-fact: data-f стоит и на dt, и на обёртке/dd; значение меняем только в dd, подпись не трогаем */
      if (el.matches("dt")) { var nx = el.nextElementSibling; if (nx && nx.matches("dd")) return; }
      var kv = el.matches("div") ? el.querySelector(":scope > dt + dd") : null;
      if (kv) { kv.textContent = d && d.label && as0(el) === "label" ? d.label : val; return; }
      /* hb-node (дерево) и hb-card (доска): data-f на самом узле или карточке меняет их бейдж, а не весь текст */
      /* hb-card-head: data-f на карточке-шапке меняет её заголовок */
      var chh = el.matches("section.panel") ? el.querySelector(":scope > .zk-row h2") : null;
      if (chh) { chh.textContent = d && d.label ? d.label : val; return; }
      var holder = el.matches(".zk-hi,.zk-tree,article.panel--s");
      if (holder) {
        var bd = el.matches(".zk-hi") ? el.querySelector(":scope > .zk-hr .zk-hs > .badge")
          : el.matches(".zk-tree") ? el.querySelector(":scope > .zk-h .zk-hh > .badge") : el.querySelector(".badge");
        if (!bd) return;
        var nb2 = hasDict(ent, ref.field) ? badgeFor(ent, ref.field, val) : null;
        if (nb2) { if (!sameBadge(bd, nb2)) bd.replaceWith(nb2); } else if (!badgeLoad) bd.textContent = d && d.label ? d.label : val;
        return;
      }
      var asAttr = el.getAttribute("data-f-as");
      if (ref.field === "status" && /^(req|app|prj):/.test(ent) && el.closest(".hbct__row,.zk-tree,.zk-hi,article.panel--s")) return;
      /* data-f на поле ввода кита: значение ставится в само поле (value / выбранный пункт / checked), а не в текст */
      if ((!asAttr || asAttr === "value") && isCtl(el) && setControl(el, val)) return;
      var as = asAttr || (hasDict(ent, ref.field) ? "badge" : "text");
      if (as === "badge") {
        var nb = badgeFor(ent, ref.field, val);
        if (!nb) return;
        if (badgeLoad && el.matches(".badge") && sameBadge(el, nb)) return;
        Array.prototype.forEach.call(el.attributes, function (a) {
          if (a.name.indexOf("data-") === 0) nb.setAttribute(a.name, a.value);
          else if (a.name === "hidden") nb.hidden = true;
        });
        Array.prototype.forEach.call(el.classList, function (c) { if (c.indexOf("badge") !== 0) nb.classList.add(c); });
        el.replaceWith(nb);
      } else if (as === "label") el.textContent = d && d.label ? d.label : val;
      else if (as === "value" && "value" in el) el.value = val;
      else {
        if (el.__orig === undefined && !el.children.length) el.__orig = el.textContent;
        el.textContent = val === "-" && el.hasAttribute("data-f-empty") ? el.getAttribute("data-f-empty") : val;
      }
    });
  }

  /* статус в списках и деревьях: одно из восьми слов, этап под ним */
  var TONES = { "new": "neutral", qualification: "neutral", done: "done", inWork: "inWork", booking: "inWork", paused: "neutral", won: "won", lost: "lost" };
  function word(ent) { var w = UWORD[uword(ent, get)]; return { label: w[0], tone: TONES[w[1]], stage: stageLine(ent) }; }
  /* пункт меню смены статуса: каким из восьми слов станет заявка и на каком этапе */
  function wordAs(ent, st) {
    var w = UWORD[uword(ent, function (e, f) { return f === "status" ? st : get(e, f); })][0];
    if (st === "spam") return w + ", спам";
    if (st === "unclassified") return "Неразобранная";
    if (st === "paused") return w + ", пауза";
    if (st === "deferred") return w + ", отложили покупку";
    return STAGE[st] && STAGE[st] !== w && w !== "Новая" ? w + ", этап: " + STAGE[st] : w;
  }
  /* окно «Сменить статус» на списках: пункты названы так же, как статус этой заявки в строке (№30) */
  function paintStatusOptions() {
    var d = doc.getElementById("lv-status"), ent = d && ctxEnt(d);
    if (!ent || !/^(req|app|prj):/.test(ent)) return;
    d.querySelectorAll(".cs__opt").forEach(function (o) {
      var v = o.getAttribute("data-value"), tn = o.firstChild;
      while (tn && tn.nodeType !== 3) tn = tn.firstChild || tn.nextSibling;
      if (!v || !STAGE[v] && v !== "lost") return;
      var t = wordAs(ent, v);
      if (tn && tn.nodeValue !== t) { tn.nodeValue = t; if (o.getAttribute("aria-selected") === "true") { var b = d.querySelector(".cs__btn .cs__val, .cs__btn span"); if (b) b.textContent = t; } }
    });
  }
  function paintWords() {
    var HB = window.HB;
    if (!HB || !HB.badgeHtml) return;
    paintStatusOptions();
    var put = function (ent, badge, after) {
      var w = UWORD[uword(ent, get)], html = HB.badgeHtml(w[0], TONES[w[1]]), line = stageLine(ent);
      if (badge.__word !== html || badge.textContent !== w[0]) {
        var tpl = doc.createElement("template"); tpl.innerHTML = html;
        var nb = tpl.content.firstElementChild;
        if (badge.className !== nb.className) badge.className = nb.className;
        var tn = Array.prototype.filter.call(badge.childNodes, function (x) { return x.nodeType === 3; })[0];
        if (!tn) badge.insertBefore(tn = doc.createTextNode(""), badge.firstChild);
        if (tn.nodeValue !== w[0]) tn.nodeValue = w[0];
        badge.removeAttribute("title");
        badge.__word = html;
      }
      badge.setAttribute("data-word", "");
      var note = after.nextElementSibling && after.nextElementSibling.hasAttribute("data-stage") ? after.nextElementSibling : null;
      if (badge.closest("[data-card-head]")) return;
      if (!note && line) { note = doc.createElement("span"); note.className = "hbct__l2"; note.setAttribute("data-stage", ""); after.parentNode.insertBefore(note, after.nextSibling); }
      if (note) { if (note.textContent !== line) note.textContent = line; note.hidden = !line; }
    };
    doc.querySelectorAll('.hbct__row [data-f="$.status"], .hbct__row [data-f="$.card.status"], .hbct__row [data-label="Статус"] > .badge').forEach(function (el) {
      var ent = el.getAttribute("data-f") === "$.card.status" ? get(ctxEnt(el), "card") : ctxEnt(el);
      if (!/^(req|app|prj):/.test(ent)) return;
      var badge = el.matches(".badge") ? el : el.querySelector(".badge");
      if (badge) put(ent, badge, el.closest(".admapp__stack") || el);
    });
    /* шапка карточки: то же слово, что в строке списка */
    doc.querySelectorAll('[data-card-head] .tbar__end > .badge').forEach(function (badge) {
      var ent = ctxEnt(badge);
      if (/^(req|app|prj):/.test(ent)) put(ent, badge, badge);
    });
    doc.querySelectorAll('.zk-tree[data-f="$.status"], .zk-hi[data-f="$.status"], article.panel--s[data-f="$.status"]').forEach(function (el) {
      var ent = ctxEnt(el);
      if (!/^(req|app|prj):/.test(ent)) return;
      var badge = el.querySelector(el.matches(".zk-hi") ? ":scope > .zk-hr .zk-hs > .badge" : el.matches(".zk-tree") ? ":scope > .zk-h .zk-hh > .badge" : ".badge");
      if (badge) put(ent, badge, badge);
    });
  }

  /* ---------- переключатели и селекты с data-act-change="$.field=@value": состояние из хранилища (после перезагрузки) ---------- */
  /* Поле ввода кита: сам input/textarea/select или обёртка (.field, hb-input, hb-textarea, hb-number, hb-select, hb-seg, hb-chips,
     hb-radio-group, hb-switch, hb-check). Возвращает true, если элемент - поле и значение выставлено (или поле уже в фокусе/равно). */
  var CTL_BOX = ".field,.switch,.check,.cs,.seg,.chips,.choices,fieldset,.radio";
  var TXT_SEL = "input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]):not(.cs__q),textarea,select";
  function isCtl(el) {
    if (!el || !el.matches) return false;
    if (el.matches("input,textarea,select")) return !el.matches("button,.cs__q");
    return el.matches(CTL_BOX);
  }
  function setControl(el, val) {
    val = str(val);
    /* hb-phone-field: значение «+971 50 123 45 67» -> код страны в списке и номер в поле; без кода всё уходит в поле номера */
    var tel = el.matches(".tel") ? el : el.querySelector(".tel");
    if (tel) {
      var tin = tel.querySelector("input[type=tel]"), tcs = tel.querySelector(".cs"), num = val;
      if (tcs && window.HB && window.HB.selectSet && /^\s*\+/.test(val)) {
        var flat = val.replace(/[\s()-]/g, ""), best = null;
        Array.prototype.forEach.call(tcs.querySelectorAll(".cs__opt"), function (o) {
          var m = /^\+\d+/.exec(o.textContent.trim().replace(/\s/g, ""));
          if (m && flat.indexOf(m[0]) === 0 && (!best || m[0].length > best.dial.length)) best = { dial: m[0], value: o.getAttribute("data-value") };
        });
        if (best) { window.HB.selectSet(tcs, best.value); var need = best.dial.length, i2 = 0, seen = 0; /* код отбрасывается, форматирование номера сохраняется */
        while (i2 < val.length && seen < need) { if (/[+\d]/.test(val.charAt(i2))) seen++; i2++; }
        num = val.slice(i2).replace(/^[\s()-]+/, ""); }
      }
      if (tin && tin !== doc.activeElement && tin.value !== num) tin.value = num;
      return !!tin;
    }
    var cb = el.matches("input[type=checkbox]") ? el : el.querySelector("input[type=checkbox]");
    if (cb) { cb.checked = val === "1" || val === "true"; return true; }
    var cs = el.classList.contains("cs") ? el : el.querySelector(".cs");
    if (cs && window.HB && window.HB.selectSet) {
      var multi = cs.classList.contains("cs--multi");
      if (multi) {
        /* мультивыбор: «ОАЭ, Испания» раскладывается на пункты по value или по тексту пункта */
        var want = val ? val.split(",").map(function (x) { return x.trim(); }).filter(Boolean) : [], pick = [];
        Array.prototype.forEach.call(cs.querySelectorAll(".cs__opt"), function (o) {
          var tx = (o.firstChild ? o.firstChild.textContent : o.textContent).trim();
          if (want.indexOf(o.getAttribute("data-value")) >= 0 || want.indexOf(tx) >= 0) pick.push(o.getAttribute("data-value"));
        });
        window.HB.selectSet(cs, pick);
        return true;
      }
      var has = Array.prototype.some.call(cs.querySelectorAll(".cs__opt"), function (o) { return o.getAttribute("data-value") === val; });
      if (has || val === "") window.HB.selectSet(cs, val);
      return true;
    }
    var rad = el.matches("input[type=radio]") ? [el] : Array.prototype.slice.call(el.querySelectorAll("input[type=radio]"));
    if (rad.length) {
      rad.forEach(function (r) { var on = r.value === val; if (r.checked !== on) r.checked = on; });
      return true;
    }
    var grp = el.matches(".seg,.chips") ? el : el.querySelector(".seg,.chips");
    if (grp) {
      var wantG = grp.hasAttribute("data-multiple") ? val.split(",").map(function (x) { return x.trim(); }).filter(Boolean) : [val];
      grp.querySelectorAll(".pill, button[data-value]").forEach(function (b) {
        var tx = b.textContent.trim(), dv = b.getAttribute("data-value");
        b.setAttribute("aria-pressed", wantG.indexOf(dv) >= 0 || (dv == null && wantG.indexOf(tx) >= 0) ? "true" : "false");
      });
      return true;
    }
    var tx = el.matches(TXT_SEL) ? el : el.querySelector(TXT_SEL);
    if (tx) {
      if (tx !== doc.activeElement && tx.value !== val) tx.value = val;
      return true;
    }
    return false;
  }
  function applyControls() {
    doc.querySelectorAll("[data-act-change]").forEach(function (el) {
      var op = splitOps(el.getAttribute("data-act-change")).map(parseOp).filter(function (o) { return o.k === "set" && o.value === "@value"; })[0];
      if (!op) return;
      var ent = resolveEnt(op.ent, el);
      if (!ent || !changed(ent, op.field)) return;
      var cv = get(ent, op.field);
      setControl(el, cv === "-" ? "" : cv); /* «-» - пустое значение: выбор сбрасывается (так «Сохранить» очищает «Новый статус») */
    });
  }

  /* ---------- счётчики: data-cnt / data-cnt-sum ---------- */
  function numOf(s) { var n = parseFloat(str(s).replace(/[\s  ]/g, "").replace(",", ".")); return isNaN(n) ? 0 : n; }
  var NUM_RE = /\d+(?:[\s  ]\d{3})*/;
  function cntTarget(el) {
    var sel = el.getAttribute("data-cnt-target");
    if (sel) { var t = el.querySelector(sel); if (t) return t; }
    if (el.matches(".kpi")) return el.querySelector(".kpi__v") || el;
    return el.querySelector(":scope > b") || el;
  }
  function firstNumNode(root) {
    var w = doc.createTreeWalker(root, 4, null), n;
    while ((n = w.nextNode())) { if (NUM_RE.test(n.nodeValue)) return n; }
    return null;
  }
  function entMatches(ent, conds, initial, el) {
    var ex = initial ? seedOf(ent, "exists") : get(ent, "exists");
    if (ex === "0") return false;
    return conds.every(function (c) { return condHolds(c, initial ? seedOf(ent, c.field) : get(ent, c.field), el); });
  }
  /* data-cnt-note: то же, что data-cnt, но для подписи плитки hb-kpi (.kpi__n) */
  function noteTarget(el) { return el.querySelector(".kpi__n") || el; }
  function countOne(el, attr, key, targetOf) {
      var isSum = attr === "data-cnt-sum";
      var src = el.getAttribute(attr);
      if (!el[key] || el[key].src !== src) {
        var parts = String(src).split("&"), sumRef = null, conds = [];
        parts.forEach(function (p, i) {
          p = p.trim(); if (!p) return;
          if (isSum && i === 0 && !/[=]/.test(p)) { sumRef = splitRef(p); if (!sumRef) warn("не разобрано поле суммы «" + p + "»", el); return; }
          var c = parseCond(p);
          if (!c) warn("не разобрано условие «" + p + "» в data-cnt", el); else conds.push(c);
        });
        el[key] = { src: src, sumRef: sumRef, conds: conds, node: null, orig: "", base: 0 };
      }
      var st = el[key];
      if (isSum && !st.sumRef) return;
      var type = isSum ? st.sumRef.ent : (st.conds[0] && st.conds[0].ent);
      if (!type) return;
      if (st.node && !st.node.isConnected) st.node = null; /* hb.js переписал текст: берём новый узел, база - текущее число */
      if (!st.node) {
        st.node = firstNumNode(targetOf(el));
        if (!st.node) { warn("в элементе со счётчиком нет числа", el); st.node = false; return; }
        st.orig = st.node.nodeValue;
        st.base = numOf(NUM_RE.exec(st.orig)[0]);
      }
      if (st.node === false) return;
      var conds2 = st.conds.filter(function (c) { return c.ent === type; });
      var delta = 0;
      entitiesOf(type).forEach(function (ent) {
        var now = entMatches(ent, conds2, false, el), was = entMatches(ent, conds2, true, el);
        if (isSum) delta += (now ? numOf(get(ent, st.sumRef.field)) : 0) - (was ? numOf(seedOf(ent, st.sumRef.field)) : 0);
        else delta += (now ? 1 : 0) - (was ? 1 : 0);
      });
      if (!delta) { if (st.node.nodeValue !== st.orig) st.node.nodeValue = st.orig; return; }
      var n = st.base + delta;
      if (!isSum && n < 0) n = 0;
      var m = NUM_RE.exec(st.orig)[0];
      var grouped = /[\s  ]/.test(m) || (m.length < 4 && Math.abs(n) >= 1000);
      var txt = grouped ? String(Math.round(n * 100) / 100).replace(/\B(?=(\d{3})+(?!\d))/g, " ") : String(Math.round(n * 100) / 100);
      st.node.nodeValue = st.orig.replace(m, txt);
  }
  /* data-cnt-now="req,app.dueState=overdue": число = сколько сущностей подходит сейчас (а не поправка к числу из разметки) */
  function applyCounters() {
    doc.querySelectorAll("[data-cnt-now]").forEach(function (el) {
      var conds = parseConds(el.getAttribute("data-cnt-now"), "&", el, "data-cnt-now"), type = conds[0] && conds[0].ent;
      if (!type) return;
      var n = String(entitiesOf(type).filter(function (e) { return entMatches(e, conds, false, el); }).length), t = cntTarget(el);
      if (t.textContent !== n) t.textContent = n;
    });
    doc.querySelectorAll("[data-cnt],[data-cnt-sum]").forEach(function (el) {
      if (el.matches(".clfoot") && !el.hasAttribute("data-cnt-sum")) return; /* подвал списка: applyFootCounters */
      countOne(el, el.hasAttribute("data-cnt-sum") ? "data-cnt-sum" : "data-cnt", "__liveCnt", cntTarget);
    });
    doc.querySelectorAll("[data-cnt-note]").forEach(function (el) { countOne(el, "data-cnt-note", "__liveCntNote", noteTarget); });
    /* data-note-f="из {cnt:rule.exists=1} правил активны": подпись плитки целиком по шаблону, {cnt:условие} - число подходящих сущностей сейчас */
    doc.querySelectorAll("[data-note-f]").forEach(function (el) {
      var n = el.querySelector(".kpi__n");
      if (!n) { warn("data-note-f: у плитки нет подписи (note)", el); return; }
      var txt = el.getAttribute("data-note-f").replace(/\{cnt:((?:[^{}]|\{[^{}]*\})+)\}/g, function (m, cond) {
        var conds = parseConds(cond, "&", el, "data-note-f"), type = conds[0] && conds[0].ent;
        if (!type) return "";
        return String(entitiesOf(type).filter(function (e) { return entMatches(e, conds, false, el); }).length);
      });
      txt = fmt(txt, { el: el });
      if (n.textContent !== txt) n.textContent = txt;
    });
  }

  /* data-cnt-of="id id": сумма счётчиков вкладок с data-tab-badge=id (счётчик группы вкладок в оболочке) */
  function applySums() {
    doc.querySelectorAll("[data-cnt-of]").forEach(function (el) {
      var n = el.getAttribute("data-cnt-of").split(" ").reduce(function (sum, id) { var b = doc.querySelector('[data-tab-badge="' + id + '"]'); return sum + (b ? numOf(b.textContent) : 0); }, 0);
      if (el.textContent !== String(n)) el.textContent = String(n);
    });
  }

  /* ---------- история: data-events ---------- */
  function eventsOf(el) {
    return String(el.getAttribute("data-events") || "").split(",").map(function (x) { return resolveEnt(x, el); }).filter(Boolean);
  }
  /* Заявка без событий: одно отображаемое событие «Заявка создана» (время из created, источник из source) и, если есть parent,
     «Создана из N». В хранилище не пишется; как только у сущности появится своё событие, остаётся только оно. */
  var MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  function createdEvents(ent) {
    if (!/^(req|app|prj):/.test(ent) || !exists(ent)) return null;
    var cr = get(ent, "created"); if (!cr) return null;
    var m = cr.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}:\d{2}))?/);
    var label = m ? Number(m[1]) + " " + (MONTHS[Number(m[2]) - 1] || "") + " " + m[3] : cr, time = m && m[4] ? m[4] : "";
    var src = get(ent, "source"), parent = get(ent, "parent");
    var evs = [{ type: "status", icon: "plus", tone: "in", title: "Заявка создана", meta: src ? "Источник: " + src : "", time: time }];
    if (parent && parent !== "-" && /^(req|app|prj):/.test(parent)) {
      var pn = get(parent, "number") || parent.slice(parent.indexOf(":") + 1);
      evs.push({ type: "project", icon: "network", tone: "in", title: "Создана из " + pn, meta: "", time: time });
    }
    return { label: label, events: evs };
  }
  function buildDay(events, dayLabel) {
    var ok = window.customElements && customElements.get("hb-day-timeline");
    var wrap = doc.createElement("div");
    if (ok) {
      var tl = doc.createElement("hb-day-timeline"), day = doc.createElement("hb-day");
      day.setAttribute("label", dayLabel || "Сегодня");
      events.forEach(function (ev) {
        var e = doc.createElement("hb-event");
        e.setAttribute("type", ev.type); e.setAttribute("tone", ev.tone); e.setAttribute("icon", ev.icon);
        e.setAttribute("title", ev.title); if (ev.meta) e.setAttribute("meta", ev.meta); if (ev.time) e.setAttribute("time", ev.time);
        if (ev.note) e.textContent = ev.note;
        day.appendChild(e);
      });
      tl.appendChild(day);
      var box = doc.createElement("div"); box.hidden = true; box.appendChild(tl); doc.body.appendChild(box);
      var d = box.querySelector(".tline__day");
      if (d) { d.parentNode.removeChild(d); box.remove(); return d; }
      box.remove();
    }
    var esc = function (s) { return str(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
    wrap.innerHTML = '<div class="tline__day"><p class="tline__d">' + esc(dayLabel || "Сегодня") + '</p><ul class="tline__evs">' + events.map(function (ev) {
      return '<li class="tev tev--' + esc(ev.tone) + '" data-type="' + esc(ev.type) + '"><div class="tev__c"><div class="tev__h"><b>' + esc(ev.title) + "</b>" + (ev.meta ? '<span class="tev__s">' + esc(ev.meta) + "</span>" : "") + (ev.time ? "<time>" + esc(ev.time) + "</time>" : "") + "</div>" + (ev.note ? '<p class="tev__s">' + esc(ev.note) + "</p>" : "") + "</div></li>";
    }).join("") + "</ul></div>";
    return wrap.firstElementChild;
  }
  function bubble(ev) {
    var b = doc.createElement("div");
    b.className = "bub bub--me bub--last"; b.setAttribute("data-live-ts", String(ev.ts));
    var md = doc.createElement("div"); md.className = "md"; var p = doc.createElement("p"); p.textContent = ev.note; md.appendChild(p);
    var f = doc.createElement("div"); f.className = "bub__f"; var t = doc.createElement("time"); t.textContent = ev.time || ""; f.appendChild(t);
    /* канал отправленного ответа стоит у сообщения, как у остальных (HBR-501 №9) */
    var ch = /· (WhatsApp(?: Additional)?|Telegram|Кабинет) ·/.exec(ev.title || "");
    if (ch) t.textContent = ch[1] + " · " + t.textContent;
    b.appendChild(md); b.appendChild(f);
    return b;
  }
  function applyEvents() {
    doc.querySelectorAll("[data-events]").forEach(function (el) {
      var ents = eventsOf(el), all = [];
      ents.forEach(function (e) { (store.events[e] || []).forEach(function (ev) { all.push(ev); }); });
      all.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      /* data-events-type="note": на ленте только события этих типов (вкладка «Заметки» карточки не показывает смену статуса и запросы) */
      var evTypes = String(el.getAttribute("data-events-type") || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
      if (evTypes.length) all = all.filter(function (ev) { return evTypes.indexOf(ev.type) >= 0; });
      var synth = null;
      if (!all.length && ents.length === 1) {
        var tl0 = el.matches(".tline") ? el : el.querySelector(".tline");
        var lab0 = String((tl0 && tl0.getAttribute("aria-label")) || el.getAttribute("label") || "");
        if (!/заметк/i.test(lab0) && !el.hasAttribute("data-events-plain")) synth = createdEvents(ents[0]);
      }
      if (synth) all = synth.events;
      var plain = all.filter(function (ev) { return ev.type !== "msg"; }), msgs = all.filter(function (ev) { return ev.type === "msg"; });
      var tl = el.matches(".tline") ? el : el.querySelector(".tline");
      if (tl) {
        tl.querySelectorAll("[data-live-day],[data-live-ev]").forEach(function (x) { x.remove(); });
        if (synth) {
          if (plain.length && !tl.querySelector(".tline__day:not([data-live-day])")) {
            var ds = buildDay(plain, synth.label); ds.setAttribute("data-live-day", "");
            tl.insertBefore(ds, tl.querySelector("[data-hb-tl-empty]"));
          }
        } else if (plain.length) {
          var d = buildDay(plain);
          var days = Array.prototype.slice.call(tl.querySelectorAll(".tline__day"));
          var today = days.filter(function (x) { var l = x.querySelector(".tline__d"); return l && l.textContent.trim() === "Сегодня"; })[0];
          if (today && today.querySelector(".tline__evs")) {
            /* на странице уже есть день «Сегодня»: новые события встают в его начало, второго заголовка нет */
            var ul = today.querySelector(".tline__evs"), lis = Array.prototype.slice.call(d.querySelectorAll(".tev"));
            lis.reverse().forEach(function (li) { li.setAttribute("data-live-ev", ""); ul.insertBefore(li, ul.firstChild); });
          } else {
            d.setAttribute("data-live-day", "");
            var first = days[0];
            if (first) tl.insertBefore(d, first); else tl.insertBefore(d, tl.querySelector("[data-hb-tl-empty]"));
          }
        }
      } else if (!el.querySelector(".thread") && plain.length) {
        el.querySelectorAll("[data-live-day]").forEach(function (x) { x.remove(); });
        var d2 = buildDay(plain, synth ? synth.label : undefined); d2.setAttribute("data-live-day", "");
        el.insertBefore(d2, el.firstChild);
      }
      if (tl && !el.querySelector(".thread")) {
        /* пустая лента: текст кита «Действий пока не было» вместо одного заголовка блока */
        var emp = tl.querySelector("[data-hb-tl-empty]");
        if (emp) {
          var hasEv = !!tl.querySelector(".tev");
          emp.hidden = hasEv;
          var et = emp.querySelector(".empty__t");
          if (et && !hasEv && et.textContent === "Таких событий нет") et.textContent = "Действий пока не было";
          /* журнал страницы без записей не занимает место: блок появляется с первой записью */
          var lp = el.closest(".panel"), lh = lp && lp.querySelector("h2, h3");
          if (lp && lh && /^(Мои действия|Журнал)/.test(lh.textContent.trim()) && !lp.querySelector(".hbct, table")) lp.classList.toggle("is-nolog", !hasEv);
        }
      }
      var chats = el.querySelectorAll(".cc-chat");
      if (chats.length && msgs.length) {
        msgs.slice().reverse().forEach(function (ev) {
          var chat = chats[ev.chat || 0] || chats[0], th = chat.querySelector(".thread");
          if (!th || th.querySelector('[data-live-ts="' + Number(ev.ts) + '"]')) return;
          var em = th.querySelector(":scope > .empty"); if (em) em.remove();
          th.appendChild(bubble(ev));
        });
      }
    });
  }

  /* ---------- панель «список - карточка справа»: data-ctx-panel="ID_ПАНЕЛИ" на таблице или списке ---------- */
  function panelRows(src) { return Array.prototype.slice.call(src.querySelectorAll("[data-ent]")); }
  function applyPanels() {
    doc.querySelectorAll("[data-ctx-panel]").forEach(function (src) {
      var id = src.getAttribute("data-ctx-panel").trim(), pn = doc.getElementById(id);
      if (!pn) { warn("нет панели с id «" + id + "» для data-ctx-panel", src); return; }
      pn.setAttribute("data-live-panel", "");
      var rows = panelRows(src);
      if (!pn.__panelCtx) {
        var saved = store.ctx.panels && store.ctx.panels[id];
        var first = rows.filter(function (r) { return !r.hidden && exists(r.getAttribute("data-ent")); })[0];
        pn.__panelCtx = saved || pn.getAttribute("data-ent") || (first ? first.getAttribute("data-ent") : "");
      }
      rows.forEach(function (r) {
        var on = r.getAttribute("data-ent") === pn.__panelCtx;
        r.classList.toggle("is-selected", on);
        if (on) r.setAttribute("aria-selected", "true"); else r.removeAttribute("aria-selected");
      });
    });
  }
  function selectPanelRow(t) {
    var src = t.closest("[data-ctx-panel]");
    if (!src || t.closest("input,.hbmenu,.cs,dialog")) return;
    var row = t.closest("[data-ent]");
    if (!row || !src.contains(row) || blocked(row)) return;
    var pn = doc.getElementById(src.getAttribute("data-ctx-panel").trim());
    if (!pn) return;
    var ent = row.getAttribute("data-ent");
    if (pn.__panelCtx === ent) return;
    pn.__panelCtx = ent;
    (store.ctx.panels = store.ctx.panels || {})[pn.id] = ent;
    save(); apply();
  }

  /* ---------- заголовки окон: data-f-title / data-f-sub на hb-drawer, hb-modal, hb-confirm (лежат на <dialog>) ---------- */
  function hasField(ent, field) { return changed(ent, field) || seedHas(ent, field); }
  /* текст по шаблону «Поступление {$.code}» или по ссылке «$.title»; null, если у сущности нет поля (тогда ничего не трогаем) */
  function titleText(tpl, el) {
    var ok = true, out;
    function one(expr) {
      var ref = splitRef(expr.trim());
      if (!ref) { ok = false; return ""; }
      var ent = resolveEnt(ref.ent, el);
      if (!ent || !hasField(ent, ref.field)) { ok = false; return ""; }
      var v = get(ent, ref.field), d = valueDef(ent, ref.field, v);
      return d && d.label ? d.label : v;
    }
    if (tpl.indexOf("{") < 0) out = one(tpl);
    else out = tpl.replace(/\{([^{}]+)\}/g, function (m, expr) { return one(expr); });
    return ok ? out : null;
  }
  function applyTitles() {
    /* data-f-aria="Изменить правило «{$.name}»": подпись кнопки для скринридера по данным сущности */
    doc.querySelectorAll("[data-f-aria]").forEach(function (b) {
      var at = titleText(b.getAttribute("data-f-aria"), b);
      if (at != null) b.setAttribute("aria-label", at);
    });
    /* строка списка с перестановкой (hb-sort): подписи «Перетащить/Выше/Ниже» берут имя из данных, если заголовок строки привязан (data-f) */
    doc.querySelectorAll(".sy-srow").forEach(function (li) {
      var nb = li.querySelector(".sy-brow__t b[data-f]"), nm = nb && nb.textContent.trim();
      if (!nm) return;
      [[".sy-grip", "Перетащить: "], ["[data-hb-up]", "Выше: "], ["[data-hb-down]", "Ниже: "]].forEach(function (p) {
        var bt = li.querySelector(p[0]);
        if (bt) bt.setAttribute("aria-label", p[1] + nm);
      });
    });
    doc.querySelectorAll("[data-f-title],[data-f-sub]").forEach(function (d) {
      if (d.hasAttribute("data-head-card")) return; /* шапку этой шторки ведёт карточка во фрейме (mock.js, syncHead) */
      var t = d.getAttribute("data-f-title"), sub = d.getAttribute("data-f-sub");
      if (t) {
        var txt = titleText(t, d), h = d.querySelector(".modal__head h2, .drawer__head h2") || d.querySelector(":scope > .zk-row h2, :scope > h2, :scope > .sec__head h2");
        if (txt != null && h && h.textContent.trim() !== txt.trim()) {
          /* typeset.js оборачивает номера и точки в span: разворачиваем, иначе текст дописывается, а не заменяется */
          h.querySelectorAll(".nw-code,.sep").forEach(function (s) { s.replaceWith(doc.createTextNode(s.textContent)); });
          h.normalize();
          var last = h.lastChild;
          /* оформление текста режет заголовок на куски вокруг «·» (span.sep): переписываем все куски, а не только последний */
          if (h.querySelector(":scope > .sep")) {
            if (h.textContent.replace(/\s+/g, " ").indexOf(txt.replace(/\s+/g, " ")) < 0 || h.querySelectorAll(":scope > .sep").length > txt.split("·").length - 1) {
              Array.prototype.slice.call(h.childNodes).forEach(function (n) { if (n.nodeType === 3 || (n.classList && n.classList.contains("sep"))) h.removeChild(n); });
              h.appendChild(doc.createTextNode(txt));
            }
          }
          else if (last && last.nodeType === 3) last.nodeValue = txt;
          else if (!h.children.length) h.textContent = txt;
          else h.appendChild(doc.createTextNode(txt));
        }
      }
      if (sub) {
        var st = titleText(sub, d);
        if (st != null) {
          var eb = d.querySelector(".drawer__eb") || d.querySelector(":scope > .zk-row .eyebrow"), head = d.querySelector(".drawer__head");
          if (!eb && head) {
            eb = doc.createElement("p"); eb.className = "eyebrow drawer__eb";
            head.insertBefore(eb, head.firstChild); head.classList.add("drawer__head--eb");
          }
          var zh = !eb && d.querySelector(":scope > .zk-row h2"); /* hb-card-head: строка над заголовком */
          if (zh) { eb = doc.createElement("p"); eb.className = "eyebrow"; zh.parentNode.insertBefore(eb, zh); }
          if (eb) eb.textContent = st;
          else warn("data-f-sub поддержан у hb-drawer (строка над заголовком)", d);
        }
      }
    });
  }

  /* ---------- подвал списка: data-cnt-foot="app.status=new" на hb-col-table («Показано 1-4 из 4», «Показано N из M») ---------- */
  var FOOT_A = /^([\s\S]*?)(\d+)(\s*[-\u2013]\s*)(\d+)(\s+из\s+)(\d+)([\s\S]*)$/, FOOT_B = /^([\s\S]*?)(\d+)(\s+из\s+)(\d+)([\s\S]*)$/;
  /* C: «Всего броней: 47. Показано 8» (всего и показано), D: любой текст с одним числом (оно и есть всего) */
  var FOOT_C = /^([\s\S]*?)(\d+)([^\d]*?Показано\s+)(\d+)([\s\S]*)$/, FOOT_D = /^([\s\S]*?)(\d+)([\s\S]*)$/;
  function footOf(el) {
    var q = el.hasAttribute("data-hb-more-foot") || el.classList.contains("clfoot") ? el : el.querySelector(".clfoot");
    if (q) return q;
    for (var s = el.nextElementSibling, i = 0; s && i < 4; s = s.nextElementSibling, i++) {
      if (s.classList.contains("clfoot")) return s;
      var f = s.querySelector && s.querySelector(".clfoot"); if (f) return f;
    }
    /* подвал не рядом с таблицей (hb-list-screen держит его отдельно): ближайший объемлющий блок, где ниже таблицы есть .clfoot */
    for (var a = el.parentElement, k = 0; a && a !== doc.body && k < 8; a = a.parentElement, k++) {
      var cands = Array.prototype.slice.call(a.querySelectorAll(".clfoot"));
      for (var j = 0; j < cands.length; j++) {
        if (!el.contains(cands[j]) && (el.compareDocumentPosition(cands[j]) & 4)) return cands[j];
      }
    }
    return null;
  }
  function applyFootCounters() {
    /* data-cnt на самом подвале списка (.clfoot) работает как data-cnt-foot: пересчитываются и «всего», и «показано» */
    doc.querySelectorAll("[data-cnt-foot],.clfoot[data-cnt]").forEach(function (el) {
      var src = el.getAttribute("data-cnt-foot") || el.getAttribute("data-cnt"), st = el.__liveFoot;
      if (!st || st.src !== src) {
        var conds = [];
        String(src).split("&").forEach(function (p) {
          p = p.trim(); if (!p) return;
          var c = parseCond(p); if (!c) warn("не разобрано условие «" + p + "» в data-cnt-foot", el); else conds.push(c);
        });
        st = el.__liveFoot = { src: src, conds: conds, foot: null };
      }
      if (!st.conds.length) return;
      if (!st.foot || !st.foot.isConnected) {
        var f = footOf(el), n = f && f.querySelector(".clfoot__n");
        if (!n) { warn("у data-cnt-foot не найден подвал списка (.clfoot) рядом с таблицей", el); st.foot = false; return; }
        var o = n.textContent, m = FOOT_A.exec(o) ? "A" : FOOT_B.exec(o) ? "B" : FOOT_C.exec(o) ? "C" : FOOT_D.exec(o) ? "D" : "";
        if (!m) { warn("в подвале нет «N из M»: «" + o.trim() + "»", el); st.foot = false; return; }
        st.foot = f; st.n = n; st.orig = o; st.kind = m; st.btn = f.querySelector(".clfoot__end > .btn");
        st.btnOrig = st.btn ? st.btn.textContent : ""; st.shown0 = f.getAttribute("data-shown"); st.total0 = f.getAttribute("data-total");
      }
      if (st.foot === false) return;
      var type = st.conds[0].ent, delta = 0;
      entitiesOf(type).forEach(function (ent) {
        delta += (entMatches(ent, st.conds, false, el) ? 1 : 0) - (entMatches(ent, st.conds, true, el) ? 1 : 0);
      });
      var r = ({ A: FOOT_A, B: FOOT_B, C: FOOT_C, D: FOOT_D })[st.kind].exec(st.orig), T0 = Number(r[({ A: 6, B: 4, C: 2, D: 2 })[st.kind]]);
      var T = Math.max(0, T0 + delta), txt;
      if (st.kind === "A") {
        var A0 = Number(r[2]), B0 = Number(r[4]), B = B0 >= T0 ? T : Math.min(B0, T), A = T === 0 ? 0 : Math.min(A0, T);
        txt = delta ? r[1] + A + r[3] + B + r[5] + T + r[7] : st.orig;
      } else if (st.kind === "B") {
        var N0 = Number(r[2]), N = N0 >= T0 ? T : Math.min(N0, T);
        txt = delta ? r[1] + N + r[3] + T + r[5] : st.orig;
      } else if (st.kind === "C") {
        var M0 = Number(r[4]);
        txt = delta ? r[1] + T + r[3] + (M0 >= T0 ? T : Math.min(M0, T)) + r[5] : st.orig;
      } else txt = delta ? r[1] + T + r[3] : st.orig;
      if (st.n.textContent !== txt) st.n.textContent = txt;
      if (st.total0 != null) {
        var sh0 = Number(st.shown0);
        st.foot.setAttribute("data-total", delta ? String(T) : st.total0);
        st.foot.setAttribute("data-shown", delta ? String(Math.min(sh0 >= T0 ? T : sh0, T)) : st.shown0);
        if (st.btn && /\(\d+\)/.test(st.btnOrig) && st.btn.getAttribute("aria-expanded") !== "true") st.btn.textContent = delta ? st.btnOrig.replace(/\(\d+\)/, "(" + T + ")") : st.btnOrig;
      }
    });
  }

  /* ---------- подвал по видимым строкам: data-foot-auto="ID таблицы" на hb-list-foot (15.12.2026, fix-A1) ----------
     «Показано N из N» (или «Показано 1-N из N», или текст с одним числом): N = число строк таблицы, не скрытых ни условием показа,
     ни плиткой, ни фильтром и поиском; пересчитывается при любом действии, фильтре и поиске. Серые строки «Уже в работе» не считаются. */
  function applyAutoFoot() {
    doc.querySelectorAll("[data-foot-auto]").forEach(function (f0) {
      var f = f0.classList.contains("clfoot") ? f0 : f0.querySelector(".clfoot");
      var n = f && f.querySelector(".clfoot__n"), kept = 0, found = 0;
      if (!n) return;
      f0.getAttribute("data-foot-auto").split(",").forEach(function (id) {
        var tb = doc.getElementById(id.trim());
        if (!tb) return;
        found++;
        Array.prototype.forEach.call(tb.querySelectorAll(".hbct__row"), function (r) {
          var hid = false, p = r;
          while (p && p !== tb) { if (p.matches(".is-live-off,.is-live-flt,.is-live-qf,.is-scope-off,.is-zl-off,.is-zl-pick,[hidden],[data-live-hide]")) { hid = true; break; } p = p.parentElement; }
          if (!hid && tb.closest(".is-live-off,[data-live-hide]")) hid = true;
          /* холодная база и приглушённые строки B2B скрыты стилями zlist.js */
          if (!hid && /^b2b-list$/.test(tb.id) && (r.classList.contains("is-live-dim") || r.classList.contains("zl-cold") && !tb.classList.contains("zl-cold-on"))) hid = true;
          if (!hid && !r.classList.contains("hbct__row--foreign") && !r.querySelector(".hbct__fgn")) kept++;
        });
      });
      if (!found) return;
      var cur = n.textContent;
      if (cur !== f.__afOut) f.__afOrig = cur;
      var out = qFootText(f.__afOrig || cur, kept);
      if (cur !== out) n.textContent = out;
      f.__afOut = out;
    });
  }

  /* ---------- фильтры: data-l-filter="ID_ТАБЛИЦЫ|app.status=new" ---------- */
  var filt = {};
  function parseFilter(el) {
    var s = el.getAttribute("data-l-filter") || "", i = s.indexOf("|");
    if (i < 0) { warn("data-l-filter без «|»: «" + s + "»", el); return null; }
    return { id: s.slice(0, i).trim(), src: s.slice(i + 1).trim() };
  }
  function applyFilters() {
    Object.keys(filt).forEach(function (id) {
      var box = doc.getElementById(id);
      if (!box) return;
      var conds = filt[id] ? parseConds(filt[id], "&", box, "data-l-filter") : [];
      var type = conds[0] && conds[0].ent;
      /* дерево: узел виден, если подходит сам ИЛИ любой его потомок; неподходящий предок с подходящим потомком показывается приглушённым */
      var rows = Array.prototype.slice.call(box.querySelectorAll("[data-ent]"));
      var ok = function (r) { var e = r.getAttribute("data-ent"); return !(type && typeIn(typeOf(e), type)) || entMatches(e, conds, false, box); };
      rows.forEach(function (row) {
        var own = ok(row), kept = own;
        if (!own) kept = rows.some(function (r) { return r !== row && row.contains(r) && typeIn(typeOf(r.getAttribute("data-ent")), type || "") && ok(r); });
        row.classList.toggle("is-live-flt", !kept);
        row.classList.toggle("is-live-dim", kept && !own);
      });
    });
    doc.querySelectorAll("[data-l-filter]").forEach(function (el) {
      var f = parseFilter(el);
      if (f) el.setAttribute("aria-pressed", (filt[f.id] || "") === f.src ? "true" : "false");
    });
  }
  function toggleFilter(el) {
    var f = parseFilter(el);
    if (!f) return;
    filt[f.id] = (filt[f.id] || "") === f.src ? "" : f.src;
    applyFilters(); applyAutoFoot();
    setTimeout(function () { applyFilters(); applyAutoFoot(); }, 0); /* после собственных переключателей hb.js (aria-pressed у плиток и чипов) */
  }

  /* ---------- менеджер партнёра в узле дерева: hb-node data-f-mgr="$.partner.closer" ----------
     ячейка партнёра узла (.zk-hg) показывает имя из данных; пусто или "-" - «Локальный партнёр: Не назначен» */
  function applyManagers() {
    /* бейдж режима связи у корня дерева: hb-node data-f-mode="$.mode" (как на проде: Текст AI, Голос AI, Сотрудник; режима нет - бейджа нет) */
    Array.prototype.forEach.call(doc.querySelectorAll("[data-f-mode]"), function (root) {
      var hh = root.querySelector(":scope > .zk-h .zk-hh");
      if (!hh) return;
      var src = str(root.getAttribute("data-f-mode")).trim(), ent = ctxEnt(root);
      var v = src.charAt(0) === "$" && ent ? pathVal(ent, src.replace(/^\$\.?/, "")) : "";
      var d = v && v !== "-" ? valueDef(ent, "mode", v) : null, label = d && d.label ? d.label : "";
      var cur = hh.querySelector(":scope > .badge[data-live-mode]");
      if (!label) { if (cur) cur.remove(); return; }
      if (cur && cur.textContent === label) return;
      var tpl = doc.createElement("template");
      tpl.innerHTML = window.HB.badgeHtml(label, v === "staff" ? "warn" : "neutral");
      var nb = tpl.content.firstElementChild; nb.setAttribute("data-live-mode", "");
      if (cur) cur.replaceWith(nb); else hh.appendChild(nb);
    });
    Array.prototype.forEach.call(doc.querySelectorAll("[data-f-mgr]"), function (root) {
      var cell = root.querySelector(":scope > .zk-hr > .zk-hg");
      if (!cell) return;
      var src = str(root.getAttribute("data-f-mgr")).trim(), ent = ctxEnt(root);
      var v = src.charAt(0) === "$" && ent ? pathVal(ent, src.replace(/^\$\.?/, "")) : "";
      var key = v && v !== "-" ? "m:" + v : "none";
      if (cell.__mgrKey === key) return;
      cell.__mgrKey = key;
      var esc1 = function (x) { return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
      cell.innerHTML = key === "none"
        ? '<span class="note">Локальный партнёр</span><span class="zk-warn"><svg class="ic ic--16" aria-hidden="true"><use href="#i-triangle-alert"></use></svg><span>Не назначен</span></span>'
        : '<span class="note">Менеджер партнёра</span><span>' + esc1(v) + "</span>";
    });
  }

  /* ---------- фильтры-выпадающие и поиск списка (hb-list-filter-bar) ----------
     hb-filter data-l-field="поле" (значения пунктов = значения поля; путь через ссылки: client.name, card.created),
     hb-filter data-l-period="created" (пункты со значением в днях: 0 сегодня, 7, 30, 90, 365; custom - без отбора),
     hb-list-filter-bar data-l-search="client.name,client.phone,number" (кроме текста строки).
     Единица отбора - строка верхнего уровня с data-ent (корень дерева, карточка доски, строка таблицы); она остаётся, если подходит
     сама или любая из её связанных (parent) и вложенных сущностей. Несколько фильтров - И. Подвал и пустой блок пересчитываются. */
  var REF_DATE = new Date(2026, 11, 14);
  function qNorm(v) { return str(v).toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim(); }
  function qDigits(v) { return str(v).replace(/\D/g, ""); }
  function qDate(v) {
    v = str(v); var m = /(\d{4})-(\d{2})-(\d{2})/.exec(v);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    m = /(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?/.exec(v);
    return m ? new Date(m[3] ? +m[3] : REF_DATE.getFullYear(), +m[2] - 1, +m[1]) : null;
  }
  /* значение поля по пути «a.b»: звенья до последнего - поля-ссылки; без пути пусто - берём из карточки (поле card) */
  function pathVal(ent, path) {
    var parts = str(path).split(".");
    var walk = function (cur) {
      for (var i = 0; i < parts.length - 1 && cur; i++) cur = get(cur, parts[i].trim());
      return cur ? get(cur, parts[parts.length - 1].trim()) : "";
    };
    var v = walk(ent);
    if (v === "") { var c = get(ent, "card"); if (c && c !== ent) v = walk(c); }
    return v;
  }
  /* текст строки без кнопок и действий (ими поиск и «текстовые» фильтры не должны ловиться) */
  function unitText(u) {
    var out = [], w = doc.createTreeWalker(u, 4, null);
    for (var n = w.nextNode(); n; n = w.nextNode()) {
      var pe = n.parentElement;
      if (pe && !pe.closest("button,.btn,.hbct__acts,[hidden],script,style")) out.push(n.nodeValue);
    }
    return out.join(" ");
  }
  /* сама сущность, её дочерние (parent) и дочерние её карточки (card); сама карточка не входит: её поля читает pathVal как запасные */
  function qFamily(ent, kids, out, depth) {
    out = out || [ent]; depth = depth || 0;
    if (depth > 3) return out;
    var add = function (k) { if (out.indexOf(k) < 0 && exists(k)) { out.push(k); qFamily(k, kids, out, depth + 1); } };
    (kids[ent] || []).forEach(add);
    var c = depth === 0 ? get(ent, "card") : "";
    if (c && c !== ent) (kids[c] || []).forEach(add);
    return out;
  }
  function qBars() {
    return Array.prototype.filter.call(doc.querySelectorAll(".hblbar"), function (b) {
      return b.hasAttribute("data-l-search") || b.querySelector(".cs[data-l-field],.cs[data-l-period],.cs[data-l-text],.check[data-l-check]");
    });
  }
  function qSpec(bar) {
    var spec = { terms: [], q: "", qdig: "", paths: str(bar.getAttribute("data-l-search")).split(",").map(function (x) { return x.trim(); }).filter(Boolean) };
    Array.prototype.forEach.call(bar.querySelectorAll(".cs[data-l-field],.cs[data-l-period],.cs[data-l-text]"), function (cs) {
      var vals = Array.prototype.map.call(cs.querySelectorAll('.cs__opt[aria-selected="true"]'), function (o) { return o.getAttribute("data-value"); }).filter(function (v) { return v !== "" && v != null; });
      if (!vals.length) return;
      var fld = cs.getAttribute("data-l-field");
      if (cs.hasAttribute("data-l-text")) spec.terms.push({ kind: "t", alts: [].concat.apply([], vals.map(function (v) { return v.split("||").map(qNorm); })) });
      else if (fld) spec.terms.push({ kind: "f", own: cs.hasAttribute("data-l-own"), path: fld.slice(fld.indexOf("|") + 1).trim(), alts: [].concat.apply([], vals.map(function (v) { return v.split("||"); })) });
      else if (vals[0] !== "custom") spec.terms.push({ kind: "p", path: cs.getAttribute("data-l-period"), days: Number(vals[0]) });
    });
    /* флажок в строке фильтров: hb-check data-l-check="поле=значение" (отмечен - берутся только сущности с таким значением поля) */
    Array.prototype.forEach.call(bar.querySelectorAll(".check[data-l-check]"), function (ck) {
      var ci = ck.querySelector("input"), cs0 = ck.getAttribute("data-l-check"), k = cs0.indexOf("=");
      if (!ci || !ci.checked || k < 0) return;
      spec.terms.push({ kind: "f", own: ck.hasAttribute("data-l-own"), path: cs0.slice(0, k).trim(), alts: cs0.slice(k + 1).split("||") });
      var rs = bar.querySelector(".hblbar__reset"); if (rs) rs.hidden = false;
    });
    var inp = bar.querySelector(".hblbar__q input");
    if (inp) {
      if (inp.hasAttribute("data-hb-filter")) { inp.setAttribute("data-l-q", inp.getAttribute("data-hb-filter")); inp.removeAttribute("data-hb-filter"); }
      spec.q = qNorm(inp.value); spec.qdig = qDigits(inp.value);
      if (spec.qdig.length < 7) spec.qdig = ""; /* цифры без пробелов сверяются только для номеров телефона (от 7 цифр) */
    }
    spec.on = spec.terms.length > 0 || !!spec.q;
    return spec;
  }
  function qHolds(spec, fam, unit) {
    var txt = null;
    var okTerms = spec.terms.every(function (t) {
      if (t.kind === "t") { txt = txt === null ? qNorm(unitText(unit)) : txt; return t.alts.some(function (x) { return txt.indexOf(x) >= 0; }); }
      /* период смотрит на саму строку (и её карточку), а не на вложенные заявки */
      var own = t.kind === "p" || t.own ? fam.slice(0, 1) : fam;
      return own.some(function (e) {
        var v = pathVal(e, t.path);
        if (t.kind === "f") return t.alts.indexOf(v) >= 0;
        var d = qDate(v), diff = d ? Math.round((REF_DATE - d) / 86400000) : null;
        return diff != null && diff <= t.days;
      });
    });
    if (!okTerms) return false;
    if (!spec.q) return true;
    var raw = unitText(unit); txt = qNorm(raw);
    if (spec.near) {
      var words = txt.split(/[^a-zа-я0-9]+/);
      return spec.q.split(" ").every(function (w) { return words.some(function (k) { return k.indexOf(w) === 0 || w.length > 3 && qNear(w, k); }); });
    }
    if (txt.indexOf(spec.q) >= 0 || (spec.qdig && qDigits(raw).indexOf(spec.qdig) >= 0)) return true;
    return fam.some(function (e) {
      return spec.paths.some(function (pth) {
        var v = pathVal(e, pth);
        return qNorm(v).indexOf(spec.q) >= 0 || (spec.qdig && qDigits(v).indexOf(spec.qdig) >= 0);
      }) || qNorm(e).indexOf(spec.q) >= 0;
    });
  }
  /* одна буква лишняя, пропущена или другая (как в общем поиске, search.js) */
  function qNear(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, x = a.length, y = b.length;
    while (i < x && a[i] === b[i]) i++;
    while (x > i && y > i && a[x - 1] === b[y - 1]) { x--; y--; }
    return x - i <= 1 && y - i <= 1;
  }
  function qFootText(orig, x) {
    /* «из 1 284»: всего больше, чем строк на странице, и отбор его не меняет */
    var big = /(\d+)(\s+из\s+\d{1,3}(?:[ \u00a0]\d{3})+)/.exec(orig);
    if (big) return orig.slice(0, big.index) + x + big[2] + orig.slice(big.index + big[0].length);
    var r = FOOT_A.exec(orig);
    if (r) return r[1] + (x ? 1 : 0) + r[3] + x + r[5] + x + r[7];
    r = FOOT_B.exec(orig);
    if (r) return r[1] + x + r[3] + x + r[5];
    return orig.replace(/\d+/, String(x));
  }
  /* у значения фильтра - число записей; ноль серый (A26). Считаем в момент раскрытия списка, без учёта остальных фильтров */
  doc.addEventListener("click", function (e) {
    var cs = e.target.closest && e.target.closest(".cs[data-l-field]");
    var bar = cs && cs.closest(".hblbar");
    if (!bar || !bar.parentElement) return;
    var kids = {};
    [data().seed, store.fields].forEach(function (m) {
      Object.keys(m || {}).forEach(function (k) {
        var par = get(k, "parent");
        if (par && par !== k && exists(k)) { (kids[par] = kids[par] || []); if (kids[par].indexOf(k) < 0) kids[par].push(k); }
      });
    });
    var scope = bar.parentElement;
    var units = Array.prototype.filter.call(scope.querySelectorAll("[data-ent]"), function (u) {
      var ent = u.getAttribute("data-ent");
      if (!ent || ent.charAt(0) === "$" || typeOf(ent) === "client" || u.closest("dialog,template,[hidden],.is-live-off,[data-live-hide]")) return false;
      var up = u.parentElement && u.parentElement.closest("[data-ent]");
      return !(up && scope.contains(up));
    });
    if (!units.length) return;
    var fld = cs.getAttribute("data-l-field"), path = fld.slice(fld.indexOf("|") + 1).trim(), own = cs.hasAttribute("data-l-own");
    var fams = units.map(function (u) { var f = qFamily(u.getAttribute("data-ent"), kids); return own ? f.slice(0, 1) : f; });
    Array.prototype.forEach.call(cs.querySelectorAll(".cs__opt"), function (o) {
      var v = o.getAttribute("data-value");
      if (!v) return;
      var alts = v.split("||");
      o.setAttribute("data-n", fams.filter(function (f) { return f.some(function (x) { return alts.indexOf(pathVal(x, path)) >= 0; }); }).length);
    });
  }, true);
  /* «Найдено N» рядом с выбранными фильтрами (A97) */
  function qFound(bar, on, n) {
    var p = bar.parentElement.querySelector(":scope > [data-live-found]");
    if (!p) {
      if (!on) return;
      p = doc.createElement("p"); p.className = "note"; p.setAttribute("data-live-found", ""); p.setAttribute("role", "status");
      bar.insertAdjacentElement("afterend", p);
    }
    p.hidden = !on;
    var t = "Найдено " + n;
    if (p.textContent !== t) p.textContent = t;
  }
  function applyForm() {
    var bars = qBars();
    if (!bars.length) return;
    var kids = {};
    [data().seed, store.fields].forEach(function (m) {
      Object.keys(m || {}).forEach(function (k) {
        var par = get(k, "parent");
        if (par && par !== k && exists(k)) { (kids[par] = kids[par] || []); if (kids[par].indexOf(k) < 0) kids[par].push(k); }
      });
    });
    bars.forEach(function (bar) {
      var spec = qSpec(bar), scope = bar.parentElement;
      if (!scope) return;
      /* серая строка «Уже в работе по ...» (класс hbct__row--foreign или строка со ссылкой hbct__fgn) не заявка списка: в счёт подвала не входит */
      var isForeignRow = function (u) { return u.classList.contains("hbct__row--foreign") || (u.classList.contains("hbct__row") && !!u.querySelector(".hbct__fgn")); };
      var units = Array.prototype.filter.call(scope.querySelectorAll("[data-ent]"), function (u) {
        var e = u.getAttribute("data-ent");
        if (!e || e.charAt(0) === "$" || u.closest("dialog,template") || isForeignRow(u)) return false;
        var up = u.parentElement && u.parentElement.closest("[data-ent]");
        return !(up && scope.contains(up));
      });
      var seen = 0, kept = 0, tileOn = units.some(function (u) { return u.classList.contains("is-live-flt"); });
      /* строки-заголовки групп (type client: «клиент» над его заявками) не считаются и видны, пока видна хоть одна заявка группы */
      /* в списке самих клиентов строка клиента не заголовок */
      var grouped = units.filter(function (u) { return typeOf(u.getAttribute("data-ent")) !== "client"; }).length >= units.length / 2;
      var isGrp = function (u) { return grouped && typeOf(u.getAttribute("data-ent")) === "client"; };
      var okOf = new Map();
      var pick = function () { units.forEach(function (u) { if (!isGrp(u)) okOf.set(u, !spec.on || qHolds(spec, qFamily(u.getAttribute("data-ent"), kids), u)); }); };
      pick();
      var approx = false;
      /* точных совпадений нет: показываем похожие и говорим об этом */
      if (spec.q.length > 3 && !/\d/.test(spec.q) && !units.some(function (u) { return okOf.get(u); })) {
        spec.near = true; pick(); approx = units.some(function (u) { return okOf.get(u); });
      }
      var like = scope.querySelector(":scope > [data-live-like]");
      if (!like && approx) { like = doc.createElement("p"); like.className = "note"; like.setAttribute("data-live-like", ""); like.setAttribute("role", "status"); bar.insertAdjacentElement("afterend", like); }
      if (like) { like.hidden = !approx; if (approx) like.textContent = "Показаны похожие на «" + bar.querySelector(".hblbar__q input").value.trim() + "»."; }
      units.forEach(function (u) {
        var ok;
        if (isGrp(u)) {
          ok = !spec.on;
          for (var n = u.nextElementSibling; spec.on && n && !(n.hasAttribute("data-ent") && isGrp(n)); n = n.nextElementSibling) if (okOf.get(n)) { ok = true; break; }
        } else ok = okOf.get(u);
        u.classList.toggle("is-live-qf", !ok);
        if (!isGrp(u) && !u.closest("[hidden],.is-live-off,.is-live-flt,[data-live-hide]")) { seen++; if (ok) kept++; }
      });
      /* серые строки «Уже в работе по ...» (без своей сущности) при отборе скрываются: в счёт они не входят */
      Array.prototype.forEach.call(scope.querySelectorAll(".hbct__row"), function (r) {
        if (!isForeignRow(r)) return;
        /* серая строка без своей сущности при отборе скрыта; со своей (data-ent) идёт за ней, но в счёт подвала не входит */
        var fe = r.getAttribute("data-ent"), own = fe && fe.charAt(0) !== "$";
        r.classList.toggle("is-live-qf", spec.on && !(own && qHolds(spec, qFamily(fe, kids), r)));
      });
      var em = scope.querySelector(":scope > [data-live-empty]");
      if (!em) {
        em = doc.createElement("div"); em.setAttribute("data-live-empty", ""); em.hidden = true;
        em.innerHTML = '<hb-empty kind="filtered" icon="search-x" title="Ничего не найдено" compact><p>Измените запрос или сбросьте отбор.</p><button type="button" class="btn btn--s" data-hb-emptyreset>Сбросить отбор</button></hb-empty>';
        bar.insertAdjacentElement("afterend", em);
      }
      em.hidden = !(spec.on && seen > 0 && kept === 0);
      qFound(bar, spec.on && seen > 0 && kept > 0, kept);
      /* пусто: шапка таблицы без строк и подвал «0 из 0» не показываются */
      scope.classList.toggle("is-none", !em.hidden);
      Array.prototype.forEach.call(scope.querySelectorAll(".clfoot"), function (f) {
        var n = f.querySelector(".clfoot__n");
        if (!n || f.hasAttribute("data-foot-auto")) return;
        var cur = n.textContent;
        if (cur !== f.__qfOut) f.__qfOrig = cur;
        if ((spec.on || tileOn) && !f.closest("[hidden],.is-live-off,[data-live-hide]")) {
          var out = qFootText(f.__qfOrig, kept);
          if (cur !== out) n.textContent = out;
          f.__qfOut = out;
        } else if (f.__qfOut != null) {
          if (cur === f.__qfOut) n.textContent = f.__qfOrig;
          f.__qfOut = null;
        }
      });
    });
    applyAutoFoot();
  }
  var formTimer = 0;
  function formSoon() { clearTimeout(formTimer); formTimer = setTimeout(applyForm, 0); }

  /* ---------- «Состояния макета» и прочее только для макета ---------- */
  /* прячем соседей, но не окна: dialog и всё, что внутри; у обёртки с окнами прячутся только её не-окна */
  function hideNode(n) {
    if (n.nodeType !== 1 || n.localName === "dialog") return;
    if (n.querySelector("dialog")) { Array.prototype.forEach.call(n.children, hideNode); return; }
    n.setAttribute("data-live-hide", "");
  }
  function hideMockStates() {
    doc.querySelectorAll("h2,h3,h4,.h3,.h4").forEach(function (h) {
      if (str(h.textContent).trim().indexOf("Состояния макета") !== 0) return;
      var t = h;
      if (h.parentElement && h.parentElement.matches(".sec__head") && h.parentElement.firstElementChild === h) t = h.parentElement;
      for (var n = t; n; n = n.nextElementSibling) hideNode(n);
    });
  }

  /* ---------- повтор по данным: <template data-repeat="app,prj|parent={$}"> ---------- */
  /* Шаблон лежит либо в обычном блоке страницы (копии идут после него, каждая в обёртке div[data-live-rep] с display: contents), либо внутри
     компонента кита, который хранит свои дочерние теги данными (hb-app-tree, hb-col-table ...): тогда mock.js ещё до отрисовки кита оборачивает
     такой компонент в div[data-live-host] и сохраняет его чистую копию, а здесь компонент собирается заново из копии с развёрнутыми шаблонами
     (только когда набор копий изменился). Вложенные шаблоны разворачиваются рекурсивно; у корня копии data-ent = id сущности
     (либо у элементов с data-ent="$" внутри шаблона). */
  function parseRepeat(src, el) {
    var i = String(src).indexOf("|"), types = (i < 0 ? String(src) : String(src).slice(0, i)).trim(), conds = [];
    (i < 0 ? "" : String(src).slice(i + 1)).split("&").forEach(function (p) {
      p = p.trim();
      if (!p) return;
      var m = /^([\w.-]+)\s*(!=|=)?\s*([\s\S]*)$/.exec(p);
      if (!m) { warn("не разобрано условие «" + p + "» в data-repeat", el); return; }
      var vals = m[2] ? m[3].split(",").map(function (x) { return x.trim(); }) : null;
      conds.push({ field: m[1], op: m[2] || "?", vals: vals, sub: !!(vals && vals.some(hasSub)) });
    });
    if (!types) warn("в data-repeat нет типов сущностей", el);
    return { types: types, conds: conds };
  }
  function repeatIds(tpl) {
    var src = tpl.getAttribute("data-repeat"), rp = tpl.__liveRep && tpl.__liveRep.src === src ? tpl.__liveRep.rp : (tpl.__liveRep = { src: src, rp: parseRepeat(src, tpl) }).rp;
    if (!rp.types) return [];
    var needCtx = rp.conds.some(function (c) { return c.sub; });
    if (needCtx && !ctxEnt(tpl)) return [];
    var ids = entitiesOf(rp.types).filter(function (e) {
      return exists(e) && rp.conds.every(function (c) { return condHolds(c, get(e, c.field), tpl); });
    });
    var by = tpl.getAttribute("data-repeat-sort"); /* порядок копий по полю (время выхода) */
    return by ? ids.sort(function (a, b) { return get(a, by).localeCompare(get(b, by)); }) : ids;
  }
  /* копия шаблона для сущности id: элементы-корни получают data-ent (или элементы с data-ent="$"); вложенные шаблоны разворачиваются */
  function repeatCopy(tpl, id, depth) {
    var w = doc.createElement("div");
    w.appendChild(doc.importNode(tpl.content, true));
    var marks = Array.prototype.slice.call(w.querySelectorAll('[data-ent="$"]'));
    var tops = Array.prototype.filter.call(w.children, function (x) { return x.localName !== "template"; });
    if (marks.length) marks.forEach(function (x) { x.setAttribute("data-ent", id); x.setAttribute("data-live-rep-i", ""); });
    else tops.forEach(function (x) { if (!x.hasAttribute("data-ent")) x.setAttribute("data-ent", id); x.setAttribute("data-live-rep-i", ""); });
    w.__panelCtx = id;
    substCopy(w);
    if (depth < 5) expandIn(w, depth + 1);
    return w;
  }
  /* {$}, {$.поле}, {$.a.b} в значениях атрибутов и тексте копии (где $ = сущность копии) подставляются до вставки: компонент кита
     отрисуется уже с данными копии. Значение сырое (ключ статуса, id), не подпись словаря. Служебные атрибуты движка не трогаются. */
  var SUBST_SKIP = /^data-(act|f-title|f-sub|note-f|show-if|hide-if|cnt|repeat|card-when|l-filter|events)/;
  function substText(t, el) {
    return t.indexOf("{$") < 0 ? t : t.replace(/\{(\$[^{}]*)\}/g, function (m, x) { return resolveEnt(x, el); });
  }
  function substCopy(w) {
    Array.prototype.forEach.call(w.querySelectorAll("*"), function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (a) {
        /* свой data-ctx/data-ent с {$...} читается из контекста родителя, иначе элемент ссылается сам на себя и код пуст */
        if (a.value.indexOf("{$") >= 0 && !SUBST_SKIP.test(a.name)) el.setAttribute(a.name, substText(a.value, /^data-(ctx|ent)$/.test(a.name) ? el.parentNode : el));
      });
    });
    var tw = doc.createTreeWalker(w, 4, null), n, list = [];
    while ((n = tw.nextNode())) { if (n.nodeValue.indexOf("{$") >= 0) list.push(n); }
    list.forEach(function (t) { t.nodeValue = substText(t.nodeValue, t.parentNode); });
  }
  /* разворачивает вложенные шаблоны внутри root (отсоединённого дерева); копии встают после шаблона, без обёрток */
  function expandIn(root, depth) {
    Array.prototype.slice.call(root.querySelectorAll("template[data-repeat]")).forEach(function (tpl) {
      var after = tpl;
      repeatIds(tpl).forEach(function (id) {
        var w = repeatCopy(tpl, id, depth), nodes = Array.prototype.slice.call(w.childNodes);
        nodes.forEach(function (n) { after.parentNode.insertBefore(n, after.nextSibling); after = n; });
      });
    });
  }
  function repSig(root) {
    return Array.prototype.map.call(root.querySelectorAll("[data-live-rep-i]"), function (x) { return x.getAttribute("data-ent"); }).join(",");
  }
  function applyRepeats() {
    /* компоненты-хозяева: пересборка из чистой копии */
    doc.querySelectorAll("[data-live-host]").forEach(function (w) {
      if (!w.__src) return;
      var tmp = doc.createElement("div");
      tmp.__panelCtx = ctxEnt(w);
      tmp.appendChild(w.__src.cloneNode(true));
      expandIn(tmp, 1);
      var sig = repSig(tmp);
      if (w.__sig === sig && w.firstElementChild) return;
      w.__sig = sig;
      Array.prototype.slice.call(w.childNodes).forEach(function (n) { w.removeChild(n); });
      while (tmp.firstChild) w.appendChild(tmp.firstChild);
    });
    /* обычные шаблоны на странице */
    doc.querySelectorAll("template[data-repeat]").forEach(function (tpl) {
      if (tpl.closest("[data-live-rep],[data-live-host]")) return;
      var ids = repeatIds(tpl), st = tpl.__liveCopies || (tpl.__liveCopies = { ids: "", nodes: [] });
      var sig = ids.join(",");
      if (st.ids === sig && st.nodes.every(function (n) { return n.isConnected; })) return;
      st.nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      var frag = doc.createDocumentFragment();
      st.nodes = ids.map(function (id) {
        var w = repeatCopy(tpl, id, 1);
        w.setAttribute("data-live-rep", ""); w.setAttribute("data-ent", id);
        frag.appendChild(w);
        return w;
      });
      st.ids = sig;
      tpl.parentNode.insertBefore(frag, tpl.nextSibling);
    });
  }

  /* ---------- карточка заявки: страница с ?card=ID (спецификация: LIVE.md, раздел «Карточка») ---------- */
  var QS = (function () { try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; } })();
  var CARD = str(QS.get("card")).trim() || str(window.HBMock && window.HBMock.card).trim(); /* без ?card: заявка по умолчанию страницы (body data-card-default), см. mock.js */
  function setupCard() {
    if (!CARD) return;
    doc.documentElement.setAttribute("data-card-id", CARD);
    var tpls = Array.prototype.slice.call(doc.querySelectorAll("[data-card-tpl]")), chosen = null;
    if (!tpls.length) return;
    tpls.forEach(function (t) {
      if (chosen) return;
      var when = str(t.getAttribute("data-card-when")).trim(), prev = t.getAttribute("data-ent"), ok = true;
      if (when) {
        t.setAttribute("data-ent", CARD);
        ok = condsHold(parseConds(when, ";", t, "data-card-when"), t);
        if (prev == null) t.removeAttribute("data-ent"); else t.setAttribute("data-ent", prev);
      }
      if (ok) chosen = t;
    });
    if (!chosen) { warn("нет шаблона карточки для " + CARD + " (data-card-when)"); return; }
    chosen.setAttribute("data-ent", CARD);
    chosen.setAttribute("data-live-card", "");
    var page0 = doc.querySelector(".kab__page") || doc.body;
    /* шаблон лежит в закрытой шторке «Макета»: выносим его на страницу (после шапки раздела), окно остаётся закрытым */
    if (chosen.closest("dialog")) {
      var head = page0.querySelector(":scope > [data-shell-head]");
      page0.insertBefore(chosen, head ? head.nextSibling : page0.firstChild);
    }
    /* на странице остаётся только выбранный шаблон (и окна): остальное в пределах .kab__page, кроме шапки раздела, прячется */
    var page = doc.querySelector(".kab__page") || doc.body;
    for (var n = chosen; n && n !== page && n.parentElement; n = n.parentElement) {
      Array.prototype.forEach.call(n.parentElement.children, function (sib) { if (sib !== n && !sib.matches("[data-shell-head]")) hideNode(sib); });
    }
  }
  /* id карточки, на которую указывает data-card элемента: «req:58210», «$» (контекст), «$.card» (поле card контекста) */
  function cardIdOf(el, attr) {
    var s = str(el && el.getAttribute && el.getAttribute(attr || "data-card")).trim();
    if (!s) return "";
    return s.charAt(0) === "$" ? resolveEnt(s, el) : s;
  }

  /* узел дерева самой карточки: «Подробнее» на нём не показывается (CSS: [data-live-self] > .zk-h / .zk-hr > .zk-hb, kit-additions.css) */
  function markSelfNode() {
    if (!CARD) return;
    var sel = '.zk-tree[data-ent="' + CARD + '"],.zk-hi[data-ent="' + CARD + '"]';
    Array.prototype.forEach.call(doc.querySelectorAll(sel), function (n) { if (!n.hasAttribute("data-live-self")) n.setAttribute("data-live-self", ""); });
  }

  /* ---------- общий проход ---------- */
  function apply() {
    if (!doc || !isLive()) return;
    [applyRepeats, applyPanels, applyFields, paintWords, applyWork, applyManagers, applyTitles, applyControls, applyVisibility, applyCounters, applySums, applyFootCounters, applyEvents, applyFilters, applyForm, applyAutoFoot, markSelfNode].forEach(function (step) {
      try { step(); } catch (e) { warn("ошибка применения привязок (" + step.name + "): " + (e && e.message)); }
    });
    /* элементы, нарисованные шаблонами data-repeat уже после загрузки, получают права роли (data-roles, data-view) как остальные */
    try { if (window.HBMock && window.HBMock.applyRoleEls) window.HBMock.applyRoleEls(); } catch (e) { /* silent-ok: без mock.js роли не применяются */ }
    /* карточка во фрейме шторки сообщает родителю надзаголовок, имя клиента и плашку этапа (шапка шторки как на проде) */
    try { if (window.frameElement && window.parent !== window && window.parent.HBMock && window.parent.HBMock.syncHead) window.parent.HBMock.syncHead(window.frameElement); } catch (e) { /* silent-ok: чужой origin, шапка остаётся прежней */ }
    /* заявка удалена (exists=0) из шторки: шторка закрывается, строка уходит из списков (удаление, спам: карточка не остаётся пустой) */
    try { if (CARD && /^(req|app|prj):/.test(CARD) && !exists(CARD) && window.frameElement && window.parent !== window && window.parent.HBMock && window.parent.HBMock.closeCardOf) window.parent.HBMock.closeCardOf(window.frameElement); } catch (e) { /* silent-ok: чужой origin, шторка остаётся открытой */ }
    doc.dispatchEvent(new CustomEvent("hb-live-applied"));
  }
  function isLive() { return doc && doc.documentElement.getAttribute("data-mock-mode") === "live"; }

  /* ---------- события ---------- */
  var OPENER = '[data-open],[aria-haspopup="dialog"][aria-controls]';
  function openerOf(t) {
    var op = t.closest(OPENER);
    if (op && op.hasAttribute("data-hb-row") && t.closest("a,button,input,label,.cs,.hbmenu")) return null;
    return op;
  }
  function blocked(el) { return !!(el.closest(".is-readonly,[disabled],[aria-disabled='true']") || el.closest("[hidden]")); }
  function label(el) {
    var s = (el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || "").replace(/\s+/g, " ").trim();
    return s.length > 60 ? s.slice(0, 57) + "..." : s;
  }
  var INTERACTIVE = 'button,a[href],input,select,textarea,label,.cs,.hbmenu,[role="button"],[role="tab"],[role="menuitem"]';
  var SYSTEM = ".sort,.x,.cs__btn,.cs__opt,.seg>button,.chips .pill,.fpills .pill,.stat--filter,.pcopy,.infotip,.zk-chev,.zk-rc,.clfoot,.dpick,.dp,.mcomp,.tabs__list,.hbct__head,.pager,.pagination,.mockbar,.tip,.files,.drop,[data-insert],[data-react],[role=tab],.rx__pill,.voice__btn,[data-dp],.hblbar__reset,.sy-grip";
  /* кнопки выгрузки, которые рисует hb.js и на которые нельзя повесить data-act: осмысленный toast по тексту кнопки */
  function exportToast(text) {
    var t = String(text || "");
    if (/excel|xlsx/i.test(t)) return "Файл Excel сформирован";
    if (/csv/i.test(t)) return "Файл CSV сформирован";
    if (/скача|download/i.test(t)) return "Файл скачан";
    if (/выгруз|экспорт|export/i.test(t)) return "Выгрузка сформирована";
    return "";
  }
  function isMute(btn) {
    /* кнопки со своим обработчиком на странице: действие есть, «В демо» не нужно */
    if (btn.matches("[data-wa-first],[data-num],[data-client],[data-next-pub],[data-take],[data-take-al],[data-take-fb],[data-a501-reply],[data-a501-do],[data-a501-assign]")) return false;
    if (btn.matches("[data-act],[data-act-change],[data-l-filter],[data-open],[data-close],[data-hb-close],[popovertarget],[aria-haspopup],[aria-controls],[aria-expanded]")) return false;
    if (btn.matches("a") && btn.getAttribute("href") && btn.getAttribute("href") !== "#") return false;
    if (btn.matches("[type=submit],[type=reset]")) return false;
    if (btn.matches(SYSTEM) || btn.closest(SYSTEM)) return false;
    for (var i = 0; i < btn.attributes.length; i++) {
      var n = btn.attributes[i].name;
      if (n.indexOf("data-hb-") === 0 || n.indexOf("data-shell") === 0 || n.indexOf("data-mock") === 0) return false;
    }
    return true;
  }
  function onClick(e) {
    if (!isLive()) return;
    var t = e.target;
    if (!t || !t.closest) return;
    selectPanelRow(t);
    /* 1. действия data-act: ближайший держатель; вложенная своя кнопка без data-act его не запускает */
    var holder = t.closest("[data-act]");
    var inter = t.closest(INTERACTIVE);
    if (holder && inter && inter !== holder && holder.contains(inter)) holder = null;
    if (holder && holder.localName === "dialog") holder = null; /* действие окна с формой идёт при отправке (onSubmit / hb-submit) */
    /* окно без формы (шторка): data-act выполняется по кнопке type=submit или главной кнопке подвала */
    if (!holder) {
      var dh = t.closest("dialog[data-act]"), mb = dh && t.closest("button");
      if (dh && mb && dh.contains(mb) && !dh.querySelector("form.modal__in") && !blocked(mb) && !mb.matches("[data-hb-close],[data-close],[data-act]") &&
          (mb.type === "submit" || (mb.closest(".drawer__foot,.modal__foot") && mb.matches(".btn--acc,.btn--danger")))) {
        var dres = run(dh.getAttribute("data-act"), dh);
        if (!dres.ok) { e.preventDefault(); e.stopImmediatePropagation(); return; }
        e.preventDefault();
        if (!dres.toast && dres.changed && !dres.nav) toast("Изменения сохранены", "ok");
        if (!dres.opened && !dres.nav && !dres.closed) closeDlg(dh);
        return;
      }
    }
    if (holder && blocked(holder)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (holder) {
      var dlg = dlgOf(holder);
      var res = run(actsOf(holder), holder);
      if (!res.ok) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (!res.toast && res.changed && !res.nav && !res.opened && !holder.hasAttribute("data-open") && !/^ui:/.test(holder.getAttribute("data-act") || "")) toast("Изменения сохранены", "ok");
      if (holder.matches("a")) { var h = holder.getAttribute("href"); if (!h || h === "#" || res.nav) e.preventDefault(); }
      /* шторка (hb-drawer) после действия кнопки остаётся открытой и перерисовывается на месте; окна и подтверждения закрываются */
      if (dlg && !res.opened && !res.nav && !res.closed && !holder.hasAttribute("data-keep") && !holder.matches("[type=submit]") && !dlg.classList.contains("drawer")) closeDlg(dlg);
    }
    /* 2. открыть окно: запомнить контекст $ */
    var op = openerOf(t);
    if (op && !blocked(op)) {
      var id = op.getAttribute("data-open") || op.getAttribute("aria-controls");
      var d = id && doc.getElementById(id);
      if (d) { d.__ctx = ctxEnt(op); d.setAttribute("data-live-ctx", d.__ctx); apply(); }
    }
    /* 3. немая кнопка */
    if (!holder && !op) {
      var btn = t.closest('button,a.btn,[role="button"]');
      if (btn && !blocked(btn) && isMute(btn)) {
        if (btn.matches("a")) e.preventDefault();
        var lb = label(btn), ex = exportToast(lb);
        if (ex) toast("В демо: " + lowerFirst(ex), "info"); else toast("В демо: " + (lb || "действие"), "info");
      }
    }
    /* 4. плитка-фильтр */
    var fl = t.closest("[data-l-filter]");
    if (fl && !blocked(fl)) toggleFilter(fl);
  }
  function onSubmit(e) {
    if (!isLive()) return;
    /* только форма самого окна: чат или поиск внутри окна действие окна не запускают */
    if (!e.target.classList || !e.target.classList.contains("modal__in")) return;
    var dlg = dlgOf(e.target);
    if (!dlg || !dlg.hasAttribute("data-act")) return;
    var res = run(dlg.getAttribute("data-act"), dlg);
    if (!res.ok) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    dlg.__liveRanAt = Date.now();
    if (!res.toast && res.changed && !res.nav) {
      toast("Изменения сохранены", "ok");
    }
  }
  function onHbSubmit(e) {
    if (!isLive()) return;
    var dlg = e.target && e.target.closest ? e.target.closest("dialog") : null;
    if (!dlg || !dlg.hasAttribute("data-act")) return;
    if (dlg.__liveRanAt && Date.now() - dlg.__liveRanAt < 300) { dlg.__liveRanAt = 0; return; }
    var res = run(dlg.getAttribute("data-act"), dlg);
    if (res.ok && !res.toast && res.changed && !res.nav) toast("Изменения сохранены", "ok");
  }
  function onChange(e) {
    if (!isLive()) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (e.type === "change" && t.matches("input[type=checkbox]") && t.closest(".switch") && !t.closest("[data-act-change],[data-act],dialog,form,[data-mock-only],.hblbar")) {
      var was = !t.checked;
      toast(t.checked ? "Включено" : "Выключено", "ok", function () { t.checked = was; });
    }
    var h = t.closest("[data-act-change]");
    /* поиск внутри hb-select (input.cs__q) шлёт свой change: значение списка берём только из hb-change */
    if (h && e.type === "change" && t.closest(".cs")) h = null;
    if (h && !blocked(h)) {
      var v;
      if (e.type === "hb-change") {
        var dt = e.detail || {};
        v = dt.values ? dt.values.join(", ") : dt.value != null ? dt.value : "";
        if (!dt.values && t.hasAttribute && t.hasAttribute("data-multiple")) /* чипы с множественным выбором: все нажатые */
          v = Array.prototype.map.call(t.querySelectorAll('.pill[aria-pressed="true"]'), function (b) { return b.getAttribute("data-value") || b.textContent.trim(); }).join(", ");
      } else if (t.matches("input[type=checkbox]")) v = t.checked ? "1" : "0";
      else if (t.matches("input,select,textarea")) v = t.value;
      else return;
      var lbo = t.querySelector ? (t.querySelector('.cs__opt[aria-selected="true"]') || t.querySelector('.pill[aria-pressed="true"],button[aria-pressed="true"]')) : null;
      /* переключатель в строке таблицы: в сообщении названо, чья это запись, отмена возвращает и сам переключатель */
      var box = t.matches("input[type=checkbox]") ? t : null, row = box && t.closest(".hbct__row"), who = row && row.querySelector(".hbct__lnk, .hbct__l1");
      var res = run(h.getAttribute("data-act-change"), h, { value: v, label: lbo ? lbo.textContent.trim() : v, was: box && { el: box, checked: !box.checked }, about: who ? who.textContent.trim() : "" });
      if (res.ok && !res.toast && res.changed && !res.nav && !h.hasAttribute("data-quiet")) toast("Изменения сохранены", "ok");
    }
    clearErr(t);
  }
  function onSend(e) {
    if (viewOnly()) return;
    if (!isLive()) return;
    var box = e.target.closest ? e.target.closest("[data-events]") : null;
    if (!box || !e.detail || !e.detail.text) return;
    var ent = eventsOf(box)[0];
    if (!ent) return;
    var chats = Array.prototype.slice.call(box.querySelectorAll(".cc-chat"));
    var chat = e.target.closest(".cc-chat");
    var ev = { type: "msg", icon: "message-circle", tone: "sys", title: "Сообщение", note: e.detail.text, meta: author(), time: nowTime(), ts: Date.now(), chat: Math.max(0, chats.indexOf(chat)) };
    (store.events[ent] = store.events[ent] || []).unshift(ev);
    save();
    var mine = chat && chat.querySelectorAll(".bub--me");
    if (mine && mine.length) mine[mine.length - 1].setAttribute("data-live-ts", String(ev.ts));
  }

  /* ---------- открытие окна по #id ---------- */
  function openFromHash() {
    var h = decodeURIComponent((location.hash || "").slice(1));
    if (!h) return;
    var d = doc.getElementById(h);
    if (!d || !(d.localName === "dialog" || d.classList.contains("modal") || d.classList.contains("drawer"))) return;
    var go = store.ctx.go, ent = go && go.id === h ? go.ent : "";
    if (go) { delete store.ctx.go; save(); }
    if (!mayOpen(d, true)) { if (pageOpen(roleNow())) toast("Это окно вам сейчас недоступно", "info"); return; }
    openDlg(h, ent);
  }

  function reload() { store = load(); apply(); }
  function reset() {
    store = emptyStore();
    try { localStorage.removeItem(KEY); } catch (e) { warn("не удалось очистить хранилище демо", e); }
    if (doc) location.reload();
  }

  /* ---------- ссылка на клиента в строке списка открывает досье в общей шторке (fix-A1, 15.12.2026) ----------
     a[href^="25-zayavki-card-client.html"]: клиент берётся у сущности строки (поле client или client её карточки), если имя совпало с текстом ссылки,
     иначе по имени среди client:*. Нет такого клиента - ссылка работает как обычная. Ctrl, Cmd, Shift и фреймы шторок не затрагиваются. */
  function clientOfLink(a) {
    var nm = a.textContent.trim(), ent = ctxEnt(a), cl = ent ? get(ent, "client") : "", card;
    if ((!cl || cl === "-") && ent) { card = get(ent, "card"); cl = card && card !== ent ? get(card, "client") : ""; }
    if (/^client:/.test(cl) && exists(cl) && get(cl, "name") === nm) return cl;
    var byName = entitiesOf("client").filter(function (e) { return exists(e) && get(e, "name") === nm; })[0];
    return byName || (/^client:/.test(cl) && exists(cl) ? cl : "");
  }
  function onClientLink(e) {
    if ((e.button || 0) !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var on25 = /25-zayavki-card-client/.test(location.pathname);
    var a = e.target && e.target.closest ? e.target.closest(on25 ? 'a[href="#card"]' : 'a[href^="25-zayavki-card-client.html"]') : null;
    if (!a || a.closest(".cardframe,.is-readonly,[disabled]") || /[?&]embed=1/.test(location.search)) return;
    if (on25 && a.classList.contains("btn")) {
      var sec = doc.getElementById("card");
      if (sec && sec.scrollIntoView) { e.preventDefault(); sec.scrollIntoView({ block: "start" }); }
      return;
    }
    if (!window.HBMock || !window.HBMock.openCard) return;
    var id = clientOfLink(a);
    if (!id) return;
    e.preventDefault(); e.stopImmediatePropagation();
    window.HBMock.openCard(id, a);
  }

  function init() {
    if (!isLive()) return;
    data();
    seedWork();
    mergeQueues();
    hideMockStates();
    setupCard();
    window.addEventListener("click", onClientLink, true);
    window.addEventListener("click", onClick, true);
    window.addEventListener("submit", onSubmit, true);
    doc.addEventListener("hb-submit", onHbSubmit);
    doc.addEventListener("change", onChange);
    doc.addEventListener("hb-change", onChange);
    doc.addEventListener("hb-change", formSoon);
    doc.addEventListener("input", function (e) { if (e.target && e.target.closest && e.target.closest(".hblbar")) formSoon(); });
    doc.addEventListener("click", function (e) {
      var rb = e.target && e.target.closest && e.target.closest(".hblbar__reset");
      if (rb) Array.prototype.forEach.call(rb.closest(".hblbar").querySelectorAll(".check[data-l-check] input"), function (i) { i.checked = false; });
      if (e.target && e.target.closest && e.target.closest(".hblbar__reset,.pill,.seg>button,[data-l-filter]")) formSoon();
    });
    doc.addEventListener("hb-send", onSend);
    doc.addEventListener("input", function (e) { if (e.target && e.target.closest) clearErr(e.target); });
    /* карточка во фрейме или чужая вкладка меняют то же хранилище: перечитываем и перерисовываем (событие storage приходит из другого документа) */
    window.addEventListener("storage", function (e) { if (e.key === KEY || e.key === null) reload(); });
    apply();
    doc.documentElement.removeAttribute("data-card-pending");
    try { doc.dispatchEvent(new CustomEvent("hb-live-ready")); } catch (e) { /* без события */ }
    if (store.ctx.toast) { var tx = store.ctx.toast, back = store.ctx.undo; delete store.ctx.toast; delete store.ctx.undo; save(); toast(tx, "ok", back); }
    openFromHash();
  }

  window.HBLive = {
    version: "1.0",
    word: word,
    wordAs: wordAs,
    get: function (ent, field) { return get(ent, field); },
    set: function (ent, field, value) { setField(ent, field, value); save(); apply(); },
    apply: apply,
    reload: reload,
    cardId: cardIdOf,
    ctx: function (el) { return ctxEnt(el); },
    reset: reset,
    foot: applyAutoFoot,
    run: function (acts, ctxEl) { return run(acts, ctxEl || (doc && doc.body)); },
    toast: toast,
    /* открыть окно с id на странице file (или здесь же) с сущностью ent в контексте */
    go: function (file, id, ent) {
      if (file === (location.pathname.split("/").pop() || "")) return openDlg(id, ent);
      store.ctx.go = { id: id, ent: ent }; save(); location.href = file + "#" + id;
    },
    /* для проверок разбора без браузера */
    _t: { splitOps: splitOps, parseOp: parseOp, parseCond: parseCond, condHolds: condHolds, deepMerge: deepMerge, splitRef: splitRef, fmt: fmt, numRe: NUM_RE, store: function () { return store; } }
  };

  window.HBWork = { now: NOW, get: work, html: workHtml, parse: parseAt, format: fmtAt, mine: mine };

  ensureData();
  if (doc) {
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init); else init();
  }
})();
