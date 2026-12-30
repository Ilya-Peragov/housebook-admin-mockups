/* HBR-501, группа a: сквозные пути клиента. Грузится после live.js (mock.js, loadExtras). */
(function () {
  "use strict";
  var H = function (e, f) { return window.HBLive.get(e, f); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var me = function () { return window.HBZayavki ? window.HBZayavki.me() : (window.HBLIVE_DATA.people || {}).admin; };
  var seed = function () { return window.HBLIVE_DATA.seed; };
  var DATIVE = { "Анна": "Анне", "Илья": "Илье", "Сергей": "Сергею", "Дмитрий": "Дмитрию", "Елена": "Елене", "Мария": "Марии" };

  /* ---------- один человек в нескольких очередях: ищем по телефону и почте ---------- */
  function contact(ent) {
    var req = /^(req|app|prj):/.test(ent) ? ent : H(ent, "card"), cl = req ? H(req, "client") : "";
    return { req: req, phone: String((cl && H(cl, "phone")) || H(ent, "phone") || "").replace(/\D/g, ""), mail: String((cl && H(cl, "email")) || H(ent, "email") || "") };
  }
  /* «Сортировка»: одно нажатие до спама, где лежат похожие на живых (HBR-501 №6) */
  function alive() {
    var sec = document.body.getAttribute("data-section") === "zayavki" && /07-zayavki-sorting/.test(location.pathname), bar = sec && document.querySelector("[data-zl-tiles], .admapp__tiles, hb-stat-filters, .stats");
    if (!bar) return;
    var n = Object.keys(seed()).filter(function (k) { return /^spam:\d/.test(k) && /^spam:[145]$/.test(k) && H(H(k, "card"), "status") === "spam"; }).length;
    var line = document.getElementById("a501-alive");
    if (!line) { line = document.createElement("p"); line.id = "a501-alive"; line.className = "note"; bar.parentNode.insertBefore(line, bar.nextSibling); }
    var html = n ? '<a class="btn btn--s" href="10-zayavki-spam.html">В спаме похожи на живых: ' + n + "</a>" : "";
    if (line.innerHTML !== html) line.innerHTML = html;
  }
  document.addEventListener("hb-live-ready", function () { setTimeout(alive, 300); });
  document.addEventListener("hb-live-applied", alive);
  setTimeout(alive, 1500); setTimeout(alive, 3500);
  /* чаты: открытая вкладка стоит на последнем сообщении, курсор в поле ответа (HBR-501 №8) */
  function toEnd(root) { root.querySelectorAll(".thread").forEach(function (t) { if (t.getClientRects().length) t.scrollTop = t.scrollHeight; }); }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest('[role="tab"], [data-act*="tab:"]');
    if (!t) return;
    var write = /tab:[\w-]*(client|sourcer|closer)/.test(t.getAttribute("data-act") || "");
    setTimeout(function () {
      toEnd(document);
      if (!write) return;
      var ta = Array.prototype.filter.call(document.querySelectorAll(".cc-chat textarea:not([disabled])"), function (x) { return x.getClientRects().length; })[0];
      if (ta) { ta.scrollIntoView({ block: "center" }); ta.focus({ preventScroll: true }); }
    }, 150);
  });
  /* неотправленное сообщение видно и повторяется (HBR-501 №8) */
  function unsent() {
    document.querySelectorAll(".bub time").forEach(function (t) {
      var bub = t.closest(".bub");
      if (!/не отправлено/.test(t.textContent) || bub.querySelector("[data-a501-retry]")) return;
      bub.style.outline = "2px solid var(--hb-err, #c0392b)";
      t.parentNode.insertAdjacentHTML("beforeend", ' <button type="button" class="btn btn--s" data-a501-retry>Повторить</button>');
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-a501-retry]");
    if (!b) return;
    sentAll();
  });
  /* просроченная строка очереди красная, число у вкладки считает те же строки (HBR-501 №28) */
  function lateRows() {
    var me = roleNow() === "mpo";
    document.querySelectorAll(".hbct__row").forEach(function (r) {
      var own = r.closest("[data-ent]") || r.querySelector("[data-ent]"), e = own && own.getAttribute("data-ent");
      var late = !!e && window.HBLive && H(e, "dueState") === "overdue" && !/lost|spam|deal|won|deleted/.test(H(e, "status"));
      /* на «Партнёрах» считаются только заявки у партнёра: то же условие, что у числа вкладки */
      if (late && document.body.getAttribute("data-tab") === "closer" && H(e, "v16") !== "1") late = false;
      if (late && me && ["Сергей Ким", "-", ""].indexOf(String(H(e, "owner"))) < 0) late = false;
      r.querySelectorAll("span, p, time").forEach(function (x) {
        if (x.children.length || !/^просрочено/i.test(x.textContent.trim())) return;
        x.style.color = late ? "var(--hb-err, #b3261e)" : ""; x.style.fontWeight = late ? "600" : "";
      });
    });
    document.querySelectorAll("[data-a501-over]").forEach(function (b) { b.title = "Просрочено: " + b.textContent; });
  }
  setTimeout(lateRows, 1500); setTimeout(lateRows, 3500);
  document.addEventListener("click", function () { setTimeout(lateRows, 900); });
  document.addEventListener("hb-live-applied", function () { setTimeout(lateRows, 300); });
  /* та же пометка в «Ленте» (HBR-501 №8) */
  function unsentFeed() {
    document.querySelectorAll("[data-card-feed]").forEach(function (feed) {
      var w = document.createTreeWalker(feed, NodeFilter.SHOW_TEXT), t, hit = [];
      while ((t = w.nextNode())) if (/не отправлено/.test(t.nodeValue)) hit.push(t);
      hit.forEach(function (n) {
        var el = n.parentNode;
        if (el.querySelector("[data-a501-retry2]")) return;
        el.style.color = "var(--hb-err, #b3261e)";
        el.insertAdjacentHTML("beforeend", ' <button type="button" class="btn btn--s" data-hb-proxy data-a501-retry2>Повторить</button>');
      });
    });
  }
  function sentAll() {
    document.querySelectorAll("[data-a501-retry], [data-a501-retry2]").forEach(function (b) {
      var box = b.closest(".bub") || b.parentNode;
      b.remove(); box.style.outline = ""; box.style.color = "";
      var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), t;
      while ((t = w.nextNode())) if (/не отправлено/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/не отправлено(: Битрикс не принял ответ)?/, "отправлено");
    });
    try { sessionStorage.setItem("hbmock-resent", "1"); } catch (e) { /* без хранилища пометка вернётся после перезагрузки */ }
    if (window.HBLive) HBLive.toast("Сообщение отправлено клиенту");
  }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-a501-retry2]")) { e.preventDefault(); e.stopPropagation(); sentAll(); } }, true);
  document.addEventListener("click", function () { setTimeout(unsentFeed, 500); });
  setTimeout(unsentFeed, 1500); setTimeout(unsentFeed, 3500);
  /* один выбор канала: вкладка чата и «Ответить через» не расходятся (HBR-501 №9) */
  var CH = { wa: "WhatsApp", wa2: "WhatsApp Additional", tg: "Telegram", web: "Кабинет" };
  function chanBox(el) {
    var d = el.closest("dialog, .drawer, #pp-detail, main") || document;
    var cs = Array.prototype.filter.call(d.querySelectorAll(".cs"), function (c) {
      var btn = c.querySelector(".cs__btn"), id = btn && (btn.getAttribute("aria-labelledby") || "").split(" ")[0], l = id && document.getElementById(id);
      return l && /Ответить через/.test(l.textContent) && c.getClientRects().length;
    })[0];
    return { root: d, cs: cs };
  }
  function chanName(cs) { var c = cs.querySelector(".cs__value, [data-cs-value], .cs__btn"); return c ? c.textContent.trim().split("\n")[0] : ""; }
  function chanLine(b) {
    if (!b.cs) return;
    var n = chanName(b.cs), line = b.root.querySelector("[data-a501-to]");
    var head = Array.prototype.filter.call(b.root.querySelectorAll(".dh b, h2"), function (x) { return x.getClientRects().length && x.textContent.trim(); })[0];
    var who = head ? head.textContent.trim() : "собеседнику";
    var role = head && /Клиент/.test(b.root.textContent.split(who)[1].slice(0, 30)) ? "клиент" : "агент";
    if (b.root.id === "ag-conv") role = "агент";
    var ta = Array.prototype.filter.call(b.root.querySelectorAll(".cc-chat textarea, #ag-reply"), function (x) { return x.getClientRects().length; });
    if (!line) { line = document.createElement("p"); line.className = "note"; line.setAttribute("data-a501-to", ""); b.cs.parentNode.appendChild(line); }
    var hid = document.getElementById("ag-chan"); if (hid) hid.value = n;
    var t = "Уйдёт: " + who + " (" + role + "), " + n; if (line.textContent !== t) line.textContent = t;
    ta.forEach(function (x) { x.placeholder = "Ответ в " + n; });
    /* окна нет: поле закрыто, названа причина и другой канал (HBR-501 №9) */
    var picked = Array.prototype.filter.call(b.cs.querySelectorAll(".cs__opt"), function (o) { return o.textContent.trim().indexOf(n) === 0 && /окна нет|окно закрыто/.test(o.textContent); })[0];
    var shut = !!picked, stop = b.root.querySelector("[data-a501-shut]");
    line.hidden = shut; /* при закрытом окне причину называет строка ниже */
    ta.forEach(function (x) {
      x.disabled = shut;
      var send = x.closest(".mcomp") || x.closest(".stack");
      if (send) send.querySelectorAll("button").forEach(function (btn) { if (x.closest(".mcomp") || /need:#ag-reply/.test(btn.getAttribute("data-act") || "")) btn.disabled = shut; });
    });
    if (shut && !stop) {
      line.insertAdjacentHTML("afterend", '<div class="stack stack--s" data-a501-shut><p class="note">В ' + n + ' свободный текст не уйдёт: окно суток закрыто.</p><div class="row--gap"><button type="button" class="btn btn--s" data-hb-proxy data-a501-other="WhatsApp">Ответить в WhatsApp</button><button type="button" class="btn btn--s" data-hb-proxy data-a501-other="Telegram">Ответить в Telegram</button><button type="button" class="btn btn--s" data-hb-proxy data-a501-tpl>Отправить шаблон</button></div></div>');
    } else if (!shut && stop) stop.remove();
  }
  document.addEventListener("click", function (e) {
    var tab = e.target.closest && e.target.closest('[role="tab"]'), opt = e.target.closest && e.target.closest(".cs__opt");
    var el = tab || opt; if (!el) return;
    var b = chanBox(el); if (!b.cs) return;
    if (tab) {
      var name = tab.textContent.replace(/\s*\d+\s*$/, "").trim();
      var o = Array.prototype.filter.call(b.cs.querySelectorAll(".cs__opt"), function (x) { return x.textContent.trim().indexOf(name) === 0 && !(name === "WhatsApp" && /Additional/.test(x.textContent)); })[0];
      if (o) o.click();
    }
    setTimeout(function () { chanLine(b); }, 100);
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-a501-other], [data-a501-tpl]"); if (!t) return;
    var b = chanBox(t); if (!b.cs) return;
    if (t.hasAttribute("data-a501-tpl")) { if (window.HBLive) HBLive.toast("Шаблон WhatsApp отправлен, ответ собеседника откроет окно"); return; }
    var name = t.getAttribute("data-a501-other");
    var o = Array.prototype.filter.call(b.cs.querySelectorAll(".cs__opt"), function (x) { return x.textContent.trim().indexOf(name) === 0 && !/Additional/.test(x.textContent); })[0];
    if (o) o.click();
    setTimeout(function () { chanLine(b); }, 100);
  });
  /* строка получателя видна сразу, а не только после смены канала (HBR-501 №9) */
  function chanAll() {
    document.querySelectorAll("#pp-detail, #ag-conv[open]").forEach(function (d) {
      var b = chanBox({ closest: function () { return d; } });
      if (b.cs) chanLine(b);
    });
  }
  document.addEventListener("click", function () { setTimeout(chanAll, 200); });
  setTimeout(chanAll, 1200); setTimeout(chanAll, 3000);
  document.addEventListener("hb-send", function (e) {
    var b = chanBox(e.target); if (!b.cs) return;
    var th = e.target.closest(".cc-chat").querySelector(".thread");
    setTimeout(function () { var t = th.querySelector(".bub:last-of-type time"); if (t) t.textContent = chanName(b.cs) + " · " + t.textContent + " · отправлено"; }, 30);
  });
  document.addEventListener("hb-live-ready", function () { setTimeout(unsent, 400); });
  document.addEventListener("click", function () { setTimeout(unsent, 500); });
  setTimeout(unsent, 1200); setTimeout(unsent, 3000);
  /* заметка: кнопка называет адресата, после записи адресат снова «Внутренняя» (HBR-501 №10) */
  var NOTE = { "Внутренняя": "Сохранить для своих", "Команде": "Отправить команде", "Агенту": "Отправить агенту", "Партнёру": "Отправить партнёру" };
  function noteSeg(pf) { return document.getElementById(pf + "-note-who"); }
  function noteWho(seg) { var on = seg.querySelector('[aria-pressed="true"], [aria-checked="true"], input:checked + span, .is-on'); return on ? (on.value || on.textContent).trim() : "Внутренняя"; }
  function notePaint() {
    ["rq", "cs"].forEach(function (pf) {
      var seg = noteSeg(pf), ta = document.getElementById(pf + "-note");
      if (!seg || !ta) return;
      var who = noteWho(seg), box = seg.closest(".stack"), btn = box && box.querySelector('[data-act*="need:#' + pf + '-note"]');
      var field = ta.matches("textarea") ? ta : ta.querySelector("textarea");
      var to = box && box.querySelector("[data-a501-to-partner]");
      if (to) to.hidden = who !== "Партнёру";
      if (btn) {
        var lbl = NOTE[who] || "Добавить"; if (btn.textContent !== lbl) btn.textContent = lbl;
        btn.disabled = !!(to && !to.hidden && to.offsetParent && !/: /.test(noteWho(to.querySelector("[id]"))) && !/·/.test(noteWho(to.querySelector("[id]"))));
      }
      if (field) field.style.background = who === "Внутренняя" ? "var(--hb-warn-soft, #fff8dc)" : "";
    });
  }
  document.addEventListener("click", function (e) {
    var add = e.target.closest && e.target.closest('[data-act*="-note;"]');
    setTimeout(function () {
      if (add) {
        var pf = /need:#(rq|cs)-note/.exec(add.getAttribute("data-act"));
        var seg = pf && noteSeg(pf[1]), first = seg && seg.querySelector("button, input");
        if (first) first.click();
      }
      notePaint();
    }, 80);
  });
  setTimeout(notePaint, 1500); setTimeout(notePaint, 3500);
  /* ответ клиенту уходит только написанный и после вопроса с его текстом (HBR-501 №11) */
  var pending = null;
  document.addEventListener("hb-send", function (e) {
    if (!/27-perepiski-clients/.test(location.pathname)) return;
    var form = e.target, dlg = document.getElementById("cl-send");
    if (form.__ok || !dlg) { form.__ok = false; return; }
    e.stopImmediatePropagation();
    var text = (e.detail && e.detail.text) || "";
    if (!text) return;
    pending = { form: form, text: text };
    /* поле очищается после отправки: до согласия в окне текст остаётся на месте */
    setTimeout(function () { var ta = form.querySelector("textarea"); if (ta) { ta.value = text; ta.dispatchEvent(new Event("input", { bubbles: true })); } }, 0);
    var box = dlg.querySelector("[data-a501-text]");
    if (!box) { var h = dlg.querySelector("[data-live-only]"); box = document.createElement("span"); box.setAttribute("data-a501-text", ""); h.parentNode.appendChild(box); }
    box.textContent = " Текст: «" + text + "»";
    if (dlg.showModal && !dlg.open) dlg.showModal(); else (dlg.querySelector("dialog") || dlg).showModal();
  }, true);
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#cl-send .btn--acc, [data-hb-confirm=cl-send] .btn--acc");
    if (!b || !pending) return;
    var p = pending; pending = null;
    setTimeout(function () {
      p.form.__ok = true; p.form.dispatchEvent(new CustomEvent("hb-send", { bubbles: true, detail: { text: p.text, files: [] } }));
      var ta = p.form.querySelector("textarea"); if (ta) { ta.value = ""; ta.dispatchEvent(new Event("input", { bubbles: true })); }
    }, 50);
  }, true);
  /* над полем ответа клиенту названы получатель и канал (HBR-501 №11) */
  function clientTo() {
    if (!/27-perepiski-clients/.test(location.pathname)) return;
    document.querySelectorAll(".mcomp").forEach(function (f) {
      if (!f.getClientRects().length) return;
      var name = (f.closest(".cc-chat") || f.parentNode).querySelector("b");
      var line = f.parentNode.querySelector(":scope > [data-a501-to]");
      if (!line) { line = document.createElement("p"); line.className = "note"; line.setAttribute("data-a501-to", ""); f.parentNode.insertBefore(line, f); }
      var t = "Уйдёт: " + (name ? name.textContent.trim() + " (клиент)" : "клиенту") + ", WhatsApp с линии страны";
      if (line.textContent !== t) line.textContent = t;
    });
  }
  document.addEventListener("click", function () { setTimeout(clientTo, 200); });
  setTimeout(clientTo, 1200); setTimeout(clientTo, 3000);
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-a501-reply]");
    if (!b) return;
    var root = b.closest("dialog, main") || document;
    var ta = Array.prototype.filter.call(root.querySelectorAll(".mcomp textarea"), function (x) { return x.getClientRects().length; })[0];
    if (ta) { ta.scrollIntoView({ block: "center" }); ta.focus({ preventScroll: true }); }
  });
  document.addEventListener("click", function (e) {
    var o = e.target.closest && e.target.closest(".cs__opt");
    if (!o || !/27-perepiski-clients/.test(location.pathname)) return;
    var cs = o.closest(".cs"), id = cs && (cs.querySelector(".cs__btn").getAttribute("aria-labelledby") || "").split(" ")[0];
    if (!id || !/Шаблон/.test((document.getElementById(id) || {}).textContent)) return;
    var root = cs.closest("dialog, main") || document;
    var ta = Array.prototype.filter.call(root.querySelectorAll(".mcomp textarea"), function (x) { return x.getClientRects().length; })[0];
    var text = o.querySelector(".cs__txt, span") || o;
    var v = text.textContent.replace(/(русский|English)\s*$/, "").trim();
    if (ta) { ta.value = v; ta.dispatchEvent(new Event("input", { bubbles: true })); ta.focus(); }
  });
  /* счётчик дел в меню у ролей без заявок и замечание ОКК (HBR-501 №15) */
  /* переход к переписке названного агента */
  var whom = new URLSearchParams(location.search).get("who");
  if (whom && /26-perepiski/.test(location.pathname)) setTimeout(function () {
    var row = Array.prototype.filter.call(document.querySelectorAll(".hbct__row"), function (r) { return r.getClientRects().length && r.textContent.indexOf(whom) >= 0; })[0];
    if (row) row.click();
  }, 2200);
  function roleNow() { try { return localStorage.getItem("hbmock-role") || "admin"; } catch (e) { return "admin"; } }
  function menuCount() {
    var r = roleNow(), want = { utv: ["-dengi-", "batch:status=built", "preq:status=work", "mppo:status=plan"], compl: ["-dengi-", "payee:review=pending"], smm: ["-marketing-", "mat:stage=approval"] }[r];
    if (!want) return;
    var n = 0;
    want.slice(1).forEach(function (q) { var m = /(\w+):(\w+)=(\w+)/.exec(q); Object.keys(seed()).forEach(function (k) { if (k.indexOf(m[1] + ":") === 0 && H(k, "exists") !== "0" && H(k, m[2]) === m[3]) n++; }); });
    var re = new RegExp(want[0]);
    document.querySelectorAll(".knav a, .kab__bar a").forEach(function (a) {
      if (!re.test(a.getAttribute("href") || "")) return;
      var b = a.querySelector("[data-a501-n]");
      if (!b) { b = document.createElement("span"); b.className = "badge badge--n"; b.setAttribute("data-a501-n", ""); a.appendChild(b); }
      if (b.textContent !== String(n)) b.textContent = n;
    });
  }
  setTimeout(menuCount, 1500); setTimeout(menuCount, 3500);
  function remark() {
    if (roleNow() !== "okk" || !/06-obzor-otchety-convo/.test(location.pathname)) return;
    document.querySelectorAll('[id^="conv-"] dialog, dialog[id^="conv-"], [id^="conv-"].drawer').forEach(function (d, di) {
      var body = d.querySelector(".drawer__body, .drawer__b") || d;
      if (body.querySelector("[data-a501-remark]")) return;
      body.insertAdjacentHTML("beforeend", '<div class="stack stack--s" data-a501-remark><h3 class="h3">Замечание сотруднику</h3><fieldset class="choices"><legend>Кому</legend><label class="radio"><input type="radio" name="a501-to' + di + '" value="admin" checked><span>Анна Петрова</span></label><label class="radio"><input type="radio" name="a501-to' + di + '" value="rpo"><span>Илья Волков</span></label><label class="radio"><input type="radio" name="a501-to' + di + '" value="mpo"><span>Сергей Ким</span></label></fieldset><label class="field"><span class="field__l">Что исправить</span><textarea class="textarea" rows="3" data-a501-what></textarea></label><label class="field"><span class="field__l">Срок</span><input class="input" type="date" value="2026-12-14" min="2026-12-14" data-a501-when></label><div class="row--gap"><button type="button" class="btn btn--acc" data-a501-send data-hb-proxy data-roles="okk">Записать замечание</button></div></div>');
    });
  }
  document.addEventListener("click", function (e) {
    setTimeout(remark, 200);
    var b = e.target.closest && e.target.closest("[data-a501-send]");
    if (!b) return;
    var box = b.closest("[data-a501-remark]"), what = box.querySelector("[data-a501-what]").value.trim().replace(/[;|]/g, ",");
    if (!what) { HBLive.toast("Напишите, что исправить"); return; }
    var id = "rem:okk-" + Date.now(), to = (box.querySelector("input[type=radio]:checked") || { value: "admin" }).value;
    var rec = { exists: "1", owner: to, date: box.querySelector("[data-a501-when]").value, time: "12:00", text: "Замечание ОКК: " + what };
    Object.keys(rec).forEach(function (f) { HBLive.set(id, f, rec[f]); });
    HBLive.toast("Замечание записано, оно в «Моей работе» сотрудника");
    box.querySelector("[data-a501-what]").value = "";
  });
  /* время показа названо по часам объекта и пересчитано в часы сотрудника (HBR-501 №25) */
  function offset(country) {
    var v = country === "Таиланд" ? H("rl:hours", "off") : H("zone:" + country, "off");
    return v === "" || v === "-" ? null : +v / 60;
  }
  function countryOf(box) {
    var ent = box.closest("[data-ent]"), card = new URLSearchParams(location.search).get("card");
    var list = [ent && ent.getAttribute("data-ent"), card, "app:HB-30141"];
    for (var i = 0; i < list.length; i++) {
      var c = list[i] ? String(H(list[i], "country")).split(" ")[0] : "";
      if (c && offset(c) !== null) return c;
    }
    return "ОАЭ";
  }
  function zoneNote(country) {
    var obj = offset(country), mine = -new Date().getTimezoneOffset() / 60, sign = function (h) { return "UTC" + (h >= 0 ? "+" : "") + h; };
    var where = country === "ОАЭ" ? "в ОАЭ" : "в стране объекта (" + country + ")";
    if (mine === obj) return "Показ " + where + " в 12:00 (" + sign(obj) + "), часы совпадают с вашими";
    var h = (12 - obj + mine + 24) % 24;
    return "Показ: " + Math.floor(h) + ":00 у вас, " + where + " 12:00 (" + sign(obj) + ")";
  }
  var SHOW = /19(\s+декабря\s+в\s+|\.12\.2026,\s+|\.12\s+в\s+|\s+дек(\s+2026)?,\s+)12:00/;
  function zones() {
    var w = document.createTreeWalker(document.querySelector("body"), NodeFilter.SHOW_TEXT), n, hit = [];
    while ((n = w.nextNode())) if (SHOW.test(n.nodeValue) && !n.parentNode.closest("script, style, template, [data-mock-only], [data-a501-zone], .menu, nav")) hit.push(n);
    hit.forEach(function (t) {
      var box = t.parentNode.closest(".bub, dd, .kv__v, p, .hbct__c, .hbct__l1, .hbct__l2, li, div");
      if (!box || box.querySelector("[data-a501-zone]")) return;
      var el = document.createElement("small"); el.className = "note"; el.setAttribute("data-a501-zone", ""); el.style.display = "block"; el.textContent = zoneNote(countryOf(box)); box.appendChild(el);
    });
  }
  document.addEventListener("hb-live-ready", function () { setTimeout(zones, 800); });
  document.addEventListener("click", function () { setTimeout(zones, 700); });
  setTimeout(zones, 1800); setTimeout(zones, 3800);
  /* в окнах с временем названо, чьи это часы */
  document.addEventListener("click", function () {
    setTimeout(function () {
      document.querySelectorAll('dialog[open] input[type="time"]').forEach(function (i) {
        var f = i.closest(".field, label") || i.parentNode;
        if (f.parentNode.querySelector("[data-a501-tz]")) return;
        var h = -new Date().getTimezoneOffset() / 60;
        f.insertAdjacentHTML("afterend", '<small class="note" data-a501-tz>Время по вашим часам, UTC' + (h >= 0 ? "+" : "") + h + "</small>");
      });
    }, 300);
  });
  function overShow() { document.querySelectorAll("[data-a501-over]").forEach(function (b) { var v = !(+b.textContent > 0); if (b.hidden !== v) b.hidden = v; }); }
  document.addEventListener("hb-live-applied", function () { setTimeout(overShow, 50); });
  setTimeout(overShow, 1500); setTimeout(overShow, 3500);
  /* телефон: отборы за кнопкой «Фильтры», включённые названы на ней (HBR-501 №29) */
  function phoneFilters() {
    if (document.body.getAttribute("data-section") !== "zayavki") return;
    document.querySelectorAll("main form.hblbar").forEach(function (f) {
      if (f.__a501 || !f.getClientRects().length) return; f.__a501 = true;
      var b = document.createElement("button"); b.type = "button"; b.className = "btn btn--s"; b.setAttribute("data-a501-filters", ""); b.setAttribute("data-hb-proxy", ""); b.textContent = "Фильтры";
      f.parentNode.insertBefore(b, f); f.classList.add("a501-shut");
      b.addEventListener("click", function () { f.classList.toggle("a501-shut"); });
    });
  }
  setTimeout(phoneFilters, 1200); setTimeout(phoneFilters, 3000);
  /* карточка клиента: длинные блоки по три строки, «Написать клиенту» сразу в чат (HBR-501 №31) */
  function fold() {
    document.querySelectorAll('[data-cc="cold"],[data-cc="colls"],[data-cc="owners"],[data-cc="notes"],[data-cc="events"]').forEach(function (box) {
      if (box.__a501) return;
      var rows = box.querySelectorAll(".hbct__row, tbody tr, li");
      if (rows.length <= 3) return;
      box.__a501 = true;
      var extra = Array.prototype.slice.call(rows, 3);
      extra.forEach(function (r) { r.style.display = "none"; });
      var b = document.createElement("button"); b.type = "button"; b.className = "btn btn--s"; b.setAttribute("data-hb-proxy", ""); b.textContent = "Показать все (" + rows.length + ")";
      b.addEventListener("click", function () { extra.forEach(function (r) { r.style.display = ""; }); b.remove(); });
      box.appendChild(b);
    });
  }
  /* карточка клиента: плитки одной строкой; на телефоне повторы и редкое под раскрытие (HBR-501 №31) */
  function shortCard() {
    var kpi = document.querySelector('[data-cc="kpi"] .kpis');
    if (kpi) {
      var line = Array.prototype.map.call(kpi.querySelectorAll(".kpi"), function (k) {
        var l = k.querySelector(".kpi__l"), v = k.querySelector(".kpi__v"), n = k.querySelector(".kpi__n"), t = l.textContent + " " + v.textContent;
        return l.textContent === "Агентов" && n ? t + " (" + n.textContent + ")" : t;
      }).join(" · ");
      var p = document.createElement("p"); p.textContent = line; kpi.replaceWith(p);
    }
    if (window.innerWidth > 767) return;
    ["sec-owners", "sec-notices", "sec-events", "sec-collections"].forEach(function (id) {
      var sec = document.getElementById(id);
      if (!sec || sec.__a501) return;
      var head = sec.querySelector("h2");
      if (!head) return;
      sec.__a501 = true; sec.classList.add("a501-shut");
      var b = document.createElement("button"); b.type = "button"; b.className = "btn btn--s a501-more"; b.setAttribute("data-hb-proxy", ""); b.textContent = "Показать"; b.setAttribute("aria-label", "Показать: " + head.textContent);
      b.addEventListener("click", function () { b.textContent = sec.classList.toggle("a501-shut") ? "Показать" : "Свернуть"; });
      head.after(b);
    });
  }
  setTimeout(shortCard, 1600); setTimeout(shortCard, 3600);
  setTimeout(fold, 1500); setTimeout(fold, 3500);
  if (/[?&]write=1/.test(location.search)) setTimeout(function () {
    var b = document.querySelector('[data-act="tab:cs-client"]');
    if (b) b.click();
  }, 1800);
  /* уведомление о человеке открывает его диалог (?dlg=), а не общий список */
  var dlg = /[?&]dlg=(\w+)/.exec(location.search);
  if (dlg) setTimeout(function () { var r = document.querySelector('#pp-list > .hbct__row[data-ent="dlg:' + dlg[1] + '"]'); if (r) r.click(); }, 1200);
  /* в сообщении о возврате из спама и одобрении есть «Открыть» (HBR-501 №6) */
  var picked = "";
  document.addEventListener("click", function (e) {
    var own = e.target.closest && e.target.closest("[data-ent]");
    if (own && /^(req|app):/.test(own.getAttribute("data-ent"))) picked = own.getAttribute("data-ent");
    var ent = picked;
    /* действие идёт после окна подтверждения, поэтому сообщение ищется после каждого нажатия */
    if (ent) [300, 900, 1800].forEach(function (ms) { setTimeout(function () {
      var t = [].slice.call(document.querySelectorAll(".hbl-toasts .toast")).pop();
      if (t && /снова в работе|вернулась в|одобрен/i.test(t.textContent) && !t.querySelector("[data-card]"))
        t.querySelector(".toast__t").insertAdjacentHTML("afterend", ' <a class="btn btn--s" data-card="' + ent + '" href="22-zayavki-card-request.html?card=' + ent + '">Открыть</a>');
    }, ms); });
  }, true);
  /* колокольчик и личные пункты меню (HBR-501 №35) */
  var NEWS = {
    admin: [["09:41", "Марат Алиев просит человека", "Ответить", "26-perepiski-all.html?dlg=d2"], ["09:20", "Партнёр не принял заявку в срок: HB-30161", "Передать", "23-zayavki-card-cs.html?card=app:HB-30161"], ["08:55", "Вам назначена заявка HB-30141", "Открыть", "23-zayavki-card-cs.html?card=app:HB-30141"]],
    rpo: [["08:20", "Партнёру закрыт вход, его заявки ждут другого партнёра", "Открыть", "30-partnery-list.html"], ["09:20", "Партнёр не принял заявку в срок: HB-30161", "Передать", "23-zayavki-card-cs.html?card=app:HB-30161"], ["08:40", "Запрос на переоткрытие ждёт решения", "Открыть", "18-zayavki-reopen.html"]],
    mpo: [["08:20", "Партнёру закрыт вход, его заявки ждут другого партнёра", "Открыть", "30-partnery-list.html"], ["09:05", "Андрей Морозов ждёт ответа по показу", "Ответить", "23-zayavki-card-cs.html?card=app:HB-30141&write=1"], ["08:55", "Вам назначена заявка HB-30160", "Открыть", "23-zayavki-card-cs.html?card=app:HB-30160"]],
    fin: [["09:30", "Заявки на выплату ждут проверки", "Открыть", "57-dengi-payouts-approval.html"], ["08:10", "Комиссия не оплачена в срок", "Открыть", "53-dengi-receipts.html"]],
    rk: [["09:00", "Проекты ждут проверки", "Открыть", "47-katalog-projects.html"]], mk: [["09:00", "Вам вернули проект на правку", "Открыть", "47-katalog-projects.html"]],
    rm: [["09:10", "Материалы на согласовании", "Открыть", "61-marketing-content.html"], ["08:30", "Медиапартнёр просит допуск", "Открыть", "68-marketing-media.html"]],
    mar: [["09:10", "Ошибка в рекламной связке", "Открыть", "61-marketing-content.html"]],
    mi: [["08:45", "Источник заявок не отвечает", "Открыть", "08-zayavki-unclassified.html"]],
    compl: [["09:15", "Реквизиты получателя на проверке", "Открыть", "58-dengi-payees.html"]],
    utv: [["09:30", "Партия выплат ждёт утверждения", "Открыть", "57-dengi-payouts-approval.html"]],
    okk: [["09:00", "Новые разборы переписок с замечаниями", "Открыть", "06-obzor-otchety-convo.html"]], smm: []
  };
  var MAIL = { admin: "anna.petrova", fin: "darya.lebedeva", rpo: "ilya.volkov", mpo: "sergey.kim", compl: "vera.nesterova", utv: "oleg.karpov", rk: "maria.sedova", mk: "pavel.zimin", rm: "elena.orlova", mar: "timur.bekov", smm: "alina.gromova", mi: "roman.isaev", okk: "okk" };
  function seen() { try { return JSON.parse(localStorage.getItem("hbmock-seen") || "[]"); } catch (e) { return []; } }
  /* дело сделано - строка гаснет сама: кто-то уже изменил записи, о которых она говорит */
  var DONE = { "Марат Алиев": "dlg:", "HB-30161": "app:HB-30161", "Андрей Морозов ждёт": "app:HB-30141", "выплат": "preq:", "Комиссия": "rexp:", "Реквизиты": "payee:", "Проекты": "cat:", "вернули проект": "cat:", "Материалы": "mat:", "Медиапартнёр": "mpapp:", "связке": "mat:", "Источник заявок": "unc:", "разборы": "cvd:", "переоткрытие": "reopen:", "Партнёру закрыт вход": "puser:" };
  function handled(text) {
    var st = window.HBLive && HBLive._t && HBLive._t.store();
    if (!st) return false;
    return Object.keys(DONE).some(function (w) {
      return text.indexOf(w) >= 0 && Object.keys(st.fields || {}).concat(Object.keys(st.events || {})).some(function (k) { return k.indexOf(DONE[w]) === 0; });
    });
  }
  /* виды уведомлений: [слова из строки, название, почему нельзя отключить ("" - необязательное)] */
  var KINDS = [
    ["просит человека", "Клиент просит человека", "срочное: человек ждёт"], ["не принял", "Партнёр не принял заявку в срок", "срочное: идёт срок"],
    ["закрыт вход", "Заявки партнёра без входа", "срочное: заявки без хозяина"], ["ждёт ответа", "Клиент ждёт ответа", "срочное: человек ждёт"],
    ["выплат", "Выплаты ждут вас", "обязательное: деньги"], ["Комиссия", "Комиссия не оплачена", "обязательное: деньги"],
    ["Реквизиты", "Реквизиты на проверке", "обязательное: деньги"], ["не отвечает", "Источник заявок не отвечает", "срочное: теряются заявки"],
    ["ждут проверки", "Проекты на проверке", ""], ["вернули проект", "Проект вернули на правку", ""], ["на согласовании", "Материалы на согласовании", ""],
    ["допуск", "Медиапартнёр просит допуск", ""], ["рекламной связке", "Ошибки рекламы", ""], ["разборы", "Новые разборы переписок", ""]
  ];
  function kind(text) { return KINDS.filter(function (k) { return text.indexOf(k[0]) >= 0; })[0]; }
  function muted() { try { return JSON.parse(localStorage.getItem("hbmock-mute-" + roleNow()) || "[]"); } catch (e) { return []; /* silent-ok: без хранилища всё включено */ } }
  function news() {
    var done = seen(), off = muted();
    return (NEWS[roleNow()] || []).filter(function (n) { var k = kind(n[1]); return done.indexOf(roleNow() + n[1]) < 0 && !handled(n[1]) && !(k && !k[2] && off.indexOf(k[1]) >= 0); });
  }
  function noticeSettings() {
    var list = (NEWS[roleNow()] || []).map(function (n) { return kind(n[1]); }).filter(Boolean).concat([["", "Утренняя сводка", ""]]), off = muted(), names = {};
    list = list.filter(function (k) { return names[k[1]] ? false : (names[k[1]] = true); });
    return '<h3 class="h4">Уведомления</h3><ul class="notices">' + list.map(function (k) {
      return '<li><label class="switch"><input type="checkbox" role="switch" data-a501-mute="' + k[1] + '"' + (k[2] || off.indexOf(k[1]) < 0 ? " checked" : "") + (k[2] ? " disabled" : "") + "><span>" + k[1] + "</span></label>" +
        (k[2] ? '<span class="note">Всегда, ' + k[2] + "</span>" : "") + "</li>";
    }).join("") + "</ul>";
  }
  document.addEventListener("change", function (e) {
    var i = e.target;
    if (!i.matches || !i.matches("[data-a501-mute]")) return;
    var name = i.getAttribute("data-a501-mute"), off = muted().filter(function (x) { return x !== name; });
    if (!i.checked) off.push(name);
    localStorage.setItem("hbmock-mute-" + roleNow(), JSON.stringify(off));
    bellCount();
    if (window.HBLive) HBLive.toast(name + ": " + (i.checked ? "включено" : "выключено"));
  });
  function bellCount() {
    var n = news().length;
    document.querySelectorAll("[data-shell-bell]").forEach(function (b) {
      var x = b.querySelector(".badge");
      if (x) { if (x.textContent !== String(n)) x.textContent = n; x.hidden = !n; }
    });
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), t;
    while ((t = w.nextNode())) if (t.nodeValue.indexOf("anna.petrova@") >= 0 && !t.parentNode.closest("main, script") && roleNow() !== "admin") t.nodeValue = t.nodeValue.replace("anna.petrova@", MAIL[roleNow()] + "@");
  }
  setTimeout(bellCount, 800); setTimeout(bellCount, 3000);
  document.addEventListener("hb-live-applied", function () { setTimeout(bellCount, 200); });
  function panel(title, html) {
    var m = document.getElementById("a501-panel");
    if (m) m.remove();
    m = document.createElement("dialog"); m.id = "a501-panel"; m.className = "modal";
    m.style.cssText = "margin:auto;width:min(480px,calc(100vw - 24px));max-height:90vh;overflow:auto;padding:20px";
    m.innerHTML = '<div class="stack"><h2 class="h3">' + title + "</h2>" + html + '<div class="row--gap"><button type="button" class="btn" data-a501-close>Закрыть</button></div></div>';
    document.body.appendChild(m); m.showModal();
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    if (t.closest("[data-a501-close]")) { document.getElementById("a501-panel").close(); return; }
    var item = t.closest("[data-a501-news]");
    if (item) { var d = seen(); d.push(roleNow() + item.getAttribute("data-a501-news")); localStorage.setItem("hbmock-seen", JSON.stringify(d)); return; }
    if (t.closest("[data-a501-fb]")) { document.getElementById("a501-panel").close(); if (window.HBLive) HBLive.toast("Спасибо, сообщение записано"); return; }
    if (t.closest("[data-a501-pass]")) { document.getElementById("a501-panel").close(); if (window.HBLive) HBLive.toast("Письмо для смены пароля отправлено"); return; }
    if (t.closest("[data-shell-bell]")) {
      e.preventDefault(); e.stopPropagation();
      var list = news();
      panel("Уведомления", list.length ? list.map(function (n) { return '<div class="stack stack--s"><p><span class="note">' + n[0] + "</span> " + n[1] + '</p><div><a class="btn btn--s" data-a501-news="' + n[1] + '" href="' + n[3] + '">' + n[2] + "</a></div></div>"; }).join("") : "<p>Новых уведомлений нет</p>");
      document.querySelector("#a501-panel .row--gap:last-child").insertAdjacentHTML("beforeend", '<button type="button" class="btn btn--quiet" data-a501-setup>Настроить</button>');
      return;
    }
    if (t.closest("[data-a501-setup]")) { panel("Настройка уведомлений", noticeSettings()); return; }
    var p = t.closest("[data-shell-personal], [data-shell-logout]");
    if (!p) return;
    e.preventDefault(); e.stopPropagation();
    var name = p.textContent.trim(), who = (window.HBShell && HBShell.ROLE_NAME[roleNow()]) || "";
    if (/Обратная/.test(name)) panel("Что не так", '<p class="note">Страница: ' + location.pathname.split("/").pop() + '</p><textarea class="textarea" rows="4" aria-label="Что не так"></textarea><div><button type="button" class="btn btn--acc" data-a501-fb>Отправить</button></div>');
    else if (/аккаунт/.test(name)) panel("Мой аккаунт", "<p>" + (myName() || who) + "</p><p>" + MAIL[roleNow()] + "@example.com</p><p>" + who + '</p><div><button type="button" class="btn" data-a501-pass>Сменить пароль</button></div>' + noticeSettings());
    else if (/Гид/.test(name)) guide();
    else panel("Выйти", "<p>В макете вход не настоящий: вы остаётесь в системе.</p>");
  }, true);
  /* гид: разделы из меню роли с поиском по названию раздела и вкладки */
  function guide() {
    var S = window.HBShell, r = S.role();
    var items = S.visibleSections(r).map(function (sec) {
      var tabs = S.openTabs(sec, r);
      return '<li data-words="' + (sec.title + " " + tabs.map(function (t) { return t.title; }).join(" ")).toLowerCase() + '"><a href="' + tabs[0].file + '">' + sec.title + '</a> <span class="note">' + tabs.map(function (t) { return t.title; }).join(", ") + "</span></li>";
    }).join("");
    panel("Гид по платформе", '<input class="input" type="search" aria-label="Найти в гиде" placeholder="Найти раздел" data-a501-guide><ul>' + items + '</ul><p class="note" data-a501-none hidden>Ничего не найдено</p>');
  }
  document.addEventListener("input", function (e) {
    if (!e.target.matches || !e.target.matches("[data-a501-guide]")) return;
    var q = e.target.value.trim().toLowerCase(), any = false, box = e.target.closest("dialog");
    box.querySelectorAll("li[data-words]").forEach(function (li) { li.hidden = li.getAttribute("data-words").indexOf(q) < 0; any = any || !li.hidden; });
    box.querySelector("[data-a501-none]").hidden = any;
  });
  function myName() { var d = window.HBLIVE_DATA; return (d && d.people && d.people[roleNow()]) || ""; }
  /* отчёты: совет можно поручить прямо из разбора и из «Заявок без дела» (HBR-501 №36) */
  var WHO = { admin: "Анна Петрова", rpo: "Илья Волков", mpo: "Сергей Ким" }, lastConv = "";
  function assigned() { try { return JSON.parse(localStorage.getItem("hbmock-assign") || "{}"); } catch (e) { return {}; } }
  /* окно партнёру открывается по ссылке из отчёта: нажимаем ту же кнопку, что и на экране */
  if (/30-partnery-list/.test(location.pathname) && /[?&]open=p-write/.test(location.search)) setTimeout(function () {
    var b = document.querySelector('[data-open="p-write"]');
    if (b) b.click();
    var to = new URLSearchParams(location.search).get("to");
    if (to) setTimeout(function () { var h = document.querySelector("#p-write h2, dialog[open] h2"); if (h) h.textContent = "Написать: " + to; }, 400);
  }, 2200);
  /* выбор партнёра на 16 и 17 и список по странам на 30 строятся из того же списка, что окно передачи (HBR-501 №66) */
  function esc2(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function partnerLists() {
    if (!window.HBPartners || !window.HBLive) return;
    var P = window.HBPartners(), all = [];
    Object.keys(P).forEach(function (c) { P[c].forEach(function (x) { all.push({ c: c, mark: x[1], firm: x[2], name: x[3] }); }); });
    var bulk = document.getElementById("cb-p");
    if (bulk && !bulk.__a501) {
      bulk.outerHTML = '<hb-select id="cb-p" size="t" aria-label="Новый партнёр" placeholder="Новый партнёр" data-roles="admin rpo" search>' + all.map(function (x) { return '<hb-option mark="' + esc2(x.mark) + '" meta="' + esc2(x.firm + " · " + x.c) + '">' + esc2(x.name) + "</hb-option>"; }).join("") + "</hb-select>";
      document.getElementById("cb-p").__a501 = true;
    }
    [["ma-p-m1", "Таиланд", "Таиланду"], ["ma-p-m2", "Турция", "Турции"]].forEach(function (m) {
      var el = document.getElementById(m[0]);
      if (!el || el.__a501) return;
      var ok = (P[m[1]] || []).map(function (x) { return x[2]; });
      var opts = ok.map(function (f) { return '<hb-option value="' + esc2(f) + '">' + esc2(f) + " · допуск: " + m[1] + "</hb-option>"; })
        .concat(all.filter(function (x) { return ok.indexOf(x.firm) < 0; }).map(function (x) { return '<hb-option value="' + esc2(x.firm) + '" disabled>' + esc2(x.firm) + " · нет допуска к " + m[2] + "</hb-option>"; }));
      el.outerHTML = '<hb-select id="' + m[0] + '" label="Партнёр" placeholder="' + (ok.length ? "Выберите партнёра" : "По стране нет действующих партнёров") + '" required>' + opts.join("") + "</hb-select>";
      document.getElementById(m[0]).__a501 = true;
    });
    if (/30-partnery-list/.test(location.pathname)) {
      var tabs = document.querySelector('hb-tabs, .tabs[data-hb-tabs]'), host = document.querySelector(".kab__page");
      var html = '<h2 class="h4">Кому можно передать заявку</h2>' + Object.keys(P).map(function (c) {
        return "<p><b>" + c + "</b>: " + (P[c].length ? P[c].map(function (x) { return esc2(x[3] + " (" + x[2] + ")"); }).join(", ") : "действующих партнёров нет, договор расторгнут") + "</p>";
      }).join("");
      var box = document.getElementById("a501-bycountry");
      if (!box && host) { host.insertAdjacentHTML("beforeend", '<section class="panel stack stack--s" id="a501-bycountry"></section>'); box = document.getElementById("a501-bycountry"); }
      if (box && box.__h !== html) { box.__h = html; box.innerHTML = html; }
    }
  }
  setTimeout(partnerLists, 1400); setTimeout(partnerLists, 3400);
  document.addEventListener("hb-live-applied", function () { setTimeout(partnerLists, 300); });
  /* проверка кнопок (knopki-a): действия, которые раньше не давали видимого результата */
  function cellsOf(row) { return Array.prototype.map.call(row.querySelectorAll(".hbct__c"), function (c) { return c.textContent.trim(); }); }
  var lead = null, lastRow = null;
  function qual() { try { return JSON.parse(localStorage.getItem("hbmock-qual") || "{}"); } catch (e) { return {}; } }
  /* 95: шторка показывает человека из нажатой строки */
  function fillLead() {
    var d = document.getElementById("ref-card");
    if (!d || !lead) return;
    var h = d.querySelector("h2"); if (h) h.textContent = "Referral Lead · " + lead.id;
    var q = qual()[lead.id];
    var v = { "Клиент": lead.name, "Телефон": lead.phone, "Platform Opportunity ID": lead.po, "Страна": lead.country, "Проект": lead.project, "Статус": lead.status, "Агент": lead.agent, "Комиссия": lead.fee, "Дополнительная квалификация": q || lead.qual };
    d.querySelectorAll(".kv > *, dl > div, .fact").forEach(function (f) {
      var k = f.querySelector("dt, .kv__k, .fact__l"), val = f.querySelector("dd, .kv__v, .fact__v");
      if (k && val && v[k.textContent.trim()] !== undefined && val.textContent !== v[k.textContent.trim()]) val.textContent = v[k.textContent.trim()];
    });
  }
  function markRows() {
    var q = qual();
    document.querySelectorAll(".hbct__row").forEach(function (r) {
      var c = cellsOf(r);
      if (c[1] && q[c[1]]) r.querySelectorAll(".hbct__c")[8].firstElementChild.textContent = "Добавлена сотрудником";
    });
  }
  if (/95-zayavki-referral/.test(location.pathname)) setTimeout(markRows, 1800);
  window.HBGuards.push(function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    if (/95-zayavki-referral/.test(location.pathname)) {
      var row = t.closest(".hbct__row");
      if (row && !t.closest("dialog")) {
        var c = cellsOf(row);
        lead = { po: c[0], id: c[1], name: c[2], phone: c[3], country: c[4], project: c[5], status: c[7], qual: c[8], fee: c[9], agent: c[10] };
        setTimeout(fillLead, 120); setTimeout(fillLead, 500);
      }
      var save = t.closest("#ref-qual .btn--acc");
      if (save && lead) {
        var text = Array.prototype.map.call(document.querySelectorAll("#ref-qual input, #ref-qual textarea"), function (i) { return i.value.trim(); }).filter(Boolean).join("; ");
        if (!text) { e.preventDefault(); e.stopImmediatePropagation(); if (window.HBLive) HBLive.toast("Заполните хотя бы одно поле"); return; }
        var q = qual(); q[lead.id] = text; localStorage.setItem("hbmock-qual", JSON.stringify(q));
        setTimeout(function () { fillLead(); markRows(); }, 300);
      }
    }
    /* «Снять исполнителя»: сначала вопрос */
    var item = t.closest("[data-a501-ask]");
    if (item) {
      var q2 = item.getAttribute("data-a501-ask").split("|"), op = item.getAttribute("data-a501-run"), ctx = item.closest(".hbct__row") || lastRow;
      ask(q2[0], q2[1], "Снять", "Оставить", function () { window.HBLive.run(op, ctx); });
      return;
    }
    if (t.closest('.hbct__row button[aria-haspopup="menu"]')) lastRow = t.closest(".hbct__row");
    /* переписка по другому номеру: номер спрашиваем */
    var bind = t.closest("[data-a501-bind]");
    if (bind) {
      var box = bind.parentNode;
      if (!box.querySelector("[data-a501-phone]")) {
        box.insertAdjacentHTML("beforeend", '<span class="row--gap" data-a501-phonebox><input class="input" type="tel" aria-label="Второй номер клиента" placeholder="+7 700 000 00 00" data-a501-phone><button type="button" class="btn btn--s btn--acc" data-hb-proxy data-a501-bind2>Привязать</button></span><span class="note" data-a501-bound></span>');
        box.querySelector("[data-a501-phone]").focus();
      }
      return;
    }
    var go = t.closest("[data-a501-bind2]");
    if (go) {
      var wrap = go.closest("[data-a501-phonebox]").parentNode, inp = wrap.querySelector("[data-a501-phone]"), num = inp.value.trim();
      if (num.replace(/\D/g, "").length < 10) { if (window.HBLive) HBLive.toast("Введите номер целиком"); inp.focus(); return; }
      wrap.querySelector("[data-a501-bound]").textContent = "Привязана переписка по номеру " + num;
      wrap.querySelector("[data-a501-phonebox]").remove();
      if (window.HBLive) HBLive.toast("Переписка по номеру " + num + " привязана к заявке");
      return;
    }
    var jump = t.closest("[data-a501-jump]");
    if (jump) { e.preventDefault(); e.stopImmediatePropagation(); var to = document.getElementById(jump.getAttribute("data-a501-jump")); if (to) to.scrollIntoView({ block: "start" }); return; }
    /* ссылки-заглушки не открывают копию страницы */
    var stub = t.closest('a[href="#"][target="_blank"], a[href="#bitrix"][target="_blank"]');
    if (stub) {
      e.preventDefault();
      var name = stub.parentNode.querySelector(".hbct__l1");
      if (stub.getAttribute("href") === "#bitrix") { if (window.HBLive) HBLive.toast("В демо: здесь откроется заявка в Bitrix24"); }
      else panel((name ? name.textContent : "Документ").replace(/</g, "&lt;"), "<p>Демонстрационный документ. В админке здесь открывается файл.</p>");
      e.stopImmediatePropagation();
    }
    /* «Срок уже прошёл»: показываем отобранное */
    var due = t.closest("button");
    if (due && /21-zayavki-deals/.test(location.pathname) && due.textContent.indexOf("Срок уже прошёл") >= 0) setTimeout(function () {
      var list = Array.prototype.filter.call(document.querySelectorAll(".hbct"), function (h) { return h.getClientRects().length && due.compareDocumentPosition(h) & 4; });
      var last = list[list.length - 1]; if (last) last.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 300);
  });
  /* имя клиента без своей карточки открывает его заявку, а не общий список */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('.hbct__row a[href="25-zayavki-card-client.html"]');
    if (!a || e.defaultPrevented) return;
    var row = a.closest(".hbct__row"), own = row.closest("[data-ent]") || row, ent = own.getAttribute("data-ent");
    if (!ent || !window.HBMock || !window.HBMock.openCard) return;
    e.preventDefault(); window.HBMock.openCard(ent, a);
  });
  /* ссылка со «Сводки» с отбором: применяем тот же отбор, что у плитки экрана */
  var from = new URLSearchParams(location.search);
  if (from.get("f") || from.get("jump")) setTimeout(function () {
    var f = from.get("f");
    if (f) {
      var tile = Array.prototype.filter.call(document.querySelectorAll("[data-l-filter]"), function (x) { return x.getAttribute("data-l-filter") === f; })[0];
      var list = f.split("|")[0], cond = f.slice(list.length + 1);
      if (tile) { if (tile.getAttribute("aria-pressed") !== "true") tile.click(); }
      else if (/26-perepiski|19-zayavki|17-zayavki/.test(location.pathname)) {
        var box = document.getElementById(list);
        if (box) box.querySelectorAll(".hbct__row[data-ent]").forEach(function (r) {
          var e = r.getAttribute("data-ent"), ok = cond.split("&").every(function (c) { var m = /\.(\w+)=(.*)$/.exec(c.trim()); return !m || m[2].split(",").indexOf(String(window.HBLive.get(e, m[1]))) >= 0; });
          r.classList.toggle("a501-hide", !ok);
        });
        var head = box && box.parentNode;
        if (head && !head.querySelector("[data-a501-all]")) box.insertAdjacentHTML("beforebegin", '<p class="row--gap" data-a501-all><span class="note">Показаны только те, что посчитаны на «Сводке»</span> <a class="btn btn--s" href="' + location.pathname.split("/").pop() + '">Показать все</a></p>');
      }
    }
    if (from.get("jump") === "pq") { var q = document.querySelector('[data-ent^="pq:"]'); var panel = q && q.closest("hb-panel, .panel"); if (panel) panel.scrollIntoView({ block: "start" }); }
  }, 2400);
  var onlyFree = false;
  document.addEventListener("click", function (e) {
    var f = e.target.closest && e.target.closest("[data-a501-free]");
    if (!f) return;
    onlyFree = !onlyFree; f.setAttribute("aria-pressed", String(onlyFree)); reportButtons();
  });
  function reportButtons() {
    var can = /^(admin|rpo|mpo)$/.test(roleNow()), a = assigned();
    if (/06-obzor-otchety-convo/.test(location.pathname)) {
      Object.keys(a).forEach(function (k) {
        var row = document.querySelector('.hbct__row[data-ent="' + k + '"] .hbct__l1');
        if (row && !row.parentNode.querySelector("[data-a501-mark]")) row.parentNode.insertAdjacentHTML("beforeend", '<span class="hbct__l2" data-a501-mark>Поручено: ' + a[k] + "</span>");
      });
      var chips = document.querySelector('[data-l-filter^="cv-feed|"]');
      chips = chips && chips.parentNode;
      var group = document.querySelector('.chips[aria-label="Фильтр диалогов"]') || chips;
      if (group && !group.querySelector("[data-a501-free]")) group.insertAdjacentHTML("beforeend", '<button type="button" class="pill" aria-pressed="' + onlyFree + '" data-hb-proxy data-a501-free>Не поручено</button>');
      document.querySelectorAll('.hbct__row[data-ent^="cvd:"]').forEach(function (r) { r.classList.toggle("a501-hide", onlyFree && !!a[r.getAttribute("data-ent")]); });
      if (!can) return;
      document.querySelectorAll('dialog[id^="conv-"], [id^="conv-"] dialog').forEach(function (d) {
        var body = d.querySelector(".drawer__body, .drawer__b") || d;
        if (!body.querySelector("[data-a501-assign]")) body.insertAdjacentHTML("afterbegin", '<div class="row--gap"><button type="button" class="btn btn--acc" data-hb-proxy data-a501-assign="">Поручить партнёру</button><span class="note" data-a501-state></span></div>');
        var st = body.querySelector("[data-a501-state]"), t = a[lastConv] ? "Поручено: " + a[lastConv] : "Никому не поручено";
        if (st.textContent !== t) st.textContent = t;
        var num = /(\d+)$/.exec(lastConv || "");
        if (num) {
          var link = body.querySelector("[data-a501-app]");
          if (!link) { st.insertAdjacentHTML("beforebegin", '<a class="btn" data-a501-app>Открыть заявку</a>'); link = body.querySelector("[data-a501-app]"); }
          link.href = "23-zayavki-card-cs.html?card=app:" + num[1];
        }
      });
    }
    if (/03-obzor-otchety-speed/.test(location.pathname)) {
      /* заявка открывается из строки; красному партнёру можно написать */
      document.querySelectorAll("#speed-problem > .hbct__row").forEach(function (r) {
        var n = /(\d+)/.exec(r.querySelector(".hbct__l1").textContent), cell = r.lastElementChild;
        if (n && !cell.querySelector("[data-a501-app]")) cell.insertAdjacentHTML("beforeend", ' <a class="btn btn--s" data-a501-app href="23-zayavki-card-cs.html?card=app:' + n[1] + '">Открыть</a>');
      });
      if (can) document.querySelectorAll('[id^="speed-partners"] > .hbct__row').forEach(function (r) {
        var cell = r.lastElementChild;
        if (r.getAttribute("data-tone") !== "err" && !/--err/.test(r.className)) return;
        if (!cell.querySelector("[data-a501-write]")) cell.insertAdjacentHTML("beforeend", ' <a class="btn btn--s" data-a501-write href="30-partnery-list.html?open=p-write&to=' + encodeURIComponent(r.querySelector(".hbct__l1").textContent) + '">Написать партнёру</a>');
      });
    }
    if (/03-obzor-otchety-speed/.test(location.pathname) && can) {
      document.querySelectorAll("#speed-problem > .hbct__row").forEach(function (r) {
        var cell = r.lastElementChild, id = r.querySelector(".hbct__l1").textContent;
        if (cell.querySelector("[data-a501-assign]") || cell.querySelector("[data-a501-mark]")) return;
        cell.insertAdjacentHTML("afterbegin", a[id] ? '<span class="hbct__l2" data-a501-mark>Поручено: ' + a[id] + "</span>" : '<button type="button" class="btn btn--s" data-hb-proxy data-a501-assign="' + id + '">Назначить шаг</button> ');
      });
    }
  }
  function assignForm(key) {
    var advice = /06-/.test(location.pathname) ? "Связаться с клиентом, отправить подборку с ценами и назначить показ" : "Назначить следующее дело по заявке";
    panel("Поручить", '<fieldset class="choices"><legend>Кому</legend>' + Object.keys(WHO).map(function (r, i) { return '<label class="radio"><input type="radio" name="a501-as" value="' + r + '"' + (i ? "" : " checked") + "><span>" + WHO[r] + "</span></label>"; }).join("") + '</fieldset><label class="field"><span class="field__l">Что сделать</span><textarea class="textarea" rows="3" data-a501-task>' + advice + '</textarea></label><label class="field"><span class="field__l">Срок</span><input class="input" type="date" value="2026-12-14" min="2026-12-14" data-a501-due></label><div><button type="button" class="btn btn--acc" data-a501-do="' + key + '">Поручить</button></div>');
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    var row = t.closest('.hbct__row[data-ent^="cvd:"]'); if (row) lastConv = row.getAttribute("data-ent");
    var open = t.closest("[data-a501-assign]"), go = t.closest("[data-a501-do]");
    if (open) { assignForm(open.getAttribute("data-a501-assign") || lastConv); return; }
    if (go) {
      var box = document.getElementById("a501-panel"), key = go.getAttribute("data-a501-do"), to = box.querySelector("input:checked").value;
      var what = box.querySelector("[data-a501-task]").value.trim().replace(/[;|]/g, ","), due = box.querySelector("[data-a501-due]").value;
      if (!what) { HBLive.toast("Напишите, что сделать"); return; }
      var id = "rem:ask-" + Date.now(), num = /(\d+)$/.exec(key);
      var rec = { exists: "1", owner: to, date: due, time: "18:00", text: "Поручено по заявке " + (num ? num[1] : "") + ": " + what };
      Object.keys(rec).forEach(function (f) { HBLive.set(id, f, rec[f]); });
      var a = assigned(); a[key] = WHO[to] + ", до " + due.split("-").reverse().join(".") + " 18:00"; localStorage.setItem("hbmock-assign", JSON.stringify(a));
      box.close(); HBLive.toast("Поручено: " + a[key]);
      document.querySelectorAll("[data-a501-assign]").forEach(function (b) { if (b.getAttribute("data-a501-assign") === key) b.remove(); });
    }
    setTimeout(reportButtons, 250);
  });
  setTimeout(reportButtons, 1500); setTimeout(reportButtons, 3500);
  var PLACE = { cold: ["в холодной базе", "13-zayavki-b2b-cold.html"], unc: ["в неразобранных", "08-zayavki-unclassified.html"] };
  function others(ent) {
    var own = contact(ent), out = [];
    Object.keys(seed()).forEach(function (k) {
      var type = k.split(":")[0];
      if (!PLACE[type] || k === ent || H(k, "exists") === "0") return;
      var st = H(k, "status");
      if (type === "cold" ? !/^(calling|answered|nurturing)$/.test(st) : st === "done") return;
      var c = contact(k);
      if (c.req === own.req || !((own.phone && c.phone === own.phone) || (own.mail && own.mail !== "-" && c.mail === own.mail))) return;
      var who = type === "cold" ? H(k, "caller") : H(k, "owner");
      out.push({ type: type, who: who && who !== "-" ? who : "", url: PLACE[type][1], place: PLACE[type][0] });
    });
    return out;
  }
  function line(o) {
    return "Есть и " + o.place + (o.who ? (o.type === "cold" ? ": звонит " : ": ведёт ") + o.who : "");
  }
  function paint() {
    all("#unc-list > .hbct__row, #sorting-list > .hbct__row, #cold-list > .hbct__row").forEach(function (row) {
      var ent = row.getAttribute("data-ent"), cell = row.querySelector(':scope > .hbct__c[data-label="Клиент"]') || row.querySelector(":scope > .hbct__c");
      if (!cell || !/^(unc|cold|req|app):/.test(ent)) return;
      var list = others(ent), a = cell.querySelector("[data-other]");
      if (!list.length) { if (a) a.remove(); return; }
      var o = list[0];
      if (!a) { a = document.createElement("a"); a.setAttribute("data-other", ""); a.className = "hbct__l2"; cell.appendChild(a); }
      if (a.getAttribute("href") !== o.url) a.setAttribute("href", o.url);
      if (a.textContent !== line(o)) a.textContent = line(o);
    });
  }

  /* ---------- окно с вопросом ---------- */
  function ask(title, text, yes, no, go) {
    var old = document.getElementById("a501-ask");
    if (old) old.remove();
    var d = document.createElement("hb-modal");
    d.id = "a501-ask"; d.setAttribute("title", title); d.setAttribute("size", "s"); d.setAttribute("stack", "");
    d.innerHTML = '<p></p><button slot="foot" type="button" class="btn" data-hb-close></button><button slot="foot" type="button" class="btn btn--acc" data-hb-close data-hb-proxy data-yes></button>';
    d.querySelector("p").textContent = text;
    d.querySelector("[data-hb-close]").textContent = no;
    d.querySelector("[data-yes]").textContent = yes;
    document.body.appendChild(d);
    setTimeout(function () {
      var el = document.getElementById("a501-ask");
      el.addEventListener("click", function (e) { if (e.target.closest("[data-yes]")) setTimeout(go, 0); });
      window.HB.open(el, document.body);
    }, 0);
  }

  /* «Взять» клиента, которому уже звонит другой: сначала вопрос */
  var passed = null;
  window.HBGuards.push(function (e) {
    var b = e.target.closest && e.target.closest('#unc-list button[data-act*="$.owner={me}"]');
    if (!b || b === passed) { passed = null; return; }
    var o = others(b.closest("[data-ent]").getAttribute("data-ent")).filter(function (x) { return x.who && x.who !== me(); })[0];
    if (!o) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var first = o.who.split(" ")[0];
    ask("Взять себе?", "Этому клиенту уже " + (o.type === "cold" ? "звонит " : "занимается ") + o.who + ". Взять себе?", "Взять себе", "Оставить " + (DATIVE[first] || o.who),
      function () { passed = b; b.click(); });
  });

  /* ---------- свой шаг сотрудника при смене этапа не закрываем молча ---------- */
  document.addEventListener("hb-own-step", function (e) {
    var d = e.detail;
    ask("Закрыть ваше дело?", "Этап сменился. Сейчас записано: «" + d.keep + "». Заменить на «" + d.next.nextText + "»?", "Заменить", "Оставить моё", function () {
      Object.keys(d.next).forEach(function (f) { window.HBLive.set(d.ent, f, d.next[f]); });
    });
  });

  var timer = 0;
  function soon() { clearTimeout(timer); timer = setTimeout(paint, 100); }
  document.addEventListener("hb-live-applied", soon);
  soon();
})();
