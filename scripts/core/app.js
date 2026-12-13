// Навігація, авторизація, життєвий цикл розділів. Модулі відкриваються на вимогу.
import { $, el, button } from './ui.js';
import { login, clearSession, authenticated, api } from './api.js';
import { setStatus } from './status.js';

const tabs = {
  overview: ['Огляд', 'ПАНЕЛЬ', 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
  players: ['Гравці','ГРАВЦІ','M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-4M16 3a4 4 0 0 1 0 8'],
  presence: ['Онлайн','ГРАВЦІ','M2 12h4l3-7 5 14 3-7h5'],
  reports: ['Скарги','МОДЕРАЦІЯ','M12 9v4m0 4h.01M10 4 2 18a1 1 0 0 0 1 2h18a1 1 0 0 0 1-2L14 4a2 2 0 0 0-4 0z'],
  appeals: ['Апеляції','МОДЕРАЦІЯ','M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11zM9 12l2 2 4-4'],
  maps: ['Заявки карт','МОДЕРАЦІЯ','M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15'],
  notifications: ['Сповіщення','КОМУНІКАЦІЇ','M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4'],
  feedback: ['Звернення','КОМУНІКАЦІЇ','M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM7 7h10M7 11h7'],
  gifts: ['Подарунки','ЕКОНОМІКА','M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C4 8 5 1 9 3l3 5M12 8c8 0 7-7 3-5z'],
  coins: ['Кубкоїни','ЕКОНОМІКА','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 7v10M15 7l-6 5 6 5'],
  maintenance: ['Технічні роботи','СИСТЕМА','M14 6a4 4 0 0 0-5-3l3 3-3 3-3-3a4 4 0 0 0 5 5l8 8 2-2-8-8zM3 21l6-6']
};
let active = 'overview', epoch = 0, interval = null;
const content = $('content'), toolbar = $('toolbar'), nav = $('nav');
const fresh = e => e === epoch && authenticated();
const stopClock = () => { clearInterval(interval); interval = null; };

function icon(d) {
  const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg'), path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24'); svg.setAttribute('aria-hidden','true');
  path.setAttribute('d',d); svg.append(path); return svg;
}
let group;
for (const [id,[label,category,shape]] of Object.entries(tabs)) {
  if (group !== category) { group=category; nav.append(el('div','nav-label',category)); }
  const b=button(label,()=>open(id),'nav-button');
  b.prepend(icon(shape)); b.dataset.tab=id; nav.append(b);
}
const styles = new Map();
function sectionStyle(id) {
  const own = ['overview','maintenance','gifts','coins'].includes(id);
  if (!own) return Promise.resolve();
  if (styles.has(id)) return styles.get(id);
  const task = new Promise((resolve,reject)=>{
    const link=document.createElement('link'); link.rel='stylesheet'; link.href='styles/sections/'+id+'.css?v=3';
    link.onload=resolve; link.onerror=()=>{styles.delete(id);link.remove();reject(Error('Не вдалося завантажити стиль розділу'));};
    document.head.append(link);
  });
  styles.set(id,task); return task;
}
async function open(id) {
  if (!tabs[id] || !authenticated()) return;
  active=id; const e=++epoch; stopClock();
  content.replaceChildren(); toolbar.replaceChildren(); $('title').textContent=tabs[id][0];
  for(const b of nav.querySelectorAll('button')) {
    const selected=b.dataset.tab===id;
    b.classList.toggle('active', selected);
    if(selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  }
  content.dataset.section=id;
  setStatus('Завантаження…');
  const scopedStatus=(...args)=>{if(fresh(e))setStatus(...args)};
  const scopedOpen=next=>{if(fresh(e))return open(next)};
  const ctx={api,content,toolbar,fresh,setStatus:scopedStatus,open:scopedOpen,
    retry:()=>button('Оновити',()=>scopedOpen(id)),
    setClock:clock=>{if(!fresh(e))clearInterval(clock);else{stopClock();interval=clock}},
    async action(op,payload,question,onSuccess) {
      if(!fresh(e)||question&&!confirm(question))return;
      scopedStatus('Виконання…');
      try {await api(op,payload); if(fresh(e)){scopedStatus('Зміни збережено','success');await onSuccess?.()}}
      catch(err){scopedStatus('Помилка: '+err.message,'error')}
    }};
  try {
    const [mod]=await Promise.all([import('../sections/'+id+'.js?v=3'),sectionStyle(id)]);
    if(!fresh(e))return;
    await mod.render(ctx,e);
    if(fresh(e)&&$('status').textContent==='Завантаження…')setStatus();
  } catch(err){scopedStatus('Помилка: '+err.message,'error')}
}

function privateExit() {
  clearSession();epoch++;stopClock();$('key').value='';
  $('admin').hidden=true;$('login').hidden=false;$('loginError').textContent='';
  content.replaceChildren();toolbar.replaceChildren();setStatus();
}
$('logout').onclick=privateExit;
$('loginForm').onsubmit=async event=>{
  event.preventDefault();const input=$('key'), btn=event.submitter;
  $('loginError').textContent='';btn.disabled=true;
  try {
    await login(input.value.trim());input.value='';
    $('login').hidden=true;$('admin').hidden=false;
    await open('overview');
  } catch(err){$('loginError').textContent='Не вдалося увійти: '+err.message}
  finally{btn.disabled=false}
};
for(const img of document.querySelectorAll('[data-brand]')) {
  const fallback=img.nextElementSibling;
  const fail=()=>{img.hidden=true;fallback.hidden=false};
  img.addEventListener('error',fail);
  if(img.complete && !img.naturalWidth)fail();
}
