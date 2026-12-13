// Спільні DOM-компоненти: кнопки, поля, картки, списки та форматування значень. Не виконують серверних запитів.
import { setStatus } from './status.js';
export const $ = id => document.getElementById(id);
export const el = (tag, cls = '', value) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (value != null) e.textContent = String(value);
  return e;
};
export const button = (label, fn, cls = '') => {
  const b = el('button', cls, label);
  b.type = 'button';
  b.addEventListener('click', fn);
  return b;
};
export const node = (cls, ...kids) => {
  const e = el('div', cls);
  e.append(...kids);
  return e;
};
export const heading = t => el('h2', '', t),
  meta = t => el('p', 'meta', t),
  msg = t => el('p', 'detail', t);
export const date = v => v && Number.isFinite(Date.parse(v)) ? new Date(v).toLocaleString('uk-UA') : '—';
export const val = v => v == null ? '—' : String(v);
export const int = v => {
  const n = Number(v);
  if (!Number.isSafeInteger(n) || n < 1) throw Error('Вкажіть коректне число');
  return n;
};
export const field = (label, type = 'text', opts = {}) => {
  const labelEl = el('label', '', label),
    input = el(type === 'textarea' ? 'textarea' : type === 'select' ? 'select' : 'input');
  if (type !== 'textarea' && type !== 'select') input.type = type;
  for (const [k, v] of Object.entries(opts)) {
    if (k === 'options') {
      for (const [value, text] of v) {
        const o = el('option', '', text);
        o.value = value;
        input.append(o);
      }
    } else if (k === 'value') input.value = v;else input[k] = v;
  }
  labelEl.append(input);
  return {
    label: labelEl,
    input,
    get value() {
      return input.value.trim();
    }
  };
};
export const form = (...fields) => {
  const f = el('form', 'field-grid');
  f.append(...fields.map(x => x.label || x));
  return f;
};
export const submit = (f, label, fn, cls = 'primary') => {
  const b = el('button', cls, label);
  b.type = 'submit';
  f.append(node('form-actions full', b));
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    b.disabled = true;
    try {
      await fn();
    } catch (e) {
      setStatus(e.message, 'error');
    } finally {
      b.disabled = false;
    }
  });
  return b;
};
export const blank = t => el('div', 'empty', t || 'Немає записів');
export const card = (title, ...kids) => node('card', heading(title), ...kids);
export const item = (title, sub, ...kids) => node('list-item', el('div', 'list-head', title), meta(sub), ...kids);
export const appendList = (target, rows, render) => {
  target.replaceChildren(...(rows.length ? rows.map(render) : [blank()]));
};
export const paging = (prev, next, offset, limit, more) => node('pagination', Object.assign(button('Назад', prev), {
  disabled: offset === 0
}), meta('Сторінка ' + (Math.floor(offset / limit) + 1)), Object.assign(button('Далі', next), {
  disabled: !more
}));
