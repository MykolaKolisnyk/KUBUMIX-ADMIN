import { el, button, node, heading, meta, msg, date, val, int, field, form, submit, card, item, appendList } from '../core/ui.js';
import { pageScreen as paginated } from '../core/list.js';

export async function render(ctx, e) {
  const { api, action, setStatus, fresh, content, toolbar, retry, open, setClock } = ctx;
  const pageScreen = (epoch, options) => paginated(ctx, epoch, options);
  return pageScreen(e,{op:'presence',keyName:'players',filter:'Пошук',params:{ids:[]},render:r=>item(r.nickname||'Гравець',(r.playerId?'ID '+r.playerId:'Гість')+' · '+val(r.mode),meta('Остання активність: '+date(r.seenAt)))});
}
