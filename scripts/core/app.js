// Вхід власника за ніком та паролем, сумісність API старої адмінпанелі та ліниве відкриття розділів.
import { login, logout, clearSession, authenticated, ownerProfile, api } from './api.js';
const $ = id => document.getElementById(id);
const service = {
  get canAdmin() {
    return authenticated();
  },
  get profile() { return ownerProfile(); },
  admin: p => api('admin', p),
  adminReports: p => api('reports', p),
  adminAppeals: p => api('appeals', p),
  adminPresence: p => api('presence', {
    action: 'list',
    ...p
  }),
  shop: p => api('shop', p),
  notifications: p => api('notifications', p)
};
window.accountService = service;
// Відображення станів завантаження та помилок без додаткових діалогів.
window.uiState = (kind, text, description = '', options = {}) => {
  const div = document.createElement('div');
  div.className = 'adminUiState ' + kind;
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
  node.textContent = text;
  node.dataset.kind = kind;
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
window.formatKubcoins = n => Number(n).toLocaleString('uk-UA');
window.translateUiText = t => t === 'Technical maintenance' ? 'Технічні роботи' : t;
const styles = new Map();
// Завантажує CSS лише потрібної вкладки та повторно використовує вже завантажений файл.
const loadStyle = id => {
  if (!['gifts', 'coins', 'maintenance'].includes(id)) return Promise.resolve();
  if (styles.has(id)) return styles.get(id);
  const p = new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'layouts/' + id + '/style.css?v=11';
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
    const [mod] = await Promise.all([import('../../layouts/' + id + '/section.js?v=11'), loadStyle(id)]);
    if (!fresh(epoch)) return;
    if (['gifts', 'coins', 'notifications'].includes(id)) {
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
        if (!fresh(epoch) || prompt && !(await window.adminConfirm(prompt))) return;
        try {
          await api(op, payload);
          if (fresh(epoch)) {
            setStatus('Збережено', 'success');
            await success?.();
          }
        } catch (e) {
          setStatus(e.message, 'error');
        }
      }
    };
    await mod.render(ctx, epoch);
  } catch (e) {
    if (fresh(epoch)) pane.replaceChildren(window.uiState('error', e.message, '', {
      action: () => window.loadAdminSection(id, pane, onUnread)
    }));
  }
};
function showLogin(message = '') {
  window.closeAdminPanel?.();
  $('password').value = '';
  $('login').hidden = false;
  $('loginError').textContent = message;
  $('nickname').focus();
}
window.addEventListener('admin-session-ended', () => showLogin('Сеанс завершено. Увійдіть знову.'));
window.logoutAdmin = async () => {
  const pending = logout();
  showLogin();
  try { await pending; } catch { $('loginError').textContent = 'Локальний сеанс закрито. Сервер не підтвердив вихід.'; }
};
$('loginForm').onsubmit = async e => {
  e.preventDefault();
  const b = e.submitter;
  b.disabled = true;
  $('loginError').textContent = '';
  try {
    await login($('nickname').value.trim(), $('password').value);
    await import('./panel.js?v=11');
    $('password').value = '';
    $('login').hidden = true;
    window.openAdminPanel();
  } catch (err) {
    await logout().catch(()=>{});
    $('login').hidden = false;
    $('loginError').textContent = err.message;
  } finally {
    b.disabled = false;
  }
};
