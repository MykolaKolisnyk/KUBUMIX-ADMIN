// Модерація заявок на публікацію карт: список, деталі, рішення та оновлення поточної сторінки.
import { el, button, node, heading, meta, msg, date, val, int, field, form, submit, card, item, appendList } from '../core/ui.js';
import { pageScreen as paginated } from '../core/list.js';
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
  const pageScreen = (epoch, options) => paginated(ctx, epoch, options);
  return pageScreen(e, {
    op: 'maps',
    keyName: 'submissions',
    limit: 20,
    render: (r, reload) => {
      const statusField = field('Рішення', 'select', {
          options: [['accepted', 'Прийняти'], ['rejected', 'Відхилити'], ['changes_requested', 'Потрібні зміни']]
        }),
        comment = field('Коментар', 'textarea', {
          maxLength: 2000
        }),
        f = form(statusField, comment);
      submit(f, 'Зберегти рішення', () => action('maps', {
        action: 'review',
        id: Number(r.id),
        revision: Number(r.revision),
        status: statusField.value,
        comment: comment.value
      }, 'Зберегти рішення щодо заявки?', reload));
      const more = el('details');
      more.append(el('summary', '', 'Деталі та історія'));
      const details = node('list');
      more.append(details);
      more.ontoggle = async () => {
        if (!more.open) return;
        try {
          const v = await api('maps', {
            action: 'detail',
            id: Number(r.id)
          });
          appendList(details, [v.submission, ...(v.history || [])].filter(Boolean), x => item(x.title || 'Версія ' + x.revision, 'V' + x.revision + ' · ' + x.status, msg(x.description || ''), msg(x.review_comment || ''), button('Завантажити карти', async () => {
            try {
              const data = await api('maps', {
                action: 'download',
                id: Number(r.id),
                revision: Number(x.revision)
              });
              const u = URL.createObjectURL(new Blob([JSON.stringify(data.maps, null, 2)], {
                type: 'application/json'
              }));
              const a = el('a');
              a.href = u;
              a.download = 'KUBUMIX-maps-' + r.id + '-v' + x.revision + '.json';
              a.click();
              setTimeout(() => URL.revokeObjectURL(u), 1000);
            } catch (err) {
              setStatus(err.message, 'error');
            }
          })));
        } catch (err) {
          details.replaceChildren(meta(err.message));
        }
      };
      const review = el('details', 'adminMapReview');
      review.append(el('summary', '', 'Рішення'), f);
      const status = ({pending:'На розгляді', accepted:'Прийнято', rejected:'Відхилено', changes_requested:'Потрібні зміни'})[r.status] || r.status;
      return item(r.title, '#' + r.id + ' · ' + val(r.nickname) + ' · ' + status + ' · V' + r.revision, msg(r.description), more, review, button('Видалити заявку', () => action('maps', {
        action: 'delete',
        id: Number(r.id),
        revision: Number(r.revision)
      }, 'Назавжди видалити заявку #' + r.id + '?', reload), 'danger'));
    }
  });
}
