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
    "req:cl_7d20c4": { po: "-" },
    /* 10 Спам: строки берут статус из самой заявки; r10 = заявка в списке; unc = связанная запись Неразобранных (08) */
    "req:ld_sp001": { r10: "1" },
    "req:ld_sp002": { r10: "1" },
    "req:ld_sp003": { r10: "1" },
    "req:ld_sp004": { r10: "1" },
    "req:ld_sp005": { r10: "1" },
    "req:PO-20931": { r10: "1", unc: "unc:PO-20931", tstat: "new" },
    "req:PO-20927": { r10: "1", unc: "unc:PO-20927", tstat: "in-work" },
    "req:PO-20915": { r10: "1", unc: "unc:PO-20915", tstat: "in-work" },
    "req:PO-20898": { r10: "1", unc: "unc:PO-20898", tstat: "new" },
    "req:PO-20902": { r10: "1", unc: "unc:PO-20902", tstat: "done" },
    "req:PO-20880": { r10: "1", unc: "unc:PO-20880", tstat: "done" },
    /* 07 Сортировка: строки и плитки берут статус из самой заявки (req, app, prj), поэтому действия в карточке видны в списке.
       r07 = заявка в списке Сортировки; lk = лид (его статус двигают плитки Новая, В квалификации, Передана, Потеряна); sortSt = done у заявок, уже ушедших в работу;
       type = Тип источника для фильтра списка. Статусы заявок и их подписи не менялись. */
    "req:ld_7a21c": { r07: "1", lk: "1", type: "b2c", pending: "-" },
    "req:ld_5be90": { r07: "1", lk: "1", type: "b2c", pending: "-" },
    "req:58305": { r07: "1", sortSt: "done", type: "b2c" },
    "app:HB-30191": { r07: "1", sortSt: "done", type: "b2c" },
    "req:58312": { r07: "1", sortSt: "done", type: "media" },
    "req:ld_c93d0": { r07: "1", lk: "1", type: "media", pending: "-" },
    "req:ld_e1f44": { r10: "1", r07: "1", lk: "1", type: "-", pending: "-", typeSource: "-", sourceCategory: "-", leadSource: "-", formName: "-" },
    "req:58210": { r07: "1", sortSt: "done", type: "b2b" },
    "app:HB-30141": { r07: "1", sortSt: "done", type: "b2b" },
    "prj:58301": { r07: "1", sortSt: "done", type: "b2b" },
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
