/* Списки заявок (07-16, 92), вид «Список»: один набор колонок по умолчанию (HBR-500, ТЗ BIT-145 раздел 2),
   плитки и фильтр статуса, сортировка по статусу, кнопка «Подробнее». Подключается ПЕРЕД hb.js: переставляет колонки
   в разметке, пока компоненты кита её не нарисовали; значения заполняет из данных демо после live.js. */
(function () {
  "use strict";
  var TABLES = /^(sorting-list|unc-list|unc-done|unc-done-live|needs-list|spam-list|b2c-list|b2b-list|cold-list|cl-list|media-list|closer-list|closer-list-ro|closer-lost|orc-list|sub-[a-z]+-tbl)$/;
  /* старые колонки, чьё содержимое теперь в общих: убираются */
  var DROP = /^(src|source|origin|chan|form|ls|country|place|type|partner|id|application|parent)$/;
  /* свои колонки страницы, без которых на ней нечего делать или которых требует ТЗ: остаются включёнными */
  var KEEP = {
    "unc-list": ["phone", "email", "mode", "owner"], "unc-done": ["email", "mode", "utm", "camp", "cont", "owner"], "unc-done-live": ["email", "mode", "utm", "camp", "cont", "owner"],
    "cold-list": ["who", "comment"], "needs-list": ["reason"], "spam-list": ["reasons"], "orc-list": ["msg"], "media-list": ["adp", "adpl"], "b2b-list": ["sourcer", "quality"], "closer-lost": ["reason"], "sub-platform-tbl": ["sourcer"], "sub-needs-tbl": ["why"]
  };
  var ORDER = ["Ждёт разбора", "Неразобранная", "Новая", "Новый", "Не взята", "Установление контакта", "Контакт", "Квалификация", "В квалификации", "В работе", "Обзванивают", "Дозвонились", "Подбор", "Показ", "Показы", "Бронь", "Договор", "Договор SPA", "Передана дальше", "Покупка закрыта", "Обработана", "Пауза", "Отложили покупку", "Отказ", "Потеряна", "Потеря", "Спам"];
  var CAT = { "Messengers": "Мессенджеры", "Social Media": "Соцсети", "Platform": "Платформа", "Landing Pages": "Лендинги" };
  var KIND = { request: "Request", country: "Country Selection", project: "Project" };
  var COLD = [["cl_8f31k2", "Аркадий Лебедев", "+971 50 000 01 12"], ["cl_bd0c93", "Бауыржан Нурпеисов", "+7 700 000 01 12"], ["cl_b078e3", "Виталий Сидоров", "+971 55 000 00 13"], ["cl_53d0f0", "Глеб Ковалёв", "+971 50 000 00 14"],
    ["cl_712069", "Даниил Беляев", "+7 701 000 01 15"], ["cl_b4ff9f", "Ефим Панин", "+7 702 000 00 16"], ["cl_1b4c40", "Ждан Тимофеев", "+971 52 000 00 17"], ["cl_498daf", "Зиновий Назаров", "+7 705 000 00 18"]];
  var cold = false;
  var NARROW = { app: "104px", source: "128px", stage: "128px", partner: "92px", status: "128px", quality: "120px", sourcer: "130px" };
  var MODE = { "text-ai": "Text AI", "voice-ai": "Voice AI", staff: "Live Manager" };

  function all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function kids(el, tag) { return Array.prototype.filter.call(el.children, function (x) { return x.localName === tag; }); }
  function frag(html) { var t = document.createElement("template"); t.innerHTML = html; return t.content.firstElementChild; }
  function line(cls, key) { return '<span class="' + cls + '" data-zl="' + key + '"></span>'; }
  var NEW = {
    app: ["Заявка", "128px", line("hbct__l1", "num") + line("hbct__l2", "date") + line("hbct__l2", "bx")],
    source: ["Источник", "minmax(140px, 1fr)", line("hbct__l1", "cat") + line("hbct__l2", "lead") + line("hbct__l2", "form") + '<span class="hbct__l2"><span class="badge badge--muted" data-zl="ts"></span></span>'],
    stage: ["Этап и страна", "136px", line("hbct__l1", "kind") + line("hbct__l2", "land")],
    partner: ["Партнёр", "110px", line("hbct__l1", "partner")],
    status: ["Статус", "150px", line("hbct__l1", "st")],
    adp: ["Ad Provider", "170px", line("hbct__l1", "adp")],
    adpl: ["Ad Platform", "170px", line("hbct__l1", "adpl")],
    sourcer: ["Агент", "170px", line("hbct__l1", "agent") + line("hbct__l2", "agco")],
    utm: ["UTM", "200px", line("hbct__l1", "utm")],
    mode: ["Режим связи", "140px", line("hbct__l1", "mode")],
    quality: ["Качество обработки", "210px", '<span class="admapp__stack" data-zl="quality"></span>'],
    comment: ["Комментарий", "170px", line("hbct__l1", "comment")],
    up: ["Родительская заявка", "150px", line("hbct__l1", "up")],
    children: ["Дочерние заявки", "200px", '<span class="hbct__l1" data-zl="kids"></span>']
  };
  function col(key, def) { return frag('<hb-col key="' + key + '" label="' + def[0] + '" width="' + def[1] + '" sortable></hb-col>'); }

  /* кнопки переписки в строке, как в живой админке: B2C «Открыть чат», B2B «Написать» */
  var CHAT = {
    "b2c-list": '<button slot="actions" type="button" class="btn btn--s" data-roles="admin rpo mpo mi" data-act="open:card-req">Открыть чат</button>',
    "b2b-list": '<button slot="actions" type="button" class="btn btn--s" data-roles="admin rpo mpo mi" data-open="chat-agent">Написать</button>'
  };
  function partners(t, cols, keys) {
    var order = ["id", "place", "status", "src", "parent", "partner", "date"];
    order = order.filter(function (k) { return keys.indexOf(k) >= 0; }).concat(keys.filter(function (k) { return !/^(client|type)$/.test(k) && order.indexOf(k) < 0; }));
    var on = /^(id|place|status|src|parent|partner)$/;
    var label = { id: "Заявка", place: "Тип, страна, проект", parent: "Родитель", partner: "Closer" };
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
      /* тип стоит над страной: ячейка заявки ниже, на 1440x900 видно четыре строки */
      var tp = cells[keys.indexOf("type")], pl = cells[keys.indexOf("place")];
      if (tp && pl) { while (tp.lastChild) pl.insertBefore(tp.lastChild, pl.firstChild); }
      var row = order.map(function (k) { return cells[keys.indexOf(k)] || frag("<hb-cell></hb-cell>"); });
      cells.forEach(function (c) { c.remove(); });
      ref = r.firstElementChild;
      row.forEach(function (c) { r.insertBefore(c, ref); });
      if (r.hasAttribute("data-card-row")) {
        var menu = kids(r, "hb-menu")[0] || null;
        r.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s" data-roles="admin rpo mpo" data-open="closer-bulk">Переназначить</button>'), menu);
      }
    });
    var newCols = order.map(function (k) {
      var c = cols[keys.indexOf(k)];
      if (on.test(k)) { c.removeAttribute("data-off"); c.removeAttribute("data-narrow-off"); } else c.setAttribute("data-off", "");
      c.setAttribute("sortable", ""); if (label[k]) c.setAttribute("label", label[k]);
      if (k === "id") c.setAttribute("primary", "");
      return c;
    });
    cols.forEach(function (c) { c.remove(); });
    var first = t.firstElementChild;
    newCols.forEach(function (c) { t.insertBefore(c, first); });
  }
  function rebuild(t) {
    var cols = kids(t, "hb-col");
    /* свой «Этап партнёра» под ключом stage не занимает место общего «Этап и страна» */
    cols.forEach(function (c) { if (c.getAttribute("key") === "stage" && c.getAttribute("label") !== "Этап и страна") c.setAttribute("key", "pstage"); });
    var keys = cols.map(function (c) { return c.getAttribute("key"); });
    /* «Партнёры»: состав и порядок колонок живой админки и рисунка Ирины, у строки «Переназначить» */
    if (/^closer-list/.test(t.id)) return partners(t, cols, keys);
    var keep = KEEP[t.id] || [];
    var client = keys.filter(function (k) { return /^(client|name)$/.test(k); })[0] || keys[1] || keys[0];
    var status = keys.filter(function (k) { return /^(status|statusMode|state|outcome)$/.test(k); })[0];
    var has = function (label) { return cols.some(function (c) { return c.getAttribute("label") === label; }); };
    var head = /^unc-/.test(t.id) ? ["app", client, "phone", "email", "mode", "source", status || "status", "owner"] : ["app", client, "source", "stage", "partner", status || "status"];
    head = head.filter(function (k) { return keys.indexOf(k) >= 0 || NEW[k]; });
    var own = keys.filter(function (k) { return head.indexOf(k) < 0 && !DROP.test(k); });
    var extra = ["adp", "adpl", "sourcer", "utm", "mode", "up", "children"].concat(t.id === "b2b-list" ? ["quality"] : []).concat(t.id === "cold-list" ? ["comment"] : []).filter(function (k) {
      return keys.indexOf(k) < 0 && !has(NEW[k][0]) && !(k === "adp" && has("Медиапартнёр") && t.id !== "media-list") && !(k === "children" && has("Дочерние"));
    });
    if (t.id === "media-list") { own = own.filter(function (k) { return k !== "adProvider"; }); }
    var order = head.concat(t.id === "b2b-list" ? ["quality"] : [], own.filter(function (k) { return keep.indexOf(k) >= 0; }), extra.filter(function (k) { return keep.indexOf(k) >= 0; }),
      own.filter(function (k) { return keep.indexOf(k) < 0; }), extra.filter(function (k) { return keep.indexOf(k) < 0; }));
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
      /* «Качество обработки» видно без прокрутки вбок: соседние колонки уже */
      if (t.id === "b2b-list" && NARROW[k]) c.setAttribute("width", NARROW[k]);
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
      /* «Удалить» в меню строки: красная кнопка в каждой строке кричала */
      if (t.id === "unc-list") {
        var more0 = kids(r, "hb-menu")[0] || r.appendChild(frag('<hb-menu slot="actions" icon-only label="Ещё" data-roles="admin rpo mpo mi"></hb-menu>'));
        more0.appendChild(frag('<hb-item icon="copy" data-act="toast:Телефон скопирован">Скопировать телефон</hb-item>'));
        more0.appendChild(frag('<hb-item icon="trash-2" tone="danger" data-roles="admin rpo mpo mi" data-view="fin" data-act="$.card.status=spam; toast:Заявка убрана из списка как спам; undo">Удалить</hb-item>'));
      }
      if (!r.hasAttribute("foreign") && r.getAttribute("open") !== null || r.hasAttribute("data-card-row"))
        r.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s" data-hb-proxy data-zl-more>Подробнее</button>'), kids(r, "hb-menu")[0] || null);
      if (CHAT[t.id] && (r.hasAttribute("data-card-row"))) r.insertBefore(frag(CHAT[t.id]), kids(r, "hb-menu")[0] || null);
      if (t.id === "b2b-list" && r.hasAttribute("data-card-row") && !r.hasAttribute("data-zl-cold")) r.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s btn--acc zl-no" data-roles="admin rpo mpo" data-view="fin" data-zl-ok title="Подтвердить заявку перед передачей партнёру" data-act="toast:Заявка подтверждена, уходит локальному партнёру">Подтвердить</button>'), kids(r, "hb-menu")[0] || null);
    });
    cols.forEach(function (c) { c.remove(); });
    var first = t.firstElementChild;
    newCols.forEach(function (c) { t.insertBefore(c, first); });
    t.setAttribute("data-cols", "");
    var w = parseInt(t.getAttribute("min-width"), 10);
    if (w > 1000) t.setAttribute("min-width", "1000px");
  }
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
  /* п. 18: контакты холодной базы стоят в списке B2B только по флажку «Показывать холодную базу» */
  function addCold(t) {
    var keys = kids(t, "hb-col").map(function (c) { return c.getAttribute("key"); });
    COLD.forEach(function (c) {
      var ent = "req:" + c[0];
      var cells = keys.map(function (k) {
        if (/^(client|name)$/.test(k)) return '<span class="hbct__l1">' + c[1] + '</span><span class="hbct__l2">' + c[2] + "</span>";
        if (/^(status|statusMode)$/.test(k)) return '<hb-badge data-f="$.status" status="new"></hb-badge>';
        if (k === "sourcer") return NEW.sourcer[2];
        return '<span class="hbct__l1">-</span>';
      });
      t.appendChild(frag('<hb-row data-ent="' + ent + '" key="' + c[0] + '" data-zl-cold data-act="open:card-cold" data-card-row="' + ent + '"><hb-cell>' + cells.join("</hb-cell><hb-cell>") + "</hb-cell></hb-row>"));
    });
  }
  /* подписи кнопок иерархии по ТЗ (п. 41): «Написать Sourcer», «Написать Closer»; у стран с партнёром вторая есть всегда */
  all("hb-node").forEach(function (n) {
    var own = kids(n, "button");
    own.forEach(function (b) {
      var sp = b.querySelector("span") || b;
      if (sp.textContent.trim() === "Написать агенту") sp.textContent = "Написать Sourcer";
      if (sp.textContent.trim() === "Написать партнёру") sp.textContent = "Написать Closer";
    });
    var ent = n.getAttribute("data-ent"), has = own.some(function (b) { return b.textContent.indexOf("Написать") >= 0; });
    if (n.getAttribute("kind") === "country" && ent && !has) n.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s" data-roles="admin rpo mpo mi" data-show-if="' + ent + ".partner; " + ent + '.partner!=-" data-act="open:' + (n.getAttribute("open") || "card-cs") + '"><span>Написать Closer</span></button>'), n.querySelector("hb-node"));
  });
  /* п. 8: у проекта видно, кто его добавил */
  all('hb-node[kind="project"]').forEach(function (n) {
    var closer = /prj:(58301|58320|58344)$/.test(n.getAttribute("data-ent") || "");
    n.insertBefore(frag('<hb-badge slot="actions" tone="neutral">Добавил: ' + (closer ? "клоузер" : "клиент") + "</hb-badge>"), n.querySelector("hb-node"));
  });
  tables.filter(function (t) { return /^(b2c|b2b|media)-list$/.test(t.id); }).forEach(addRows);
  tables.filter(function (t) { return t.id === "b2b-list"; }).forEach(addCold);
  tables.forEach(rebuild);
  if (document.getElementById("cl-list")) clientsSummary();

  /* п. 85: уникальные клиенты агентов со счётчиками по статусам; нулевые не показываются, строка раскрывается списком заявок */
  function clientsSummary() {
    var list = document.getElementById("cl-list"), box = frag('<div class="stack stack--s" data-zl-clients></div>'), withCold = false;
    var bar = document.querySelector('.hblbar[data-for="cl-list"]') || document.querySelector('hb-list-filter-bar[for="cl-list"]');
    var home = bar && bar.closest("hb-list-screen") ? bar.closest("hb-list-screen") : list;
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
        '<table class="tbl tbl--stack"><thead><tr>' + ["Клиент", "Телефон", "Первая передача", "Всего заявок"].concat(GROUPS.map(function (x) { return x[0]; })).map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr></thead><tbody>" +
        Object.keys(by).map(function (id, i) {
          var ks = by[id], first = ks.map(function (k) { return String(seed[k].created || "").split(" ")[0]; }).filter(Boolean).sort(function (a, b) { return iso(a) > iso(b) ? 1 : -1; })[0] || "-";
          return "<tr>" + cell("Клиент", '<button type="button" class="btn btn--s btn--quiet" aria-expanded="false" title="Показать заявки клиента" data-zl-exp="' + i + '">' + esc(g(id, "name")) + "</button>") + cell("Телефон", esc(g(id, "phone"))) + cell("Первая передача", esc(first)) + cell("Всего заявок", ks.length) +
            GROUPS.map(function (gr) { var n = ks.filter(function (k) { return gr[1].test(g(k, "status")); }).length; return cell(gr[0], n || ""); }).join("") +
            "</tr>" +
            '<tr data-zl-sub="' + i + '" hidden><td colspan="10"><div class="stack stack--s">' +
            ks.map(function (k) { return '<p class="row--gap"><span>' + esc([g(k, "hb") || g(k, "number"), KIND[g(k, "kind")] || "Request", g(k, "country") || "-", val(g(k, "status")) ? (window.HBLive.get(k, "status") || "") : "", g(k, "created"), g(k, "lastAt")].filter(Boolean).join(" · ")) + '</span> <a class="btn btn--s" href="' + (/^req:/.test(k) ? "22-zayavki-card-request.html" : "23-zayavki-card-cs.html") + '" data-card="' + k + '">Подробнее</a></p>'; }).join("") + "</div></td></tr>";
        }).join("") + "</tbody></table>";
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
      var anchor = document.querySelector("[data-zl-tiles]") || document.querySelector(".hblbar") || document.getElementById("cl-list");
      /* таблица клиентов стоит над плитками и списком заявок */
      anchor.parentElement.insertBefore(box, anchor);
      paintClients();
    });
  }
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
    if (el.textContent !== text) el.textContent = text;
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
    var x = all(".hbmenu > .btn > span, .badge, .hbct__l1, button", c).filter(function (n) { return n.textContent.trim() && !n.closest("[hidden],.is-live-off,[data-live-hide] .hbmenu__list,.hbmenu__list") && (n.offsetParent !== null || !c.offsetParent); })[0];
    return x ? x.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function children(R) {
    var seed = window.HBLIVE_DATA.seed;
    return Object.keys(seed).filter(function (k) { return seed[k].parent === R && g(k, "exists") !== "0"; }).map(function (k) { return (g(k, "hb") || g(k, "number")) + " " + g(k, "country").split(",")[0]; }).join(", ");
  }
  /* Д30. «Качество обработки»: плашка на каждое нарушение по каждой стране, пусто - нарушений нет */
  var QSHORT = { nocontact: "Без контакта", fewtries: "Мало попыток", idle: "Без действий" };
  var QUALITY = { nocontact: "Закрыта без контакта", fewtries: "«Не выходит на связь» при малом числе попыток", idle: "Без действий слишком долго" };
  function flags(ent) {
    var seed = window.HBLIVE_DATA.seed, out = [], own = seed[ent];
    Object.keys(seed).filter(function (k) { return k === ent || (own && own.kind === "request" && seed[k].parent === ent); }).forEach(function (k) {
      String(g(k, "qflags") || "").split(",").filter(function (x) { return QUALITY[x]; }).forEach(function (x) { out.push({ id: x, land: g(k, "country").split(",")[0] }); });
    });
    return out;
  }
  /* плитки разделов по рисункам Ирины (2.2.3, 2.2.4, медиапартнёры); остальные списки - плитки по статусам */
  var CLOSED = /^(lost|spam|won)$/;
  var TILES = {
    "closer-list": [["all", "Всего заявок"], ["late", "Не приняты в срок", function (e) { return g(e, "accept") === "waiting" && g(e, "dueState") === "overdue"; }]],
    "b2c-list": [["all", "Всего заявок"], ["today", "Новых сегодня", function (e) { return g(e, "created").indexOf("14.12.2026") === 0; }],
      ["work", "В работе", function (e) { return !/^(new|lost|spam|won|deal)$/.test(g(e, "status")); }], ["deals", "Сделок", function (e) { return /^(deal|won)$/.test(g(e, "status")); }]],
    "b2b-list": [["all", "Всего"], ["active", "Активных", function (e) { return !CLOSED.test(g(e, "status")); }],
      ["wait", "Ожидают ответа", function (e) { return !CLOSED.test(g(e, "status")) && (g(e, "accept") === "waiting" || g(e, "status") === "new"); }],
      ["closed", "Закрыто", function (e) { return CLOSED.test(g(e, "status")); }]],
    "media-list": [["all", "Всего"], ["parents", "Родительских", function (e) { return /^req:/.test(e); }], ["children", "Дочерних", function (e) { return !/^req:/.test(e); }],
      ["work", "В работе", function (e) { return !/^(new|lost|spam|won|deal)$/.test(g(e, "status")); }], ["deals", "Сделок", function (e) { return /^(deal|won)$/.test(g(e, "status")); }]]
  };
  var tile = "all", quality = "", feed = "act"; /* оркестратор (п. 118): по умолчанию только требующее действий */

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
    /* где номер под именем рисуют данные, а не разметка: убираем повтор */
    var who = row.querySelector(':scope > .hbct__c[data-label="Клиент"] .hbct__l2');
    if (who && !who.children.length && who.textContent.indexOf(num + " · ") === 0) who.textContent = who.textContent.slice(num.length + 3);
    all(".hbct__l2", row).forEach(function (x) { var t = x.textContent; if (!x.children.length && t.indexOf(num + " · ") === 0) x.textContent = t.slice(num.length + 3); });
    set(row, "date", m ? m[1] + "." + m[2] + " " + m[4] : "");
    set(row, "bx", o("bitrix") && o("bitrix") !== "none" ? "Bitrix: " + o("bitrix") : own("deal") ? "Bitrix: " + own("deal") : "");
    set(row, "cat", cat || (row.closest("#unc-list, #unc-done") ? "" : "Не указан"));
    set(row, "lead", lead === cat ? "" : lead);
    set(row, "form", form === lead || (form === "Холодная база" && row.closest("#cold-list")) ? "" : form);
    var ts = o("typeSource") || (o("chan") === "b2b" ? "B2B" : o("chan") === "b2c" || o("chan") === "site" ? "B2C" : "");
    set(row, "ts", row.closest("#cold-list, #b2b-list, #needs-list, #unc-list") ? "" : ts);
    var kind = KIND[o("kind")] || (o("kind") === "lead" ? "Request" : ""), land = o("country") || own("country");
    if (!R && /^orc:/.test(ent)) kind = "Request";
    set(row, "kind", kind || "-");
    set(row, "land", land === "не выбрана" ? "" : land);
    var p = R ? g(R, "partner") : "", partner = /^partner:/.test(p) ? g(p, "closer") || g(p, "name") : "";
    set(row, "partner", partner || "-");
    var ok = row.querySelector("[data-zl-ok]");
    if (ok) { var wait = !/^partner:/.test(p) && !/^(lost|spam|won|deal)$/.test(g(ent, "status")) && !ok.hasAttribute("data-done"); if (ok.classList.contains("zl-no") === wait) ok.classList.toggle("zl-no", !wait); }
    if (row.hasAttribute("data-zl-cold") || /^req:cl_/.test(ent)) row.classList.add("zl-cold");
    oneValue(row);
    phoneMenu(row, /^unc-/.test((row.closest(".hbct") || {}).id || "") ? row.querySelector(':scope > .hbct__c[data-label="Телефон"]') : null);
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
    if (row.querySelector('[data-zl="kids"]')) set(row, "kids", (R && children(R)) || "-");
    if (row.querySelector('[data-zl="comment"]')) {
      var child = R ? children(R) : "", reason = R && val(g(R, "lostReason"));
      set(row, "comment", reason ? String(window.HBLive.get(R, "lostReason")) : child || "-");
    }
    var q = row.querySelector('[data-zl="quality"]');
    if (q) {
      var html = flags(ent).map(function (f) { return '<span class="badge badge--warn" title="' + esc(f.land) + '">' + esc(QSHORT[f.id]) + '</span><span class="note">' + esc(QUALITY[f.id]) + "</span>"; }).join("");
      if (q.getAttribute("data-sig") !== html) { q.setAttribute("data-sig", html); q.innerHTML = html; }
    }
    if (row.closest("#sorting-list")) {
      var sc0 = row.querySelector(':scope > .hbct__c[data-label="Статус"]'), why = sc0 && sc0.querySelector("[data-zl-why]");
      var text = g(ent, "status") === "unclassified" ? (val(g(ent, "owner")) ? (o("country") && o("country") !== "не выбрана" ? "источник не определён" : "нет страны") : "никто не ведёт") : "";
      if (sc0 && text && !why) { why = frag('<span class="hbct__l2" data-zl-why></span>'); sc0.appendChild(why); }
      if (why && why.textContent !== text) why.textContent = text;
    }
    var st = row.querySelector('[data-zl="st"]');
    if (st) set(row, "st", { dry_run: "Ждёт одобрения", sent: "Отправлено", replied: "Клиент ответил", skipped: "Пропущено", stopped: "Остановлено", blocked: "Заблокировано", done: "Выполнено" }[g(ent, "status")] || (R && g(R, "status") === "spam" || /^spam/.test(row.closest(".hbct").id) ? "Спам" : g(ent, "status") || "-"));
    sortKey(row, "Заявка", m ? m[3] + m[2] + m[1] + m[4] : num);
    sortKey(row, "Источник", (cat || "яя") + " " + lead);
    sortKey(row, "Партнёр", partner || "-");
    var s = statusText(row), i = ORDER.indexOf(s);
    sortKey(row, "Статус", s ? String(100 + (i < 0 ? ORDER.length : i)) + " " + s : "-");
    /* просрочка: пометка под статусом, сама колонка «Срок» по умолчанию выключена */
    var cell = row.querySelector(':scope > .hbct__c[data-label="Статус"]');
    if (cell) {
      var due = /^(\d\d)\.(\d\d)\.(\d{4})\D+(\d\d):(\d\d)/.exec(g(ent, "due"));
      var late = !!due && new Date(+due[3], due[2] - 1, +due[1], +due[4], +due[5]) < new Date(2026, 11, 14, 12, 0) && !/^(lost|won|spam|processed)$/.test(g(ent, "status"));
      var mark = cell.querySelector("[data-zl-late]");
      if (late && !mark) { mark = frag('<span class="hbct__l2 zl-late" data-zl-late>просрочено</span>'); cell.appendChild(mark); }
      if (!late && mark) mark.remove();
    }
  }

  function orcNotes(row, ent) {
    var cell = row.querySelector(':scope > .hbct__c[data-label="Шаблон и текст"]');
    if (!cell || cell.querySelector("[data-zl-ch]")) return;
    var add = function (cls, text) { cell.insertBefore(frag('<span class="' + cls + '" data-zl-ch>' + text + "</span>"), cell.firstChild); };
    if (ent === "orc:t8") { add("hbct__l2 zl-late", "Устаревшая задача: собрана 3 дня назад, на одобрении не висит"); row.setAttribute("data-zl-stale", ""); }
    add("hbct__l2", "Уйдёт с: " + (ent === "orc:t4" ? "Telegram Housebook" : "Housebook Global"));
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
    /* п. 21: в списке видны исходные значения источника и utm */
    var src = row.querySelector(':scope > .hbct__c[data-label="Источник"]'), ent = row.getAttribute("data-ent"), utm = g(ent, "utmLine") || g(ent, "utm");
    if (src && utm && utm !== "-" && !src.querySelector("[data-zl-utm]")) src.appendChild(frag('<span class="hbct__l2" data-zl-utm>' + esc(utm) + "</span>"));
    /* email переносится только перед «@» */
    var mail = row.querySelector(':scope > .hbct__c[data-label="Email"] .hbct__l1');
    if (mail && !mail.children.length && mail.textContent.indexOf("@") > 0) mail.innerHTML = esc(mail.textContent).replace("@", "<wbr>@");
    /* телефон стоит своей колонкой */
    all(':scope > .hbct__c[data-label="Клиент"] > .hbct__l2', row).forEach(function (x) { if (!x.hidden) x.hidden = true; });
  }
  /* п. 17: по нажатию на телефон в строке списка меню «Написать» / «Скопировать» */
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
  function mainList() { return zt().filter(function (t) { return TILES[t.id]; })[0] || shownTables()[0] || zt()[0]; }
  function passes(r) { return !r.matches("[hidden],.is-live-off,.is-live-flt,.is-live-qf,[data-live-hide],.hbct__row--foreign") && (cold || !r.classList.contains("zl-cold")); }
  function hit(id, ent) {
    var d = (TILES[id] || []).filter(function (x) { return x[0] === tile; })[0];
    return !d || !d[2] || d[2](ent);
  }
  var lastSig = "";
  function statuses() {
    var n = {}, total = 0, t = mainList(), kp = [];
    var rows = t ? rowsOf(t).filter(passes) : [];
    rows.forEach(function (r) { var s = statusText(r); total++; if (s && s !== "-") n[s] = (n[s] || 0) + 1; });
    if (t && TILES[t.id]) kp = TILES[t.id].map(function (d) { var pick = function (r) { return d[2](r.getAttribute("data-ent")); }, got = d[2] ? rows.filter(pick).length : rows.length, total = t.id === "closer-list" && d[2] ? rowsOf(t).filter(pick).length : got; return [d[0], d[1], got, total > got ? "всего " + total : ""]; });
    var names = Object.keys(n).sort(function (a, b) { var i = ORDER.indexOf(a), j = ORDER.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || a.localeCompare(b, "ru"); });
    return { n: n, names: names, total: total, id: t ? t.id : "", kpi: kp };
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }
  function option(v, label, on) { return '<hb-option value="' + esc(v) + '"' + (on ? " selected" : "") + ">" + esc(label) + "</hb-option>"; }
  function controls() {
    var s = statuses(), sig = s.id + "|" + s.total + "|" + s.names.map(function (k) { return k + s.n[k]; }).join() + "|" + s.kpi.join() + "|" + chosen + "|" + tile + "|" + quality + "|" + cold;
    if (sig === lastSig) return;
    lastSig = sig;
    var t = document.getElementById(s.id);
    if (!t) return;
    var anchor = document.querySelector('.hblbar[data-for="' + s.id + '"]') || all(".hblbar")[0] || t.parentElement;
    var names = s.names.slice(); if (chosen && names.indexOf(chosen) < 0) names.push(chosen);
    all("[data-zl-tiles],[data-zl-filter]").forEach(function (x) { x.remove(); });
    if (ownTiles) {
      var list = s.kpi.length ? s.kpi.map(function (d) { return '<hb-option value="' + d[0] + '" count="' + d[2] + '"' + (tile === d[0] ? " selected" : "") + (d[3] ? ' note="' + d[3] + '"' : "") + ">" + d[1] + "</hb-option>"; })
        : ['<hb-option value="" count="' + s.total + '"' + (chosen ? "" : " selected") + ">Все</hb-option>"].concat(names.map(function (k) { return '<hb-option value="' + esc(k) + '" count="' + (s.n[k] || 0) + '"' + (chosen === k ? " selected" : "") + ">" + esc(k) + "</hb-option>"; }));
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
    if (s.id === "b2b-list") add('<hb-select aria-label="Качество обработки" small>' + option("", "Все флаги", !quality) + option("any", "Любой флаг", quality === "any") +
      Object.keys(QUALITY).map(function (k) { return option(k, QUALITY[k], quality === k); }).join("") + "</hb-select>");
    if (s.id === "b2b-list") add('<hb-check label="Показывать холодную базу"' + (cold ? " checked" : "") + "></hb-check>");
  }
  function filter() {
    var main = mainList(), id = main ? main.id : "";
    var screen = main && main.closest(".stack");
    var units = zrows();
    if (screen && TILES[id]) units = units.concat(all("[data-ent]:not(.hbct__row)", screen).filter(function (x) { return !x.closest("dialog") && !x.parentElement.closest(".hbct__row") && /^(req|app|prj):/.test(x.getAttribute("data-ent")); }));
    units.forEach(function (r) {
      var e = r.getAttribute("data-ent") || "";
      var off = (feed === "act" && id === "orc-list" && r.hasAttribute("data-zl-stale")) || (feed === "act" && chosen !== "Выполнено" && id === "orc-list" && r.classList.contains("hbct__row") && !/^(Ждёт одобрения|Заблокировано|Клиент ответил)$/.test(statusText(r))) || (!!chosen && r.classList.contains("hbct__row") && statusText(r) !== chosen) || !hit(id, e) ||
        (!!quality && id === "b2b-list" && !flags(e).some(function (f) { return quality === "any" || f.id === quality; }));
      /* узел дерева не прячем, пока под ним есть подходящая заявка */
      if (off && !r.classList.contains("hbct__row") && all("[data-ent]", r).some(function (c) { return hit(id, c.getAttribute("data-ent")); })) off = false;
      if (r.classList.contains("is-zl-off") !== off) r.classList.toggle("is-zl-off", off);
    });
  }
  var timer = 0;
  function paint() {
    if (!window.HBLive) return;
    zrows().forEach(paintRow);
    filter();
    controls();
  }
  function soon() { clearTimeout(timer); timer = setTimeout(paint, 120); }
  function choose(v) { chosen = v; lastSig = ""; paint(); }
  var css = document.createElement("style");
  css.textContent = ".hbct__acts>.zl-no{display:none!important}#b2b-list:not(.zl-cold-on)>.hbct__row.zl-cold,.is-zl-off,#b2b-list>.hbct__row.is-live-dim,#b2c-list>.hbct__row.is-live-dim,#media-list>.hbct__row.is-live-dim{display:none!important}.zl-late{color:var(--hb-danger,#b3261e)}";
  document.head.appendChild(css);
  document.addEventListener("hb-live-ready", function () {
    soon(); setTimeout(paint, 700);
    new MutationObserver(soon).observe(document.querySelector(".kab__page") || document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "hidden", "data-live-hide"] });
  });
  document.addEventListener("change", function (e) {
    if (!e.target.closest || !e.target.closest("[data-zl-filter] .check")) return;
    cold = e.target.checked;
    var list = document.getElementById("b2b-list");
    if (list) list.classList.toggle("zl-cold-on", cold);
    /* строки холодной базы есть только в «Списке»: включение флажка открывает его */
    if (cold && list && !list.getClientRects().length) all(".seg button").filter(function (b) { return b.textContent.trim() === "Список"; }).forEach(function (b) { b.click(); });
    lastSig = ""; paint();
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var write = t.closest("[data-zl-write]"), copyTel = t.closest("[data-zl-copy]"), done = t.closest("[data-zl-ok]");
    if (copyTel && navigator.clipboard) navigator.clipboard.writeText(copyTel.getAttribute("data-zl-copy")).catch(function () {});
    if (done) { done.setAttribute("data-done", ""); setTimeout(function () { done.classList.add("zl-no"); }, 50); }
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
      var main = mainList(), d = main && TILES[main.id];
      if (d) { var k = d.filter(function (x) { return x[1] === name; })[0]; tile = !k || k[0] === tile ? "all" : k[0]; lastSig = ""; paint(); return; }
      choose(name === "Все" || name === chosen ? "" : name); return;
    }
    var opt = t.closest("[data-zl-filter] .cs__opt");
    if (!opt) return;
    var v = opt.getAttribute("data-value") || "";
    var which = opt.closest("[data-zl-filter]");
    if (which.querySelector('[aria-label="Лента"]')) { feed = v; lastSig = ""; paint(); }
    else if (which.querySelector('[aria-label="Качество обработки"]')) { quality = v; lastSig = ""; paint(); } else choose(v);
  }, true);
})();
