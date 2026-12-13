// Інтерфейс адміністратора та перевірка прав доступу.

'use strict';
(() => {
  const tr = (en, uk) => (document.documentElement.lang === 'uk' ? uk : en);
  const raw362 = (node, value) => {
    if (value) node.dataset.noTranslate = '';
    return node;
  };
  const el = (tag, cls = '', text = '') => {
    const n = document.createElement(tag);
    n.className = cls || 'admin' + tag[0].toUpperCase() + tag.slice(1);
    if (text) n.textContent = text;
    return n;
  };
  const btn = (text, fn, cls = '') => {
    const n = el('button', cls, text);
    n.type = 'button';
    n.onclick = fn;
    return n;
  };

  let pendingConfirm = null;
  window.adminConfirm = (message, labels = {}) => {
    if (pendingConfirm) return Promise.resolve(false);
    window.closeGiftCalendar?.();
    return new Promise((resolve) => {
      const host = document.querySelector('.adminBackdrop') || document.body,
        focus = document.activeElement;
      const layer = el('div', 'adminConfirmLayer'),
        box = el('section', 'adminConfirmBox'),
        title = el('h3', 'ui-adminPanel-title-h3', labels.title || tr('Confirm action', 'Підтвердження дії')),
        desc = el('p', 'ui-adminPanel-desc-p', message),
        row = el('div', 'adminConfirmActions');
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      title.id = 'adminConfirmTitle';
      desc.id = 'adminConfirmMessage';
      box.setAttribute('aria-labelledby', title.id);
      box.setAttribute('aria-describedby', desc.id);
      const finish = (ok) => {
        if (pendingConfirm !== finish) return;
        pendingConfirm = null;
        document.removeEventListener('keydown', keys, true);
        layer.remove();
        focus?.focus?.();
        resolve(ok);
      };
      const cancel = btn(labels.cancel || tr('Cancel', 'Скасувати'), () => finish(false)),
        okay = btn(labels.ok || tr('Confirm', 'Підтвердити'), () => finish(true), 'adminPrimary');
      function keys(e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          finish(false);
        } else if (e.key === 'Tab') {
          e.preventDefault();
          e.stopImmediatePropagation();
          (document.activeElement === cancel ? okay : cancel).focus();
        }
      }
      pendingConfirm = finish;
      row.append(cancel, okay);
      box.append(title, desc, row);
      layer.append(box);
      host.append(layer);
      layer.addEventListener('pointerdown', (e) => {
        if (e.target === layer) finish(false);
      });
      document.addEventListener('keydown', keys, true);
      cancel.focus();
    });
  };
  const date = (x) => {
    const d = new Date(x);
    return x && Number.isFinite(+d)
      ? d.toLocaleString(document.documentElement.lang === 'uk' ? 'uk-UA' : 'en-GB', {
          dateStyle: 'medium',
          timeStyle: 'short'
        })
      : '—';
  };
  let presenceTimer = 0,
    panel = null,
    version = 0,
    detailVersion = 0,
    rows = [],
    offset = 0,
    query = '',
    selected = null,
    returnFocus = null,
    mutating = false;
  // Закриває інтерфейс і прибирає активні обробники, таймери та тимчасові елементи.
  function close() {
    if (mutating) return;
    clearInterval(presenceTimer);
    presenceTimer = 0;
    pendingConfirm?.(false);
    window.closeGiftCalendar?.();
    version++;
    detailVersion++;
    panel?.remove();
    panel = null;
    returnFocus?.focus?.();
    returnFocus = null;
  }
  window.closeAdminPanel = () => {
    mutating = false;
    close();
  };
  function error(e) {
    return e?.message === 'forbidden'
      ? tr('Access denied', 'Доступ заборонено')
      : tr('Request failed. Please try again', 'Не вдалося виконати запит. Спробуйте ще раз');
  }
  window.openAdminPanel = () => {
    if (!window.accountService?.canAdmin || panel) return;
    returnFocus = document.activeElement;
    rows = [];
    offset = 0;
    query = '';
    selected = null;
    panel = el('div', 'adminBackdrop');
    panel.id = 'admin146';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'adminTitle');
    panel.dataset.navigation = 'pointer';
    panel.addEventListener(
      'pointerdown',
      () => {
        panel.dataset.navigation = 'pointer';
      },
      true
    );
    panel.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Tab' || e.key.startsWith('Arrow') || e.key === 'Enter' || e.key === ' ') {
          panel.dataset.navigation = 'keyboard';
        }
      },
      true
    );
    const card = el('section', 'adminCard'),
      head = el('header', 'adminHead'),
      heading = el('div', 'ui-adminPanel-heading-div'),
      title = el('h2', 'ui-adminPanel-title-h2', 'KUBUMIX ADMIN');
    title.id = 'adminTitle';
    heading.append(title);
    const brand = el('div','adminBrand'); const logo = el('img'); logo.src='assets/brand/logo.webp'; logo.alt='KUBUMIX'; brand.append(logo, heading); head.append(brand, btn('Вийти', () => window.logoutAdmin(), 'adminSecondary'));
    card.append(head);
    const body = el('div', 'adminBody'),
      left = el('section', 'adminList'),
      right = el('section', 'adminDetail');
    body.append(left, right);
    card.append(body);
    panel.append(card);
    document.body.append(panel);
    const search = el('form', 'adminSearch'),
      input = el('input', 'ui-adminPanel-input');
    input.type = 'search';
    input.placeholder = tr('Nickname or player ID', 'Нікнейм або ID гравця');
    input.setAttribute('aria-label', input.placeholder);
    input.maxLength = 100;
    let playerSearchTimer = null;
    // Відкладає запит пошуку, щоб не надсилати його після кожного натискання клавіші.
    const playerSearch = (delay) => {
      clearTimeout(playerSearchTimer);
      query = input.value.trim();
      offset = 0;
      selected = null;
      version++;
      detailVersion++;
      playerSearchTimer = setTimeout(() => {
        if (card.isConnected && !body.hidden && !mutating) load();
      }, delay);
    };
    search.onsubmit = (e) => {
      e.preventDefault();
      playerSearch(0);
    };
    search.append(input);
    input.addEventListener('input', (e) => {
      if (!e.isComposing) playerSearch(350);
    });
    input.addEventListener('compositionend', () => playerSearch(350));
    input.addEventListener('search', () => {
      if (!input.value && query) {
        query = '';
        offset = 0;
        selected = null;
        load();
      }
    });
    const presenceSummary = btn('', () => view('presence'), 'adminPresenceSummary'),
      list = el('div', 'adminRows'),
      notice = el('p', 'adminNotice'),
      pages = el('div', 'adminPages'),
      prev = btn(tr('Previous', 'Назад'), () => {
        offset = Math.max(0, offset - 50);
        selected = null;
        load();
      }),
      next = btn(tr('Next', 'Далі'), () => {
        offset += 50;
        selected = null;
        load();
      });
    pages.append(prev, next);
    left.append(presenceSummary, search, notice, list, pages);
    const tabs = el('nav', 'adminTabs'),
      playersTab = btn(tr('Players', 'Гравці'), () => view(false)),
      reportsTab = btn(tr('Reports', 'Скарги'), () => view(true)),
      reportPane = el('section', 'adminReportPane');
    const mapsTab = btn(tr('Maps', 'Карти'), () => view('maps')),
      mapsPane = el('section', 'adminReportPane');
    mapsPane.hidden = true;
    const appealsTab = btn(tr('AIRMIX', 'AIRMIX'), () => view('blocked')),
      appealsPane = el('section', 'adminReportPane');
    appealsPane.hidden = true;
    const giftsTab = btn(tr('Gifts', 'Подарунки'), () => view('gifts')),
      giftsPane = el('section', 'adminReportPane');
    giftsPane.hidden = true;
    const coinsTab = btn(tr('Kubcoins', 'Кубкоїни'), () => view('coins')),
      coinsPane = el('section', 'adminReportPane');
    coinsPane.hidden = true;
    const blockedPane = el('section', 'adminReportPane adminBlockedPane'),
      blockNav = el('nav', 'adminBlockedTabs'),
      blockedSwitch = btn(tr('Blocked accounts', 'Заблоковані акаунти'), () => view('blocked')),
      appealSwitch = btn(tr('Block appeals', 'Оскарження блокувань'), () => view('appeals'));
    blockedPane.hidden = blockNav.hidden = true;
    blockNav.append(blockedSwitch, appealSwitch);
    const presenceTab = btn(tr('Presence', 'Присутність'), () => view('presence')),
      presencePane = el('section', 'adminReportPane adminPresencePane');
    presencePane.hidden = true;
    const notificationAnnouncementsTab = btn(tr('Notifications', 'Сповіщення'), () => view('notifications')),
      notificationAnnouncementsPane = el('section', 'adminReportPane notificationAdminPane');
    notificationAnnouncementsPane.hidden = true;
    const maintenanceTab = btn(window.translateUiText?.('Technical maintenance') || tr('Technical maintenance', 'Технічні роботи'), () => view('maintenance')),
      maintenancePane = el('section', 'adminReportPane adminMaintenance230');
    maintenancePane.hidden = true;
    tabs.append(
      playersTab,
      presenceTab,
      reportsTab,
      mapsTab,
      appealsTab,
      giftsTab,
      coinsTab,
      notificationAnnouncementsTab, maintenanceTab
    );
    tabs.setAttribute('aria-label', tr('Administration sections', 'Розділи адміністрування'));
    card.insertBefore(tabs, body);
    card.append(
      presencePane,
      reportPane,
      mapsPane,
      blockNav,
      blockedPane,
      appealsPane,
      giftsPane,
      coinsPane,
      notificationAnnouncementsPane, maintenancePane
    );
    reportPane.hidden = true;
    playersTab.classList.add('active');
    playersTab.setAttribute('aria-current', 'page');
    let reportsOffset = 0,
      reportEpoch = 0,
      activeSection = false;
    // Перемикає вкладку й запускає завантаження лише потрібного розділу.
    function view(show) {
      if (mutating || show === activeSection) return;
      activeSection = show;
      maintenancePane.hidden = show !== 'maintenance';
      maintenanceTab.classList.toggle('active', show === 'maintenance');
      if (show === 'maintenance') window.loadAdminSection('maintenance', maintenancePane);
      notificationAnnouncementsPane.hidden = show !== 'notifications';
      notificationAnnouncementsTab.classList.toggle('active', show === 'notifications');
      if (show === 'notifications') window.loadAdminSection('notifications', notificationAnnouncementsPane, n => {
        notificationAnnouncementsTab.textContent = tr('Notifications', 'Сповіщення')+(n?' (' + n + ')': '');
      });
      window.closeGiftCalendar?.();
      const sections = new Map([
        [false, playersTab],
        [true, reportsTab],
        ['presence', presenceTab],
        ['maps', mapsTab],
        ['blocked', appealsTab],
        ['appeals', appealsTab],
        ['gifts', giftsTab],
        ['coins', coinsTab],
        ['notifications', notificationAnnouncementsTab],
        ['maintenance', maintenanceTab]
      ]);
      const activeTab = sections.get(show) || playersTab;
      for (const button of tabs.querySelectorAll('button')) {
        if (button === activeTab) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
      }
      body.hidden = !!show;
      presencePane.hidden = show !== 'presence';
      presenceTab.classList.toggle('active', show === 'presence');
      if (show === 'presence') refreshPresence(true);
      else if (!show) refreshPresence();
      reportPane.hidden = show !== true;
      mapsPane.hidden = show !== 'maps';
      appealsPane.hidden = show !== 'appeals';
      giftsPane.hidden = show !== 'gifts';
      coinsPane.hidden = show !== 'coins';
      coinsTab.classList.toggle('active', show === 'coins');
      giftsTab.classList.toggle('active', show === 'gifts');
      appealsTab.classList.toggle('active', show === 'appeals' || show === 'blocked');
      blockNav.hidden = show !== 'appeals' && show !== 'blocked';
      blockedPane.hidden = show !== 'blocked';
      blockedSwitch.classList.toggle('active', show === 'blocked');
      appealSwitch.classList.toggle('active', show === 'appeals');
      playersTab.classList.toggle('active', !show);
      reportsTab.classList.toggle('active', show === true);
      mapsTab.classList.toggle('active', show === 'maps');
      if (show === true) loadReports();
      if (show === 'maps') loadMaps();
      if (show === 'appeals') loadAppeals();
      if (show === 'gifts') window.loadAdminSection('gifts', giftsPane);
      if (show === 'coins') window.loadAdminSection('coins', coinsPane);
      if (show === 'blocked') loadBlocked(true);
    }
    let blockedEpoch = 0,
      blockedOffset = 0,
      blockedRows = [],
      blockedMore = true;
    // Відкриває картку гравця за його серверним ID.
    function openAdminPlayer536(id) {
      query = String(id);
      input.value = query;
      offset = 0;
      selected = id;
      view(false);
      load();
    }
    // Отримує список заблокованих гравців; reset скидає поточну сторінку.
    async function loadBlocked(reset = false) {
      if (reset) {
        blockedOffset = 0;
        blockedRows = [];
        blockedMore = true;
      }
      const n = ++blockedEpoch;
      blockedPane.replaceChildren(
        window.uiState('loading', tr('Loading blocked players', 'Завантаження заблокованих гравців'), '', {
          brand: true
        })
      );
      try {
        for (let i = 0; i < 10 && blockedMore; i++) {
          const r = await api().admin({ action: 'list', offset: blockedOffset, query: '' });
          if (!panel || n !== blockedEpoch) return;
          if (!Array.isArray(r.players)) throw Error('invalid_response');
          const page = r.players.slice(0, 50);
          blockedRows.push(...page.filter((p) => p.blocked));
          blockedMore = r.players.length > 50;
          blockedOffset += page.length;
          if (page.length === 0) blockedMore = false;
        }
        const toolbar = el('div', 'adminReportToolbar');
        toolbar.append(
          el('h3', 'adminBlockedTitle', tr('Blocked accounts', 'Заблоковані акаунти')),
          btn(tr('Refresh', 'Оновити'), () => loadBlocked(true))
        );
        blockedPane.replaceChildren(toolbar);
        if (!blockedRows.length && !blockedMore)
          blockedPane.append(
            el('p', 'adminBlockedEmpty', tr('No blocked players', 'Заблокованих гравців немає'))
          );
        for (const p of blockedRows) {
          const row = el('article', 'adminBlockedRow'),
            identity = el('div', 'adminBlockedIdentity'),
            info = el('div', 'adminBlockedInfo');
          identity.append(
            window.makePlayerAvatar(p.nickname, false, false),
            el('strong', 'adminBlockedName', p.nickname || '—'),
            el('small', 'adminBlockedId', '#' + p.playerId)
          );
          info.append(
            raw362(
              el(
                'span',
                'adminBlockedReason',
                p.reason || tr('Reason not specified', 'Причину не зазначено')
              ),
              p.reason
            ),
            el(
              'small',
              'adminBlockedUntil',
              p.until ? tr('Until ', 'До ') + date(p.until) : tr('Permanent', 'Безстроково')
            )
          );
          row.append(
            identity,
            info,
            btn(tr('Open account', 'Відкрити акаунт'), () => openAdminPlayer536(p.playerId))
          );
          blockedPane.append(row);
        }
        if (blockedMore)
          blockedPane.append(
            btn(
              tr('Search more players', 'Переглянути більше гравців'),
              () => loadBlocked(false),
              'adminBlockedMore'
            )
          );
      } catch (e) {
        if (panel && n === blockedEpoch) {
          blockedPane.replaceChildren(
            el('p', 'adminNotice', tr('Could not load blocked users', 'Не вдалося завантажити список')),
            btn(tr('Retry', 'Повторити'), () => loadBlocked(true))
          );
        }
      }
    }
    // Завантажує скарги й створює елементи для їх модерації.
    async function loadReports() {
      const epoch = ++reportEpoch;
      reportPane.replaceChildren(window.uiState('loading', tr('Loading reports', 'Завантаження скарг')));
      try {
        const result = await api().adminReports({ action: 'list', offset: reportsOffset });
        if (!panel || epoch !== reportEpoch) return;
        reportPane.replaceChildren();
        const toolbar = el('div', 'adminReportToolbar');
        toolbar.append(
          el('h3', 'ui-adminPanel-loadReports-toolbar-h3', tr('Player reports', 'Скарги гравців')),
          btn(tr('Refresh', 'Оновити'), loadReports)
        );
        reportPane.append(toolbar);
        if (!result.reports.length)
          reportPane.append(
            window.uiState(
              'empty',
              tr('No reports', 'Скарг немає'),
              tr('Submitted reports will appear here', 'Тут з’являтимуться скарги гравців'),
              { icon: 'documents' }
            )
          );
        for (const item of result.reports.slice(0, 50)) {
          const card = el('article', 'adminReportItem'),
            meta = el('div', 'adminReportMeta');
          meta.append(
            el(
              'strong',
              'ui-adminPanel-loadReports-meta-strong',
              window.reportReason?.(item.reason) || item.reason
            ),
            el('small', 'ui-adminPanel-loadReports-meta-small', date(item.createdAt) + ', ' + item.roomId)
          );
          card.append(meta);
          const people = el('div', 'adminReportPeople');
          for (const [label, name, id] of [
            [tr('Reporter', 'Хто поскаржився'), item.reporterName, item.reporterId],
            [tr('Reported player', 'На кого скарга'), item.targetName, item.targetId]
          ]) {
            const block = el('div', 'ui-adminPanel-loadReports-block-div');
            block.append(
              el('small', 'ui-adminPanel-loadReports-block-small', label),
              el('strong', 'ui-adminPanel-loadReports-block-strong', name),
              el(
                'span',
                'ui-adminPanel-loadReports-block-span',
                id == null ? tr('Guest', 'Гість') : 'ID ' + id
              )
            );
            if (id != null) {
              const inspect = btn(tr('Open account', 'Відкрити акаунт'), () => openAdminPlayer536(id));
              block.append(inspect);
            }
            people.append(block);
          }
          card.append(people);
          if (item.detail) card.append(el('p', 'ui-adminPanel-loadReports-card-p', item.detail));
          const del = btn(
            tr('Delete report', 'Видалити скаргу'),
            async () => {
              if (
                mutating ||
                !(await window.adminConfirm(
                  tr(
                    'Permanently delete this report from the database?',
                    'Назавжди видалити цю скаргу з бази даних?'
                  )
                ))
              )
                return;
              mutating = true;
              del.disabled = true;
              try {
                await api().adminReports({ action: 'delete', id: item.id });
                mutating = false;
                loadReports();
              } catch (e) {
                mutating = false;
                del.disabled = false;
                card.append(window.uiState('error', error(e), '', { compact: true }));
              }
            },
            'adminDanger'
          );
          card.append(del);
          reportPane.append(card);
        }
        const nav = el('div', 'adminPages');
        const before = btn(tr('Previous', 'Назад'), () => {
            reportsOffset = Math.max(0, reportsOffset - 50);
            loadReports();
          }),
          after = btn(tr('Next', 'Далі'), () => {
            reportsOffset += 50;
            loadReports();
          });
        before.disabled = reportsOffset === 0;
        after.disabled = result.reports.length <= 50;
        nav.append(before, after);
        reportPane.append(nav);
      } catch (e) {
        if (panel && epoch === reportEpoch)
          reportPane.replaceChildren(
            window.uiState('error', error(e), '', {
              action: loadReports,
              actionLabel: tr('Retry', 'Спробувати ще раз')
            })
          );
      }
    }

    let appealEpoch = 0,
      appealOffset = 0;
    // Отримує апеляції та показує доступні рішення адміністратора.
    async function loadAppeals() {
      const epoch = ++appealEpoch;
      appealsPane.replaceChildren(window.uiState('loading', tr('Loading appeals', 'Завантаження оскаржень')));
      try {
        const data = await api().adminAppeals({ action: 'list', offset: appealOffset });
        if (!panel || epoch !== appealEpoch) return;
        const toolbar = el('div', 'adminReportToolbar');
        toolbar.append(
          el(
            'h3',
            'ui-adminPanel-loadAppeals-toolbar-h3',
            tr('Account block appeals', 'Оскарження блокувань')
          ),
          btn(tr('Refresh', 'Оновити'), loadAppeals)
        );
        appealsPane.replaceChildren(toolbar);
        if (!data.appeals.length)
          appealsPane.append(
            window.uiState(
              'empty',
              tr('No appeals', 'Оскаржень немає'),
              tr('New appeals will appear here', 'Тут з’являтимуться нові оскарження'),
              { icon: 'documents' }
            )
          );
        for (const item of data.appeals.slice(0, 50)) {
          const entry = el('article', 'adminAppealItem'),
            meta = el('div', 'adminAppealMeta'),
            identity = el('div', 'adminPlayer');
          meta.append(
            window.makePlayerAvatar(
              item.nickname,
              item.playerId === api().profile?.playerId,
              false,
              false,
              null,
              item.avatar
            )
          );
          identity.append(
            el('strong', 'ui-adminPanel-loadAppeals-identity-strong', item.nickname),
            el(
              'small',
              'ui-adminPanel-loadAppeals-identity-small',
              'ID ' + item.playerId + ', Lvl ' + item.level + ', ' + date(item.createdAt)
            )
          );
          const label = {
            pending: tr('Awaiting review', 'На розгляді'),
            accepted: tr('Accepted', 'Прийнято'),
            rejected: tr('Rejected', 'Відхилено')
          }[item.status];
          meta.append(
            identity,
            el('span', 'adminAppealState ' + item.status, label),
            btn(tr('Open account', 'Відкрити акаунт'), () => {
              query = String(item.playerId);
              input.value = query;
              offset = 0;
              selected = item.playerId;
              view(false);
              load();
            })
          );
          entry.append(meta);
          const ban = el('div', 'adminCurrentBan');
          ban.append(
            raw362(
              el(
                'strong',
                'ui-adminPanel-loadAppeals-ban-strong',
                item.reason || tr('No reason', 'Причину не зазначено')
              ),
              item.reason
            ),
            el(
              'p',
              'ui-adminPanel-loadAppeals-ban-p',
              item.until
                ? tr('Until ', 'До ') + date(item.until)
                : tr('Permanent block', 'Безстрокове блокування')
            ),
            el('small', 'ui-adminPanel-loadAppeals-ban-small', date(item.blockedAt))
          );
          entry.append(
            ban,
            el('strong', 'ui-adminPanel-loadAppeals-entry-strong', tr('Appeal message', 'Текст оскарження')),
            el('p', 'accAppealMessage', item.message)
          );
          if (item.status === 'pending') {
            const comment = el('textarea', 'ui-adminPanel-loadAppeals-comment-textarea');
            comment.maxLength = 1000;
            comment.rows = 3;
            comment.placeholder = tr('Comment on your decision', 'Коментар до рішення');
            comment.setAttribute('aria-label', comment.placeholder);
            const actions = el('div', 'adminMapActions'),
              message = el('p', 'adminNotice');
            const decide = async (decision) => {
              if (mutating) return;
              if (decision === 'rejected' && !comment.value.trim()) {
                message.textContent = tr(
                  'A rejection requires a comment',
                  'Для відхилення потрібен коментар'
                );
                comment.focus();
                return;
              }
              if (
                decision === 'accepted' &&
                !(await window.adminConfirm(
                  tr(
                    'Accept this appeal and lift this specific block if still active?',
                    'Прийняти оскарження та зняти саме це блокування, якщо воно ще активне?'
                  )
                ))
              )
                return;
              mutating = true;
              accept.disabled = reject.disabled = comment.disabled = true;
              message.textContent = tr('Saving', 'Збереження');
              try {
                await api().adminAppeals({
                  action: 'review',
                  id: item.id,
                  decision,
                  comment: comment.value.trim()
                });
                mutating = false;
                if (panel) loadAppeals();
              } catch (e) {
                message.textContent =
                  e.message === 'newer_ban'
                    ? tr(
                        'A newer block exists. Review it separately',
                        'Є новіше блокування. Перегляньте його окремо'
                      )
                    : error(e);
              } finally {
                mutating = false;
                accept.disabled = reject.disabled = comment.disabled = false;
              }
            };
            const accept = btn(
                item.activeBan
                  ? tr('Accept and unblock', 'Прийняти й розблокувати')
                  : tr('Accept appeal', 'Прийняти оскарження'),
                () => decide('accepted'),
                'adminPrimary'
              ),
              reject = btn(tr('Reject', 'Відхилити'), () => decide('rejected'), 'adminDanger');
            actions.append(accept, reject);
            entry.append(comment, actions, message);
          } else if (item.comment)
            entry.append(
              el(
                'strong',
                'ui-adminPanel-loadAppeals-entry-strong',
                tr('Administrator comment', 'Коментар адміністратора')
              ),
              el('p', 'ui-adminPanel-loadAppeals-entry-p', item.comment),
              el('small', 'ui-adminPanel-loadAppeals-entry-small', date(item.reviewedAt))
            );
          appealsPane.append(entry);
        }
        if (appealOffset > 0 || data.appeals.length > 50) {
          const nav = el('div', 'adminPages'),
            back = btn(tr('Previous', 'Назад'), () => {
              appealOffset = Math.max(0, appealOffset - 50);
              loadAppeals();
            }),
            next = btn(tr('Next', 'Далі'), () => {
              appealOffset += 50;
              loadAppeals();
            });
          back.disabled = appealOffset === 0;
          next.disabled = data.appeals.length <= 50;
          nav.append(back, next);
          appealsPane.append(nav);
        }
      } catch (e) {
        if (panel && epoch === appealEpoch)
          appealsPane.replaceChildren(
            window.uiState('error', error(e), '', {
              action: loadAppeals,
              actionLabel: tr('Retry', 'Спробувати ще раз')
            })
          );
      }
    }
    // Передає відкриття заявок карт окремому модулю.
    function loadMaps() {
      window.loadAdminSection('maps', mapsPane);
    }
    const api = () => window.accountService;
    const presenceLabel = (mode) =>
      ({
        menu: tr('Main menu', 'Головне меню'),
        online: tr('Online battle', 'Онлайн-бій'),
        offline: tr('Offline battle', 'Офлайн-бій'),
        range: tr('Training range', 'Полігон'),
        editor: tr('Map editor', 'Редактор карт'),
        away: tr('Not connected', 'Не в мережі')
      })[mode] || tr('Unknown', 'Невідомо');
    let presenceStatuses = {},
      presenceKnown = false,
      presenceBusy = false,
      presenceQueued = false,
      presenceSeq = 0,
      liveOffset = 0,
      liveQuery = '';
    const liveControls = el('div', 'adminPresenceControls'),
      liveSearch = el('input', 'adminPresenceSearch'),
      liveResults = el('div', 'adminPresenceResults'),
      liveTotals = el('div', 'adminPresenceTotals');
    liveSearch.type = 'search';
    liveSearch.placeholder = tr('Nickname or ID', 'Нікнейм або ID');
    liveSearch.maxLength = 100;
    liveSearch.setAttribute('aria-label', liveSearch.placeholder);
    const liveForm = el('form', 'adminSearch');
    let presenceSearchTimer = null;
    liveForm.append(liveSearch);
    // Відкладає оновлення результатів пошуку серед підключених користувачів.
    const presenceSearch = (delay) => {
      clearTimeout(presenceSearchTimer);
      liveQuery = liveSearch.value.trim();
      liveOffset = 0;
      presenceSearchTimer = setTimeout(() => {
        if (card.isConnected && !presencePane.hidden && !mutating) refreshPresence(true);
      }, delay);
    };
    liveForm.onsubmit = (e) => {
      e.preventDefault();
      presenceSearch(0);
    };
    liveSearch.addEventListener('input', (e) => {
      if (!e.isComposing) presenceSearch(350);
    });
    liveSearch.addEventListener('compositionend', () => presenceSearch(350));
    liveSearch.addEventListener('search', () => {
      if (!liveSearch.value && liveQuery) {
        liveQuery = '';
        liveOffset = 0;
        refreshPresence(true);
      }
    });
    const liveRefresh = btn(tr('Refresh', 'Оновити'), () => refreshPresence(true));
    liveControls.append(liveForm, liveRefresh);
    const livePages = el('div', 'adminPages'),
      livePrev = btn(tr('Previous', 'Назад'), () => {
        liveOffset = Math.max(0, liveOffset - 50);
        refreshPresence(true);
      }),
      liveNext = btn(tr('Next', 'Далі'), () => {
        liveOffset += 50;
        refreshPresence(true);
      });
    livePages.append(livePrev, liveNext);
    livePrev.disabled = liveNext.disabled = true;
    presencePane.append(liveTotals, liveControls, liveResults, livePages);
    // Оновлює індикатор онлайн-стану конкретного користувача.
    function applyPresence(node, id) {
      const data = presenceStatuses[String(id)],
        mode = presenceKnown && data ? data.mode || 'unknown' : 'unknown';
      node.className = 'adminPresenceBadge ' + mode;
      node.textContent = presenceLabel(mode);
      if (data?.seenAt) node.title = tr('Last signal: ', 'Останній сигнал: ') + date(data.seenAt);
      else node.removeAttribute('title');
    }
    // Оновлює індикатори присутності у вже показаних картках.
    function paintPresenceStatuses() {
      for (const node of body.querySelectorAll('[data-presence-id]'))
        applyPresence(node, node.dataset.presenceId);
    }
    // Відображає підключених гравців і гостей за відповіддю сервера.
    function renderLive(r) {
      liveTotals.replaceChildren();
      const total = el('div', 'adminPresenceTotal');
      total.append(
        el('strong', '', String(r.total)),
        el('span', '', tr('In game now', 'Зараз у грі')),
        el('small', '', tr('Guests: ', 'Гостей: ') + r.guests)
      );
      liveTotals.append(total);
      for (const mode of ['menu', 'online', 'offline', 'range', 'editor']) {
        const tile = el('div', 'adminPresenceCount');
        tile.append(el('strong', '', String(r.counts?.[mode] || 0)), el('span', '', presenceLabel(mode)));
        liveTotals.append(tile);
      }
      liveResults.replaceChildren();
      const items = r.players.slice(0, 50);
      if (!items.length)
        liveResults.append(
          window.uiState('empty', tr('No players found', 'Гравців не знайдено'), '', { icon: 'profile' })
        );
      for (const p of items) {
        const entry = el('div', 'adminPresenceRow'),
          info = el('div', 'adminPlayer'),
          badge = el('span', 'adminPresenceBadge ' + p.mode, presenceLabel(p.mode));
        info.append(
          el('strong', '', p.nickname),
          el('small', '', p.playerId == null ? tr('Guest', 'Гість') : '#' + p.playerId + ', Lvl ' + p.level),
          badge
        );
        entry.append(
          window.makePlayerAvatar(p.nickname, p.playerId === 1, false, p.playerId == null),
          info,
          el('small', 'adminPresenceTime', date(p.seenAt))
        );
        if (p.playerId != null)
          entry.append(btn(tr('Account', 'Акаунт'), () => openAdminPlayer536(p.playerId)));
        liveResults.append(entry);
      }
      livePrev.disabled = liveOffset === 0;
      liveNext.disabled = r.players.length <= 50;
    }
    // Оновлює онлайн-стан; force дозволяє обійти звичайну затримку оновлення.
    async function refreshPresence(force = false) {
      if (!panel || document.hidden || mutating) return;
      if (!force && liveResults.contains(document.activeElement)) return;
      const showLive = !presencePane.hidden;
      if (!showLive && body.hidden) return;
      if (presenceBusy) {
        if (force) presenceQueued = true;
        return;
      }
      const seq = ++presenceSeq,
        requestedQuery = showLive ? liveQuery : '',
        requestedOffset = showLive ? liveOffset : 0;
      presenceBusy = true;
      const currentLive = () =>
        showLive && !presencePane.hidden && requestedQuery === liveQuery && requestedOffset === liveOffset;
      if (force && showLive)
        liveResults.replaceChildren(window.uiState('loading', tr('Loading', 'Завантаження')));
      try {
        const r = await api().adminPresence({
          offset: requestedOffset,
          query: requestedQuery,
          ids: rows.map((p) => Number(p.playerId)).filter(Number.isSafeInteger)
        });
        if (!panel || !card.isConnected || seq !== presenceSeq) return;
        if (!Array.isArray(r.players) || !r.statuses || !Number.isFinite(r.total))
          throw Error('invalid_response');
        presenceKnown = true;
        presenceStatuses = r.statuses;
        presenceSummary.replaceChildren(
          el('strong', '', tr('In game now: ', 'Зараз у грі: ') + r.total),
          el('small', '', tr('Guests: ', 'Гостей: ') + r.guests)
        );
        paintPresenceStatuses();
        if (currentLive()) renderLive(r);
      } catch (e) {
        if (!panel || !card.isConnected || seq !== presenceSeq) return;
        presenceKnown = false;
        presenceSummary.textContent = tr('Presence unavailable', 'Присутність недоступна');
        paintPresenceStatuses();
        if (currentLive())
          liveResults.replaceChildren(
            window.uiState('error', error(e), '', {
              action: () => refreshPresence(true),
              actionLabel: tr('Retry', 'Спробувати ще раз')
            })
          );
      } finally {
        if (seq === presenceSeq) {
          presenceBusy = false;
          if (presenceQueued) {
            presenceQueued = false;
            refreshPresence(true);
          }
        }
      }
    }

    // Отримує список гравців з активним фільтром і параметрами сторінки.
    async function load() {
      const n = ++version;
      detailVersion++;
      notice.replaceChildren();
      prev.disabled = next.disabled = true;
      list.replaceChildren(window.uiState('loading', tr('Loading players', 'Завантаження гравців')));
      right.replaceChildren(
        window.uiState('select', tr('Select a player', 'Виберіть гравця'), '', { icon: 'profile' })
      );
      try {
        const result = await api().admin({ action: 'list', query, offset });
        if (!panel || n !== version) return;
        rows = result.players.slice(0, 50);
        prev.disabled = offset === 0;
        next.disabled = result.players.length <= 50;
        list.replaceChildren();
        notice.textContent = rows.length
          ? tr('Players', 'Гравці') + ': ' + (offset + 1) + '–' + (offset + rows.length)
          : '';
        if (!rows.length)
          list.append(
            window.uiState(query ? 'search' : 'empty', tr('No players found', 'Гравців не знайдено'), '', {
              icon: query ? 'search' : 'profile'
            })
          );
        for (const p of rows) {
          const row = btn('', () => select(p), 'adminRow');
          row.dataset.playerId = String(p.playerId);
          const identity = el('span', 'adminPlayer'),
            name = el('strong', 'ui-adminPanel-load-name-strong', p.nickname || '—'),
            sub = el('small', 'ui-adminPanel-load-sub-small', '#' + p.playerId + ', Lvl ' + p.level);
          identity.append(name, sub);
          row.append(
            window.makePlayerAvatar(p.nickname, p.playerId === 1, false),
            identity,
            el(
              'span',
              p.blocked ? 'adminBadge banned' : 'adminBadge',
              p.blocked
                  ? tr('Blocked', 'Заблоковано')
                  : tr('Account active', 'Акаунт активний')
            )
          );
          const status = el('span', 'adminPresenceBadge');
          status.dataset.presenceId = String(p.playerId);
          applyPresence(status, p.playerId);
          identity.append(status);
          list.append(row);
          if (selected === p.playerId) select(p);
        }
        refreshPresence(true);
      } catch (e) {
        if (panel && n === version)
          list.replaceChildren(
            window.uiState('error', error(e), '', {
              action: load,
              actionLabel: tr('Retry', 'Спробувати ще раз')
            })
          );
      }
    }
    // Завантажує деталі обраного гравця і доступні адміністративні дії.
    async function select(p) {
      selected = p.playerId;
      const n = ++detailVersion;
      right.replaceChildren();
      const heading = el('div', 'adminPlayerHead');
      heading.append(
        window.makePlayerAvatar(p.nickname, p.playerId === 1, false),
        el('h3', 'ui-adminPanel-select-heading-h3', p.nickname || '—'),
        el('span', 'adminBadge', '#' + p.playerId)
      );
      right.append(heading);
      const meta = el('div', 'adminMeta');
      for (const [a, b] of [
        [tr('Level', 'Рівень'), p.level],
        [tr('Experience', 'Досвід'), p.xp + ' XP'],
        [tr('Created', 'Створено'), date(p.createdAt)],
        [
          tr('Status', 'Статус'),
          p.blocked
              ? tr('Blocked', 'Заблоковано')
              : tr('Account active', 'Акаунт активний')
        ]
      ]) {
        const item = el('div', 'ui-adminPanel-select-item-div');
        item.append(
          el('small', 'ui-adminPanel-select-item-small', a),
          el('strong', 'ui-adminPanel-select-item-strong', String(b ?? '—'))
        );
        meta.append(item);
      }
      const walletCell = el('div', 'adminPlayerCoin255'),
        walletTitle = el('small', '', tr('Kubcoins', 'Кубкоїни')),
        walletValue = el('strong', 'adminCoinValue255'),
        coinIcon = el('img', 'adminCoinIcon255'),
        coinText = el('span', '', '…'),
        coinExact = el('small', 'adminCoinExact255');
      coinIcon.src = 'assets/ui/kubcoin.webp';
      coinIcon.alt = '';
      walletValue.append(coinIcon, coinText);
      walletCell.append(walletTitle, walletValue, coinExact);
      meta.append(walletCell);
      const presenceCell = el('div', 'adminPresenceDetail'),
        presenceValue = el('strong', 'adminPresenceBadge');
      presenceValue.dataset.presenceId = String(p.playerId);
      applyPresence(presenceValue, p.playerId);
      presenceCell.append(el('small', '', tr('Presence', 'Присутність')), presenceValue);
      meta.append(presenceCell);
      right.append(meta);
      api()
        .shop({ action: 'gift_admin_balance', recipient_player_id: p.playerId })
        .then((r) => {
          if (n !== detailVersion || !walletCell.isConnected) return;
          coinText.textContent = formatKubcoins255(r.balance);
          coinExact.textContent =
            r.balance >= 1000
              ? r.balance.toLocaleString(document.documentElement.lang === 'uk' ? 'uk-UA' : 'en-US')
              : '';
        })
        .catch(() => {
          if (n === detailVersion) coinText.textContent = '—';
        });
      for (const row of list.children)
        row.classList.toggle('selected', row.dataset.playerId === String(p.playerId));
      if (p.blocked) {
        const ban = el('div', 'adminCurrentBan');
        ban.append(
          raw362(
            el(
              'strong',
              'ui-adminPanel-select-ban-strong',
              p.reason || tr('Reason not specified', 'Причину не зазначено')
            ),
            p.reason
          ),
          el(
            'p',
            'ui-adminPanel-select-ban-p',
            p.until ? tr('Until ', 'До ') + date(p.until) : tr('Permanent ban', 'Безстрокове блокування')
          )
        );
        right.append(ban);
      }
      if (p.playerId !== 1) {
        const form = el('form', 'adminModerate'),
          label = el('label', 'ui-adminPanel-select-label', tr('Reason', 'Причина')),
          reason = el('textarea', 'ui-adminPanel-select-reason-textarea');
        reason.required = true;
        reason.maxLength = 500;
        reason.placeholder = tr('Enter a reason for moderation', 'Введіть причину модерації');
        label.append(reason);
        form.append(label);
        let duration = null;
        if (!p.blocked) {
          const dl = el('label', 'ui-adminPanel-select-dl-label', tr('Duration', 'Термін блокування'));
          duration = el('select', 'ui-adminPanel-select-select');
          for (const [value, en, uk] of [
            [1, '1 hour', '1 година'],
            [24, '24 hours', '24 години'],
            [72, '3 days', '3 дні'],
            [168, '7 days', '7 днів'],
            [720, '30 days', '30 днів'],
            ['permanent', 'Permanent', 'Безстроково']
          ]) {
            const option = el('option', '', tr(en, uk));
            option.value = value;
            duration.append(option);
          }
          duration.value = '168';
          dl.append(duration);
          form.append(dl);
        }
        const action = p.blocked ? 'unban' : 'ban',
          submit = btn(
            p.blocked
              ? tr('Unblock account', 'Розблокувати акаунт')
              : tr('Block account', 'Заблокувати акаунт'),
            () => {},
            p.blocked ? 'adminPrimary' : 'adminDanger'
          ),
          message = el('p', 'adminNotice');
        submit.type = 'submit';
        form.append(submit, message);
        right.append(el('h4', 'adminSectionTitle', tr('Account moderation', 'Модерація акаунта')), form);
        form.onsubmit = async (e) => {
          e.preventDefault();
          if (mutating || !reason.value.trim()) return;
          if (
            !(await window.adminConfirm(
              tr('Confirm this moderation action for player #', 'Підтвердити дію для гравця №') +
                p.playerId +
                '?'
            ))
          )
            return;
          mutating = true;
          submit.disabled = true;
          window.inlineState(message, 'loading', tr('Saving', 'Збереження'));
          try {
            await api().admin({
              action,
              target: p.playerId,
              reason: reason.value.trim(),
              ...(action === 'ban'
                ? { hours: duration.value === 'permanent' ? null : Number(duration.value) }
                : {})
            });
            if (panel) {
              selected = p.playerId;
              await load();
            }
          } catch (e) {
            if (panel) window.inlineState(message, 'error', error(e));
          } finally {
            mutating = false;
            submit.disabled = false;
          }
        };
      } else
        right.append(
          el('p', 'adminNotice', tr('The owner account is protected', 'Акаунт власника захищено'))
        );
      if (Number(p.playerId) === 1) return;
      const history = el('div', 'adminHistory');
      history.append(
        el(
          'h4',
          'ui-adminPanel-select-history-h4',
          tr('Account moderation history', 'Історія блокувань акаунта')
        ),
        window.uiState('loading', tr('Loading', 'Завантаження'), '', { compact: true })
      );
      right.append(history);
      try {
        const r = await api().admin({ action: 'history', target: p.playerId });
        if (!panel || n !== detailVersion) return;
        history.replaceChildren(
          el(
            'h4',
            'ui-adminPanel-select-history-h4',
            tr('Account moderation history', 'Історія блокувань акаунта')
          )
        );
        if (!r.history.length)
          history.append(
            window.uiState('empty', tr('No moderation records', 'Записів немає'), '', {
              icon: 'documents',
              compact: true
            })
          );
        for (const item of r.history) {
          const entry = el('div', 'adminHistoryEntry');
          entry.append(
            el(
              'strong',
              'ui-adminPanel-select-entry-strong',
              item.action === 'ban' ? tr('Blocked', 'Блокування') : tr('Unblocked', 'Розблокування')
            ),
            el(
              'small',
              'ui-adminPanel-select-entry-small',
              date(item.createdAt) + ', ADMIN #' + item.actorId
            ),
            el('p', 'ui-adminPanel-select-entry-p', item.reason)
          );
          if (item.action === 'ban')
            entry.append(
              el(
                'small',
                'ui-adminPanel-select-entry-small',
                item.until ? tr('Until ', 'До ') + date(item.until) : tr('Permanent', 'Безстроково')
              )
            );
          history.append(entry);
        }
      } catch (e) {
        if (panel && n === detailVersion)
          history.replaceChildren(
            el('p', 'adminNotice', tr('Could not load history', 'Не вдалося завантажити історію'))
          );
      }
    }
    panel.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
      } else if (e.key === 'Tab') {
        const f = [
          ...panel.querySelectorAll(
            'button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(.gameDropdownSource):not(:disabled)'
          )
        ].filter((n) => n.getClientRects().length && !n.closest('[hidden],[inert]'));
        if (
          f.length &&
          ((e.shiftKey && document.activeElement === f[0]) ||
            (!e.shiftKey && document.activeElement === f.at(-1)))
        ) {
          e.preventDefault();
          (e.shiftKey ? f.at(-1) : f[0]).focus();
        }
      }
    });
    head.querySelector('button').focus({ preventScroll: true });
    load();
    presenceTimer = setInterval(() => refreshPresence(), 15000);
  };
})();
