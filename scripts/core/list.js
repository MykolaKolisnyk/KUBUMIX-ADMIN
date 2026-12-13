// Посторінкове читання адміністративних списків. Підтримує зміщення та курсори, фільтрацію і захист від застарілих відповідей.
import { node, field, button, appendList, paging } from './ui.js';
// Будує список із фільтрами та навігацією сторінок за конфігурацією розділу.
export function pageScreen(ctx, e, {
  op,
  actionName = 'list',
  keyName,
  limit = 50,
  filter,
  params = {},
  render,
  cursor = false,
  moreKey = 'more'
}) {
  const {
    content,
    toolbar,
    fresh,
    api,
    setStatus
  } = ctx;
  let offset = 0,
    history = [null],
    cursorIndex = 0,
    request = 0;
  const list = node('list'),
    footer = node('pagination'),
    tools = node('toolbar');
  content.append(list, footer);
  toolbar.append(tools);
  const search = filter ? field(filter, 'search', {
    placeholder: 'Пошук',
    maxLength: 100
  }) : null;
  if (search) tools.append(search.input, button('Знайти', () => {
    offset = 0;
    history = [null];
    cursorIndex = 0;
    load();
  }));
  tools.append(button('Оновити', () => load()));
  // Читає поточну сторінку; номер запиту не дозволяє старішій відповіді перезаписати новішу.
  async function load() {
    if (!fresh(e)) return;
    const seq = ++request;
    setStatus('Завантаження…');
    try {
      const payload = {
        action: actionName,
        ...params,
        ...(cursor ? history[cursorIndex] ? {
          before: history[cursorIndex]
        } : {} : {
          offset
        }),
        ...(search ? {
          query: search.value
        } : {})
      };
      const v = await api(op, payload);
      if (!fresh(e) || seq !== request) return;
      const rr = Array.isArray(v[keyName]) ? v[keyName] : [];
      const rows = rr.slice(0, limit);
      appendList(list, rows, r => render(r, load));
      const more = Boolean(v[moreKey] || rr.length > limit);
      footer.replaceChildren(paging(() => {
        if (cursor) cursorIndex--;else offset = Math.max(0, offset - limit);
        load();
      }, () => {
        if (cursor) {
          if (!rows.length) return;
          history[cursorIndex + 1] = rows[rows.length - 1].id;
          cursorIndex++;
        } else offset += limit;
        load();
      }, cursor ? cursorIndex * limit : offset, limit, more));
      setStatus();
    } catch (err) {
      if (fresh(e) && seq === request) setStatus('Помилка: ' + err.message, 'error');
    }
  }
  return load();
}
