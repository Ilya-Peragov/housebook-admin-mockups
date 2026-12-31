/* Правила распределения (решение владельца №1): меняют администраторы и Ирина Князева, остальные смотрят; журнал «кто, когда, было, стало».
   Подключается в конце разметки страницы, до hb.js: права правятся в атрибутах до отрисовки. */
(function () {
  if (location.hash === "#ro-rules") document.addEventListener("hb-live-ready", function () { var t = document.querySelector('[role="tab"][aria-controls="ro-rules"]'); if (t) t.click(); });
  var ROOT = document.getElementById("ro-rules"), KEY = "hbmock-rules-journal", IRINA = "hbmock-irina";
  function read(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { console.warn("хранилище демо недоступно", e); return d; } }
  var role = read("hbmock-role", "admin"), irina = role === "rpo" && read(IRINA, "") === "1";
  if (irina) Array.prototype.forEach.call(ROOT.querySelectorAll('[data-roles="admin"]'), function (el) { el.setAttribute("data-roles", "admin rpo"); });
  if (role === "rpo") {
    var sw = document.createElement("p"); sw.className = "note";
    sw.innerHTML = '<button type="button" class="btn btn--s" data-irina>' + (irina ? "Вернуться к обычному доступу РПО" : "Демо: открыть как Ирина Князева") + "</button>";
    ROOT.insertBefore(sw, ROOT.firstChild);
    sw.addEventListener("click", function () { localStorage.setItem(IRINA, irina ? "" : "1"); location.reload(); });
  }
  function who() { return irina ? "Ирина Князева" : "Анна Петрова"; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function rows() { try { return JSON.parse(read(KEY, "[]")); } catch (e) { console.warn("журнал правил не прочитан", e); return []; } }
  function paint() {
    var body = document.querySelector("#rules-journal tbody"), list = rows();
    if (!body) return;
    body.innerHTML = list.length ? list.map(function (r) {
      return "<tr>" + [["Кто", r.who], ["Когда", r.when], ["Правило", r.rule], ["Было", r.was], ["Стало", r.now]].map(function (c) { return '<td data-label="' + c[0] + '">' + esc(c[1]) + "</td>"; }).join("") + "</tr>";
    }).join("") : '<tr><td colspan="5">Изменений пока нет</td></tr>';
  }
  /* значения настроек: подпись -> что выбрано */
  function snapshot() {
    var out = {};
    Array.prototype.forEach.call(ROOT.querySelectorAll(".cs"), function (cs) {
      var btn = cs.querySelector(".cs__btn"), val = cs.querySelector(".cs__val"), field = cs.closest(".field"), lab = field && field.querySelector("label,.field__label");
      if (!btn || !val) return;
      var saved = /^rs-/.test(btn.id);
      out[(saved ? "Схема заявок, " : "") + ((lab && lab.textContent.trim()) || btn.getAttribute("aria-label") || btn.id)] = { v: val.textContent.trim(), saved: saved };
    });
    Array.prototype.forEach.call(ROOT.querySelectorAll('input[type="checkbox"], input[type="radio"]'), function (i) {
      var lab = i.closest("label"), text = lab ? lab.textContent.trim().replace(/\s+/g, " ") : i.name;
      if (i.type === "radio") { if (i.checked) out["Режим очереди"] = { v: text }; }
      else out["Галочка «" + text + "»"] = { v: i.checked ? "включено" : "выключено" };
    });
    return out;
  }
  var last = null;
  function diff(savedToo) {
    var now = snapshot(), list = rows(), d = new Date(), when = "14.12.2026 " + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
    Object.keys(now).forEach(function (k) {
      if (!last[k] || last[k].v === now[k].v || (now[k].saved && !savedToo)) return;
      list.unshift({ who: who(), when: when, rule: k, was: last[k].v, now: now[k].v });
      last[k] = now[k];
    });
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
    paint();
  }
  addEventListener("load", function () { setTimeout(function () {
    /* галочки и переключатели внутри блоков сами прав не получают: без права правки выключаем их здесь */
    if (role !== "admin" && !irina) Array.prototype.forEach.call(ROOT.querySelectorAll('input[type="checkbox"], input[type="radio"]'), function (i) { i.disabled = true; i.title = "Только просмотр"; });
    last = snapshot(); paint();
  }, 600); });
  window.addEventListener("click", function (e) {
    var save = !!e.target.closest('#rs-save button[type="submit"], #rs-save .btn--acc');
    if (!last || !(save || e.target.closest("#ro-rules"))) return;
    setTimeout(function () { diff(save); }, 150);
  }, true);
})();
