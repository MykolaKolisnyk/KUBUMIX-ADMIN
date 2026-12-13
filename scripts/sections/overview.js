import { el, button, node, heading, meta, msg, date, val, int, field, form, submit, card, item, appendList } from '../core/ui.js';

export async function render(ctx, e) {
  const { api, action, setStatus, fresh, content, toolbar, retry, open, setClock } = ctx;
  toolbar.append(retry());
  const [p,m]=await Promise.allSettled([api('presence',{action:'list',offset:0,query:'',ids:[]}),api('maintenance.status')]);
  if(!fresh(e)) return;
  const online = p.status === 'fulfilled' ? p.value : null;
  const maintenance = m.status === 'fulfilled' ? m.value : null;
  const metric = (label,value,caption,kind='') => node('metric-card',meta(label),el('strong','metric '+kind,value),meta(caption));
  content.append(node('overview-metrics',
    metric('Гравці онлайн',val(online?.total),'Поточна активність'),
    metric('Гості',val(online?.guests),'Без авторизації'),
    metric('Технічні роботи',maintenance ? (maintenance.enabled?'Увімкнено':'Вимкнено'):'Немає даних','Стан доступу до гри',maintenance?.enabled?'warn':'good')
  ));
  const activity = card('Активність гравців',meta('Поточні підключення до KUBUMIX'),button('Переглянути онлайн',()=>open('presence'),'secondary'));
  const services = card('Доступність гри',el('p',maintenance?.enabled?'warn':'good',maintenance ? (maintenance.enabled?'Тривають технічні роботи':'Гра доступна для гравців'):'Сервер не повернув статус'),meta('Управління статусом та орієнтовним часом завершення.'),button('Технічні роботи',()=>open('maintenance'),'secondary'));
  content.append(node('grid',activity,services));
}
