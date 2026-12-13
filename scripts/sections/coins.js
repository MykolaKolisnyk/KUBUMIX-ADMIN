import { el, button, node, heading, meta, msg, date, val, int, field, form, submit, card, item, appendList } from '../core/ui.js';

export async function render(ctx, e) {
  const { api, action, setStatus, fresh, content, toolbar, retry, open, setClock } = ctx;
  const player=field('ID гравця','number',{required:true,min:1,step:1}),qty=field('Кількість кубкоїнів','number',{min:1,step:1}),balance=el('p','metric','—'),b=button('Перевірити баланс',async()=>{try{const r=await api('shop',{action:'gift_admin_balance',recipient_player_id:int(player.value)});balance.textContent=val(r.balance);setStatus()}catch(err){setStatus(err.message,'error')}});
 const adjust=op=>{try{const id=int(player.value),n=int(qty.value);return action('shop',{action:op,recipient_player_id:id,amount:n,request_id:crypto.randomUUID()},(op==='gift_admin_grant'?'Нарахувати ':'Списати ')+n+' кубкоїнів гравцю ID '+id+'?',()=>b.click())}catch(err){setStatus(err.message,'error')}};
 content.append(card('Гаманець гравця',player.label,b,balance,qty.label,node('actions',button('Нарахувати',()=>adjust('gift_admin_grant'),'primary'),button('Списати',()=>adjust('gift_admin_deduct'),'danger'))));
}
