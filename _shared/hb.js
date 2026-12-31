/* Библиотека компонентов макетов новой админки Housebook (Custom Elements, ES2020, без сборки).
   Каждый компонент - свой тег <hb-*>. Тег один раз рисует в light DOM ту же разметку и классы, что настоящий
   React-компонент кита на origin/dev, и заменяет себя этой разметкой. Оформляет её настоящий CSS кита (_shared/kit.css).
   Подключать в конце body ПЕРЕД shell.js и mock.js:
     <script src="_shared/hb.js"></script><script src="_shared/shell.js"></script><script src="_shared/mock.js"></script>
   Справочник тегов и атрибутов: _shared/COMPONENTS.md. Каталог с живыми примерами: components.html.

   Общие правила для всех тегов:
   - простые параметры - атрибуты (label="...", tone="warn", selected, disabled);
   - списки - дочерние теги данных: <hb-option>, <hb-tab>, <hb-item>, <hb-col>, <hb-row>, <hb-cell>, <hb-node>,
     <hb-msg>, <hb-event>, <hb-day>, <hb-fact>, <hb-file>, <hb-filter>, <hb-view>, <hb-column>, <hb-card>;
   - свободная разметка - дочерние узлы, при нескольких местах - с атрибутом slot="foot|action|actions|...";
   - data-roles, data-view, data-guide, hidden, class и прочие data-* переносятся на корень разметки компонента
     (так права из mock.js продолжают работать). */
(function () {
  "use strict";
  if (window.HB && window.HB.version) return;

  /* ---------- помощники ---------- */
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const ic = (n, c) => '<svg class="ic' + (c ? " " + c : "") + '" aria-hidden="true"><use href="#i-' + esc(n) + '"/></svg>';
  let SEQ = 0;
  const uid = (p) => (p || "hb") + "-" + (++SEQ);
  const has = (el, n) => el.hasAttribute(n) && el.getAttribute(n) !== "false";
  const at = (el, n, d) => (el.hasAttribute(n) ? el.getAttribute(n) : d === undefined ? "" : d);
  const num = (el, n, d) => { const v = parseFloat(at(el, n, "")); return isNaN(v) ? d : v; };
  const kids = (el, tag) => Array.prototype.filter.call(el.children, (c) => c.localName === tag);
  const words = (s) => String(s || "").split(/[|]/).map((x) => x.trim()).filter(Boolean);
  /* список через пробел или запятую: роли, ключи видов, статусы */
  const keys = (s) => String(s || "").split(/[\s,|]+/).filter(Boolean);
  const plain = (s) => String(s || "").toLowerCase().replace(/ё/g, "е");
  const NB = " ";
  const fmtNum = (v) => (typeof v === "number" ? v.toLocaleString("ru-RU") : v);

  /* Пункт списка из <hb-option value="..." [selected] [disabled] [short] [mark] [meta] [count] [tone] [note] [icon] [group]>Подпись</hb-option> */
  function option(o) {
    const html = o.innerHTML.trim();
    const text = o.textContent.trim();
    return {
      el: o, html: html, text: text,
      value: o.hasAttribute("value") ? o.getAttribute("value") : text,
      selected: has(o, "selected"), disabled: has(o, "disabled"),
      short: at(o, "short"), mark: at(o, "mark"), meta: at(o, "meta"), count: at(o, "count"),
      tone: at(o, "tone"), note: at(o, "note"), icon: at(o, "icon"), group: at(o, "group"),
      approx: has(o, "approx"), title: at(o, "title"), attrs: dataRest(o)
    };
  }
  const options = (el) => kids(el, "hb-option").map(option);

  /* Контекст отрисовки: живые дочерние узлы встают в разметку через заглушки <hb-slot>, а не копией HTML */
  class Ctx {
    constructor(host) { this.host = host; this.map = new Map(); this.n = 0; this.used = new Set(); }
    put(nodes) {
      const list = (Array.isArray(nodes) ? nodes : [nodes]).filter(Boolean);
      if (!list.length) return "";
      const k = String(++this.n);
      this.map.set(k, list);
      return '<hb-slot data-k="' + k + '"></hb-slot>';
    }
    fill(roots) {
      roots.forEach((r) => {
        if (r.nodeType !== 1) return;
        const all = r.localName === "hb-slot" ? [r] : Array.from(r.querySelectorAll("hb-slot"));
        all.forEach((s) => { const list = this.map.get(s.getAttribute("data-k")) || []; s.replaceWith(...list); });
      });
    }
  }
  /* Узлы с slot="name" (атрибут slot снимается) */
  function slot(el, name) {
    return Array.prototype.filter.call(el.childNodes, (n) => n.nodeType === 1 && n.getAttribute("slot") === name)
      .map((n) => { n.removeAttribute("slot"); n.__hbSlot = name; return n; });
  }
  /* Остальные дочерние узлы: без slot и без тегов данных из списка skip */
  function rest(el, skip) {
    const sk = skip || [];
    return Array.prototype.filter.call(el.childNodes, (n) => {
      if (n.nodeType === 3) return n.textContent.trim() !== "";
      if (n.nodeType !== 1) return false;
      if (n.hasAttribute("slot") || n.__hbSlot) return false;
      return sk.indexOf(n.localName) < 0;
    });
  }
  /* Перенос атрибутов хоста на корень разметки */
  const OWN = new Set(["data"]);
  function carry(host, root, used) {
    Array.prototype.forEach.call(host.attributes, (a) => {
      const n = a.name;
      if (OWN.has(n) || used.has(n)) return;
      if (n === "class") { a.value.split(/\s+/).filter(Boolean).forEach((c) => root.classList.add(c)); return; }
      if (n === "id") { if (!root.id) root.id = a.value; return; }
      if (n === "hidden") { root.hidden = true; return; }
      if (n === "slot") { root.setAttribute("slot", a.value); return; }
      if (n === "heading") { root.setAttribute("data-hb-heading", a.value); return; }
      if (n.indexOf("data-") === 0 || n.indexOf("aria-") === 0) { if (!root.hasAttribute(n)) root.setAttribute(n, a.value); }
    });
  }

  /* Атрибуты дочернего тега данных, которые переносятся на его отрисованный корень.
     roleOnly: data-roles, data-view, data-hb-except (права из mock.js); dataRest: все остальные data-* (data-ent, data-act, data-f, data-show-if ... живого режима).
     roleAttrs = roleOnly + dataRest. Строка дописывается в конец открывающего тега, а HTML-разбор оставляет первое значение повторного атрибута,
     поэтому атрибут, уже выставленный отрисовкой (data-open, data-key ...), не перекрывается. */
  const ROLE_ATTRS = ["data-roles", "data-view", "data-hb-except"];
  const attrStr = (x, list) => list.map((n) => (x.hasAttribute(n) ? " " + n + '="' + esc(x.getAttribute(n)) + '"' : "")).join("");
  const roleOnly = (x) => attrStr(x, ROLE_ATTRS);
  const dataRest = (x) => Array.prototype.filter.call(x.attributes, (a) => a.name.indexOf("data-") === 0 && ROLE_ATTRS.indexOf(a.name) < 0).map((a) => " " + a.name + '="' + esc(a.value) + '"').join("");
  const roleAttrs = (x) => roleOnly(x) + dataRest(x);

  const REG = {};
  /* def(тег, отрисовка(host, ctx) -> html, после(корень, все узлы, host)) */
  function def(tag, render, after, meta) {
    REG[tag] = { render: render, after: after, meta: meta || {} };
    class C extends HTMLElement {
      connectedCallback() {
        if (this.__hb) return;
        this.__hb = 1;
        const ctx = new Ctx(this);
        let html;
        try { html = render(this, ctx); } catch (e) { console.error("hb: ошибка отрисовки <" + tag + ">", e); return; }
        const tpl = document.createElement("template");
        tpl.innerHTML = html;
        const nodes = Array.from(tpl.content.childNodes);
        const root = nodes.find((n) => n.nodeType === 1);
        /* у .zk-page (display: contents) hidden не работает: права и классы - на первый элемент внутри */
        const target = root && root.classList.contains("zk-page") && root.firstElementChild ? root.firstElementChild : root;
        if (target) carry(this, target, ctx.used);
        this.replaceWith(...nodes);
        ctx.fill(nodes);
        if (after && root) { try { after(root, nodes, this, ctx); } catch (e) { console.error("hb: ошибка оживления <" + tag + ">", e); } }
      }
    }
    QUEUE.push([tag, C]);
  }
  const QUEUE = [];
  /* Все теги регистрируются разом в конце файла (после всех помощников), до DOMContentLoaded-обработчиков shell.js и mock.js */
  function boot() {
    QUEUE.forEach((q) => { if (!customElements.get(q[0])) { try { customElements.define(q[0], q[1]); } catch (e) { console.error("hb: тег " + q[0] + " не зарегистрирован", e); } } });
  }

  /* ---------- общие куски разметки (используют несколько компонентов) ---------- */

  /* HbField: div.field > label + контрол + подсказка + ошибка (parts.tsx:1244) */
  function fieldHtml(o) {
    const req = o.required ? '<span class="field__req" aria-hidden="true">*</span>' : "";
    const lab = o.label ? (o.legend ? "" : '<label for="' + esc(o.id) + '"' + (o.labelId ? ' id="' + esc(o.labelId) + '"' : "") + ">" + esc(o.label) + req + "</label>") : "";
    return '<div class="field' + (o.error ? " is-err" : "") + (o.cls ? " " + o.cls : "") + '">' + lab + o.control +
      (o.hint ? '<p class="field__hint" id="' + esc(o.id) + '-h">' + esc(o.hint) + "</p>" : "") +
      (o.error ? '<p class="field__err" id="' + esc(o.id) + '-e" role="alert">' + ic("circle-alert") + esc(o.error) + "</p>" : "") + "</div>";
  }
  const describedBy = (id, hint, err) => [hint ? id + "-h" : "", err ? id + "-e" : ""].filter(Boolean).join(" ");

  /* HbSelect: div.cs.has-val > button.cs__btn.select + div.cs__pop[hidden] > [input.cs__q] + ul.cs__list (HbSelect.tsx:109) */
  function selectHtml(o) {
    const id = o.id || uid("sel");
    const opts = o.options || [];
    let cur = opts.find((x) => x.selected) || (o.value != null ? opts.find((x) => String(x.value) === String(o.value)) : null);
    if (!cur && !o.placeholder) cur = opts[0];
    const shown = o.triggerLabel || (cur ? (cur.short || cur.text) : o.placeholder || "");
    const search = o.search === true || (o.search !== false && opts.length > 5) || o.remote;
    const cls = "cs__btn select" + (o.small ? " select--s" : "") + (o.size ? " select--" + o.size : "") + (o.pill ? " select--pill" : "");
    const lab = o.labelId ? ' aria-labelledby="' + esc(o.labelId) + " " + esc(id) + '-v"' : ' aria-label="' + esc(o.aria || o.placeholder || "Выбор") + '"';
    const items = opts.map((x, i) => {
      const sel = cur && x === cur;
      const rich = x.mark || x.meta;
      const inner = rich ? (x.mark ? '<span class="cs__av" aria-hidden="true">' + esc(x.mark) + "</span>" : "") + '<span class="cs__ot">' + x.html + "</span>" + (x.meta ? '<span class="cs__meta">' + esc(x.meta) + "</span>" : "") : x.html;
      return '<li id="' + esc(id) + "-o" + i + '" class="cs__opt' + (rich ? " has-meta" : "") + '" role="option" aria-selected="' + (sel ? "true" : "false") + '"' +
        (x.disabled ? ' aria-disabled="true"' : "") + ' data-value="' + esc(x.value) + '"' + (x.short ? ' data-short="' + esc(x.short) + '"' : "") + (x.attrs || "") + ">" + inner + "</li>";
    }).join("");
    return '<div class="cs has-val"' + (o.remote ? ' data-remote="' + esc(o.remote) + '"' : "") + ">" +
      '<button type="button" id="' + esc(id) + '" class="' + cls + '" aria-haspopup="listbox" aria-expanded="false" aria-controls="' + esc(id) + '-list"' + lab +
      (o.invalid ? ' aria-invalid="true"' : "") + (o.describedBy ? ' aria-describedby="' + esc(o.describedBy) + '"' : "") + (o.disabled ? " disabled" : "") + ">" +
      '<span class="cs__val" id="' + esc(id) + '-v" data-ph="' + esc(o.placeholder || "") + '">' + esc(shown) + "</span></button>" +
      '<div class="cs__pop" hidden>' +
      (search ? '<input type="search" class="cs__q input input--s" placeholder="' + esc(o.find || "Найти") + '" autocomplete="off" aria-label="Поиск по списку" aria-controls="' + esc(id) + '-list">' : "") +
      '<ul class="cs__list" id="' + esc(id) + '-list" role="listbox" tabindex="-1" aria-label="' + esc(o.aria || o.placeholder || "Выбор") + '">' + items +
      '<li class="cs__none" role="presentation" hidden>Ничего не нашлось</li>' +
      (o.remote ? '<li class="cs__none" role="status" hidden data-loading>' + esc(o.loadingText || "Загружаем...") + "</li>" : "") +
      "</ul></div></div>";
  }

  /* HbMultiSelect: div.cs.cs--multi (HbMultiSelect.tsx:54) */
  function multiHtml(o) {
    const id = o.id || uid("msel");
    const opts = o.options || [];
    const chosen = opts.filter((x) => x.selected);
    const val = o.filter || o.short ? o.placeholder : (chosen.map((x) => x.text).join(", ") || o.placeholder);
    const search = opts.length > 5;
    let lastGroup = "";
    const items = opts.map((x, i) => {
      let g = "";
      if (x.group && x.group !== lastGroup) { g = '<li class="cs__grp" role="presentation">' + esc(x.group) + "</li>"; lastGroup = x.group; }
      return g + '<li id="' + esc(id) + "-o" + i + '" class="cs__opt" role="option" aria-selected="' + (x.selected ? "true" : "false") + '"' +
        (x.disabled || x.count === "0" ? ' aria-disabled="true"' : "") + ' data-value="' + esc(x.value) + '"' + (x.attrs || "") + ">" + x.html +
        (x.count ? '<small class="note"> ' + esc(x.count) + "</small>" : "") + "</li>";
    }).join("");
    return '<div class="cs cs--multi' + (o.filter ? " cs--flt" : "") + (chosen.length ? " has-val" : "") + '"' + (o.max ? ' data-max="' + esc(o.max) + '"' : "") + ">" +
      '<button type="button" id="' + esc(id) + '" class="cs__btn select' + (o.compact ? " select--t" : "") + '" aria-haspopup="listbox" aria-expanded="false" aria-controls="' + esc(id) + '-list"' +
      (o.labelId ? ' aria-labelledby="' + esc(o.labelId) + '"' : ' aria-label="' + esc(o.aria || o.placeholder) + '"') + (o.disabled ? " disabled" : "") + ">" +
      '<span class="cs__val" id="' + esc(id) + '-v" data-ph="' + esc(o.placeholder || "") + '"' + (o.filter || o.short ? " data-fixed" : "") + ">" + esc(val) + "</span>" +
      (o.filter ? '<span class="cs__n" aria-hidden="true"' + (chosen.length ? "" : " hidden") + ">" + chosen.length + "</span>" : "") + "</button>" +
      '<div class="cs__pop" hidden>' +
      (search ? '<input type="search" class="cs__q input input--s" placeholder="Найти" autocomplete="off" aria-label="Поиск по списку" aria-controls="' + esc(id) + '-list">' : "") +
      '<ul class="cs__list" id="' + esc(id) + '-list" role="listbox" aria-multiselectable="true" tabindex="-1" aria-label="' + esc(o.aria || o.placeholder) + '">' + items +
      '<li class="cs__none" role="presentation" hidden>Ничего не нашлось</li></ul></div></div>';
  }

  /* HbSeg (до 3 значений) и HbChips (HbSeg.tsx:10, HbChips.tsx:125) */
  function segHtml(o) {
    const opts = o.options;
    if (!opts.some((x) => x.selected) && opts[0]) opts[0].selected = true;
    if (opts.length > 3 && !o.forceSeg) return chipsHtml({ options: opts, aria: o.aria, seg: true });
    const lab = (x) => (x.icon ? ic(x.icon, "ic--16") + "<span>" + x.html + "</span>" : x.html);
    return '<div class="seg' + (o.plain ? "" : " seg--s") + (o.fill ? " seg--fill" : "") + '" role="group" aria-label="' + esc(o.aria) + '">' +
      opts.map((x) => '<button type="button" aria-pressed="' + (x.selected ? "true" : "false") + '" data-value="' + esc(x.value) + '"' + (x.attrs || "") + ">" + lab(x) + "</button>").join("") + "</div>";
  }
  function chipsHtml(o) {
    const opts = o.options;
    if (!o.multiple && !o.none && !opts.some((x) => x.selected) && opts[0]) opts[0].selected = true;
    const cls = o.scroll ? "chips chips--scroll" : o.seg ? "chips chips--seg" : o.grid ? "chips chips--grid" : "chips";
    let style = "";
    if (o.grid) {
      const len = Math.max.apply(null, opts.map((x) => (x.text + (x.count || "")).length).concat([4]));
      style = ' style="--hb-chip-len:' + len + (o.columns ? ";grid-template-columns:repeat(" + o.columns + ", minmax(0, 1fr))" : "") + '"';
    }
    const n = opts.filter((x) => x.selected).length;
    return '<div class="' + cls + '" role="group" aria-label="' + esc(o.aria) + '"' + style + (o.multiple ? ' data-multiple=""' : "") + (o.max ? ' data-max="' + esc(o.max) + '"' : "") + ">" +
      opts.map((x) => {
        const off = x.disabled || (o.multiple && o.max && n >= o.max && !x.selected);
        return '<button type="button" class="pill" aria-pressed="' + (x.selected ? "true" : "false") + '"' + (off ? ' aria-disabled="true"' : "") + ' data-value="' + esc(x.value) + '"' + (x.attrs || "") + ">" +
          (x.icon ? ic(x.icon, "ic--16") : "") + x.html + (x.count ? "<small>" + esc(x.count) + "</small>" : "") + "</button>";
      }).join("") + "</div>";
  }

  /* HbBadge: span.badge.badge--{tone}.badge--txt (parts.tsx:171). Тона кита и статусы заявок */
  const TONE = { neutral: "muted", inWork: "ok", won: "done", overdue: "warn", refused: "err", warning: "warn", muted: "muted", ok: "ok", done: "done", warn: "warn", err: "err" };
  const STATUS = {
    new: ["Новая", "neutral"], unclassified: ["Неразобранная", "warning"], qualification: ["Квалификация", "neutral"],
    "in-work": ["В работе", "inWork"], selection: ["Подбор", "inWork"], showing: ["Показ", "inWork"], booking: ["Бронь", "inWork"],
    deal: ["Покупка", "won"], won: ["Покупка закрыта", "won"], paused: ["Пауза", "neutral"], overdue: ["Просрочена", "overdue"],
    lost: ["Потеряна", "refused"], spam: ["Спам", "refused"], deferred: ["Отложили покупку", "neutral"]
  };
  function badgeHtml(text, tone, icon) {
    const st = STATUS[tone];
    const t = TONE[st ? st[1] : tone] || "ok";
    return '<span class="badge badge--' + t + ' badge--txt">' + (icon ? ic(icon, "ic--16") : "") + esc(text || (st ? st[0] : "")) + "</span>";
  }

  /* плашка статуса со стрелкой внутри: та же badgeHtml, что в остальных списках */
  function valueBadgeHtml(text, status) {
    const html = badgeHtml(text, status || "neutral").replace(/<\/span>$/, ic("chevron-down", "ic--16") + "</span>");
    return String(text).length > 15 ? html : html.replace("badge--txt", "badge--txt is-nw");
  }

  /* HbAvatar: span.avatar (HbAvatar.tsx:21) */
  const initials = (name) => { const p = String(name || "").trim().split(/\s+/).filter(Boolean); return p.length ? (p[0][0] + (p[1] ? p[1][0] : "")).toUpperCase() : "?"; };
  function avatarHtml(name, size, glyph, photo) {
    const cls = "avatar" + (size && size !== "m" ? " avatar--" + size : "");
    const px = { s: 32, d: 44, m: 48, l: 64, xl: 72 }[size || "m"];
    const inner = photo ? '<img src="' + esc(photo) + '" alt="" width="' + px + '" height="' + px + '" loading="lazy" decoding="async">' : glyph ? ic(glyph) : esc(initials(name));
    return '<span class="' + cls + '" aria-hidden="true">' + inner + "</span>";
  }

  /* HbMenu: div.hbmenu > button[popovertarget] + ul.hbmenu__l[popover=auto] (HbMenu.tsx:83) */
  function menuHtml(o) {
    const id = o.id || uid("menu");
    const glyph = o.glyph ? '<span class="hbmenu__g" aria-hidden="true">' + esc(o.glyph) + "</span>" : ic(o.icon || "ellipsis");
    const trig = o.value
      /* значение, которое меняют прямо в строке таблицы: в покое читается как значение (или плашка), стрелка справа */
      ? '<button type="button" class="hbval' + (o.value === "badge" ? " hbval--badge" : "") + '" aria-haspopup="menu" aria-label="' + esc(o.aria || o.label) + '" popovertarget="' + id + '">' + (o.value === "badge" ? valueBadgeHtml(o.label) : "<span>" + esc(o.label) + "</span>" + ic("chevron-down", "ic--16")) + "</button>"
      : o.iconOnly
      ? '<button type="button" class="btn btn--icon btn--quiet" aria-haspopup="menu" aria-label="' + esc(o.aria || o.label) + '" title="' + esc(o.label) + '" popovertarget="' + id + '">' + glyph + "</button>"
      : '<button type="button" class="' + esc(o.triggerClass || "btn") + '" aria-haspopup="menu" aria-label="' + esc(o.aria || o.label) + '" popovertarget="' + id + '">' + (o.icon || o.glyph ? glyph : "") + "<span>" + esc(o.label) + "</span>" + (o.icon || o.glyph ? "" : ic("chevron-down", "ic--16")) + "</button>";
    const items = (o.items || []).map((x) => {
      const cls = "hbmenu__i" + (x.tone === "danger" ? " hbmenu__i--danger" : "");
      const inner = (x.icon ? ic(x.icon) : "") + (x.glyphOnly ? x.html : "<span>" + x.html + "</span>") + (x.current ? ic("check") : "");
      const extra = (x.roles ? ' data-roles="' + esc(x.roles) + '"' : "") + (x.view ? ' data-view="' + esc(x.view) + '"' : "") + (x.open ? ' data-open="' + esc(x.open) + '"' : "") + (x.insert ? ' data-insert="' + esc(x.insert) + '"' : "") + (x.react ? ' data-react="' + esc(x.react) + '"' : "") + (x.aria ? ' aria-label="' + esc(x.aria) + '"' : "") + (x.attrs || "");
      if (x.href) return '<li role="none"><a class="' + cls + '" role="menuitem" href="' + esc(x.href) + '"' + extra + ">" + inner + "</a></li>";
      return '<li role="none"><button type="button" class="' + cls + '" role="' + (x.current != null && x.radio ? "menuitemradio" : "menuitem") + '"' + (x.radio ? ' aria-checked="' + (x.current ? "true" : "false") + '"' : "") + (x.disabled ? " disabled" : "") + extra + ">" + inner + "</button></li>";
    }).join("");
    return '<div class="hbmenu">' + trig + '<ul id="' + id + '" class="hbmenu__l' + (o.grid ? " hbmenu__l--grid hbmenu__l--c" + (o.cols || 7) : "") + '" role="menu" aria-label="' + esc(o.aria || o.label) + '" popover="auto">' + items + "</ul></div>";
  }
  function menuItems(el) {
    return kids(el, "hb-item").map((i) => ({
      html: i.innerHTML.trim(), icon: at(i, "icon"), tone: at(i, "tone"), href: at(i, "href"), disabled: has(i, "disabled"),
      current: i.hasAttribute("current") ? has(i, "current") : null, radio: has(i, "radio"), open: at(i, "open"),
      roles: at(i, "data-roles"), view: at(i, "data-view"), attrs: dataRest(i)
    })).sort((a, b) => (a.tone === "danger") - (b.tone === "danger")); /* опасное всегда последним */
  }

  /* HbModal / HbDrawer на <dialog> (parts.tsx:824, :746) */
  const MODAL_W = { xs: "440px", m: "560px", w: "760px", xl: "1080px" };
  function modalHtml(o) {
    const w = MODAL_W[o.size] ? ' style="--hb-modal-w:' + MODAL_W[o.size] + '"' : "";
    return '<dialog class="modal' + (o.sticky ? " modal--sticky" : "") + (o.full ? " modal--full" : "") + '" id="' + esc(o.id) + '" aria-labelledby="' + esc(o.id) + '-h"' + w + ">" +
      '<form class="modal__in" method="dialog">' + (o.above ? '<div class="modal__above">' + o.above + "</div>" : "") +
      '<div class="modal__head"><h2 id="' + esc(o.id) + '-h">' + (o.icon ? ic(o.icon) + " " : "") + esc(o.title) + "</h2>" +
      '<button type="button" class="btn btn--icon btn--quiet btn--round x" aria-label="' + esc(o.closeLabel || "Закрыть") + '"' + (o.static ? " disabled" : "") + ">" + ic("x") + "</button></div>" +
      '<div class="modal__body' + (o.stack ? " stack" : "") + '">' + o.body + "</div>" +
      (o.foot != null ? '<div class="modal__foot' + (o.confirm ? " modal__foot--confirm" : "") + '">' + o.foot + "</div>" : "") + "</form></dialog>";
  }
  function drawerHtml(o) {
    const cls = "drawer" + (o.bottom ? " drawer--bottom" + (o.center ? " drawer--center" : "") : "");
    return '<dialog class="' + cls + '" id="' + esc(o.id) + '" aria-labelledby="' + esc(o.id) + '-h"' + (o.width ? ' style="--hb-drawer-w:' + esc(o.width) + 'px"' : "") + ">" +
      '<div class="drawer__head' + (o.eyebrow ? " drawer__head--eb" : "") + '">' + (o.eyebrow ? '<p class="eyebrow drawer__eb">' + esc(o.eyebrow) + "</p>" : "") +
      '<h2 id="' + esc(o.id) + '-h">' + esc(o.title) + "</h2>" + (o.titleExtra ? '<span class="drawer__st">' + o.titleExtra + "</span>" : "") + (o.headExtra || "") +
      '<button type="button" class="btn btn--icon btn--quiet btn--round x" aria-label="' + esc(o.closeLabel || "Закрыть") + '">' + ic("x") + "</button></div>" +
      '<div class="drawer__body">' + o.body + "</div>" + (o.foot ? '<div class="drawer__foot">' + o.foot + "</div>" : "") + "</dialog>";
  }

  /* HbEmpty: div.empty (parts.tsx:288) с рисунком HbEmptyArt (HbEmptyArt.tsx) */
  const ART = {
    clients: '<circle class="il-bg" cx="80" cy="60" r="48"/><path class="il-fa" d="M50 44 80 20l30 24"/><g><circle class="il-sunk il-st" cx="48" cy="66" r="9"/><path class="il-sunk il-st" d="M30 96c0-11 7-18 18-18s18 7 18 18z"/></g><g><circle class="il-sunk il-st" cx="112" cy="66" r="9"/><path class="il-sunk il-st" d="M94 96c0-11 7-18 18-18s18 7 18 18z"/></g><circle class="il-paper il-sa" cx="80" cy="58" r="12"/><path class="il-tint il-sa" d="M55 98c0-15 10-25 25-25s25 10 25 25z"/><path class="il-ln2" d="M26 100h108"/>',
    messages: '<circle class="il-bg" cx="80" cy="58" r="48"/><path class="il-paper il-st" d="M34 32h64a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10H62l-14 12V74h-14a10 10 0 0 1-10-10V42a10 10 0 0 1 10-10z" transform="translate(0 -2)"/><path class="il-ln2" d="M46 46h40M46 58h26"/><path class="il-tint il-sa" d="M70 54h54a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10h-6v12l-14-12H70a10 10 0 0 1-10-10V64a10 10 0 0 1 10-10z" transform="translate(-4 -4)"/><circle class="il-acc" cx="78" cy="78" r="4"/><circle class="il-acc" cx="92" cy="78" r="4"/><circle class="il-acc" cx="106" cy="78" r="4"/>',
    calendar: '<circle class="il-bg" cx="80" cy="58" r="48"/><rect class="il-paper il-st" x="42" y="28" width="76" height="66" rx="12"/><path class="il-tint il-st" d="M42 40a12 12 0 0 1 12-12h52a12 12 0 0 1 12 12v8H42z"/><path class="il-ln" d="M62 20v14M98 20v14"/><g class="il-sunk"><circle cx="60" cy="62" r="3.5"/><circle cx="80" cy="62" r="3.5"/><circle cx="100" cy="62" r="3.5"/><circle cx="60" cy="78" r="3.5"/><circle cx="80" cy="78" r="3.5"/></g><circle class="il-acc" cx="108" cy="86" r="17"/><path class="il-wh" d="m100 86 6 6 11-12"/>',
    collections: '<circle class="il-bg" cx="80" cy="58" r="48"/><rect class="il-sunk il-st" x="32" y="34" width="54" height="62" rx="10" transform="rotate(-9 59 65)"/><rect class="il-tint il-sa" x="76" y="30" width="54" height="62" rx="10" transform="rotate(8 103 61)"/><rect class="il-paper il-st" x="54" y="22" width="56" height="70" rx="10"/><rect class="il-tint" x="61" y="29" width="42" height="30" rx="6"/><path class="il-fp" d="M69 54V44l12-9 12 9v10z"/><path class="il-ln2" d="M62 70h34M62 80h22"/><circle class="il-acc" cx="108" cy="26" r="11"/><path class="il-wh" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" transform="translate(100.4 18.6) scale(.64)"/>',
    money: '<circle class="il-bg" cx="80" cy="58" r="48"/><rect class="il-paper il-st" x="32" y="38" width="80" height="48" rx="9"/><path class="il-ln2" d="M42 50h12M90 74h12"/><circle class="il-tint il-sa" cx="72" cy="62" r="11"/><circle class="il-acc" cx="112" cy="82" r="17"/><circle class="il-wh" cx="112" cy="82" r="8"/><path class="il-ln2" d="M26 100h108"/>',
    documents: '<circle class="il-bg" cx="80" cy="58" r="48"/><rect class="il-sunk il-st" x="36" y="30" width="56" height="66" rx="9" transform="rotate(-8 64 63)"/><path class="il-paper il-st" d="M60 22h34l20 20v44a9 9 0 0 1-9 9H60a9 9 0 0 1-9-9V31a9 9 0 0 1 9-9z"/><path class="il-tint il-sa" d="M94 22v14a6 6 0 0 0 6 6h14z"/><path class="il-ln2" d="M62 58h38M62 70h38M62 82h24"/><rect class="il-acc" x="62" y="40" width="20" height="8" rx="4"/>',
    search: '<circle class="il-bg" cx="80" cy="58" r="48"/><circle class="il-paper il-sa" cx="72" cy="52" r="24"/><path class="il-ln2" d="M60 52h24"/><path class="il-fa" d="m90 70 20 20" style="stroke-width:5"/><circle class="il-acc" cx="112" cy="30" r="5"/><circle class="il-sunk il-st" cx="34" cy="78" r="5"/>',
    general: '<circle class="il-bg" cx="80" cy="58" r="48"/><path class="il-paper il-st" d="M34 66 46 42h68l12 24v22a8 8 0 0 1-8 8H42a8 8 0 0 1-8-8z"/><path class="il-tint il-st" d="M34 66h30l6 10h20l6-10h30"/><path class="il-ln2" d="M26 100h108"/><circle class="il-acc" cx="112" cy="28" r="6"/><path class="il-fa" d="M80 20v10M66 24l5 8M94 24l-5 8"/>'
  };
  const ART_BY_ICON = {
    users: "clients", "users-round": "clients", "user-check": "clients", "circle-user": "clients", briefcase: "clients",
    "message-circle": "messages", "messages-square": "messages", mic: "messages", "phone-call": "messages", bell: "messages",
    calendar: "calendar", clock: "calendar", timer: "calendar", history: "calendar",
    "folder-heart": "collections", layers: "collections", share: "collections", star: "collections", link: "collections", building: "collections", "building-2": "collections",
    coins: "money", wallet: "money", folder: "documents", "file-text": "documents", "clipboard-list": "documents", scale: "documents", list: "documents",
    search: "search", "search-x": "search"
  };
  function emptyHtml(o) {
    const kind = o.kind || "genuine";
    const kc = { restricted: " empty--restricted", error: " empty--error", filtered: " empty--search" }[kind] || "";
    const plainKind = kind === "restricted" || kind === "error";
    const art = o.art || (kind === "filtered" ? "search" : ART_BY_ICON[o.icon] || "general");
    const pic = plainKind ? '<span class="empty__ic" aria-hidden="true">' + ic(o.icon || (kind === "error" ? "circle-alert" : "lock")) + "</span>"
      : '<svg class="empty__il" viewBox="0 0 160 112" aria-hidden="true" focusable="false">' + (ART[art] || ART.general) + "</svg>";
    return '<div class="empty' + kc + " empty--art" + (o.compact ? " empty--compact" : "") + '" role="' + (kind === "error" ? "alert" : "status") + '">' + pic +
      '<div class="empty__tx"><p class="empty__t">' + esc(o.title) + "</p>" + (o.body || "") + (o.action || "") + "</div></div>";
  }

  /* HbStatStrip: div.sstrip (lead-parts.tsx:71) */
  function stripHtml(items, o) {
    const cols = o.cols && o.cols !== 4 ? " sstrip--" + o.cols : "";
    return '<div class="sstrip' + cols + (o.lg ? " sstrip--lg" : "") + '" role="group" aria-label="' + esc(o.aria || "Показатели") + '">' +
      items.map((x) => {
        const cls = [x.tone === "zero" ? "is-zero" : x.tone === "bad" ? "is-bad" : "", x.current ? "is-cur" : ""].filter(Boolean).join(" ");
        const tip = x.tip ? ' <button type="button" class="infotip" aria-label="Пояснение: ' + esc(x.label) + '" data-tip="\n' + esc(x.tip) + '" aria-description="' + esc(x.tip) + '">' + ic("info") + "</button>" : "";
        return "<div" + (cls ? ' class="' + cls + '"' : "") + (x.attrs || "") + "><b>" + esc(x.value) + "</b><span>" + esc(x.label) + tip + "</span>" + (x.small ? "<small>" + esc(x.small) + "</small>" : "") + "</div>";
      }).join("") + "</div>";
  }

  window.HB = {
    version: "1.0", esc: esc, ic: ic, uid: uid, has: has, at: at, kids: kids, options: option, def: def, REG: REG,
    selectHtml: selectHtml, multiHtml: multiHtml, segHtml: segHtml, chipsHtml: chipsHtml, badgeHtml: badgeHtml, valueBadgeHtml: valueBadgeHtml,
    avatarHtml: avatarHtml, menuHtml: menuHtml, modalHtml: modalHtml, drawerHtml: drawerHtml, emptyHtml: emptyHtml, fieldHtml: fieldHtml, STATUS: STATUS
  };

  /* =====================================================================================
     ПОВЕДЕНИЕ (делегировано на document): работает и для разметки кита, написанной руками
     ===================================================================================== */
  const fire = (el, name, detail) => el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: detail }));

  /* ---------- выпадающие списки HbSelect / HbMultiSelect / HbRemoteSelect ---------- */
  /* вниз, если помещается; иначе вверх; не помещается никуда - сторона побольше, высота ограничена, прокрутка внутри (scroller) */
  function fitTop(pop, r, gap, scroller) {
    scroller.style.maxHeight = "";
    let h = pop.offsetHeight;
    const below = window.innerHeight - r.bottom - gap - 8, above = r.top - gap - 8;
    if (h > below && h > above) {
      const room = Math.max(96, Math.min(window.innerHeight - 16, Math.max(below, above)));
      scroller.style.maxHeight = Math.max(48, scroller.offsetHeight - (h - room)) + "px";
      scroller.style.overflowY = "auto";
      h = pop.offsetHeight;
    }
    const top = h <= below || (h > above && below >= above) ? r.bottom + gap : r.top - h - gap;
    return Math.max(8, Math.min(top, window.innerHeight - h - 8));
  }
  function placeFixed(pop, anchor, gap) {
    const r = anchor.getBoundingClientRect();
    pop.style.minWidth = r.width + "px";
    pop.style.left = "0px"; pop.style.top = "0px";
    const w = pop.offsetWidth;
    let left = Math.min(r.left, window.innerWidth - w - 8);
    pop.style.left = Math.max(8, left) + "px";
    pop.style.top = fitTop(pop, r, gap || 4, pop.querySelector(".cs__list") || pop) + "px";
  }
  function csClose(cs, focus) {
    if (!cs || !cs.classList.contains("is-open")) return;
    cs.classList.remove("is-open");
    const btn = cs.querySelector(".cs__btn"), pop = cs.querySelector(".cs__pop");
    btn.setAttribute("aria-expanded", "false");
    if (pop) { if (pop.matches("[popover]:popover-open")) pop.hidePopover(); pop.hidden = true; }
    if (focus) btn.focus();
  }
  function csCloseAll(except) { document.querySelectorAll(".cs.is-open").forEach((c) => { if (c !== except) csClose(c); }); }
  function csOpen(cs) {
    csCloseAll(cs);
    const btn = cs.querySelector(".cs__btn"), pop = cs.querySelector(".cs__pop");
    if (!pop || btn.disabled) return;
    cs.classList.add("is-open");
    btn.setAttribute("aria-expanded", "true");
    pop.hidden = false;
    /* верхний слой: таблица и оболочка кабинета не обрезают список и не становятся точкой отсчёта для position: fixed */
    if (pop.showPopover) { pop.setAttribute("popover", "manual"); if (!pop.matches(":popover-open")) pop.showPopover(); }
    const q = pop.querySelector(".cs__q");
    if (q) { q.value = ""; csFilter(cs, ""); }
    placeFixed(pop, btn, 4);
    cs.__top = btn.getBoundingClientRect().top;
    cs.__at = Date.now();
    const sel = [pop.querySelector('.cs__opt[aria-selected="true"]'), ...pop.querySelectorAll(".cs__opt:not([hidden])")].find((x) => x && x.getClientRects().length);
    csAct(cs, sel);
    (q || pop.querySelector(".cs__list")).focus({ preventScroll: true });
  }
  function csAct(cs, li) {
    cs.querySelectorAll(".cs__opt.is-act").forEach((x) => x.classList.remove("is-act"));
    if (!li) return;
    li.classList.add("is-act");
    const list = cs.querySelector(".cs__list"), q = cs.querySelector(".cs__q");
    (q || list).setAttribute("aria-activedescendant", li.id);
    /* прокручивается только список: scrollIntoView двигал страницу, пока список ещё не поставлен, и тот сразу закрывался */
    const lr = list.getBoundingClientRect(), ir = li.getBoundingClientRect();
    if (ir.top < lr.top) list.scrollTop -= lr.top - ir.top; else if (ir.bottom > lr.bottom) list.scrollTop += ir.bottom - lr.bottom;
  }
  function csFilter(cs, text) {
    const t = plain(text).trim();
    let any = false;
    /* номер телефона ищется и без пробелов, целиком и по части */
    const d = /^[\d\s+()-]+$/.test(t) ? t.replace(/\D/g, "") : "";
    cs.querySelectorAll(".cs__opt").forEach((li) => { const ok = !t || plain(li.textContent).indexOf(t) >= 0 || (d.length >= 3 && li.textContent.replace(/[\s()-]/g, "").indexOf(d) >= 0); li.hidden = !ok; any = any || ok; });
    cs.querySelectorAll(".cs__grp").forEach((g) => { g.hidden = !!t; });
    const none = cs.querySelector(".cs__none:not([data-loading])");
    if (none) none.hidden = any;
    csAct(cs, cs.querySelector(".cs__opt:not([hidden])"));
  }
  function csSync(cs) {
    const val = cs.querySelector(".cs__val");
    const chosen = Array.from(cs.querySelectorAll('.cs__opt[aria-selected="true"]'));
    if (cs.classList.contains("cs--multi")) {
      cs.classList.toggle("has-val", chosen.length > 0);
      const n = cs.querySelector(".cs__n");
      if (n) { n.textContent = chosen.length; n.hidden = !chosen.length; }
      if (!val.hasAttribute("data-fixed")) val.textContent = chosen.map((x) => x.firstChild.textContent.trim()).join(", ") || val.getAttribute("data-ph");
      const max = parseInt(cs.getAttribute("data-max") || "0", 10);
      if (max) cs.querySelectorAll(".cs__opt").forEach((li) => { if (li.getAttribute("aria-selected") !== "true") li.toggleAttribute("aria-disabled", chosen.length >= max); });
    } else {
      const li = chosen[0];
      if (li) val.textContent = li.getAttribute("data-short") || (li.querySelector(".cs__ot") || li).textContent.trim();
      else if (val.getAttribute("data-ph")) val.textContent = val.getAttribute("data-ph"); /* выбор снят программно: снова подпись-заглушка (живой режим: «Новый статус» после «Сохранить») */
    }
  }
  function csPick(cs, li) {
    if (!li || li.getAttribute("aria-disabled") === "true") return;
    if (cs.classList.contains("cs--multi")) {
      li.setAttribute("aria-selected", li.getAttribute("aria-selected") === "true" ? "false" : "true");
      csSync(cs);
      fire(cs, "hb-change", { values: Array.from(cs.querySelectorAll('.cs__opt[aria-selected="true"]')).map((x) => x.getAttribute("data-value")) });
      return;
    }
    cs.querySelectorAll(".cs__opt").forEach((x) => x.setAttribute("aria-selected", x === li ? "true" : "false"));
    csSync(cs);
    csClose(cs, true);
    fire(cs, "hb-change", { value: li.getAttribute("data-value"), label: li.textContent.trim() });
  }
  /* Программный выбор значения (для сброса фильтров и пресетов) */
  function csSet(cs, value) {
    if (cs.classList.contains("cs--multi")) {
      const vs = Array.isArray(value) ? value : [];
      cs.querySelectorAll(".cs__opt").forEach((x) => x.setAttribute("aria-selected", vs.indexOf(x.getAttribute("data-value")) >= 0 ? "true" : "false"));
    } else cs.querySelectorAll(".cs__opt").forEach((x) => x.setAttribute("aria-selected", x.getAttribute("data-value") === String(value) ? "true" : "false"));
    csSync(cs);
  }
  const csValue = (cs) => {
    const ch = Array.from(cs.querySelectorAll('.cs__opt[aria-selected="true"]')).map((x) => x.getAttribute("data-value"));
    return cs.classList.contains("cs--multi") ? ch : ch[0];
  };
  let remoteTimer = 0;
  document.addEventListener("input", (e) => {
    const q = e.target.closest && e.target.closest(".cs__q");
    if (!q) return;
    const cs = q.closest(".cs");
    if (cs.hasAttribute("data-remote")) {
      const load = cs.querySelector("[data-loading]");
      cs.querySelectorAll(".cs__opt").forEach((li) => { li.hidden = true; });
      cs.querySelectorAll(".cs__none:not([data-loading])").forEach((x) => { x.hidden = true; });
      if (load) load.hidden = false;
      clearTimeout(remoteTimer);
      remoteTimer = setTimeout(() => { if (load) load.hidden = true; csFilter(cs, q.value); }, 450);
    } else csFilter(cs, q.value);
  });

  /* ---------- меню «⋯» HbMenu (popover="auto") ---------- */
  document.addEventListener("toggle", (e) => {
    const l = e.target;
    if (!l.classList || !l.classList.contains("hbmenu__l")) return;
    if (e.newState === "open") {
      const btn = l.parentElement.querySelector("[popovertarget]");
      const r = btn.getBoundingClientRect();
      const w = l.offsetWidth;
      let left = r.right - w < 8 ? r.left : r.right - w;
      if (left + w > window.innerWidth - 8) left = window.innerWidth - w - 8;
      l.style.left = Math.max(8, left) + "px"; l.style.top = fitTop(l, r, 4, l) + "px";
      l.setAttribute("data-placed", "1");
      btn.setAttribute("aria-expanded", "true");
      const first = Array.from(l.querySelectorAll(".hbmenu__i:not([disabled])")).find((x) => x.getClientRects().length); /* пункт, скрытый правами или условием, фокус не принимает */
      if (first) { l.scrollTop = 0; first.focus({ preventScroll: true }); }
    } else {
      l.removeAttribute("data-placed");
      const btn = l.parentElement.querySelector("[popovertarget]");
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  }, true);

  /* ---------- окна и шторки на <dialog> ---------- */
  function dlgOpen(d, opener) {
    if (!d) return;
    if (d.localName !== "dialog") { d.hidden = false; d.classList.add("is-open"); return; }
    d.hidden = false;
    d.__opener = opener || document.activeElement;
    const pop = d.__opener.closest && d.__opener.closest(".hbmenu__l");
    if (pop && pop.id) d.__opener = document.querySelector('[popovertarget="' + pop.id + '"]') || d.__opener;
    /* Esc закрывает окно сам браузер, мимо dlgClose: фокус возвращается на кнопку меню, а не на строку под ней */
    if (!d.__escBack) { d.__escBack = true; d.addEventListener("close", () => setTimeout(() => { const o = d.__opener; if (!d.open && o && o.isConnected && o.hasAttribute("popovertarget")) o.focus({ preventScroll: true }); }, 0)); }
    setTimeout(() => { if (d.open && !d.__touched) dlgSnap(d); }, 0);
    d.__was = null; d.__touched = false;
    /* data-quick: действие обратимое и повседневное, вместо вопроса сразу выполняется, в сообщении есть «Отменить» */
    if (d.hasAttribute("data-quick") && opener) { setTimeout(() => { const f = d.querySelector("form.modal__in"); if (f) f.requestSubmit(); }, 0); return; }
    if (!d.open) { try { d.showModal(); } catch (err) { d.setAttribute("open", ""); } }
    const af = d.querySelector("[data-autofocus]");
    /* в окне с формой курсор сразу в первом поле, а не на крестике */
    const ff = !af && d.classList.contains("modal") && Array.from(d.querySelectorAll(".modal__body :is(input:not([type=hidden],[type=checkbox],[type=radio],[type=file],[type=search]),textarea,.cs__btn)")).find((x) => !x.disabled && !x.readOnly && x.getClientRects().length);
    if (af || ff) (af || ff).focus();
    if (opener && opener.hasAttribute("aria-expanded")) opener.setAttribute("aria-expanded", "true");
  }
  function dlgClose(d) {
    if (!d) return;
    if (d.open && d.close) d.close(); else d.removeAttribute("open");
    d.classList.remove("is-open");
    const op = d.__opener;
    if (op && op.hasAttribute && op.hasAttribute("aria-expanded")) op.setAttribute("aria-expanded", "false");
    if (op && op.focus) op.focus({ preventScroll: true });
  }

  /* изменения не теряются от крестика, «Отмены», Esc и щелчка по фону: сначала вопрос. Изменением считается и список, и флажок, и переключатель, и дата */
  const DLG_CTL = "textarea,input:not([readonly],[type=hidden],[type=search],[type=file],[type=submit],[type=button],.cs__q,[data-hb-filter],[data-word]),.cs,.pill[aria-pressed],.seg>button[aria-pressed],[role=switch]";
  const ctlVal = (x) => x.classList.contains("cs") ? Array.from(x.querySelectorAll('.cs__opt[aria-selected="true"]'), (o) => o.getAttribute("data-value")).join("|")
    : x.matches("[type=checkbox],[type=radio]") ? (x.checked ? "1" : "") : x.matches("button,[role=switch]") ? x.getAttribute("aria-pressed") || x.getAttribute("aria-checked") || "" : x.value;
  const dlgChanged = (d) => (d.__was || []).filter((p) => p[0].isConnected && ctlVal(p[0]) !== p[1]);
  const dlgSnap = (d) => { d.__was = Array.from(d.querySelectorAll(DLG_CTL), (x) => [x, ctlVal(x)]); d.__files = d.querySelectorAll(".files li").length; d.__touched = false; };
  /* спрашиваем, только если в окне есть что сохранять: набранный текст либо кнопка действия в подвале */
  function dlgDirty(d) {
    if (!d.__touched) return false;
    const typed = dlgChanged(d).some((p) => p[0].matches("textarea,input:not([type=checkbox],[type=radio],[role=combobox])") && p[0].value.trim());
    if (typed) return true;
    const saves = d.querySelector("[type=submit],:is(.modal__foot,.drawer__foot) :is([data-act],.btn--acc:not([data-hb-close]))");
    return !!saves && (dlgChanged(d).length > 0 || d.querySelectorAll(".files li").length > d.__files);
  }
  function dlgReset(d) {
    dlgChanged(d).forEach((p) => {
      const x = p[0];
      if (x.classList.contains("cs")) csSet(x, x.classList.contains("cs--multi") ? p[1].split("|").filter(Boolean) : p[1]);
      else if (x.matches("[type=checkbox],[type=radio]")) { x.checked = p[1] === "1"; fire(x, "change"); }
      else if (x.matches("button,[role=switch]")) x.setAttribute(x.hasAttribute("aria-pressed") ? "aria-pressed" : "aria-checked", p[1]);
      else { x.value = p[1]; fire(x, "input"); fire(x, "change"); }
    });
    Array.from(d.querySelectorAll(".files li")).slice(d.__files).forEach((li) => li.remove());
    d.querySelectorAll(".field.is-err").forEach((f) => { f.classList.remove("is-err"); f.querySelectorAll(".field__err").forEach((p) => p.remove()); });
    const sum = d.querySelector("[data-live-sum]"); if (sum) sum.remove();
    d.__touched = false;
  }
  function dlgAsk(d) {
    if (d.id === "hb-keep" || !dlgDirty(d)) { dlgClose(d); return; }
    let k = document.getElementById("hb-keep");
    if (!k) {
      const t = document.createElement("template");
      t.innerHTML = modalHtml({ id: "hb-keep", title: "Закрыть без сохранения?", size: "xs", confirm: true, body: "<p>Изменения пропадут.</p>",
        foot: '<button type="button" class="btn" data-keep-drop data-hb-proxy>Закрыть без сохранения</button><button type="button" class="btn btn--acc" data-autofocus data-hb-close>Вернуться к вводу</button>' });
      k = t.content.firstElementChild;
      document.body.appendChild(k);
      k.querySelector("[data-keep-drop]").addEventListener("click", () => { dlgClose(k); dlgReset(k.__for); dlgClose(k.__for); });
    }
    const back = document.activeElement;
    k.__for = d;
    dlgOpen(k, d.contains(back) ? back : null);
  }
  ["pointerdown", "keydown", "input"].forEach((type) => document.addEventListener(type, (e) => {
    const d = e.isTrusted && e.target.closest && e.target.closest("dialog");
    if (!d || d.id === "hb-keep") return;
    /* до первого действия человека значения могла проставить сама страница: сравниваем с тем, что он увидел */
    if (!d.__was || !d.__touched && type !== "input") dlgSnap(d);
    d.__touched = true;
  }, true));
  /* действие окна выполнено: введённое уже сохранено */
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("dialog [data-act], dialog [type=submit]"); if (b) { const d = b.closest("dialog"); setTimeout(() => { if (!d.querySelector(".field.is-err")) dlgSnap(d); }, 0); } });
  document.addEventListener("cancel", (e) => { const d = e.target; if (d.localName === "dialog" && d.id !== "hb-keep" && !document.querySelector(".dpick__pop") && dlgDirty(d)) { e.preventDefault(); dlgAsk(d); } }, true);

  /* на время «сохранения» кнопка занята: второй щелчок ничего не делает */
  const BUSY = { "Сохранить": "Сохранение...", "Отправить": "Отправка...", "Добавить": "Сохранение...", "Создать": "Создание...", "Сгенерировать": "Генерация..." };
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(":is(.modal__foot,.drawer__foot) button");
    if (!b || b.__go) return;
    if (b.getAttribute("aria-busy") === "true") { e.preventDefault(); e.stopImmediatePropagation(); return; }
    const word = b.textContent.trim().split(/\s+/)[0];
    if (!BUSY[word]) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const html = b.innerHTML;
    b.setAttribute("aria-busy", "true"); b.setAttribute("aria-disabled", "true"); b.textContent = BUSY[word];
    setTimeout(() => { b.innerHTML = html; b.removeAttribute("aria-busy"); b.removeAttribute("aria-disabled"); b.__go = true; b.click(); b.__go = false; }, 700);
  }, true);

  /* ---------- подсказка [data-tip] (одна плашка .tip на страницу, как hb-ui.js) ---------- */
  let tipEl = null, tipFor = null;
  function tipShow(t) {
    const text = (t.getAttribute("data-tip") || "").replace(/^\n/, "");
    if (!text) return;
    if (!tipEl) { tipEl = document.createElement("div"); tipEl.className = "tip"; tipEl.setAttribute("role", "tooltip"); tipEl.hidden = true; tipEl.style.pointerEvents = "auto"; tipEl.style.userSelect = "text"; }
    /* окно и карточка лежат в верхнем слое браузера: плашка живёт внутри них, иначе она рисуется под ними */
    const host = t.closest("dialog[open]") || document.querySelector("body.hb") || document.body;
    if (tipEl.parentNode !== host) host.appendChild(tipEl);
    tipEl.style.transform = "none";
    tipEl.textContent = text; tipEl.hidden = false; tipFor = t;
    const r = t.getBoundingClientRect(), zero = tipEl.getBoundingClientRect();
    const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    let x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    let y = r.top - h - 8;
    if (y < 8) y = r.bottom + 8;
    tipEl.style.transform = "translate(" + Math.round(x - zero.left) + "px," + Math.round(y - zero.top) + "px)";
  }
  function tipHide() { if (tipEl) tipEl.hidden = true; tipFor = null; }
  /* с элемента на саму подсказку можно перевести курсор: прячется с небольшой задержкой и не прячется, пока курсор на ней */
  let tipT = 0, tipIn = 0;
  document.addEventListener("mouseover", (e) => {
    const t = e.target.closest && e.target.closest("[data-tip]");
    clearTimeout(tipT); clearTimeout(tipIn);
    if (tipEl && tipEl.contains(e.target)) return;
    if (t && t !== tipFor) tipIn = setTimeout(() => tipShow(t), 180); else if (!t && tipFor) tipT = setTimeout(tipHide, 250);
  });
  document.addEventListener("focusin", (e) => { const t = e.target.closest && e.target.closest("[data-tip]"); if (t) tipShow(t); else tipHide(); });

  /* Safari не ставит фокус на кнопку по нажатию, на телефоне нет наведения: «i» открывается и нажатием */
  document.addEventListener("click", (e) => { const t = e.target.closest && e.target.closest(".infotip"); if (t) { clearTimeout(tipT); tipShow(t); } else if (tipFor) tipHide(); }, true);

  /* ---------- щелчки ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!t.closest) return;
    /* «только просмотр» из mock.js: элемент виден, но не нажимается */
    const ro = t.closest(".is-readonly");
    if (ro) { e.preventDefault(); e.stopImmediatePropagation(); return; }

    /* выпадающий список */
    const btn = t.closest(".cs__btn");
    if (btn) { const cs = btn.closest(".cs"); if (cs.classList.contains("is-open")) csClose(cs); else csOpen(cs); return; }
    const opt = t.closest(".cs__opt");
    if (opt) { csPick(opt.closest(".cs"), opt); return; }
    if (!t.closest(".cs__pop")) csCloseAll();

    /* пункт меню закрывает меню; пункт с data-insert вставляет текст в поле ввода рядом */
    const mi = t.closest(".hbmenu__i");
    if (mi) {
      const l = mi.closest(".hbmenu__l");
      if (mi.hasAttribute("data-insert")) {
        const ta = mi.closest(".mcomp") && mi.closest(".mcomp").querySelector("textarea");
        if (ta) { ta.value += mi.getAttribute("data-insert"); fire(ta, "input"); ta.focus(); }
      }
      if (l && l.hidePopover) { try { l.hidePopover(); } catch (err) { /* уже закрыт */ } }
    }

    /* открыть окно или шторку */
    const op = t.closest("[data-open],[aria-haspopup='dialog'][aria-controls]");
    if (op && !(op.hasAttribute("data-hb-row") && t.closest("a,button,input,label,.cs,.hbmenu"))) {
      const id = op.getAttribute("data-open") || op.getAttribute("aria-controls");
      const d = document.getElementById(id);
      if (d) { e.preventDefault(); dlgOpen(d, op); }
    }
    /* закрыть: крестик в шапке, data-close, кнопка подвала с data-hb-close, щелчок по фону */
    const dlg = t.closest("dialog");
    if (dlg) {
      if (t === dlg && !dlg.hasAttribute("data-static")) { dlgAsk(dlg); return; }
      if (t.closest(".modal__head > .x, .drawer__head > .x")) { e.preventDefault(); dlgAsk(dlg); return; }
      const cb = t.closest("[data-close], [data-hb-close]");
      /* «Отмена» после изменений сначала спрашивает; кнопка с действием это сохранение */
      if (cb) { e.preventDefault(); if (!cb.hasAttribute("data-act")) dlgAsk(dlg); else dlgClose(dlg); return; }
    }

    /* вкладки HbTabs (кнопки role=tab) */
    const tab = t.closest('[role="tab"]');
    if (tab && tab.closest('.tabs__list[role="tablist"]')) { tabSelect(tab); return; }

    /* сегмент .seg и ряды чипов/подразделов: один или несколько нажатых */
    const sb = t.closest(".seg > button");
    if (sb && sb.getAttribute("aria-disabled") !== "true") {
      Array.from(sb.parentElement.children).forEach((b) => b.setAttribute("aria-pressed", b === sb ? "true" : "false"));
      fire(sb.parentElement, "hb-change", { value: sb.getAttribute("data-value") || sb.textContent.trim() });
      return;
    }
    const pill = t.closest(':is(.chips, .fpills)[role="group"] > .pill');
    if (pill && pill.getAttribute("aria-disabled") !== "true") {
      const box = pill.parentElement;
      if (box.hasAttribute("data-multiple")) {
        pill.setAttribute("aria-pressed", pill.getAttribute("aria-pressed") === "true" ? "false" : "true");
        const max = parseInt(box.getAttribute("data-max") || "0", 10);
        if (max) { const n = box.querySelectorAll('.pill[aria-pressed="true"]').length; box.querySelectorAll(".pill").forEach((p) => { if (p.getAttribute("aria-pressed") !== "true") p.toggleAttribute("aria-disabled", n >= max); }); }
      } else Array.from(box.children).forEach((b) => b.setAttribute("aria-pressed", b === pill ? "true" : "false"));
      fire(box, "hb-change", { value: pill.getAttribute("data-value") || pill.textContent.trim() });
      return;
    }
    const sf = t.closest("button.stat--filter");
    if (sf) {
      Array.from(sf.parentElement.querySelectorAll("button.stat--filter")).forEach((b) => b.setAttribute("aria-pressed", b === sf ? "true" : "false"));
      fire(sf.parentElement, "hb-change", { value: sf.getAttribute("data-value") });
      return;
    }
    /* номер страницы в подвале списка */
    const pg = t.closest(".clfoot__num");
    if (pg) { pg.parentElement.querySelectorAll(".clfoot__num").forEach((b) => { const on = b === pg; b.classList.toggle("is-on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }); }
  }, true);

  /* Esc и клавиши в открытом списке */
  document.addEventListener("keydown", (e) => {
    const cs = e.target.closest && e.target.closest(".cs.is-open");
    if (cs) {
      const vis = Array.from(cs.querySelectorAll(".cs__opt:not([hidden])")).filter((x) => x.getClientRects().length); /* скрытый условием пункт клавиатурой не выбрать */
      const act = cs.querySelector(".cs__opt.is-act");
      const i = vis.indexOf(act);
      if (e.key === "ArrowDown") { e.preventDefault(); csAct(cs, vis[Math.min(vis.length - 1, i + 1)]); }
      else if (e.key === "ArrowUp") { e.preventDefault(); csAct(cs, vis[Math.max(0, i - 1)]); }
      else if (e.key === "Enter") { e.preventDefault(); csPick(cs, act); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); csClose(cs, true); }
      else if (e.key === "Tab") csClose(cs);
      return;
    }
    const mi = e.target.closest && e.target.closest(".hbmenu__l .hbmenu__i");
    /* стрелка вниз на закрытом списке открывает его, как у системного */
    const shut = e.key === "ArrowDown" && e.target.matches && e.target.matches('.cs__btn[aria-expanded="false"]') && e.target;
    if (shut) { e.preventDefault(); shut.click(); return; }
    if (mi && /^(ArrowDown|ArrowUp|Home|End)$/.test(e.key)) {
      const all = Array.from(mi.closest(".hbmenu__l").querySelectorAll(".hbmenu__i:not([disabled])")).filter((x) => x.offsetParent !== null || x.getClientRects().length);
      const i = all.indexOf(mi);
      e.preventDefault(); all[e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : (i + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length].focus();
      return;
    }
    const tb = e.target.closest && e.target.closest('[role="tab"]');
    if (tb && /^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) {
      const all = Array.from(tb.parentElement.querySelectorAll('[role="tab"]:not([hidden])'));
      let i = all.indexOf(tb);
      i = e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length;
      e.preventDefault(); all[i].focus(); tabSelect(all[i]);
    }
    /* Escape в открытом календаре закрывает только календарь, а не окно под ним */
    if (e.key === "Escape") { if (document.querySelector(".dpick__pop")) e.preventDefault(); tipHide(); dpCloseAll(); }
    /* preventDefault обязателен: иначе то же нажатие достаётся крестику только что открытого окна. Пробел - как у кнопки */
    if ((e.key === "Enter" || (e.key === " " && e.target.getAttribute("role") === "button")) && e.target.hasAttribute && e.target.hasAttribute("data-hb-row")) { e.preventDefault(); e.target.click(); }
  });
  window.addEventListener("resize", () => { csCloseAll(); dpCloseAll(); tipHide(); });
  document.addEventListener("scroll", (e) => { if (e.target.closest && e.target.closest(".cs__pop, .dpick__pop")) return;
    /* событие прокрутки приходит кадром позже: список, открытый уже после неё, не сдвинулся и остаётся открытым */
    /* сдвиг в первые полсекунды - это доверстка после открытия (ширины колонок), а не прокрутка человеком: список переставляется следом */
    document.querySelectorAll(".cs.is-open").forEach((c) => { const b = c.querySelector(".cs__btn"), top = b.getBoundingClientRect().top; if (Math.abs(top - c.__top) <= 1) return; if (Date.now() - c.__at > 500) return csClose(c); placeFixed(c.querySelector(".cs__pop"), b, 4); c.__top = top; });
    tipHide(); }, true);

  /* ---------- вкладки ---------- */
  function tabSelect(tab) {
    const list = tab.closest(".tabs__list");
    const box = list.closest("[data-hb-tabs]") || list;
    /* строка групп: показать вторую строку группы и выбрать её первую вкладку */
    if (tab.hasAttribute("data-group")) {
      list.querySelectorAll('[role="tab"]').forEach((x) => { x.setAttribute("aria-selected", x === tab ? "true" : "false"); x.tabIndex = x === tab ? 0 : -1; });
      box.querySelectorAll("[data-group-row]").forEach((r) => { r.hidden = r.getAttribute("data-group-row") !== tab.getAttribute("data-group"); });
      const row = box.querySelector('[data-group-row="' + tab.getAttribute("data-group") + '"]');
      const first = row && (row.querySelector('[aria-selected="true"]') || row.querySelector('[role="tab"]'));
      if (first) tabSelect(first);
      return;
    }
    list.querySelectorAll('[role="tab"]').forEach((x) => { x.setAttribute("aria-selected", x === tab ? "true" : "false"); x.tabIndex = x === tab ? 0 : -1; });
    /* одиночная вкладка в строке групп (без второй строки): спрятать вторые строки */
    if (box !== list && list.hasAttribute("data-row1")) box.querySelectorAll("[data-group-row]").forEach((r) => { r.hidden = true; });
    if (box !== list && list.hasAttribute("data-group-row")) box.querySelectorAll('[data-row1] [role="tab"]:not([data-group])').forEach((x) => x.setAttribute("aria-selected", "false"));
    const all = Array.from(box.querySelectorAll('[role="tab"][aria-controls]'));
    all.forEach((x) => { const p = document.getElementById(x.getAttribute("aria-controls")); if (p) p.hidden = x.getAttribute("aria-controls") !== tab.getAttribute("aria-controls"); }); /* две вкладки одной панели (макет/живой режим) не прячут панель друг за другом */
    fire(list, "hb-change", { value: tab.getAttribute("data-tab") });
  }

  /* =====================================================================================
     КОМПОНЕНТЫ: шапки, метки, состояния
     ===================================================================================== */

  /* HbPageHead (parts.tsx:28). <hb-page-head title note lead own-row>[slot=badge] действия</hb-page-head> */
  def("hb-page-head", (el, c) => {
    const id = at(el, "id") || uid("ph"); c.used.add("id");
    const badge = slot(el, "badge"), acts = rest(el);
    return '<section class="phead phead--kab" aria-labelledby="' + id + '"><div class="wrap"><div class="phead__row' + (has(el, "own-row") ? " phead__row--own" : "") + '"><div class="phead__main">' +
      '<h1 id="' + id + '">' + esc(at(el, "title")) + "</h1>" + (badge.length ? '<div class="chips">' + c.put(badge) + "</div>" : "") +
      (at(el, "note") ? '<p class="note">' + esc(at(el, "note")) + "</p>" : "") + (at(el, "lead") ? '<p class="lead">' + esc(at(el, "lead")) + "</p>" : "") + "</div>" +
      (acts.length ? '<div class="phead__acts">' + c.put(acts) + "</div>" : "") + "</div>" +
      (at(el, "fresh") ? '<p class="fresh">' + esc(at(el, "fresh")) + "</p>" : "") + "</div></section>";
  });

  /* HbSecHead + HbMore (parts.tsx:75, 94). <hb-sec-head title more="Все" href="#" more-open="drawer-id">действие</hb-sec-head> */
  def("hb-sec-head", (el, c) => {
    const id = at(el, "id") || uid("sh"); c.used.add("id");
    const h = '<h2 class="h4" id="' + id + '">' + esc(at(el, "title")) + (at(el, "tip") ? " " + tipHtml(at(el, "tip")) : "") + "</h2>";
    let more = "";
    if (at(el, "more") && at(el, "more-open")) more = '<button type="button" class="more more--s" aria-haspopup="dialog" aria-controls="' + esc(at(el, "more-open")) + '" aria-expanded="false">' + esc(at(el, "more")) + ic("chevron-right", "ic--16") + "</button>";
    else if (at(el, "more")) more = '<a class="more more--s" href="' + esc(at(el, "href", "#")) + '">' + esc(at(el, "more")) + ic("chevron-right", "ic--16") + "</a>";
    const acts = rest(el);
    if (!acts.length && !more) return h;
    return '<div class="sec__head sec__head--row">' + h + more + c.put(acts) + "</div>";
  });

  /* Панель кита: <hb-panel title="..." tip="...">содержимое</hb-panel> -> section.panel с HbSecHead */
  def("hb-panel", (el, c) => {
    const id = uid("pn"), acts = slot(el, "actions"), body = rest(el);
    const tip = at(el, "tip") ? " " + tipHtml(at(el, "tip")) : ""; /* 12.12.2026: tip раньше молча терялся */
    const h2 = '<h2 class="h4" id="' + id + '">' + esc(at(el, "title")) + tip + "</h2>";
    const head = at(el, "title") ? (acts.length ? '<div class="sec__head sec__head--row">' + h2 + '<div class="sec__acts">' + c.put(acts) + "</div></div>" : h2) : "";
    return '<section class="panel"' + (at(el, "title") ? ' aria-labelledby="' + id + '"' : "") + ">" + head + c.put(body) + "</section>";
  });

  /* Ряд плиток: <hb-stats cols="3">плитки</hb-stats> -> div.stats (hb.css) */
  def("hb-stats", (el, c) => '<div class="stats">' + c.put(rest(el)) + "</div>");

  /* HbBadge (parts.tsx:171). <hb-badge tone="neutral|inWork|won|overdue|refused|warning" status="new|in-work|lost|..." icon count>текст</hb-badge> */
  def("hb-badge", (el) => {
    if (el.hasAttribute("count")) return '<span class="badge badge--n badge--muted">' + esc(at(el, "count")) + "</span>";
    return badgeHtml(el.textContent.trim(), at(el, "status") || at(el, "tone", "inWork"), at(el, "icon"));
  });

  /* HbAvatar (HbAvatar.tsx:21). <hb-avatar name="Анна Петрова" size="s|d|m|l|xl" glyph="user" photo="..."> */
  def("hb-avatar", (el) => avatarHtml(at(el, "name"), at(el, "size", "m"), at(el, "glyph"), at(el, "photo")));

  /* HbNotice (parts.tsx:528). <hb-notice tone="warn|err|ok" icon title>текст [slot=action]</hb-notice> */
  /* Текст с вложенными тегами (code, a, b) - одним абзацем, блоки (p, div, список) - как есть */
  const BLOCK = /^(p|div|ul|ol|dl|section|table|form|h[1-6]|details)$/;
  function paraOf(body, c, cls) {
    if (!body.length) return "";
    const inline = body.every((n) => n.nodeType === 3 || (n.nodeType === 1 && !BLOCK.test(n.localName) && n.localName.indexOf("hb-") !== 0) || ["hb-badge", "hb-info-tip", "hb-avatar"].indexOf(n.localName) >= 0);
    if (body.length === 1 && body[0].nodeType === 3) return "<p" + (cls ? ' class="' + cls + '"' : "") + ">" + esc(body[0].textContent.trim()) + "</p>";
    return inline ? "<p" + (cls ? ' class="' + cls + '"' : "") + ">" + c.put(body) + "</p>" : c.put(body);
  }
  def("hb-notice", (el, c) => {
    const tone = at(el, "tone"), act = slot(el, "action"), body = rest(el);
    const role = tone === "err" ? "alert" : "status";
    const icon = at(el, "icon", { warn: "triangle-alert", err: "circle-alert", ok: "circle-check" }[tone] || "info");
    const text = paraOf(body, c);
    return '<div class="notice' + (tone ? " notice--" + tone : "") + '" role="' + role + '">' + (icon !== "none" ? ic(icon) : "") +
      (at(el, "title") ? '<p class="notice__t">' + esc(at(el, "title")) + "</p>" : "") + text + (act.length ? '<div class="notice__act">' + c.put(act) + "</div>" : "") + "</div>";
  });

  /* HbEmpty (parts.tsx:288). <hb-empty kind="genuine|filtered|restricted|error" icon title compact art>текст [slot=action]</hb-empty> */
  def("hb-empty", (el, c) => {
    const act = slot(el, "action"), body = rest(el);
    const text = paraOf(body, c, "note");
    /* не загрузилось - рядом всегда «Повторить» */
    const again = at(el, "kind") === "error" && !act.length ? '<button type="button" class="btn btn--s" data-hb-proxy onclick="location.reload()">Повторить</button>' : "";
    return emptyHtml({ kind: at(el, "kind"), icon: at(el, "icon", "inbox"), title: at(el, "title"), compact: has(el, "compact"), art: at(el, "art"), body: text, action: c.put(act) + again });
  });

  /* HbLoading (parts.tsx:361). <hb-loading label shape="table|cards|tiles|detail|list|lines|panel|form" rows bar> */
  def("hb-loading", (el) => {
    const shape = at(el, "shape", "list");
    const n = num(el, "rows", { table: 6, cards: 6, tiles: 4, detail: 2, list: 5, lines: 3, panel: 1, form: 2 }[shape] || 5);
    const sk = (w, h, cls) => '<span class="skel' + (cls ? " " + cls : "") + '"' + (w || h ? ' style="' + (w ? "width:" + w : "") + (h ? ";height:" + h : "") + '"' : "") + "></span>";
    const R = (k) => Array.from({ length: k }, (_, i) => i);
    const COLS = ["62%", "78%", "54%", "70%"];
    let body = "";
    if (shape === "table") body = '<div class="skl__tbl"><div class="skl__row skl__row--head">' + R(4).map(() => sk("45%")).join("") + "</div>" + R(n).map((i) => '<div class="skl__row">' + R(4).map((j) => sk(j === 0 ? COLS[0] : "calc(" + COLS[j] + " - " + (i % 3) * 8 + "%)")).join("") + "</div>").join("") + "</div>";
    else if (shape === "cards") body = '<div class="skl__grid">' + R(n).map(() => '<div class="skl__card">' + sk("", "", "skl__img") + sk("70%", "16px") + sk("50%") + "</div>").join("") + "</div>";
    else if (shape === "tiles") body = '<div class="skl__stats">' + R(n).map(() => '<div class="skl__stat">' + sk("50%") + sk("36%", "24px") + "</div>").join("") + "</div>";
    else if (shape === "detail") body = '<div class="skl__detail">' + sk("34%", "28px") + sk("52%") + R(n).map(() => '<div class="skl__block">' + sk("28%", "16px") + sk("92%") + sk("76%") + sk("84%") + "</div>").join("") + "</div>";
    else if (shape === "lines") body = '<div class="skl__lines">' + R(n).map((i) => sk(i === n - 1 ? "55%" : "92%")).join("") + "</div>";
    else if (shape === "panel") body = sk("", "", "skl__panel");
    else if (shape === "form") body = R(n).map(() => '<div class="skl__field">' + sk("30%", "", "skl__lbl") + sk("", "", "skl__inp") + "</div>").join("") + sk("", "", "skl__lnk") + sk("", "", "skl__btn");
    else body = '<div class="skl__list">' + R(n).map((i) => '<div class="skl__li">' + sk("", "", "skl__dot") + '<span class="skl__txt">' + sk(i % 2 ? "46%" : "58%", "16px") + sk(i % 2 ? "72%" : "64%") + "</span></div>").join("") + "</div>";
    const bar = has(el, "bar") ? '<div class="skl__bar"><span class="skel skl__seg"></span><span class="skel skl__srch"></span><span class="skel skl__flt"></span><span class="skel skl__flt"></span></div>' : "";
    const label = at(el, "label", "Загружаем");
    return '<div class="skl" role="status" aria-busy="true" aria-label="' + esc(label) + '" data-shape="' + esc(shape) + '"><span class="skl__sr">' + esc(label) + '</span><div class="skl__in" aria-hidden="true">' + bar + body + "</div></div>";
  });

  /* HbInfoTip (HbInfoTip.tsx:13). <hb-info-tip text="..." label="Подробнее"> */
  function tipHtml(text, label) {
    if (!label) { const f = String(text || "").trim().split(/[.:;]/)[0]; label = "Пояснение: " + (f.length > 60 ? f.slice(0, 57).replace(/\s+\S*$/, "") + "..." : f); }
    return '<button type="button" class="infotip" aria-label="' + esc(label || "Подробнее") + '" data-tip="\n' + esc(text) + '" aria-description="' + esc(text) + '">' + ic("info") + "</button>";
  }
  /* HbDisclose (parts.tsx:555): <hb-disclose summary="Источники данных" [open] [row] [pill]>содержимое</hb-disclose> -> details.disclose */
  def("hb-disclose", (el, c) => '<details class="disclose' + (has(el, "row") ? " disclose--row" : "") + (has(el, "pill") ? " disclose--pill" : "") + '"' + (has(el, "open") ? " open" : "") + "><summary>" + esc(at(el, "summary", "Подробнее")) + ic("chevron-down") + "</summary>" + c.put(rest(el)) + "</details>");
  /* HbFresh (parts.tsx:~128): <hb-fresh label="Обновлено" time="2026-12-12T09:40" age="5 минут назад" [state="stale|fail"]> -> p.fresh; без age - только подпись */
  def("hb-fresh", (el) => {
    const st = at(el, "state"), cls = "fresh" + (st === "stale" || st === "fail" ? " fresh--stale" : "") + (st === "fail" ? " fresh--fail" : "");
    const age = st === "fail" ? "" : at(el, "age");
    return '<p class="' + cls + '">' + esc(at(el, "label", "Обновлено")) + (age ? ' <time datetime="' + esc(at(el, "time")) + '">' + esc(age) + "</time>" : "") + "</p>";
  });
  /* Полоса хода .progress кита (hb.css, раздел загрузки; BuildStatus.tsx:281): <hb-progress value="45" label="Ход сборки" [steps="8"]>
     steps: шкала стадий .progress--steps (value = доля пройденных стадий) */
  def("hb-progress", (el) => {
    const v = Math.max(0, Math.min(100, num(el, "value", 0))), n = at(el, "steps");
    return '<div class="progress' + (n ? " progress--steps" : "") + '" role="progressbar" aria-label="' + esc(at(el, "label", "Ход")) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + v + '"' + (n ? ' style="--hb-n: ' + esc(n) + '"' : "") + '><i style="--hb-v: ' + v + '%"></i></div>';
  });
  def("hb-info-tip", (el) => tipHtml(at(el, "text"), at(el, "label")));

  /* HbNextStep (lead-parts.tsx:23). <hb-next-step tone icon label source>текст [slot=action]</hb-next-step> */
  def("hb-next-step", (el, c) => {
    const act = slot(el, "action"), body = rest(el);
    const icon = at(el, "icon", "clock");
    return '<div class="nstep' + (at(el, "tone") ? " nstep--" + at(el, "tone") : "") + (has(el, "lg") ? " nstep--lg" : "") + '">' + (icon !== "none" ? ic(icon) : "") +
      '<p class="nstep__l">' + esc(at(el, "label", "Что дальше")) + '</p><p class="nstep__t">' + c.put(body) + "</p>" +
      (at(el, "source") ? '<p class="nstep__src">' + esc(at(el, "source")) + "</p>" : "") + (act.length ? '<div class="nstep__act">' + c.put(act) + "</div>" : "") + "</div>";
  });

  /* Факты карточки: <hb-kv two-cols><hb-fact label="Телефон" full [data-roles|data-view|data-hb-except]>значение</hb-fact></hb-kv> -> dl.kv (TransferDetailPage Fact); роли прячут строку целиком, с подписью */
  function factsHtml(el, c, two) {
    return '<dl class="kv' + (two ? " zk-kv2" : "") + '">' + kids(el, "hb-fact").map((f) => "<div" + (has(f, "full") ? ' class="zk-full"' : "") + roleAttrs(f) + "><dt>" + esc(at(f, "label")) + "</dt><dd>" + c.put(Array.from(f.childNodes)) + "</dd></div>").join("") + "</dl>";
  }
  def("hb-kv", (el, c) => {
    const two = has(el, "two-cols");
    const dl = factsHtml(el, c, two);
    return two ? '<div class="zk-page">' + dl + "</div>" : dl;
  });

  /* HbStat (parts.tsx:974) + HbProvenance (:1021).
     <hb-stat label value note tone="ok|warn|err" (warn = tone="warn") plain money currency meaning formula source fresh> - кнопка с шторкой «откуда число», если есть meaning/formula/source */
  def("hb-stat", (el, c) => {
    const label = at(el, "label"), value = at(el, "value");
    const b = el.hasAttribute("currency") ? '<data class="money" value="' + esc(value.replace(/\D/g, "")) + '" data-cur="' + esc(at(el, "currency")) + '">' + esc(value) + "</data>" : esc(value);
    const prov = at(el, "provenance", at(el, "fresh"));
    const small = (prov || at(el, "note")) ? "<small>" + esc(prov) + (prov && at(el, "note") ? "<br>" : "") + esc(at(el, "note")) + "</small>" : "";
    const hasDrawer = el.hasAttribute("meaning") || el.hasAttribute("formula") || el.hasAttribute("source");
    const tn = at(el, "tone") || (has(el, "warn") ? "warn" : ""), warn = ["ok", "warn", "err"].indexOf(tn) >= 0 ? " stat--" + tn : "";
    if (has(el, "plain") || !hasDrawer) return '<div class="stat stat--s stat--plain' + warn + '"><span>' + esc(label) + "</span><b>" + b + "</b>" + small + "</div>";
    const did = uid("prov");
    const kv = [["Что это", at(el, "meaning")], ["Формула", at(el, "formula")], ["Источник", at(el, "source")]].filter((x) => x[1])
      .map((x) => "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>").join("");
    return '<button class="stat stat--s' + warn + '" type="button" aria-haspopup="dialog" aria-controls="' + did + '" aria-expanded="false"><span>' + esc(label) + "</span><b>" + b + "</b>" + small + ic("info", "stat__go") + "</button>" +
      drawerHtml({ id: did, title: label, width: 576, body: '<div class="stat stat--s stat--plain"><span>' + esc(label) + "</span><b>" + b + "</b><small>" + esc(prov) + '</small></div><dl class="kv">' + kv + "</dl>" + (at(el, "fresh") ? '<p class="fresh">' + esc(at(el, "fresh")) + "</p>" : "") });
  });

  /* HbStatStrip (lead-parts.tsx:71). <hb-stat-strip cols="3" lg><hb-option value="128" tone="zero|bad" note="..." title="подсказка">Всего</hb-option></hb-stat-strip> */
  def("hb-stat-strip", (el) => stripHtml(options(el).map((o) => ({ label: o.text, value: o.value, tone: o.tone, small: o.note, tip: o.title, current: o.selected, attrs: o.attrs })), { cols: num(el, "cols", 4), lg: has(el, "lg"), aria: at(el, "label") }));

  /* HbStatFilters (HbStatFilters.tsx:24). <hb-stat-filters label><hb-option value count note tone approx selected>Подпись</hb-option></hb-stat-filters> */
  /* Счёт заявок дерева (count="auto" у hb-option в hb-stat-filters и hb-list-screen).
     Единица счёта: Country Selection, Project и Request без дочерних; строки foreign («Уже в работе по Request ...») не считаются.
     kind="request|country|project" - только этот тип; match="new in-work ..." - только эти статусы. Ищет hb-node внутри того же hb-list-screen, иначе на странице. */
  function countNodes(scope, op) {
    const kind = keys(op.getAttribute("kind")), match = keys(op.getAttribute("match"));
    return Array.from(scope.querySelectorAll("hb-node:not([foreign])")).filter((n) => {
      const k = n.getAttribute("kind") || (n.parentElement && n.parentElement.localName === "hb-node" ? (n.parentElement.parentElement && n.parentElement.parentElement.localName === "hb-node" ? "project" : "country") : "request");
      if (k === "request" && n.querySelector("hb-node:not([foreign])")) return false;
      if (kind.length && kind.indexOf(k) < 0) return false;
      return !match.length || match.indexOf(n.getAttribute("status") || "") >= 0;
    }).length;
  }
  function autoCounts(el) {
    const scope = el.closest("hb-list-screen") || el.closest("section.stack") || document;
    kids(el, "hb-option").forEach((op) => { if (op.getAttribute("count") === "auto") op.setAttribute("count", String(countNodes(scope, op))); });
  }
  def("hb-stat-filters", (el) => {
    autoCounts(el);
    const opts = options(el);
    if (!opts.some((o) => o.selected) && opts[0]) opts[0].selected = true;
    return '<div class="stats admapp__tiles" role="group" aria-label="' + esc(at(el, "label", "Статусы")) + '">' + opts.map((o) => {
      const none = o.count === "" || o.count === "-";
      const n = none ? "-" : (o.approx ? "≈ " : "") + fmtNum(Number(o.count.replace(/\s/g, "")) || 0);
      return '<button type="button" class="stat stat--s stat--filter' + (o.tone ? " stat--" + o.tone : "") + '" aria-pressed="' + (o.selected ? "true" : "false") + '" data-value="' + esc(o.value) + '"' + (o.attrs || "") +
        /* ДОБАВКА В КИТ (12.12.2026, меньше текста): пояснение длиннее 26 знаков не пишется под числом, а показывается при наведении */
        (o.title || o.note ? ' title="' + esc(o.title || o.note) + '"' : "") + (none ? ' aria-label="' + esc(o.text + ", нет числа" + (o.note ? ", " + o.note : "")) + '"' : "") + "><span>" + o.html + "</span><b>" + esc(n) + "</b>" + (o.note && o.note.length <= 26 ? "<small>" + esc(o.note) + "</small>" : "") + "</button>";
    }).join("") + "</div>";
  });

  /* =====================================================================================
     КОМПОНЕНТЫ: поля и выбор
     ===================================================================================== */
  /* Общие атрибуты поля у всех контролов: label, hint, error, required. С label контрол сам оборачивается в HbField. */
  const fieldOf = (el, id, control, extra) => at(el, "label") || at(el, "hint") || at(el, "error")
    ? fieldHtml(Object.assign({ id: id, label: at(el, "label"), hint: at(el, "hint"), error: at(el, "error"), required: has(el, "required"), control: control }, extra || {}))
    : control;

  /* HbField (parts.tsx:1244): обёртка для любого контрола. <hb-field label hint error required>контрол</hb-field>.
     for = id первого контрола внутри (кнопки списка, поля ввода). */
  def("hb-field", (el, c) => {
    const inner = rest(el);
    let id = at(el, "for");
    if (!id) {
      const first = el.querySelector("[id]");
      id = first ? first.id : uid("fld");
      if (!first) { const k = inner.find((n) => n.nodeType === 1); if (k) k.setAttribute("id", id); }
    }
    return fieldHtml({ id: id, label: at(el, "label"), hint: at(el, "hint"), error: at(el, "error"), required: has(el, "required"), control: c.put(inner) });
  });

  /* HbKindInput и поля по типу (HbKindInput.tsx:56, HbEmailField.tsx, HbMoneyField.tsx, HbPhoneField.tsx) */
  function inputHtml(el, o) {
    const id = at(el, "id") || uid("in");
    const err = at(el, "error"), hint = at(el, "hint");
    const db = describedBy(id, hint, err);
    const attrs = ' id="' + esc(id) + '" class="input' + (has(el, "small") ? " input--s" : "") + (has(el, "compact") ? " input--t" : "") + '" type="' + o.type + '"' +
      (o.inputmode ? ' inputmode="' + o.inputmode + '"' : "") + ' autocomplete="' + (o.autocomplete || "off") + '"' +
      (at(el, "placeholder") ? ' placeholder="' + esc(at(el, "placeholder")) + '"' : "") + (at(el, "value") ? ' value="' + esc(at(el, "value")) + '"' : "") +
      (has(el, "disabled") ? " disabled" : "") + (has(el, "readonly") ? " readonly" : "") + (has(el, "required") ? ' aria-required="true"' : "") + (err ? ' aria-invalid="true"' : "") +
      (db ? ' aria-describedby="' + db + '"' : "") + (!at(el, "label") ? ' aria-label="' + esc(at(el, "aria-label", at(el, "placeholder"))) + '"' : "") + (o.extra || "");
    let control = "<input" + attrs + ">";
    if (o.unit || o.lead) control = '<div class="inunit' + (o.lead ? " inunit--lead" : "") + '">' + (o.lead || "") + control + (o.unit ? '<span class="inunit__u" aria-hidden="true">' + esc(o.unit) + "</span>" : "") + "</div>";
    return { id: id, html: fieldOf(el, id, control) };
  }
  const used = (c) => { c.used.add("id"); c.used.add("aria-label"); };
  /* <hb-text-field label value [readonly] [type="password"] [copy]>
     type="password": HbPasswordInput (.inwrap, кнопка «Показать пароль»/«Скрыть пароль», глаз); годится и для секретов (ключ вебхука);
     copy: HbCopyField (.copy: значение только для чтения и кнопка «Скопировать», на 2 секунды «Скопировано»). */
  def("hb-text-field", (el, c) => {
    used(c);
    if (at(el, "type") === "password") {
      const r = inputHtml(el, { type: "password", autocomplete: at(el, "autocomplete", "current-password") });
      return r.html.replace(/(<input[^>]*>)/, '<div class="inwrap">$1<button type="button" class="btn btn--icon btn--quiet" aria-label="Показать пароль" data-hb-pw>' + ic("eye") + "</button></div>");
    }
    if (has(el, "copy")) {
      el.setAttribute("readonly", "");
      const r = inputHtml(el, { type: "text" });
      return r.html.replace(/(<input[^>]*>)/, '<div class="copy">$1<button type="button" class="btn" data-hb-copy>' + ic("copy") + "<span>Скопировать</span></button></div>")
        .replace(/(<\/button><\/div>)/, '$1<p class="field__err" data-copy-err role="alert" hidden>' + ic("circle-alert") + 'Не скопировалось: значение выделено, скопируйте вручную</p><span class="sr-only" role="status"></span>');
    }
    return inputHtml(el, { type: "text", unit: at(el, "unit") }).html;
  });
  /* показать и скрыть пароль; скопировать значение (на 2 секунды «Скопировано», как COPIED_MS в HbCopyField) */
  document.addEventListener("click", (e) => {
    const pw = e.target.closest && e.target.closest("[data-hb-pw]");
    if (pw) {
      const inp = pw.parentElement.querySelector("input"), show = inp.type === "password";
      inp.type = show ? "text" : "password";
      pw.setAttribute("aria-label", show ? "Скрыть пароль" : "Показать пароль");
      pw.innerHTML = ic(show ? "eye-off" : "eye");
      return;
    }
    const cp = e.target.closest && e.target.closest("[data-hb-copy], .copy > input[readonly]");
    if (!cp) return;
    const box = cp.closest(".copy"), inp = box.querySelector("input"), btn = box.querySelector("[data-hb-copy]"), err = box.nextElementSibling, st = err.nextElementSibling;
    const done = (ok) => {
      err.hidden = ok;
      if (!ok) { inp.select(); st.textContent = "Не скопировалось"; return; }
      btn.innerHTML = ic("check") + "<span>Скопировано</span>";
      st.textContent = "Скопировано";
      setTimeout(() => { btn.innerHTML = ic("copy") + "<span>Скопировать</span>"; st.textContent = ""; }, 2000);
    };
    /* запасной путь, если буфер обмена закрыт: выделить значение и execCommand("copy") */
    const legacy = () => { inp.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (x) { ok = false; } done(ok); };
    if (navigator.clipboard) navigator.clipboard.writeText(inp.value).then(() => done(true), legacy); else legacy();
  });
  def("hb-email-field", (el, c) => { used(c); return inputHtml(el, { type: "email", inputmode: "email", autocomplete: "email", extra: ' autocapitalize="none" autocorrect="off" spellcheck="false"' }).html; });
  def("hb-number-field", (el, c) => { used(c); return inputHtml(el, { type: "text", inputmode: "numeric", unit: at(el, "unit") }).html; });
  def("hb-money-field", (el, c) => { used(c); return inputHtml(el, { type: "text", inputmode: "numeric", unit: at(el, "currency", "USD") }).html; });
  def("hb-link-field", (el, c) => { used(c); return inputHtml(el, { type: "url", inputmode: "url", autocomplete: "url" }).html; });
  /* Текстовая область: класс .textarea кита. <hb-textarea label rows placeholder maxlength [readonly] [value]>значение</hb-textarea> */
  def("hb-textarea", (el, c) => {
    used(c);
    const id = at(el, "id") || uid("ta"), err = at(el, "error"), db = describedBy(id, at(el, "hint"), err);
    const ta = '<textarea class="textarea" id="' + esc(id) + '" rows="' + esc(at(el, "rows", "3")) + '"' + (at(el, "maxlength") ? ' maxlength="' + esc(at(el, "maxlength")) + '"' : "") +
      (at(el, "placeholder") ? ' placeholder="' + esc(at(el, "placeholder")) + '"' : "") + (has(el, "required") ? ' aria-required="true"' : "") + (err ? ' aria-invalid="true"' : "") +
      (db ? ' aria-describedby="' + db + '"' : "") + (!at(el, "label") ? ' aria-label="' + esc(at(el, "aria-label", at(el, "placeholder"))) + '"' : "") + (has(el, "disabled") ? " disabled" : "") + (has(el, "readonly") ? " readonly" : "") + ">" + esc(at(el, "value") || el.textContent.trim()) + "</textarea>";
    return fieldOf(el, id, ta);
  });

  /* HbPhoneField (HbPhoneField.tsx:69): div.tel > HbSelect кода страны с поиском + input.input[type=tel] */
  const DIAL = [["AE", "+971", "ОАЭ"], ["TH", "+66", "Таиланд"], ["ES", "+34", "Испания"], ["TR", "+90", "Турция"], ["CY", "+357", "Кипр"], ["GE", "+995", "Грузия"], ["ID", "+62", "Индонезия"], ["RU", "+7", "Россия"], ["KZ", "+7", "Казахстан"], ["DE", "+49", "Германия"], ["GB", "+44", "Великобритания"], ["US", "+1", "США"]];
  def("hb-phone-field", (el, c) => {
    used(c);
    const id = at(el, "id") || uid("tel"), err = at(el, "error");
    const cc = at(el, "country", "AE");
    const opts = [{ value: "", text: "Код", html: "Код", short: "" }].concat(DIAL.map((d) => ({ value: d[0], text: d[1] + " " + d[2], html: esc(d[1] + " " + d[2]), short: d[1], selected: d[0] === cc })));
    const sel = selectHtml({ id: id, aria: "Код страны", options: opts, search: true, find: "Найти страну", invalid: !!err });
    const inp = '<input id="' + esc(id) + '-number" class="input" type="tel" inputmode="tel" autocomplete="tel"' + (at(el, "value") ? ' value="' + esc(at(el, "value")) + '"' : "") +
      ' placeholder="' + esc(at(el, "placeholder", "50 123 45 67")) + '"' + (err ? ' aria-invalid="true"' : "") + (has(el, "disabled") ? " disabled" : "") + ' aria-label="Номер телефона">';
    return fieldOf(el, id, '<div class="tel">' + sel + inp + "</div>");
  });

  /* HbSelect (HbSelect.tsx:109). <hb-select id label placeholder small size="xs|t" pill search="on|off" disabled invalid><hb-option value mark meta short selected>Подпись</hb-option></hb-select> */
  function selOpts(el) {
    return options(el);
  }
  /* addable: справочник с добавлением на месте (ValueCombo, SourceRuleModal.tsx:31): «Не выбрано», значения, «Новое значение»;
     выбор «Новое значение» открывает под списком поле нового значения (input.input.mt-s, до 80 знаков) */
  function selectFrom(el, c, extra) {
    used(c);
    const id = at(el, "id") || uid("sel");
    const lab = at(el, "label") ? id + "-l" : "";
    const s = at(el, "search");
    const add = has(el, "addable");
    let opts = selOpts(el);
    /* new-value="Threads": выбрано «Новое значение», поле открыто и заполнено */
    const nv = at(el, "new-value");
    if (add) {
      opts = opts.filter((o) => o.value !== "" && o.value !== "__new");
      if (nv) opts.forEach((o) => { o.selected = false; });
      opts = [{ value: "", text: "Не выбрано", html: "Не выбрано", selected: !nv && !opts.some((o) => o.selected) }].concat(opts, [{ value: "__new", text: "Новое значение", html: "Новое значение", selected: !!nv }]);
    }
    const html = (add ? (h) => h + '<input class="input mt-s" data-hb-new aria-label="' + esc(at(el, "label", at(el, "aria-label"))) + ': новое значение" maxlength="80"' + (nv ? ' value="' + esc(nv) + '"' : " hidden") + ">" : (h) => h)(selectHtml(Object.assign({
      id: id, options: opts, placeholder: at(el, "placeholder"), aria: at(el, "aria-label", at(el, "label", at(el, "placeholder"))), labelId: lab,
      small: has(el, "small"), size: at(el, "size"), pill: has(el, "pill"), disabled: has(el, "disabled"), invalid: has(el, "invalid") || !!at(el, "error"),
      search: s === "on" ? true : s === "off" ? false : undefined, triggerLabel: at(el, "trigger-label"), describedBy: describedBy(id, at(el, "hint"), at(el, "error"))
    }, extra || {})));
    return fieldOf(el, id, html, { labelId: lab });
  }
  /* <hb-select value>: статус, который меняют прямо в строке таблицы, в покое выглядит плашкой со стрелкой */
  def("hb-select", (el, c) => has(el, "value") ? selectFrom(el, c).replace('<div class="cs has-val"', '<div class="cs has-val cs--val"') : selectFrom(el, c));
  document.addEventListener("hb-change", (e) => {
    const cs = e.target, inp = cs.nextElementSibling;
    if (!cs.classList || !cs.classList.contains("cs") || !inp || !inp.hasAttribute("data-hb-new")) return;
    inp.hidden = e.detail.value !== "__new";
    if (!inp.hidden) inp.focus();
  });
  /* HbRemoteSelect (новый, поверх HbSelect): поиск всегда, на ввод - строка «Загружаем...», затем отбор. source="/api/..." только подпись источника */
  def("hb-remote-select", (el, c) => selectFrom(el, c, { remote: at(el, "source", "справочник"), search: true, find: at(el, "find", "Начните вводить"), loadingText: "Загружаем..." }));

  /* HbMultiSelect (HbMultiSelect.tsx:54). <hb-multi-select id label placeholder filter compact max><hb-option selected count group>...</hb-option></hb-multi-select> */
  def("hb-multi-select", (el, c) => {
    used(c);
    const id = at(el, "id") || uid("msel");
    const lab = at(el, "label") ? id + "-l" : "";
    const html = multiHtml({ id: id, options: options(el), placeholder: at(el, "placeholder", at(el, "label")), aria: at(el, "aria-label", at(el, "label", at(el, "placeholder"))), filter: has(el, "filter"), compact: has(el, "compact"), short: has(el, "short"), max: at(el, "max"), disabled: has(el, "disabled"), labelId: lab ? lab + " " + id + "-v" : "" });
    return fieldOf(el, id, html, { labelId: lab });
  });

  /* HbSeg (HbSeg.tsx:10): до 3 значений .seg, от 4 - чипы chips--seg. <hb-seg label fill plain><hb-option icon selected>...</hb-option></hb-seg> */
  def("hb-seg", (el, c) => { c.used.add("aria-label"); return segHtml({ options: options(el), aria: at(el, "label", at(el, "aria-label")), fill: has(el, "fill"), plain: has(el, "plain") }); });

  /* HbChips (HbChips.tsx:125). <hb-chips label multiple max scroll grid columns none><hb-option count selected disabled>...</hb-option></hb-chips> */
  def("hb-chips", (el) => chipsHtml({ options: options(el), aria: at(el, "label"), multiple: has(el, "multiple"), max: num(el, "max", 0), scroll: has(el, "scroll"), grid: has(el, "grid"), columns: num(el, "columns", 0), none: has(el, "none") }));

  /* HbSwitch (новый, на .switch кита): <hb-switch label hint checked disabled reason="почему закрыто"> */
  def("hb-switch", (el, c) => {
    c.used.add("aria-label");
    const id = at(el, "id") ? at(el, "id") + "-i" : uid("sw"); /* свой id остаётся на обёртке, у флажка с суффиксом: без повтора на странице */
    const dis = has(el, "disabled");
    const box = has(el, "form"); /* в форме с «Сохранить» - флажок: тумблер обещает, что сработает сразу */
    const sw = '<label class="' + (box ? "check" : "switch") + '"' + (dis && at(el, "reason") ? ' data-tip="' + esc(at(el, "reason")) + '"' : "") + '><input type="checkbox"' + (box ? "" : ' role="switch"') + ' id="' + esc(id) + '"' + (has(el, "checked") ? " checked" : "") + (dis ? " disabled" : "") +
      (at(el, "hint") ? ' aria-describedby="' + esc(id) + '-h"' : "") + (at(el, "label") ? "><span>" + esc(at(el, "label")) + "</span></label>" : ' aria-label="' + esc(at(el, "aria-label", "Включено")) + '"></label>');
    return at(el, "hint") ? '<div class="field">' + sw + '<p class="field__hint" id="' + esc(id) + '-h">' + esc(at(el, "hint")) + "</p></div>" : sw;
  });

  /* HbCheck (новый, на .check кита): <hb-check label checked disabled indeterminate>[свободная подпись]</hb-check> */
  def("hb-check", (el, c) => {
    const body = rest(el);
    const lab = body.length ? c.put(body) : esc(at(el, "label"));
    return '<label class="check"><input type="checkbox"' + (has(el, "checked") ? " checked" : "") + (has(el, "disabled") ? " disabled" : "") + (at(el, "name") ? ' name="' + esc(at(el, "name")) + '"' : "") + "><span>" + lab + "</span></label>";
  }, (root, nodes, host) => { if (has(host, "indeterminate")) root.querySelector("input").indeterminate = true; });

  /* HbRadioGroup (новый, на .choices и .radio кита): <hb-radio-group label row name tips><hb-option value selected disabled note>...</hb-option></hb-radio-group>
     ДОБАВКА В КИТ (решение владельца 12.12.2026, меньше текста): пояснение длиннее 40 знаков (или все при tips) уходит в «i» рядом с подписью. */
  def("hb-radio-group", (el) => {
    const name = at(el, "name") || uid("rg");
    const opts = options(el);
    if (!opts.some((o) => o.selected) && opts[0] && !has(el, "none") && !has(el, "required")) opts[0].selected = true; /* обязательный вопрос не отвечаем за человека */
    return '<fieldset class="field"><legend>' + esc(at(el, "label")) + '</legend><div class="choices' + (has(el, "row") ? " choices--row" : "") + '" role="radiogroup" aria-label="' + esc(at(el, "label")) + '">' +
      opts.map((o) => '<label class="radio"' + (o.attrs || "") + '><input type="radio" name="' + esc(name) + '" value="' + esc(o.value) + '"' + (o.selected ? " checked" : "") + (o.disabled ? " disabled" : "") + "><span>" + o.html + (o.note ? (o.note.length > 40 || has(el, "tips") ? " " + tipHtml(o.note, "Подробнее: " + (o.text || "")) : '<br><small class="note">' + esc(o.note) + "</small>") : "") + "</span></label>").join("") + "</div></fieldset>";
  });

  /* HbSearchField (новый, на .search кита): <hb-search-field placeholder value for="id-таблицы" hotkey> . Клавиша «/» ставит курсор в поле */
  def("hb-search-field", (el, c) => {
    used(c);
    const id = at(el, "id") || uid("q");
    return '<div class="search">' + ic("search") + '<label class="sr-only" for="' + esc(id) + '">' + esc(at(el, "label", "Поиск")) + '</label><input class="input' + (has(el, "small") ? " input--s" : "") + '" id="' + esc(id) + '" type="search" autocomplete="off" placeholder="' + esc(at(el, "placeholder", "Поиск")) + '"' +
      (at(el, "value") ? ' value="' + esc(at(el, "value")) + '"' : "") + (at(el, "for") ? ' data-hb-filter="' + esc(at(el, "for")) + '"' : "") + (has(el, "hotkey") ? ' data-hotkey="/" aria-keyshortcuts="/"' : "") + "></div>";
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    const q = document.querySelector('input[data-hotkey="/"]');
    if (q) { e.preventDefault(); q.focus(); }
  });

  /* HbMenu (HbMenu.tsx:83). <hb-menu label="Действия" icon-only icon glyph grid cols trigger-class value|value="badge"><hb-item icon tone="danger" disabled href open="id-окна" current radio>Пункт</hb-item></hb-menu> */
  def("hb-menu", (el) => menuHtml({ label: at(el, "label", "Действия"), aria: at(el, "aria-label"), icon: at(el, "icon"), glyph: at(el, "glyph"), iconOnly: has(el, "icon-only"), grid: has(el, "grid"), cols: at(el, "cols"), triggerClass: at(el, "trigger-class"), value: has(el, "value") ? at(el, "value") || "text" : "", items: menuItems(el) }));

  /* =====================================================================================
     КОМПОНЕНТЫ: вкладки
     HbTabs (parts.tsx:582) + доделка: группы второй строкой и режим ссылок.
     Кнопки: <hb-tabs label><hb-tab key label icon count panel="id-панели" selected data-roles></hb-tab></hb-tabs>
       панель рисует страница: <div id="id-панели" role="tabpanel">...</div> (скрытые получают hidden сами).
     Группы: <hb-tab-group key label><hb-tab ...></hb-tab-group> вперемешку с одиночными <hb-tab>.
     Ссылки: <hb-tabs links> и <hb-tab href current> -> nav.tabs__list > a[aria-current=page] (вкладки-страницы).
     ===================================================================================== */
  function tabBtn(t, extra) {
    return '<button type="button" role="tab"' + (t.id ? ' id="' + esc(t.id) + '"' : "") + (t.panel ? ' aria-controls="' + esc(t.panel) + '"' : "") + ' data-tab="' + esc(t.key) + '" aria-selected="' + (t.on ? "true" : "false") + '" tabindex="' + (t.on ? "0" : "-1") + '"' + (extra || "") + t.attrs + ">" +
      (t.icon ? ic(t.icon) + " " : "") + esc(t.label) + (t.count ? '<span class="badge badge--n badge--muted">' + esc(t.count) + "</span>" : "") + "</button>";
  }
  function tabLink(t) {
    return '<a href="' + esc(t.href || "#") + '"' + (t.on ? ' aria-current="page"' : "") + t.attrs + ">" + (t.icon ? ic(t.icon, "ic--16") : "") + esc(t.label) + (t.count ? '<span class="badge badge--n badge--muted">' + esc(t.count) + "</span>" : "") + "</a>";
  }
  function tabData(x) { return { key: at(x, "key", x.textContent.trim()), label: at(x, "label", x.textContent.trim()), icon: at(x, "icon"), count: at(x, "count"), panel: at(x, "panel"), href: at(x, "href"), on: has(x, "selected") || has(x, "current"), id: at(x, "id"), attrs: roleAttrs(x) }; }
  def("hb-tabs", (el, c) => {
    c.used.add("aria-label");
    const label = at(el, "label", "Вкладки"), links = has(el, "links");
    const items = Array.from(el.children).filter((x) => x.localName === "hb-tab" || x.localName === "hb-tab-group").map((x) => x.localName === "hb-tab" ? tabData(x)
      : { group: true, key: at(x, "key", at(x, "label")), label: at(x, "label"), icon: at(x, "icon"), count: at(x, "count"), attrs: roleAttrs(x), tabs: kids(x, "hb-tab").map(tabData) });
    const flat = [].concat(...items.map((x) => (x.group ? x.tabs : [x])));
    if (!flat.some((t) => t.on) && flat[0]) flat[0].on = true;
    flat.forEach((t) => { if (!links && t.panel && !t.id) t.id = t.panel + "-t"; });
    const grouped = items.some((x) => x.group);
    if (!grouped) {
      if (links) return '<nav class="tabs__list" aria-label="' + esc(label) + '">' + items.map(tabLink).join("") + "</nav>";
      return '<div class="tabs__list" role="tablist" aria-label="' + esc(label) + '">' + items.map((t) => tabBtn(t)).join("") + "</div>";
    }
    const activeGroup = items.find((x) => x.group && x.tabs.some((t) => t.on));
    if (links) {
      const row1 = items.map((x) => x.group ? tabLink({ label: x.label, href: (x.tabs[0] || {}).href, on: x === activeGroup, icon: x.icon, count: x.count, attrs: x.attrs }) : tabLink(x)).join("");
      const row2 = activeGroup ? '<nav class="tabs__list" aria-label="' + esc(activeGroup.label) + '">' + activeGroup.tabs.map(tabLink).join("") + "</nav>" : "";
      return '<div class="tabs"><nav class="tabs__list" aria-label="' + esc(label) + '">' + row1 + "</nav>" + row2 + "</div>";
    }
    const row1 = items.map((x) => x.group ? tabBtn({ key: x.key, label: x.label, icon: x.icon, count: x.count, on: x === activeGroup, attrs: x.attrs }, ' data-group="' + esc(x.key) + '"') : tabBtn(x)).join("");
    const rows2 = items.filter((x) => x.group).map((g) => '<div class="tabs__list" role="tablist" aria-label="' + esc(g.label) + '" data-group-row="' + esc(g.key) + '"' + (g === activeGroup ? "" : " hidden") + ">" + g.tabs.map((t) => tabBtn(t)).join("") + "</div>").join("");
    return '<div class="tabs" data-hb-tabs><div class="tabs__list" role="tablist" aria-label="' + esc(label) + '" data-row1>' + row1 + "</div>" + rows2 + "</div>";
  }, (root) => {
    /* скрыть панели невыбранных вкладок */
    root.querySelectorAll('[role="tab"][aria-controls]').forEach((t) => { const p = document.getElementById(t.getAttribute("aria-controls")); if (p) { p.hidden = t.getAttribute("aria-selected") !== "true"; if (!p.getAttribute("role")) p.setAttribute("role", "tabpanel"); if (t.id) p.setAttribute("aria-labelledby", t.id); } });
    if (root.matches('.tabs__list[role="tablist"]')) root.querySelectorAll('[role="tab"][aria-controls]').forEach((t) => { const p = document.getElementById(t.getAttribute("aria-controls")); if (p) p.hidden = t.getAttribute("aria-selected") !== "true"; });
  });

  /* =====================================================================================
     КОМПОНЕНТЫ: окна
     ===================================================================================== */
  /* HbModal (parts.tsx:824). <hb-modal id title size="xs|s|m|w|xl" icon sticky-foot full-on-phone stack static>тело [slot=foot]</hb-modal>
     Открыть: любая кнопка с data-open="id". Закрыть: крестик, фон, Esc, кнопка с data-hb-close. */
  def("hb-modal", (el, c) => {
    c.used.add("id");
    const foot = slot(el, "foot");
    return modalHtml({ id: at(el, "id") || uid("modal"), title: at(el, "title"), icon: at(el, "icon"), size: at(el, "size"), sticky: has(el, "sticky-foot"), full: has(el, "full-on-phone"), stack: has(el, "stack"), static: has(el, "static"), body: c.put(rest(el)), foot: foot.length ? c.put(foot) : null });
  }, (root, nodes, host) => { if (has(host, "static")) root.setAttribute("data-static", ""); if (has(host, "open")) dlgOpen(root); });

  /* HbDrawer (parts.tsx:746). <hb-drawer id title width bottom center eyebrow>тело [slot=foot] [slot=title-extra]</hb-drawer> */
  def("hb-drawer", (el, c) => {
    c.used.add("id");
    const foot = slot(el, "foot"), te = slot(el, "title-extra");
    return drawerHtml({ id: at(el, "id") || uid("drawer"), title: at(el, "title"), width: at(el, "width"), bottom: has(el, "bottom"), center: has(el, "center"), eyebrow: at(el, "eyebrow"), titleExtra: te.length ? c.put(te) : "", body: c.put(rest(el)), foot: foot.length ? c.put(foot) : "" });
  }, (root, nodes, host) => { if (has(host, "open")) dlgOpen(root); });

  /* HbConfirm (HbConfirm.tsx:16). <hb-confirm id title tone="neutral|danger|discard" confirm="Удалить" cancel="Отмена" word="УДАЛИТЬ">текст</hb-confirm>
     word - доделка: подтверждение вводом слова для массовых действий и рассылок «всем» */
  def("hb-confirm", (el, c) => {
    c.used.add("id");
    const tone = at(el, "tone", "neutral");
    const ok = tone === "neutral" ? "btn btn--acc" : "btn btn--danger";
    const cancel = tone === "discard" ? "btn btn--acc" : "btn";
    /* рядом с «Отменить ...» не ставим «Отмена»: не понять, что отменяется */
    const undoing = /^Отменить/.test(at(el, "confirm", "")) || /^Отменить/.test(at(el, "title", ""));
    const id = at(el, "id") || uid("confirm");
    const body = rest(el);
    const plain = body.length === 1 && body[0].nodeType === 3 ? "<p>" + esc(body[0].textContent.trim()) + "</p>" : c.put(body);
    const text = body.length === 1 && body[0].nodeType === 3 ? "<p>" + esc(body[0].textContent.trim()) + "</p>" : c.put(body);
    const word = at(el, "word");
    const wordField = word ? fieldHtml({ id: id + "-w", label: "Введите слово " + word, control: '<input id="' + esc(id) + '-w" class="input" type="text" autocomplete="off" data-word="' + esc(word) + '">' }) : "";
    return modalHtml({ id: id, title: at(el, "title"), icon: tone === "danger" ? "triangle-alert" : "", size: "xs", confirm: true, body: text + wordField,
      foot: '<button type="button" class="' + cancel + '" data-autofocus="" data-hb-close>' + esc(at(el, "cancel", undoing ? "Оставить" : "Отмена")) + '</button><button type="submit" class="' + ok + '"' + (word ? " disabled" : "") + ">" + esc(at(el, "confirm", "Подтвердить")) + "</button>" });
  }, (root) => {
    /* фраза о необратимости жирным: только текстовые узлы, разметка окна не меняется */
    const re = /[^.!?]*(?:[Нн]ельзя (?:будет )?(?:вернуть|отменить|восстановить)|(?:[Вв]ернуть|[Оо]тменить|[Вв]осстановить)(?: это| её| его)? (?:будет )?нельзя|[Нн]еобратим|[Бб]езвозвратн|[Оо]тмены нет)[^.!?]*[.!?]?/;
    const body = root.querySelector(".modal__body") || root;
    const walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT), nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach((n) => {
      const m = re.exec(n.nodeValue);
      if (!m || n.parentElement.closest("b,strong,label,button")) return;
      const hit = n.splitText(m.index); hit.splitText(m[0].length);
      const b = document.createElement("b"); hit.replaceWith(b); b.appendChild(hit);
    });
    const w = root.querySelector("[data-word]");
    if (w) w.addEventListener("input", () => { root.querySelector('[type="submit"]').disabled = w.value.trim() !== w.getAttribute("data-word"); });
  });
  /* отправка формы окна закрывает окно (как onSubmit в HbModal) */
  document.addEventListener("submit", (e) => {
    const f = e.target;
    if (f.classList && f.classList.contains("modal__in")) { e.preventDefault(); const d = f.closest("dialog"); fire(d, "hb-submit", {}); dlgClose(d); }
    if (f.classList && (f.classList.contains("hblbar") || f.classList.contains("mcomp"))) e.preventDefault();
  });

  /* =====================================================================================
     КОМПОНЕНТЫ: таблица, фильтры, подвал, массовая панель, страница-список
     ===================================================================================== */

  /* HbColTable (HbColTable.tsx:24) + доделка: выбор строк, поиск, сортировка.
     <hb-col-table id label selectable search="Поиск по таблице" min-width="1100px" cols="шаблон сетки" lost data-pin data-cols>
       <hb-col key label numeric primary sortable width="minmax(140px,1fr)"></hb-col> ...
       <hb-group label="В работе · 3"></hb-group>
       <hb-row key="HB-10446" tone="warn|err" open="id-шторки" [foreign="58210" foreign-card="req:58210"]><hb-cell sort="значение для сортировки">разметка</hb-cell> ... <hb-menu slot="actions">...</hb-menu></hb-row>
     </hb-col-table> */
  def("hb-col-table", (el, c) => {
    c.used.add("id");
    const id = at(el, "id") || uid("tbl");
    const sel = has(el, "selectable");
    const cols = kids(el, "hb-col").map((x) => ({ key: at(x, "key"), label: at(x, "label", x.textContent.trim()), numeric: has(x, "numeric"), primary: has(x, "primary"), sortable: has(x, "sortable") || (has(el, "sortable") && !has(x, "nosort")), width: at(x, "key") === "due" ? "176px" : at(x, "width", "minmax(120px, 1fr)"), attrs: roleAttrs(x) }));
    /* pick-roles="роли": флажки строк только им, остальным столбец не рисуется */
    const pr = at(el, "pick-roles") ? ' data-roles="' + esc(at(el, "pick-roles")) + '"' : "";
    const tpl = at(el, "cols") || [sel ? "44px" : ""].concat(cols.map((x) => x.width)).concat(["minmax(44px, max-content)"]).filter(Boolean).join(" ");
    const minW = at(el, "min-width");
    const head = '<div class="hbct__head" role="row">' + (sel ? '<div role="columnheader"' + pr + '><label class="check admapp__chk"><input type="checkbox" data-hb-all><span><span class="sr-only">Выбрать все</span></span></label></div>' : "") +
      cols.map((x, i) => '<div role="columnheader"' + (x.numeric ? ' class="hbct__h--num"' : "") + ' data-hb-w="' + esc(x.width) + '"' + x.attrs + ">" + (x.sortable ? '<button type="button" class="sort" data-col="' + i + '"><span>' + esc(x.label).replace(/\S*$/, (w) => '<span class="sort__last">' + w + ic("arrow-up-down") + "</span>") + "</span></button>" : esc(x.label)) + "</div>").join("") +
      '<div role="columnheader" aria-hidden="true"></div></div>';
    const body = Array.from(el.children).filter((x) => x.localName === "hb-row" || x.localName === "hb-group").map((r) => {
      if (r.localName === "hb-group") return '<div role="row" class="hbct__grp"' + dataRest(r) + '><div role="columnheader">' + esc(at(r, "label") || r.textContent.trim()) + "</div>" + (at(r, "label") && r.children.length ? '<div class="hbct__grpa">' + c.put(Array.from(r.children)) + "</div>" : "") + "</div>";
      const cells = kids(r, "hb-cell").filter((x) => x.getAttribute("slot") !== "actions");
      const acts = Array.prototype.filter.call(r.children, (x) => x.getAttribute("slot") === "actions");
      acts.forEach((a) => a.removeAttribute("slot"));
      const key = at(r, "key");
      const tone = at(r, "tone");
      /* foreign="58210": строка «Уже в работе по Request N» (как hb-node foreign у дерева): серая, без открытия, без флажка, без бейджа, вне счёта */
      const foreign = at(r, "foreign");
      const open = foreign ? "" : at(r, "open");
      const fHref = at(r, "foreign-href");
      const fCard = foreign ? at(r, "foreign-card") : ""; /* foreign-card="req:58044": ссылка открывает карточку этой заявки (data-card, обработчик в mock.js) */
      const fLink = foreign ? '<a class="btn btn--link btn--s hbct__fgn" href="' + esc(fCard ? "22-zayavki-card-request.html?card=" + fCard : fHref || "#") + '"' + (fCard ? ' data-card="' + esc(fCard) + '"' : fHref.charAt(0) === "#" && fHref.length > 1 ? ' data-open="' + esc(fHref.slice(1)) + '"' : "") + ">" + ic("history", "ic--16") + "Уже в работе по " + esc(foreign) + "</a>" : "";
      const fCol = 0; /* ссылка под первой ячейкой (название страны), как у узла дерева */
      return '<div role="row" class="hbct__row' + (tone ? " hbct__row--" + tone : "") + (foreign ? " hbct__row--foreign" : "") + '"' + (foreign ? "" : ' tabindex="0"') + (key ? ' data-key="' + esc(key) + '"' : "") + (open ? ' data-open="' + esc(open) + '" data-hb-row' : "") + roleAttrs(r) + ">" +
        (sel ? '<div role="cell" class="hbct__c" data-label=""' + pr + '>' + (foreign || has(r, "nopick") ? "" : '<label class="check admapp__chk"><input type="checkbox" data-hb-pick' + (has(r, "selected") ? " checked" : "") + '><span><span class="sr-only">Выбрать ' + (/rq_/.test(key) ? "строку" : esc(String(key).replace(/^(req|app|prj):/, ""))) + "</span></span></label>") + "</div>" : "") +
        cols.map((col, i) => { const cell = cells[i]; return '<div role="cell" class="hbct__c' + (col.primary ? " hbct__c--client" : col.numeric ? " hbct__c--num" : "") + '" data-label="' + esc(col.label) + '"' + (cell && cell.hasAttribute("sort") ? ' data-sort="' + esc(at(cell, "sort")) + '"' : "") + col.attrs + (cell ? dataRest(cell) : "") + ">" + (cell ? c.put(Array.from(cell.childNodes)) : "") + (i === fCol ? fLink : "") + "</div>"; }).join("") +
        '<div role="cell" class="hbct__acts">' + c.put(acts) + "</div></div>";
    }).join("");
    /* data-pin (закрепить первый столбец и действия) и data-cols (настройка колонок) живут на самой таблице, а не на обёртке */
    const own = ["data-pin", "data-cols"].filter((n) => el.hasAttribute(n));
    own.forEach((n) => c.used.add(n));
    const table = '<div' + own.map((n) => " " + n).join("") + ' class="hbct' + (has(el, "lost") ? " hbct--lost" : "") + '" id="' + esc(id) + '" role="table" aria-label="' + esc(at(el, "label", "Таблица")) + '" style="--hbct-cols: ' + esc(tpl) + (minW ? "; --hbct-min: " + esc(minW) : "") + '">' + head + body + "</div>";
    const empty = '<div data-hb-empty-for="' + esc(id) + '" hidden>' + emptyHtml({ kind: "filtered", icon: "search-x", title: "Ничего не найдено", compact: true, body: '<p class="note">Измените запрос или сбросьте отбор.</p>', action: '<button type="button" class="btn btn--s" data-hb-emptyreset data-hb-proxy>Сбросить поиск</button>' }) + "</div>";
    if (!el.hasAttribute("search")) return '<div class="stack stack--s">' + table + empty + "</div>";
    const q = '<div class="tbar"><div class="search">' + ic("search") + '<input class="input input--s" type="search" aria-label="Поиск" placeholder="' + esc(at(el, "search") || "Поиск") + '" data-hb-filter="' + esc(id) + '"></div></div>';
    return '<div class="stack stack--s">' + q + table + empty + "</div>";
  }, (root, nodes, host) => {
    const t = root.querySelector(".hbct"); if (!t) return;
    tableSync(t);
    /* колонка с data-roles/data-view: mock.js прячет заголовок и ячейки, сетка пересчитывается без неё */
    if (host.hasAttribute("cols") || !t.querySelector(".hbct__head > [data-roles], .hbct__head > [data-view]")) return;
    const head = t.querySelector(".hbct__head");
    const fit = () => {
      const w = Array.from(head.children).map((h) => (h.querySelector("[data-hb-all]") ? (h.hidden ? "" : "44px") : h.hasAttribute("data-hb-w") ? (h.hidden ? "" : h.getAttribute("data-hb-w")) : "minmax(44px, max-content)")).filter(Boolean);
      t.style.setProperty("--hbct-cols", w.join(" "));
    };
    fit();
    new MutationObserver(fit).observe(head, { attributes: true, subtree: true, attributeFilter: ["hidden"] });
  });

  function tableRows(t) { return Array.from(t.querySelectorAll(":scope > .hbct__row")); }
  /* строка видна отбором: плитка, фильтр, поиск, вид и роль прячут их по-разному */
  const rowShown = (r) => !r.matches("[hidden],.is-live-off,.is-live-flt,.is-live-qf,[data-live-hide]");
  /* число выбранных строк -> HbBulkBar с for="id таблицы". Со скрытых отборов строк отметка снимается: массовое действие их не трогает. */
  function tableSync(t) {
    const rows = tableRows(t).filter(rowShown);
    tableRows(t).forEach((r) => { const p = !rowShown(r) && r.querySelector("[data-hb-pick]"); if (p) p.checked = false; });
    const picks = rows.map((r) => r.querySelector("[data-hb-pick]")).filter(Boolean);
    const n = picks.filter((p) => p.checked).length;
    const all = t.querySelector("[data-hb-all]");
    /* пока идёт выбор, действия отдельных строк не нажимаются: остаётся одно место для действия, панель выбранного */
    rows.forEach((r) => {
      const a = r.querySelector(":scope > .hbct__acts");
      if (!a) return;
      Array.from(a.children).forEach((x) => { if (x.inert !== n > 0) x.inert = n > 0; });
      if (n) a.setAttribute("data-tip", "Снимите выбор"); else if (a.getAttribute("data-tip") === "Снимите выбор") a.removeAttribute("data-tip");
    });
    if (all) { all.checked = picks.length > 0 && n === picks.length; all.indeterminate = n > 0 && n < picks.length; }
    document.querySelectorAll('.hbbulk[data-for="' + t.id + '"]').forEach((b) => {
      b.hidden = n === 0;
      const lab = "Выбрано: " + n + " из " + picks.length;
      b.setAttribute("aria-label", lab);
      const nn = b.querySelector(".hbbulk__n"); if (nn) nn.textContent = lab;
    });
    /* кнопка окна «... (N)», действующая на отмеченное: число то же, что отмечено */
    document.querySelectorAll('[data-act^="each:' + t.id + '|"]').forEach((b) => {
      const tx = b.textContent.replace(/\(\d+\)$/, "(" + n + ")");
      if (tx !== b.textContent) b.textContent = tx;
    });
  }
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.matches && t.matches("[data-hb-all]")) { const tbl = t.closest(".hbct"); tableRows(tbl).forEach((r) => { if (rowShown(r)) { const p = r.querySelector("[data-hb-pick]"); if (p) p.checked = t.checked; } }); tableSync(tbl); }
    else if (t.matches && t.matches("[data-hb-pick]")) tableSync(t.closest(".hbct"));
  });
  /* отбор меняет классы строк из разных мест (live.js, поиск, виды): пересчитываем отметки по факту изменения */
  new MutationObserver((list) => {
    const tables = new Set();
    list.forEach((m) => { if (m.target.classList && m.target.classList.contains("hbct__row")) tables.add(m.target.parentElement); });
    tables.forEach((t) => { if (t && t.querySelector("[data-hb-pick]")) tableSync(t); });
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["class", "hidden", "data-live-hide"] });
  /* поиск по строкам: поле с data-hb-filter="id таблицы" */
  document.addEventListener("input", (e) => {
    const q = e.target;
    if (!q.matches || !q.matches("[data-hb-filter]")) return;
    const t = document.getElementById(q.getAttribute("data-hb-filter"));
    if (!t || !t.classList.contains("hbct")) return;
    const v = plain(q.value).trim();
    let any = false;
    tableRows(t).forEach((r) => { const ok = !v || plain(r.textContent).indexOf(v) >= 0; r.hidden = !ok; any = any || ok; });
    t.querySelectorAll(":scope > .hbct__grp").forEach((g) => { g.hidden = !!v; });
    t.hidden = !any;
    const em = document.querySelector('[data-hb-empty-for="' + t.id + '"]'); if (em) em.hidden = any;
    tableSync(t);
  });
  /* сортировка по колонке: щелчок по кнопке .sort в шапке */
  document.addEventListener("click", (e) => {
    const s = e.target.closest && e.target.closest(".hbct__head .sort");
    if (!s) return;
    const t = s.closest(".hbct"), th = s.parentElement;
    const dir = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
    t.querySelectorAll(".hbct__head [aria-sort]").forEach((x) => { x.removeAttribute("aria-sort"); x.querySelector(".sort use").setAttribute("href", "#i-arrow-up-down"); });
    th.setAttribute("aria-sort", dir);
    s.querySelector("use").setAttribute("href", "#i-arrow-up");
    const idx = Array.prototype.indexOf.call(th.parentElement.children, th);
    const val = (r) => { const cell = r.children[idx]; if (!cell) return "";
      /* «1 дек 2026» сортируется как дата, а не как текст */
      return (cell.getAttribute("data-sort") || cell.textContent.replace(/(\d{1,2})\s(янв|фев|мар|апр|мая|июн|июл|авг|сен|окт|ноя|дек)\s(20\d\d)/g, (m, d, mo, y) => y + "-" + String(100 + "янв фев мар апр мая июн июл авг сен окт ноя дек".split(" ").indexOf(mo) + 1).slice(1) + "-" + String(100 + +d).slice(1))).trim(); };
    /* пустые и «Без имени» идут последними в обе стороны */
    const none = (v) => (v === "" || v === "-" || v.indexOf("Без имени") === 0 ? 1 : 0);
    const rows = tableRows(t).sort((a, b) => none(val(a)) - none(val(b)) || val(a).localeCompare(val(b), "ru", { numeric: true }) * (dir === "ascending" ? 1 : -1));
    t.querySelectorAll(":scope > .hbct__grp").forEach((g) => { g.hidden = true; });
    rows.forEach((r) => t.appendChild(r));
    /* порядок сменился: отметки снимаются, чтобы действие не задело ушедшие из вида строки */
    if (t.querySelector("[data-hb-pick]:checked")) { t.querySelectorAll("[data-hb-pick]").forEach((p) => { p.checked = false; }); tableSync(t); }
    if (t.id && !t.__noSave) { try { localStorage.setItem("hb-sort:" + location.pathname.split("/").pop() + ":" + t.id, th.textContent.trim() + "|" + dir); } catch (err) { /* silent-ok: без хранилища порядок просто не запомнится */ } }
  });

  /* HbBulkBar (HbBulkBar.tsx:8). <hb-bulk-bar for="id таблицы" count="0" clear="Снять выбор">действия</hb-bulk-bar>
     Без выбранных строк скрыта (как «рисует ничего» у React). */
  def("hb-bulk-bar", (el, c) => {
    const n = num(el, "count", 0);
    const lab = "Выбрано: " + n;
    return '<div class="hbbulk" role="region" aria-label="' + lab + '"' + (at(el, "for") ? ' data-for="' + esc(at(el, "for")) + '"' : "") + (n > 0 ? "" : " hidden") + '><b class="hbbulk__n" aria-live="polite">' + lab + '</b><div class="hbbulk__act">' + c.put(rest(el)) + '</div><button type="button" class="btn btn--s" data-hb-clear>' + esc(at(el, "clear", "Снять выбор")) + "</button></div>";
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-hb-clear]");
    if (!b) return;
    const bar = b.closest(".hbbulk"), t = document.getElementById(bar.getAttribute("data-for") || "");
    if (t) { t.querySelectorAll("[data-hb-pick]").forEach((p) => { p.checked = false; }); tableSync(t); } else bar.hidden = true;
  });

  /* HbListFilterBar (HbListFilterBar.tsx:175).
     <hb-list-filter-bar search="Имя, телефон, ID заявки" for="id таблицы">
       <hb-filter id label="Статус" all="Все статусы" multi [data-roles|data-view|data-hb-except]><hb-option>...</hb-option></hb-filter>
       <hb-date-range slot="trail" ...></hb-date-range>      (свои элементы после списков)
     </hb-list-filter-bar>
     Одиночный фильтр: первый пункт «все» (all), выбранное - подпись пункта. Множественный: подпись + счётчик. «Сбросить» видна при любом выборе. */
  def("hb-list-filter-bar", (el, c) => {
    const trail = slot(el, "trail");
    const q = at(el, "search");
    const qid = uid("lq");
    const search = q ? '<div class="search hblbar__q">' + ic("search") + '<label class="sr-only" for="' + qid + '">' + esc(at(el, "search-label", "Поиск")) + '</label><input class="input" id="' + qid + '" type="search" placeholder="' + esc(q) + '"' + (at(el, "for") ? ' data-hb-filter="' + esc(at(el, "for")) + '"' : "") + "></div>" : "";
    /* роли фильтра (data-roles, data-view, data-hb-except) ставятся на корень выпадающего списка */
    const withRoles = (f, html) => html.replace(/^<([a-z]+)/, (m, t) => { const root = html.slice(0, html.indexOf(">")); return "<" + t + roleOnly(f) + dataRest(f).replace(/ (data-[a-z-]+)="[^"]*"/g, (a, n) => (root.indexOf(" " + n + "=") >= 0 ? "" : a)); });
    const filters = kids(el, "hb-filter").map((f) => {
      const id = at(f, "id") || uid("flt");
      const opts = options(f);
      if (has(f, "multi")) return withRoles(f, multiHtml({ id: id, options: opts, placeholder: at(f, "label"), aria: at(f, "label"), filter: true }));
      const allLabel = at(f, "all", "Все");
      const list = [{ value: "", text: allLabel, html: esc(allLabel), selected: !opts.some((o) => o.selected) }].concat(opts);
      const cur = list.find((o) => o.selected);
      return withRoles(f, selectHtml({ id: id, options: list, aria: at(f, "label"), triggerLabel: cur && cur.value === "" ? at(f, "label") : "" }));
    }).join("");
    return '<form class="tbar hblbar" role="search" aria-label="' + esc(at(el, "label", "Фильтры")) + '">' + search + '<div class="hblbar__row">' + filters + c.put(trail) +
      '<button type="button" class="btn btn--quiet hblbar__reset" hidden>Сбросить</button></div></form>';
  }, (root) => {
    const upd = () => {
      let on = false;
      root.querySelectorAll(".hblbar__row > .cs").forEach((cs) => {
        const v = csValue(cs);
        const isOn = Array.isArray(v) ? v.length > 0 : v !== "" && v != null;
        on = on || isOn;
        if (!cs.classList.contains("cs--multi")) { const val = cs.querySelector(".cs__val"); const lab = cs.querySelector(".cs__btn").getAttribute("aria-label"); if (!isOn) val.textContent = lab; }
      });
      const q = root.querySelector(".hblbar__q input");
      root.querySelector(".hblbar__reset").hidden = !(on || (q && q.value));
    };
    root.addEventListener("hb-change", upd);
    root.addEventListener("input", upd);
    root.querySelector(".hblbar__reset").addEventListener("click", () => {
      root.querySelectorAll(".hblbar__row > .cs").forEach((cs) => csSet(cs, cs.classList.contains("cs--multi") ? [] : ""));
      const q = root.querySelector(".hblbar__q input");
      if (q) { q.value = ""; fire(q, "input"); }
      upd();
    });
    upd();
  });

  /* «Показать все» у подвала без страниц: строки таблицы сверх shown прячутся и показываются, подпись и кнопка меняются */
  function moreSet(foot, all) {
    const n = Number(foot.getAttribute("data-shown")), t = foot.getAttribute("data-total");
    const b = foot.querySelector(".clfoot__end > .btn");
    foot.querySelector(".clfoot__n").textContent = "Показано " + (all ? t : n) + " из " + t;
    b.textContent = all ? "Показать по " + n : "Показать все (" + t + ")";
    b.setAttribute("aria-expanded", all ? "true" : "false");
    const tbl = foot.getAttribute("data-for") && document.getElementById(foot.getAttribute("data-for"));
    if (tbl) tableRows(tbl).forEach((r, i) => { if (i >= n) r.hidden = !all; });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-hb-more-foot] .clfoot__end > .btn");
    if (b) moreSet(b.closest("[data-hb-more-foot]"), b.getAttribute("aria-expanded") !== "true");
  });
  document.addEventListener("DOMContentLoaded", () => setTimeout(() => document.querySelectorAll("[data-hb-more-foot]").forEach((f) => moreSet(f, false)), 0));

  /* HbListFoot (HbListFoot.tsx:31) и HbCursorFoot (HbCursorFoot.tsx:28).
     <hb-list-foot from="1" to="25" total="120" page="1" pages="5" page-size="25">  или  <hb-list-foot cursor shown="50" page="2" has-prev has-next page-size="50">
     или с выключенными стрелками при одной странице: <hb-list-foot cursor pager text="Показано 13 из 13" page="1" page-size="50">
     или без страниц: <hb-list-foot more shown="15" total="24" [for="id hb-col-table"] [more-roles="admin fin"]> - «Показано 15 из 24» и «Показать все (24)» / «Показать по 15» */
  def("hb-list-foot", (el) => {
    if (has(el, "more")) {
      const n = at(el, "shown", "10"), t = at(el, "total", n);
      const mr = at(el, "more-roles");
      return '<div class="clfoot" data-hb-more-foot data-shown="' + esc(n) + '" data-total="' + esc(t) + '"' + (at(el, "for") ? ' data-for="' + esc(at(el, "for")) + '"' : "") + '><p class="clfoot__n" role="status">Показано ' + esc(n) + " из " + esc(t) + "</p>" +
        '<div class="clfoot__end"><button type="button" class="btn btn--s btn--quiet" aria-expanded="false"' + (mr ? ' data-roles="' + esc(mr) + '"' : "") + ">Показать все (" + esc(t) + ")</button></div></div>";
    }
    const size = at(el, "page-size");
    const sizeSel = size ? selectHtml({ id: uid("rows"), aria: "Строк на странице", size: "t", options: ["25", "50", "100"].map((v) => ({ value: v, text: "По " + v, html: "По " + v, selected: v === size })) }) : "";
    const prev = (dis) => '<button type="button" class="btn btn--s btn--quiet btn--icon" aria-label="Назад"' + (dis ? " disabled" : "") + ">" + ic("chevron-left") + "</button>";
    const next = (dis) => '<button type="button" class="btn btn--s btn--quiet btn--icon" aria-label="Вперёд"' + (dis ? " disabled" : "") + ">" + ic("chevron-right") + "</button>";
    if (has(el, "cursor")) {
      const p = num(el, "page", 1), hp = has(el, "has-prev"), hn = has(el, "has-next"); const pg = has(el, "pager"); /* pager: стрелки показаны и при одной странице (обе выключены) */
      return '<div class="clfoot"><p class="clfoot__n" role="status">' + esc(at(el, "text", "Показано " + at(el, "shown", "0"))) + "</p>" +
        (hp || hn || pg || size ? '<div class="clfoot__end">' + (hp || hn || pg ? '<nav class="clfoot__pg" aria-label="Страницы">' + prev(!hp) + '<span class="clfoot__of hbcursor__page" aria-current="page">Страница ' + p + "</span>" + next(!hn) + "</nav>" : "") + sizeSel + "</div>" : "") + "</div>";
    }
    const page = num(el, "page", 1), pages = num(el, "pages", 1);
    const nums = [];
    for (let i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push('<button type="button" class="btn btn--s btn--quiet clfoot__num' + (i === page ? " is-on" : "") + '" aria-label="Страница ' + i + '"' + (i === page ? ' aria-current="page"' : "") + ">" + i + "</button>");
      else if (nums[nums.length - 1].indexOf("clfoot__gap") < 0) nums.push('<span class="clfoot__gap" aria-hidden="true">...</span>');
    }
    const text = at(el, "text", "Показано " + at(el, "from", "1") + "-" + at(el, "to", "0") + " из " + at(el, "total", "0"));
    return '<div class="clfoot"><p class="clfoot__n" role="status">' + esc(text) + "</p>" + (pages > 1 || size ? '<div class="clfoot__end">' +
      (pages > 1 ? '<nav class="clfoot__pg" aria-label="Страницы">' + prev(page <= 1) + '<span class="clfoot__nums">' + nums.join("") + '</span><span class="clfoot__of">' + page + " из " + pages + "</span>" + next(page >= pages) + "</nav>" : "") + sizeSel + "</div>" : "") + "</div>";
  });

  /* HbListScreen (новый: сборка страницы-списка по образцу ApplicationsScreen.tsx:87).
     Порядок: [head] [tabs] подразделы + переключатель видов, плитки статусов, фильтры, плашки, массовая панель, вид (дерево/доска/список), подвал.
     <hb-list-screen label="Заявки B2B">
       <hb-page-head slot="head">  <hb-tabs slot="tabs">       (обычно не нужны: шапку раздела и вкладки ставит shell.js)
       <hb-option count="12" selected [views] [data-roles|data-view|data-hb-except]>Все</hb-option> ...  подразделы (ряд .fpills); закрытый ролью выбранный подраздел сменяется первым доступным
       <hb-stat-filters slot="stats">  <hb-list-filter-bar slot="filters">  <hb-notice slot="notice">  <hb-bulk-bar slot="bulk">
       <hb-view key="tree" label="Иерархия" icon="network" selected>содержимое вида</hb-view> ...
       <hb-list-foot slot="foot">
     </hb-list-screen> */
  def("hb-list-screen", (el, c) => {
    autoCounts(el);
    const subs = options(el);
    if (subs.length && !subs.some((o) => o.selected)) subs[0].selected = true;
    const views = kids(el, "hb-view").map((v) => ({ key: at(v, "key"), label: at(v, "label"), icon: at(v, "icon"), on: has(v, "selected"), nodes: Array.from(v.childNodes), attrs: roleAttrs(v), el: v }));
    if (views.length && !views.some((v) => v.on)) views[0].on = true;
    const sub = subs.length ? '<div class="fpills" role="group" aria-label="' + esc(at(el, "sub-label", "Подразделы")) + '">' + subs.map((o) => '<button type="button" class="pill" aria-pressed="' + (o.selected ? "true" : "false") + '" data-value="' + esc(o.value) + '"' + (o.el.hasAttribute("views") ? ' data-views="' + esc(o.el.getAttribute("views")) + '"' : "") + roleAttrs(o.el) + ">" + o.html + (o.count ? " <b>" + esc(o.count) + "</b>" : "") + "</button>").join("") + "</div>" : "";
    const seg = views.length > 1 ? segHtml({ aria: "Вид", options: views.map((v) => ({ value: v.key, text: v.label, html: esc(v.label), icon: v.icon, selected: v.on })), forceSeg: views.length <= 3 }) : "";
    const s = (n) => { const x = slot(el, n); return x.length ? c.put(x) : ""; };
    const head = s("head"), tabs = s("tabs"), stats = s("stats"), filters = s("filters"), notice = s("notice"), bulk = s("bulk"), foot = s("foot"), after = s("after");
    const body = views.map((v) => '<div data-view-key="' + esc(v.key) + '"' + dataRest(v.el) + (v.on ? "" : " hidden") + ">" + c.put(v.nodes) + "</div>").join("") + c.put(rest(el, ["hb-option", "hb-view"]));
    return '<section class="stack" aria-label="' + esc(at(el, "label", "Список")) + '">' + head + (tabs ? '<div class="admapp__tabs">' + tabs + "</div>" : "") +
      (sub || seg ? '<div class="admapp__bar">' + sub + seg + "</div>" : "") + stats + filters + notice + bulk +
      '<div aria-busy="false">' + body + "</div>" + foot + after + "</section>";
  }, (root) => {
    const bar = root.querySelector(":scope > .admapp__bar > .seg, :scope > .admapp__bar > .chips");
    if (bar) bar.addEventListener("hb-change", (e) => { root.querySelectorAll(":scope > [aria-busy] > [data-view-key]").forEach((v) => { v.hidden = v.getAttribute("data-view-key") !== e.detail.value; }); });
    /* подраздел с views="list board": переключатель видов показывает только эти виды; текущий вид вне списка меняется на первый разрешённый */
    const subs = root.querySelector(":scope > .admapp__bar > .fpills");
    if (!subs || !bar) return;
    const limit = () => {
      const on = subs.querySelector('.pill[aria-pressed="true"]');
      const allow = on && on.hasAttribute("data-views") ? keys(on.getAttribute("data-views")) : null;
      const btns = Array.from(bar.querySelectorAll(":scope > button"));
      btns.forEach((b) => { b.hidden = !!allow && allow.indexOf(b.getAttribute("data-value")) < 0; });
      const cur = btns.find((b) => b.getAttribute("aria-pressed") === "true");
      if (cur && cur.hidden) { const first = btns.find((b) => !b.hidden); if (first) first.click(); }
    };
    subs.addEventListener("hb-change", limit);
    limit();
  });

  /* =====================================================================================
     КОМПОНЕНТЫ: даты (HbDatePick.tsx:186, AdminKitDate.tsx:193 AdminKitDateRange, analytics/DateRangePicker.tsx:81)
     ===================================================================================== */
  const MONTHS = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
  const MONTHS_G = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  const WD = [["пн", "понедельник"], ["вт", "вторник"], ["ср", "среда"], ["чт", "четверг"], ["пт", "пятница"], ["сб", "суббота"], ["вс", "воскресенье"]];
  const pad = (n) => (n < 10 ? "0" : "") + n;
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const ru = (d) => pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear();
  /* день, месяц, год с любыми разделителями и без ведущих нулей: 5.3.2026, 5/3/26, 05-03-2026, 05032026; несуществующая дата - null */
  const fromRu = (s) => { const v = String(s || "").trim(), m = /^(\d{1,2})[.\/\-\s]+(\d{1,2})[.\/\-\s]+(\d{4}|\d{2})$/.exec(v) || /^(\d{2})(\d{2})(\d{4})$/.exec(v); if (!m) return null; const y = m[3].length === 2 ? 2000 + +m[3] : +m[3], d = new Date(y, +m[2] - 1, +m[1]); return d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] ? d : null; };
  const fromIso = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "").trim()); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const anyDate = (s) => fromIso(s) || fromRu(s);
  const today = () => new Date(2026, 11, 14); /* «сегодня» демо */
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const same = (a, b) => a && b && a.getTime() === b.getTime();

  function dpickHtml(o) {
    const id = o.id || uid("dp");
    const btn = (lab) => '<button type="button" class="btn btn--icon btn--quiet" aria-haspopup="dialog" aria-expanded="false" aria-label="Открыть календарь: ' + esc(lab) + '">' + ic("calendar") + "</button>";
    const inp = (iid, v, aria) => '<input id="' + esc(iid) + '" class="input' + (o.compact ? " input--t" : "") + '" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="ДД.ММ.ГГГГ"' + (v ? ' value="' + esc(ru(v)) + '"' : "") + (aria ? ' aria-label="' + esc(aria) + '"' : "") + (o.disabled ? " disabled" : "") + ">";
    const data = ' data-mode="' + (o.range ? "range" : "date") + '"' + (o.past ? " data-past" : "") + (o.min ? ' data-min="' + esc(o.min) + '"' : "") + (o.max ? ' data-max="' + esc(o.max) + '"' : "");
    if (!o.range) return { id: id, html: '<div class="dpick"' + data + '><div class="inwrap">' + inp(id, o.from, o.label ? "" : o.aria || "Дата") + btn(o.label || o.aria || "дата") + "</div></div>" };
    return { id: id, html: '<div class="dpick dpick--range"' + data + '><div class="inwrap">' + inp(id, o.from, "С какой даты") + '</div><div class="inwrap">' + inp(id + "-to", o.to, "По какую дату") + btn(o.label || "период") + "</div></div>" };
  }

  /* HbDatePick: <hb-date-pick id label value="2026-12-12" past min max hint error required compact> */
  def("hb-date-pick", (el, c) => {
    used(c);
    const r = dpickHtml({ id: at(el, "id"), label: at(el, "label"), from: anyDate(at(el, "value")), past: has(el, "past"), min: at(el, "min"), max: at(el, "max"), compact: has(el, "compact"), disabled: has(el, "disabled"), aria: at(el, "aria-label") });
    if (!has(el, "hint") && !has(el, "compact")) el.setAttribute("hint", "Формат: ДД.ММ.ГГГГ");
    return fieldOf(el, r.id, r.html);
  });

  /* HbWhenPicker (src/components/hb/HbWhenPicker.tsx, hb-kab-when.css): дата и время вместе.
     <hb-when label="Дата и время" value="2026-12-15" time="12:00" [zone="по Дубаю"] [hint] [min] [max] [past] [required]> -> .hbw: ряд «Дата» + «Время» (ЧЧ:ММ) и строка итога */
  def("hb-when", (el, c) => {
    used(c);
    const id = at(el, "id") || uid("when"), d = anyDate(at(el, "value")), t = at(el, "time"), zone = at(el, "zone");
    const dp = dpickHtml({ id: id + "-d", label: "Дата", from: d, past: has(el, "past"), min: at(el, "min"), max: at(el, "max") });
    const date = fieldHtml({ id: dp.id, label: "Дата", required: has(el, "required"), control: dp.html });
    const time = fieldHtml({ id: id + "-t", label: "Время", required: has(el, "required"), control: '<input id="' + esc(id) + '-t" class="input" type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="ЧЧ:ММ"' + (t ? ' value="' + esc(t) + '"' : "") + ">" });
    const sum = d && t ? '<p class="hbw__sum" aria-live="polite">' + esc(ru(d)) + ", " + esc(t) + (zone ? '<span class="hbw__tz"> · ' + esc(zone) + "</span>" : "") + "</p>" : "";
    const box = '<div class="hbw"' + (zone ? ' data-zone="' + esc(zone) + '"' : "") + '><div class="hbw__row is-two">' + date + time + "</div>" + sum + "</div>";
    const hint = at(el, "hint") ? '<p class="field__hint">' + esc(at(el, "hint")) + "</p>" : "";
    return at(el, "label") ? '<fieldset class="field"><legend>' + esc(at(el, "label")) + "</legend>" + box + hint + "</fieldset>" : box + hint;
  });

  /* строка итога hb-when следует за полями: «15.12.2026, 11:00 · пояс»; пока дата или время пусты, итога нет */
  const whenSum = (w) => {
    const d = w.querySelector(".dpick input").value.trim(), t = w.querySelector('input[maxlength="5"]').value.trim();
    let sum = w.querySelector(":scope > .hbw__sum");
    const tz = sum && sum.querySelector(".hbw__tz") ? sum.querySelector(".hbw__tz").outerHTML : (w.getAttribute("data-zone") ? '<span class="hbw__tz"> · ' + esc(w.getAttribute("data-zone")) + "</span>" : "");
    if (!d || !/^\d{1,2}:\d{2}$/.test(t)) { if (sum) sum.remove(); return; }
    if (!sum) { w.insertAdjacentHTML("beforeend", '<p class="hbw__sum" aria-live="polite"></p>'); sum = w.querySelector(":scope > .hbw__sum"); }
    sum.innerHTML = esc(d) + ", " + esc(t) + tz;
  };
  ["input", "change", "click"].forEach((n) => document.addEventListener(n, (e) => { const w = e.target.closest && e.target.closest(".hbw"); if (w) setTimeout(() => whenSum(w), 0); }));

  /* HbDateRange (новый в ките; вынос AdminKitDateRange + пресеты DateRangePicker):
     <hb-date-range id label="Период" preset="last30|today|yesterday|last7|thisMonth|lastMonth|lastQuarter|year|custom|all" from to all-time compact>
     Список пресетов (HbSelect) + поля «с - по» одним календарём; выбор дат руками ставит «Произвольный период». */
  const PRESETS = [["today", "Сегодня"], ["yesterday", "Вчера"], ["last7", "7 дней"], ["last30", "30 дней"], ["thisMonth", "Этот месяц"], ["lastMonth", "Прошлый месяц"], ["lastQuarter", "Прошлый квартал"], ["year", "С начала года"], ["custom", "Произвольный период"]];
  function presetRange(key) {
    const t = today();
    if (key === "today") return [t, t];
    if (key === "yesterday") return [addDays(t, -1), addDays(t, -1)];
    if (key === "last7") return [addDays(t, -6), t];
    if (key === "last30") return [addDays(t, -29), t];
    if (key === "thisMonth") return [new Date(t.getFullYear(), t.getMonth(), 1), t];
    if (key === "lastMonth") return [new Date(t.getFullYear(), t.getMonth() - 1, 1), new Date(t.getFullYear(), t.getMonth(), 0)];
    if (key === "lastQuarter") { const q = Math.floor(t.getMonth() / 3); return [new Date(t.getFullYear(), q * 3 - 3, 1), new Date(t.getFullYear(), q * 3, 0)]; }
    if (key === "year") return [new Date(t.getFullYear(), 0, 1), t];
    return null;
  }
  def("hb-date-range", (el, c) => {
    used(c);
    const id = at(el, "id") || uid("per");
    const preset = at(el, "preset", el.hasAttribute("from") ? "custom" : "last30");
    const list = (has(el, "all-time") ? [["all", "Всё время"]] : []).concat(PRESETS);
    const pr = presetRange(preset);
    const from = pr ? pr[0] : anyDate(at(el, "from")), to = pr ? pr[1] : anyDate(at(el, "to"));
    const sel = selectHtml({ id: id, labelId: id + "-l", aria: at(el, "label", "Период"), search: false, options: list.map((p) => ({ value: p[0], text: p[1], html: esc(p[1]), selected: p[0] === preset })) });
    const dp = dpickHtml({ id: id + "-from", range: true, from: from, to: to, past: true, label: "период" });
    if (has(el, "compact")) {
      let n = 0;
      return '<div class="period">' + dp.html.replace(/<div class="inwrap">/g, (m) => '<span class="note" aria-hidden="true">' + (n++ ? "По" : "С") + "</span>" + m) + "</div>";
    }
    return '<div class="period"><div class="field"><label id="' + id + '-l" for="' + id + '">' + esc(at(el, "label", "Период")) + "</label>" + sel + "</div>" +
      '<fieldset class="field"><legend>Даты</legend><label class="sr-only" for="' + id + '-from">С какой даты</label>' + dp.html + "</fieldset></div>";
  }, (root) => {
    const cs = root.querySelector(":scope > .field > .cs"), dp = root.querySelector(".dpick");
    if (cs) cs.addEventListener("hb-change", (e) => { const r = presetRange(e.detail.value); if (r) dpSet(dp, r[0], r[1]); else if (e.detail.value === "all") dpSet(dp, null, null); });
    if (dp && cs) dp.addEventListener("hb-change", (e) => { if (!e.detail.preset) csSet(cs, "custom"); });
  });

  function dpVals(dp) {
    const ins = dp.querySelectorAll(".inwrap > input");
    return [fromRu(ins[0] && ins[0].value), fromRu(ins[1] && ins[1].value)];
  }
  function dpSet(dp, a, b, preset) {
    const ins = dp.querySelectorAll(".inwrap > input");
    if (ins[0]) ins[0].value = a ? ru(a) : "";
    if (ins[1]) ins[1].value = b ? ru(b) : "";
    fire(dp, "hb-change", { from: a ? iso(a) : "", to: b ? iso(b) : "", preset: !!preset });
  }
  function dpCloseAll(except) {
    document.querySelectorAll(".dpick__pop").forEach((p) => {
      const dp = p.parentElement;
      if (dp === except) return;
      try { if (p.hidePopover) p.hidePopover(); } catch (e) { /* не был открыт */ }
      p.remove();
      dp.querySelectorAll('[aria-haspopup="dialog"]').forEach((b) => b.setAttribute("aria-expanded", "false"));
    });
  }
  function dpGrid(dp) {
    const v = dp.__view, mode = dp.getAttribute("data-mode");
    const vals = dpVals(dp), t = today();
    const min = anyDate(dp.getAttribute("data-min")), max = anyDate(dp.getAttribute("data-max"));
    const first = new Date(v.y, v.m, 1), lead = (first.getDay() + 6) % 7, days = new Date(v.y, v.m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push('<div class="dpick__c" role="gridcell" aria-hidden="true"></div>');
    for (let d = 1; d <= days; d++) {
      const dt = new Date(v.y, v.m, d);
      let cls = "dpick__c", sel = false;
      if (mode === "range") {
        const a = vals[0], b = vals[1];
        if (a && b && dt >= a && dt <= b) cls += " is-in";
        if (same(dt, a)) { cls += a && b ? " is-from" : " is-in is-from"; sel = true; }
        if (same(dt, b)) { cls += " is-to"; sel = true; }
      } else sel = same(dt, vals[0]);
      const off = (min && dt < min) || (max && dt > max);
      const wd = WD[(dt.getDay() + 6) % 7][1];
      cells.push('<div class="' + cls + '" role="gridcell" aria-selected="' + (sel ? "true" : "false") + '"><button type="button" class="dpick__d" data-v="' + iso(dt) + '" tabindex="' + (sel || (!vals[0] && same(dt, t)) ? "0" : "-1") + '" aria-label="' + wd + ", " + d + " " + MONTHS_G[v.m] + " " + v.y + ' г."' + (same(dt, t) ? ' aria-current="date"' : "") + (off ? ' aria-disabled="true"' : "") + ">" + d + "</button></div>");
    }
    while (cells.length % 7) cells.push('<div class="dpick__c" role="gridcell" aria-hidden="true"></div>');
    const rows = [];
    for (let i = 0; i < cells.length; i += 7) rows.push('<div class="dpick__r" role="row">' + cells.slice(i, i + 7).join("") + "</div>");
    return '<div class="dpick__g" role="grid" aria-label="' + MONTHS[v.m] + " " + v.y + '"><div class="dpick__r" role="row">' + WD.map((w) => '<div role="columnheader" aria-label="' + w[1] + '">' + w[0] + "</div>").join("") + '</div><div class="dpick__b">' + rows.join("") + "</div></div>";
  }
  function dpHead(dp, jump) {
    const v = dp.__view;
    const title = jump
      ? selectHtml({ id: uid("dpm"), small: true, search: false, aria: "Месяц", options: MONTHS.map((m, i) => ({ value: String(i), text: m, html: m, selected: i === v.m })) }) +
        selectHtml({ id: uid("dpy"), small: true, search: false, aria: "Год", options: [-3, -2, -1, 0, 1, 2].map((k) => ({ value: String(v.y + k), text: String(v.y + k), html: String(v.y + k), selected: k === 0 })) })
      : '<button type="button" class="btn btn--quiet dpick__ttl" aria-label="Месяц и год" aria-expanded="false" data-dp="jump">' + MONTHS[v.m] + " " + v.y + ic("chevron-down", "ic--16") + "</button>";
    return '<div class="dpick__hd"><button type="button" class="btn btn--icon btn--quiet" aria-label="Предыдущий месяц" data-dp="prev">' + ic("chevron-left", "ic--16") + "</button>" + title +
      '<button type="button" class="btn btn--icon btn--quiet" aria-label="Следующий месяц" data-dp="next">' + ic("chevron-right", "ic--16") + "</button></div>";
  }
  function dpFoot(dp) {
    const mode = dp.getAttribute("data-mode"), vals = dpVals(dp), past = dp.hasAttribute("data-past");
    const b = (k, t) => '<button type="button" class="btn btn--s btn--quiet" data-dp="' + k + '">' + t + "</button>";
    const keys = mode === "range" ? b("last7", "7 дней") + b("last30", "30 дней") + b("thisMonth", "Этот месяц") : (past ? b("yesterday", "Вчера") : "") + b("today", "Сегодня") + (past ? "" : b("tomorrow", "Завтра") + b("week", "Через неделю"));
    return '<div class="dpick__ft">' + keys + (vals[0] || vals[1] ? b("clear", "Очистить") : "") + "</div>";
  }
  function dpRender(dp, jump) {
    const pop = dp.querySelector(".dpick__pop");
    pop.innerHTML = dpHead(dp, jump) + dpGrid(dp) + dpFoot(dp);
    if (jump) pop.querySelectorAll(".dpick__hd .cs").forEach((cs, i) => cs.addEventListener("hb-change", (e) => { if (i === 0) dp.__view.m = +e.detail.value; else dp.__view.y = +e.detail.value; dpRender(dp, false); }));
  }
  function dpOpen(dp, btn) {
    dpCloseAll(dp);
    if (dp.querySelector(".dpick__pop")) { dpCloseAll(); return; }
    const vals = dpVals(dp), base = vals[0] || today();
    dp.__view = { y: base.getFullYear(), m: base.getMonth() };
    const mode = dp.getAttribute("data-mode");
    const pop = document.createElement("div");
    pop.className = "dpick__pop";
    pop.setAttribute("role", "dialog"); pop.setAttribute("aria-modal", "true");
    pop.setAttribute("aria-label", mode === "range" ? "Выбор периода" : "Выбор даты");
    pop.setAttribute("popover", "manual");
    dp.appendChild(pop);
    dpRender(dp, false);
    try { pop.showPopover(); } catch (e) { /* без Popover API панель всё равно видна */ }
    if (window.innerWidth >= 900) { const anchor = mode === "range" ? dp : dp.querySelector(".inwrap"); const r = anchor.getBoundingClientRect(); const h = pop.offsetHeight; let top = r.bottom + 4; if (top + h > window.innerHeight - 8 && r.top - h - 4 > 8) top = r.top - h - 4; top = Math.max(8, Math.min(top, window.innerHeight - h - 8)); pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - pop.offsetWidth - 8)) + "px"; pop.style.top = top + "px"; }
    btn.setAttribute("aria-expanded", "true");
    const f = pop.querySelector('.dpick__d[tabindex="0"]') || pop.querySelector(".dpick__d");
    if (f) f.focus({ preventScroll: true });
  }
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!t.closest) return;
    const cal = t.closest('.dpick > .inwrap > [aria-haspopup="dialog"]');
    if (cal) { dpOpen(cal.closest(".dpick"), cal); return; }
    const pop = t.closest(".dpick__pop");
    if (!pop) { if (!t.closest(".cs__pop")) dpCloseAll(); return; }
    const dp = pop.parentElement, mode = dp.getAttribute("data-mode");
    const day = t.closest(".dpick__d");
    if (day) {
      if (day.getAttribute("aria-disabled") === "true") return;
      const d = fromIso(day.getAttribute("data-v"));
      if (mode !== "range") { dpSet(dp, d, null); dpCloseAll(); dp.querySelector(".inwrap > button").focus(); return; }
      const v = dpVals(dp);
      if (!v[0] || v[1]) { dpSet(dp, d, null); dpRender(dp, false); return; }
      const a = d < v[0] ? d : v[0], b = d < v[0] ? v[0] : d;
      dpSet(dp, a, b); dpCloseAll(); return;
    }
    const k = t.closest("[data-dp]");
    if (!k) return;
    const key = k.getAttribute("data-dp"), v = dp.__view, td = today();
    if (key === "prev" || key === "next") { const m = v.m + (key === "next" ? 1 : -1); v.y += Math.floor(m / 12); v.m = (m + 12) % 12; dpRender(dp, false); return; }
    if (key === "jump") { dpRender(dp, true); return; }
    if (key === "clear") { dpSet(dp, null, null); dpRender(dp, false); return; }
    const one = { today: td, yesterday: addDays(td, -1), tomorrow: addDays(td, 1), week: addDays(td, 7) }[key];
    if (one) { dpSet(dp, one, null); dpCloseAll(); return; }
    const r = presetRange(key);
    if (r) { dpSet(dp, r[0], r[1]); dpCloseAll(); }
  });

  /* календарь с клавиатуры: стрелки по дням и неделям, Home/End по неделе, PageUp/PageDown по месяцам */
  document.addEventListener("keydown", (e) => {
    const day = e.target.closest && e.target.closest(".dpick__d");
    if (!day) return;
    const d = fromIso(day.getAttribute("data-v")), wd = (d.getDay() + 6) % 7;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -wd, End: 6 - wd }[e.key], mon = { PageUp: -1, PageDown: 1 }[e.key];
    if (step === undefined && !mon) return;
    e.preventDefault();
    const dp = day.closest(".dpick");
    const to = mon ? new Date(d.getFullYear(), d.getMonth() + mon, Math.min(d.getDate(), new Date(d.getFullYear(), d.getMonth() + mon + 1, 0).getDate())) : addDays(d, step);
    if (to.getMonth() !== dp.__view.m || to.getFullYear() !== dp.__view.y) { dp.__view = { y: to.getFullYear(), m: to.getMonth() }; dpRender(dp, false); }
    const b = dp.querySelector('.dpick__d[data-v="' + iso(to) + '"]');
    dp.querySelectorAll('.dpick__d[tabindex="0"]').forEach((x) => { x.tabIndex = -1; });
    if (b) { b.tabIndex = 0; b.focus({ preventScroll: true }); }
  });

  /* =====================================================================================
     КОМПОНЕНТЫ: порядок, файлы, карточка клиента, история
     ===================================================================================== */

  /* HbSortList (HbSortList.tsx:96). <hb-sort-list label [readonly] [readonly-roles="rpo rm"]><hb-item key name="Сайт" note="Form Name = landing" off>[свои кнопки slot=actions]</hb-item></hb-sort-list>
     Перестановка: «Выше»/«Ниже» и перетаскивание за ручку. */
  def("hb-sort-list", (el, c) => {
    const items = kids(el, "hb-item");
    /* readonly: только просмотр, без ручки и стрелок; readonly-roles="rpo rm": ручка и стрелки спрятаны у этих ролей */
    const ro = has(el, "readonly"), roR = at(el, "readonly-roles"), hide = roR ? ' data-hb-except="' + esc(roR) + '"' : "";
    return '<ul class="sy-sort" aria-label="' + esc(at(el, "label", "Порядок")) + '">' + items.map((x, i) => {
      const name = at(x, "name", x.textContent.trim());
      const acts = slot(x, "actions");
      /* строка как у правил источников (SourceRulesSection.tsx:178): .sy-brow > ручка + .sy-brow__t (b + small) + .sy-brow__a (выше, ниже, свои кнопки) */
      const body = has(x, "note") || has(x, "name") && !x.children.length ? "<b>" + esc(name) + "</b>" + (at(x, "note") ? "<small>" + esc(at(x, "note")) + "</small>" : "") : c.put(rest(x));
      return '<li class="sy-srow" data-sort-id="' + esc(at(x, "key", String(i))) + '"' + roleAttrs(x) + '><div class="sy-brow' + (has(x, "off") ? " is-off" : "") + '">' + (ro ? "" : '<button type="button" class="sy-grip" aria-label="Перетащить: ' + esc(name) + '" aria-roledescription="draggable"' + hide + ">" + ic("grip-vertical") + "</button>") +
        '<div class="sy-brow__t">' + body + '</div><div class="sy-brow__a">' +
        (ro ? "" : '<button type="button" class="btn btn--icon btn--s btn--quiet" aria-label="Выше: ' + esc(name) + '" data-hb-up' + hide + ">" + ic("arrow-up") + '</button><button type="button" class="btn btn--icon btn--s btn--quiet" aria-label="Ниже: ' + esc(name) + '" data-hb-down' + hide + ">" + ic("arrow-down") + "</button>") + c.put(acts) + "</div></div></li>";
}).join("") + "</ul>";
  }, (root) => {
    const sync = () => { const li = Array.from(root.children); li.forEach((x, i) => { const u = x.querySelector("[data-hb-up]"), d = x.querySelector("[data-hb-down]"); if (u) u.disabled = i === 0; if (d) d.disabled = i === li.length - 1; }); };
    sync();
    root.addEventListener("click", (e) => {
      const up = e.target.closest("[data-hb-up]"), dn = e.target.closest("[data-hb-down]");
      if (!up && !dn) return;
      const li = e.target.closest(".sy-srow");
      if (up && li.previousElementSibling) root.insertBefore(li, li.previousElementSibling);
      if (dn && li.nextElementSibling) root.insertBefore(li.nextElementSibling, li);
      sync(); (up || dn).focus();
    });
    let drag = null;
    root.addEventListener("pointerdown", (e) => { const g = e.target.closest(".sy-grip"); if (g) g.closest(".sy-srow").draggable = true; });
    root.addEventListener("dragstart", (e) => { drag = e.target.closest(".sy-srow"); if (drag) { drag.classList.add("is-drag"); e.dataTransfer.effectAllowed = "move"; } });
    root.addEventListener("dragover", (e) => {
      const li = e.target.closest(".sy-srow"); if (!drag || !li || li === drag) return;
      e.preventDefault();
      const below = e.clientY > li.getBoundingClientRect().top + li.offsetHeight / 2;
      root.querySelectorAll(".is-over-above,.is-over-below").forEach((x) => x.classList.remove("is-over-above", "is-over-below"));
      li.classList.add(below ? "is-over-below" : "is-over-above");
    });
    root.addEventListener("drop", (e) => {
      const li = e.target.closest(".sy-srow"); if (!drag || !li) return;
      e.preventDefault();
      if (li.classList.contains("is-over-below")) li.after(drag); else li.before(drag);
    });
    root.addEventListener("dragend", () => { root.querySelectorAll(".sy-srow").forEach((x) => { x.classList.remove("is-drag", "is-over-above", "is-over-below"); x.draggable = false; }); drag = null; sync(); });
  });

  /* HbFilePick (HbFilePick.tsx:12). <hb-file-pick label="Выберите файл или перетащите сюда" hint="PDF, до 10 МБ" accept multiple error><hb-file name meta></hb-file></hb-file-pick> */
  const fileLi = (name, meta, attrs) => "<li" + (attrs || "") + ">" + ic("paperclip") + '<span class="files__b"><b>' + esc(name) + "</b>" + (meta ? '<span class="note">' + esc(meta) + "</span>" : "") + '</span><span class="files__acts"><button type="button" class="btn btn--icon btn--quiet btn--s" aria-label="Убрать ' + esc(name) + '" data-hb-rm>' + ic("x") + "</button></span></li>";
  def("hb-file-pick", (el) => {
    const id = uid("fp"), err = at(el, "error");
    const files = kids(el, "hb-file");
    return '<div class="field' + (err ? " is-err" : "") + '"><label class="drop">' + ic("upload") + "<b>" + esc(at(el, "label", "Загрузить файл")) + "</b>" + (at(el, "hint") ? "<span>" + esc(at(el, "hint")) + "</span>" : "") +
      '<input type="file"' + (at(el, "accept") ? ' accept="' + esc(at(el, "accept")) + '"' : "") + (has(el, "multiple") ? " multiple" : "") + (has(el, "disabled") ? " disabled" : "") + (err ? ' aria-invalid="true" aria-describedby="' + id + '-e"' : "") + "></label>" +
      (err ? '<p class="field__err" id="' + id + '-e" role="alert">' + ic("circle-alert") + esc(err) + "</p>" : "") +
      '<ul class="files"' + (files.length ? "" : " hidden") + ">" + files.map((f) => fileLi(at(f, "name"), at(f, "meta"), dataRest(f))).join("") + "</ul></div>";
  }, (root) => {
    const ul = root.querySelector(".files"), drop = root.querySelector(".drop"), inp = root.querySelector("input[type=file]");
    const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " МБ" : Math.max(1, Math.round(n / 1024)) + " КБ");
    /* тип, пустота и предел из подсказки («до 5 МБ») проверяются сразу; годный файл показывает ход и готовность */
    const badWhy = (f) => {
      const acc = (inp.getAttribute("accept") || "").toLowerCase().split(",").map((x) => x.trim()).filter(Boolean), name = f.name.toLowerCase();
      if (acc.length && !acc.some((a) => a.charAt(0) === "." ? name.endsWith(a) || a === ".jpg" && name.endsWith(".jpeg") : (f.type || "").startsWith(a.replace("*", "")))) return "не подходит по типу. Нужен " + acc.map((a) => a === "image/*" ? "файл картинки" : a.slice(1).toUpperCase()).join(", ");
      if (!f.size) return "пустой. Выберите файл с содержимым";
      const m = /(?:до|предел) (\d+) (КБ|МБ|ГБ)/.exec((root.querySelector(".drop span") || {}).textContent || "");
      if (m && f.size > m[1] * { "КБ": 1024, "МБ": 1048576, "ГБ": 1073741824 }[m[2]]) return "больше " + m[1] + " " + m[2] + ". Уменьшите файл";
      return "";
    };
    const fail = (text) => {
      let p = root.querySelector("[data-hb-ferr]");
      root.classList.toggle("is-err", !!text);
      if (!text) { if (p) p.remove(); inp.removeAttribute("aria-invalid"); return; }
      if (!p) { p = document.createElement("p"); p.className = "field__err"; p.setAttribute("role", "alert"); p.setAttribute("data-hb-ferr", ""); drop.insertAdjacentElement("afterend", p); }
      p.innerHTML = ic("circle-alert"); p.appendChild(document.createTextNode(text)); inp.setAttribute("aria-invalid", "true");
    };
    inp.addEventListener("change", () => {
      const errs = [];
      Array.from(inp.files).forEach((f) => {
        const why = badWhy(f);
        if (why) { errs.push("Файл " + f.name + " " + why + "."); return; }
        ul.insertAdjacentHTML("beforeend", fileLi(f.name, "загружается"));
        const li = ul.lastElementChild, b = li.querySelector("b"), note = li.querySelector(".note");
        b.title = f.name; b.style.cssText = "display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
        li.querySelector(".files__b").style.minWidth = "0";
        note.insertAdjacentHTML("afterend", "<progress></progress>");
        setTimeout(() => { note.textContent = "загружен, " + kb(f.size); const pr = li.querySelector("progress"); if (pr) pr.remove(); }, 700);
      });
      fail(errs.join(" "));
      ul.hidden = !ul.children.length; inp.value = "";
    });
    ul.addEventListener("click", (e) => { const b = e.target.closest("[data-hb-rm]"); if (b) { b.closest("li").remove(); ul.hidden = !ul.children.length; } });
    ["dragenter", "dragover"].forEach((n) => drop.addEventListener(n, () => drop.classList.add("is-over")));
    ["dragleave", "drop"].forEach((n) => drop.addEventListener(n, () => drop.classList.remove("is-over")));
  });

  /* HbClientCard (HbClientCard.tsx:64).
     <hb-client-card dense name lead="HB-10446" phone heat="hot|warm|cold" place budget stage deadline deadline-icon state tone="warn|err|ok" step dim collection-sent no-contact open="id-шторки">
       <hb-fact label="Проект">-</hb-fact> ... [slot=actions]
     </hb-client-card> */
  def("hb-client-card", (el, c) => {
    const dense = has(el, "dense");
    const heat = { hot: ["err", "Горячий"], warm: ["warn", "Тёплый"], cold: ["muted", "Холодный"] }[at(el, "heat")];
    const acts = slot(el, "actions");
    const tags = (at(el, "state") && !dense ? '<span class="cl__st">' + esc(at(el, "state")) + "</span>" : "") + (has(el, "collection-sent") ? '<span class="cl__st">Подборка отправлена</span>' : "") + (has(el, "no-contact") ? '<span class="badge badge--txt badge--err">' + ic("circle-alert") + "Нет связи</span>" : "");
    const phone = at(el, "phone") ? '<button type="button" class="pcopy" title="Скопировать" aria-label="Скопировать: ' + esc(at(el, "phone")) + '"><span class="pcopy__n">' + esc(at(el, "phone")) + "</span>" + ic("copy") + "</button>" : "";
    const go = ic("chevron-right", "cl__go");
    return '<article class="cl' + (dense ? " cl--dense" : "") + (has(el, "dim") ? " is-dim" : "") + '" data-tone="' + esc(at(el, "tone", "ok")) + '" data-step="' + esc(at(el, "step", "")) + '" tabindex="0"' + (at(el, "open") ? ' data-open="' + esc(at(el, "open")) + '" data-hb-row' : "") + ">" +
      '<div class="cl__band"><span class="cl__bs">' + esc(dense ? at(el, "state", at(el, "stage")) : at(el, "stage")) + '</span><span class="cl__bt">' + (at(el, "deadline") ? ic(at(el, "deadline-icon", "clock")) + esc(at(el, "deadline")) : "") + "</span></div>" +
      '<div class="cl__g"><div class="cl__r1"><div><p class="cl__nm">' + esc(at(el, "name")) + '</p><p class="cl__ln">' + esc(at(el, "lead")) + "</p>" + phone + "</div>" + (heat ? '<span class="badge badge--txt badge--' + heat[0] + '">' + heat[1] + "</span>" : "") + "</div>" +
      '<p class="cl__bud">' + esc([at(el, "place"), at(el, "budget")].filter(Boolean).join(" · ")) + "</p>" + (tags ? '<p class="cl__tags">' + tags + "</p>" : "") +
      '<dl class="cl__kv">' + kids(el, "hb-fact").map((f) => "<dt" + dataRest(f) + ">" + esc(at(f, "label")) + "</dt><dd" + dataRest(f) + ">" + c.put(Array.from(f.childNodes)) + "</dd>").join("") + "</dl>" +
      '<div class="cl__acts">' + c.put(acts) + (dense ? go : "") + "</div></div>" + (dense ? "" : go) + "</article>";
  });

  /* HbDayTimeline (HbDayTimeline.tsx:11) + фильтр по типу событий (CardHistory.tsx:23).
     <hb-day-timeline label="История" lg>
       <hb-option value="all">Всё</hb-option><hb-option value="status">Статусы</hb-option> ...     (фильтр; без пунктов фильтра нет)
       <hb-day label="3 ноября"><hb-event type="status" tone="wa|in|ai|bad|sys" plan icon title meta time href>заметка</hb-event></hb-day>
     </hb-day-timeline> */
  def("hb-day-timeline", (el, c) => {
    const flt = options(el);
    const days = kids(el, "hb-day").map((d) => '<div class="tline__day"' + dataRest(d) + '><p class="tline__d">' + esc(at(d, "label")) + '</p><ul class="tline__evs">' + kids(d, "hb-event").map((ev) => {
      const tone = at(ev, "tone", "sys");
      const title = at(ev, "href") ? '<a href="' + esc(at(ev, "href")) + '">' + esc(at(ev, "title")) + "</a>" : esc(at(ev, "title"));
      const note = rest(ev);
      return '<li class="tev tev--' + esc(tone) + (has(ev, "plan") ? " tev--plan" : "") + '" data-type="' + esc(at(ev, "type")) + '"' + dataRest(ev) + '><span class="tev__i" aria-hidden="true">' + ic(at(ev, "icon", "check")) + '</span><div class="tev__c"><div class="tev__h"><b>' + title + "</b>" +
        (at(ev, "meta") ? '<span class="tev__s">' + esc(at(ev, "meta")) + "</span>" : "") + (at(ev, "time") ? "<time>" + esc(at(ev, "time")) + "</time>" : "") + "</div>" +
        (note.length ? (note.length === 1 && note[0].nodeType === 3 ? '<p class="tev__s">' + esc(note[0].textContent.trim()) + "</p>" : c.put(note)) : "") + "</div></li>";
    }).join("") + "</ul></div>").join("");
    const tl = '<section class="tline' + (has(el, "lg") ? " tline--lg" : "") + '" aria-label="' + esc(at(el, "label", "История")) + '">' + (has(el, "titled") ? '<p class="tline__h"><span class="eyebrow">' + esc(at(el, "label", "История")) + "</span></p>" : "") + days +
      '<div data-hb-tl-empty hidden><p class="note empty__t">' + esc(at(el, "empty", "Таких событий нет")) + "</p></div></section>"; /* пустой журнал - одна строка */
    return flt.length ? '<div class="stack stack--s">' + segHtml({ options: flt, aria: "Тип событий", fill: flt.length <= 3 }) + tl + "</div>" : tl;
  }, (root) => {
    const ctl = root.querySelector(":scope > .seg, :scope > .chips");
    if (!ctl) return;
    ctl.addEventListener("hb-change", (e) => {
      const v = e.detail.value;
      let any = false;
      root.querySelectorAll(".tline__day").forEach((d) => {
        let vis = 0;
        d.querySelectorAll(".tev").forEach((ev) => { const ok = v === "all" || ev.getAttribute("data-type") === v; ev.hidden = !ok; vis += ok ? 1 : 0; });
        d.hidden = !vis; any = any || vis > 0;
      });
      root.querySelector("[data-hb-tl-empty]").hidden = any;
    });
  });

  /* =====================================================================================
     КОМПОНЕНТЫ: переписка, голос, график
     ===================================================================================== */
  const EMOJI = ["👍", "🙏", "✅", "👌", "🙂", "😊", "🔥", "🎉", "🤝", "📞", "📩", "🏠", "💬", "⏰"];
  /* HbMessageComposer (HbMessageComposer.tsx:58). <hb-message-composer placeholder attach voice no-emoji no-dictation maxlength>
     Стили композера в ките живут под .agm или .cc-host: отдельный композер оборачивается в div.cc-host. */
  function composerHtml(o) {
    const id = uid("msg");
    const simple = !o.attach && !o.voice;
    const emoji = o.noEmoji ? "" : '<span class="mcomp__emo">' + menuHtml({ label: "Эмодзи", glyph: "🙂", iconOnly: true, grid: true, cols: 7, items: EMOJI.map((e) => ({ html: e, insert: e })) }).replace(/<button type="button" class="hbmenu__i" role="menuitem" data-insert="([^"]*)"><span>/g, '<button type="button" class="hbmenu__i" role="menuitem" data-insert="$1" aria-label="$1"><span>') + "</span>";
    const attach = o.attach ? '<input class="sr-only" type="file" multiple tabindex="-1" aria-hidden="true" aria-label="Прикрепить"><button type="button" class="btn btn--icon mcomp__attach" aria-label="Прикрепить" data-tip="Прикрепить">' + ic("paperclip") + "</button>" : "";
    const rec = o.voice ? '<div class="mcomp__rec" role="group" aria-label="Идёт запись" hidden><button type="button" class="btn btn--icon btn--quiet" aria-label="Отменить" data-tip="Отменить" data-hb-rec-cancel>' + ic("trash-2") + '</button><span class="mcomp__dot" aria-hidden="true"></span><b class="mcomp__time">0:00</b><span class="note">/ 5:00</span><span class="note mcomp__hint" role="status">Идёт запись</span></div>' : "";
    return '<form class="mcomp' + (simple ? " mcomp--s" : "") + '"' + (o.voice ? " data-voice" : "") + (o.noDictation ? " data-nodict" : "") + '><ul class="files mcomp__files" hidden></ul>' + attach +
      '<div class="inwrap mcomp__f">' + emoji + '<label class="sr-only" for="' + id + '">Сообщение</label><textarea class="textarea" id="' + id + '" rows="1"' + (o.maxlength ? ' maxlength="' + esc(o.maxlength) + '"' : "") + ' placeholder="' + esc(o.placeholder || "Сообщение") + '"></textarea></div>' + rec +
      sendBtn(false, o.voice, o.noDictation) + "</form>";
  }
  function sendBtn(hasText, voice, noDict) {
    if (hasText || noDict) return '<button type="submit" class="btn btn--acc btn--icon mcomp__send" aria-label="Отправить">' + ic("send") + "</button>";
    const lab = voice ? "Записать голосовое" : "Диктовать";
    return '<button type="button" class="btn btn--acc btn--icon mcomp__send" aria-pressed="false" aria-label="' + lab + '" data-tip="' + lab + '">' + ic("mic") + "</button>";
  }
  def("hb-message-composer", (el) => '<div class="cc-host">' + composerHtml({ placeholder: at(el, "placeholder"), attach: has(el, "attach"), voice: has(el, "voice"), noEmoji: has(el, "no-emoji"), noDictation: has(el, "no-dictation"), maxlength: at(el, "maxlength") }) + "</div>");

  /* поведение композера: кнопка справа меняется «микрофон» <-> «отправить», запись голосового, вложения */
  function compSync(f) {
    const ta = f.querySelector("textarea"), btn = f.querySelector(".mcomp__send");
    if (f.classList.contains("is-recording")) return;
    const want = ta.value.trim() !== "" || f.querySelectorAll(".mcomp__files > li").length > 0;
    const isSend = btn.getAttribute("type") === "submit";
    if (want !== isSend && !f.hasAttribute("data-nodict")) btn.outerHTML = sendBtn(want, f.hasAttribute("data-voice"), false);
  }
  const recTimers = new WeakMap();
  function recStop(f, send) {
    clearInterval(recTimers.get(f));
    const secs = f.__recSecs || 0;
    f.classList.remove("is-recording");
    f.querySelector(".mcomp__rec").hidden = true;
    f.querySelector(".mcomp__f").hidden = false;
    f.querySelector(".mcomp__send").outerHTML = sendBtn(false, true, false);
    if (send) fire(f, "hb-send", { voice: true, seconds: Math.max(1, secs) });
  }
  document.addEventListener("input", (e) => { const f = e.target.closest && e.target.closest(".mcomp"); if (f && e.target.tagName === "TEXTAREA") compSync(f); });
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!t.closest) return;
    const f = t.closest(".mcomp");
    if (!f) return;
    if (t.closest(".mcomp__attach")) { f.querySelector("input[type=file]").click(); return; }
    if (t.closest("[data-hb-rec-cancel]")) { recStop(f, false); return; }
    if (t.closest("[data-hb-rm]")) { t.closest("li").remove(); const ul = f.querySelector(".mcomp__files"); ul.hidden = !ul.children.length; compSync(f); return; }
    const b = t.closest('.mcomp__send[type="button"]');
    if (!b) return;
    if (f.hasAttribute("data-voice")) {
      if (f.classList.contains("is-recording")) { recStop(f, true); return; }
      f.classList.add("is-recording"); f.__recSecs = 0;
      f.querySelector(".mcomp__f").hidden = true;
      const rec = f.querySelector(".mcomp__rec"); rec.hidden = false;
      b.outerHTML = '<button type="button" class="btn btn--acc btn--icon mcomp__send" aria-label="Отправить голосовое" data-tip="Отправить голосовое">' + ic("send") + "</button>";
      recTimers.set(f, setInterval(() => { f.__recSecs++; rec.querySelector(".mcomp__time").textContent = Math.floor(f.__recSecs / 60) + ":" + pad(f.__recSecs % 60); }, 1000));
      return;
    }
    /* диктовка: первое нажатие - запись (is-rec), второе - текст в поле */
    if (b.classList.contains("is-rec")) { b.classList.remove("is-rec"); b.setAttribute("aria-pressed", "false"); b.querySelector("use").setAttribute("href", "#i-mic"); const ta = f.querySelector("textarea"); ta.value = "Расшифровка диктовки появится здесь"; compSync(f); ta.focus(); }
    else { b.classList.add("is-rec"); b.setAttribute("aria-pressed", "true"); b.querySelector("use").setAttribute("href", "#i-mic-off"); }
  });
  document.addEventListener("change", (e) => {
    const inp = e.target;
    const f = inp.closest && inp.closest(".mcomp");
    if (!f || inp.type !== "file") return;
    const ul = f.querySelector(".mcomp__files");
    Array.from(inp.files).forEach((x) => ul.insertAdjacentHTML("beforeend", "<li>" + ic("paperclip") + '<span class="files__b"><b>' + esc(x.name) + '</b><span class="note">' + Math.max(1, Math.round(x.size / 1024)) + ' КБ</span></span><span class="files__acts"><button type="button" class="btn btn--icon btn--quiet btn--s" aria-label="Убрать ' + esc(x.name) + '" data-hb-rm>' + ic("x") + "</button></span></li>"));
    ul.hidden = !ul.children.length; inp.value = ""; compSync(f);
  });
  document.addEventListener("submit", (e) => {
    const f = e.target;
    if (!f.classList || !f.classList.contains("mcomp")) return;
    e.preventDefault();
    const ta = f.querySelector("textarea");
    const files = Array.from(f.querySelectorAll(".mcomp__files b")).map((b) => b.textContent);
    if (!ta.value.trim() && !files.length) return;
    fire(f, "hb-send", { text: ta.value.trim(), files: files });
    ta.value = ""; f.querySelector(".mcomp__files").innerHTML = ""; f.querySelector(".mcomp__files").hidden = true; compSync(f);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey || !e.target.closest || !e.target.closest(".mcomp textarea")) return;
    e.preventDefault(); const f = e.target.closest(".mcomp"); if (f.requestSubmit) f.requestSubmit();
  });

  /* HbVoicePlayer (HbVoicePlayer.tsx:22). <hb-voice-player duration="0:20" failed> */
  const secsOf = (s) => { const p = String(s || "0:00").split(":"); return (+p[0] || 0) * 60 + (+p[1] || 0); };
  const mmss = (n) => Math.floor(n / 60) + ":" + pad(Math.floor(n % 60));
  function voiceHtml(dur, failed) {
    const total = secsOf(dur);
    if (failed) return '<div class="voice"><button type="button" class="btn btn--acc btn--icon voice__btn" aria-label="Запись не открылась" title="Запись не открылась" disabled>' + ic("play") + '</button><div class="voice__b"><span class="progress" role="progressbar" aria-label="Ход воспроизведения" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="0" style="--hb-v: 0%"><i></i></span><span class="note voice__t">Запись не открылась</span></div></div>';
    return '<div class="voice" data-total="' + total + '"><button type="button" class="btn btn--acc btn--icon voice__btn" aria-label="Воспроизвести" title="Воспроизвести">' + ic("play") + '</button><div class="voice__b"><span class="progress" role="progressbar" aria-label="Ход воспроизведения" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="0" style="--hb-v: 0%"><i></i></span><span class="note voice__t">0:00 / ' + mmss(total) + "</span></div></div>";
  }
  def("hb-voice-player", (el) => voiceHtml(at(el, "duration", "0:20"), has(el, "failed")));
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".voice__btn");
    if (!b || b.disabled) return;
    const v = b.closest(".voice"), total = +v.getAttribute("data-total") || 1;
    const bar = v.querySelector(".progress"), txt = v.querySelector(".voice__t");
    const stop = () => { clearInterval(v.__t); v.__t = 0; b.setAttribute("aria-label", "Воспроизвести"); b.title = "Воспроизвести"; b.querySelector("use").setAttribute("href", "#i-play"); };
    if (v.__t) { stop(); return; }
    let cur = +bar.getAttribute("aria-valuenow") || 0;
    if (cur >= total) cur = 0;
    b.setAttribute("aria-label", "Пауза"); b.title = "Пауза"; b.querySelector("use").setAttribute("href", "#i-pause");
    v.__t = setInterval(() => {
      cur = Math.min(total, cur + 0.25);
      bar.setAttribute("aria-valuenow", String(Math.floor(cur)));
      bar.style.setProperty("--hb-v", (cur / total * 100).toFixed(1) + "%");
      txt.textContent = mmss(cur) + " / " + mmss(total);
      if (cur >= total) stop();
    }, 250);
  });

  /* HbLineChart (HbLineChart.tsx:25). <hb-line-chart label="Заявки по дням" name="Заявки" values="3,5,2" labels="01.12|02.12|03.12" [name2="Прошлое окно" values2="2,4,4"]>
     values2: вторая серия пунктиром (.lchart__s.is-2 кита, легенда i.is-2) */
  def("hb-line-chart", (el) => {
    const vals = at(el, "values").split(/[,\s]+/).filter(Boolean).map(Number);
    const vals2 = at(el, "values2").split(/[,\s]+/).filter(Boolean).map(Number), name2 = at(el, "name2", "Сравнение");
    const labs = words(at(el, "labels"));
    const W = window.innerWidth < 600 ? Math.max(260, window.innerWidth - 96) : 600, H = 220, L = 40, R = 8, T = 8, B = 24, ih = H - T - B;
    const top = Math.max(1, Math.max.apply(null, vals.concat(vals2, [0])));
    const step = Math.pow(10, Math.floor(Math.log10(Math.max(1, top / 4))));
    const max = Math.max(4, Math.ceil(top / 4 / step) * step * 4);
    const x = (i) => L + (vals.length > 1 ? i * (W - L - R) / (vals.length - 1) : (W - L - R) / 2);
    const y = (v) => T + ih * (1 - v / max);
    let g = "";
    for (let k = 0; k <= 4; k++) { const yy = T + ih * (1 - k / 4); g += '<g><line class="lchart__g" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '"/><text class="lchart__ax" x="' + (L - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + (max * k / 4).toLocaleString("ru-RU") + "</text></g>"; }
    const every = Math.max(1, Math.ceil(vals.length / Math.min(8, Math.floor(W / 64))));
    const lastI = vals.length - 1, xl = vals.map((v, i) => ((i % every === 0 && (lastI - i >= every || i === lastI)) || i === lastI) && labs[i] ? '<text class="lchart__ax" x="' + x(i).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(labs[i]) + "</text>" : "").join("");
    const d = vals.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join("");
    const d2 = vals2.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join("");
    const cw = vals.length > 1 ? (W - L - R) / (vals.length - 1) : W - L - R;
    const hits = vals.map((v, i) => '<rect class="lchart__hit" x="' + Math.max(L, x(i) - cw / 2).toFixed(1) + '" y="' + T + '" width="' + cw.toFixed(1) + '" height="' + ih + '" data-i="' + i + '"/>').join("");
    const name = at(el, "name", "Значение");
    return '<div class="lchart" role="figure" aria-label="' + esc(at(el, "label")) + '" data-name="' + esc(name) + '" data-vals="' + esc(vals.join(",")) + '" data-labs="' + esc(labs.join("|")) + '"' + (vals2.length ? ' data-name2="' + esc(name2) + '" data-vals2="' + esc(vals2.join(",")) + '"' : "") + '><p class="lchart__leg"><span><i></i>' + esc(name) + "</span>" + (vals2.length ? '<span><i class="is-2"></i>' + esc(name2) + "</span>" : "") + "</p>" +
      '<svg viewBox="0 0 ' + W + " " + H + '" aria-hidden="true">' + g + xl + '<path class="lchart__s" d="' + d + '"/>' + (vals2.length > 1 ? '<path class="lchart__s is-2" d="' + d2 + '"/>' : "") + (vals.length === 1 ? '<circle class="lchart__s" cx="' + x(0) + '" cy="' + y(vals[0]) + '" r="2"/>' : "") + hits + "</svg>" +
      '<div class="tip" role="presentation" hidden></div><div class="sr-only"><table><caption>' + esc(at(el, "label")) + '</caption><thead><tr><th scope="col"></th><th scope="col">' + esc(name) + "</th>" + (vals2.length ? '<th scope="col">' + esc(name2) + "</th>" : "") + "</tr></thead><tbody>" +
      vals.map((v, i) => '<tr><th scope="row">' + esc(labs[i] || "") + "</th><td>" + v + "</td>" + (vals2.length ? "<td>" + (vals2[i] == null ? "" : vals2[i]) + "</td>" : "") + "</tr>").join("") + "</tbody></table></div></div>";
  }, (root) => {
    const tip = root.querySelector(":scope > .tip"), vals = root.getAttribute("data-vals").split(","), labs = root.getAttribute("data-labs").split("|");
    root.addEventListener("mousemove", (e) => {
      const r = e.target.closest && e.target.closest(".lchart__hit");
      root.querySelectorAll(".lchart__hit.is-tip").forEach((x) => x.classList.remove("is-tip"));
      if (!r) { tip.hidden = true; return; }
      r.classList.add("is-tip");
      const i = +r.getAttribute("data-i");
      const v2 = (root.getAttribute("data-vals2") || "").split(",");
      tip.innerHTML = "<b>" + esc(labs[i] || "") + "</b><span>" + esc(root.getAttribute("data-name")) + ": " + esc(vals[i]) + "</span>" + (root.hasAttribute("data-vals2") && v2[i] ? "<span>" + esc(root.getAttribute("data-name2")) + ": " + esc(v2[i]) + "</span>" : "");
      tip.hidden = false;
      tip.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px) translate(-50%, calc(-100% - 8px))";
    });
    root.addEventListener("mouseleave", () => { tip.hidden = true; });
  });

  /* =====================================================================================
     НОВЫЕ КОМПОНЕНТЫ (Обзор, 12.12.2026): в ките нет плитки с мини-графиком, рейтинга полосами,
     полосы долей и кольца процента. Стили - kit-additions.css, раздел «НОВЫЕ КОМПОНЕНТЫ: графики Обзора».
     ===================================================================================== */
  const sparkPath = (vals, W, H, P) => {
    if (vals.length < 2) return { line: "", area: "" };
    const lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), span = hi - lo || 1;
    const pts = vals.map((v, i) => [(i * W / (vals.length - 1)).toFixed(1), (P + (H - 2 * P) * (1 - (v - lo) / span)).toFixed(1)]);
    const line = pts.map((p, i) => (i ? "L" : "M") + p[0] + " " + p[1]).join("");
    return { line: line, area: line + "L" + W + " " + H + "L0 " + H + "Z", last: pts[pts.length - 1] };
  };
  /* HbKpiGrid: <hb-kpi-grid cols="4|3|2">hb-kpi...</hb-kpi-grid> */
  def("hb-kpi-grid", (el, c) => { c.used.add("cols"); c.used.add("data-compact"); return '<div class="kpis kpis--' + esc(at(el, "cols", "4")) + '"' + (has(el, "data-compact") ? " data-compact" : "") + '>' + c.put(rest(el)) + "</div>"; });
  /* HbKpi: <hb-kpi label value [delta="+8%"] [trend="up|down|flat"] [good="up|down"] [note="к прошлой неделе"] [spark="1,2,3"] [ring="87"]
       [tone="warn|err"] [tip|meaning formula source] [open="id"|href]>
     delta окрашена по смыслу: рост хорош, если good="up" (по умолчанию); spark - мини-график за период; ring - процент полосой вместо графика */
  def("hb-kpi", (el, c) => {
    ["label", "value", "delta", "trend", "good", "note", "spark", "ring", "tone", "tip", "meaning", "formula", "source", "open", "href"].forEach((n) => c.used.add(n));
    const tr = at(el, "trend", /^[-−]/.test(at(el, "delta")) ? "down" : (/^[+]/.test(at(el, "delta")) ? "up" : "flat"));
    const good = at(el, "good", "up"), mood = tr === "flat" ? "flat" : (tr === good ? "good" : "bad");
    const d = at(el, "delta") ? '<span class="kpi__d kpi__d--' + mood + '">' + ic(tr === "up" ? "arrow-up" : tr === "down" ? "arrow-down" : "minus", "ic--16") + esc(at(el, "delta")) + "</span>" : "";
    const tipText = at(el, "tip") || [["Что это", at(el, "meaning")], ["Формула", at(el, "formula")], ["Источник", at(el, "source")]].filter((x) => x[1]).map((x) => x[0] + ": " + x[1]).join(". ");
    const vals = at(el, "spark").split(/[,\s]+/).filter(Boolean).map(Number);
    let art = "";
    if (at(el, "ring")) {
      const v = Math.max(0, Math.min(100, num(el, "ring", 0)));
      art = '<span class="progress" aria-hidden="true"><i style="--hb-v: ' + v + '%"></i></span>';
    } else if (vals.length > 1) {
      const p = sparkPath(vals, 120, 40, 4);
      art = '<svg class="kpi__spark" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true"><path class="kpi__area" d="' + p.area + '"/><path class="kpi__line" d="' + p.line + '"/></svg>';
      /* последняя точка это «сегодня» демо (14.12.2026): подписываем день максимума */
      { const m = vals.indexOf(Math.max.apply(null, vals)), d = new Date(2026, 11, 14 - (vals.length - 1 - m));
        art += '<small class="kpi__n kpi__peak">пик ' + ["вс", "пн", "вт", "ср", "чт", "пт", "сб"][d.getDay()] + ", " + d.getDate() + " " + ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"][d.getMonth()] + ": " + Number(vals[m]).toLocaleString("ru-RU") + "</small>"; }
    }
    const tn = at(el, "tone"), cls = "kpi" + (tn ? " kpi--" + tn : "") + (art && !at(el, "ring") ? "" : " kpi--bare");
    const body = '<span class="kpi__l">' + esc(at(el, "label")) + "</span>" + '<span class="kpi__m"><b class="kpi__v">' + esc(at(el, "value")) + "</b>" + d + "</span>" +
      (at(el, "note") ? '<small class="kpi__n">' + esc(at(el, "note")) + "</small>" : "") + art;
    const tipB = tipText ? tipHtml(tipText, "Подробнее: " + at(el, "label")) : "";
    if (at(el, "open")) return '<div class="' + cls + ' kpi--go" role="button" tabindex="0" data-open="' + esc(at(el, "open")) + '" data-hb-row>' + body + tipB + "</div>";
    if (at(el, "href")) return '<div class="' + cls + '"><a class="kpi__a" href="' + esc(at(el, "href")) + '">' + body + "</a>" + tipB + "</div>";
    return '<div class="' + cls + '">' + body + tipB + "</div>";
  });
  /* HbBarList: рейтинг полосами. <hb-bar-list label [name="Проектов" name2="На сайте"] [max="100"] [stack]>
       max - шкала от заданного числа (проценты, оценки из 100), иначе от самого большого значения; tone="warn|err" у строки - цвет по порогу
       <hb-option value="102" [value2="98"] [note="48%"] [open="id"] [data-roles]>ОАЭ</hb-option></hb-bar-list>
     value2 - вторая часть той же строки (на сайте из всех, партнёры при агентах), рисуется поверх светлым; строка с open открывает шторку */
  def("hb-bar-list", (el) => {
    const ops = kids(el, "hb-option"), sp = (x) => String(x || "0").replace(/^\d{4,}$/, (n) => n.replace(/\B(?=(\d{3})+$)/g, "\u00a0"));
    const v = (o, n) => parseFloat(String(o.getAttribute(n) || "0").replace(/\s/g, "").replace(",", ".")) || 0;
    const two = ops.some((o) => o.hasAttribute("value2")), stack = has(el, "stack");
    const max = num(el, "max", 0) || Math.max(1, ...ops.map((o) => stack ? v(o, "value") + v(o, "value2") : Math.max(v(o, "value"), v(o, "value2"))));
    const leg = at(el, "name") ? '<p class="barl__leg"><span><i></i>' + esc(at(el, "name")) + "</span>" + (two && at(el, "name2") ? '<span><i class="is-2"></i>' + esc(at(el, "name2")) + "</span>" : "") + "</p>" : "";
    const rows = ops.map((o) => {
      const a = v(o, "value"), b = v(o, "value2"), open = at(o, "open");
      const w1 = (stack ? a : a) / max * 100, w2 = (stack ? a + b : b) / max * 100;
      const barl = '<span class="barl__t">' + (two && !stack ? '<i style="--hb-v: ' + w1.toFixed(1) + '%"></i><i class="is-2" style="--hb-v: ' + w2.toFixed(1) + '%"></i>' : two ? '<i class="is-2" style="--hb-v: ' + w2.toFixed(1) + '%"></i><i style="--hb-v: ' + w1.toFixed(1) + '%"></i>' : '<i style="--hb-v: ' + w1.toFixed(1) + '%"></i>') + "</span>";
      const val = esc(sp(o.getAttribute("value"))) + (two ? '<span class="barl__v2"> · ' + esc(o.getAttribute("value2") || "0") + "</span>" : "");
      const title = esc(o.textContent.trim()) + ": " + (at(el, "name") ? esc(at(el, "name")).toLowerCase() + " " : "") + esc(o.getAttribute("value") || "0") + (two ? ", " + esc(at(el, "name2", "второе")).toLowerCase() + " " + esc(o.getAttribute("value2") || "0") : "");
      const tn = at(o, "tone") ? " barl__r--" + esc(at(o, "tone")) : "";
      return "<li" + (open ? ' class="barl__r barl__r--go' + tn + '" role="button" tabindex="0" data-open="' + esc(open) + '" data-hb-row' : ' class="barl__r' + tn + '"') + ' title="' + title + '"' + roleAttrs(o) + '><span class="barl__l">' + esc(o.textContent.trim()) + "</span>" + barl + '<b class="barl__v">' + val + "</b>" + (o.hasAttribute("note") ? '<small class="barl__s">' + esc(o.getAttribute("note")) + "</small>" : "") + "</li>";
    }).join("");
    return '<div class="barl' + (ops.some((o) => o.hasAttribute("note")) ? " barl--share" : "") + (ops.some((o) => at(o, "note").length > 6) ? " barl--long" : "") + (two ? " barl--two" : "") + '">' + leg + '<ul aria-label="' + esc(at(el, "label")) + '">' + rows + "</ul></div>";
  });
  /* HbShareBar: полоса долей с легендой. <hb-share-bar label [total="214"]><hb-option value="97" [tone="1|2|3|4|ok|warn|err|muted"] [note]>От агентов</hb-option></hb-share-bar>
     доля = value / сумма (или total); легенда под полосой: цвет, подпись, число, процент */
  def("hb-share-bar", (el) => {
    const ops = kids(el, "hb-option"), v = (o) => parseFloat(String(o.getAttribute("value") || "0").replace(/\s/g, "")) || 0;
    const sum = num(el, "total", 0) || ops.reduce((s, o) => s + v(o), 0) || 1;
    const tone = (o, i) => at(o, "tone", String(i + 1));
    const segs = ops.map((o, i) => { const p = v(o) / sum * 100; return p > 0 ? '<i class="shbar__s shbar__s--' + esc(tone(o, i)) + '" style="--hb-g: ' + p.toFixed(2) + '" title="' + esc(o.textContent.trim()) + ": " + esc(o.getAttribute("value")) + " (" + Math.round(p) + '%)"></i>' : ""; }).join("");
    const leg = ops.map((o, i) => '<li' + roleAttrs(o) + '><i class="shbar__k shbar__k--' + esc(tone(o, i)) + '"></i><span class="shbar__l">' + esc(o.textContent.trim()) + '</span><b>' + esc(o.getAttribute("value") || "0") + "</b><small>" + (o.hasAttribute("note") ? esc(o.getAttribute("note")) : Math.round(v(o) / sum * 100) + "%") + "</small></li>").join("");
    return '<div class="shbar" role="figure" aria-label="' + esc(at(el, "label")) + '"><div class="shbar__bar">' + segs + '</div><ul class="shbar__leg">' + leg + "</ul></div>";
  });

  /* =====================================================================================
     КОМПОНЕНТЫ, вынесенные из кабинетов
     ===================================================================================== */

  /* HbAppTree (вынос AdminAppTree.tsx:96 + TransferTreeView, стили .zk-* из hb-kab-ag-zayavki.css).
     <hb-app-tree label>
       <hb-node kind="request" number="HB-10482" po="PO-10482" status="in-work" name="Андрей Морозов" client-href="#" phone date meta="Sourcer: ...|Источник: ..." open="id-шторки" collapsed>
         <button slot="actions" class="btn btn--s">...</button>
         <hb-node kind="country" title="Country Selection" number po status subtitle="ОАЭ" partner="Имя партнёра" date open>
           <hb-node kind="project" ...></hb-node>
         </hb-node>
       </hb-node>
     </hb-app-tree>
     kind: request (file-text), country (globe), project (building), cold (snowflake). status - ключ статуса заявки или текст + tone.
     Ещё: sourcer, sourcer-href, sourcer-company (подпись Sourcer у родителя); client-roles, sourcer-roles, partner-roles (роли на частях);
     foreign="58210" foreign-href="#card-req" - серая строка «Уже в работе по Request 58210» без бейджа и партнёра. */
  const KIND = { request: ["file-text", "Заявка клиента"], country: ["globe", "Country Selection"], project: ["building", "Project"], cold: ["snowflake", "Холодный контакт"] };
  const nodeBadge = (n) => { const s = at(n, "status"); if (!s) return ""; return STATUS[s] ? badgeHtml("", s) : badgeHtml(s, at(n, "tone", "inWork")); };
  const chev = (open, cls) => '<button type="button" class="btn btn--icon btn--quiet btn--s ' + cls + '" aria-expanded="' + (open ? "true" : "false") + '" aria-label="' + (open ? "Свернуть" : "Развернуть") + '">' + ic(open ? "chevron-down" : "chevron-right", "ic--16") + "</button>";
  const more = (n) => (has(n, "no-open") ? "" : '<button type="button" class="btn btn--s"' + (at(n, "open") ? ' data-open="' + esc(at(n, "open")) + '"' : "") + ">" + ic("arrow-right") + "<span>Подробнее</span></button>");
  const metaSpan = (icon, text) => "<span>" + ic(icon, "ic--16") + "<span>" + text + "</span></span>";
  /* Роли на частях узла: client-roles (имя ссылкой; остальным текстом), sourcer-roles (Sourcer и компания), partner-roles (блок партнёра) */
  const rolesOf = (n, a) => (at(n, a) ? ' data-roles="' + esc(at(n, a)) + '"' : "");
  function clientName(n) {
    const name = esc(at(n, "name"));
    if (!at(n, "client-href")) return name;
    const own = /^25-zayavki-card-client\.html$/.test(at(n, "client-href")) ? ' data-card="$.client"' : ""; /* имя ведёт в карточку клиента этой заявки */
    const link = '<a class="admapp__ref" href="' + esc(at(n, "client-href")) + '"' + own + rolesOf(n, "client-roles") + ">" + name + "</a>";
    return at(n, "client-roles") ? link + '<span data-hb-except="' + esc(at(n, "client-roles")) + '">' + name + "</span>" : link;
  }
  function sourcerLine(n) {
    if (!at(n, "sourcer")) return "";
    const who = at(n, "sourcer-href") ? '<a class="admapp__ref" href="' + esc(at(n, "sourcer-href")) + (at(n, "sourcer-href") === "37-agenty-list.html" ? "?agent=" + encodeURIComponent(at(n, "sourcer")) : "") + '">'  + esc(at(n, "sourcer")) + "</a>" : esc(at(n, "sourcer"));
    return '<p class="zk-hm"' + rolesOf(n, "sourcer-roles") + '><span><span class="note">Sourcer:</span> ' + who + "</span>" + (at(n, "sourcer-company") ? '<span><span class="note">Sourcer Company:</span> ' + esc(at(n, "sourcer-company")) + "</span>" : "") + "</p>";
  }
  function partnerCell(n) {
    const r = rolesOf(n, "partner-roles");
    const who = at(n, "partner") ? ["Локальный партнёр", esc(at(n, "partner"))] : at(n, "manager") ? ["Менеджер партнёра", esc(at(n, "manager"))] : null;
    return who ? '<span class="note"' + r + ">" + who[0] + "</span><span" + r + ">" + who[1] + "</span>"
      : '<span class="note"' + r + '>Локальный партнёр</span><span class="zk-warn"' + r + ">" + ic("triangle-alert", "ic--16") + "<span>Не назначен</span></span>";
  }
  /* foreign="58210": серая строка «Уже в работе по Request 58210», без бейджа и партнёра, в счёт не идёт */
  function foreignRow(n, k, c) {
    const fCard = at(n, "foreign-card"); /* foreign-card="req:58044": ссылка открывает карточку этой заявки (data-card, обработчик в mock.js) */
    const href = fCard ? "22-zayavki-card-request.html?card=" + fCard : at(n, "foreign-href");
    const ref = esc(at(n, "foreign"));
    const link = href ? '<a class="zk-lnk" href="' + esc(href) + '"' + (fCard ? ' data-card="' + esc(fCard) + '"' : href.charAt(0) === "#" && href.length > 1 ? ' data-open="' + esc(href.slice(1)) + '"' : "") + ">" + ref + "</a>" : ref;
    return '<div class="zk-hi"' + roleAttrs(n) + '><div class="zk-hr zk-hr--foreign"><div class="zk-hcell"><b class="zk-cn"></b><i class="zk-ar"></i><span class="zk-tile' + (k[0] === "building" ? " zk-tile--b" : "") + '">' + ic(at(n, "icon", k[0])) + "</span><div>" +
      '<div class="zk-hh"><span>' + esc(at(n, "title", k[1])) + "</span></div>" + (at(n, "subtitle") ? '<p class="zk-hn">' + esc(at(n, "subtitle")) + "</p>" : "") +
      '<p class="zk-hm"><span>' + ic("history", "ic--16") + "<span>Уже в работе по заявке " + link + "</span></span>" + (at(n, "date") ? metaSpan("calendar", esc(at(n, "date"))) : "") + "</p></div></div>" +
      '<div class="zk-hs"></div><div class="zk-hg"></div><div class="zk-hb">' + c.put(slot(n, "actions")) + "</div></div></div>";
  }
  function branches(nodes, inner, c) {
    return '<div class="zk-hc' + (inner ? " zk-hc--in" : "") + '">' + nodes.map((n) => {
      const sub = kids(n, "hb-node"), open = !has(n, "collapsed"), k = KIND[at(n, "kind", inner ? "project" : "country")] || KIND.country;
      if (n.hasAttribute("foreign")) return foreignRow(n, k, c);
      const acts = slot(n, "actions");
      const hm = [at(n, "po") ? metaSpan("tag", '<span class="admapp__po" title="Platform Opportunity ID">' + esc(at(n, "po")) + "</span>") : "", at(n, "date") ? metaSpan("calendar", esc(at(n, "date"))) : ""].filter(Boolean).join("");
      return '<div class="zk-hi"' + roleAttrs(n) + '><div class="zk-hr' + (sub.length && open ? " zk-hr--k" : "") + '"><div class="zk-hcell"><b class="zk-cn"></b><i class="zk-ar"></i><span class="zk-tile' + (k[0] === "building" ? " zk-tile--b" : "") + '">' + ic(at(n, "icon", k[0])) + "</span><div>" +
        '<div class="zk-hh"><span>' + esc(at(n, "title", k[1])) + (at(n, "number") ? ' · <span class="zk-nw">' + esc(at(n, "number")) + "</span>" : "") + "</span></div>" +
        (at(n, "subtitle") ? '<p class="zk-hn">' + esc(at(n, "subtitle")) + "</p>" : "") + (hm ? '<p class="zk-hm">' + hm + "</p>" : "") + "</div>" + (sub.length ? chev(open, "zk-rc") : "") + "</div>" +
        '<div class="zk-hs">' + nodeBadge(n) + "</div>" +
        '<div class="zk-hg">' + partnerCell(n) + "</div>" +
        '<div class="zk-hb">' + more(n) + c.put(acts) + "</div></div>" + (sub.length ? branches(sub, true, c).replace('<div class="zk-hc', '<div' + (open ? "" : " hidden") + ' class="zk-hc') : "") + "</div>";
    }).join("") + "</div>";
  }
  def("hb-app-tree", (el, c) => {
    const roots = kids(el, "hb-node");
    return '<div class="zk-page"><div class="stack">' + roots.map((n) => {
      const sub = kids(n, "hb-node"), open = !has(n, "collapsed"), k = KIND[at(n, "kind", "request")] || KIND.request;
      const acts = slot(n, "actions");
      const name = clientName(n);
      /* корень-страна (Country Selection без Request): партнёр строкой под мета */
      const rootPartner = at(n, "partner") && at(n, "kind") !== "request" ? '<p class="zk-hm"><span' + rolesOf(n, "partner-roles") + '><span class="note">Локальный партнёр:</span> ' + esc(at(n, "partner")) + "</span></p>" : "";
      const hm = [at(n, "phone") ? metaSpan("phone", esc(at(n, "phone"))) : "", at(n, "date") ? metaSpan("calendar", esc(at(n, "date"))) : "", at(n, "po") ? metaSpan("tag", '<span class="admapp__po" title="Platform Opportunity ID">' + esc(at(n, "po")) + "</span>") : ""].filter(Boolean).join("");
      const meta = words(at(n, "meta"));
      return '<div class="zk-tree"' + roleAttrs(n) + '><div class="zk-h"><section class="zk-hp"><span class="zk-tile">' + ic(at(n, "icon", k[0])) + "</span><div>" +
        '<div class="zk-hh"><span>' + esc(at(n, "title", k[1])) + (at(n, "number") ? ' · <span class="zk-nw">' + esc(at(n, "number")) + "</span>" : "") + "</span>" + nodeBadge(n) + (at(n, "mode") ? badgeHtml(at(n, "mode"), "neutral") : "") + "</div>" +
        (at(n, "name") ? '<p class="zk-hn">' + name + "</p>" : "") + (hm ? '<p class="zk-hm">' + hm + "</p>" : "") + sourcerLine(n) + rootPartner + (meta.length ? '<p class="zk-hm">' + meta.map((m) => "<span>" + esc(m) + "</span>").join("") + "</p>" : "") + "</div>" +
        '<div class="zk-hb">' + more(n) + c.put(acts) + "</div>" + (sub.length ? chev(open, "zk-chev") : "") + "</section>" +
        (sub.length ? branches(sub, false, c).replace('<div class="zk-hc', '<div' + (open ? "" : " hidden") + ' class="zk-hc') : "") + "</div></div>";
    }).join("") + "</div></div>";
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".zk-chev, .zk-rc");
    if (!b) return;
    const box = b.classList.contains("zk-chev") ? b.closest(".zk-h") : b.closest(".zk-hi");
    const kidsBox = box && box.querySelector(":scope > .zk-hc");
    if (!kidsBox) return;
    const open = kidsBox.hidden;
    kidsBox.hidden = !open;
    b.setAttribute("aria-expanded", open ? "true" : "false");
    b.setAttribute("aria-label", open ? "Свернуть" : "Развернуть");
    b.querySelector("use").setAttribute("href", open ? "#i-chevron-down" : "#i-chevron-right");
    if (b.classList.contains("zk-rc")) b.closest(".zk-hr").classList.toggle("zk-hr--k", open);
  });

  /* HbThread (вынос partner/chat/ChatView.tsx:170 + ChatAttachments.tsx:176 на разметке чата карточки клоузера .cc-chat.agm,
     вкладки - HbTabs, строка ввода - HbMessageComposer).
     <hb-thread label="Общение">
       <hb-tab key="client" label="С клиентом" count="2" title="Андрей Морозов" subtitle="WhatsApp · +971 ..." selected readonly="Почему писать нельзя" voice attach>
         <hb-msg from="in|me|bot|staff" who="Андрей Морозов" time="10:15" day="Сегодня" [reactions="👍 2 mine|❤ 1"]>Текст <hb-attach kind="image|file|voice" name duration transcript src></hb-attach></hb-msg>
       </hb-tab>
     </hb-thread>   (без вкладок: hb-msg прямо внутри hb-thread, атрибуты title/subtitle/readonly - у hb-thread) */
  function attachHtml(a) {
    const kind = at(a, "kind", "file"), name = at(a, "name", "Файл");
    if (kind === "image") return at(a, "src")
      ? '<button type="button" title="' + esc(name) + '" style="display:block;max-width:100%;padding:0;border:0;background:none;cursor:zoom-in"><img src="' + esc(at(a, "src")) + '" alt="' + esc(name) + '" style="display:block;max-width:100%;max-height:240px;border-radius:8px"></button>'
      : '<span class="row--gap"><span class="thumb">' + ic("image") + '</span><span class="note">' + esc(name) + "</span></span>";
    if (kind === "voice") return '<div class="voicemsg">' + voiceHtml(at(a, "duration", "0:20")) + (at(a, "transcript") ? '<p class="voicemsg__t" aria-label="Расшифровка">' + esc(at(a, "transcript")) + "</p>" : '<span class="note voicemsg__s">Расшифровка недоступна</span>') + "</div>";
    return '<span><button type="button" class="btn btn--s">' + ic("paperclip", "ic--16") + esc(name) + "</button></span>";
  }
  const FROM = { me: " bub--me", bot: " bub--bot", staff: " bub--staff", in: "" };
  /* Реакции (HbReactions, hb-kab-reactions.css): <hb-msg reactions="👍 2 mine|❤ 1">, кнопка «Поставить реакцию» на углу пузыря,
     если у hb-thread или его hb-tab стоит react (в WhatsApp и Telegram реакций нет, ставить их можно только в чате кабинета) */
  const QUICK = ["\u{1F44D}", "\u2764", "\u{1F525}", "\u{1F601}", "\u{1F389}", "\u{1F64F}"];
  const rxPill = (e, n, mine) => '<button type="button" class="rx__pill' + (mine ? " is-mine" : "") + '" aria-pressed="' + (mine ? "true" : "false") + '" data-rx="' + esc(e) + '" title="' + (mine ? "Вы" : "Клиент") + '" aria-label="Реакция ' + esc(e) + ", " + n + ": " + (mine ? "Вы" : "Клиент") + '"><span aria-hidden="true">' + esc(e) + '</span><span class="rx__n" aria-hidden="true">' + n + "</span></button>";
  function rxHtml(m, live) {
    const pills = words(at(m, "reactions")).map((r) => { const p = r.trim().split(/\s+/); return rxPill(p[0], Number(p[1] || 1), p[2] === "mine"); }).join("");
    const add = live ? '<div class="rx__add">' + menuHtml({ iconOnly: true, icon: "plus", label: "Поставить реакцию", grid: true, cols: 7, items: QUICK.map((e) => ({ html: esc(e), glyphOnly: true, react: e, aria: "Реакция " + e })) }) + "</div>" : "";
    return (pills ? '<div class="rx__pills">' + pills + "</div>" : "") + add;
  }
  /* поставить или снять свою реакцию: одна своя на сообщение */
  function rxToggle(bub, e) {
    let box = bub.querySelector(":scope > .rx__pills");
    if (!box) { bub.insertAdjacentHTML("beforeend", '<div class="rx__pills"></div>'); box = bub.querySelector(":scope > .rx__pills"); }
    const mine = box.querySelector(".is-mine"), same = mine && mine.getAttribute("data-rx") === e;
    const set = (p, n, isMine) => { if (n <= 0) { p.remove(); return; } p.outerHTML = rxPill(p.getAttribute("data-rx"), n, isMine); };
    if (mine) set(mine, Number(mine.querySelector(".rx__n").textContent) - 1, false);
    if (!same) {
      const p = Array.from(box.children).find((x) => x.getAttribute("data-rx") === e);
      if (p) set(p, Number(p.querySelector(".rx__n").textContent) + 1, true); else box.insertAdjacentHTML("beforeend", rxPill(e, 1, true));
    }
    if (!box.children.length) box.remove();
  }
  document.addEventListener("click", (ev) => {
    const t = ev.target.closest && ev.target.closest("[data-react], .rx__pill[data-rx]");
    if (!t) return;
    const bub = t.closest(".bub");
    if (t.hasAttribute("data-react")) { const l = t.closest("[popover]"); if (l && l.hidePopover) l.hidePopover(); }
    rxToggle(bub, t.getAttribute("data-react") || t.getAttribute("data-rx"));
  });
  function bubbles(msgs, live) {
    let day = null;
    const it = msgs.map((m) => ({ m: m, from: at(m, "from", "in"), who: at(m, "who"), day: at(m, "day") }));
    it.forEach((x) => { x.sep = !!x.day && x.day !== day; if (x.day) day = x.day; });
    it.forEach((x, i) => {
      const p = it[i - 1], n = it[i + 1];
      x.first = !p || x.sep || p.from !== x.from || p.who !== x.who;
      x.last = !n || n.sep || n.from !== x.from || n.who !== x.who;
    });
    return it.map((x) => {
      const att = kids(x.m, "hb-attach");
      const text = Array.from(x.m.childNodes).filter((n) => !(n.nodeType === 1 && n.localName === "hb-attach")).map((n) => n.textContent).join("").trim();
      return (x.sep ? '<p class="thread__d">' + esc(x.day) + "</p>" : "") +
        '<div class="bub' + (FROM[x.from] || "") + (x.first ? "" : " bub--c") + (x.last ? " bub--last" : "") + '"' + dataRest(x.m) + '>' + (x.first && x.from !== "me" && x.who ? '<p class="bub__who">' + esc(x.who) + "</p>" : "") +
        (text ? '<div class="md"><p>' + esc(text) + "</p></div>" : "") + (att.length ? '<div class="stack">' + att.map(attachHtml).join("") + "</div>" : "") +
        '<div class="bub__f"><time>' + esc(at(x.m, "time")) + "</time></div>" + rxHtml(x.m, live) + "</div>";
    }).join("");
  }
  function chatHtml(src, label) {
    const msgs = kids(src, "hb-msg");
    const ro = at(src, "readonly");
    const feed = msgs.length ? bubbles(msgs, has(src, "react") && !src.hasAttribute("readonly")) : emptyHtml({ icon: "message-circle", art: "messages", title: at(src, "empty", "Сообщений пока нет"), compact: true });
    return '<div class="cc-chat agm">' + (at(src, "title") ? '<div class="dh">' + avatarHtml(at(src, "title"), "d", at(src, "avatar-glyph")) + "<div><b>" + esc(at(src, "title")) + "</b>" + (at(src, "subtitle") ? "<span>" + esc(at(src, "subtitle")) + "</span>" : "") + "</div></div>" : "") +
      '<div class="thread" role="log" aria-label="Переписка: ' + esc(at(src, "title", label)) + '">' + feed + "</div>" +
      (src.hasAttribute("readonly") ? '<p class="note">' + esc(ro || "Писать в эту переписку нельзя.") + "</p>" : composerHtml({ attach: !has(src, "no-attach"), voice: !has(src, "no-voice"), placeholder: at(src, "placeholder") })) + "</div>";
  }
  def("hb-thread", (el) => {
    const tabs = kids(el, "hb-tab");
    const label = at(el, "label", "Переписка");
    if (!tabs.length) return '<div class="stack stack--s">' + chatHtml(el, label) + "</div>";
    const td = tabs.map((t) => { const d = tabData(t); d.panel = uid("thp"); d.id = d.panel + "-t"; return d; });
    if (!td.some((t) => t.on)) td[0].on = true;
    return '<div class="stack stack--s"><div class="tabs__list" role="tablist" aria-label="' + esc(label) + '">' + td.map((t) => tabBtn(t)).join("") + "</div>" +
      tabs.map((t, i) => '<div id="' + td[i].panel + '" role="tabpanel" aria-labelledby="' + td[i].id + '"' + (td[i].on ? "" : " hidden") + ">" + chatHtml(t, td[i].label) + "</div>").join("") + "</div>";
  }, (root) => {
    root.querySelectorAll(".thread").forEach((th) => { th.scrollTop = th.scrollHeight; });
    root.addEventListener("hb-send", (e) => {
      const chat = e.target.closest(".cc-chat"), th = chat.querySelector(".thread");
      const now = new Date(), time = pad(now.getHours()) + ":" + pad(now.getMinutes());
      const lastB = th.querySelector(".bub:last-of-type");
      const cont = lastB && lastB.classList.contains("bub--me");
      if (cont) lastB.classList.remove("bub--last");
      const em = th.querySelector(":scope > .empty"); if (em) em.remove();
      const body = e.detail.voice ? '<div class="stack"><div class="voicemsg">' + voiceHtml(mmss(e.detail.seconds)) + '<span class="note voicemsg__s" role="status"><span class="spinner spinner--s" aria-hidden="true"></span> Расшифровываю...</span></div></div>'
        : (e.detail.text ? '<div class="md"><p>' + esc(e.detail.text) + "</p></div>" : "") + (e.detail.files && e.detail.files.length ? '<div class="stack">' + e.detail.files.map((f) => '<span><button type="button" class="btn btn--s">' + ic("paperclip", "ic--16") + esc(f) + "</button></span>").join("") + "</div>" : "");
      th.insertAdjacentHTML("beforeend", '<div class="bub bub--me' + (cont ? " bub--c" : "") + ' bub--last">' + body + '<div class="bub__f"><time>' + time + "</time></div></div>");
      th.scrollTop = th.scrollHeight;
    });
  });

  /* HbBoard (parts.tsx:1130), только просмотр: попытка сдвинуть карточку показывает отказ.
     <hb-board label="Доска заявок" why="Статус меняется в карточке «Подробнее»"><hb-column label count sys><hb-card open="id">разметка</hb-card></hb-column></hb-board> */
  def("hb-board", (el, c) => {
    const why = at(el, "why", "Статус меняется в карточке «Подробнее», доска только показывает");
    const cols = kids(el, "hb-column").map((col) => {
      const cards = kids(col, "hb-card");
      return '<div class="board__col' + (has(col, "sys") ? " board__col--sys" : "") + '"' + dataRest(col) + '><p class="board__h"><span>' + esc(at(col, "label")) + '</span><span class="badge badge--n badge--muted">' + esc(at(col, "count", String(cards.length))) + "</span></p>" +
        (cards.length ? cards.map((k) => '<article class="panel panel--s"' + (at(k, "open") ? ' data-open="' + esc(at(k, "open")) + '" data-hb-row tabindex="0"' : "") + roleAttrs(k) + ">" + c.put(Array.from(k.childNodes)) + "</article>").join("") : '<p class="note">' + esc(at(col, "empty", "Пусто")) + "</p>") + "</div>";
    }).join("");
    return '<div class="stack stack--s"><div class="notice notice--err" role="alert" hidden>' + ic("circle-alert") + "<p>" + esc(why) + '</p><div class="notice__act"><button type="button" class="btn btn--icon btn--quiet btn--round x" aria-label="Закрыть" data-hb-hide>' + ic("x") + "</button></div></div>" +
      '<div class="board" data-move="no" data-why="' + esc(why) + '" role="region" aria-label="' + esc(at(el, "label", "Доска")) + '" tabindex="0">' + cols + "</div></div>";
  }, (root) => {
    const note = root.querySelector(".notice"), board = root.querySelector(".board");
    let start = null;
    board.addEventListener("pointerdown", (e) => { if (e.target.closest(".panel--s") && !e.target.closest("a,button")) start = [e.clientX, e.clientY]; });
    board.addEventListener("pointermove", (e) => { if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) >= 8) { note.hidden = false; start = null; } });
    document.addEventListener("pointerup", () => { start = null; });
    note.querySelector("[data-hb-hide]").addEventListener("click", () => { note.hidden = true; });
  });

  /* HbReportDialog (вынос MediaReportDialog.tsx:28 + ColdReportDialog): окно отчёта.
     <hb-report-dialog id title="Отчёт: холодная база" export="Выгрузить показатели" export-roles="admin rpo" preset="last30">
       фильтры отчёта (hb-select ...), <hb-stat-strip>, <hb-kv heading="По статусам">, <hb-line-chart heading="Динамика">, <hb-notice>
     </hb-report-dialog>  Открыть: кнопка data-open="id". */
  def("hb-report-dialog", (el, c) => {
    c.used.add("id");
    const id = at(el, "id") || uid("report");
    const parts = rest(el).map((n) => {
      const hk = n.nodeType === 1 ? (n.hasAttribute("heading") ? "heading" : n.hasAttribute("data-hb-heading") ? "data-hb-heading" : "") : "";
      if (hk) {
        const hid = uid("rh"), h = n.getAttribute(hk); n.removeAttribute(hk);
        return '<section aria-labelledby="' + hid + '"><h3 id="' + hid + '">' + esc(h) + "</h3>" + c.put(n) + "</section>";
      }
      return c.put(n);
    }).join("");
    const exp = at(el, "export") ? '<button type="button" class="btn"' + (at(el, "export-roles") ? ' data-roles="' + esc(at(el, "export-roles")) + '"' : "") + (at(el, "export-view") ? ' data-view="' + esc(at(el, "export-view")) + '"' : "") + ">" + ic("download") + esc(at(el, "export")) + "</button>" : "";
    const period = has(el, "no-period") ? "" : '<hb-date-range label="Период" preset="' + esc(at(el, "preset", "last30")) + '"></hb-date-range>';
    return modalHtml({ id: id, title: at(el, "title", "Отчёт"), size: at(el, "size", "m"), body: '<div class="stack stack--s">' + period + parts + "</div>", foot: has(el, "close") ? exp + '<button type="button" class="btn" data-hb-close>Закрыть</button>' : exp || null }); /* КН-14 (12.12.2026): без «Закрыть» внизу, закрытие крестиком и фоном */
  });

  /* =====================================================================================
     КАРТОЧКА «ПОДРОБНЕЕ» набором блоков (вынос TransferDetailPage, CardClose, CloseRequestControl)
     ===================================================================================== */
  /* Шапка карточки + факты: <hb-card-head eyebrow="Country Selection" title="HB-10483 · ОАЭ"><hb-badge slot="badges">..</hb-badge> <button slot="actions">..</button> <hb-notice slot="notice"> <hb-fact label full>..</hb-fact></hb-card-head> */
  def("hb-card-head", (el, c) => {
    const badges = slot(el, "badges"), acts = slot(el, "actions"), note = slot(el, "notice");
    const facts = kids(el, "hb-fact");
    return '<div class="zk-page"><section class="panel"><div class="zk-row">' + (has(el, "bare") ? "<div></div>" : "<div>" + (at(el, "eyebrow") ? '<p class="eyebrow">' + esc(at(el, "eyebrow")) + "</p>" : "") + '<h2 class="h3">' + esc(at(el, "title")) + "</h2></div>") +
      '<div class="tbar__end zk-row">' + c.put(badges) + c.put(acts) + "</div></div>" + c.put(note) + (facts.length ? factsHtml(el, c, true) : "") + "</section></div>";
  });

  /* Блок статуса с причиной (вынос CardClose + CloseRequestControl; план этап 1 п.1: причина обязательна, при «Потеряна» - из списка, комментарий необязателен).
     <hb-status-block id status="in-work" reason="..." comment="..." lost="lost" reasons="Не выходит на связь|Купил у другого|...">
       <hb-option value="new">Новая</hb-option> ... (список статусов; по умолчанию статусы заявки)
     </hb-status-block> */
  def("hb-status-block", (el, c) => {
    c.used.add("id");
    const id = at(el, "id") || uid("stb");
    let opts = options(el);
    if (!opts.length) opts = ["new", "qualification", "in-work", "showing", "booking", "deal", "paused", "lost"].map((k) => ({ value: k, text: STATUS[k][0], html: STATUS[k][0] }));
    const cur = at(el, "status", "in-work"), lost = at(el, "lost", "lost");
    const reasons = words(at(el, "reasons", "Не выходит на связь|Купил у другого агентства|Бюджет не подходит|Отложил покупку|Дубль заявки|Другая причина"));
    const kv = [["Причина", at(el, "reason")], ["Комментарий", at(el, "comment")], ["Изменил", at(el, "by")]].filter((x) => x[1]).map((x) => "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>").join("");
    const body = '<div class="stack">' +
      fieldHtml({ id: id + "-st", label: "Новый статус", labelId: id + "-st-l", required: true, control: selectHtml({ id: id + "-st", labelId: id + "-st-l", search: false, options: opts.map((o) => Object.assign({}, o, { selected: o.value === cur })) }) }) +
      '<div data-lost-only hidden>' + fieldHtml({ id: id + "-lr", label: "Причина потери", required: true, control: chipsHtml({ options: reasons.map((r) => ({ value: r, text: r, html: esc(r) })), aria: "Причина потери", grid: true, columns: 2, none: true }) }) + "</div>" +
      '<div data-lost-not>' + fieldHtml({ id: id + "-r", label: "Причина смены статуса", required: true, control: '<textarea class="textarea" id="' + id + '-r" rows="2" aria-required="true"></textarea>' }) + "</div>" +
      fieldHtml({ id: id + "-c", label: "Комментарий", hint: "Необязательно. Уходит в «Заметки», «Историю» и ленту заявки Bitrix24.", control: '<textarea class="textarea" id="' + id + '-c" rows="2"></textarea>' }) +
      '<p class="note">Локальный партнёр получит уведомление «Housebook изменил статус заявки».</p></div>';
    const curOpt = opts.find((o) => o.value === cur);
    const badge = STATUS[cur] ? badgeHtml("", cur) : badgeHtml(curOpt ? curOpt.text : cur, "inWork");
    return '<section class="panel" aria-labelledby="' + id + '-h" data-lost="' + esc(lost) + '"><div class="sec__head sec__head--row"><h2 class="h4" id="' + id + '-h">Статус</h2>' +
      '<button type="button" class="btn btn--s" data-open="' + id + '-dlg"' + (at(el, "data-roles") ? ' data-roles="' + esc(at(el, "data-roles")) + '"' : "") + (at(el, "data-view") ? ' data-view="' + esc(at(el, "data-view")) + '"' : "") + ">" + ic("pencil") + "<span>Сменить статус</span></button></div>" +
      '<div class="row--gap" data-hb-badge>' + badge + "</div>" + (kv ? '<dl class="kv" data-hb-kv>' + kv + "</dl>" : '<dl class="kv" data-hb-kv hidden></dl>') + "</section>" +
      modalHtml({ id: id + "-dlg", title: "Сменить статус", stack: true, body: body, foot: '<button type="button" class="btn" data-hb-close>Отмена</button><button type="submit" class="btn btn--acc">Сохранить</button>' });
  }, (root, nodes) => {
    const dlg = nodes.find((n) => n.nodeType === 1 && n.localName === "dialog");
    if (!dlg) return;
    root.removeAttribute("data-roles"); root.removeAttribute("data-view");
    const cs = dlg.querySelector(".cs"), lostVal = root.getAttribute("data-lost") || "lost";
    const sync = () => { const isLost = csValue(cs) === lostVal; dlg.querySelector("[data-lost-only]").hidden = !isLost; dlg.querySelector("[data-lost-not]").hidden = isLost; };
    cs.addEventListener("hb-change", sync); sync();
    /* причина обязательна: без неё окно не закрывается, поле краснеет (как field.is-err в ките) */
    const fieldErr = (box, msg) => {
      const f = box.querySelector(".field"); if (!f) return;
      const old = f.querySelector(".field__err"); if (old) old.remove();
      f.classList.toggle("is-err", !!msg);
      if (msg) f.insertAdjacentHTML("beforeend", '<p class="field__err" role="alert">' + ic("circle-alert") + esc(msg) + "</p>");
    };
    dlg.addEventListener("submit", (e) => {
      const isLost = csValue(cs) === lostVal;
      const box = dlg.querySelector(isLost ? "[data-lost-only]" : "[data-lost-not]");
      const ok = isLost ? !!box.querySelector('.pill[aria-pressed="true"]') : box.querySelector("textarea").value.trim() !== "";
      fieldErr(dlg.querySelector("[data-lost-only]"), ""); fieldErr(dlg.querySelector("[data-lost-not]"), "");
      if (!ok) { e.preventDefault(); e.stopPropagation(); fieldErr(box, isLost ? "Выберите причину потери" : "Укажите причину смены статуса"); }
    }, true);
    dlg.addEventListener("hb-submit", () => {
      const v = csValue(cs), li = cs.querySelector('.cs__opt[aria-selected="true"]');
      root.querySelector("[data-hb-badge]").innerHTML = STATUS[v] ? badgeHtml("", v) : badgeHtml(li ? li.textContent.trim() : v, "inWork");
      const lr = dlg.querySelector('[data-lost-only] .pill[aria-pressed="true"]'), r = dlg.querySelector("[data-lost-not] textarea"), cm = dlg.querySelectorAll("textarea")[1];
      const reason = v === lostVal ? (lr ? lr.textContent.trim() : "") : r.value.trim();
      const kv = root.querySelector("[data-hb-kv]");
      kv.innerHTML = (reason ? "<div><dt>Причина</dt><dd>" + esc(reason) + "</dd></div>" : "") + (cm && cm.value.trim() ? "<div><dt>Комментарий</dt><dd>" + esc(cm.value.trim()) + "</dd></div>" : "") + "<div><dt>Изменил</dt><dd>Вы, только что</dd></div>";
      kv.hidden = false;
    });
  });

  /* data-hb-except="роли": элемент виден всем, КРОМЕ этих ролей (пара к data-roles у ссылки). Роль берётся из mock.js (html[data-mock-role]). */
  function applyExcept() {
    const r = document.documentElement.getAttribute("data-mock-role");
    document.querySelectorAll("[data-hb-except]").forEach((x) => { x.hidden = !!r && keys(x.getAttribute("data-hb-except")).indexOf(r) >= 0; });
    roleFallback();
  }
  /* Выбранная вкладка или подраздел закрыты ролью: выбрать первую доступную (вкладка по умолчанию у роли не открыта, страница 86).
     Работает для вкладок hb-tabs и подразделов hb-list-screen; закрытые вкладки уже спрятаны mock.js по data-roles. */
  function roleFallback() {
    const shut = (x) => !!x.closest("[hidden]");
    document.querySelectorAll('.tabs__list[role="tablist"]').forEach((list) => {
      if (shut(list)) return;
      const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
      const cur = tabs.find((t) => t.getAttribute("aria-selected") === "true");
      if (cur && !shut(cur)) return;
      const first = tabs.find((t) => !shut(t));
      if (first) tabSelect(first);
    });
    document.querySelectorAll(".fpills").forEach((row) => {
      const pills = Array.from(row.querySelectorAll(":scope > .pill"));
      const cur = pills.find((p) => p.getAttribute("aria-pressed") === "true");
      if (!cur || !shut(cur)) return;
      const first = pills.find((p) => !shut(p));
      if (first) first.click();
    });
  }
  new MutationObserver(applyExcept).observe(document.documentElement, { attributes: true, attributeFilter: ["data-mock-role"] });
  document.addEventListener("DOMContentLoaded", () => setTimeout(applyExcept, 0));

  /* ---------- ДОБАВКА В КИТ (решение владельца 12.12.2026): полный текст обрезанной строки при наведении ----------
     Строка, обрезанная многоточием (ячейки таблицы, значения селекта, мета-строки), получает title с полным текстом.
     В коде это HbTruncate: подсказка кита вместо родного title. */
  function fullTextTips(scope) {
    (scope || document).querySelectorAll(".hbct__l1, .hbct__l2, .cs__val, .zk-hn, .zk-hm, .admapp__ref").forEach((el) => {
      if (el.title || el.scrollWidth <= el.clientWidth + 1) return;
      el.title = (el.textContent || "").trim().replace(/\s+/g, " ");
    });
  }
  window.addEventListener("load", () => setTimeout(() => fullTextTips(), 50));
  document.addEventListener("click", () => setTimeout(() => fullTextTips(), 120), true);

  /* ---------- открыть наружу для страниц и отладки ---------- */
  window.addEventListener("beforeunload", (e) => { if (Array.from(document.querySelectorAll("dialog.drawer[open]")).some(dlgDirty)) { e.preventDefault(); e.returnValue = ""; } });
  Object.assign(window.HB, { open: dlgOpen, close: dlgClose, ask: dlgAsk, parseDate: fromRu, ruDate: ru, selectSet: csSet, selectValue: csValue, tableSync: tableSync, tip: tipHtml });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
