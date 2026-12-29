// Вхід за серверним ключем, сумісність API старої адмінпанелі та ліниве відкриття розділів.
import { login, clearSession, authenticated, api } from './api.js?v=13';
const $ = id => document.getElementById(id);
window.adminErrorText = error => {
  const message = String(error?.message || '');
  const errors = {
    forbidden: 'Доступ заборонено',
    unauthorized: 'Сеанс завершено',
    unavailable: 'Сервер адміністративних операцій недоступний',
    database_unavailable: 'База даних недоступна',
    forbidden_operation: 'Операція недоступна',
    invalid_request: 'Сервер не прийняв запит',
    invalid_token: 'Некоректний ключ доступу'
  };
  return errors[message] || (/^[А-Яа-яІіЇїЄєҐґ]/u.test(message) ? message : 'Не вдалося виконати запит');
};
const service = {
  get canAdmin() {
    return authenticated();
  },
  profile: null,
  admin: p => api('admin', p),
  adminReports: p => api('reports', p),
  adminAppeals: p => api('appeals', p),
  adminPresence: p => api('presence', {
    action: 'list',
    ...p
  }),
  shop: p => api('shop', p),
  feedback: p => api('feedback', p)
};
window.accountService = service;
// Відображення станів завантаження та помилок без додаткових діалогів.
// Один фірмовий індикатор для завантаження розділів і коротких операцій.
function loadingIcon(compact = false) {
  const icon = document.createElement('span');
  icon.className = 'adminLoadingIcon' + (compact ? ' adminLoadingInlineIcon' : '');
  icon.setAttribute('aria-hidden', 'true');
  const mark = document.createElement('img');
  mark.className = 'adminLoadingMark';
  mark.src = 'assets/brand/mark.webp?v=20261227-817-brand';
  mark.alt = '';
  mark.draggable = false;
  const rail = document.createElement('span');
  rail.className = 'adminLoadingRail';
  for (let i = 0; i < 5; i++) {
    const segment = document.createElement('i');
    segment.style.setProperty('--loading-segment', String(i));
    rail.append(segment);
  }
  icon.append(mark, rail);
  return icon;
}
window.uiState = (kind, text, description = '', options = {}) => {
  const div = document.createElement('div');
  div.className = 'adminUiState ' + kind;
  if (kind === 'loading') {
    div.setAttribute('role', 'status');
    div.setAttribute('aria-busy', 'true');
    div.append(loadingIcon());
  }
  const label = document.createElement('span');
  label.textContent = text;
  div.append(label);
  if (description) {
    const p = document.createElement('p');
    p.textContent = description;
    div.append(p);
  }
  if (options.action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = options.actionLabel || 'Повторити';
    b.onclick = options.action;
    div.append(b);
  }
  return div;
};
window.inlineState = (node, kind, text) => {
  node.dataset.kind = kind;
  if (kind === 'loading') {
    const label = document.createElement('span');
    label.textContent = text;
    node.replaceChildren(loadingIcon(true), label);
  } else node.textContent = text;
};
window.gameLoading = {
  inline: (node, text) => window.inlineState(node, 'loading', text)
};
window.makePlayerAvatar = (nickname, owner, _, guest) => {
  const n = document.createElement('span');
  n.className = 'playerAvatar';
  n.textContent = guest ? 'Г' : String(nickname || '?').slice(0, 2).toUpperCase();
  return n;
};
window.formatKubcoins255 = n => Number(n).toLocaleString('uk-UA');
window.translateUiText = t => t === 'Technical maintenance' ? 'Технічні роботи' : t;
const styles = new Map();
// Завантажує CSS лише потрібної вкладки та повторно використовує вже завантажений файл.
const loadStyle = id => {
  if (!['gifts', 'coins', 'maintenance'].includes(id)) return Promise.resolve();
  if (styles.has(id)) return styles.get(id);
  const p = new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'styles/sections/' + id + '.css?v=13';
    link.onload = resolve;
    link.onerror = () => {
      styles.delete(id);
      link.remove();
      reject(Error('Не вдалося завантажити стилі'));
    };
    document.head.append(link);
  });
  styles.set(id, p);
  return p;
};
const epochs = new WeakMap(),
  clocks = new WeakMap();
// API-запити та DOM розділу виконуються лише після вибору відповідної вкладки.
window.loadAdminSection = async (id, pane, onUnread) => {
  const epoch = (epochs.get(pane) || 0) + 1;
  epochs.set(pane, epoch);
  clearInterval(clocks.get(pane));
  pane.replaceChildren(window.uiState('loading', 'Завантаження'));
  const fresh = e => authenticated() && pane.isConnected && !pane.hidden && epochs.get(pane) === e;
  try {
    const [mod] = await Promise.all([import('../sections/' + id + '.js?v=13'), loadStyle(id)]);
    if (!fresh(epoch)) return;
    if (['gifts', 'coins', 'feedback'].includes(id)) {
      pane.replaceChildren();
      await mod.render(pane, onUnread);
      return;
    }
    const outer = document.createElement('div');
    outer.className = 'legacy-section';
    const toolbar = document.createElement('div');
    toolbar.className = 'toolbar';
    const status = document.createElement('p');
    status.className = 'adminNotice';
    const content = document.createElement('div');
    content.className = 'stack';
    outer.append(toolbar, status, content);
    pane.replaceChildren(outer);
    const button = (label, fn) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.onclick = fn;
      return b;
    };
    const setStatus = (text = '', kind = '') => {
      if (fresh(epoch)) {
        status.textContent = text;
        status.dataset.kind = kind;
      }
    };
    const open = () => window.loadAdminSection(id, pane, onUnread);
    const ctx = {
      api,
      content,
      toolbar,
      fresh,
      setStatus,
      open,
      retry: () => button('Оновити', open),
      setClock: c => {
        if (fresh(epoch)) {
          clearInterval(clocks.get(pane));
          clocks.set(pane, c);
        } else clearInterval(c);
      },
      action: async (op, payload, prompt, success) => {
        if (!fresh(epoch) || prompt && !(await window.adminConfirm(prompt)) || !fresh(epoch)) return;
        try {
          await api(op, payload);
          if (fresh(epoch)) {
            setStatus('Збережено', 'success');
            await success?.();
          }
        } catch (e) {
          setStatus(window.adminErrorText(e), 'error');
        }
      }
    };
    await mod.render(ctx, epoch);
  } catch (e) {
    if (fresh(epoch)) pane.replaceChildren(window.uiState('error', window.adminErrorText(e), '', {
      action: () => window.loadAdminSection(id, pane, onUnread)
    }));
  }
};
window.logoutAdmin = () => {
  window.closeAdminPanel?.();
  clearSession();
  $('key').value = '';
  $('key').type = 'password';
  $('showKey').textContent = 'Показати';
  $('showKey').setAttribute('aria-pressed', 'false');
  $('login').hidden = false;
  $('loginError').textContent = '';
  $('key').focus();
};
$('showKey').onclick = () => {
  const visible = $('key').type === 'password';
  $('key').type = visible ? 'text' : 'password';
  $('showKey').textContent = visible ? 'Приховати' : 'Показати';
  $('showKey').setAttribute('aria-pressed', String(visible));
};
$('loginForm').onsubmit = async e => {
  e.preventDefault();
  const b = e.submitter || $('loginForm').querySelector('button[type=submit]');
  b.disabled = true;
  window.inlineState($('loginError'), 'loading', 'Перевірка доступу');
  try {
    await login($('key').value.trim());
    await import('./panel.js?v=13');
    $('key').value = '';
    $('login').hidden = true;
    window.openAdminPanel();
  } catch (err) {
    window.closeAdminPanel?.();
    clearSession();
    $('login').hidden = false;
    window.inlineState($('loginError'), 'error', window.adminErrorText(err));
  } finally {
    b.disabled = false;
  }
};
