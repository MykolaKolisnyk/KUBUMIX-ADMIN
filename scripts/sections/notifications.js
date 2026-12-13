// Редактор оголошень 12 мов, історія та підрозділ звернень гравців.
const gameLanguages330=[['uk','Українська'],['en','English'],['pl','Polski'],['de','Deutsch'],['es','Español'],['pt-BR','Português'],['fr','Français'],['tr','Türkçe'],['it','Italiano'],['id','Indonesia'],['cs','Čeština'],['ro','Română']];
const gameLanguage='uk';const api=p=>window.accountService.notifications(p);function pageValid(v){if(!Array.isArray(v?.items)||v.error)throw Error('invalid_inbox');return v;}
  const tr = (en, uk) => uk,
    el = (tag, cls = '', txt = '') => {
      const e = document.createElement(tag);
      e.className = cls || 'notificationNode';
      e.textContent = txt;
      return e;
    };
  const button = (txt, fn, cls = 'notificationButton') => {
    const b = el('button', cls, txt);
    b.type = 'button';
    b.onclick = fn;
    return b;
  };
  const date = (n) => {
    const d = new Date(n.created_at);
    return Number.isFinite(+d)
      ? d.toLocaleString(gameLanguage === 'uk' ? 'uk-UA' : gameLanguage === 'en' ? 'en-GB' : gameLanguage, {
          dateStyle: 'medium',
          timeStyle: 'short'
        })
      : '';
  };
  // Оголошення показується обраною мовою; старі записи залишаються сумісними.
  // Читає текст оголошення потрібною мовою з резервним значенням.
  function announcementText(n, key) {
    const value = n.translations?.[gameLanguage]?.[key];
    if (typeof value === 'string' && value.trim()) return value;
    return gameLanguage === 'uk' ? n[key] : n[key + '_en'] || n[key];
  }
  const title = (n) => announcementText(n, 'title'),
    body = (n) => announcementText(n, 'body');
  const feedbackCategories = {
    bug: ['Report a bug', 'Повідомити про помилку'],
    idea: ['Suggest an idea', 'Запропонувати ідею'],
    question: ['Ask a question', 'Поставити запитання'],
    other: ['Other request', 'Інше звернення']
  };
  window.renderNotificationsAdministration = function (pane, onUnread = () => {}) {
    if (!window.accountService?.canAdmin) return;
    const form = el('form', 'notificationAdminForm'),
      heading = el('h3', 'notificationAdminHeading', tr('Announcements', 'Оголошення')),
      status = el('p', 'notificationStatus'),
      history = el('div', 'notificationAdminHistory');
    function field(container, label, area, max) {
      const wrap = el('label', 'notificationAdminField'),
        caption = el('span', 'notificationAdminLabel', label),
        input = el(area ? 'textarea' : 'input', 'notificationAdminInput');
      input.maxLength = max;
      if (area) input.rows = 3;
      wrap.append(caption, input);
      container.append(wrap);
      return input;
    }
    form.append(heading);
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    // Один редактор на вибрану мову, чернетки всіх мов зберігаються до публікації.
    const languages = [...gameLanguages330].sort(
      (a, b) => (a[0] === 'uk' ? -2 : a[0] === 'en' ? -1 : 0) - (b[0] === 'uk' ? -2 : b[0] === 'en' ? -1 : 0)
    );
    const selector = el('select', 'notificationAdminInput notificationAdminLocale'),
      selectorLabel = el('label', 'notificationAdminField'),
      fields = new Map();
    selectorLabel.append(el('span', 'notificationAdminLabel', tr('Language', 'Мова')), selector);
    form.append(selectorLabel);
    for (const [code, label] of languages) {
      const option = el('option', 'notificationNode', label);
      option.value = code;
      option.setAttribute('data-no-translate', '');
      selector.append(option);
      const group = el('div', 'notificationAdminLocaleFields');
      const t = field(group, tr('Title', 'Заголовок'), false, 120),
        b = field(group, tr('Message', 'Текст оголошення'), true, 2000);
      fields.set(code, { group, t, b, option, label });
      form.append(group);
    }
    // Перемикає мовну версію в редакторі.
    function selectLanguage(code) {
      selector.value = code;
      for (const [id, f] of fields) f.group.hidden = id !== code;
    }
    // Оновлює позначки стану заповнення перекладів.
    function updateLanguageLabels() {
      for (const f of fields.values())
        f.option.textContent = f.label + (f.t.value.trim() && f.b.value.trim() ? ' ✓' : '');
    }
    selector.onchange = () => selectLanguage(selector.value);
    selectLanguage('uk');
    let allLocalesReady = false;
    const send = button(tr('Send announcement', 'Надіслати оголошення'), () => {}, 'adminPrimary');
    send.type = 'submit';
    const audience = el('select', 'notificationAdminInput'), recipient = field(form, tr('Player ID', 'ID гравця'), false, 16);
    for (const [v, en, uk] of [['all', 'All players', 'Усі гравці'], ['one', 'Player by ID', 'Гравець за ID']]) {
      const o = el('option', '', tr(en, uk));
      o.value = v;
      audience.append(o);
    }
    const targetField = el('label', 'notificationAdminField');
    targetField.append(el('span', 'notificationAdminLabel', tr('Recipients', 'Одержувачі')), audience);
    form.insertBefore(targetField, recipient.parentElement);
    recipient.inputMode = 'numeric';
    recipient.parentElement.hidden = true;
    audience.onchange = () => {
      recipient.parentElement.hidden = audience.value !== 'one';
      requestId = null;
    };
    form.append(send, status);
    let requestId = null,
      submitting = false;
    let sentRows = [],
      historyMore = false,
      historyBusy = false,
      confirmId = null;
    // Відображає історію опублікованих оголошень.
    function paintHistory() {
      if (!history.isConnected) return;
      history.replaceChildren(
        el('h3', 'notificationAdminHeading', tr('Sent announcements', 'Надіслані оголошення'))
      );
      if (!sentRows.length)
        history.append(el('p', 'notificationStatus', tr('No sent announcements', 'Надісланих оголошень немає')));
      for (const n of sentRows) {
        const a = el('article', 'notificationAdminItem'),
          head = el('div', 'notificationAdminItemHead');
        head.append(el('strong', 'notificationTitle', title(n)), el('time', 'notificationDate', date(n)), el('small', 'notificationDate', n.recipient_player_id?'ID ' + n.recipient_player_id: tr('All players', 'Усі гравці')));
        const tools = el('div', 'notificationAdminItemTools');
        const remove = button(
          tr('Delete for everyone', 'Видалити для всіх'),
          () => {
            confirmId = n.id;
            paintHistory();
          },
          'notificationButton notificationDelete'
        );
        remove.disabled = historyBusy;
        tools.append(remove);
        a.append(head, el('p', 'notificationReaderBody', body(n)), tools);
        if (confirmId === n.id) {
          const c = el('div', 'notificationClearConfirm');
          c.append(
            el(
              'p',
              'notificationStatus',
              tr(
                'Permanently delete this announcement from the database and every player’s inbox?',
                'Назавжди видалити це оголошення з бази та у всіх гравців?'
              )
            ),
            button(
              tr('Delete for everyone', 'Видалити для всіх'),
              () => retract(n.id),
              'notificationButton notificationDelete'
            ),
            button(tr('Cancel', 'Скасувати'), () => {
              confirmId = null;
              paintHistory();
            })
          );
          a.append(c);
        }
        history.append(a);
      }
      if (historyMore) {
        const more = button(tr('Earlier announcements', 'Раніші оголошення'), () => historyLoad(true));
        more.disabled = historyBusy;
        history.append(more);
      }
    }
    // Читає історію з сервера; older запитує наступну порцію старіших записів.
    async function historyLoad(older = false) {
      if (historyBusy) return;
      historyBusy = true;
      if (!older) history.replaceChildren(window.uiState('loading', tr('Loading', 'Завантаження')));
      try {
        const payload = { action: 'history' };
        if (older && sentRows.length) payload.before = sentRows.at(-1).id;
        const v = pageValid(await api(payload));
        allLocalesReady = v.announcement_locales === true;
        if (!pane.isConnected || !history.isConnected) return;
        const map = new Map((older ? sentRows : []).map((n) => [n.id, n]));
        for (const n of v.items) map.set(n.id, n);
        sentRows = [...map.values()].sort((a, b) => b.id - a.id);
        historyMore = !!v.more;
        confirmId = null;
      } catch {
        if (history.isConnected)
          window.inlineState(status, 'error', tr('Could not load history', 'Не вдалося завантажити історію'));
      } finally {
        historyBusy = false;
        paintHistory();
      }
    }
    // Відкликає оголошення за його серверним ID.
    async function retract(id) {
      if (historyBusy) return;
      historyBusy = true;
      paintHistory();
      try {
        const v = await api({ action: 'retract', ids: [id] });
        if (!v.ok) throw Error('retract_failed');
        sentRows = sentRows.filter((n) => n.id !== id);
        confirmId = null;
        window.inlineState(status, 'success', tr('Deleted for everyone', 'Видалено для всіх'));

      } catch {
        window.inlineState(
          status,
          'error',
          tr('Could not delete announcement', 'Не вдалося видалити оголошення')
        );
      } finally {
        historyBusy = false;
        paintHistory();
      }
    }
    form.oninput = () => {
      requestId = null;
      updateLanguageLabels();
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (submitting) return;
      const translations = {};
      for (const [code, f] of fields) {
        const title = f.t.value.trim(),
          body = f.b.value.trim();
        if ((title && !body) || (!title && body) || (code === 'uk' && (!title || !body))) {
          selectLanguage(code);
          window.inlineState(
            status,
            'error',
            tr('Enter both a title and a message', 'Введіть заголовок і текст')
          );
          return;
        }
        if (title && body) translations[code] = { title, body };
      }
      const extra = Object.fromEntries(
        Object.entries(translations).filter(([code]) => !['uk', 'en'].includes(code))
      );
      if (Object.keys(extra).length && !allLocalesReady) {
        window.inlineState(
          status,
          'error',
          tr(
            'Update the notification server to publish additional languages',
            'Оновіть сервер сповіщень для публікації іншими мовами'
          )
        );
        return;
      }
      const target = audience.value === 'one'?Number(recipient.value): null;
      if (target !== null && (!/^[1-9][0-9]{0,15}$/.test(recipient.value) || !Number.isSafeInteger(target))) {
        window.inlineState(status, 'error', tr('Invalid player ID', 'Некоректний ID гравця'));
        return;
      }
      submitting = true;
      send.disabled = true;
      const payload = {
        sender: 'game', recipient_player_id: target,
        title: translations.uk.title,
        body: translations.uk.body,
        title_en: translations.en?.title || '',
        body_en: translations.en?.body || ''
      };
      if (allLocalesReady) payload.translations = extra;
      if (
        !(await window.adminConfirm(
          target === null?tr('Send this announcement to all players?', 'Надіслати це оголошення всім гравцям?'): tr('Send announcement to player ID ', 'Надіслати оголошення гравцю ID ') + target + '?'
        ))
      ) {
        submitting = false;
        send.disabled = false;
        return;
      }
      requestId = requestId || crypto.randomUUID();
      window.inlineState(status, 'loading', tr('Sending', 'Надсилання'));
      try {
        const v = await api({ action: 'publish', request_id: requestId, ...payload });
        if (!v.ok) throw Error('publish_failed');
        // Не стираємо нову чернетку, якщо вона змінилася під час мережевого запиту.
        const unchanged = [...fields].every(
          ([code, f]) =>
            f.t.value.trim() === (translations[code]?.title || '') &&
            f.b.value.trim() === (translations[code]?.body || '')
        );
        if (unchanged) {
          form.reset();
          recipient.parentElement.hidden = true;
          selectLanguage('uk');
          updateLanguageLabels();
        }
        requestId = null;
        window.inlineState(status, 'success', tr('Announcement sent', 'Оголошення надіслано'));
        historyLoad();
      } catch {
        window.inlineState(
          status,
          'error',
          tr('Could not send. Retry', 'Не вдалося надіслати. Спробуйте ще раз')
        );
      } finally {
        submitting = false;
        send.disabled = false;
      }
    };
    const tabs = el('div', 'notificationAdminTabs'), announcements = el('div', 'notificationAdminSection'), feedback = el('div', 'notificationAdminSection');
    let feedbackRows = [], feedbackUnread = 0, feedbackMore = false, feedbackBusy = false, feedbackError = false, feedbackLoaded = false;
    const announcementsTab = button(tr('Announcements', 'Оголошення'), () => switchTab(false)), feedbackTab = button(tr('Player requests', 'Звернення гравців'), () => switchTab(true));
    function updateCount() {
      feedbackTab.textContent = tr('Player requests', 'Звернення гравців')+(feedbackUnread?' (' + feedbackUnread + ')': '');
      onUnread(feedbackUnread);
    }
    // Перемикає між внутрішніми розділами повідомлень.
    function switchTab(show) {
      announcements.hidden = show;
      feedback.hidden = !show;
      announcementsTab.classList.toggle('active', !show);
      feedbackTab.classList.toggle('active', show);
      if (show)feedbackLoad();
    }
    // Відображає отримані звернення гравців.
    function paintFeedback() {
      if (!feedback.isConnected) return;
      const head = el('div', 'notificationFeedbackToolbar');
      head.append(el('h3', 'notificationAdminHeading', tr('Player requests', 'Звернення гравців')), button(tr('Refresh', 'Оновити'), () => feedbackLoad()));
      feedback.replaceChildren(head);
      if (feedbackError)feedback.append(el('p', 'notificationStatus', tr('Could not load requests', 'Не вдалося завантажити звернення')));
      else if (!feedbackRows.length)feedback.append(window.uiState(feedbackBusy?'loading': 'empty', feedbackBusy?tr('Loading', 'Завантаження'): tr('No requests', 'Немає звернень')));
      for (const r of feedbackRows) {
        const a = el('article', 'notificationFeedbackReport'+(r.read_at?'': ' unread'));
        const identity = el('div', 'notificationFeedbackIdentity'), info = el('div', 'notificationFeedbackPlayer');
        const avatar = window.makePlayerAvatar(r.nickname, Number(r.player_id) === 1, false);
        info.append(el('strong', 'notificationTitle', r.nickname || '—'), el('small', 'notificationDate', 'ID ' + r.player_id));
        const meta = el('div', 'notificationFeedbackMeta');
        meta.append(el('strong', 'notificationFeedbackCategory', tr(...(feedbackCategories[r.category] || feedbackCategories.other))), el('time', 'notificationDate', date(r)));
        identity.append(avatar, info, meta);
        a.append(identity, el('strong', 'notificationFeedbackSubject', r.title), el('p', 'notificationReaderBody', r.body));
        if (!r.read_at) {
          const read = button(tr('Mark as read', 'Позначити прочитаним'), async() => {
            read.disabled = true;
            try {
              const v = await api({action: 'feedback_read', id: r.id});
              if (!v.ok) throw Error('read_failed');
              r.read_at = new Date().toISOString();
              feedbackUnread = Number(v.unread) || 0;
              updateCount();
              paintFeedback();
            }
            catch {
              read.disabled = false;
              read.textContent = tr('Retry', 'Спробувати ще раз');
            }
          });
          const tools = el('div', 'notificationAdminItemTools');
          tools.append(read);
          a.append(tools);
        }
        feedback.append(a);
      }
      if (feedbackMore) {
        const b = button(tr('Earlier requests', 'Раніші звернення'), () => feedbackLoad(true));
        b.disabled = feedbackBusy;
        feedback.append(b);
      }
      window.refreshPlayerAvatars?.();
    }
    // Завантажує сторінку звернень; older продовжує з попереднього курсора.
    async function feedbackLoad(older = false) {
      if (feedbackBusy || !pane.isConnected || !window.accountService?.canAdmin) return;
      feedbackBusy = true;
      feedbackError = false;
      if (!feedbackLoaded)paintFeedback();
      try {
        const v = pageValid(await api({action: 'feedback_list', ...(older && feedbackRows.length?{before: feedbackRows.at(-1).id}: {})}));
        if (!feedback.isConnected) return;
        const map = new Map((older?feedbackRows: []).map(r => [r.id, r]));
        for (const r of v.items)map.set(r.id, r);
        feedbackRows = [...map.values()].sort((a, b) => b.id - a.id);
        feedbackUnread = Number(v.unread) || 0;
        feedbackMore = !!v.more;
        feedbackLoaded = true;
        updateCount();
      } catch {
        feedbackError = true;
      } finally {
        feedbackBusy = false;
        paintFeedback();
      }
    }
    tabs.append(announcementsTab, feedbackTab);
    announcements.append(form, history);
    feedback.hidden = true;
    announcementsTab.classList.add('active');
    pane.replaceChildren(tabs, announcements, feedback);
    historyLoad();
    const poll = setInterval(() => {
      if (!feedback.isConnected || !window.accountService?.canAdmin) {
        clearInterval(poll);
        return;
      }
      if (!pane.hidden && !feedback.hidden && !document.hidden)feedbackLoad();
    }, 30000);
  };

export const render=window.renderNotificationsAdministration;
