// Окремий розділ звернень гравців.
const api = p => window.accountService.feedback(p);
function pageValid(v) {
  if (!Array.isArray(v?.items) || v.error) throw Error('invalid_feedback');
  return v;
}
const tr = (en, uk) => uk,
  el = (tag, cls = '', txt = '') => {
    const e = document.createElement(tag);
    e.className = cls || 'feedbackNode';
    e.textContent = txt;
    return e;
  };
const button = (txt, fn, cls = 'feedbackButton') => {
  const b = el('button', cls, txt);
  b.type = 'button';
  b.onclick = fn;
  return b;
};
const date = n => {
  const d = new Date(n.created_at);
  return Number.isFinite(+d) ? d.toLocaleString('uk-UA', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }) : '';
};
const feedbackCategories = {
  bug: ['Report a bug', 'Повідомити про помилку'],
  idea: ['Suggest an idea', 'Запропонувати ідею'],
  question: ['Ask a question', 'Поставити запитання'],
  other: ['Other request', 'Інше звернення']
};
export function render(pane, onUnread = () => {}) {
  if (!window.accountService?.canAdmin) return;
  const feedback = el('div', 'feedbackAdminSection');
  let feedbackRows = [],
    feedbackUnread = 0,
    feedbackMore = false,
    feedbackBusy = false,
    feedbackError = false,
    feedbackLoaded = false;
  function updateCount() {
    onUnread(feedbackUnread);
  }
  // Відображає отримані звернення гравців.
  function paintFeedback() {
    if (!feedback.isConnected) return;
    const head = el('div', 'feedbackToolbar');
    head.append(button(tr('Refresh', 'Оновити'), () => feedbackLoad()));
    feedback.replaceChildren(head);
    if (feedbackError) feedback.append(el('p', 'feedbackStatus', tr('Could not load requests', 'Не вдалося завантажити звернення')));else if (!feedbackRows.length) feedback.append(window.uiState(feedbackBusy ? 'loading' : 'empty', feedbackBusy ? tr('Loading', 'Завантаження') : tr('No requests', 'Немає звернень')));
    for (const r of feedbackRows) {
      const a = el('article', 'feedbackReport' + (r.read_at ? '' : ' unread'));
      const identity = el('div', 'feedbackIdentity'),
        info = el('div', 'feedbackPlayer');
      const avatar = window.makePlayerAvatar(r.nickname, Number(r.player_id) === 1, false);
      info.append(el('strong', 'feedbackTitle', r.nickname || '—'), el('small', 'feedbackDate', 'ID ' + r.player_id));
      const meta = el('div', 'feedbackMeta');
      meta.append(el('strong', 'feedbackCategory', tr(...(feedbackCategories[r.category] || feedbackCategories.other))), el('time', 'feedbackDate', date(r)));
      identity.append(avatar, info, meta);
      a.append(identity, el('strong', 'feedbackSubject', r.title), el('p', 'feedbackBody', r.body));
      if (!r.read_at) {
        const read = button(tr('Mark as read', 'Позначити прочитаним'), async () => {
          read.disabled = true;
          try {
            const v = await api({
              action: 'feedback_read',
              id: r.id
            });
            if (!v.ok) throw Error('read_failed');
            r.read_at = new Date().toISOString();
            feedbackUnread = Number(v.unread) || 0;
            updateCount();
            paintFeedback();
          } catch {
            read.disabled = false;
            read.textContent = tr('Retry', 'Спробувати ще раз');
          }
        });
        const tools = el('div', 'feedbackTools');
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
    if (!feedbackLoaded) paintFeedback();
    try {
      const v = pageValid(await api({
        action: 'feedback_list',
        ...(older && feedbackRows.length ? {
          before: feedbackRows.at(-1).id
        } : {})
      }));
      if (!feedback.isConnected) return;
      const map = new Map((older ? feedbackRows : []).map(r => [r.id, r]));
      for (const r of v.items) map.set(r.id, r);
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
  pane.replaceChildren(feedback);
  feedbackLoad();
  const poll = setInterval(() => {
    if (!feedback.isConnected || !window.accountService?.canAdmin) {
      clearInterval(poll);
      return;
    }
    if (!pane.hidden && !document.hidden) feedbackLoad();
  }, 30000);
}
