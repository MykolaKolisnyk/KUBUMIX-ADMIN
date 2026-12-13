import { el, button, node, heading, meta, msg, date, val, int, field, form, submit, card, item, appendList } from '../core/ui.js';
import { pageScreen as paginated } from '../core/list.js';

export async function render(ctx, e) {
  const { api, action, setStatus, fresh, content, toolbar, retry, open, setClock } = ctx;
  const pageScreen = (epoch, options) => paginated(ctx, epoch, options);
  return pageScreen(e,{op:'admin',keyName:'players',filter:'Гравці',render:(r,reload)=>{
 const id=Number(r.playerId),status=el('span',r.blocked?'bad':'good',r.blocked?'Заблоковано':'Активний'),reason=field('Причина','text',{required:true,maxLength:500}),duration=field('Тривалість','select',{options:[['1','1 година'],['24','1 день'],['72','3 дні'],['168','7 днів'],['720','30 днів'],['','Безстроково']]});
 const f=form(reason,...(r.blocked?[]:[duration]));submit(f,r.blocked?'Розблокувати':'Заблокувати',()=>action('admin',{action:r.blocked?'unban':'ban',target:id,reason:reason.value,hours:duration.value?Number(duration.value):null},'Підтвердити зміну для ID '+id+'?',reload),r.blocked?'primary':'danger');
 const history=el('details');history.append(el('summary','','Історія модерації'));const historyList=node('list');history.append(historyList);history.ontoggle=async()=>{if(!history.open)return;try{const v=await api('admin',{action:'history',target:id});appendList(historyList,v.history||[],x=>item(x.action,date(x.createdAt),msg(x.reason)))}catch(err){historyList.replaceChildren(meta(err.message))}};
 const manage=el('details');manage.append(el('summary','','Керування акаунтом'),f);
 return item(r.nickname||'Гравець','ID '+id+' · Lvl '+val(r.level)+' · '+val(r.xp)+' XP',status,...(r.reason?[msg(r.reason)]:[]),history,...(id!==1?[manage]:[]));
 }});
}
