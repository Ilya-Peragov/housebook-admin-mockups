/* Общие окна заявки для карточки и всех списков: передача партнёру (cs-swap), отказ, спам, договор и покупка (hbr-*).
   Открывать: data-open="hbr-lost" (пункт меню: open="hbr-lost") в строке с data-ent, или HBReq.open(id, ent, extra).
   data-hbr-extra="операции" на открывающей кнопке дописывается к действию подтверждения (поля, нужные только этому списку). */
(function () {
  "use strict";
  if (window.HBReq) return;
  /* партнёры с допуском по странам: [id, инициалы, компания, человек] */
  var P = {
    "ОАЭ": [["emirates-homes", "АР", "Emirates Homes LLC", "Ахмед Рашид"], ["gulf-prop", "ФХ", "Gulf Properties FZ", "Фарид Хан"], ["marina-brokers", "ЛХ", "Marina Brokers", "Лейла Хассан"], ["palm-real", "ЛН", "Palm Real Estate", "Лейла Насер"], ["gulf-key", "РХ", "Gulf Key Realty", "Рашид Хан"]],
    "Таиланд": [["siam-estate", "СВ", "Siam Estate Co.", "Сомчай Вонг"]],
    "Испания": [["costa-sol", "КР", "Costa Sol Partners", "Карлос Руис"], ["costa-homes", "ДР", "Costa Homes", "Диего Руис"]],
    "Португалия": [["lisboa-homes", "ЖС", "Lisboa Homes", "Жуан Силва"]],
    "Турция": [], /* договор расторгнут: из выбора убран (HBR-501 №66) */
    "Кипр": [["cyprus-prime", "АГ", "Cyprus Prime", "Андреас Георгиу"]]
  };
  var BY = "$.stComment=0; $.stBy=Вы, только что; ";
  var ACT = {
    "cs-swap": "need:#cs-swap-p,#cs-swap-c; $.partner=#cs-swap-p; $.accept=waiting; $.due=14.12.2026 12:15; log:$|partner|arrow-left-right|in|Партнёр сменён|Комментарий: {#cs-swap-c}. Новый партнёр получил заявку, срок принятия 15 минут; toast:Заявка передана, ждём принятия партнёра",
    "hbr-lost": "need:#hbr-lost-r; $.lostReason=#hbr-lost-r; log:$|status|ban|bad|Заявка закрыта: отказ|Причина: {#hbr-lost-r:label}. {#hbr-lost-c}; $.status=lost; $.step=lost; $.stage=-; $.stReason={#hbr-lost-r:label}; " + BY + "toast:Заявка закрыта как отказ; clear:#hbr-lost-c",
    "hbr-spam": "need:#hbr-spam-r; $.stReason=#hbr-spam-r; " + BY + "$.prevSt={$.status:raw}; $.prevStep={$.step:raw}; $.status=spam; $.step=spam; log:$|status|ban|bad|Заявка отмечена как спам|Причина: {#hbr-spam-r}. Ушла во вкладку «Спам»; toast:Заявка отмечена как спам; clear:#hbr-spam-r",
    "hbr-deal": "need:#hbr-deal-r; $.stReason=#hbr-deal-r; " + BY + "$.status=deal; $.step=spa; $.refused=0; $.stage=draft; log:$|status|check|in|Договор покупки (SPA)|Причина: {#hbr-deal-r}; toast:Статус: договор покупки (SPA); clear:#hbr-deal-r",
    "hbr-won": "need:#hbr-won-r; $.stReason=#hbr-won-r; " + BY + "$.status=won; $.step=won; $.stage=spa-pay; log:$|status|check|in|Покупка закрыта|Причина: {#hbr-won-r}; toast:Покупка закрыта; clear:#hbr-won-r",
    "hbr-reopen": "need:#hbr-reopen-s,#hbr-reopen-r; $.due=14.12.2026 14:00; $.nextText=Позвонить клиенту: вернули в работу; $.nextAt=14.12.2026 14:00; $.owner={me}; $.status={status}; $.step=#hbr-reopen-s; $.lostReason=-; $.refused=0; $.stage=-; $.stReason=#hbr-reopen-r; " + BY + "log:$|status|refresh|in|Заявка возвращена в работу|Стадия: {#hbr-reopen-s:label}. Причина: {#hbr-reopen-r}; toast:Заявка снова в работе; clear:#hbr-reopen-r"
  };
  function modal(id, title, roles, body, ok, danger) {
    return '<hb-modal id="' + id + '" title="' + title + '" size="m" stack' + (roles ? ' data-roles="' + roles + '"' : "") + ">" + body +
      '<button slot="foot" type="button" class="btn" data-hb-close>Отмена</button><button slot="foot" type="button" class="btn ' + (danger ? "btn--danger" : "btn--acc") + '" data-hbr-ok data-hb-proxy>' + ok + "</button></hb-modal>";
  }
  function why(id, label) { return '<hb-textarea id="' + id + '" label="' + label + '" required rows="2" hint="Попадёт в «Историю»."></hb-textarea>'; }
  var note = function (t) { return '<p class="note">' + t + "</p>"; };
  var host = document.createElement("div");
  host.innerHTML =
    modal("cs-swap", "Передать партнёру", "admin rpo mpo",
      '<p class="note" id="cs-swap-who"></p><div id="cs-swap-box"></div>' +
      '<hb-textarea id="cs-swap-c" label="Комментарий" rows="3" required hint="Уйдёт в «Заметки» и в Bitrix24"></hb-textarea>' +
      '<hb-switch id="cs-swap-out" label="Вне допуска" hint="Показать партнёров других стран; причина обязательна" data-roles="admin rpo mpo"></hb-switch>' +
      '<div id="cs-swap-why-box" hidden><hb-textarea id="cs-swap-why" label="Причина обхода" required rows="2"></hb-textarea></div>' +
      note("Новый партнёр увидит заявку как новую, у прежнего она уйдёт в «Потерянные»."), "Передать заявку") +
    modal("hbr-lost", "Закрыть заявку как отказ?", "",
      '<hb-select id="hbr-lost-r" label="Причина отказа" required placeholder="Выберите причину" search="off"><hb-option value="no-offers">Нет предложений под потребности</hb-option><hb-option value="criteria">Изменились критерии</hb-option><hb-option value="other-country">Выбрал другую страну</hb-option><hb-option value="no-reply">Не выходит на связь</hb-option><hb-option value="not-buying">Не собирался покупать</hb-option><hb-option value="duplicate">Дубль заявки</hb-option><hb-option value="unknown">Неизвестно</hb-option></hb-select>' +
      '<hb-textarea id="hbr-lost-c" label="Комментарий" rows="2"></hb-textarea>' + note("Заявка закроется и выйдет из работы."), "Закрыть как отказ", true) +
    modal("hbr-spam", "Отметить заявку как спам?", "", why("hbr-spam-r", "Причина") + note("Заявка уйдёт во вкладку «Спам»."), "В спам", true) +
    modal("hbr-deal", "Перевести в договор покупки?", "", why("hbr-deal-r", "Причина смены статуса") + note("Статус станет «Договор покупки (SPA)», партнёр получит уведомление."), "Перевести в договор") +
    modal("hbr-reopen", "Вернуть заявку в работу?", "admin rpo mpo mi",
      '<hb-radio-group id="hbr-reopen-s" label="Стадия" required row><hb-option value="new">Новая</hb-option><hb-option value="contact">Контакт</hb-option><hb-option value="selection">Подбор</hb-option></hb-radio-group>' + why("hbr-reopen-r", "Причина возврата"), "Вернуть в работу") +
    modal("hbr-won", "Закрыть покупку?", "", why("hbr-won-r", "Основание") + note("Заявка закроется успешно: начислятся комиссии по сделке."), "Закрыть покупку");
  while (host.firstChild) document.body.appendChild(host.firstChild);
  if (window.HBMock) window.HBMock.applyRoleEls(); /* окна появились после прав роли: кнопки, которые их открывают, перепроверяются */

  /* допущенный на «Подключении» партнёр сразу появляется в выборе по своим странам (HBR-501 №66) */
  function admitted() {
    var L = window.HBLive, ids = {};
    if (!L || !L._t) return;
    [window.HBLIVE_DATA.seed, L._t.store().fields].forEach(function (m) { Object.keys(m).forEach(function (k) { if (k.indexOf("puser:") === 0) ids[k] = 1; }); });
    Object.keys(P).forEach(function (c) { P[c] = P[c].filter(function (p) { return p[0].indexOf("x-") !== 0; }); });
    Object.keys(ids).forEach(function (u) {
      if (L.get(u, "listed") !== "1" || L.get(u, "receives") !== "1" || L.get(u, "access") === "closed") return;
      var id = "x-" + u.slice(6), name = L.get(u, "name"), firm = L.get(u, "brands") || L.get(u, "org") || name;
      String(L.get(u, "countries") || "").split(",").map(function (c) { return c.trim(); }).forEach(function (c) {
        if (!P[c] || P[c].some(function (p) { return p[2] === firm || p[3] === name; })) return;
        P[c].push([id, name.split(" ").map(function (w) { return w.charAt(0); }).join("").slice(0, 2), firm, name]);
        if (L.get("partner:" + id, "name") !== firm) { L.set("partner:" + id, "name", firm); L.set("partner:" + id, "closer", name); L.set("partner:" + id, "country", c); }
      });
    });
  }
  /* один список для всех окон и экранов выбора партнёра (HBR-501 №66) */
  window.HBPartners = function () { admitted(); return P; };
  var $ = function (id) { return document.getElementById(id); };
  var extra = "";
  /* страны заявки: у заявки клиента их может быть несколько */
  function countries(ent) {
    var g = window.HBLive.get, c = g(ent, "cc");
    if (c && P[c]) return [c];
    return String((c && c !== "-" ? c : g(ent, "country")) || "").split(",").map(function (x) { return x.split(" · ")[0].trim(); })
      .filter(function (x, i, a) { return x && x !== "-" && !/не выбран/.test(x) && (P[x] || i === 0) && a.indexOf(x) === i; });
  }
  function shutWhy(ent) {
    var g = window.HBLive.get, W = { lost: "заявка закрыта отказом", won: "покупка закрыта", spam: "заявка в спаме" };
    for (var e = ent, i = 0; e && e !== "-" && i < 2; e = g(e, "parent"), i++) { var w = W[g(e, "status")] || W[g(e, "step")]; if (w) return w; }
    return "";
  }
  /* столбец «Партнёр» в списках берётся из данных: после передачи и её отмены в строке тот партнёр, что записан в заявке */
  function partnerCells() {
    admitted();
    var byId = {}, firms = {};
    Object.keys(P).forEach(function (k) { P[k].forEach(function (p) { byId["partner:" + p[0]] = p; firms[p[2]] = 1; }); });
    document.querySelectorAll('.hbct__row[data-ent] > [data-label="Партнёр"]').forEach(function (c) {
      var l1 = c.querySelector(":scope > .hbct__l1"), l2 = c.querySelector(":scope > .hbct__l2");
      if (!l1 || !l2) return;
      var now = l2.textContent.replace(/\u00a0/g, " "), p = byId[window.HBLive.get(c.parentElement.getAttribute("data-ent"), "partner")];
      if (firms[now] && p && now !== p[2]) { l1.textContent = p[3]; l2.textContent = p[2]; }
    });
  }
  document.addEventListener("hb-layout", partnerCells);
  function fill(d) {
    admitted();
    var ent = d.__ctx, out = $("cs-swap-out"), cs = countries(ent), c = cs.join(", "), cur = window.HBLive.get(ent, "partner");
    var all = !!(out && (out.querySelector("input") || out).checked);
    $("cs-swap-why-box").hidden = !all;
    var box = $("cs-swap-box"), ok = d.querySelector("[data-hbr-ok]");
    var shut = shutWhy(ent);
    ["cs-swap-c", "cs-swap-out"].forEach(function (id) { $(id).closest(".field,.switch").hidden = !!shut; });
    if (shut) {
      ok.disabled = true;
      $("cs-swap-why-box").hidden = true;
      $("cs-swap-who").textContent = "Заявка " + ent.slice(ent.indexOf(":") + 1) + ".";
      box.innerHTML = '<hb-notice tone="warn" icon="info" title="Партнёра не меняют: ' + shut + '">Сначала верните заявку в работу.<button slot="action" type="button" class="btn btn--s" data-hb-close data-open="hbr-reopen" data-roles="admin rpo mpo mi">Вернуть в работу</button></hb-notice>';
      return;
    }
    var list = (all ? Object.keys(P) : cs).reduce(function (a, k) { return a.concat(P[k] || []); }, []).filter(function (p) { return "partner:" + p[0] !== cur; });
    $("cs-swap-who").textContent = "Заявка " + ent.slice(ent.indexOf(":") + 1) + (c ? ", страна: " + c : ", страна не выбрана") + ".";
    ok.disabled = !list.length;
    if (!list.length) {
      var only = cs.some(function (k) { return (P[k] || []).some(function (p) { return "partner:" + p[0] === cur; }); });
      box.innerHTML = '<hb-notice tone="warn" icon="info" title="' + (!c ? "Страна заявки не задана" : only ? "Другого партнёра с допуском нет: " + c : "Нет партнёров с допуском: " + c) + '">' +
        (c ? (only ? "Заявка уже у единственного партнёра с допуском." : "Заявка останется на стандартном распределении.") : "Укажите страну в карточке заявки, тогда появится список партнёров.") +
        '<a slot="action" class="btn btn--s" href="' + (c ? "30-partnery-list.html" : (/^req:/.test(ent) ? "22-zayavki-card-request.html" : "23-zayavki-card-cs.html") + "?card=" + ent) + '">' + (c ? "Открыть партнёров" : "Открыть заявку") + "</a></hb-notice>";
      return;
    }
    box.innerHTML = '<hb-select id="cs-swap-p" label="Новый партнёр" placeholder="' + (all ? "Все партнёры" : "Партнёры с допуском: " + c) + '" required>' + list.map(function (p) {
      return '<hb-option value="partner:' + p[0] + '" mark="' + p[1] + '" meta="' + p[2] + '"' + (list.length === 1 ? " selected" : "") + ">" + p[3] + "</hb-option>";
    }).join("") + "</hb-select>";
  }
  /* окно открылось: чистые поля и список под эту заявку */
  Object.keys(ACT).forEach(function (id) {
    var d = $(id);
    if (!d) return;
    var dlg = d.matches("dialog") ? d : d.querySelector("dialog") || d;
    new MutationObserver(function () {
      if (!dlg.open || !dlg.__ctx) { return; }
      d.querySelectorAll("textarea").forEach(function (t) { t.value = ""; });
      if (id === "cs-swap") { var i = $("cs-swap-out").querySelector("input"); if (i) i.checked = false; fill(dlg); }
    }).observe(dlg, { attributes: true, attributeFilter: ["open"] });
  });
  document.addEventListener("click", function (e) {
    var op = e.target.closest && e.target.closest('[data-open^="hbr-"],[data-open="cs-swap"]');
    if (op) extra = op.getAttribute("data-hbr-extra") || "";
  }, true);
  document.addEventListener("change", function (e) {
    if (e.target.closest && e.target.closest("#cs-swap-out")) fill(e.target.closest("dialog"));
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-hbr-ok]");
    if (!b || b.disabled) return;
    var d = b.closest("dialog"), id = d.id, act = ACT[id];
    if (id === "cs-swap" && !$("cs-swap-why-box").hidden) act = act.replace("need:#cs-swap-p,#cs-swap-c", "need:#cs-swap-p,#cs-swap-c,#cs-swap-why").replace("Комментарий: {#cs-swap-c}", "Комментарий: {#cs-swap-c}. Вне допуска: {#cs-swap-why}");
    /* у заявки клиента статус называется иначе, чем стадия */
    if (id === "hbr-reopen") act = act.replace("{status}", /^req:/.test(d.__ctx) ? { contact: "qualification", selection: "in-work" }[($("hbr-reopen-s").querySelector("input:checked") || {}).value] || "new" : "new");
    if (id === "cs-swap" && !/^partner:/.test(window.HBLive.get(d.__ctx, "partner"))) act = act.replace("Партнёр сменён|", "Назначен партнёр|");
    if (extra) act += "; " + extra;
    var res = window.HBLive.run(act + "; undo", b);
    if (res && res.ok !== false) {
      window.HB.close(d);
      /* открыто поверх «Выбрать партнёра»: выбор сделан, нижнее окно тоже закрывается */
      var under = id === "cs-swap" && document.querySelector("dialog#cs-pick[open], #cs-pick dialog[open]");
      if (under) window.HB.close(under);
      document.dispatchEvent(new CustomEvent("hbr-done", { detail: { id: id, ent: d.__ctx } }));
    }
  });
  /* окно «Выбрать партнёра» в карточке: тот же список */
  var CC = { ae: "ОАЭ", th: "Таиланд", es: "Испания", pt: "Португалия", tr: "Турция", cy: "Кипр" };
  document.addEventListener("click", function (e) {
    if (!(e.target.closest && e.target.closest('[data-open="cs-pick"]'))) return;
    admitted();
    Object.keys(CC).forEach(function (k) {
      var el = $("cs-pick-p-" + k), box = el && (el.closest(".field") || el);
      if (!box) return;
      var t = document.createElement("template");
      t.innerHTML = '<hb-select id="cs-pick-p-' + k + '" label="Партнёр" placeholder="' + (P[CC[k]].length ? "Партнёры с допуском: " + CC[k] : "Партнёров с допуском нет: " + CC[k]) + '">' + P[CC[k]].map(function (p) {
        return '<hb-option value="partner:' + p[0] + '" mark="' + p[1] + '" meta="' + p[2] + '">' + p[3] + "</hb-option>"; }).join("") + "</hb-select>";
      box.replaceWith(t.content);
    });
  }, true);
  window.HBReq = {
    partners: P,
    open: function (id, ent, ops) {
      var d = $(id);
      extra = ops || "";
      d.__ctx = ent;
      window.HB.open(d, document.activeElement);
    }
  };
})();
