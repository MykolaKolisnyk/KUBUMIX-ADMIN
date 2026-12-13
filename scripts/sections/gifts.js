// Оригінальний редактор подарунків V230: оформлення, 12 мов, нагороди, період, одержувачі та кампанії.
import {GIFT_CATALOG} from "../data/gift-catalog.js";
import {THEME_TRANSLATIONS} from "../data/gift-translations.js";

const gameLanguage='uk', localizedGameText=(en,uk)=>uk, GAME_VERSION='2.0.540';
const gameViewport={rect:n=>n.getBoundingClientRect(),get width(){return innerWidth},get height(){return innerHeight}};
const gameLanguages330=[['uk','Українська'],['en','English'],['pl','Polski'],['de','Deutsch'],['es','Español'],['pt-BR','Português'],['fr','Français'],['tr','Türkçe'],['it','Italiano'],['id','Indonesia'],['cs','Čeština'],['ro','Română']];
const catalogMap=new Map(GIFT_CATALOG.map(id=>[id,{id,kind:id.split(':')[0],en:id}]));
const groups={weapons:['primary','secondary','melee','finish','optic','upgrade'],equipment:['grenade','special'],blocks:['block'],skins:['skin'],battlecards:['battlecard'],sprays:['spray'],premium:['premium'],map_slot:['map_slot']};
const labels={weapons:'Зброя',equipment:'Спорядження',blocks:'Блоки',skins:'Скіни',battlecards:'Бойові картки',sprays:'Спреї',premium:'Преміум',map_slot:'Слоти карт'};
const rewardName=id=> id.startsWith('premium:')?'Преміум — '+id.split(':')[1]+' дн.':id.split(':').slice(1).join(' / ').toUpperCase();
const shopView187={rewardGroups120:c=>Object.entries(groups).map(([k,v])=>[k,labels[k],c.filter(i=>v.includes(i.kind))]).filter(x=>x[2].length)};
let clockOffset=0;
const time=()=>Date.now()+clockOffset;
const syncClock=v=>{const t=typeof v?.server_now==='number'?v.server_now:Date.parse(v?.server_now);if(Number.isFinite(t))clockOffset=t-Date.now()};
  const tr = (en, uk) => uk;
  const el = (tag, cls = '', txt = '') => {
    const n = document.createElement(tag);
    n.className = cls || 'gift' + tag[0].toUpperCase() + tag.slice(1);
    n.textContent = txt;
    return n;
  };
  const button = (label, fn, cls = '') => {
    const b = el('button', cls, label);
    b.type = 'button';
    b.onclick = fn;
    return b;
  };
  const art = (cls = 'giftArt', src = 'assets/gifts/standard.webp') => {
    const img = el('img', cls);
    img.src = src;
    img.alt = '';
    img.draggable = false;
    return img;
  };
  const themes = Object.freeze({
    standard: [
      'Classic gift',
      'Звичайний подарунок',
      'A small gift from KUBUMIX. Enjoy the game!',
      'Невеликий подарунок від KUBUMIX. Приємної гри!'
    ],
    new_year: [
      'New Year gift',
      'Новорічний подарунок',
      'Happy New Year! Wishing you exciting battles and new victories.',
      'З Новим роком! Бажаємо цікавих боїв та нових перемог.'
    ],
    christmas: [
      'Christmas gift',
      'Різдвяний подарунок',
      'Merry Christmas! May your holidays be filled with warmth and joy.',
      'З Різдвом! Нехай свята принесуть тепло та радість.'
    ],
    halloween: [
      'Halloween gift',
      'Подарунок на Гелловін',
      'Happy Halloween! Here is a treat for your next adventure.',
      'З Гелловіном! Тримайте гостинець для нових пригод.'
    ],
    easter: [
      'Easter gift',
      'Великодній подарунок',
      'Happy Easter! Wishing you a joyful and peaceful holiday.',
      'З Великоднем! Бажаємо радості та мирних свят.'
    ],
    birthday: [
      'Celebration gift',
      'Святковий подарунок',
      'A little something to celebrate a special occasion!',
      'Невеликий подарунок з нагоди свята!'
    ],
    independence: [
      'Independence Day gift',
      'Подарунок до Дня Незалежності',
      'Happy Independence Day of Ukraine! Glory to Ukraine!',
      'З Днем Незалежності України! Слава Україні!'
    ],
    special: [
      'Special gift',
      'Особливий подарунок',
      'A special reward just for you. Enjoy!',
      'Особлива нагорода для Вас. Приємної гри!'
    ],
    nicholas: [
      'St Nicholas gift',
      'Подарунок до Дня Святого Миколая',
      'Happy St Nicholas Day! Enjoy this little holiday surprise.',
      'З Днем Святого Миколая! Прийміть цей святковий сюрприз.'
    ],
    defenders: [
      'Defenders Day gift',
      'Подарунок до Дня захисників України',
      'With gratitude and respect for Ukraine’s defenders.',
      'З вдячністю та повагою до захисників і захисниць України.'
    ],
    anniversary: [
      'KUBUMIX anniversary',
      'Річниця KUBUMIX',
      'Celebrate another year of KUBUMIX with us. Thank you for playing!',
      'Святкуйте річницю KUBUMIX разом із нами. Дякуємо, що граєте!'
    ],
    summer: [
      'Summer gift',
      'Літній подарунок',
      'Enjoy the summer and heat up the battlefield!',
      'Насолоджуйтеся літом і гарячими боями!'
    ],
    valentine: [
      'Valentine gift',
      'Подарунок до Дня закоханих',
      'Happy Valentine’s Day! A little gift with love from KUBUMIX.',
      'З Днем закоханих! Подарунок із любов’ю від KUBUMIX.'
    ],
    winter: [
      'Winter gift',
      'Зимовий подарунок',
      'Stay warm this winter and enjoy the game!',
      'Затишної зими та приємної гри!'
    ],
    spring: [
      'Spring gift',
      'Весняний подарунок',
      'Welcome spring with new energy and fresh victories.',
      'Зустрічайте весну з новими силами та перемогами.'
    ],
    autumn: [
      'Autumn gift',
      'Осінній подарунок',
      'Celebrate autumn with a little reward for your next battle.',
      'Осінній бонус для Вашого наступного бою.'
    ],
    update: [
      'Update gift',
      'Подарунок до оновлення',
      'A bonus to celebrate the latest KUBUMIX update.',
      'Бонус з нагоди нового оновлення KUBUMIX.'
    ],
    compensation: [
      'Compensation gift',
      'Компенсаційний подарунок',
      'Please accept this gift as compensation for the inconvenience.',
      'Прийміть цей подарунок як компенсацію за незручності.'
    ],
    tournament: [
      'Tournament gift',
      'Турнірний подарунок',
      'Thank you for taking part in the tournament. Keep up the great work!',
      'Дякуємо за участь у турнірі. Бажаємо нових перемог!'
    ],
    community: [
      'Community gift',
      'Подарунок спільноті',
      'Thank you for being part of the KUBUMIX community.',
      'Дякуємо, що Ви є частиною спільноти KUBUMIX.'
    ],
    legendary: [
      'Legendary gift',
      'Легендарний подарунок',
      'A legendary gift selected especially for you by KUBUMIX.',
      'Легендарний подарунок, обраний для Вас від KUBUMIX.'
    ],
    mystery: [
      'Mystery gift',
      'Таємничий подарунок',
      'A mysterious surprise from KUBUMIX. Open it to discover your reward!',
      'Таємничий сюрприз від KUBUMIX. Відкрийте й отримайте нагороду!'
    ],
    player_birthday: [
      'Birthday gift',
      'Подарунок до Дня народження',
      'Happy Birthday! Wishing you happiness and unforgettable adventures.',
      'З Днем народження! Бажаємо щастя та незабутніх пригод.'
    ],
    map_creator: [
      'Map creator gift',
      'Подарунок творцю карт',
      'Thank you for creating maps and making KUBUMIX more exciting.',
      'Дякуємо за створення карт і розвиток KUBUMIX.'
    ],
    playtester: [
      'Playtester gift',
      'Подарунок тестувальнику',
      'Thank you for testing the game and helping us improve it.',
      'Дякуємо за тестування гри та допомогу в її покращенні.'
    ],
    event: [
      'Event gift',
      'Подарунок за подію',
      'Thank you for joining the KUBUMIX event. Enjoy your reward!',
      'Дякуємо за участь у події KUBUMIX. Отримайте нагороду!'
    ],
    elite: [
      'Elite gift',
      'Елітний подарунок',
      'A special elite gift from the KUBUMIX administration.',
      'Особливий елітний подарунок від адміністрації KUBUMIX.'
    ]
  });
  const themeArt = (g, cls = 'giftArt') =>
    art(
      cls,
      'assets/gifts/' + (g.theme && Object.hasOwn(themes, g.theme) ? g.theme : 'standard') + '.webp?v=2.0.388'
    );
  // Перекладаємо лише стандартний текст обраної теми; авторські назви та описи не підміняємо.
  // Бере локалізований текст подарунка з доступними резервними значеннями.
  const giftText390 = (g, enKey, ukKey, index) => {
    const localized = g.translations?.[gameLanguage]?.[index === 0 ? 'title' : 'description'];
    if (typeof localized === 'string' && localized.trim()) return localized;
    const en = g[enKey],
      uk = g[ukKey],
      preset = Object.hasOwn(themes, g.theme) ? themes[g.theme] : null;
    if (preset && en === preset[index] && uk === preset[index + 1]) return localizedGameText(en, uk);
    return gameLanguage === 'uk' ? uk : en || uk;
  };
  const name = (g) => giftText390(g, 'title_en', 'title', 0);
  const desc = (g) => {
    const value = String(giftText390(g, 'description_en', 'description', 2) || '')
      .replace(/монетами/gi, 'кубкоїнами')
      .replace(/монети/gi, 'кубкоїни')
      .replace(/монет(?![а-яіїє])/gi, 'кубкоїнів')
      .replace(/\b(?:KUBU Coins|coins)\b/gi, 'Kubcoins');
    return g.id === 'registration' ? value.replace(/^Дякуємо за реєстрацію/, 'Дякую за реєстрацію') : value;
  };
  const coin = (g) => {
    const n = el('span', 'giftAmount');
    n.append(
      art('giftCoin', 'assets/ui/kubcoin.webp'),
      el('strong', 'ui-gifts-coin-n-strong', String(g.amount))
    );
    return n;
  };
  const gearIds = [
    'grenade:gx01',
    'grenade:gx02',
    'grenade:gx03',
    'grenade:gx04',
    'special:qx01',
    'special:qx02',
    'special:qx03',
    'special:lx10',
    'special:lx60',
    'special:lx80'
  ];
  // Повертає унікальні записи каталогу, доступні для вибору нагород.
  const rewardCatalog = () => [...catalogMap.values()];
  const gearName = (id) => {
    const i = catalogMap.get(id);
    if (id.startsWith('premium:')) return tr('Premium', 'Преміум') + ' — ' + id.split(':')[1] + ' ' + tr('days', 'дн.');
    if (id.startsWith('map_slot:')) return tr('Map slot', 'Слот карти') + ' ' + id.split(':')[1];
    try {
      return rewardName(id);
    } catch {
      return i?.en || id;
    }
  };
  // Відбирає коректні цілі додатні кількості предметів у нагороді.
  const gearEntries = (g) => Object.entries(g?.equipment || {}).filter(([id, n]) => Number.isInteger(n) && n > 0);
  // Додає ознаки підтримки каталогу і спорядження до запитів подарунків.
  const giftApi = (payload) => account().shop({ ...payload, gift_equipment_api: 1, gift_catalog_api: 1 });
  const rewardText = (g) =>
    [
      ...(g.amount > 0 ? [g.amount + ' ' + tr('Kubcoins', 'кубкоїнів')] : []),
      ...gearEntries(g).map(([id, n]) => gearName(id) + ' x' + n)
    ].join(', ');
  export const date = (x) =>
    x && Number.isFinite(Date.parse(x))
      ? new Date(x).toLocaleString(
          gameLanguage === 'uk' ? 'uk-UA' : gameLanguage === 'en' ? 'en-GB' : gameLanguage,
          { dateStyle: 'medium', timeStyle: 'short' }
        )
      : '—';
  // Форматує період дії подарунка для відображення.
  const period = (g) =>
    g.ends_at
      ? tr('Valid until ', 'Дійсний до ') + date(g.ends_at)
      : tr('No expiry', 'Без обмеження терміну');
  const account = () => window.accountService;
  const err = (e) =>
    ({
      stock_limit: tr(
        'Not enough inventory space. Use some equipment and try again',
        'Недостатньо місця в запасі. Використайте частину спорядження та спробуйте ще раз'
      ),
      invalid_equipment: tr('Check equipment quantities', 'Перевірте кількість спорядження'),
      update_required: tr('Update the game to claim this gift', 'Оновіть гру, щоб отримати подарунок'),
      invalid_gift: tr(
        'Check the title, description and amount',
        'Перевірте назву, опис і кількість кубкоїнів'
      ),
      invalid_period: tr(
        'The end must be later than the start and the current time',
        'Дата завершення має бути пізнішою за початок і поточний час'
      ),
      invalid_recipient: tr('Enter a valid player ID', 'Вкажіть коректний ID гравця'),
      recipient_not_found: tr('No player with this ID exists', 'Гравця з таким ID не знайдено'),
      unavailable_gift: tr('This gift is no longer available', 'Цей подарунок більше недоступний'),
      forbidden: tr('Access denied', 'Доступ заборонено'),
      unauthorized: tr('Sign in again', 'Увійдіть в акаунт повторно'),
      unavailable: tr('Gift server is unavailable', 'Сервер подарунків недоступний'),
      invalid_request: tr(
        'Gift server is outdated or request is invalid',
        'Сервер подарунків застарів або запит некоректний'
      )
    })[e?.message] || tr('Request failed. Please try again', 'Не вдалося виконати запит. Спробуйте ще раз');
  // Перетворює часову позначку на локальний формат поля дати.
  const localInput = (ms) => {
    const d = new Date(ms),
      pad = (n) => String(n).padStart(2, '0');
    return (
      d.getFullYear() +
      '-' +
      pad(d.getMonth() + 1) +
      '-' +
      pad(d.getDate()) +
      'T' +
      pad(d.getHours()) +
      ':' +
      pad(d.getMinutes())
    );
  };
  const field = (label, input) => {
    const l = el(input.className === 'giftDateControl' ? 'div' : 'label', 'adminGiftField');
    l.append(el('span', 'adminFieldLabel', label), input);
    return l;
  };
  let openDateCalendar = null;
  window.closeGiftCalendar = () => openDateCalendar?.();
  // Створює поле дати з вбудованим календарем і викликом обробника відкриття.
  const dateControl = (initial, onOpen) => {
    const root = el('div', 'giftDateControl'),
      value = el('input', 'ui-gifts-dateControl-value-input'),
      trigger = button(
        '',
        () => {
          if (!trigger.disabled) {
            if (cal.hidden) openCalendar();
            else closeCalendar();
          }
        },
        'giftDateTrigger'
      ),
      cal = el('div', 'giftCalendar giftCalendarPopup');
    let events = null,
      watch = null;
    // Розміщує календар відносно поля, щоб він залишився доступним.
    function position() {
      if (!root.isConnected || !trigger.getClientRects().length) {
        closeCalendar();
        return;
      }
      const anchor = gameViewport.rect(trigger),
        margin = 8,
        viewportW = gameViewport.width,
        viewportH = gameViewport.height;
      const pane = root.closest('.adminReportPane'),
        bounds = pane ? gameViewport.rect(pane) : null;
      if (
        anchor.bottom < 0 ||
        anchor.top > viewportH ||
        (bounds && (anchor.bottom <= bounds.top || anchor.top >= bounds.bottom))
      ) {
        closeCalendar();
        return;
      }
      const width = Math.min(340, viewportW - 2 * margin, Math.max(245, anchor.width));
      cal.style.width = width + 'px';
      cal.style.maxHeight = Math.max(90, viewportH - 2 * margin) + 'px';
      const height = cal.offsetHeight,
        below = viewportH - anchor.bottom - margin - 5,
        above = anchor.top - margin - 5;
      const useAbove = below < height && above > below,
        space = Math.max(90, useAbove ? above : below);
      cal.style.maxHeight = Math.min(height, space) + 'px';
      const h = cal.offsetHeight;
      cal.style.left = Math.max(margin, Math.min(anchor.left, viewportW - width - margin)) + 'px';
      cal.style.top =
        Math.max(
          margin,
          Math.min(useAbove ? anchor.top - h - 5 : anchor.bottom + 5, viewportH - h - margin)
        ) + 'px';
    }
    // Приховує календар і прибирає прив’язані до нього обробники.
    function closeCalendar() {
      if (cal.hidden) return;
      cal.hidden = true;
      events?.abort();
      events = null;
      watch?.disconnect();
      watch = null;
      if (openDateCalendar === closeCalendar) openDateCalendar = null;
      if (cal.parentNode !== root) root.append(cal);
      refresh();
    }
    // Відкриває календар та налаштовує навігацію.
    function openCalendar() {
      onOpen?.();
      openDateCalendar?.();
      openDateCalendar = closeCalendar;
      const host = root.closest('.adminBackdrop') || document.body;
      host.append(cal);
      cal.hidden = false;
      renderCalendar();
      refresh();
      position();
      events = new AbortController();
      const opt = { signal: events.signal, capture: true };
      document.addEventListener(
        'pointerdown',
        (e) => {
          if (!cal.contains(e.target) && !root.contains(e.target)) closeCalendar();
        },
        opt
      );
      document.addEventListener(
        'keydown',
        (e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopImmediatePropagation();
            closeCalendar();
            trigger.focus();
          }
        },
        opt
      );
      document.addEventListener(
        'scroll',
        (e) => {
          if (!cal.contains(e.target)) position();
        },
        opt
      );
      window.addEventListener('resize', position, { signal: events.signal });
      watch = new MutationObserver(() => {
        if (!root.isConnected || !trigger.getClientRects().length) closeCalendar();
      });
      watch.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    }
    value.type = 'hidden';
    value.value = localInput(initial);
    cal.hidden = true;
    let view = new Date(initial);
    view.setDate(1);
    const refresh = () => {
      trigger.textContent = date(value.value) + '  ▾';
      trigger.setAttribute('aria-expanded', String(!cal.hidden));
    };
    const paint = () => {
      refresh();
      if (!cal.hidden) {
        renderCalendar();
        position();
      }
    };
    const setDate = (d) => {
      value.value = localInput(d.getTime());
      value.onchange?.();
      paint();
    };
    // Малює сітку днів вибраного місяця та елементи вибору часу.
    function renderCalendar() {
      cal.replaceChildren();
      const heading = el('div', 'giftCalendarHead'),
        prev = button('‹', () => {
          view.setMonth(view.getMonth() - 1);
          renderCalendar();
          position();
        }),
        next = button('›', () => {
          view.setMonth(view.getMonth() + 1);
          renderCalendar();
          position();
        });
      heading.append(
        prev,
        el(
          'strong',
          'ui-gifts-renderCalendar-heading-strong',
          view.toLocaleDateString(
            gameLanguage === 'uk' ? 'uk-UA' : gameLanguage === 'en' ? 'en-GB' : gameLanguage,
            { month: 'long', year: 'numeric' }
          )
        ),
        next
      );
      cal.append(heading);
      const grid = el('div', 'giftCalendarGrid'),
        days =
          gameLanguage === 'uk'
            ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд']
            : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
      days.forEach((d) => grid.append(el('span', 'ui-gifts-grid-span', d)));
      const day0 = (view.getDay() + 6) % 7,
        limit = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate(),
        current = new Date(value.value);
      for (let i = 0; i < day0; i++) grid.append(el('span', 'ui-gifts-renderCalendar-grid-span'));
      for (let n = 1; n <= limit; n++) {
        const b = button(
          String(n),
          () => {
            const d = new Date(value.value);
            d.setFullYear(view.getFullYear(), view.getMonth(), n);
            setDate(d);
          },
          'giftCalendarDay'
        );
        if (
          current.getFullYear() === view.getFullYear() &&
          current.getMonth() === view.getMonth() &&
          current.getDate() === n
        )
          b.classList.add('selected');
        grid.append(b);
      }
      cal.append(grid);
      const row = el('div', 'giftCalendarTime');
      const adjust = (label, unit, max) => {
        const col = el('div', 'giftTimePicker'),
          num = el('input', 'ui-gifts-adjust-num-input');
        num.type = 'text';
        num.inputMode = 'numeric';
        num.maxLength = 2;
        num.value = String(unit === 'h' ? current.getHours() : current.getMinutes()).padStart(2, '0');
        const apply = (v) => {
          const d = new Date(value.value),
            n = Number(v);
          if (!Number.isInteger(n) || n < 0 || n > max) {
            renderCalendar();
            return;
          }
          if (unit === 'h') d.setHours(n);
          else d.setMinutes(n);
          setDate(d);
        };
        num.onchange = () => apply(num.value);
        col.append(
          el('small', 'ui-gifts-adjust-col-small', label),
          button('−', () => apply((Number(num.value) + max) % (max + 1))),
          num,
          button('+', () => apply((Number(num.value) + 1) % (max + 1)))
        );
        return col;
      };
      row.append(adjust(tr('Hours', 'Години'), 'h', 23), adjust(tr('Minutes', 'Хвилини'), 'm', 59));
      cal.append(row);
      const foot = el('div', 'giftCalendarFoot');
      foot.append(
        button(tr('Now', 'Зараз'), () => {
          view = new Date();
          view.setDate(1);
          setDate(new Date());
        }),
        button(
          tr('Done', 'Готово'),
          () => {
            closeCalendar();
            trigger.focus();
          },
          'adminPrimary'
        )
      );
      cal.append(foot);
    }
    trigger.setAttribute('aria-haspopup', 'true');
    trigger.setAttribute('aria-expanded', 'false');
    root.append(value, trigger, cal);
    refresh();
    return {
      root,
      value,
      close: closeCalendar,
      setDisabled(off) {
        trigger.disabled = off;
        if (off) closeCalendar();
        refresh();
      }
    };
  };
  // Визначає стан кампанії за поточним часом і межами її дії.
  const campaignStatus = (g, now) =>
    !g.active
      ? ['archived', tr('Archived', 'Архівований')]
      : Date.parse(g.starts_at) > now
        ? ['scheduled', tr('Scheduled', 'Запланований')]
        : g.ends_at && Date.parse(g.ends_at) <= now
          ? ['expired', tr('Expired', 'Завершений')]
          : ['active', tr('Active', 'Активний')];
  let adminEpoch = 0;
  window.renderAdminGifts = async (pane, offset = 0) => {
    if (!account()?.canAdmin) return;
    window.closeGiftCalendar();
    const seq = ++adminEpoch;
    pane.replaceChildren(
      window.uiState('loading', tr('Loading gifts', 'Завантаження подарунків'), '', { brand: true })
    );
    try {
      
      const result = await giftApi({ action: 'gift_admin_list', offset });
      if (!pane.isConnected || pane.hidden || seq !== adminEpoch) return;
      pane.replaceChildren();
      const toolbar = el('div', 'adminReportToolbar');
      toolbar.append(
        el('h3', 'ui-gifts-toolbar-h3', tr('Gift campaigns', 'Подарунки')),
        button(tr('Refresh', 'Оновити'), () => window.renderAdminGifts(pane, offset))
      );
      pane.append(toolbar);

      const ready = result.campaign_api >= 4 && result.gift_translation_api === 1 && !!result.server_now,
        gearReady = result.gift_equipment_api === 1, catalogReady = result.gift_catalog_api === 1;
      syncClock(result);
      const dictionaries = Object.entries(THEME_TRANSLATIONS);
      if (!pane.isConnected || pane.hidden || seq !== adminEpoch) return;
      const dictionary = new Map(dictionaries);
      const presetFor = (code, labels) => code === 'uk' ? [labels[1], labels[3]] : [
        dictionary.get(code)?.[labels[0].toLowerCase()] || labels[0],
        dictionary.get(code)?.[labels[2].toLowerCase()] || labels[2]
      ];
      const form = el('form', 'adminGiftForm'), amount = el('input'), msg = el('p', 'adminNotice');
      form.noValidate = true;
      amount.type = 'text';
      amount.inputMode = 'numeric';
      amount.value = '0';
      amount.required = true;
      let selected = 'standard', lastPreset = themes.standard;
      const languageFields = new Map(), translations = el('div', 'adminGiftTranslations120'),
        languageSelect = el('select'), translationBody = el('div', 'adminGiftTranslation');
      const showLanguage = code => {
        for (const [id, f] of languageFields) f.root.hidden = id !== code;
        languageSelect.value = code;
      };
      for (const [code, label] of gameLanguages330) {
        const option = el('option', '', label);
        option.value = code;
        languageSelect.append(option);
        const title = el('input'), description = el('textarea'), panel = el('section', 'adminGiftLocale120');
        title.maxLength = 100;
        description.maxLength = 800;
        description.rows = 3;
        title.required = description.required = true;
        [title.value, description.value] = presetFor(code, lastPreset);
        panel.append(field(tr('Gift title', 'Назва подарунка'), title), field(tr('Description', 'Опис'), description));
        translationBody.append(panel);
        languageFields.set(code, {root: panel, title, description});
      }
      languageSelect.onchange = () => showLanguage(languageSelect.value);
      translations.append(field(tr('Language', 'Мова'), languageSelect), translationBody);
      showLanguage(gameLanguage);
      const picker = el('div', 'adminGiftThemes'), themeButtons = [];
      picker.setAttribute('role', 'group');
      picker.setAttribute('aria-label', tr('Gift appearance', 'Оформлення подарунка'));
      for (const [key, labels] of Object.entries(themes)) {
        const b = button('', () => {
          for (const [code, f] of languageFields) {
            const prior = presetFor(code, lastPreset), next = presetFor(code, labels);
            if (!f.title.value.trim() || f.title.value === prior[0]) f.title.value = next[0];
            if (!f.description.value.trim() || f.description.value === prior[1]) f.description.value = next[1];
          }
          lastPreset = labels;
          selected = key;
          for (const [k, c] of themeButtons) {
            c.classList.toggle('selected', k === key);
            c.setAttribute('aria-pressed', String(k === key));
          }
        }, 'adminGiftTheme');
        b.append(themeArt({theme: key}, 'adminGiftThemeArt'), el('span', '', localizedGameText(labels[0], labels[1])));
        b.classList.toggle('selected', key === selected);
        b.setAttribute('aria-pressed', String(key === selected));
        themeButtons.push([key, b]);
        picker.append(b);
      }
      form.append(el('h4', 'adminGiftSectionLabel', tr('1. Gift appearance', '1. Оформлення подарунка')), picker,
        el('h4', 'adminGiftSectionLabel', tr('2. Gift details', '2. Вміст подарунка')), translations,
        field(tr('Kubcoins', 'Кубкоїни'), amount));
      const gearInputs = new Map();
      if (gearReady) {
        const catalog = catalogReady ? rewardCatalog() : gearIds.map(id => catalogMap.get(id)).filter(Boolean);
        const groups = shopView187.rewardGroups120(catalog);
        const tabs = el('div', 'giftRecipientTabs adminGiftProductTabs120'), grid = el('div', 'adminGiftEquipment'),
          pager = el('div', 'adminPages'), chosen = new Map();
        let selectedGroup = groups[0]?.[0], page = 0;
        const pageSize = 36;
        const update = () => {
          grid.replaceChildren();
          pager.replaceChildren();
          const rows = groups.find(g => g[0] === selectedGroup)?.[2] || [];
          for (const i of rows.slice(page * pageSize, (page + 1)*pageSize)) {
            const qty = el('input', 'adminGiftEquipmentInput');
            qty.type = 'number';
            qty.inputMode = 'numeric';
            qty.min = '0';
            qty.max = ['grenade', 'special', 'spray', 'block'].includes(i.kind)?'1000': '1';
            qty.step = '1';
            qty.value = chosen.get(i.id) || '0';
            qty.setAttribute('aria-label', gearName(i.id));
            const card = el('label', 'adminGiftProduct120');
            const copy = el('span', 'adminGiftProductName120', gearName(i.id));
            card.append(copy, qty);
            const set = () => {
              chosen.set(i.id, qty.value);
              gearInputs.set(i.id, {value: qty.value, max: qty.max});
              card.classList.toggle('selected', Number(qty.value) > 0);
            };
            qty.oninput = set;
            set();
            grid.append(card);
          }
          if (rows.length > pageSize) {
            const prev = button(tr('Previous', 'Назад'), () => {
              page--;
              update();
            }), next = button(tr('Next', 'Далі'), () => {
              page++;
              update();
            });
            prev.disabled = page === 0;
            next.disabled = (page + 1)*pageSize >= rows.length;
            pager.append(prev, el('span', '', String(page + 1) + ' / ' + Math.ceil(rows.length / pageSize)), next);
          }
        };
        for (const [key, label] of groups) {
          const tab = button(label, () => {
            selectedGroup = key;
            page = 0;
            for (const b of tabs.children) {
              const active = b.dataset.kind === key;
              b.classList.toggle('selected', active);
              b.setAttribute('aria-pressed', String(active));
            }
            update();
          });
          tab.dataset.kind = key;
          tab.classList.toggle('selected', key === selectedGroup);
          tab.setAttribute('aria-pressed', String(key === selectedGroup));
          tabs.append(tab);
        }
        form.append(el('h4', 'adminGiftSectionLabel', tr('Gift contents', 'Вміст подарунка')), tabs, grid, pager);
        update();
      }
      const startCtrl = dateControl(time(), () => endCtrl.close()),
        endCtrl = dateControl(time() + 7 * 86400000, () => startCtrl.close()),
        start = startCtrl.value,
        end = endCtrl.value,
        forever = el('input', 'ui-gifts-forever-input');
      forever.type = 'checkbox';
      const periodGrid = el('div', 'adminGiftFields'),
        foreverLabel = el('label', 'adminGiftCheck');
      foreverLabel.append(
        forever,
        el('span', 'ui-gifts-foreverLabel-span', tr('No expiry', 'Без обмеження терміну'))
      );
      forever.onchange = () => endCtrl.setDisabled(forever.checked);
      periodGrid.append(
        field(tr('Available from', 'Доступний з'), startCtrl.root),
        field(tr('Valid until', 'Дійсний до'), endCtrl.root)
      );
      form.append(
        el('h4', 'adminGiftSectionLabel', tr('3. Validity period', '3. Період дії')),
        periodGrid,
        foreverLabel
      );
      const audience = { value: 'all' },
        player = el('input', 'ui-gifts-player-input'),
        recipient = el('div', 'giftRecipientTabs');
      player.type = 'text';
      player.inputMode = 'numeric';
      player.pattern = '[1-9][0-9]{0,15}';
      player.maxLength = 16;
      player.placeholder = tr('Example: 42', 'Наприклад: 42');
      player.disabled = true;
      const playerField = field(tr('Player ID', 'ID гравця'), player);
      playerField.hidden = true;
      const choose = (v) => {
        audience.value = v;
        const one = v === 'player';
        playerField.hidden = !one;
        player.required = one;
        player.disabled = !one;
        for (const [k, b] of modes) {
          b.classList.toggle('selected', v === k);
          b.setAttribute('aria-pressed', String(v === k));
        }
      };
      const modes = [
        ['all', button(tr('All registered players', 'Усі зареєстровані гравці'), () => choose('all'))],
        ['player', button(tr('Specific player by ID', 'Конкретний гравець за ID'), () => choose('player'))]
      ];
      modes.forEach(([, b]) => recipient.append(b));
      choose('all');
      form.append(
        el('h4', 'adminGiftSectionLabel', tr('4. Recipients', '4. Одержувачі')),
        recipient,
        playerField
      );
      const submit = button(tr('Publish gift', 'Опублікувати подарунок'), () => {}, 'adminPrimary');
      submit.type = 'submit';
      submit.disabled = !ready;
      msg.setAttribute('role', 'status');
      form.append(submit, msg);
      if (!ready) msg.hidden = true;
      pane.append(form);
      form.onsubmit = async (e) => {
        e.preventDefault();
        if (submit.disabled) return;
        const gear = {};
        for (const [id, input] of gearInputs) {
          const v = input.value.trim() || '0';
          if (!/^(?:0|[1-9][0-9]{0,2}|1000)$/.test(v) || Number(v) > Number(input.max)) {
            msg.textContent = err({ message: 'invalid_equipment' });

            return;
          }
          if (Number(v) > 0) gear[id] = Number(v);
        }
        const localized = {};
        for (const [code, f] of languageFields) {
          const title = f.title.value.trim(), description = f.description.value.trim();
          if (!title || !description || title.length > 100 || description.length > 800) {
            showLanguage(code);
            f.title.focus();
            msg.textContent = err({message: 'invalid_gift'});
            return;
          }
          localized[code] = {title, description};
        }
        if (!/^(?:0|[1-9][0-9]{0,2}|1000)$/.test(amount.value.trim()) ||
            (Number(amount.value) === 0 && !Object.keys(gear).length)) {
          msg.textContent = err({message: 'invalid_gift'});
          return;
        }
        const from = new Date(start.value),
          until = forever.checked ? null : new Date(end.value),
          target = audience.value === 'player' ? Number(player.value) : null;
        if (
          !Number.isFinite(+from) ||
          (until && (!Number.isFinite(+until) || until <= from || +until <= time()))
        ) {
          msg.textContent = err({ message: 'invalid_period' });
          return;
        }
        if (
          target !== null &&
          (!/^[1-9][0-9]{0,15}$/.test(player.value) || !Number.isSafeInteger(target) || target < 1)
        ) {
          msg.textContent = err({ message: 'invalid_recipient' });
          return;
        }
        const who =
          target === null
            ? tr('all registered players', 'усі зареєстровані гравці')
            : tr('player ID ', 'гравець ID ') + target;
        submit.disabled = true;
        window.closeGiftCalendar();
        if (
          !(await window.adminConfirm(
            tr('Publish gift for: ', 'Опублікувати подарунок для: ') +
              who +
              ', ' +
              rewardText({ amount: Number(amount.value), equipment: gear }) +
              '?'
          ))
        ) {
          submit.disabled = false;
          return;
        }
        msg.textContent = tr('Publishing', 'Публікація');
        try {
          await giftApi({
            action: 'gift_admin_create',
            theme: selected,
            title: localized.uk.title,
            description: localized.uk.description,
            title_en: localized.en.title,
            description_en: localized.en.description,
            translations: localized,
            amount: Number(amount.value),
            equipment: gear,
            starts_at: from.toISOString(),
            ends_at: until ? until.toISOString() : null,
            recipient_player_id: target
          });
    
          await window.renderAdminGifts(pane, 0);
          const done = el(
            'p',
            'adminNotice adminSuccess',
            tr('Gift published successfully', 'Подарунок успішно опубліковано')
          );
          pane.prepend(done);
        } catch (e) {
          msg.textContent = err(e);
          submit.disabled = false;
        }
      };
      const list = el('div', 'adminGiftCampaignList');
      pane.append(el('h3', 'adminGiftListTitle', tr('Published gifts', 'Опубліковані подарунки')), list);
      if (!result.gifts?.length)
        list.append(el('p', 'giftState', tr('No gifts on this page', 'На цій сторінці немає подарунків')));
      for (const g of result.gifts || []) {
        const card = el('article', 'adminGiftCampaign'),
          info = el('div', 'adminGiftCampaignInfo'),
          top = el('div', 'adminGiftCampaignTop'),
          [key, label] = campaignStatus(g, time());
        top.append(el('h3', 'ui-gifts-top-h3', name(g)), el('span', 'adminGiftBadge ' + key, label));
        info.append(top, el('p', 'adminGiftCampaignDescription', desc(g)));
        const meta = el('div', 'adminGiftCampaignMeta');
        if (g.amount > 0) meta.append(coin(g));
        for (const [id, n] of gearEntries(g))
          meta.append(el('span', 'giftEquipmentAdmin', gearName(id) + ' x' + n));
        meta.append(
          el('span', 'ui-gifts-meta-span', tr('Claimed by: ', 'Отримали: ') + g.claims),
          el(
            'span',
            'ui-gifts-meta-span',
            g.recipient_player_id == null
              ? tr('All registered players', 'Усі зареєстровані')
              : tr('Player ID ', 'Гравець ID ') + g.recipient_player_id
          ),
          el('span', 'ui-gifts-meta-span', tr('From ', 'З ') + date(g.starts_at || g.created_at)),
          el('span', 'ui-gifts-meta-span', period(g))
        );
        info.append(meta);
        const remove = button(
          tr('Delete gift', 'Видалити подарунок'),
          async () => {
            if (
              remove.disabled ||
              !(await window.adminConfirm(
                tr(
                  'Delete this gift? Players will no longer see or claim it. Already received rewards will not be removed',
                  'Видалити цей подарунок? Гравці більше не бачитимуть його й не зможуть забрати. Уже отримані нагороди залишаться'
                )
              ))
            )
              return;
            remove.disabled = true;
            try {
              await giftApi({ action: 'gift_admin_delete', item: g.id });
        
              await window.renderAdminGifts(pane, offset);
            } catch (e) {
              remove.disabled = false;
              info.append(el('p', 'adminNotice', err(e)));
            }
          },
          'adminDanger'
        );
        remove.disabled = !ready;
        card.append(themeArt(g, 'adminGiftCampaignArt'), info);
        if (g.id !== 'registration') card.append(remove);
        list.append(card);
      }
      if (offset > 0 || result.has_more) {
        const nav = el('div', 'adminPages'),
          prev = button(tr('Previous', 'Назад'), () =>
            window.renderAdminGifts(pane, Math.max(0, offset - 50))
          ),
          next = button(tr('Next', 'Далі'), () => window.renderAdminGifts(pane, offset + 50));
        prev.disabled = offset === 0;
        next.disabled = !result.has_more;
        nav.append(prev, el('span', 'ui-gifts-nav-span', String(Math.floor(offset / 50) + 1)), next);
        pane.append(nav);
      }
    } catch (e) {
      if (pane.isConnected && !pane.hidden && seq === adminEpoch) {
        pane.replaceChildren(
          el('p', 'adminNotice', err(e)),
          button(tr('Retry', 'Спробувати ще раз'), () => window.renderAdminGifts(pane, offset))
        );
      }
    }
  };

export const render = window.renderAdminGifts;
