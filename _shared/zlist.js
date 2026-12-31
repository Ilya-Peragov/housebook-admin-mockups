/* Списки заявок (07-16, 92), вид «Список». Разделы «Заявок», которые есть на проде (сортировка, неразобранные, B2C, B2B, холодная база,
   клиенты, медиапартнёры, партнёры), повторяют прод v1.1.144: состав, порядок и названия колонок ApplicationsTable.tsx, «Показать в строке»,
   дерево, доска, выбор партнёра. Остальные таблицы (спам, оркестратор и т. п.) - прежний набор с плитками по статусам.
   Подключается ПЕРЕД hb.js: переставляет колонки в разметке, пока компоненты кита её не нарисовали; значения заполняет из данных демо после live.js. */
(function () {
  "use strict";
  var TABLES = /^(sorting-list|unc-list|unc-done|unc-done-live|needs-list|spam-list|b2c-list|b2b-list|cold-list|cl-list|media-list|closer-list|closer-list-ro|orc-list|sub-[a-z]+-tbl)$/;
  /* старые колонки, чьё содержимое теперь в общих: убираются */
  var DROP = /^(src|source|origin|chan|form|ls|country|place|type|partner|id|application|parent)$/;
  /* свои колонки страницы, без которых на ней нечего делать или которых требует ТЗ: остаются включёнными */
  var KEEP = {
    "unc-done": ["utm", "camp"], "unc-done-live": ["email", "mode", "utm", "camp", "cont", "owner"],
    "needs-list": ["reason"], "spam-list": ["reasons"], "orc-list": ["msg"], "sub-platform-tbl": ["sourcer"], "sub-needs-tbl": ["why"]
  };
  var ORDER = ["Ждёт разбора", "Неразобранная", "Новая", "Новый", "Не взята", "Передана", "Установление контакта", "Контакт", "Квалификация", "В квалификации", "В работе", "Обзванивают", "Дозвонились", "Подбор", "Показ", "Показы", "Бронь", "Договор", "Договор SPA", "Потенциальная покупка", "Передана дальше", "Покупка", "Покупка закрыта", "Обработана", "Отложена", "Пауза", "Отложили покупку", "Отказ", "Потеряна", "Потеря", "Спам"];
  var CAT = { "Messengers": "Мессенджеры", "Social Media": "Соцсети", "Platform": "Платформа", "Landing Pages": "Лендинги" };
  var KIND = { request: "Request", country: "Country Selection", project: "Project" };
  /* таблицы как на проде: ключ колонки, подпись, ширина (screen-columns.ts) */
  var PROD = /^(sorting-list|unc-list|b2c-list|b2b-list|cold-list|cl-list|media-list|closer-list|closer-list-ro)$/;
  var APP = ["app", "Заявка", "104px"], CLIENT = ["client", "Клиент", "minmax(144px, 1fr)"], SRC = ["source", "Источник", "minmax(136px, 1.1fr)"], STG = ["stage", "Этап и страна", "minmax(112px, .9fr)"],
    PRT = ["partner", "Партнёр", "minmax(104px, .8fr)"], ST = ["status", "Статус", "128px"], AGENT = ["sourcer", "Агент", "minmax(136px, 1fr)"], PASSED = ["passed", "Передана", "88px"], IDN = ["idn", "ID заявки", "minmax(92px, .6fr)"];
  var COLUMNS = {
    "sorting-list": [APP, CLIENT, SRC, STG, PRT, ["status", "Сортировка", "128px"]],
    "unc-list": [["date", "Дата", "56px"], ["idn", "ID заявки", "68px"], ["client", "Клиент", "minmax(70px, 1fr)"], ["country", "Страна", "minmax(56px, .6fr)"], ["phone", "Телефон", "122px"], ["email", "Email", "minmax(104px, 1fr)"], ["mode", "Режим связи", "82px"],
      ["usrc", "Источник", "minmax(104px, 1.3fr)"], ["cont", "Метка объявления", "minmax(76px, .8fr)"], ["status", "Статус", "92px"], ["owner", "Ответственный", "minmax(94px, .8fr)"]],
    "b2c-list": [APP, CLIENT, SRC, STG, PRT, ST], "media-list": [APP, CLIENT, SRC, STG, PRT, ST], "b2b-list": [APP, CLIENT, AGENT, STG, PRT, ST],
    "cold-list": [APP, CLIENT, PASSED, ST, AGENT, ["kind", "Тип", "minmax(112px, .8fr)"]],
    "cl-list": [APP, ["po", "ID заявки", "minmax(92px, .6fr)"], PASSED, ST, AGENT, ["children", "Дочерние", "minmax(150px, 1.4fr)"]]
  };
  /* включаемые поля «Показать в строке»: ключ, подпись, колонка-хозяин (optionalFields) */
  var FIELDS = {
    "sorting-list": [["po", "ID заявки", "app"], ["adProvider", "Провайдер рекламы", "source"], ["utm", "UTM", "source"], ["mode", "Режим связи", "status"], ["path", "Путь заявки", "stage"]],
    "b2c-list": [["po", "ID заявки", "app"], ["parent", "Родитель", "stage"], ["form", "Форма", "source"], ["adProvider", "Провайдер рекламы", "source"], ["utm", "UTM", "source"], ["children", "Дочерние", "stage"]],
    "media-list": [["po", "ID заявки", "app"], ["parent", "Родитель", "stage"], ["formName", "Форма", "source"], ["utm", "UTM", "source"], ["children", "Дочерние", "stage"]],
    "b2b-list": [["po", "ID заявки", "app"], ["passed", "Передана", "app"], ["children", "Дочерние", "stage"], ["note", "Последняя заметка", "stage"], ["quality", "Качество обработки", "status"]]
  };
  var extra = {};
  var MODE = { "text-ai": "Text AI", "voice-ai": "Voice AI", staff: "Live Manager" };
  function all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function kids(el, tag) { return Array.prototype.filter.call(el.children, function (x) { return x.localName === tag; }); }
  function frag(html) { var t = document.createElement("template"); t.innerHTML = html; return t.content.firstElementChild; }
  function line(cls, key) { return '<span class="' + cls + '" data-zl="' + key + '"></span>'; }
  var NEW = {
    kind: ["Тип", "112px", '<span class="hbct__l1">Холодная база</span>'],
    app: ["Заявка", "128px", line("hbct__l1", "num") + '<span class="hbct__l2" data-zl="date" data-raw></span>' + line("hbct__l2", "bx") + line("hbct__l2", "more")],
    idn: ["ID заявки", "110px", line("hbct__l1", "num") + line("hbct__l2", "bx")],
    date: ["Дата", "80px", '<span class="hbct__l1" data-zl="date" data-raw></span>'],
    country: ["Страна", "110px", line("hbct__l1", "land")],
    usrc: ["Источник", "minmax(140px, 1fr)", line("hbct__l1", "uform") + line("hbct__l2", "uutm")],
    source: ["Источник", "minmax(140px, 1fr)", line("hbct__l1", "cat") + line("hbct__l2", "lead") + line("hbct__l2", "form") + '<span class="hbct__l2"><span class="badge badge--muted" data-zl="ts"></span></span>'],
    stage: ["Этап и страна", "136px", line("hbct__l1", "kind") + line("hbct__l2", "land")],
    partner: ["Партнёр", "110px", line("hbct__l1", "partner")],
    status: ["Статус", "150px", line("hbct__l1", "st")],
    adp: ["Ad Provider", "170px", line("hbct__l1", "adp")],
    adpl: ["Ad Platform", "170px", line("hbct__l1", "adpl")],
    sourcer: ["Агент", "170px", line("hbct__l1", "agent") + line("hbct__l2", "agco")],
    utm: ["UTM", "200px", line("hbct__l1", "utm")],
    mode: ["Режим связи", "140px", line("hbct__l1", "mode")],
    comment: ["Комментарий", "170px", line("hbct__l1", "comment")],
    up: ["Родительская заявка", "150px", line("hbct__l1", "up")],
    children: ["Дочерние заявки", "200px", '<span class="hbct__l1" data-zl="kids"></span>']
  };
  function col(key, def) { return frag('<hb-col key="' + key + '" label="' + def[0] + '" width="' + def[1] + '" sortable></hb-col>'); }

  function prodRebuild(t, cols, keys) {
    var spec = COLUMNS[t.id], client = keys.filter(function (k) { return /^(client|name)$/.test(k); })[0] || keys[1], status = keys.filter(function (k) { return /^(status|statusMode|state|outcome)$/.test(k); })[0];
    var src = spec.map(function (c) { return c[0] === "client" ? client : c[0] === "status" ? status || "status" : c[0]; });
    var newCols = spec.map(function (c) { return frag('<hb-col key="' + c[0] + '" label="' + c[1] + '" width="' + c[2] + '"' + (c[0] === "client" ? " primary" : "") + "></hb-col>"); });
    var tpl = [].concat.apply([], kids(t, "template").map(function (x) { return all("hb-row", x.content); }));
    kids(t, "hb-row").concat(tpl).forEach(function (r) {
      var cells = kids(r, "hb-cell").filter(function (c) { return c.getAttribute("slot") !== "actions"; });
      var row = spec.map(function (c, n) {
        var i = keys.indexOf(src[n]), k = NEW[c[0]] ? c[0] : c[0] === "po" ? "idn" : "";
        return i >= 0 && cells[i] ? cells[i] : frag("<hb-cell>" + (NEW[k] ? NEW[k][2] : '<span class="hbct__l1">-</span>') + "</hb-cell>");
      });
      /* агент в строке простым текстом, без значка */
      row.forEach(function (c, n) { if (spec[n][0] === "sourcer") all("hb-badge", c).forEach(function (b) { var x = document.createElement("span"); x.className = "hbct__l1"; [].slice.call(b.attributes).forEach(function (a) { if (/^data-/.test(a.name)) x.setAttribute(a.name, a.value); }); while (b.firstChild) x.appendChild(b.firstChild); b.parentNode.replaceChild(x, b); }); });
      /* слова статуса неразобранных, как на проде: Новая, В работе, Разобрана */
      if (t.id === "unc-list") row.forEach(function (c) { all('hb-badge[data-f="$.card.status"]', c).forEach(function (b) { b.parentNode.replaceChild(frag('<span><hb-badge data-show-if="$.status=new" status="new">Новая</hb-badge><hb-badge data-show-if="$.status=in-work" tone="inWork">В работе</hb-badge><hb-badge data-show-if="$.status=done" tone="ok">Разобрана</hb-badge></span>'), b); }); });
      /* статус в списке только показан: меняют его в карточке */
      row.forEach(function (c) { all('[data-q="status"]', c).forEach(function (q) { var b = frag('<hb-badge data-f="$.status"></hb-badge>'); var m = q.querySelector("hb-menu"); b.setAttribute("status", (m && m.getAttribute("data-status")) || "new"); q.parentNode.replaceChild(b, q); }); });
      /* включаемые поля дописываются строками в ячейки и видны по выбору */
      (FIELDS[t.id] || []).forEach(function (f) {
        var at = spec.map(function (c) { return c[0]; }).indexOf(f[2]);
        row[at].appendChild(frag('<span class="hbct__l2 hbct__l2--w" data-zl-x="' + f[0] + '" hidden></span>'));
      });
      cells.forEach(function (c) { c.remove(); });
      var ref = r.firstElementChild;
      row.forEach(function (c) { r.insertBefore(c, ref); });
      all("[data-hb-num]", row[spec.map(function (c) { return c[0]; }).indexOf("client")] || r).forEach(function (n) {
        var next = n.nextSibling; if (next && next.nodeType === 3) next.textContent = next.textContent.replace(/^\s*·\s*/, "");
        n.remove();
      });
      if (t.id === "unc-list") {
        var more0 = kids(r, "hb-menu")[0] || r.appendChild(frag('<hb-menu slot="actions" icon-only label="Ещё" data-roles="admin rpo mpo mi"></hb-menu>'));
        more0.appendChild(frag('<hb-item icon="inbox" open="quick" data-roles="admin rpo mpo mi" data-view="fin">Разобрать по очереди</hb-item>'));
        more0.appendChild(frag('<hb-item icon="copy" data-act="toast:Телефон скопирован">Скопировать телефон</hb-item>'));
        more0.appendChild(frag('<hb-item icon="trash-2" tone="danger" data-roles="admin rpo mpo mi" data-view="fin" data-act="$.card.status=spam; toast:Заявка убрана из списка как спам; undo">В спам</hb-item>'));
        more0.appendChild(frag('<hb-item icon="trash-2" tone="danger" data-roles="admin rpo mi" data-view="fin" open="unc-del">Удалить</hb-item>'));
      }
      /* на проде меню «…» в строке есть только у неразобранных (и у «Партнёров»): остальные действия стоят в «Действиях» карточки */
      if (t.id !== "unc-list") kids(r, "hb-menu").forEach(function (m) { m.remove(); });
      /* кнопки строки: «Подробнее», под ней «Взять», «Написать», «Открыть чат» и «Написать партнёру» */
      var menu = kids(r, "hb-menu")[0] || null, open = r.getAttribute("open") !== null || r.hasAttribute("data-card-row");
      /* у неразобранных на проде в строке только «Взять», карточка открывается нажатием на строку */
      if (!r.hasAttribute("foreign") && open && t.id !== "unc-list") r.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s" data-hb-proxy data-zl-more>Подробнее</button>'), kids(r, "button")[0] || menu);
      if (r.hasAttribute("data-card-row")) {
        if (t.id === "b2c-list") {
          r.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s" data-roles="admin rpo mpo mi" data-act="open:card-req">Открыть чат</button>'), menu);
          r.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s zl-no" data-roles="admin rpo mpo mi" data-zl-partner data-act="open:card-req">Написать партнёру</button>'), menu);
        }
        if (t.id === "b2b-list") r.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s" data-roles="admin rpo mpo mi" data-open="chat-agent">Написать</button>'), menu);
      }
    });
    cols.forEach(function (c) { c.remove(); });
    var first = t.firstElementChild;
    newCols.forEach(function (c) { t.insertBefore(c, first); });
    ["data-cols", "data-pin", "sortable", "data-short"].forEach(function (a) { t.removeAttribute(a); });
    t.setAttribute("data-prod", "");
    /* ширина колонки кнопок задана: шапка и строки - отдельные сетки и иначе разъезжаются */
    t.setAttribute("cols", spec.map(function (c) { return c[2]; }).join(" ") + (t.id === "b2c-list" ? " 150px" : t.id === "unc-list" ? " 68px" : " 124px"));
    t.setAttribute("min-width", t.id === "unc-list" ? "1080px" : "900px");
  }
  function partners(t, cols, keys) {
    var order = ["date", "id", "type", "place", "status", "src", "parent", "partner"];
    order = order.filter(function (k) { return keys.indexOf(k) >= 0; }).concat(keys.filter(function (k) { return k !== "client" && order.indexOf(k) < 0; }));
    var on = /^(date|id|type|place|status|src|parent|partner)$/;
    var label = { id: "ID / номер", type: "Тип", place: "Страна, проект", parent: "Родитель", partner: "Партнёр", date: "Создана / изменена" };
    kids(t, "hb-row").forEach(function (r) {
      var cells = kids(r, "hb-cell"), ref;
      /* клиент в одной ячейке с номером заявки (на рисунке колонка «Заявка»): так все колонки видны без прокрутки */
      var who = cells[keys.indexOf("client")], idc = cells[keys.indexOf("id")];
      if (who && idc) while (who.firstChild) idc.appendChild(who.firstChild);
      if (who && idc) all("[data-hb-num]", idc).forEach(function (n) {
        var next = n.nextSibling; if (next && next.nodeType === 3) next.textContent = next.textContent.replace(/^\s*·\s*/, "");
        n.remove();
      });
      if (idc) all(".hbct__l2, .hbct__l1", idc).forEach(function (n) { if (/^PO-\d+$/.test(n.textContent.trim())) n.remove(); });
      var row = order.map(function (k) { return cells[keys.indexOf(k)] || frag("<hb-cell></hb-cell>"); });
      cells.forEach(function (c) { c.remove(); });
      ref = r.firstElementChild;
      row.forEach(function (c) { r.insertBefore(c, ref); });
      if (r.hasAttribute("data-card-row")) {
        var menu = kids(r, "hb-menu")[0] || null;
        if (!menu) menu = r.appendChild(frag('<hb-menu slot="actions" icon-only label="Действия" data-roles="admin rpo mpo"></hb-menu>'));
        menu.appendChild(frag('<hb-item data-roles="admin rpo mpo" data-open="closer-bulk">Сменить партнёра</hb-item>'));
      }
    });
    var newCols = order.map(function (k) {
      var c = cols[keys.indexOf(k)];
      if (on.test(k)) { c.removeAttribute("data-off"); c.removeAttribute("data-narrow-off"); } else c.setAttribute("data-off", "");
      c.removeAttribute("sortable"); if (label[k]) c.setAttribute("label", label[k]);
      if (k === "id") c.setAttribute("primary", "");
      return c;
    });
    cols.forEach(function (c) { c.remove(); });
    var first = t.firstElementChild;
    newCols.filter(function (c) { return c.hasAttribute("data-off"); }).forEach(function (c) {
      var i = newCols.indexOf(c);
      kids(t, "hb-row").forEach(function (r) { var cell = kids(r, "hb-cell")[i]; if (cell) cell.remove(); });
      newCols.splice(i, 1);
    });
    newCols.forEach(function (c) { t.insertBefore(c, first); });
    ["data-cols", "data-pin", "sortable"].forEach(function (a) { t.removeAttribute(a); });
    t.setAttribute("data-prod", "");
  }
  function rebuild(t) {
    var cols = kids(t, "hb-col");
    /* свой «Этап партнёра» под ключом stage не занимает место общего «Этап и страна» */
    cols.forEach(function (c) { if (c.getAttribute("key") === "stage" && c.getAttribute("label") !== "Этап и страна") c.setAttribute("key", "pstage"); });
    var keys = cols.map(function (c) { return c.getAttribute("key"); });
    /* «Партнёры»: состав и порядок колонок живой админки и рисунка Ирины, у строки «Переназначить» */
    if (/^closer-list/.test(t.id)) return partners(t, cols, keys);
    if (PROD.test(t.id)) return prodRebuild(t, cols, keys);
    var keep = KEEP[t.id] || [];
    var client = keys.filter(function (k) { return /^(client|name)$/.test(k); })[0] || keys[1] || keys[0];
    var status = keys.filter(function (k) { return /^(status|statusMode|state|outcome)$/.test(k); })[0];
    var has = function (label) { return cols.some(function (c) { return c.getAttribute("label") === label; }); };
    /* состав и порядок колонок живой админки по каждому списку */
    var st = status || "status";
    var head = /^unc-/.test(t.id) ? ["date", "idn", client, "country", "phone", "email", "mode", "usrc", "cont", st, "owner"] : ["app", client, "source", "stage", "partner", st];
    head = head.filter(function (k) { return keys.indexOf(k) >= 0 || NEW[k]; });
    var own = keys.filter(function (k) { return head.indexOf(k) < 0 && !DROP.test(k) && !(/^unc-/.test(t.id) && /^(app|source|origin|src|date)$/.test(k)); });
    var more = ["adp", "adpl", "sourcer", "utm", "mode", "up", "children"].filter(function (k) {
      return keys.indexOf(k) < 0 && !has(NEW[k][0]) && !(k === "adp" && has("Медиапартнёр")) && !(k === "children" && has("Дочерние"));
    });
    var order = head.concat(own.filter(function (k) { return keep.indexOf(k) >= 0; }), more.filter(function (k) { return keep.indexOf(k) >= 0; }),
      own.filter(function (k) { return keep.indexOf(k) < 0; }), more.filter(function (k) { return keep.indexOf(k) < 0; }));
    order = order.filter(function (k, i) { return order.indexOf(k) === i; });
    var newCols = order.map(function (k) {
      var i = keys.indexOf(k), c = i >= 0 ? cols[i] : col(k, NEW[k]);
      var on = head.indexOf(k) >= 0 || keep.indexOf(k) >= 0;
      if (on) { c.removeAttribute("data-off"); c.removeAttribute("data-narrow-off"); } else c.setAttribute("data-off", "");
      /* сортировка есть у каждой колонки */
      c.setAttribute("sortable", ""); c.removeAttribute("nosort");
      if (head.indexOf(k) >= 0) { c.removeAttribute("primary"); if (k === client) { c.setAttribute("primary", ""); c.setAttribute("label", "Клиент"); c.setAttribute("width", "minmax(150px, 1fr)"); }
        else if (NEW[k === status ? "status" : k]) c.setAttribute("width", NEW[k === status ? "status" : k][1]); }
      if (k === status) c.setAttribute("label", "Статус");
      if (k === "cont" && /^unc-/.test(t.id)) c.setAttribute("label", "Метка объявления");
      if (k === "mode" && /^unc-/.test(t.id)) c.setAttribute("label", "Режим связи");
      if (NEW[k] && head.indexOf(k) >= 0 && /^(date|idn|country|usrc|sourcer)$/.test(k)) { c.setAttribute("width", NEW[k][1]); c.setAttribute("label", NEW[k][0]); }
      return c;
    });
    /* строки-шаблоны (<template data-repeat>) переставляются так же, иначе их ячейки разъезжаются с шапкой */
    var tpl = [].concat.apply([], kids(t, "template").map(function (x) { return all("hb-row", x.content); }));
    kids(t, "hb-row").concat(tpl).forEach(function (r) {
      var cells = kids(r, "hb-cell").filter(function (c) { return c.getAttribute("slot") !== "actions"; });
      var row = order.map(function (k) {
        var i = keys.indexOf(k);
        return i >= 0 && cells[i] ? cells[i] : frag("<hb-cell>" + NEW[k][2] + "</hb-cell>");
      });
      /* слова статуса неразобранных, как на проде: Новая, В работе, Разобрана */
      if (/^unc-/.test(t.id)) row.forEach(function (c) { all('hb-badge[data-f="$.card.status"]', c).forEach(function (b) { b.parentNode.replaceChild(frag('<span><hb-badge data-show-if="$.status=new" status="new">Новая</hb-badge><hb-badge data-show-if="$.status=in-work" tone="inWork">В работе</hb-badge><hb-badge data-show-if="$.status=done" tone="ok">Разобрана</hb-badge></span>'), b); }); });
      cells.forEach(function (c) { c.remove(); });
      var ref = r.firstElementChild;
      row.forEach(function (c) { r.insertBefore(c, ref); });
      /* номер переехал в колонку «Заявка»: под именем остаётся телефон */
      all("[data-hb-num]", row[1]).forEach(function (n) {
        var next = n.nextSibling; if (next && next.nodeType === 3) next.textContent = next.textContent.replace(/^\s*·\s*/, "");
        n.remove();
      });
      /* оркестратор (п. 121): пропустить, подтвердить, выключить, заменить шаг */
      if (t.id === "orc-list") kids(r, "hb-menu").forEach(function (m) {
        [["Пропустить шаг", "$.status=skipped; toast:Шаг пропущен, оркестратор идёт дальше; undo"], ["Подтвердить шаг", "$.status=sent; toast:Шаг подтверждён и выполняется; undo"],
          ["Выключить по заявке", "$.status=stopped; toast:Оркестратор выключен по этой заявке, следующие шаги не выполнятся; undo"], ["Заменить шаг на прозвон", "toast:Шаг заменён: вместо сообщения задача прозвона"]]
          .forEach(function (x) { m.appendChild(frag('<hb-item data-roles="admin rpo" data-act="' + x[1] + '">' + x[0] + "</hb-item>")); });
      });
      if (!r.hasAttribute("foreign") && r.getAttribute("open") !== null || r.hasAttribute("data-card-row"))
        r.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s" data-hb-proxy data-zl-more>Подробнее</button>'), kids(r, "hb-menu")[0] || null);
    });
    cols.forEach(function (c) { c.remove(); });
    var first = t.firstElementChild;
    newCols.forEach(function (c) { t.insertBefore(c, first); });
    t.setAttribute("data-cols", "");
    var w = parseInt(t.getAttribute("min-width"), 10);
    if (w > 1000) t.setAttribute("min-width", "1000px");
  }
  /* «Я» и «Мои заявки» считаются для роли, в которой открыта страница (смена роли перезагружает страницу) */
  var PEOPLE = { admin: "Анна Петрова", rpo: "Илья Волков", mpo: "Сергей Ким", fin: "Дарья Лебедева", mi: "Роман Исаев", okk: "-" };
  var myRole = "admin"; try { myRole = localStorage.getItem("hbmock-role") || "admin"; } catch (e) { /* без хранилища администратор */ }
  all("hb-list-filter-bar hb-option[value=__me], hb-option[data-mine]").forEach(function (o) {
    var me = PEOPLE[myRole] || "?";
    [o].concat(all("*", o)).forEach(function (x) { Array.prototype.slice.call(x.attributes).forEach(function (at) { if (at.value.indexOf("__me") >= 0) x.setAttribute(at.name, at.value.replace(/__me/g, me)); }); });
  });
  var tables = all("hb-col-table").filter(function (t) { return TABLES.test(t.id); });
  if (!tables.length) return;
  /* в «Списке» те же заявки, что в «Иерархии»: строки дочерних заявок строятся по узлам дерева (HBR-500, числа вкладок = числу строк) */
  function addRows(t) {
    var screen = t.closest("hb-list-screen");
    if (!screen) return;
    var keys = kids(t, "hb-col").map(function (c) { return c.getAttribute("key"); }), have = {};
    kids(t, "hb-row").forEach(function (r) { have[r.getAttribute("data-ent")] = r; });
    all("hb-node[data-ent]", screen).forEach(function (n) {
      var ent = n.getAttribute("data-ent");
      if (have[ent]) return;
      var root = n, up = n.parentElement.closest("hb-node");
      while (root.parentElement.closest("hb-node")) root = root.parentElement.closest("hb-node");
      var name = esc(root.getAttribute("name") || "-"), card = n.getAttribute("open") || "card-prj";
      var cells = keys.map(function (k) {
        if (/^(client|name)$/.test(k)) return '<a class="hbct__l1" href="25-zayavki-card-client.html" data-roles="admin rpo mpo mi">' + name + '</a><span class="hbct__l1" data-hb-except="admin rpo mpo mi">' + name + '</span><span class="hbct__l2">' + esc(root.getAttribute("phone") || "") + "</span>";
        if (/^(status|statusMode)$/.test(k)) return '<hb-badge data-f="$.status" status="' + esc(n.getAttribute("status") || "new") + '"></hb-badge>';
        if (/^(wait|due|next)$/.test(k)) return '<span data-work="' + k + '"></span>';
        if (k === "sourcer") return NEW.sourcer[2];
        if (k === "owner") return '<span class="hbct__l1" data-q-text="owner">-</span>';
        if (k === "note") return '<span class="hbct__l1" data-zl="note">-</span>';
        return '<span class="hbct__l1">-</span>';
      });
      var row = frag('<hb-row data-ent="' + ent + '" key="' + ent.split(":")[1] + '" data-act="open:' + card + '" data-card-row="' + ent + '"><hb-cell>' + cells.join("</hb-cell><hb-cell>") + "</hb-cell></hb-row>");
      var after = up && have[up.getAttribute("data-ent")];
      while (after && after.nextElementSibling && after.nextElementSibling.hasAttribute("data-zl-child")) after = after.nextElementSibling;
      if (up) row.setAttribute("data-zl-child", "");
      if (after) t.insertBefore(row, after.nextSibling); else t.appendChild(row);
      have[ent] = row;
    });
  }
  /* дерево как на проде: «Открыть чат» и «Написать партнёру» у B2C, «Написать агенту» у корня B2B, других кнопок и плашек между ними нет;
     корень и узлы названы типом заявки с номером, дата у стран, «Подробнее» только у стран */
  var TITLE = { request: "Request", country: "Country Selection", project: "Project", cold: "Холодная база" };
  var screenId = /11-zayavki-b2c/.test(location.pathname) ? "b2c" : /12-zayavki-b2b/.test(location.pathname) ? "b2b" : "";
  all("hb-app-tree hb-node").forEach(function (n) {
    var kind = n.getAttribute("kind") || "request", meta = (n.getAttribute("meta") || "").split("|"), hb = /^HB-\d+$/.test(meta[0]) ? meta.shift() : "";
    var root = !n.parentElement.closest("hb-node"), ent = n.getAttribute("data-ent") || "";
    if (/холодн/i.test(n.getAttribute("title") || "")) kind = "cold";
    n.setAttribute("title", TITLE[kind] || TITLE.request);
    if (hb) { n.setAttribute("number", hb); n.setAttribute("meta", meta.join("|")); }
    if (kind === "project") { n.removeAttribute("date"); n.setAttribute("no-open", ""); n.removeAttribute("open"); }
    kids(n, "hb-badge").filter(function (b) { return b.getAttribute("slot") === "actions"; }).forEach(function (b) { b.remove(); });
    kids(n, "button").forEach(function (b) {
      var word = b.textContent.trim();
      if (/^Написать партнёру/.test(word) && screenId !== "b2c") b.remove();
      if (/^Написать агенту/.test(word) && !(screenId === "b2b" && root)) b.remove();
    });
    var add = function (word, attrs) { n.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s" data-roles="admin rpo mpo mi" ' + attrs + '><svg class="ic" aria-hidden="true"><use href="#i-message-circle"/></svg><span>' + word + "</span></button>"), n.querySelector("hb-node")); };
    var has = function (word) { return kids(n, "button").some(function (b) { return b.textContent.indexOf(word) >= 0; }); };
    if (screenId === "b2c" && kind === "country" && ent && !has("Написать партнёру")) add("Написать партнёру", 'data-show-if="' + ent + ".partner; " + ent + '.partner!=-" data-act="open:' + (n.getAttribute("open") || "card-cs") + '"');
    if (screenId === "b2c" && root && ent && !has("Открыть чат")) add("Открыть чат", 'data-act="open:' + (n.getAttribute("open") || "card-req") + '" data-card-row="' + ent + '"');
  });
  tables.filter(function (t) { return /^(b2c|b2b|media)-list$/.test(t.id); }).forEach(addRows);
  tables.forEach(rebuild);

  /* п. 85: уникальные клиенты агентов со счётчиками по статусам; нулевые не показываются, строка раскрывается списком заявок */
  function clientsSummary() {
    var box = frag('<div class="stack stack--s" data-zl-clients></div>'), withCold = false;
    var fold = frag('<hb-disclose summary="Сводка клиентов"></hb-disclose>');
    var GROUPS = [["Новые", /^new$/], ["В работе", /^(qualification|in-work|selection|showing)$/], ["Отложенные", /^(paused|deferred)$/], ["Потенциальная сделка", /^(booking)$/], ["Сделка завершена", /^(deal|won)$/], ["Закрытые", /^(lost|spam)$/]];
    function paintClients() {
      var seed = window.HBLIVE_DATA.seed, by = {};
      Object.keys(seed).forEach(function (k) {
        var isCold = withCold && /^req:cl_/.test(k);
        if (!isCold && seed[k].v12 !== "1" && !(seed[k].parent && seed[seed[k].parent] && seed[seed[k].parent].v12 === "1")) return;
        if (seed[k].exists === "0") return;
        var root = seed[k].parent && seed[seed[k].parent] ? seed[seed[k].parent] : seed[k];
        while (root.parent && seed[root.parent]) root = seed[root.parent];
        var id = root.client || seed[k].client;
        if (id) (by[id] = by[id] || []).push(k);
      });
      var iso = function (d) { return d.split(/[ .]/).slice(0, 3).reverse().join(""); };
      var cell = function (label, v) { return '<td data-label="' + label + '">' + v + "</td>"; };
      box.innerHTML = '<div class="row--gap"><p class="eyebrow">Клиенты: ' + Object.keys(by).length + '</p><label class="check"><input type="checkbox" data-zl-clcold' + (withCold ? " checked" : "") + "><span>Показывать холодную базу</span></label></div>" +
        '<div style="overflow-x:auto;min-width:0"><table class="tbl tbl--stack"><thead><tr>' + ["Клиент", "Телефон", "Первая передача", "Всего заявок"].concat(GROUPS.map(function (x) { return x[0]; })).map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr></thead><tbody>" +
        Object.keys(by).map(function (id, i) {
          var ks = by[id], first = ks.map(function (k) { return String(seed[k].created || "").split(" ")[0]; }).filter(Boolean).sort(function (a, b) { return iso(a) > iso(b) ? 1 : -1; })[0] || "-";
          return "<tr>" + cell("Клиент", '<button type="button" class="btn btn--s btn--quiet" aria-expanded="false" title="Показать заявки клиента" data-zl-exp="' + i + '">' + esc(g(id, "name")) + "</button>") + cell("Телефон", esc(g(id, "phone")) + (val(g(id, "tg")) ? '<span class="hbct__l2">' + esc(g(id, "tg")) + "</span>" : "")) + cell("Первая передача", esc(first)) + cell("Всего заявок", ks.length) +
            GROUPS.map(function (gr) { var n = ks.filter(function (k) { return gr[1].test(g(k, "status")); }).length; return cell(gr[0], n || ""); }).join("") +
            "</tr>" +
            '<tr data-zl-sub="' + i + '" hidden><td colspan="10"><div class="stack stack--s">' +
            ks.map(function (k) { return '<p class="row--gap"><span>' + esc([g(k, "hb") || g(k, "number"), KIND[g(k, "kind")] || "Request", g(k, "country") || "-", val(g(k, "status")) ? (window.HBLive.get(k, "status") || "") : "", g(k, "created"), g(k, "lastAt")].filter(Boolean).join(" · ")) + '</span> <a class="btn btn--s" href="' + (/^req:/.test(k) ? "22-zayavki-card-request.html" : "23-zayavki-card-cs.html") + '" data-card="' + k + '">Подробнее</a></p>'; }).join("") + "</div></td></tr>";
        }).join("") + "</tbody></table></div>";
      all('td[data-label="Телефон"]', box).forEach(function (td) { phoneMenu(null, td); });
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-zl-exp]");
      if (!b) return;
      var sub = box.querySelector('[data-zl-sub="' + b.getAttribute("data-zl-exp") + '"]');
      sub.hidden = !sub.hidden;
      b.setAttribute("aria-expanded", String(!sub.hidden));
    });
    box.addEventListener("change", function (e) { if (e.target.hasAttribute("data-zl-clcold")) { withCold = e.target.checked; paintClients(); } });
    document.addEventListener("hb-live-ready", function () {
      /* на проде сводки нет: свёрнута под списком (кит уже заменил hb-list-screen разметкой) */
      var table = document.getElementById("cl-list"), screen = table && (table.closest("[data-view-key]") || table).parentElement;
      if (!screen) return;
      fold.appendChild(box);
      screen.parentElement.insertBefore(fold, screen.nextSibling);
      paintClients();
    });
  }
  if (document.getElementById("cl-list")) clientsSummary();

  /* ---------- значения из данных демо ---------- */
  function g(e, f) { var v = window.HBLive ? window.HBLive.get(e, f) : ""; /* движок может ещё грузиться */ return v === undefined || v === null ? "" : String(v); }
  function val(v) { return v && v !== "-" && v !== "не рекламная заявка" ? v : ""; }
  function request(ent) {
    if (/^(req|app|prj):/.test(ent)) return ent;
    var card = g(ent, "card");
    return /^(req|app|prj):/.test(card) && (g(card, "kind") || g(card, "created")) ? card : "";
  }
  function set(row, key, text) {
    var el = row.querySelector('[data-zl="' + key + '"]');
    if (!el) return;
    /* сравниваем с тем, что сами записали: typeset.js переписывает даты, и сравнение с экраном зацикливало перерисовку */
    if (el.__zl !== text || (text && !el.textContent)) { el.__zl = text; el.textContent = text; }
    var box = el.parentElement && el.classList.contains("badge") ? el.parentElement : el;
    if (box.classList.contains("hbct__l2") && box.hidden !== !text) box.hidden = !text;
  }
  function sortKey(row, label, v) {
    var c = row.querySelector(':scope > .hbct__c[data-label="' + label + '"]');
    if (c && c.getAttribute("data-sort") !== v) c.setAttribute("data-sort", v);
  }
  function statusText(row) {
    var c = row.querySelector(':scope > .hbct__c[data-label="Статус"]');
    if (!c) return "";
    var x = all(".hbmenu > .btn > span, .badge, .hbct__l1, button", c).filter(function (n) { var off = n.closest("[hidden],.is-live-off,[data-live-hide] .hbmenu__list,.hbmenu__list"); /* скрытый вид «Список» целиком не в счёт: смотрим только внутри ячейки */ return n.textContent.trim() && !(off && c.contains(off)) && (n.offsetParent !== null || !c.offsetParent); })[0];
    return x ? x.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function children(R) {
    var seed = window.HBLIVE_DATA.seed;
    return Object.keys(seed).filter(function (k) { return seed[k].parent === R && g(k, "exists") !== "0"; }).map(function (k) { return (g(k, "hb") || g(k, "number")) + " " + g(k, "country").split(",")[0]; }).join(", ");
  }
  var feed = "act"; /* оркестратор (п. 118): по умолчанию только требующее действий */
  /* слово статуса и тон значка, как на проде (UNIFIED_STATUS_WORD и UNIFIED_STATUS_TONE) */
  var TONE = { "Новая": "muted", "В квалификации": "ok", "Передана": "done", "Передана дальше": "done", "В работе": "ok", "Потенциальная покупка": "ok", "Отложена": "warn", "Отложили покупку": "warn", "Покупка": "done", "Потеря": "err", "Потеряна": "err", "Спам": "err" };
  var SORT_WORD = { "new": "Новая", qual: "В квалификации", done: "Передана дальше", work: "Передана дальше", potential: "Передана дальше", postponed: "Передана дальше", won: "Передана дальше", lost: "Потеря" };
  function tone(badge, word) {
    /* класс is-live-off ставит движок макета: оформление значка его не стирает */
    var cls = "badge badge--" + (TONE[word] || "muted") + " badge--txt" + (badge.classList.contains("is-live-off") ? " is-live-off" : "");
    if (badge.className !== cls) badge.className = cls;
  }
  function paintRow(row) {
    var ent = row.getAttribute("data-ent");
    if (!ent || ent === "$") return;
    var R = request(ent), o = function (f) { return val(R ? g(R, f) : ""); }, own = function (f) { return val(g(ent, f)); };
    var cat = CAT[o("cat")] || o("cat"), lead = o("source") || own("src"), form = o("form");
    if (!cat && /^orc:/.test(ent)) { cat = "Мессенджеры"; lead = ent === "orc:t4" ? "Telegram" : "WhatsApp"; }
    if (/^orc:/.test(ent)) orcNotes(row, ent);
    var num = o("hb") || o("number") || own("deal") || own("po") || ent.split(":")[1];
    var created = o("created") || own("created"), m = /^(\d\d)\.(\d\d)\.(\d{4})\D+(\d\d:\d\d)/.exec(created);
    set(row, "num", num);
        set(row, "uform", form || lead || "-");
    set(row, "uutm", val(own("utmLine")) || val(o("utm")) || val(own("utm")) || "метки не пришли");
    /* где номер под именем рисуют данные, а не разметка: убираем повтор */
    var who = row.querySelector(':scope > .hbct__c[data-label="Клиент"] .hbct__l2');
    /* разделитель мог уже стать переносом строки (typeset.js) */
    var rest = function (t) { return t.indexOf(num + " · ") === 0 ? t.slice(num.length + 3) : t.indexOf(num + "\n") === 0 ? t.slice(num.length + 1) : null; };
    if (who && !who.children.length && rest(who.textContent) != null) who.textContent = rest(who.textContent);
    all(".hbct__l2", row).forEach(function (x) { if (!x.children.length && rest(x.textContent) != null) x.textContent = rest(x.textContent); });
    var said = /^(\d{1,2}) (янв|фев|мар|апр|мая|июн|июл|авг|сен|окт|ноя|дек),? (\d\d:\d\d)/.exec(String(own("when") || "").replace(/\u00a0/g, " ")); /* «12 дек, 09:41» → «12.12 09:41» */
    set(row, "date", m ? m[1] + "." + m[2] + " " + m[4] : !/^unc:/.test(ent) ? "" : said ? ("0" + said[1]).slice(-2) + "." + ("0" + ("янв фев мар апр мая июн июл авг сен окт ноя дек".split(" ").indexOf(said[2]) + 1)).slice(-2) + " " + said[3] : String(own("when") || ""));
    set(row, "bx", o("bitrix") && o("bitrix") !== "none" ? "Bitrix: " + o("bitrix") : own("deal") ? "Bitrix: " + own("deal") : "");
    set(row, "cat", cat || (row.closest("#unc-list, #unc-done") ? "" : "Не указан"));
    set(row, "lead", lead === cat ? "" : lead);
    var prod = row.closest("#sorting-list, #b2c-list, #b2b-list, #media-list, #cold-list");
    set(row, "form", prod || form === lead ? "" : form);
    var ts = o("typeSource") || (o("chan") === "b2b" ? "B2B" : o("chan") === "b2c" || o("chan") === "site" ? "B2C" : "");
    set(row, "ts", row.closest("#sorting-list, #b2c-list, #media-list, #cold-list, #b2b-list, #needs-list, #unc-list") ? "" : ts);
    var kind = KIND[o("kind")] || (o("kind") === "lead" ? "Request" : ""), land = o("country") || own("country");
    if (!R && /^orc:/.test(ent)) kind = "Request";
    set(row, "kind", kind || "-");
    set(row, "land", land === "не выбрана" || !land ? (row.closest("#unc-list") ? "-" : "") : land);
    var p = R ? g(R, "partner") : "", partner = /^partner:/.test(p) ? g(p, "closer") || g(p, "name") : "";
    set(row, "partner", partner || "-");
    var tp = row.querySelector("[data-zl-partner]");
    if (tp) { var none = !partner; if (tp.classList.contains("zl-no") !== none) tp.classList.toggle("zl-no", none); }
    oneValue(row);
    if (!prodTable(row)) phoneMenu(row, /^unc-/.test((row.closest(".hbct") || {}).id || "") ? row.querySelector(':scope > .hbct__c[data-label="Телефон"]') : null);
    var upId = R ? g(R, "parent") : "";
    set(row, "up", /^(req|app|prj):/.test(upId) ? g(upId, "hb") || g(upId, "number") : "-");
    /* п. 16: ник Telegram рядом с телефоном */
    var cl = R ? g(R, "client") : "", tg = /^client:/.test(cl) ? val(g(cl, "tg")) : "";
    var box = row.querySelector(':scope > .hbct__c[data-label="Клиент"]');
    if (box && tg && box.textContent.indexOf(tg) < 0) box.appendChild(frag('<span class="hbct__l2">' + esc(tg) + "</span>"));
    set(row, "adp", o("provider") || "-");
    set(row, "adpl", o("platform") || "-");
    /* у дочерней заявки агент берётся у родителя */
    var sc = "", up = R;
    for (var i = 0; up && i < 5 && !/^agent:/.test(sc); i++) { sc = g(up, "sourcer"); up = g(up, "parent"); }
    set(row, "agent", /^agent:/.test(sc) ? g(sc, "name") || o("sourcerName") || "-" : o("sourcerName") || "-");
    set(row, "agco", o("sourcerCo"));
    set(row, "utm", o("utm") || own("utmLine") || "-");
    set(row, "mode", MODE[o("mode")] || own("modeIn") || "-");
    fields(row, ent, R, o, own, { kind: kind, cat: cat, partner: partner });
    if (row.querySelector('[data-zl="kids"]')) set(row, "kids", (R && children(R)) || "-");
    if (row.querySelector('[data-zl="comment"]')) {
      var child = R ? children(R) : "", reason = R && val(g(R, "lostReason"));
      set(row, "comment", reason ? String(window.HBLive.get(R, "lostReason")) : child || "-");
    }
    /* колонка Closer показывает того партнёра, у кого заявка сейчас: по нему же работает отбор */
    if (row.closest("#closer-list, #closer-list-ro") && /^partner:/.test(g(ent, "partner"))) {
      var cc = row.querySelector(':scope > .hbct__c[data-label="Партнёр"]'), who = g(g(ent, "partner"), "closer"), co = g(g(ent, "partner"), "name");
      var c1 = cc && cc.querySelector(":scope > .hbct__l1:not([data-f])"), c2 = cc && cc.querySelector(":scope > .hbct__l2:not([data-f])");
      if (c1 && who && c1.textContent !== who) { c1.textContent = who; if (c2) c2.textContent = co; }
    }
    if (row.closest("#media-list")) {
      var box2 = row.querySelector(':scope > .hbct__c[data-label="Источник"]'), extra2 = [val(o("provider")) && "Провайдер: " + o("provider"), val(o("basis") || own("basis")) && "Связь: " + (o("basis") || own("basis"))].filter(Boolean);
      var was = box2 && box2.querySelector("[data-zl-media]");
      if (box2 && !was) { was = frag('<span class="hbct__l2" data-zl-media></span>'); box2.appendChild(was); }
      if (was && was.__zl !== extra2.join()) { was.__zl = extra2.join(); was.innerHTML = extra2.map(esc).join("<br>"); }
    }
    if (row.closest("#b2c-list, #media-list, #sorting-list")) {
      var pc = row.closest("#b2c-list") && cat === "Платформа" && platformSub() && row.querySelector(':scope > .hbct__c[data-label="Партнёр"]');
      if (pc && !pc.querySelector("[data-zl-ag]")) { var up2 = R, ag = ""; for (var j = 0; up2 && j < 5 && !/^agent:/.test(ag); j++) { ag = g(up2, "sourcer"); up2 = g(up2, "parent"); } if (/^agent:/.test(ag)) pc.appendChild(frag('<span class="hbct__l2" data-zl-ag>Агент: ' + esc(g(ag, "name")) + "</span>")); }
      /* этап страны и режим под статусом, в «Сортировке» - что мешает заявке идти дальше */
      var cellS = row.querySelector(':scope > .hbct__c[data-label="Статус"], :scope > .hbct__c[data-label="Сортировка"]');
      if (cellS) {
        var add = [], stt = g(ent, "status"), owner = val(g(ent, "owner")), word = statusText(row);
        if (row.closest("#sorting-list")) {
          if (stt === "unclassified") { add.push(["warn", "Ждёт разбора"]); add.push(["", o("country") && o("country") !== "не выбрана" ? "источник не определён" : "нет страны"]); if (owner) { add.push(["", "Взял"]); add.push(["", owner]); } }
          if (!partner && word === "Передана дальше" && /^(new|unclassified|qualification|in-work|selection)$/.test(stt)) add.push(["warn", "Партнёр не назначен"]);
        } else {
          var STG = { selection: "Подбор", showing: "Показ", booking: "Бронь", deal: "Договор" };
          if (STG[stt]) add.push(["", STG[stt]]);
          var md = { "text-ai": "Текст AI", "voice-ai": "Голос AI", staff: "Сотрудник" }[o("mode")]; if (md && !row.closest("#b2b-list") && !cellS.querySelector('[data-f="$.mode"]')) add.push([o("mode") === "staff" ? "warn" : "muted", md]);
        }
        if (cellS.querySelector("[data-why]:not([hidden])")) add = add.filter(function (x) { return x[0]; });
        var holder = cellS.querySelector("[data-zl-st]"), sig = JSON.stringify(add);
        if (!holder) { holder = frag('<span class="admapp__stack" data-zl-st></span>'); cellS.appendChild(holder); }
        if (holder.__zl !== sig) { holder.__zl = sig; holder.innerHTML = add.map(function (a) { return a[0] ? '<span class="badge badge--' + a[0] + ' badge--txt" data-zl-add>' + esc(a[1]) + "</span>" : '<span class="hbct__l2">' + esc(a[1]) + "</span>"; }).join(""); }
      }
    }
    var st = row.querySelector('[data-zl="st"]');
    if (st) set(row, "st", { dry_run: "Ждёт одобрения", sent: "Отправлено", replied: "Клиент ответил", skipped: "Пропущено", stopped: "Остановлено", blocked: "Заблокировано", done: "Выполнено", sched: "Уйдёт в 09:00" }[g(ent, "status")] || (R && g(R, "status") === "spam" || /^spam/.test(row.closest(".hbct").id) ? "Спам" : g(ent, "status") || "-"));
    badges(row, ent);
    sortKey(row, "Заявка", m ? m[3] + m[2] + m[1] + m[4] : num);
    sortKey(row, "Источник", (cat || "яя") + " " + lead);
    sortKey(row, "Партнёр", partner || "-");
    var s = statusText(row), i = ORDER.indexOf(s);
    sortKey(row, "Статус", s ? String(100 + (i < 0 ? ORDER.length : i)) + " " + s : "-");
    /* просрочка: пометка под статусом, сама колонка «Срок» по умолчанию выключена */
    var cell = row.querySelector(':scope > .hbct__c[data-label="Статус"]');
    if (cell && !prodTable(row)) {
      var due = /^(\d\d)\.(\d\d)\.(\d{4})\D+(\d\d):(\d\d)/.exec(g(ent, "due"));
      var late = !!due && new Date(+due[3], due[2] - 1, +due[1], +due[4], +due[5]) < new Date(2026, 11, 14, 12, 0) && !/^(lost|won|spam|processed|done|sched)$/.test(g(ent, "status"));
      var mark = cell.querySelector("[data-zl-late]");
      if (late && !mark) { mark = frag('<span class="hbct__l2 zl-late" data-zl-late>просрочено</span>'); cell.appendChild(mark); }
      if (!late && mark) mark.remove();
    }
  }
  /* таблица «как на проде»: атрибуты разметки кит на отрисованную таблицу не переносит, поэтому по id */
  function prodTable(row) { var t = row.closest(".hbct"); return t && PROD.test(t.id) ? t : null; }
  /* значки строки: в «Сортировке» слово шкалы сортировки, везде тон как на проде */
  function badges(row, ent) {
    if (!prodTable(row) || row.closest("#unc-list")) { all('[data-label="Статус"] .badge:not([data-zl-add])', row).forEach(function (b) { if (row.closest("#unc-list") && !/^Bitrix/.test(b.textContent)) tone(b, b.textContent.trim() === "Разобрана" ? "Покупка" : b.textContent.trim()); }); return; }
    var cell = row.querySelector(':scope > .hbct__c[data-label="Статус"], :scope > .hbct__c[data-label="Сортировка"]');
    if (!cell) return;
    all(".badge:not([data-zl-add])", cell).forEach(function (b) {
      if (row.closest("#sorting-list")) {
        var u = g(ent, "uword"), word = SORT_WORD[u] || "Новая";
        var tn = Array.prototype.filter.call(b.childNodes, function (x) { return x.nodeType === 3; })[0];
        if (tn && tn.nodeValue.trim() !== word) tn.nodeValue = word;
        tone(b, word);
      } else tone(b, b.textContent.trim());
    });
  }
  function platformSub() { return all(".fpills .pill[aria-pressed=true]").some(function (p) { return p.textContent.trim() === "Платформа"; }); }
  /* включённые поля «Показать в строке»: «Подпись: значение» */
  function fields(row, ent, R, o, own, x) {
    var table = prodTable(row), defs = table && FIELDS[table.id];
    if (!defs) return;
    defs.forEach(function (f) {
      var el = row.querySelector('[data-zl-x="' + f[0] + '"]');
      if (!el) return;
      var on = !!extra[table.id] && extra[table.id].indexOf(f[0]) >= 0;
      if (el.hidden === on) el.hidden = !on;
      if (!on) return;
      var v = "";
      if (f[0] === "po") v = val(o("po")) || val(own("po"));
      else if (f[0] === "parent") v = x.kind;
      else if (f[0] === "adProvider") v = [o("provider"), o("platform")].filter(Boolean).join(", ");
      else if (f[0] === "utm") v = o("utm") || own("utmLine");
      else if (f[0] === "mode") v = { "text-ai": "Текст AI", "voice-ai": "Голос AI", staff: "Сотрудник" }[o("mode")];
      else if (f[0] === "form" || f[0] === "formName") v = o("form");
      else if (f[0] === "children") v = (R && children(R)) || "нет";
      else if (f[0] === "note") v = val(g(ent, "lastNote"));
      else if (f[0] === "quality") v = flags(ent).map(function (q) { return QUALITY[q.id] + (q.land ? " (" + q.land + ")" : ""); }).join("; ") || "нарушений нет";
      else if (f[0] === "passed") v = (o("created") || "").slice(0, 5);
      else if (f[0] === "path") { var u = g(ent, "uword"); v = ["Default"].concat(u === "new" ? ["Новая"] : u === "qual" ? ["Квалификация"] : u === "lost" ? ["Потеря"] : [(o("typeSource") || (o("chan") === "b2b" ? "B2B" : "B2C")) + (x.cat ? " · " + x.cat : "")]).join(", "); }
      var text = f[1] + ": " + (v || "-");
      if (el.textContent !== text) el.textContent = text;
    });
  }

  /* Д30. «Качество обработки»: нарушения по каждой стране заявки */
  var QUALITY = { nocontact: "Закрыта без контакта", fewtries: "«Не выходит на связь» при малом числе попыток", idle: "Без действий слишком долго" };
  function flags(ent) {
    var seed = window.HBLIVE_DATA.seed, out = [], own = seed[ent];
    Object.keys(seed).filter(function (k) { return k === ent || (own && own.kind === "request" && seed[k].parent === ent); }).forEach(function (k) {
      String(g(k, "qflags") || "").split(",").filter(function (x) { return QUALITY[x]; }).forEach(function (x) { out.push({ id: x, land: g(k, "country").split(",")[0] }); });
    });
    return out;
  }

  function orcNotes(row, ent) {
    var cell = row.querySelector(':scope > .hbct__c[data-label="Шаблон и текст"]');
    if (!cell || cell.querySelector("[data-zl-ch]")) return;
    var add = function (cls, text) { cell.insertBefore(frag('<span class="' + cls + '" data-zl-ch>' + text + "</span>"), cell.firstChild); };
    if (ent === "orc:t8") { add("hbct__l2 zl-late", "Устаревшая задача: собрана 3 дня назад, на одобрении не висит"); row.setAttribute("data-zl-stale", ""); }
    add("hbct__l2", "Уйдёт с: " + (ent === "orc:t4" ? "Telegram Housebook" : "Housebook Global, +44 20 0000 0000"));
  }
  /* в строке списка одно значение на строку, служебные коды не показываются */
  var CODE = /(^|\s)(-|(ld|cl|rq|co|pr|tg|wa|lead)_[0-9a-z]+|PO-\d+)\s*·\s*/g;
  function oneValue(row) {
    all(":scope > .hbct__c .hbct__l1, :scope > .hbct__c .hbct__l2", row).forEach(function (el) {
      if (el.closest('[data-label="Шаблон и текст"], [data-label="Комментарий"]')) return;
      var w = document.createTreeWalker(el, 4, null), n;
      while ((n = w.nextNode())) { var clean = n.nodeValue.replace(CODE, "$1"); if (clean !== n.nodeValue) n.nodeValue = clean; }
      if (!el.children.length && el.textContent.indexOf(" · ") >= 0) {
        var html = el.textContent.split(" · ").map(esc).join("<br>");
        el.innerHTML = html;
      }
    });
    if (!row.closest("#unc-list, #unc-done, #unc-done-live")) return;
    /* email переносится только перед «@» */
    var mail = row.querySelector(':scope > .hbct__c[data-label="Email"] .hbct__l1');
    if (mail && !mail.children.length && mail.textContent.indexOf("@") > 0) mail.innerHTML = esc(mail.textContent).replace("@", "<wbr>@");
    /* телефон стоит своей колонкой */
    all(':scope > .hbct__c[data-label="Клиент"] > .hbct__l2', row).forEach(function (x) { if (!x.hidden) x.hidden = true; });
  }
  /* п. 17: по нажатию на телефон в строке списка меню «Написать» / «Скопировать» (в таблицах «как на проде» телефон обычным текстом) */
  var telSeq = 0;
  function phoneMenu(row, td) {
    var cell = td || row.querySelector(':scope > .hbct__c[data-label="Клиент"], :scope > .hbct__c[data-label="Заявка, тип"], :scope > .hbct__c[data-label="Контакт"]');
    if (!cell || cell.querySelector(".zl-tel")) return;
    var w = document.createTreeWalker(cell, 4, null), node, m;
    while ((node = w.nextNode())) if (!node.parentElement.closest("button") && !(node.parentElement.closest("[hidden]") && cell.contains(node.parentElement.closest("[hidden]"))) && (m = /\+\d[\d\s()*-]{7,}\d/.exec(node.nodeValue))) break;
    if (!node) return;
    var tel = m[0], id = "zl-tel-" + (++telSeq), rest = node.splitText(m.index);
    rest.nodeValue = rest.nodeValue.slice(tel.length);
    /* сам номер остаётся в тексте строки для поиска и читается один раз: видимая копия на кнопке */
    node.parentNode.insertBefore(frag('<span class="hbmenu zl-tel"><span class="sr-only" aria-hidden="true">' + tel + '</span><button type="button" class="hbval" aria-haspopup="menu" aria-label="Телефон ' + tel + ': написать или скопировать" popovertarget="' + id + '"><span>' + tel + '</span></button>' +
      '<span id="' + id + '" class="hbmenu__l" role="menu" popover="auto"><button type="button" class="hbmenu__i" role="menuitem" data-zl-write>Написать</button><button type="button" class="hbmenu__i" role="menuitem" data-zl-copy="' + tel + '" data-act="toast:Телефон скопирован">Скопировать</button></span></span>'), rest);
  }
  /* ---------- отбор по статусу: плитки над списком и первый фильтр ряда, одно состояние ---------- */
  var chosen = "";
  var ownTiles = !document.querySelector("hb-stat-filters");
  function zt() { return all(".hbct").filter(function (t) { return TABLES.test(t.id); }); }
  function zrows() { return [].concat.apply([], zt().map(rowsOf)); }
  function shownTables() { return zt().filter(function (t) { return t.getClientRects().length; }); }
  function rowsOf(t) { return all(":scope > .hbct__row", t); }
  function mainList() { return zt().filter(function (t) { return PROD.test(t.id); })[0] || shownTables()[0] || zt()[0]; }
  function passes(r) { return !r.matches("[hidden],.is-live-off,.is-live-flt,.is-live-qf,.is-zl-pick,[data-live-hide],.hbct__row--foreign"); }
  /* «Медиапартнёры» и «Партнёры», как на проде: сначала выбор, потом его заявки. Ссылка с отбором открывает список сразу */
  var PICKS = {
    "media-list": { label: "Медиапартнёр", hint: "Выберите медиапартнёра: появятся его заявки.", of: function (e) { return g(e, "provider"); },
      list: function () { return [["Tavrel Media", "Tavrel Media"], ["Orbit Media", "Orbit Media"], ["Google Ads", "Google Ads"], ["Яндекс Директ", "Яндекс Директ"]]; } },
    "closer-list": { label: "Партнёр", hint: "Выберите локального партнёра: появятся его заявки.", of: function (e) { return g(e, "partner"); },
      list: function () { var S = window.HBLIVE_DATA.seed; return Object.keys(S).filter(function (k) { return /^partner:/.test(k) && S[k].name; }).map(function (k) { return [k, S[k].name]; }).sort(function (a, b) { return a[1].localeCompare(b[1]); }); } }
  };
  var picked = "", linked = /[?&](f|fl|card|open|t)=/.test(location.search);
  function picker() {
    var main = mainList(), def = main && PICKS[main.id];
    if (!def || document.querySelector("[data-zl-pick]")) return def;
    var bar = document.querySelector('.hblbar[data-for="' + main.id + '"]') || all(".hblbar")[0];
    if (!bar) return def;
    var box = document.createElement("div"); box.setAttribute("data-zl-pick", ""); box.className = "stack stack--s";
    box.appendChild(frag('<hb-select label="' + def.label + '" placeholder="Выберите ' + (def.label === "Партнёр" ? "партнёра" : "медиапартнёра") + '" search="on">' + def.list().map(function (x) { return option(x[0], x[1], false); }).join("") + "</hb-select>"));
    box.appendChild(frag('<hb-notice data-zl-hint icon="info">' + def.hint + "</hb-notice>"));
    bar.parentElement.insertBefore(box, bar);
    box.addEventListener("hb-change", function () { picked = window.HB.selectValue(box.querySelector(".cs")) || ""; paint(); });
    return def;
  }
  function waiting(def) {
    var wait = !!def && !picked && !linked, box = document.querySelector("[data-zl-pick]");
    if (!box) return;
    box.parentElement.classList.toggle("zl-pick-wait", wait);
    var hint = box.querySelector("[data-zl-hint]"); if (hint && hint.hidden === wait) hint.hidden = !wait;
    all("[data-zl-after-pick]").forEach(function (x) { if (x.hidden !== wait) x.hidden = wait; });
  }
  var lastSig = "";
  function statuses() {
    var n = {}, total = 0, t = mainList();
    var rows = t ? rowsOf(t).filter(passes) : [];
    rows.forEach(function (r) { var s = statusText(r); total++; if (s && s !== "-") n[s] = (n[s] || 0) + 1; });
    var names = Object.keys(n).sort(function (a, b) { var i = ORDER.indexOf(a), j = ORDER.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || a.localeCompare(b, "ru"); });
    return { n: n, names: names, total: total, id: t ? t.id : "" };
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }
  function option(v, label, on) { return '<hb-option value="' + esc(v) + '"' + (on ? " selected" : "") + ">" + esc(label) + "</hb-option>"; }
  function controls() {
    var s = statuses(), sig = s.id + "|" + s.total + "|" + s.names.map(function (k) { return k + s.n[k]; }).join() + "|" + chosen;
    if (sig === lastSig) return;
    lastSig = sig;
    var t = document.getElementById(s.id);
    if (!t || PROD.test(s.id)) return;
    var anchor = document.querySelector('.hblbar[data-for="' + s.id + '"]') || all(".hblbar")[0] || t.parentElement;
    var names = s.names.slice(); if (chosen && names.indexOf(chosen) < 0) names.push(chosen);
    all("[data-zl-tiles],[data-zl-filter]").forEach(function (x) { x.remove(); });
    if (ownTiles) {
      var list = ['<hb-option value="" count="' + s.total + '"' + (chosen ? "" : " selected") + ">Все</hb-option>"].concat(names.map(function (k) { return '<hb-option value="' + esc(k) + '" count="' + (s.n[k] || 0) + '"' + (chosen === k ? " selected" : "") + ">" + esc(k) + "</hb-option>"; }));
      var wrap = document.createElement("div"); wrap.setAttribute("data-zl-tiles", ""); wrap.appendChild(frag('<hb-stat-filters label="Показатели">' + list.join("") + "</hb-stat-filters>"));
      anchor.parentElement.insertBefore(wrap, anchor);
    }
    var bar = document.querySelector(".hblbar__filters, .hblbar__row") || anchor;
    var at = bar.querySelector(".cs"); while (at && at.parentElement !== bar) at = at.parentElement;
    function add(html) {
      var sel = document.createElement("div");
      sel.setAttribute("data-zl-filter", "");
      sel.appendChild(frag(html));
      if (at) bar.insertBefore(sel, at); else anchor.parentElement.insertBefore(sel, anchor);
    }
    add('<hb-select aria-label="Статус" small>' + option("", "Статус: все", !chosen) + names.map(function (k) { return option(k, k, chosen === k); }).join("") + "</hb-select>");
    if (s.id === "orc-list") add('<hb-select aria-label="Лента" small>' + option("act", "Требует действий", feed === "act") + option("all", "Вся лента", feed === "all") + "</hb-select>");
  }
  function lostMark(r, e, lost) {
    var cell = r.querySelector(':scope > .hbct__c[data-label="Статус"]'), mark = cell && cell.querySelector("[data-zl-lost]");
    if (!cell) return;
    cell.classList.toggle("is-zl-lost", lost);
    if (lost && !mark) {
      cell.insertAdjacentHTML("beforeend", '<span class="admapp__stack" data-zl-lost><span class="badge badge--err">Потеря</span><span class="hbct__l2">' + (g(e, "lostHow") === "refused" ? "Отказался" : "Не принял за срок") + "</span></span>");
    } else if (!lost && mark) mark.remove();
  }
  function filter() {
    var main = mainList(), id = main ? main.id : "";
    var screen = main && main.closest(".stack");
    var units = zrows();
    if (screen && PROD.test(id)) units = units.concat(all("[data-ent]:not(.hbct__row)", screen).filter(function (x) { return !x.closest("dialog") && !x.parentElement.closest(".hbct__row") && /^(req|app|prj):/.test(x.getAttribute("data-ent")); }));
    var pick = picker(); waiting(pick);
    units.forEach(function (r) {
      var e = r.getAttribute("data-ent") || "";
      /* у партнёра в списке и заявки, которые у него забрали (не принял за срок, отказался): со статусом «Потеря» */
      var lost = !!picked && !!e && id === "closer-list" && g(e, "lostBy") === picked;
      if (id === "closer-list") lostMark(r, e, lost);
      var other = !!pick && !!picked && !!e && !lost && pick.of(e).indexOf(picked) < 0;
      if (r.classList.contains("is-zl-pick") !== other) r.classList.toggle("is-zl-pick", other);
      var off = (feed === "act" && id === "orc-list" && r.hasAttribute("data-zl-stale")) || (feed === "act" && chosen !== "Выполнено" && id === "orc-list" && r.classList.contains("hbct__row") && !/^(Ждёт одобрения|Заблокировано|Клиент ответил)$/.test(statusText(r))) || (!!chosen && r.classList.contains("hbct__row") && statusText(r) !== chosen) || other;
      if (r.classList.contains("is-zl-off") !== off) r.classList.toggle("is-zl-off", off);
    });
  }
  /* у выбранного партнёра в списке ничего нет: вместо пустой шапки таблицы пустое состояние; подвал считает только его строки */
  function pickEmpty() {
    if (!document.querySelector("[data-zl-pick]")) return;
    zt().forEach(function (t) {
      var none = !!picked && !rowsOf(t).some(function (r) { return !r.matches("[hidden],.is-live-off,.is-live-flt,.is-live-qf,.is-zl-off,.is-zl-pick"); });
      if (t.classList.contains("is-zl-void") !== none) t.classList.toggle("is-zl-void", none);
      var note = t.previousElementSibling;
      if (note && !note.hasAttribute("data-zl-void")) note = null;
      /* пустоту от поиска и фильтров объясняет своё состояние с кнопкой сброса: второе не нужно */
      var flt = !!document.querySelector("[data-live-empty]:not([hidden])");
      if (flt && note) { note.remove(); note = null; }
      if (none && !note && !flt) {
        var box = document.createElement("div");
        box.setAttribute("data-zl-void", "");
        box.appendChild(frag('<hb-empty kind="filtered" icon="search-x" title="' + "Ничего не найдено" + '" compact><p>Выберите другого партнёра или сбросьте фильтры.</p></hb-empty>'));
        t.parentElement.insertBefore(box, t);
      }
      if (!none && note) note.remove();
      all('[data-foot-auto*="' + t.id + '"]').forEach(function (f) { if (f.hidden !== none) f.hidden = none; });
    });
  }
  var timer = 0;
  function paint() {
    if (!window.HBLive) return;
    zrows().forEach(paintRow);
    filter();
    pickEmpty();
    if (window.HBLive.foot) window.HBLive.foot();
    moreOnPage();
    board(); treeWords(); emptyWords(); showInRow(); tileNotes();
    controls();
  }
  /* «ещё N на странице»: другие заявки того же клиента среди видимых строк */
  function moreOnPage() {
    zt().forEach(function (t) {
      var by = {}, rows = all(":scope > .hbct__row", t).filter(passes).filter(function (r) { return !r.classList.contains("is-zl-off"); });
      var who = function (r) { var c = g(r.getAttribute("data-ent"), "client"); return /^client:/.test(c) ? c : ""; };
      rows.forEach(function (r) { var c = who(r); if (c) by[c] = (by[c] || 0) + 1; });
      all(":scope > .hbct__row", t).forEach(function (r) { var c = who(r); set(r, "more", c && by[c] > 1 ? "ещё " + (by[c] - 1) + " на странице" : ""); });
    });
  }
  /* «Показать в строке»: раскрывает кнопки-поля, включённое поле дописывается в строки. Только в виде «Список» и в «Сортировке» */
  /* полные подписи плиток «Сортировки», как на проде: кит прячет длинные в подсказку */
  function tileNotes() {
    all('.stat[data-l-filter^="sorting-list|"][title]').forEach(function (b) {
      if (!b.querySelector("small")) b.appendChild(frag("<small>" + esc(b.getAttribute("title")) + "</small>"));
    });
  }
  function showInRow() {
    zt().forEach(function (t) {
      var defs = FIELDS[t.id];
      if (!defs || document.querySelector('[data-zl-fields="' + t.id + '"]')) return;
      var box = frag('<div data-zl-fields="' + t.id + '"></div>');
      box.appendChild(frag('<hb-disclose summary="Показать в строке"><div class="fpills" role="group" aria-label="Поля строки">' + defs.map(function (f) { return '<button type="button" class="pill" aria-pressed="false" data-hb-proxy data-zl-field="' + f[0] + '">' + f[1] + "</button>"; }).join("") + "</div></hb-disclose>"));
      t.parentElement.insertBefore(box, t);
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-zl-field]");
    if (!b) return;
    e.stopPropagation(); /* кнопка-поле не подраздел: общий переключатель .fpills здесь не участвует */
    var id = b.closest("[data-zl-fields]").getAttribute("data-zl-fields"), key = b.getAttribute("data-zl-field"), on = extra[id] || (extra[id] = []), i = on.indexOf(key);
    if (i < 0) on.push(key); else on.splice(i, 1);
    b.setAttribute("aria-pressed", String(i < 0));
    paint();
  }, true);
  /* «Доска»: колонки статусов живой админки, карточка на заявку. Строится из строк списка, поэтому фильтры действуют и на неё */
  var COLS = ["Новая", "В квалификации", "Передана", "В работе", "Потенциальная покупка", "Отложена", "Покупка", "Потеря"];
  var STAGES = ["Новая", "В квалификации", "Подбор", "Показ", "Бронь", "Договор", "Покупка", "Отложена", "Без этапа", "Потеря"];
  var STAGEOF = { "new": "Новая", qualification: "В квалификации", selection: "Подбор", showing: "Показ", booking: "Бронь", deal: "Договор", won: "Покупка", paused: "Отложена", deferred: "Отложена", lost: "Потеря", spam: "Потеря" };
  function board() {
    var box = document.querySelector("hb-list-screen .board, section .board, .kab__page .board");
    var t = mainList();
    if (!box || !t || !/^(b2c|b2b|media|closer)-list$/.test(t.id)) return;
    var stages = t.id === "closer-list", names = stages ? STAGES : COLS, by = {};
    var shown = all(":scope > .hbct__row", t).filter(function (r) { return passes(r) && !r.classList.contains("is-zl-off") && (stages || !r.hasAttribute("data-zl-child")); });
    var kidsOf = function (R) { var seed = window.HBLIVE_DATA.seed; return Object.keys(seed).filter(function (k) { return seed[k].parent === R && g(k, "exists") !== "0"; }); };
    shown.forEach(function (r) {
      var e = r.getAttribute("data-ent"), R = request(e) || e, word = stages ? STAGEOF[g(R, "status")] || "Без этапа" : (r.querySelector('[data-label="Статус"] .badge') || r).textContent.trim();
      if (word === "Неразобранная") word = "Новая";
      var client = g(R, "client"), name = /^client:/.test(client) ? g(client, "name") : (r.querySelector('[data-label="Клиент"] .hbct__l1') || r).textContent.trim();
      var lands = kidsOf(R).map(function (k) { var p = g(k, "partner"); return [g(k, "country").split(",")[0], /^partner:/.test(p) ? g(p, "closer") || g(p, "name") : ""].filter(val).join(" · "); });
      var mode = { "text-ai": "Текст AI", "voice-ai": "Голос AI", staff: "Сотрудник" }[g(R, "mode")], cat = CAT[g(R, "cat")] || g(R, "cat"), kind = KIND[g(R, "kind")] || "Request";
      var agent = /^agent:/.test(g(R, "sourcer")) ? g(g(R, "sourcer"), "name") : val(g(R, "sourcerName"));
      /* строки, как metaLines прода: у заявки агента источник, форма и реклама пустые, стоит только агент */
      var paid = function (x) { return val(x) && x !== "не рекламная заявка"; };
      var meta = (agent ? [[agent, val(g(R, "sourcerCo"))].filter(Boolean).join(", ")] : [[cat, g(R, "source")].filter(val).join(" · "), val(g(R, "form")), [g(R, "provider"), g(R, "platform")].filter(paid).join(" · ")]).filter(Boolean);
      var tag = function (x) { return '<span class="badge badge--muted badge--txt">' + esc(x) + "</span>"; };
      (by[word] = by[word] || []).push('<article class="panel panel--s" tabindex="0" data-hb-row data-zl-card="' + esc(e) + '" data-act="' + esc((/open:[\w-]+/.exec(r.getAttribute("data-act") || "") || ["open:card-req"])[0]) + '" data-card-row="' + esc(r.getAttribute("data-card-row") || e) + '"><b class="zl-name">' + esc(name) + '</b><span class="note" data-raw>' + esc((g(R, "hb") || g(R, "number") || e.split(":")[1]) + " · " + String(g(R, "created")).replace(/\.\d{4}/, "")) + "</span>" +
        '<p class="row--gap">' + tag(kind) + (mode ? tag(mode) : "") + "</p>" + meta.map(function (x) { return '<span class="note">' + esc(x) + "</span>"; }).join("") +
        lands.map(function (x) { return '<span class="note zl-place"><svg class="ic ic--16" aria-hidden="true"><use href="#i-map-pin"></use></svg> ' + esc(x) + "</span>"; }).join("") + "</article>");
    });
    var html = names.filter(function (n) { return by[n] || !/^(Отложена|Без этапа)$/.test(n); }).map(function (n) {
      var list = by[n] || [];
      return '<div class="board__col"><p class="board__h"><span>' + n + '</span><span class="badge badge--n badge--muted">' + list.length + "</span></p>" + list.join("") + "</div>";
    }).join("");
    if (box.__zl === html) return;
    box.__zl = html; box.innerHTML = html;
  }
  /* дерево: названия живой админки для партнёра, этап второй строкой не показывается */
  function treeWords() {
    all(".zk-page .note").forEach(function (x) { if (x.textContent === "Локальный партнёр:" || x.textContent === "Локальный партнёр") x.textContent = x.textContent.replace("Локальный партнёр", "Менеджер партнёра"); });
  }
  /* пустые состояния словами живой админки; в «Сортировке» поиск предлагает холодную базу */
  function emptyWords() {
    var put = function (el, text) { if (el && el.textContent !== text) el.textContent = text; };
    all("[data-live-empty], [data-hb-empty-for]").forEach(function (box) {
      var btn = box.querySelector("[data-hb-emptyreset]"), note = all("p", box).filter(function (x) { return /Измените|Сбросьте|Холодная база ищется/.test(x.textContent); })[0];
      if (!btn || !note) return;
      var q = document.querySelector('input[data-l-q="sorting-list"]'), sort = !!q && !!q.value.trim();
      put(btn, "Сбросить фильтры");
      put(note, sort ? "В Сортировке нет. Холодная база ищется отдельно." : "Сбросьте фильтры или измените поиск.");
      var cold = box.querySelector("[data-zl-findcold]");
      if (sort && !cold) btn.insertAdjacentHTML("afterend", '<a class="btn btn--s" data-zl-findcold href="13-zayavki-b2b-cold.html">Искать в холодной базе</a>');
      if (!sort && cold) cold.remove();
      else if (cold) cold.setAttribute("href", "13-zayavki-b2b-cold.html?q=" + encodeURIComponent(q.value.trim()));
    });
  }
  document.addEventListener("input", function (e) { if (e.target.type === "search") setTimeout(emptyWords, 400); });
  document.addEventListener("click", function () { setTimeout(emptyWords, 300); });
  /* поиск, переданный из «Сортировки» */
  document.addEventListener("hb-live-ready", function () {
    var m = /[?&]q=([^&]*)/.exec(location.search);
    if (m) setTimeout(function () { var i = document.querySelector("input[data-l-q]"); if (i) { i.value = decodeURIComponent(m[1]); i.dispatchEvent(new Event("input", { bubbles: true })); } }, 600);
  });
  /* на телефоне, как на проде: строки-карточки без переключателя вида */
  document.addEventListener("hb-live-ready", function () {
    if (innerWidth >= 768) return;
    setTimeout(function () {
      if (!document.querySelector("#b2c-list, #b2b-list, #media-list, #closer-list")) return;
      var b = all(".admapp__bar .seg button, .hblbar .seg button").filter(function (x) { return x.textContent.trim() === "Список"; })[0];
      if (!b) return;
      b.click();
      b.closest(".seg").classList.add("zl-phone-seg");
    }, 300);
  });
  function soon() { clearTimeout(timer); timer = setTimeout(paint, 120); }
  function choose(v) { chosen = v; lastSig = ""; paint(); }
  /* оркестратор: колонки перестраиваются без остановки, и отложенная перерисовка не доходит; после действия красим строки сразу */
  document.addEventListener("hb-live-applied", function () { if (document.getElementById("orc-list")) setTimeout(paint, 50); });
  /* из карточки заявки: список открывается на переданной задаче */
  window.addEventListener("load", function () {
    var m = /[?&]zadacha=(n\d)/.exec(location.search);
    if (m) setTimeout(function () { var r = document.querySelector('#orc-list [data-ent="orc:' + m[1] + '"]'); if (r) r.scrollIntoView({ block: "center" }); }, 900);
  });
  var css = document.createElement("style");
  css.textContent = "#unc-list [data-label=\"Дата\"] .hbct__l1{white-space:nowrap}@media (max-width:767px){.zl-phone-seg{display:none!important}}.zk-page [data-stage],.hbct__row [data-stage]:empty{display:none!important}#sorting-list [data-stage],#b2c-list [data-stage],#b2b-list [data-stage],#media-list [data-stage],#sorting-list [data-zl-late],#b2c-list [data-zl-late],#b2b-list [data-zl-late],#media-list [data-zl-late],#cold-list [data-zl-late],#unc-list [data-zl-late],#closer-list [data-zl-late],#closer-list [data-stage],body[data-section=zayavki] [data-cols-order]{display:none!important}.zl-pick-wait>.hblbar,.zl-pick-wait>.hblbar~*,.zl-pick-wait>.admapp__bar{display:none!important}.hbct__acts>.zl-no,.hbct__acts>.zl-no+*:empty{display:none!important}.is-zl-off,.is-zl-pick,.hbct.is-zl-void,#b2b-list>.hbct__row.is-live-dim,#b2c-list>.hbct__row.is-live-dim,#media-list>.hbct__row.is-live-dim{display:none!important}.zl-late{color:var(--hb-danger,#b3261e)}[data-zl-tiles] .stat small{display:block!important}@media (max-width:600px){.mockbar{flex-wrap:nowrap!important;overflow-x:auto}.mockbar>*{flex:none;white-space:nowrap}.phead__row>:not(:first-child):has(>.btn){flex-wrap:nowrap!important;overflow-x:auto;justify-content:flex-start!important;max-width:100%;width:100%;min-width:0}.phead__row{display:grid!important;grid-template-columns:minmax(0,1fr)!important}.phead__row>*{min-width:0;max-width:100%}.kab__page>*,.phead,.phead>.wrap{min-width:0}.phead__row>:not(:first-child):has(>.btn)>*{flex:none}.hbct__row>.hbct__c:is([data-label=\"Источник\"],[data-label=\"Этап и страна\"],[data-label=\"Партнёр\"],[data-label^=\"Тип,\"],[data-label=\"Email\"],[data-label=\"Телефон\"],[data-label=\"Режим связи\"]){order:2}.hbct__row>.hbct__acts{order:3}}";
  document.head.appendChild(css);
  document.addEventListener("hb-live-ready", function () {
    soon(); setTimeout(paint, 700);
    new MutationObserver(soon).observe(document.querySelector(".kab__page") || document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "hidden", "data-live-hide"] });
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var more = t.closest("[data-zl-more]");
    if (more) {
      e.preventDefault(); e.stopPropagation();
      var row = more.closest(".hbct__row"), cell = row && row.querySelector(':scope > .hbct__c[data-label="Этап и страна"], :scope > .hbct__c[data-label="Тип"]');
      if (cell) cell.click(); else if (row) row.click();
      return;
    }
    var write = t.closest("[data-zl-write]"), copyTel = t.closest("[data-zl-copy]");
    if (copyTel && navigator.clipboard) navigator.clipboard.writeText(copyTel.getAttribute("data-zl-copy")).catch(function () {});
    if (write) {
      e.preventDefault(); e.stopPropagation();
      var menu = write.closest("[popover]"); if (menu && menu.hidePopover) menu.hidePopover();
      var line0 = write.closest(".hbct__row");
      if (!line0) { var first0 = write.closest("tr").nextElementSibling.querySelector("[data-card]"); first0.click(); return; }
      var at0 = line0.querySelector(':scope > .hbct__c[data-label="Этап и страна"]');
      var open0 = all(".hbct__acts button", line0).filter(function (x) { return x.textContent.trim() === "Подробнее"; })[0];
      (open0 || at0 || line0).click();
      return;
    }
    var more = t.closest("[data-zl-more]");
    if (more) {
      e.preventDefault(); e.stopPropagation();
      var row = more.closest(".hbct__row"), cell = row && row.querySelector(':scope > .hbct__c[data-label="Этап и страна"], :scope > .hbct__c[data-label="Тип"]');
      if (cell) cell.click(); else if (row) row.click();
      return;
    }
    var box = t.closest("[data-zl-tiles] button");
    if (box) {
      var lab = box.querySelector(".stat__l, .statf__l, .kpi__l, span"), name = lab ? lab.textContent.trim() : "";
      choose(name === "Все" || name === chosen ? "" : name); return;
    }
    var opt = t.closest("[data-zl-filter] .cs__opt");
    if (!opt) return;
    var v = opt.getAttribute("data-value") || "";
    var which = opt.closest("[data-zl-filter]");
    if (which.querySelector('[aria-label="Лента"]')) { feed = v; lastSig = ""; paint(); }
    else choose(v);
  }, true);
})();
/* «Сортировка»: по умолчанию новые сверху, как на сайте; после щелчка по шапке порядок выбирает человек */
(function () {
  function newest() {
    var t = document.getElementById("sorting-list"), L = window.HBLive;
    if (!t || !L) return;
    var at = function (r) { return String(L.get(r.getAttribute("data-ent"), "created") || "").replace(/^(\d\d)\.(\d\d)\.(\d{4})/, "$3-$2-$1"); };
    var rows = Array.prototype.filter.call(t.querySelectorAll(".hbct__row"), function (r) { return r.parentNode === t; });
    var want = rows.slice().sort(function (a, b) { return at(b).localeCompare(at(a)); });
    if (want.some(function (r, i) { return r !== rows[i]; })) want.forEach(function (r) { t.appendChild(r); });
  }
  document.addEventListener("hb-live-ready", function () { setTimeout(newest, 0); });
  document.addEventListener("hb-live-applied", newest);
})();
