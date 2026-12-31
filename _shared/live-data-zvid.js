/* Какие заявки входят во вкладки «B2C», «B2B агентов», «Медиапартнёры», «Партнёры» (все уровни, HBR-500): признаки v11, v12, v15, v16.
   Считается по уже объявленным данным, поэтому файл грузится последним. */
(function () {
  "use strict";
  var seed = window.HBLIVE_DATA.seed, add = {};
  function inRoot(k, flag) {
    for (var e = k, i = 0; e && seed[e] && i < 6; e = seed[e].parent, i++) if (seed[e][flag] === "1") return true;
    return false;
  }
  Object.keys(seed).forEach(function (k) {
    if (!/^(req|app|prj):/.test(k)) return;
    var v = {};
    if (inRoot(k, "r11")) v.v11 = "1";
    if (inRoot(k, "r12")) v.v12 = "1";
    if (inRoot(k, "r15")) v.v15 = "1";
    if (/^(app|prj):/.test(k) && inRoot(k, "r16")) v.v16 = "1";
    if (v.v11 || v.v12 || v.v15 || v.v16) add[k] = v;
  });
  /* Д30: вымышленные нарушения качества обработки, только у стран с назначенным клоузером */
  var Q = { "app:HB-30150": "idle", "app:HB-30119": "nocontact", "app:HB-30141": "idle", "app:HB-30160": "fewtries" };
  Object.keys(Q).forEach(function (k) { if (add[k]) add[k].qflags = Q[k]; });
  /* проект заявки для отбора в «B2B агентов»: берётся из узла «Project», родители находят его через дочерние */
  Object.keys(seed).forEach(function (k) {
    if (/^prj:/.test(k) && seed[k].country) (add[k] = add[k] || {}).project = seed[k].country.split(/,| · /)[0];
  });
  /* заявка из Bitrix24 без источника, заведённая оператором обзвона, видна в «Неразобранных» */
  add["req:PO-20898"] = { bitrix: "61907" };
  window.HBLiveDefine({ seed: add });
})();
