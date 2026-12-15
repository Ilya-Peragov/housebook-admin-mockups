/* Данные демо: правки «заявки как на проде» (brief-prod.md), исполнитель a: страницы 07 Сортировка, 08 Неразобранные, 09 Требуется сотрудник, 10 Спам.
   Глубокое слияние с остальными файлами: чужие поля и начальные значения не переопределяются, только добавляются свои.
   unc (08): поля шторки разбора как в UnclassifiedDrawer.tsx (кто пишет: who, modeIn, src, utmLine, reason, createdShort; куда направить: typeSource, category,
     leadSource, formName, rMode, apptype, country, project, partner, note, procBy, procAt, bitrix), view = что показывает шторка: take (сначала «Взять»), form (форма
     разбора), ro (чтение), foreign (взял коллега). page:unc-list.tab = открытый подраздел (open, new, work, done), от него зависит показ строк и подвала. */
HBLiveDefine({
  types: {
    page: { fields: { tab: {} } },
    unc: { fields: {
      category: { values: {
        messengers: { label: "Мессенджеры" }, social: { label: "Соцсети" }, platform: { label: "Платформа" }, landing: { label: "Лендинги" }
      } },
      apptype: { values: { request: { label: "Запрос" }, country: { label: "Подбор страны" }, project: { label: "Проект" } } },
      typeSource: { values: { b2c: { label: "B2C", tone: "neutral" }, b2b: { label: "B2B", tone: "neutral" } } },
      rMode: { values: { text_ai: { label: "Текст AI", tone: "neutral" }, voice_ai: { label: "Голос AI", tone: "neutral" }, live_manager: { label: "Сотрудник", tone: "warn" } } },
      bitrix: { values: {
        failed: { label: "Сбой записи", tone: "err" }, ok: { label: "Записано", tone: "ok" }, none: { label: "Не записывалось", tone: "neutral" }
      } }
    } }
  },
  seed: {
    "req:cl_7d20c4": { r07: "1", tpl: "1", type: "b2b", catL: "Мессенджеры", modeL: "Голос AI", po: "-" },
    /* 10 Спам: строки берут статус из самой заявки; r10 = заявка в списке; unc = связанная запись Неразобранных (08) */
    "req:ld_sp001": { r07: "1", tpl: "1", type: "-", catL: "-", modeL: "Сотрудник", r10: "1" },
    "req:ld_sp002": { r07: "1", tpl: "1", type: "-", catL: "-", modeL: "Сотрудник", r10: "1" },
    "req:ld_sp003": { r07: "1", tpl: "1", type: "-", catL: "-", modeL: "Сотрудник", r10: "1" },
    "req:ld_sp004": { r07: "1", tpl: "1", type: "-", catL: "-", modeL: "Сотрудник", r10: "1" },
    "req:ld_sp005": { r07: "1", tpl: "1", type: "-", catL: "-", modeL: "Сотрудник", r10: "1" },
    "req:PO-20931": { r07: "1", tpl: "1", type: "-", catL: "-", modeL: "Сотрудник", r10: "1", unc: "unc:PO-20931", tstat: "new" },
    "req:PO-20927": { r07: "1", tpl: "1", type: "-", catL: "-", modeL: "Сотрудник", r10: "1", unc: "unc:PO-20927", tstat: "in-work" },
    "req:PO-20915": { r07: "1", tpl: "1", type: "-", catL: "-", modeL: "Сотрудник", r10: "1", unc: "unc:PO-20915", tstat: "in-work" },
    "req:PO-20898": { r07: "1", tpl: "1", type: "-", catL: "-", modeL: "Сотрудник", r10: "1", unc: "unc:PO-20898", tstat: "new" },
    "req:PO-20902": { r07: "1", tpl: "1", type: "-", catL: "-", modeL: "Сотрудник", r10: "1", unc: "unc:PO-20902", tstat: "done" },
    "req:PO-20880": { r07: "1", tpl: "1", type: "-", catL: "-", modeL: "Сотрудник", r10: "1", unc: "unc:PO-20880", tstat: "done" },
    /* 07 Сортировка: строки и плитки берут статус из самой заявки (req, app, prj), поэтому действия в карточке видны в списке.
       r07 = заявка в списке Сортировки; lk = лид (его статус двигают плитки Новая, В квалификации, Передана, Потеряна); sortSt = done у заявок, уже ушедших в работу;
       type = Тип источника для фильтра списка. Статусы заявок и их подписи не менялись. */
    /* 07 Сортировка (15.12.2026): все заявки сайта, как корни в проде; строки без ручной разметки строит шаблон по tpl=1 */
    "req:58481": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", utm: "-" },
    "req:58311": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", utm: "-" },
    "req:58482": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", utm: "-" },
    "req:rq_p4t77": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", utm: "-" },
    "req:58196": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", utm: "-" },
    "req:58260": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", utm: "-" },
    "req:58483": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", utm: "-" },
    "req:58333": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", utm: "-" },
    "req:58340": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", utm: "-" },
    "req:58489": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", utm: "-" },
    "req:58310": { r07: "1", tpl: "1", type: "b2c", catL: "Соцсети", modeL: "Текст AI" },
    "req:58298": { r07: "1", tpl: "1", type: "b2c", catL: "Мессенджеры", modeL: "Сотрудник" },
    "req:rq_b7d20": { r07: "1", tpl: "1", type: "b2c", catL: "Лендинги", modeL: "Текст AI" },
    "req:58281": { r07: "1", tpl: "1", type: "b2c", catL: "Платформа", modeL: "Голос AI" },
    "req:58240": { r07: "1", tpl: "1", type: "b2c", catL: "Мессенджеры", modeL: "Текст AI" },
    "req:58330": { r07: "1", tpl: "1", type: "b2c", catL: "Лендинги", modeL: "Текст AI" },
    "req:58412": { r07: "1", tpl: "1", type: "media", catL: "Соцсети", modeL: "Сотрудник", mode: "staff", utm: "-" },
    "req:58420": { r07: "1", tpl: "1", type: "media", catL: "Соцсети", modeL: "Сотрудник", mode: "staff", utm: "-" },
    "req:rq_m4c18": { r07: "1", tpl: "1", type: "media", catL: "Лендинги", modeL: "Голос AI" },
    "req:58377": { r07: "1", tpl: "1", type: "media", catL: "Лендинги", modeL: "Сотрудник", mode: "staff", utm: "-" },
    "req:58390": { r07: "1", tpl: "1", type: "media", catL: "Лендинги", modeL: "Сотрудник", mode: "staff", utm: "-" },
    "req:58486": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", mode: "staff", utm: "-" },
    "req:rq_n7d31": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", mode: "staff", utm: "-" },
    "req:58487": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", mode: "staff", utm: "-" },
    "req:58485": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Сотрудник", mode: "staff", utm: "-" },
    "req:cl_8f31k2": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Голос AI" },
    "req:cl_bd0c93": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Голос AI" },
    "req:cl_b078e3": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Голос AI" },
    "req:cl_53d0f0": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Голос AI" },
    "req:cl_712069": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Голос AI" },
    "req:cl_b4ff9f": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Голос AI" },
    "req:cl_1b4c40": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Голос AI" },
    "req:cl_498daf": { r07: "1", tpl: "1", type: "b2b", catL: "Платформа", modeL: "Голос AI" },
    "req:rq_k5p20": { r07: "1", tpl: "1", type: "b2c", catL: "Лендинги", modeL: "Сотрудник", utm: "-" },
    "req:58102": { r07: "1", tpl: "1", type: "b2c", catL: "Лендинги", modeL: "Сотрудник", utm: "-" },
    "req:58044": { r07: "1", tpl: "1", type: "-", catL: "Мессенджеры", modeL: "Сотрудник" },
    "req:58120": { r07: "1", tpl: "1", type: "-", catL: "Мессенджеры", modeL: "Сотрудник" },
    "req:58191": { r07: "1", tpl: "1", type: "-", catL: "Мессенджеры", modeL: "Сотрудник" },
    "req:ld_7a21c": { r07: "1", lk: "1", type: "b2c", pending: "-" },
    "req:ld_5be90": { r07: "1", lk: "1", type: "b2c", pending: "-" },
    "req:58305": { r07: "1", sortSt: "done", type: "b2c" },
    "app:HB-30191": { sortSt: "done", type: "b2c" },
    "req:58312": { r07: "1", sortSt: "done", type: "media" },
    "req:ld_c93d0": { r07: "1", lk: "1", type: "media", pending: "-" },
    "req:ld_e1f44": { r10: "1", unc: "unc:ld_e1f44", tstat: "new", r07: "1", lk: "1", type: "-", pending: "-", typeSource: "-", sourceCategory: "-", leadSource: "-", formName: "-" },
    "req:58210": { r07: "1", sortSt: "done", type: "b2b" },
    "app:HB-30141": { sortSt: "done", type: "b2b" },
    "prj:58301": { sortSt: "done", type: "b2b" },
    "req:rq_k2m91": { r07: "1", sortSt: "done", type: "b2b" },
    "req:58277": { r07: "1", sortSt: "done", type: "b2b" },
    "req:ld_0a118": { r07: "1", lk: "1", type: "-", pending: "-" },
    "page:unc-list": { tab: "open" },
    "unc:PO-20931": { who: "Клиент А. Лебедев, +971 50 000 00 11, a.lebedev@example.com", phone: "+971 50 000 00 11", email: "a.lebedev@example.com", modeIn: "Сотрудник",
      src: "Facebook Ads - Dubai Q4", utmLine: "facebook / paid_social / dubai_villas_dec", utmCont: "carousel_03", reason: "Нет правила", createdShort: "12.12 09:41", view: "take", bitrix: "none", pendType: "-" },
    "unc:PO-20927": { who: "Клиент Б. Соколова, +7 700 000 00 12, client.b@example.com", phone: "+7 700 000 00 12", email: "client.b@example.com", modeIn: "Сотрудник",
      src: "Telegram: неизвестный бот", utmLine: "tg / bot", utmCont: "-", reason: "Нет правила", createdShort: "12.12 08:15", view: "form", bitrix: "none", pendType: "-" },
    "unc:PO-20915": { who: "Клиент В. Орлов, +90 530 000 00 13, client.v@example.com", phone: "+90 530 000 00 13", email: "client.v@example.com", modeIn: "Сотрудник",
      src: "Передача агента: Prime Realty", utmLine: "agent / referral", utmCont: "-", reason: "Нет правила", createdShort: "11.12 17:02", view: "foreign", bitrix: "none", pendType: "-" },
    "unc:ld_e1f44": { who: "Клиент М. Соколов, +971 55 000 00 16", phone: "+971 55 000 00 16", email: "m.sokolov@example.com", modeIn: "Сотрудник",
      src: "Источник не распознан", utmLine: "метки нет", utmCont: "-", reason: "Нет правила", createdShort: "11.12 09:31", view: "take", bitrix: "none", pendType: "-" },
    "unc:PO-20898": { who: "Клиент Д. Ахметов, +7 701 000 00 15, client.d@example.com", phone: "+7 701 000 00 15", email: "client.d@example.com", modeIn: "Сотрудник",
      src: "Instagram: история", utmLine: "instagram / story / uae_story_dec", utmCont: "-", reason: "Тип обращения неясен", createdShort: "10.12 19:48", view: "take", bitrix: "none", pendType: "-" },
    "unc:PO-20902": { who: "Клиент Г. Ким, +66 80 000 00 14, client.g@example.com", phone: "+66 80 000 00 14", email: "client.g@example.com", modeIn: "Сотрудник",
      src: "Лендинг: /invest-thailand", utmLine: "google / cpc / th_invest_dec", utmCont: "text_ad_2", reason: "Нет правила", createdShort: "11.12 11:30", view: "ro", bitrix: "ok", pendType: "-",
      category: "landing", typeSource: "b2c", leadSource: "Homepage", formName: "Homepage Form", rMode: "live_manager", apptype: "country", country: "Таиланд", project: "-", partner: "Siam Estate Co.",
      procBy: "Анна Петрова", procAt: "11.12 11:48" },
    "unc:PO-20880": { who: "Клиент Е. Титов, +971 55 000 00 16, client.e@example.com", phone: "+971 55 000 00 16", email: "client.e@example.com", modeIn: "Сотрудник",
      src: "WhatsApp: линия 20", utmLine: "wa / direct", utmCont: "-", reason: "Нет правила", createdShort: "10.12 10:05", view: "ro", pendType: "-",
      category: "messengers", typeSource: "b2c", leadSource: "WhatsApp", formName: "WhatsApp Client", rMode: "live_manager", apptype: "country", country: "ОАЭ", project: "-",
      procBy: "Илья Волков", procAt: "10.12 10:21" }
  }
});
