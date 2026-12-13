import { el, button, node, heading, meta, msg, date, val, int, field, form, submit, card, item, appendList } from '../core/ui.js';
import { pageScreen as paginated } from '../core/list.js';

export async function render(ctx, e) {
  const { api, action, setStatus, fresh, content, toolbar, retry, open, setClock } = ctx;
  const pageScreen = (epoch, options) => paginated(ctx, epoch, options);
  return pageScreen(e,{op:'reports',keyName:'reports',render:(r,reload)=>item('Скарга #'+r.id,date(r.createdAt)+' · Кімната '+val(r.roomId),meta('Від: '+val(r.reporterName)+' (ID '+val(r.reporterId)+')'),meta('На: '+val(r.targetName)+' (ID '+val(r.targetId)+')'),msg(r.reason),msg(r.detail),node('actions',button('Видалити скаргу',()=>action('reports',{action:'delete',id:Number(r.id)},'Видалити скаргу #'+r.id+'?',reload),'danger')))});
}
