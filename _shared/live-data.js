/* Данные демо режима «Обычная админка» (спецификация: _shared/LIVE.md, раздел 2).
   window.HBLIVE_DATA = { types, seed, people }:
     types  - по типу сущности словарь значений полей: { app: { fields: { status: { values: { new: { label: "Новая", status: "new" }, viewing: { label: "Показ", tone: "info" } } } } } };
              у значения либо status (ключ словаря STATUS в hb.js), либо tone (ok|warn|err|info|neutral) и label;
     seed   - начальные поля сущностей: { "app:HB-30141": { status: "in-work", partner: "Emirates Homes LLC" } }, exists: "0" у заготовки;
     people - имя сотрудника для каждой роли (подписывает события истории).
   Другие файлы и сами страницы дополняют данные вызовом HBLiveDefine({ types, seed, people }): глубокое слияние, поздние значения побеждают.
   Загружается из mock.js перед live.js, только в режиме «Обычная админка». */
(function () {
  "use strict";
  function deepMerge(dst, src) {
    if (!src || typeof src !== "object") return dst;
    Object.keys(src).forEach(function (k) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") return;
      var v = src[k];
      if (v && typeof v === "object" && !Array.isArray(v)) {
        if (!dst[k] || typeof dst[k] !== "object" || Array.isArray(dst[k])) dst[k] = {};
        deepMerge(dst[k], v);
      } else dst[k] = v;
    });
    return dst;
  }

  var base = {
    types: {},
    seed: {},
    people: {
      admin: "Анна Петрова", fin: "Мария Соколова", rpo: "Дмитрий Орлов", mpo: "Елена Ким",
      rk: "Ольга Назарова", mk: "Игорь Лебедев", rm: "Сергей Волков", mar: "Татьяна Белова",
      smm: "Алина Громова", mi: "Павел Руденко", compl: "Наталья Власова", utv: "Андрей Кузнецов"
    }
  };

  /* уже объявленное страницей или другим файлом до этого места остаётся поверх */
  window.HBLIVE_DATA = deepMerge(base, window.HBLIVE_DATA || {});

  /* файлы данных разделов: mock.js грузит их по порядку после этого файла (нет файла - пропускает) */
  window.HBLIVE_FILES = ["live-data-obzor.js", "live-data-zayavki.js", "live-data-perepiski.js", "live-data-cards.js", "live-data-partnery.js", "live-data-agenty.js",
    "live-data-katalog.js", "live-data-dengi.js", "live-data-marketing.js", "live-data-sayt.js", "live-data-sistema.js",
    "live-data-prod-a.js", "live-data-prod-b.js", "live-data-prod-c.js",
    "live-data-budget.js", "live-data-media-report.js", "live-data-calendar.js", "live-data-orchestrator.js", "live-data-istorii.js", "live-data-zvid.js"];

  window.HBLiveDefine = function (x) { deepMerge(window.HBLIVE_DATA, x); };

  /* очередь заглушки из mock.js: вызовы, сделанные до загрузки этого файла */
  var pend = window.HBLIVE_PENDING;
  if (pend && pend.length) { window.HBLIVE_PENDING = []; pend.forEach(function (x) { window.HBLiveDefine(x); }); }
})();
