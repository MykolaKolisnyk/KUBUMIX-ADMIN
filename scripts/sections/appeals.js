import { el, button, node, heading, meta, msg, date, val, int, field, form, submit, card, item, appendList } from '../core/ui.js';
import { pageScreen as paginated } from '../core/list.js';

export async function render(ctx, e) {
  const { api, action, setStatus, fresh, content, toolbar, retry, open, setClock } = ctx;
  const pageScreen = (epoch, options) => paginated(ctx, epoch, options);
  return pageScreen(e,{op:'appeals',keyName:'appeals',render:(r,reload)=>{
 const note=field('Коментар','textarea',{maxLength:1000}),f=form(note),accept=button('Прийняти',()=>action('appeals',{action:'review',id:Number(r.id),decision:'accepted',comment:note.value},'Прийняти апеляцію?',reload),'primary'),reject=button('Відхилити',()=>{if(!note.value){setStatus('Вкажіть коментар','error');return}return action('appeals',{action:'review',id:Number(r.id),decision:'rejected',comment:note.value},'Відхилити апеляцію?',reload)},'danger');f.append(node('actions full',accept,reject));f.onsubmit=x=>x.preventDefault();
 return item(r.nickname+' · #'+r.id,'ID '+r.playerId+' · '+r.status+' · '+date(r.createdAt),msg(r.reason),msg(r.message),...(r.status==='pending'?[f]:[meta(r.comment||'')]));
 }});
}
