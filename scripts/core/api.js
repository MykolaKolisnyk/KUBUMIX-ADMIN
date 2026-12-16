// Ключ існує лише в оперативній пам'яті. Сервер перевіряє кожен запит.
const ENDPOINT = 'https://vcfemeccohqyowkxrajv.supabase.co/functions/v1/admin-console';
let key = '',
  generation = 0;
export const authenticated = () => !!key;
// Видаляє ключ з пам’яті та робить попередні запити неактуальними.
export function clearSession() {
  generation++;
  key = '';
}
// Перевіряє введений ключ через сервер до відкриття адмінпанелі.
export async function login(attempt) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(attempt)) throw Error('Некоректний формат ключа');
  key = attempt;
  generation++;
  try {
    await api('login');
  } catch (error) {
    clearSession();
    throw error;
  }
}
// Надсилає авторизовану операцію до серверного API та обробляє помилки.
export async function api(op, payload = {}) {
  const k = key,
    g = generation;
  if (!k) throw Error('Увійдіть до панелі');
  const taskOp = op.startsWith('tasks.');
  const r = await fetch(taskOp ? ENDPOINT.replace('admin-console','daily-tasks') : ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + k,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(taskOp ? {action:'admin',op:op.slice(6),data:payload} : {op,payload}),
    cache: 'no-store',
    credentials: 'omit',
    signal: AbortSignal.timeout(25000)
  });
  const v = await r.json().catch(() => ({
    error: 'Некоректна відповідь сервера'
  }));
  if (g !== generation) throw Error('Сеанс завершено');
  if (!r.ok || v.error) throw Error(v.error || 'HTTP ' + r.status);
  return v;
}
