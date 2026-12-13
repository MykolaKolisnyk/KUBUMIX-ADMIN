import { el, button, node, heading, meta, msg, date, val, int, field, form, submit, card, item, appendList } from '../core/ui.js';
import { pageScreen as paginated } from '../core/list.js';

export async function render(ctx, e) {
  const { api, action, setStatus, fresh, content, toolbar, retry, open, setClock } = ctx;
  const pageScreen = (epoch, options) => paginated(ctx, epoch, options);
  return pageScreen(e,{op:'notifications',actionName:'feedback_list',keyName:'items',cursor:true,render:(r,reload)=>item(r.title,'ID '+r.player_id+' · '+r.nickname+' · '+r.category+' · '+date(r.created_at),msg(r.body),...(r.read_at?[meta('Прочитано')]:[button('Позначити прочитаним',()=>action('notifications',{action:'feedback_read',id:Number(r.id)},null,reload))]))});
}
