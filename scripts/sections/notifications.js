import { el, button, node, heading, meta, msg, date, val, int, field, form, submit, card, item, appendList } from '../core/ui.js';
import { pageScreen as paginated } from '../core/list.js';

export async function render(ctx, e) {
  const { api, action, setStatus, fresh, content, toolbar, retry, open, setClock } = ctx;
  const pageScreen = (epoch, options) => paginated(ctx, epoch, options);
  const title=field('Заголовок','text',{required:true,maxLength:120}),body=field('Текст','textarea',{required:true,maxLength:2000}),enTitle=field('Заголовок EN','text',{maxLength:120}),enBody=field('Текст EN','textarea',{maxLength:2000}),recipient=field('ID одержувача (порожньо — всім)','number',{min:1,step:1}),f=form(title,body,enTitle,enBody,recipient);submit(f,'Опублікувати',()=>action('notifications',{action:'publish',title:title.value,body:body.value,title_en:enTitle.value,body_en:enBody.value,recipient_player_id:recipient.value?int(recipient.value):null,request_id:crypto.randomUUID()},'Опублікувати повідомлення '+(recipient.value?'для ID '+recipient.value:'для всіх гравців')+'?',()=>open('notifications')));
 content.append(card('Нове сповіщення',f));await pageScreen(e,{op:'notifications',actionName:'history',keyName:'items',cursor:true,render:(r,reload)=>item(r.title,date(r.created_at)+' · '+(r.recipient_player_id?'ID '+r.recipient_player_id:'Всім'),msg(r.body),button('Відкликати',()=>action('notifications',{action:'retract',ids:[Number(r.id)]},'Відкликати це сповіщення?',reload),'danger'))})
}
