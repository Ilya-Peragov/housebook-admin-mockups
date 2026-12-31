/* Переносы на всех страницах: номер, телефон, сумма и «число + единица» не рвутся, «·» не остаётся в конце строки.
   Пара «подпись - значение» (.kv): значение, не поместившееся справа, встаёт под подписью слева (атрибут data-stack). */
(function () {
  var N = "\u00a0";
  var MON = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  function words(s) {
    if (document.body.getAttribute("data-section") === "zayavki") return s; /* в «Заявках» даты числами «29.12 15:29», как на проде */
    return s.replace(/(^|[^\d.\/\-])(0[1-9]|[12]\d|3[01])\.(0[1-9]|1[0-2])\.(20\d\d)(?![\d.])/g, function (m, p, d, mo, y) { return p + +d + N + MON[mo - 1] + N + y; })
      .replace(/(^|[^\d.\/\-])(0[1-9]|[12]\d|3[01])\.(0[1-9]|1[0-2]),?[ \u00a0](?=\d{1,2}:\d\d)/g, function (m, p, d, mo) { return p + +d + N + MON[mo - 1] + ", "; });
  }
  function fix(s) {
    return words(s).replace(/\+\d[\d ]{5,}\d/g, function (m) { return m.replace(/ /g, N); })
      .replace(/\d{1,3}(?: \d{3})+(?!\d)/g, function (m) { return m.replace(/ /g, N); })
      .replace(/(\d{1,2}\.\d{2}(?:\.\d{4})?,?) (?=\d{1,2}:\d{2})/g, "$1" + N)
      .replace(/(\d{1,2}) (?=(?:января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)(?![а-яё]))/g, "$1" + N)
      .replace(/(\d{1,2}) (?=(?:янв|фев|мар|апр|мая|июн|июл|авг|сен|окт|ноя|дек)(?![а-яё]))/g, "$1" + N)
      .replace(/(\d\u00a0(?:янв|фев|мар|апр|мая|июн|июл|авг|сен|окт|ноя|дек)[а-я]*) (?=20\d\d)/g, "$1" + N)
      .replace(/(\d\u00a0(?:янв|фев|мар|апр|мая|июн|июл|авг|сен|окт|ноя|дек),) (?=\d{1,2}:\d\d)/g, "$1" + N)
      .replace(/(\d)%/g, "$1\u202f%")
      .replace(/([А-ЯЁ][а-яё]+) ([А-ЯЁ]\.)(?![а-яё])/g, "$1" + N + "$2")
      .replace(/(\d) (USD|AED|EUR|THB|RUB|TRY|\$|₽|ч|мин|дн|дней|дня|день|%)(?![A-Za-zА-Яа-яёЁ])/g, "$1" + N + "$2");
  }
  function text(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, list = root.nodeType === 3 ? [root] : [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var p = t.parentElement;
      /* пример даты в ошибке и подсказке поля остаётся в виде ДД.ММ.ГГГГ: его так и вписывают */
      if (!p || p.closest("script,style,textarea,option,[contenteditable],.field__err,.field__hint,[data-raw]")) return;
      /* длинный этап в плашке одной строкой, полностью в подсказке */
      if (p.classList.contains("badge") && t.nodeValue.trim() === "Установление контакта") { p.title = t.nodeValue.trim(); t.nodeValue = "Контакт"; return; }
      var v = fix(t.nodeValue);
      /* один факт на строку: в ячейке таблицы «A · B» встаёт двумя строками */
      var split = v.indexOf("·") >= 0 && p.closest(".hbct__c") && !p.closest("button,a,.badge,.sep");
      if (split) v = v.replace(/[ \u00a0]*·[ \u00a0]*/g, "\n");
      if (v === t.nodeValue) return;
      if (split) p.classList.add("is-lines");
      /* скрипт страницы упорно возвращает свой текст: после трёх раз подряд оставляем как есть, иначе вечный круг */
      var now = Date.now();
      if (p.__tsSrc !== t.nodeValue || now - p.__tsT > 500) { p.__tsSrc = t.nodeValue; p.__tsN = 0; p.__tsT = now; }
      if (++p.__tsN <= 3) t.nodeValue = v;
    });
  }
  var queued = false;
  function stacks() {
    queued = false;
    document.querySelectorAll(".kv > div").forEach(function (d) {
      var dt = d.querySelector(":scope > dt"), dd = d.querySelector(":scope > dd");
      if (!dt || !dd || !d.getClientRects().length) return;
      d.removeAttribute("data-stack");
      if (dd.offsetTop >= dt.offsetTop + dt.offsetHeight - 2 || dd.offsetHeight > 1.6 * (parseFloat(getComputedStyle(dd).lineHeight) || 20)) d.setAttribute("data-stack", "");
    });
  }
  /* «·» на стыке строк не рисуется: если строка переносится у разделителя, он становится самим переносом (.sep[data-br]) */
  function wrapDots() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), t, list = [];
    while ((t = w.nextNode())) {
      var p = t.parentElement;
      if (t.nodeValue.indexOf("·") < 0 || p.classList.contains("sep") || p.closest("script,style,textarea,option,svg,[contenteditable]")) continue;
      if (/flex|grid/.test(getComputedStyle(p).display)) continue;
      list.push(t);
    }
    list.forEach(function (t) {
      var i;
      while ((i = t.nodeValue.lastIndexOf("·")) >= 0) {
        var rest = t.splitText(i), s = document.createElement("span");
        rest.nodeValue = rest.nodeValue.slice(1);
        s.className = "sep"; s.textContent = "·";
        t.parentNode.insertBefore(s, rest);
      }
    });
  }
  /* номер вида HB-30141 не рвётся по дефису */
  function wrapCodes() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), t, list = [], re = /[A-Z]{2}-\d{3,}/;
    while ((t = w.nextNode())) {
      var p = t.parentElement;
      if (!re.test(t.nodeValue) || p.classList.contains("nw-code") || p.closest("script,style,textarea,option,svg,[contenteditable]")) continue;
      if (/flex|grid/.test(getComputedStyle(p).display)) continue;
      list.push(t);
    }
    list.forEach(function (t) {
      var m;
      while (t && (m = re.exec(t.nodeValue))) {
        var code = t.splitText(m.index), after = code.splitText(m[0].length), s = document.createElement("span");
        s.className = "nw-code";
        code.parentNode.insertBefore(s, code); s.appendChild(code);
        t = after;
      }
    });
  }
  function edge(node, last) {
    for (; node; node = last ? node.previousSibling : node.nextSibling) {
      if (node.nodeType === 1) { var q = node.getClientRects(); if (q.length && q[last ? q.length - 1 : 0].width > 0) return q[last ? q.length - 1 : 0]; continue; }
      var v = node.nodeValue, i = last ? v.search(/\S\s*$/) : v.search(/\S/);
      if (i < 0) continue;
      var r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1);
      return r.getClientRects()[0];
    }
  }
  function seps() {
    wrapDots();
    wrapCodes();
    var all = Array.from(document.querySelectorAll("span.sep"));
    all.forEach(function (s) { s.removeAttribute("data-br"); });
    all.forEach(function (s) {
      if (!s.getClientRects().length) return;
      var a = edge(s.previousSibling, true), b = edge(s.nextSibling, false);
      if (!a || !b || b.top - a.top > 6) s.setAttribute("data-br", ""); /* атрибут, а не класс: за классами следит columns.js, вышел бы вечный круг */
    });
  }
  var timer = 0;
  function later() {
    if (!queued) { queued = true; requestAnimationFrame(stacks); }
    clearTimeout(timer); timer = setTimeout(seps, 150);
  }
  document.addEventListener("hb-layout", later);
  document.addEventListener("click", later);
  text(document.body);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === "characterData") text(m.target);
      else if (m.type === "childList") m.addedNodes.forEach(function (x) { if (x.nodeType === 1 || x.nodeType === 3) text(x); });
    });
    later();
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["open", "hidden"] });
  window.addEventListener("resize", later);
  later();
})();
