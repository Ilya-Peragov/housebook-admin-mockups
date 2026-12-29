/* Данные демо: правки «заявки как на проде» (brief-prod.md), исполнитель c. Глубокое слияние с остальными файлами. */
HBLiveDefine({ types: {}, seed: {
  /* 26: беседа с Ириной Соколовой связана с Request «58210» (так в тексте панели), карточка открывает именно его */
  "dlg:d1": { "card": "req:58210" },
  /* 20: партнёр в карточке равен строке списка («Мехмет Языджи, Antalya Prime», «Жуан Силва, Lisboa Homes») */
  "app:HB-30288": { "partner": "partner:antalya-prime", "partnerFull": "Мехмет Языджи (Antalya Prime)", "accept": "accepted" },
  "app:HB-30310": { "partner": "partner:lisboa-homes", "partnerFull": "Жуан Силва (Lisboa Homes)", "accept": "accepted" },
  /* 17: записи распределения говорят, у кого заявка сейчас: HB-30169 переназначена на Palm Real Estate, у HB-30127 дальше Gulf Key Realty */
  "app:HB-30169": { "partner": "partner:palm-real", "partnerFull": "Лейла Насер (Palm Real Estate)", "accept": "waiting" },
  "app:HB-30127": { "partner": "partner:gulf-key", "partnerFull": "Рашид Хан (Gulf Key Realty)", "accept": "waiting" }
} });

/* Второй проход (14.12.2026, исполнитель «Г. Данные 2»): расхождения списков 13, 17, 18, 20, 27 с карточкой, путь и Sourcer.
   20: у броней своё состояние (подпись «Бронь действует» в поле state брони), статус заявки один везде: HB-30288 Договор, HB-30310 Бронь.
   17: конфликт 2 по ОАЭ (HB-30133 и HB-30136), конфликт 1 по одному клиенту (HB-30118 и HB-30127). 27: телефон и исход сессий как у карточки. */
HBLiveDefine({ types: { bk: { fields: { state: { values: { active: { label: "Бронь действует", status: "booking" } } } } } }, seed: {
  "app:HB-30310": {"status":"booking","step":"booking","stage":"agreed-booking","stReason":"Клиент согласился на платную бронь","pausedFrom":"booking"},
  "cls:c1": {"outcome":"Иное"},
  "cls:c2": {"outcome":"Отказ","phone":"+971 50 000 00 04"},
  "req:cl_b4ff9f": {"status":"lost","step":"lost","lostReason":"not-target","stReason":"Клиент просил не звонить","pausedFrom":"lost"},
  "prj:30326": {"number":"HB-30326","title":"HB-30326"},
  "prj:30328": {"number":"HB-30328","title":"HB-30328"},
  "app:HB-30139": {"rid":"co_41d0aa","path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-30169": {"rid":"co_5d19b2","path":"Прямая ссылка агента: Ольга Ким (Kim Estate)","sourcerFull":"Ольга Ким, Kim Estate","sourcerName":"Ольга Ким","sourcerCo":"Kim Estate"},
  "app:HB-30122": {"rid":"co_0e55d4","path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-30108": {"rid":"co_b18e03","path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-29004": {"rid":"co_93a7c1","path":"Прямая ссылка агента: Ольга Ким (Kim Estate)"},
  "app:HB-30320": {"rid":"co_8f21a","path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-30321": {"rid":"co_71c0d","path":"Прямая ссылка агента: Ирина Соколова (Prime Realty)"},
  "app:HB-30332": {"rid":"co_5b9e4","path":"Прямая ссылка агента: Ирина Соколова (Prime Realty)"},
  "app:HB-30118": {"rid":"co_5d19e2"},
  "app:HB-30127": {"rid":"co_88a0f4","client":"client:kovaleva","clientName":"Галина Ковалёва","clientPhone":"+7 702 000 00 04","path":"Прямая ссылка агента: Ирина Соколова (Prime Realty)","sourcerFull":"Ирина Соколова, Prime Realty","sourcerName":"Ирина Соколова","sourcerCo":"Prime Realty"},
  "app:HB-30133": {"rid":"co_a3f610","path":"Прямая ссылка агента: Марат Алиев (Alma Invest)","sourcerFull":"Марат Алиев, Alma Invest","sourcerName":"Марат Алиев","sourcerCo":"Alma Invest"},
  "app:HB-30136": {"cnContact":"12.12.2026 08:01, дозвонился","kind":"country","status":"in-work","chan":"b2b","partner":"partner:palm-real","accept":"accepted","country":"ОАЭ, Абу-Даби","counted":"0","created":"12.12.2026 07:29","title":"HB-30136","sub":"ОАЭ, Абу-Даби","clientName":"Сергей Гордеев","clientPhone":"+971 52 000 00 53","sourcerName":"Марат Алиев","sourcerCo":"Alma Invest","sourcerFull":"Марат Алиев, Alma Invest","partnerFull":"Лейла Насер (Palm Real Estate)","dateSent":"12.12.2026","sentFull":"12.12.2026, 07:29","idLine":"HB-30136","today":"0","parentRef":"-","parentRef2":"-","multiAgent":"0","number":"HB-30136","head":"ОАЭ · Абу-Даби","dateText":"12 декабря","sentLong":"12 декабря 2026","createdLong":"12 декабря 2026, 07:29","client":"client:gordeev-s","step":"selection","contactWith":"client","typeSource":"B2B","cat":"Platform","source":"Sourcer Portal","form":"Sourcer Transfer","provider":"не рекламная заявка","platform":"не рекламная заявка","rid":"co_a3f611","bitrix":"61519","budget":"450 000 - 600 000 USD","criteria":"Квартира в новостройке, рассрочка от застройщика","rooms":"3","goal":"Сохранение капитала","agentComment":"Клиент ждёт подборку, готов к показам на следующей неделе.","sourcer":"agent:usr_b7e310","srcLine":"Sourcer Portal","developer":"Nakheel","transferCat":"-","path":"Прямая ссылка агента: Марат Алиев (Alma Invest)","scoreLine":"72 балла, доля 35%","stage":"preparing","stReason":"Партнёр подбирает объекты","stComment":"0","stBy":"Сергей Ким, 12.12.2026","pauseUntil":"-","pauseReason":"-","pausedFrom":"selection","po":"PO-10790","tkind":"B2B","cc":"ОАЭ","mpId":"-","acceptedAt":"12.12.2026 07:41","acceptSla":"12 из 15 мин","sla":"ok"},
  "app:HB-30197": {"path":"Прямая ссылка агента: Ольга Ким (Kim Estate)","sourcerFull":"Ольга Ким, Kim Estate","sourcerName":"Ольга Ким","sourcerCo":"Kim Estate"},
  "app:HB-30198": {"path":"Прямая ссылка агента: Ольга Ким (Kim Estate)","sourcerFull":"Ольга Ким, Kim Estate","sourcerName":"Ольга Ким","sourcerCo":"Kim Estate"},
  "req:58485": {"path":"Прямая ссылка агента: Марат Алиев (Alma Invest)","sourcerFull":"Марат Алиев, Alma Invest","sourcerName":"Марат Алиев","sourcerCo":"Alma Invest"},
  "app:HB-30199": {"path":"Прямая ссылка агента: Марат Алиев (Alma Invest)"},
  "app:HB-30144": {"path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-30153": {"path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-30200": {"path":"Прямая ссылка агента: Ольга Ким (Kim Estate)"},
  "app:HB-30201": {"path":"Прямая ссылка агента: Марат Алиев (Alma Invest)"},
  "app:HB-30162": {"path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-30202": {"path":"Прямая ссылка агента: Ирина Соколова (Prime Realty)"},
  "app:HB-30088": {"path":"Прямая ссылка агента: Ирина Соколова (Prime Realty)"},
  "app:HB-29977": {"path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-29850": {"path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-29702": {"path":"Прямая ссылка агента: Марат Алиев (Alma Invest)"},
  "app:HB-30112": {"path":"Прямая ссылка агента: Ирина Соколова (Prime Realty)"},
  "app:HB-30104": {"path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-30095": {"path":"Прямая ссылка агента: Ольга Ким (Kim Estate)"},
  "app:HB-30071": {"path":"Прямая ссылка агента: Ирина Соколова (Prime Realty)"},
  "app:HB-30049": {"path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-30033": {"path":"Прямая ссылка агента: Ольга Ким (Kim Estate)"},
  "app:HB-30018": {"path":"Прямая ссылка агента: Марат Алиев (Alma Invest)"},
  "app:HB-30012": {"path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-29979": {"path":"Прямая ссылка агента: Марат Алиев (Alma Invest)"},
  "app:HB-29931": {"path":"Прямая ссылка агента: Марат Алиев (Alma Invest)"},
  "app:HB-29902": {"path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-30331": {"path":"Прямая ссылка агента: Артём Белов (Белов Недвижимость)"},
  "app:HB-30096": {"path":"Прямая ссылка агента: Денис Орлов (Orlov Estate)"},
  "app:HB-30102": {"path":"Прямая ссылка агента: Марат Алиев (Alma Invest)"},
  "req:rq_e1f44": {"path":"Рекламная форма на сайте, прямой переход"}
} });

/* 16 «Потерянные у партнёра»: строка помнит, кто пропустил заявку (lostBy, lostHow), а карточка показывает, кто ведёт её сейчас.
   HB-30133 по 16 переназначена 06.12.2026 09:47 на Рашида Хана (Gulf Key Realty): так и в карточке и на 17 (конфликт 2). */
HBLiveDefine({ types: { app: { fields: { lostHow: { values: { timeout: { label: "Не принял за срок", tone: "warn" }, refused: { label: "Отказался", tone: "err" } } } } } }, seed: {
  "app:HB-30133": {"cnContact":"дозвона ещё нет","partner":"partner:gulf-key","partnerFull":"Рашид Хан (Gulf Key Realty)","accept":"accepted","acceptedAt":"06.12.2026 09:58","acceptSla":"11 из 15 мин","sla":"ok","status":"qualification","step":"contact","stage":"trying","stReason":"Партнёр принял заявку и связывается с клиентом","stBy":"Сергей Ким, 06.12.2026","pausedFrom":"contact","lostBy":"partner:emirates-homes","lostHow":"timeout"},
  "app:HB-30169": {"lostBy":"partner:emirates-homes","lostHow":"timeout"},
  "app:HB-30127": {"lostBy":"partner:emirates-homes","lostHow":"refused"}
} });

/* Заголовок корня дерева в карточке: страны заявки вместо слова «Запрос». */
(function () {
  var s = window.HBLIVE_DATA.seed, none = { "не выбрана": "Страна не выбрана", "без страны": "Без страны" };
  Object.keys(s).forEach(function (k) {
    if (k.indexOf("req:") === 0) s[k].placeTitle = none[s[k].country] || s[k].country || "Страна не выбрана";
  });
})();
