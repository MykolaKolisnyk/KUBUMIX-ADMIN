// Керування режимом технічних робіт через сервер: стан, повідомлення, орієнтовний час і ручне завершення.
import { el, button, node, heading, meta, msg, date, val, int, field, form, submit, card, item, appendList } from '../core/ui.js';
export async function render(ctx, e) {
  const {
    api,
    action,
    setStatus,
    fresh,
    content,
    toolbar,
    retry,
    open,
    setClock
  } = ctx;
  toolbar.append(retry());
  const m = await api('maintenance.status');
  if (!fresh(e)) return;
  const time = el('div', 'timer'),
    state = el('p', m.enabled ? 'warn' : 'good', m.enabled ? 'Технічні роботи увімкнені' : 'Технічні роботи вимкнені');
  const serverOffset = Number.isFinite(Number(m.server_now)) ? Number(m.server_now) - Date.now() : 0;
  const tick = () => {
    if (!m.enabled || !m.ends_at) {
      time.textContent = '—';
      return;
    }
    const sec = Math.max(0, Math.ceil((Date.parse(m.ends_at) - Date.now() - serverOffset) / 1000));
    time.textContent = [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map(x => String(x).padStart(2, '0')).join(':');
  };
  tick();
  setClock(setInterval(tick, 1000));
  const minutes = field('Орієнтовний час, хвилин', 'number', {
      required: true,
      min: 1,
      max: 10080,
      step: 1,
      value: String(m.enabled && m.ends_at ? Math.max(1, Math.min(10080, Math.ceil((Date.parse(m.ends_at) - Date.now() - serverOffset) / 60000) || 30)) : 30)
    }),
    message = field('Повідомлення гравцям', 'textarea', {
      maxLength: 250,
      value: m.message || ''
    });
  const f = form(minutes, message);
  submit(f, m.enabled ? 'Оновити таймер' : 'Увімкнути технічні роботи', () => action('maintenance.set', {
    enabled: true,
    minutes: int(minutes.value),
    message: message.value,
    revision: Number(m.revision)
  }, m.enabled ? 'Змінити таймер?' : 'Увімкнути технічні роботи?', () => open('maintenance')));
  content.append(card('Поточний стан', state, time, meta('Таймер не вимикає технічні роботи автоматично.'), f, ...(m.enabled ? [button('Вимкнути технічні роботи', () => action('maintenance.set', {
    enabled: false,
    minutes: 1,
    message: '',
    revision: Number(m.revision)
  }, 'Відновити доступ до гри?', () => open('maintenance')), 'primary')] : [])));
}
