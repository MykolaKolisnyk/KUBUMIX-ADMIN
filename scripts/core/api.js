// Ключ існує лише в оперативній пам'яті. Сервер перевіряє кожен запит.
const ENDPOINT = 'https://vcfemeccohqyowkxrajv.supabase.co/functions/v1/admin-console';
let key = '', generation = 0, verified = false;
const activeRequests = new Set();
export const authenticated = () => verified && !!key;
// Завершення сеансу скасовує читання і відсікає відповіді попереднього входу.
export function clearSession() {
  generation++;
  key = '';
  verified = false;
  for (const controller of activeRequests) controller.abort();
  activeRequests.clear();
}
// Перевіряє введений ключ через сервер до відкриття адмінпанелі.
export async function login(attempt) {
  clearSession();
  if (!/^[A-Za-z0-9_-]{43}$/.test(attempt)) throw Error('Некоректний формат ключа');
  key = attempt;
  const current = generation;
  try {
    await api('login');
    if (current !== generation) throw Error('Сеанс завершено');
    verified = true;
  } catch (error) {
    if (current === generation) clearSession();
    throw error;
  }
}
// Надсилає авторизовану операцію до серверного API та обробляє помилки.
export async function api(op, payload = {}) {
  const k = key, g = generation;
  if (!k || (!verified && op !== 'login')) throw Error('Увійдіть до панелі');
  const controller = new AbortController();
  activeRequests.add(controller);
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, 25000);
  try {
    let r;
    try {
      r = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + k,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ op, payload }),
        cache: 'no-store',
        credentials: 'omit',
        signal: controller.signal
      });
    } catch (error) {
      if (g !== generation) throw Error('Сеанс завершено');
      if (timedOut) throw Error('Час очікування відповіді вичерпано. Спробуйте ще раз');
      throw Error('Не вдалося з’єднатися із сервером. Перевірте підключення');
    }
    let v;
    try { v = await r.json(); }
    catch { v = { error: 'Некоректна відповідь сервера' }; }
    if (g !== generation) throw Error('Сеанс завершено');
    if (timedOut) throw Error('Час очікування відповіді вичерпано. Спробуйте ще раз');
    if (!r.ok || v?.error) {
      if (op === 'login' && (r.status === 401 || r.status === 403 || v?.error === 'unauthorized' || v?.error === 'forbidden'))
        throw Error('Доступ заборонено. Перевірте секретний ключ');
      throw Error(v?.error || 'HTTP ' + r.status);
    }
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw Error('Некоректна відповідь сервера');
    return v;
  } finally {
    clearTimeout(timer);
    activeRequests.delete(controller);
  }
}
