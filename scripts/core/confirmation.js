// Єдина модальна форма підтвердження адміністративних дій.
import { tr, el, btn } from './panel-ui.js?v=10';
let pendingConfirm = null;
export const adminConfirm = (message, labels = {}) => {
  if (pendingConfirm) return Promise.resolve(false);
  window.closeGiftCalendar?.();
  return new Promise(resolve => {
    const host = document.querySelector('.adminBackdrop') || document.body,
      focus = document.activeElement;
    const layer = el('div', 'adminConfirmLayer'),
      box = el('section', 'adminConfirmBox'),
      title = el('h3', 'ui-adminPanel-title-h3', labels.title || tr('Confirm action', 'Підтвердження дії')),
      desc = el('p', 'ui-adminPanel-desc-p', message),
      row = el('div', 'adminConfirmActions');
    box.setAttribute('role', 'alertdialog');
    box.setAttribute('aria-modal', 'true');
    title.id = 'adminConfirmTitle';
    desc.id = 'adminConfirmMessage';
    box.setAttribute('aria-labelledby', title.id);
    box.setAttribute('aria-describedby', desc.id);
    const finish = ok => {
      if (pendingConfirm !== finish) return;
      pendingConfirm = null;
      document.removeEventListener('keydown', keys, true);
      layer.remove();
      focus?.focus?.();
      resolve(ok);
    };
    const cancel = btn(labels.cancel || tr('Cancel', 'Скасувати'), () => finish(false)),
      okay = btn(labels.ok || tr('Confirm', 'Підтвердити'), () => finish(true), 'adminPrimary');
    function keys(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        finish(false);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        e.stopImmediatePropagation();
        (document.activeElement === cancel ? okay : cancel).focus();
      }
    }
    pendingConfirm = finish;
    row.append(cancel, okay);
    box.append(title, desc, row);
    layer.append(box);
    host.append(layer);
    layer.addEventListener('pointerdown', e => {
      if (e.target === layer) finish(false);
    });
    document.addEventListener('keydown', keys, true);
    cancel.focus();
  });
};
export function cancelAdminConfirmation() { pendingConfirm?.(false); }
