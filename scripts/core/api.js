// Нік, пароль і реальні права власника перевіряються сервером.
// Сеанс зберігається лише в оперативній пам'яті.
const ENDPOINT = 'https://vcfemeccohqyowkxrajv.supabase.co/functions/v1/admin-console';
let token = '', profile = null, generation = 0;
export const authenticated = () => !!token && profile?.isOwner === true;
export const ownerProfile = () => profile;
export function clearSession() {
  generation++;
  token = '';
  profile = null;
}
async function request(op, payload, bearer = '') {
  const headers = {'Content-Type': 'application/json'};
  if (bearer) headers.Authorization = 'Bearer ' + bearer;
  const r = await fetch(ENDPOINT, {
    method: 'POST', headers, body: JSON.stringify({op, payload}),
    cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(25000)
  });
  const v = await r.json().catch(() => ({error: 'Некоректна відповідь сервера'}));
  if (!r.ok || v.error) {
    const messages = {invalid_credentials:'Неправильний нік або пароль', unauthorized:'Сеанс завершено', forbidden:'Доступ лише для власника', rate_limited:'Забагато спроб. Спробуйте пізніше', unavailable:'Сервер тимчасово недоступний'};
    throw Object.assign(Error(messages[v.error] || v.error || 'HTTP ' + r.status), {status:r.status, code:v.error});
  }
  return v;
}
export async function login(nickname, password) {
  clearSession();
  const g = generation;
  const v = await request('login', {nickname, password});
  if (g !== generation) {
    if (v.token) await request('logout', {}, v.token).catch(()=>{});
    throw Error('Сеанс завершено');
  }
  if (v.profile?.isOwner !== true || !/^[A-Za-z0-9_-]{43}$/.test(v.token || '')) throw Error('Доступ лише для власника');
  token = v.token;
  profile = v.profile;
}
export async function logout() {
  const old = token;
  clearSession();
  if (old) await request('logout', {}, old);
}
export async function api(op, payload = {}) {
  const old = token, g = generation;
  if (!authenticated()) throw Error('Увійдіть до панелі');
  try {
    const value = await request(op, payload, old);
    if (g !== generation) throw Error('Сеанс завершено');
    return value;
  } catch (e) {
    if (g === generation && (e.status === 401 || e.status === 403 && e.code === 'forbidden')) {
      clearSession();
      window.dispatchEvent(new Event('admin-session-ended'));
    }
    throw e;
  }
}
