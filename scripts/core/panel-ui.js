// DOM-компоненти та форматування адміністративної панелі.
const tr = (en, uk) => document.documentElement.lang === 'uk' ? uk : en;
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
const date = x => {
  const d = new Date(x);
  return x && Number.isFinite(+d) ? d.toLocaleString(document.documentElement.lang === 'uk' ? 'uk-UA' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }) : '—';
};
export { tr, raw362, el, btn, date };
