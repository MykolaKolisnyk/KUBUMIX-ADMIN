const status = document.getElementById('status');
export function setStatus(text = '', kind = '') {
  status.textContent = text;
  status.className = kind;
  status.hidden = !text;
}
