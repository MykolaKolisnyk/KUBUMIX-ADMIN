// Керує єдиним для всіх гравців режимом технічних робіт і його локалізованим повідомленням.
import { el, button, node, int, field, form, submit } from '../../scripts/core/ui.js';

const languages = [
  ['uk', 'Українська'], ['en', 'English'], ['pl', 'Polski'], ['de', 'Deutsch'],
  ['es', 'Español'], ['pt-BR', 'Português'], ['fr', 'Français'], ['tr', 'Türkçe'],
  ['it', 'Italiano'], ['id', 'Indonesia'], ['cs', 'Čeština'], ['ro', 'Română']
];

export async function render(ctx, epoch) {
  const { api, action, fresh, content, toolbar, retry, open, setClock, setStatus } = ctx;
  toolbar.append(retry());
  const m = await api('maintenance.status');
  if (!fresh(epoch)) return;
  const time = el('div', 'timer');
  const state = el('span', 'maintenanceState ' + (m.enabled ? 'warn' : 'good'), m.enabled ? 'Увімкнені' : 'Вимкнені');
  const offset = Number.isFinite(Number(m.server_now)) ? Number(m.server_now) - Date.now() : 0;
  // Таймер лише показує орієнтовний час, а не вимикає режим.
  const tick = () => {
    if (!m.enabled || !m.ends_at) { time.textContent = '—'; return; }
    const sec = Math.max(0, Math.ceil((Date.parse(m.ends_at) - Date.now() - offset) / 1000));
    time.textContent = [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60]
      .map(x => String(x).padStart(2, '0')).join(':');
  };
  tick();
  if (m.enabled) {
    const clock = setInterval(() => {
      if (!fresh(epoch)) { clearInterval(clock); return; }
      tick();
    }, 1000);
    setClock(clock);
  }
  const minutes = field('Тривалість, хвилин', 'number', {
    required: true, min: 1, max: 10080, step: 1,
    value: String(m.enabled && m.ends_at ? Math.max(1, Math.min(10080, Math.ceil((Date.parse(m.ends_at) - Date.now() - offset) / 60000) || 30)) : 30)
  });

  // Мови перемикають тільки редактор. Чернетки зберігаються незалежно від обраної мови.
  const drafts = Object.fromEntries(languages.map(([code]) => [code, m.translations?.[code] || '']));
  if (!Object.values(drafts).some(Boolean)) drafts.uk = m.message || '';
  const message = field('Українська', 'textarea', { maxLength: 250, rows: 5, value: drafts.uk });
  message.input.placeholder = 'Необов’язкове повідомлення';
  const languageName = el('span', 'maintenanceLanguageName', 'Українська');
  message.label.replaceChildren(languageName, message.input);
  const count = el('span', 'maintenanceCount');
  const progress = el('span', 'maintenanceProgress');
  const tabs = node('maintenanceLanguages');
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', 'Мова повідомлення');
  const buttons = new Map();
  let selected = 'uk';
  function update() {
    count.textContent = message.input.value.length + ' / 250';
    progress.textContent = Object.values(drafts).filter(v => v.trim()).length + ' / 12';
    for (const [code, control] of buttons) {
      control.classList.toggle('filled', Boolean(drafts[code].trim()));
      control.setAttribute('aria-pressed', String(code === selected));
    }
  }
  function selectLanguage(code) {
    drafts[selected] = message.input.value;
    selected = code;
    languageName.textContent = languages.find(([id]) => id === code)[1];
    message.input.value = drafts[code];
    update();
  }
  for (const [code, name] of languages) {
    const control = button(name, () => selectLanguage(code), 'maintenanceLanguage');
    control.dataset.language = code;
    tabs.append(control);
    buttons.set(code, control);
  }
  message.input.addEventListener('input', () => { drafts[selected] = message.input.value; update(); });
  update();
  const settings = node('maintenanceSettings',
    node('maintenanceStateRow', el('h3', '', 'Стан гри'), state),
    node('maintenanceTime', el('span', '', 'Залишилось'), time), minutes.label,
    node('maintenanceShortcuts', ...[15, 30, 60, 120].map(n =>
      button(n + ' хв', () => { minutes.input.value = String(n); }, 'maintenancePreset'))));
  if (!m.enabled) settings.children[1].hidden = true;

  const editor = node('maintenanceLocaleEditor',
    node('maintenanceEditorHead', el('h3', '', 'Повідомлення гравцям'), progress),
    tabs, message.label, node('maintenanceCounterRow', count));
  const f = form(settings, editor);
  f.classList.add('maintenanceForm');
  submit(f, m.enabled ? 'Зберегти зміни' : 'Увімкнути для всіх', () => {
    drafts[selected] = message.input.value;
    const translations = Object.fromEntries(Object.entries(drafts).map(([code, value]) => [code, value.trim()]).filter(([, value]) => value));
    // Англійський текст — резерв для мов, для яких не внесено переклад.
    if (Object.keys(translations).length && !translations.en) {
      selectLanguage('en');
      message.input.focus();
      setStatus('Додай англійський переклад або залиш повідомлення порожнім.', 'error');
      return;
    }
    return action('maintenance.set', {
      enabled: true, minutes: int(minutes.value), message: translations.uk || translations.en || '',
      translations, revision: Number(m.revision)
    }, m.enabled ? 'Зберегти зміни технічних робіт?' : 'Увімкнути технічні роботи для всіх гравців?', () => open());
  });
  // Відключення режиму завжди глобальне, незалежно від вибраної мови.
  if (m.enabled) f.lastChild.prepend(button('Вимкнути для всіх', () => action('maintenance.set', {
      enabled: false, minutes: 1, message: '', translations: {}, revision: Number(m.revision)
    }, 'Відновити доступ до гри?', () => open()), 'adminDanger'));
  content.append(f);
}
