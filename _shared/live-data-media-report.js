/* Данные демо страницы 90 «Медиапартнёры» (вымышленные). Расход Meta по дням кампании и лиды с ID лида Meta; набор строится одинаково при каждой загрузке.
   Сущности заявки заводятся только для открываемой карточки (?card=app:HB-41xxx), чтобы не менять счётчики других страниц. */
(function () {
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  var DAY = 86400000;
  var PARTNERS = [["Tavrel Media", "MP-0038"], ["Nova Ads", "MP-0042"], ["Atlas Media", "MP-0029"], ["Delta Reach", "MP-0033"]];
  /* id, партнёр, название, страна, начало, конец, расход в день, лидов */
  var CAMPS = [
    ["c1", "Tavrel Media", "Dubai Q4 Lead Ads", "ОАЭ", "2026-10-01", "2026-12-12", 38, 46],
    ["c2", "Tavrel Media", "Phuket Villas", "Таиланд", "2026-11-02", "2026-12-12", 29, 24],
    ["c4", "Nova Ads", "Dubai Reels", "ОАЭ", "2026-10-12", "2026-11-30", 22, 31],
    ["c5", "Nova Ads", "Antalya Investment", "Турция", "2026-11-09", "2026-11-30", 17, 14],
    ["c6", "Atlas Media", "Cyprus Residency", "Кипр", "2026-10-05", "2026-11-28", 26, 18],
    ["c7", "Delta Reach", "Dubai Off-plan", "ОАЭ", "2026-11-16", "2026-12-06", 33, 6]
  ];
  var NAMES = ["Абаев", "Бекова", "Власов", "Гусева", "Дьяков", "Ершова", "Жаров", "Зотова", "Исаев", "Карпова", "Ломов", "Миронова", "Носов", "Орлова", "Попов", "Рябова", "Седов", "Титова", "Уваров", "Фролова"];
  var spend = [], leads = [], n = 0;
  /* декабрь сверен со страницей 68: расход месяца и число заявок Meta по партнёру; доли по кампаниям */
  var DEC = { c1: [1900, 131], c2: [1220, 81], c7: [1480, 96] };
  CAMPS.forEach(function (c) {
    var a = Date.parse(c[4]), b = Date.parse(c[5]), days = Math.round((b - a) / DAY) + 1;
    var dec = Date.parse("2026-12-01"), rows = [];
    for (var t = a; t <= b; t += DAY) rows.push({ camp: c[0], date: iso(t), usd: Math.round(c[6] * (0.7 + rnd() * 0.6)) });
    var d = rows.filter(function (x) { return x.date >= "2026-12-01"; });
    if (DEC[c[0]]) {
      var total = DEC[c[0]][0], have = d.reduce(function (s, x) { return s + x.usd; }, 0), given = 0;
      d.forEach(function (x, k) { x.usd = k === d.length - 1 ? total - given : Math.round(x.usd * total / have); given += x.usd; });
    }
    spend = spend.concat(rows);
    function lead(from, to) {
      var uniq = rnd() > 0.12, qual = uniq && rnd() < 0.5, hot = qual && rnd() < 0.4, work = uniq && rnd() < (qual ? 0.8 : 0.2), win = work && qual && rnd() < 0.18;
      n++;
      leads.push({ id: "HB-" + (41000 + n), meta: String(1202300000000000 + Math.floor(rnd() * 1e11)), camp: c[0], date: iso(from + Math.floor(rnd() * (Math.round((to - from) / DAY) + 1)) * DAY),
        name: "Клиент " + "АБВГДЕИКМНОПРСТ".charAt(Math.floor(rnd() * 15)) + ". " + NAMES[Math.floor(rnd() * NAMES.length)], uniq: uniq, qual: qual, hot: hot, work: work, win: win });
    }
    if (a < dec) for (var i = 0; i < c[7]; i++) lead(a, Math.min(b, dec - DAY));
    else if (!DEC[c[0]]) for (var j = 0; j < c[7]; j++) lead(a, b);
    if (DEC[c[0]]) for (var k = 0; k < DEC[c[0]][1]; k++) lead(Math.max(a, dec), b);
  });
  window.HB_MEDIA = { partners: PARTNERS, camps: CAMPS.map(function (c) { return { id: c[0], partner: c[1], name: c[2], country: c[3] }; }), spend: spend, leads: leads };

  var m = /[?&]card=app(?::|%3A)(HB-41\d{3})/i.exec(window.location.search);
  if (!m || !window.HBLiveDefine) return;
  var l = leads.filter(function (x) { return x.id === m[1]; })[0];
  if (!l) return;
  var c = window.HB_MEDIA.camps.filter(function (x) { return x.id === l.camp; })[0];
  var code = PARTNERS.filter(function (p) { return p[0] === c.partner; })[0][1];
  var d = l.date.split("-").reverse().join("."), num = l.id.slice(3);
  var seedObj = {};
  seedObj["client:mr-" + num] = { name: l.name, phone: "+971 50 000 " + num.slice(1, 3) + " " + num.slice(3), email: "lead" + num + "@example.com" };
  seedObj["app:" + l.id] = { kind: "country", status: l.win ? "won" : l.work ? "in-work" : l.qual ? "qualification" : "new", step: l.win ? "won" : l.work ? "selection" : l.qual ? "contact" : "new", chan: "media", client: "client:mr-" + num,
    po: "PO-" + (20000 + Number(num) - 41000), country: c.country, head: c.country, cc: c.country, created: d, number: l.id, leadNo: l.id, mpId: code,
    provider: code + " (" + c.partner + ")", platform: "Meta Ads", typeSource: "B2C", source: "Facebook", campaign: c.name, form: "Meta Lead Ads",
    transferCat: l.hot ? "Hot" : l.qual ? "Warm" : "Cold", partner: "-", counted: "1", hasInfo: "1" };
  window.HBLiveDefine({ seed: seedObj });
})();
