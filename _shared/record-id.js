/* ID записи с «Копировать» в подборках и выплатах (HBR-269, Ирина и Ксения). ID вымышленный и постоянный для записи. */
(function () {
  window.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-rid-copy]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var id = b.getAttribute("data-rid-copy");
    var done = function () { window.HBLive.toast("Скопировано: " + id); };
    var fail = function () { window.HBLive.toast("Не скопировалось, выделите вручную: " + id); };
    if (navigator.clipboard) navigator.clipboard.writeText(id).then(done, fail); else fail();
  }, true);
  /* в шторке: ID той записи, из строки которой её открыли */
  var last = "";
  window.addEventListener("click", function (e) {
    var row = e.target.closest && e.target.closest(".hbct__row");
    if (row) { var cell = row.querySelector("[data-rid-copy]"); if (cell) last = cell.getAttribute("data-rid-copy"); }
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll("dialog[open] [data-rid-box]"), function (box) {
        if (!last) return;
        box.querySelector("[data-rid-text]").textContent = last;
        box.querySelector("[data-rid-copy]").setAttribute("data-rid-copy", last);
        box.hidden = false;
      });
    }, 80);
  }, true);
})();
