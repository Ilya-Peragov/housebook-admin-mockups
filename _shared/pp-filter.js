/* «Все переписки», отбор (HBR-269, Ирина): по умолчанию только открытые беседы; чип действует на строки клиентов и агентов, число на чипе равно числу строк;
   поиск по именам, тексту реплик, телефону и ID; задача из беседы. */
(function () {
  var CLOSED = /^(finished|bitrix|refused)$/, all = false, openOnly = false, q = "", threads = {}, hit = "";
  function norm(s) { return String(s || "").toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim(); }
  function digits(s) { return String(s || "").replace(/\D/g, ""); }
  function get(e, f) { var v = window.HBLive.get(e, f); return v && v !== "-" ? String(v) : ""; }
  function rows() { return Array.prototype.slice.call(document.querySelectorAll("#pp-list .hbct__row[data-ent]")); }
  function byName(type, name) {
    var S = window.HBLIVE_DATA.seed;
    return Object.keys(S).filter(function (k) { return k.indexOf(type + ":") === 0 && get(k, "name") === name; })[0] || "";
  }
  /* всё, по чему ищется беседа: строка, ID, телефоны и реплики */
  function index(row) {
    var e = row.getAttribute("data-ent"), name = (row.querySelector(".hbct__l1") || row).textContent.trim();
    var person = byName("client", name) || byName("agent", name);
    var phone = get(e, "phone") || (person && get(person, "phone"));
    return { text: norm([row.textContent, e, get(e, "reqText"), get(e, "sub"), phone, threads[e]].join(" ")), nums: digits(phone) + " " + digits(e + " " + get(e, "reqText") + " " + row.textContent), thread: norm(threads[e]) };
  }
  function found(row) {
    if (!q) return true;
    var ix = index(row), d = digits(q);
    return ix.text.indexOf(norm(q)) >= 0 || (d.length >= 3 && /^[\d\s+()-]+$/.test(q) && ix.nums.indexOf(d) >= 0);
  }
  function holds(row, cond) {
    if (!cond) return true;
    var m = /^([a-z,]+)\.(\w+)=(.*)$/.exec(cond), e = row.getAttribute("data-ent");
    return !!m && m[1].split(",").indexOf(e.split(":")[0]) >= 0 && m[3].split(",").indexOf(get(e, m[2])) >= 0;
  }
  /* чип про закрытые («Завершённые») сам их показывает */
  function wantsClosed(cond) { var v = (cond || "").split("=")[1]; return !!v && v.split(",").every(function (x) { return CLOSED.test(x); }); }
  function hidden(row, cond) {
    var closed = CLOSED.test(get(row.getAttribute("data-ent"), "state"));
    if (q) return !found(row) || (openOnly && closed);
    return closed && !all && !wantsClosed(cond);
  }
  function run() {
    if (!window.HBLive || !window.HBLIVE_DATA) return;
    template();
    var list = rows();
    var on = document.querySelector('[data-pp-chip][aria-pressed="true"], [data-pp-chip].is-on'), active = on ? on.getAttribute("data-pp-chip") : "";
    list.forEach(function (r) { r.classList.toggle("is-pp-off", hidden(r, active)); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-pp-chip]"), function (b) {
      var cond = b.getAttribute("data-pp-chip"), n = list.filter(function (r) { return holds(r, cond) && !hidden(r, cond) && !r.classList.contains("is-scope-off"); }).length;
      var text = b.textContent.replace(/\s*\(\d+\)\s*$/, "") + " (" + n + ")";
      if (b.textContent !== text) b.textContent = text;
    });
    var frag = document.getElementById("pp-frag");
    if (frag) {
      hit = q ? Object.keys(threads).filter(function (e) { return norm(threads[e]).indexOf(norm(q)) >= 0; })[0] || "" : "";
      frag.hidden = !hit;
    }
  }
  /* «Шаблон WhatsApp» только когда отвечают в WhatsApp: вкладка канала, а на «Общей» выбор «Ответить через» */
  function template() {
    var d = document.getElementById("pp-detail");
    if (!d) return;
    var vis = function (x) { return x.getClientRects().length; };
    var tab = Array.prototype.filter.call(d.querySelectorAll('[role="tab"][aria-selected="true"]'), vis)[0];
    var cs = Array.prototype.filter.call(d.querySelectorAll(".cs"), vis)[0];
    var via = cs ? (cs.querySelector('.cs__opt[aria-selected="true"]') || cs).textContent : "";
    var ch = tab && !/^Общая/.test(tab.textContent) ? tab.textContent : via;
    var off = !!ch && !/^\s*WhatsApp/.test(ch);
    Array.prototype.forEach.call(d.querySelectorAll('[data-open="pp-template"]'), function (b) { b.classList.toggle("is-pp-nowa", off); });
  }
  function jump() {
    var row = rows().filter(function (r) { return r.getAttribute("data-ent") === hit; })[0];
    if (row) row.click();
    setTimeout(function () {
      var box = document.getElementById("pp-detail"), want = norm(q);
      var el = Array.prototype.filter.call(box.querySelectorAll("p, .bub, .md"), function (x) { return x.getClientRects().length && norm(x.textContent).indexOf(want) >= 0; })[0];
      if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("pp-hit"); }
    }, 300);
  }
  document.addEventListener("input", function (e) {
    if (e.target.closest && e.target.closest("#pp-search")) { q = e.target.value.trim(); run(); }
  });
  document.addEventListener("change", function (e) {
    if (e.target.closest && e.target.closest("#pp-show-all")) { all = e.target.checked; run(); }
    if (e.target.closest && e.target.closest("#pp-open-only")) { openOnly = e.target.checked; run(); }
  });
  window.addEventListener("click", function (e) {
    if (e.target.closest("[data-pp-frag]")) jump();
    var task = e.target.closest("[data-pp-task]");
    if (task) {
      var panel = document.getElementById("pp-detail"), ent = panel.getAttribute("data-live-ctx") || panel.getAttribute("data-ent");
      task.setAttribute("data-hb-rem-new", byName("agent", get(ent, "title")) || byName("client", get(ent, "title")));
    }
  }, true);
  document.addEventListener("hb-live-ready", function () {
    threads["dlg:d1"] = Array.prototype.map.call(document.querySelectorAll("#pp-detail hb-thread .bub, #pp-detail .bub"), function (b) { return b.textContent; }).join(" ");
    setTimeout(run, 100);
  });
  ["hb-live-applied", "hb-change", "click"].forEach(function (n) { document.addEventListener(n, function () { setTimeout(run, 30); }); });
})();
