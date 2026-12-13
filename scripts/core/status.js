// Єдине місце для повідомлень про стан запитів і помилки; порожній текст приховує повідомлення.
const status = document.getElementById('status');
export function setStatus(text = '', kind = '') {
  status.textContent = text;
  status.className = kind;
  status.hidden = !text;
}
