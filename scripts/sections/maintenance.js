// Керує технічними роботами: окремі тексти для 12 мов, таймер і ручне завершення.
import { el, button, node, meta, int, field, form, submit, card } from '../core/ui.js';

const languages = [
  ['uk', 'Українська'], ['en', 'English'], ['pl', 'Polski'], ['de', 'Deutsch'],
  ['es', 'Español'], ['pt-BR', 'Português (Brasil)'], ['fr', 'Français'], ['tr', 'Türkçe'],
  ['it', 'Italiano'], ['id', 'Indonesia'], ['cs', 'Čeština'], ['ro', 'Română']
];

export async function render(ctx, epoch) {
  const { api, action, fresh, content, toolbar, retry, open, setClock, setStatus } = ctx;
  toolbar.append(retry());
  const m = await api('maintenance.status');
  if (!fresh(epoch)) return;
  const time = el('div', 'timer');
  const state = el('p', m.enabled ? 'warn' : 'good', m.enabled ? 'Технічні роботи увімкнені' : 'Технічні роботи вимкнені');
  const offset = Number.isFinite(Number(m.server_now)) ? Number(m.server_now) - Date.now() : 0;
  const tick = () => {
    if (!m.enabled || !m.ends_at) { time.textContent = '—'; return; }
    const sec = Math.max(0, Math.ceil((Date.parse(m.ends_at) - Date.now() - offset) / 1000));
    time.textContent = [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map(x => String(x).padStart(2, '0')).join(':');
  };
  tick();
  setClock(setInterval(tick, 1000));
  const minutes = field('Орієнтовний час, хвилин', 'number', {
    required: true, min: 1, max: 10080, step: 1,
    value: String(m.enabled && m.ends_at ? Math.max(1, Math.min(10080, Math.ceil((Date.parse(m.ends_at) - Date.now() - offset) / 60000) || 30)) : 30)
  });

  // Одна панель редагування: перемикання мов не втрачає чернетки.
  const drafts = Object.fromEntries(languages.map(([code]) => [code, m.translations?.[code] || '']));
  if (!Object.values(drafts).some(Boolean)) drafts.uk = m.message || '';
  const locale = field('Мова повідомлення', 'select', { options: languages });
  const message = field('Повідомлення гравцям', 'textarea', { maxLength: 250, rows: 3, value: drafts.uk });
  const count = meta('');
  let selected = 'uk';
  const update = () => {
    count.textContent = Object.values(drafts).filter(v => v.trim()).length + ' / 12 мов · ' + message.input.value.length + ' / 250';
    for (const option of locale.input.options) {
      const label = languages.find(([code]) => code === option.value)[1];
      option.textContent = (drafts[option.value].trim() ? '✓ ' : '') + label;
    }
  };
  message.input.addEventListener('input', () => { drafts[selected] = message.input.value; update(); });
  locale.input.addEventListener('change', () => {
    drafts[selected] = message.input.value;
    selected = locale.value;
    message.input.value = drafts[selected];
    update();
  });
  update();
  const editor = node('maintenanceLocaleEditor', locale.label, message.label, count,
    meta('Якщо переклад відсутній, використовується англійський текст.'));
  const f = form(minutes, editor);
  f.classList.add('maintenanceForm');
  submit(f, m.enabled ? 'Оновити таймер' : 'Увімкнути технічні роботи', () => {
    drafts[selected] = message.input.value;
    const translations = Object.fromEntries(Object.entries(drafts).map(([code, value]) => [code, value.trim()]).filter(([, value]) => value));
    if (Object.keys(translations).length && !translations.en) {
      locale.input.value = 'en';
      selected = 'en';
      message.input.value = drafts.en;
      update();
      message.input.focus();
      setStatus('Додай англійський текст для мов без перекладу.', 'error');
      return;
    }
    return action('maintenance.set', {
      enabled: true, minutes: int(minutes.value), message: translations.uk || translations.en || '',
      translations, revision: Number(m.revision)
    }, m.enabled ? 'Змінити таймер?' : 'Увімкнути технічні роботи?', () => open());
  });
  const statusCard = card('Поточний стан', node('maintenanceStateRow', state, time), f);
  statusCard.classList.add('maintenanceAdminCard');
  if (m.enabled) {
    statusCard.append(node('maintenanceStopRow', button('Вимкнути технічні роботи', () => action('maintenance.set', {
      enabled: false, minutes: 1, message: '', translations: {}, revision: Number(m.revision)
    }, 'Відновити доступ до гри?', () => open()), 'secondary')));
  }
  content.append(statusCard);
}
