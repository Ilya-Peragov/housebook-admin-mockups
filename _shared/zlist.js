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
    "unc-done": ["utm", "camp"], "unc-done-live": ["email", "mode", "utm", "camp", "cont", "owner"],
    "needs-list": ["reason"], "spam-list": ["reasons"], "orc-list": ["msg"], "b2b-list": ["quality", "note"], "closer-lost": ["reason"], "sub-platform-tbl": ["sourcer"], "sub-needs-tbl": ["why"]
  };
  var ORDER = ["Ждёт разбора", "Неразобранная", "Новая", "Новый", "Не взята", "Передана", "Установление контакта", "Контакт", "Квалификация", "В квалификации", "В работе", "Обзванивают", "Дозвонились", "Подбор", "Показ", "Показы", "Бронь", "Договор", "Договор SPA", "Потенциальная покупка", "Передана дальше", "Покупка", "Покупка закрыта", "Обработана", "Отложена", "Пауза", "Отложили покупку", "Отказ", "Потеряна", "Потеря", "Спам"];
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
    /* состав и порядок колонок живой админки по каждому списку */
    var st = status || "status";
    var head = t.id === "unc-list" ? ["date", "idn", client, "phone", "email", "mode", "usrc", st, "owner"] : /^unc-/.test(t.id) ? ["date", "idn", client, "country", "phone", "email", "mode", "usrc", "cont", st, "owner"] : t.id === "cold-list" ? ["app", client, "passed", st, "sourcer", "kind"]
      : t.id === "b2b-list" ? ["app", client, "sourcer", "stage", "partner", st] : ["app", client, "source", "stage", "partner", st];
    head = head.filter(function (k) { return keys.indexOf(k) >= 0 || NEW[k]; });
    var own = keys.filter(function (k) { return head.indexOf(k) < 0 && !DROP.test(k) && !(/^unc-/.test(t.id) && /^(app|source|origin|src|date)$/.test(k)); });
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
      if (k === "cont" && /^unc-/.test(t.id)) c.setAttribute("label", "Метка объявления");
      if (k === "mode" && /^unc-/.test(t.id)) c.setAttribute("label", "Режим связи");
      if (NEW[k] && head.indexOf(k) >= 0 && /^(date|idn|country|usrc|sourcer)$/.test(k)) { c.setAttribute("width", NEW[k][1]); c.setAttribute("label", NEW[k][0]); }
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
      /* слова статуса неразобранных, как на проде: Новая, В работе, Разобрана */
      if (/^unc-/.test(t.id)) row.forEach(function (c) { all('hb-badge[data-f="$.card.status"]', c).forEach(function (b) { b.parentNode.replaceChild(frag('<span><hb-badge data-show-if="$.status=new" status="new">Новая</hb-badge><hb-badge data-show-if="$.status=in-work" tone="inWork">В работе</hb-badge><hb-badge data-show-if="$.status=done" tone="ok">Разобрана</hb-badge></span>'), b); }); });
      /* статус в списке только показан: меняют его в карточке, как на проде */
      if (/^(sorting|b2c|b2b|media)-list$/.test(t.id)) row.forEach(function (c) { all('[data-q="status"]', c).forEach(function (q) { var b = frag('<hb-badge data-f="$.status"></hb-badge>'); var m = q.querySelector("hb-menu"); b.setAttribute("status", (m && m.getAttribute("data-status")) || "new"); q.parentNode.replaceChild(b, q); }); });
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
      /* «В спам» в меню строки: пункт называется тем, что делает */
      if (t.id === "unc-list") {
        var more0 = kids(r, "hb-menu")[0] || r.appendChild(frag('<hb-menu slot="actions" icon-only label="Ещё" data-roles="admin rpo mpo mi"></hb-menu>'));
        /* в строке остаются «Подробнее» и меню: «Взять» уходит в меню, иначе кнопки накрывают «Статус» */
        kids(r, "button").forEach(function (b) {
          var item = frag('<hb-item icon="user-check"></hb-item>');
          Array.prototype.forEach.call(b.attributes, function (a) { if (/^data-(roles|view|act)$/.test(a.name)) item.setAttribute(a.name, a.value); });
          item.textContent = b.textContent.trim();
          more0.appendChild(item); b.remove();
        });
        more0.appendChild(frag('<hb-item icon="copy" data-act="toast:Телефон скопирован">Скопировать телефон</hb-item>'));
        more0.appendChild(frag('<hb-item icon="trash-2" tone="danger" data-roles="admin rpo mpo mi" data-view="fin" data-act="$.card.status=spam; toast:Заявка убрана из списка как спам; undo">В спам</hb-item>'));
        more0.appendChild(frag('<hb-item icon="trash-2" tone="danger" data-roles="admin rpo mi" data-view="fin" open="unc-del">Удалить</hb-item>'));
      }
      if (!r.hasAttribute("foreign") && r.getAttribute("open") !== null || r.hasAttribute("data-card-row"))
        r.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s" data-hb-proxy data-zl-more>Подробнее</button>'), t.id === "unc-list" && r.querySelector(':scope > button[slot="actions"]') || kids(r, "hb-menu")[0] || null);
      if (CHAT[t.id] && (r.hasAttribute("data-card-row"))) r.insertBefore(frag(CHAT[t.id]), kids(r, "hb-menu")[0] || null);
      if (t.id === "b2b-list" && r.hasAttribute("data-card-row") && !r.hasAttribute("data-zl-cold")) r.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s btn--acc zl-no" data-roles="admin rpo mpo" data-view="fin" data-zl-ok title="Подтвердить заявку перед передачей партнёру" data-act="$.confirmed=1; toast:Заявка подтверждена, уходит локальному партнёру">Подтвердить</button>'), kids(r, "hb-menu")[0] || null);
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
  /* дерево как на проде: корень и узлы названы типом заявки с номером, дата у стран, «Подробнее» только у стран */
  var TITLE = { request: "Request", country: "Country Selection", project: "Project", cold: "Холодная база" };
  all("hb-app-tree hb-node").forEach(function (n) {
    var kind = n.getAttribute("kind") || "request", meta = (n.getAttribute("meta") || "").split("|"), hb = /^HB-\d+$/.test(meta[0]) ? meta.shift() : "";
    if (/холодн/i.test(n.getAttribute("title") || "")) kind = "cold";
    n.setAttribute("title", TITLE[kind] || TITLE.request);
    if (hb) { n.setAttribute("number", hb); n.setAttribute("meta", meta.join("|")); }
    var ent = n.getAttribute("data-ent") || "";
    if (kind === "project") { n.removeAttribute("date"); n.setAttribute("no-open", ""); n.removeAttribute("open"); }
    if (kind === "request" && ent && /b2c/.test(location.pathname) && !n.parentElement.closest("hb-node"))
      n.insertBefore(frag('<button slot="actions" type="button" class="btn btn--s" data-roles="admin rpo mpo mi" data-act="open:' + (n.getAttribute("open") || "card-req") + '" data-card-row="' + ent + '">Открыть чат</button>'), n.querySelector("hb-node"));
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
    set(row, "note", val(g(ent, "lastNote")) || "-");
    set(row, "uform", form || lead || "-");
    set(row, "uutm", val(own("utmLine")) || val(o("utm")) || val(own("utm")) || "метки не пришли");
    /* где номер под именем рисуют данные, а не разметка: убираем повтор */
    var who = row.querySelector(':scope > .hbct__c[data-label="Клиент"] .hbct__l2');
    /* разделитель мог уже стать переносом строки (typeset.js) */
    var rest = function (t) { return t.indexOf(num + " · ") === 0 ? t.slice(num.length + 3) : t.indexOf(num + "\n") === 0 ? t.slice(num.length + 1) : null; };
    if (who && !who.children.length && rest(who.textContent) != null) who.textContent = rest(who.textContent);
    all(".hbct__l2", row).forEach(function (x) { if (!x.children.length && rest(x.textContent) != null) x.textContent = rest(x.textContent); });
    set(row, "date", m ? m[1] + "." + m[2] + " " + m[4] : /^unc:/.test(ent) ? String(own("when") || "") : "");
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
    /* колонка Closer показывает того партнёра, у кого заявка сейчас: по нему же работает отбор */
    if (row.closest("#closer-list, #closer-list-ro, #closer-lost") && /^partner:/.test(g(ent, "partner"))) {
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
      var pc = row.closest("#b2c-list") && cat === "Платформа" && row.querySelector(':scope > .hbct__c[data-label="Партнёр"]');
      if (pc && !pc.querySelector("[data-zl-ag]")) { var up2 = R, ag = ""; for (var j = 0; up2 && j < 5 && !/^agent:/.test(ag); j++) { ag = g(up2, "sourcer"); up2 = g(up2, "parent"); } if (/^agent:/.test(ag)) pc.appendChild(frag('<span class="hbct__l2" data-zl-ag>Агент: ' + esc(g(ag, "name")) + "</span>")); }
      /* этап страны и режим под статусом, в «Сортировке» - что мешает заявке идти дальше */
      var cellS = row.querySelector(':scope > .hbct__c[data-label="Статус"]');
      if (cellS) {
        var add = [], stt = g(ent, "status"), owner = val(g(ent, "owner")), word = statusText(row);
        if (row.closest("#sorting-list")) {
          if (stt === "unclassified") { add.push(["warn", "Ждёт разбора"]); add.push(["", owner ? (o("country") && o("country") !== "не выбрана" ? "источник не определён" : "нет страны") : "никто не ведёт"]); if (owner) add.push(["muted", "Взял"]); }
          if (!/^partner:/.test(g(ent, "partner")) && /^(Передана|В работе|Потенциальная покупка)$/.test(word)) add.push(["warn", "Партнёр не назначен"]);
        } else {
          var STG = { selection: "Подбор", showing: "Показ", booking: "Бронь", deal: "Договор" };
          if (STG[stt]) add.push(["", STG[stt]]);
          var md = { "text-ai": "Текст AI", "voice-ai": "Голос AI", staff: "Сотрудник" }[o("mode")]; if (md && !cellS.querySelector('[data-f="$.mode"]')) add.push(["muted", md]);
        }
        if (cellS.querySelector("[data-why]:not([hidden])")) add = add.filter(function (x) { return x[0]; });
        var holder = cellS.querySelector("[data-zl-st]"), sig = JSON.stringify(add);
        if (!holder) { holder = frag('<span class="admapp__stack" data-zl-st></span>'); cellS.appendChild(holder); }
        if (holder.__zl !== sig) { holder.__zl = sig; holder.innerHTML = add.map(function (a) { return a[0] ? '<span class="badge badge--' + a[0] + '">' + esc(a[1]) + "</span>" : '<span class="hbct__l2">' + esc(a[1]) + "</span>"; }).join(""); }
      }
    }
    var st = row.querySelector('[data-zl="st"]');
    if (st) set(row, "st", { dry_run: "Ждёт одобрения", sent: "Отправлено", replied: "Клиент ответил", skipped: "Пропущено", stopped: "Остановлено", blocked: "Заблокировано", done: "Выполнено", sched: "Уйдёт в 09:00" }[g(ent, "status")] || (R && g(R, "status") === "spam" || /^spam/.test(row.closest(".hbct").id) ? "Спам" : g(ent, "status") || "-"));
    sortKey(row, "Заявка", m ? m[3] + m[2] + m[1] + m[4] : num);
    sortKey(row, "Источник", (cat || "яя") + " " + lead);
    sortKey(row, "Партнёр", partner || "-");
    var s = statusText(row), i = ORDER.indexOf(s);
    sortKey(row, "Статус", s ? String(100 + (i < 0 ? ORDER.length : i)) + " " + s : "-");
    /* просрочка: пометка под статусом, сама колонка «Срок» по умолчанию выключена */
    var cell = row.querySelector(':scope > .hbct__c[data-label="Статус"]');
    if (cell) {
      var due = /^(\d\d)\.(\d\d)\.(\d{4})\D+(\d\d):(\d\d)/.exec(g(ent, "due"));
      var late = !!due && new Date(+due[3], due[2] - 1, +due[1], +due[4], +due[5]) < new Date(2026, 11, 14, 12, 0) && !/^(lost|won|spam|processed|done|sched)$/.test(g(ent, "status"));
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
  function passes(r) { return !r.matches("[hidden],.is-live-off,.is-live-flt,.is-live-qf,.is-zl-pick,[data-live-hide],.hbct__row--foreign") && (cold || !r.classList.contains("zl-cold")); }
  function hit(id, ent) {
    var d = (TILES[id] || []).filter(function (x) { return x[0] === tile; })[0];
    return !d || !d[2] || d[2](ent);
  }
  /* «Медиапартнёры» и «Партнёры», как на проде: сначала выбор, потом его заявки. Отбор плиткой и ссылка с отбором открывают список сразу:
     плитку «Не приняты в срок» по всем партнёрам просили */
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
    box.appendChild(frag('<hb-select label="' + def.label + '" placeholder="' + def.label + '" search="on">' + def.list().map(function (x) { return option(x[0], x[1], false); }).join("") + "</hb-select>"));
    box.appendChild(frag('<p class="note" data-zl-hint>' + def.hint + "</p>"));
    bar.parentElement.insertBefore(box, bar);
    box.addEventListener("hb-change", function () { picked = window.HB.selectValue(box.querySelector(".cs")) || ""; paint(); });
    return def;
  }
  function waiting(def) {
    var wait = !!def && !picked && tile === "all" && !linked, box = document.querySelector("[data-zl-pick]");
    if (!box) return;
    box.parentElement.classList.toggle("zl-pick-wait", wait);
    var hint = box.querySelector("[data-zl-hint]"); if (hint && hint.hidden === wait) hint.hidden = !wait;
  }
  var lastSig = "";
  function statuses() {
    var n = {}, total = 0, t = mainList(), kp = [];
    var rows = t ? rowsOf(t).filter(passes) : [];
    rows.forEach(function (r) { var s = statusText(r); total++; if (s && s !== "-") n[s] = (n[s] || 0) + 1; });
    if (t && TILES[t.id]) kp = TILES[t.id].map(function (d) { var pick = function (r) { return d[2](r.getAttribute("data-ent")); }, got = d[2] ? rows.filter(pick).length : rows.length, total = t.id === "closer-list" && d[2] ? rowsOf(t).filter(function (r) { return !r.classList.contains("is-zl-pick") && pick(r); }).length : got; return [d[0], d[1], got, total > got ? "всего " + total : ""]; });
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
    /* «как на проде»: в разделе «Заявки» плитки только там, где их просили (B2C, B2B, медиа, партнёры), фильтра «Статус» нет */
    if (ownTiles && !/^(cold-list|cl-list)$/.test(s.id)) {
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
    if (!/^(sorting-list|unc-list|b2c-list|b2b-list|cold-list|cl-list|media-list|closer-list)$/.test(s.id)) add('<hb-select aria-label="Статус" small>' + option("", "Статус: все", !chosen) + names.map(function (k) { return option(k, k, chosen === k); }).join("") + "</hb-select>");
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
    var pick = picker(); waiting(pick);
    units.forEach(function (r) {
      var e = r.getAttribute("data-ent") || "";
      /* «Потерянные»: партнёр, у которого заявку забрали, а не нынешний */
      var other = !!pick && !!picked && !!e && (r.closest("#closer-lost") && g(e, "lostBy") || pick.of(e)).indexOf(picked) < 0;
      if (r.classList.contains("is-zl-pick") !== other) r.classList.toggle("is-zl-pick", other);
      var off = (feed === "act" && id === "orc-list" && r.hasAttribute("data-zl-stale")) || (feed === "act" && chosen !== "Выполнено" && id === "orc-list" && r.classList.contains("hbct__row") && !/^(Ждёт одобрения|Заблокировано|Клиент ответил)$/.test(statusText(r))) || (!!chosen && r.classList.contains("hbct__row") && statusText(r) !== chosen) || !hit(id, e) ||
        (!!quality && id === "b2b-list" && !flags(e).some(function (f) { return quality === "any" || f.id === quality; })) ||
        other;
      /* узел дерева не прячем, пока под ним есть подходящая заявка */
      if (off && !r.classList.contains("hbct__row") && all("[data-ent]", r).some(function (c) { return hit(id, c.getAttribute("data-ent")); })) off = false;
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
      if (none && !note) {
        var box = document.createElement("div");
        box.setAttribute("data-zl-void", "");
        box.appendChild(frag('<hb-empty kind="filtered" icon="search-x" title="' + (t.id === "closer-lost" ? "Потерянных у партнёра нет" : "Ничего не найдено") + '" compact><p>Выберите другого партнёра или сбросьте фильтры.</p></hb-empty>'));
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
    board(); treeWords(); emptyWords();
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
      var lands = kidsOf(R).map(function (k) { return g(k, "country"); }).concat(g(R, "country")).join(",").split(",").map(function (x) { return x.trim(); }).filter(function (x, i, a) { return val(x) && x !== "не выбрана" && a.indexOf(x) === i; });
      var mode = { "text-ai": "Текст AI", "voice-ai": "Голос AI", staff: "Сотрудник" }[g(R, "mode")], cat = CAT[g(R, "cat")] || g(R, "cat");
      (by[word] = by[word] || []).push('<article class="panel panel--s" tabindex="0" data-hb-row data-zl-card="' + esc(e) + '" data-act="' + esc((/open:[\w-]+/.exec(r.getAttribute("data-act") || "") || ["open:card-req"])[0]) + '" data-card-row="' + esc(r.getAttribute("data-card-row") || e) + '"><b>' + esc(name) + '</b><span class="note" data-raw>' + esc((g(R, "hb") || g(R, "number") || e.split(":")[1]) + " · " + String(g(R, "created")).replace(/\.\d{4}/, "")) + "</span>" +
        '<p class="row--gap"><span class="badge badge--muted">' + esc(word) + "</span>" + (mode ? '<span class="badge badge--muted">' + mode + "</span>" : "") + "</p>" + [cat, g(R, "source")].filter(val).map(function (x) { return '<span class="note">' + esc(x) + "</span>"; }).join("") +
        lands.map(function (x) { return '<span class="note"><svg class="ic ic--16" aria-hidden="true"><use href="#i-map-pin"></use></svg> ' + esc(x) + "</span>"; }).join("") + "</article>");
    });
    var html = names.filter(function (n) { return by[n] || !/^(Отложена|Без этапа)$/.test(n); }).map(function (n) {
      var list = by[n] || [];
      return '<div class="board__col"><p class="board__h"><span>' + n + '</span><span class="badge badge--n badge--muted">' + list.length + "</span></p>" + list.join("") + "</div>";
    }).join("");
    if (box.__zl === html) return;
    box.__zl = html; box.innerHTML = html;
    if (!stages && !box.previousElementSibling?.hasAttribute("data-zl-boardnote")) box.parentElement.insertBefore(frag('<p class="note" data-zl-boardnote>Статус здесь не меняется</p>'), box);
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
  var css = document.createElement("style");
  css.textContent = "#unc-list [data-label=\"Дата\"] .hbct__l1{white-space:nowrap}@media (max-width:767px){.zl-phone-seg{display:none!important}}.zk-page [data-stage],.hbct__row [data-stage]:empty{display:none!important}#sorting-list [data-stage],#b2c-list [data-stage],#b2b-list [data-stage],#media-list [data-stage],#sorting-list [data-zl-late],#b2c-list [data-zl-late],#b2b-list [data-zl-late],#media-list [data-zl-late],#cold-list [data-zl-late],#unc-list [data-zl-late],#closer-list [data-zl-late],#closer-list [data-stage],body[data-section=zayavki] [data-cols-order]{display:none!important}.zl-pick-wait>.hblbar,.zl-pick-wait>.hblbar~*,.zl-pick-wait>.admapp__bar{display:none!important}.hbct__acts>.zl-no{display:none!important}#b2b-list:not(.zl-cold-on)>.hbct__row.zl-cold,.is-zl-off,.is-zl-pick,.hbct.is-zl-void,#b2b-list>.hbct__row.is-live-dim,#b2c-list>.hbct__row.is-live-dim,#media-list>.hbct__row.is-live-dim{display:none!important}.zl-late{color:var(--hb-danger,#b3261e)}[data-zl-tiles] .stat small{display:block!important}@media (max-width:600px){.mockbar{flex-wrap:nowrap!important;overflow-x:auto}.mockbar>*{flex:none;white-space:nowrap}.phead__row>:not(:first-child):has(>.btn){flex-wrap:nowrap!important;overflow-x:auto;justify-content:flex-start!important;max-width:100%;width:100%;min-width:0}.phead__row{display:grid!important;grid-template-columns:minmax(0,1fr)!important}.phead__row>*{min-width:0;max-width:100%}.kab__page>*,.phead,.phead>.wrap{min-width:0}.phead__row>:not(:first-child):has(>.btn)>*{flex:none}.hbct__row>.hbct__c:is([data-label=\"Источник\"],[data-label=\"Этап и страна\"],[data-label=\"Партнёр\"],[data-label^=\"Тип,\"],[data-label=\"Email\"],[data-label=\"Телефон\"],[data-label=\"Режим связи\"]){order:2}.hbct__row>.hbct__acts{order:3}}";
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
  /* С1: порядок в «Иерархии» и «Доске» выбирается фильтром «Сортировка»; в «Списке» сортируют щелчком по шапке */
  var orderBox = null;
  function orderKids(box, sel, key, dir) {
    var list = all(":scope > " + sel, box);
    list.forEach(function (x, i) { if (x.__at === undefined) x.__at = i; });
    var want = list.slice().sort(function (a, b) {
      if (!key) return a.__at - b.__at;
      var x = key(a), y = key(b);
      return (typeof x === "number" ? x - y : x.localeCompare(y, "ru")) * dir || a.__at - b.__at;
    });
    if (want.some(function (x, i) { return x !== list[i]; })) want.forEach(function (x) { box.appendChild(x); });
  }
  function ownEnt(el) { var x = el.matches("[data-ent],[data-card-row]") ? el : el.querySelector("[data-ent],[data-card-row]"); return x ? x.getAttribute("data-ent") || x.getAttribute("data-card-row") : ""; }
  function orderViews() {
    if (!orderBox || !orderBox.isConnected) orderBox = document.querySelector(".cs[data-zl-order]");
    if (!orderBox) return;
    var list = document.querySelector('[data-view-key="list"]'), off = !!list && !list.hidden;
    if (orderBox.hidden !== off) orderBox.hidden = off;
    /* колонки есть только в «Списке»: в «Иерархии» и «Доске» выбирать нечего */
    var cols = document.querySelectorAll("[data-cols-for]");
    Array.prototype.forEach.call(cols, function (c) {
      var t = document.getElementById(c.getAttribute("data-cols-for"));
      if (t && list && list.contains(t)) c.classList.toggle("zl-nocols", !off);
    });
    var o = orderBox.querySelector('.cs__opt[aria-selected="true"]'), v = ((o && o.getAttribute("data-value")) || "").split(":");
    var by = v[0], dir = v[1] === "desc" ? -1 : 1;
    var date = function (el) {
      var d = g(ownEnt(el), "created") || (/\d\d\.\d\d(\.\d{4})?\D+\d\d:\d\d/.exec(el.textContent) || [""])[0];
      var m = /(\d\d)\.(\d\d)(?:\.(\d{4}))?\D+(\d\d):(\d\d)/.exec(d);
      return m ? (m[3] || "2026") + m[2] + m[1] + m[4] + m[5] : "";
    };
    var name = function (el) { var n = el.querySelector(".zk-hn, b"); return n ? n.textContent.trim().toLowerCase() : "яя"; };
    var status = function (el) {
      var b = el.querySelector(".zk-hh .badge:not([data-live-mode])"), i = ORDER.indexOf(b ? b.textContent.trim() : "");
      return i < 0 ? ORDER.length : i;
    };
    var key = by === "date" ? date : by === "name" ? name : null;
    all('[data-view-key="tree"] .zk-page > .stack').forEach(function (box) { orderKids(box, ".zk-tree", by === "status" ? status : key, dir); });
    all('[data-view-key="board"] .board').forEach(function (board) {
      /* на доске статус - это колонка: по статусу переставляются колонки, по дате и имени - карточки внутри них */
      orderKids(board, ".board__col", by === "status" ? function (c) { return c.__at; } : null, dir);
      all(":scope > .board__col", board).forEach(function (col) { orderKids(col, "article", key, dir); });
    });
  }
  function orderSoon() { setTimeout(orderViews, 0); }
  ["hb-change", "click", "hb-live-ready", "hb-live-applied"].forEach(function (n) { document.addEventListener(n, orderSoon); });
  window.addEventListener("load", orderSoon);
  /* «Сбросить» виден при любом отборе, даже когда ряд фильтров свёрнут (A27) */
  window.addEventListener("load", function () {
    all(".hblbar__row > .hblbar__reset").forEach(function (b) { b.classList.add("a501-more"); b.closest(".hblbar").appendChild(b); });
  });
})();
/* «Сортировка»: по умолчанию новые сверху, как на сайте; после щелчка по шапке порядок выбирает человек */
(function () {
  function newest() {
    var t = document.getElementById("sorting-list"), L = window.HBLive;
    if (!t || !L || t.querySelector(".hbct__head [aria-sort]")) return;
    var at = function (r) { return String(L.get(r.getAttribute("data-ent"), "created") || "").replace(/^(\d\d)\.(\d\d)\.(\d{4})/, "$3-$2-$1"); };
    var rows = Array.prototype.filter.call(t.querySelectorAll(".hbct__row"), function (r) { return r.parentNode === t; });
    var want = rows.slice().sort(function (a, b) { return at(b).localeCompare(at(a)); });
    if (want.some(function (r, i) { return r !== rows[i]; })) want.forEach(function (r) { t.appendChild(r); });
  }
  document.addEventListener("hb-live-ready", function () { setTimeout(newest, 0); });
  document.addEventListener("hb-live-applied", newest);
})();
