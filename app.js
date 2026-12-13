'use strict';
const ENDPOINT='https://vcfemeccohqyowkxrajv.supabase.co/functions/v1/admin-console';
const $=id=>document.getElementById(id);
const el=(tag,cls='',value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value!=null)e.textContent=String(value);return e};
const button=(label,fn,cls='')=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b};
const node=(cls,...kids)=>{const e=el('div',cls);e.append(...kids);return e};
const heading=t=>el('h2','',t), meta=t=>el('p','meta',t), msg=t=>el('p','detail',t);
const date=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toLocaleString('uk-UA'):'—';
const val=v=>v==null?'—':String(v);
const int=v=>{const n=Number(v);if(!Number.isSafeInteger(n)||n<1)throw Error('Вкажіть коректне число');return n};
const field=(label,type='text',opts={})=>{const labelEl=el('label','',label),input=el(type==='textarea'?'textarea':type==='select'?'select':'input');if(type!=='textarea'&&type!=='select')input.type=type;for(const [k,v] of Object.entries(opts)){if(k==='options'){for(const [value,text] of v){const o=el('option','',text);o.value=value;input.append(o)}}else if(k==='value')input.value=v;else input[k]=v}labelEl.append(input);return {label:labelEl,input,get value(){return input.value.trim()}}};
const form=(...fields)=>{const f=el('form','field-grid');f.append(...fields.map(x=>x.label||x));return f};
const submit=(f,label,fn,cls='primary')=>{const b=el('button',cls,label);b.type='submit';f.append(node('form-actions full',b));f.addEventListener('submit',async e=>{e.preventDefault();if(!f.reportValidity())return;b.disabled=true;try{await fn()}catch(e){setStatus(e.message,'error')}finally{b.disabled=false}});return b};
let key='',generation=0,active='overview',epoch=0,clock=null;
const status=$('status'),content=$('content'),toolbar=$('toolbar');
function setStatus(t='',kind=''){status.textContent=t;status.className=kind}
async function api(op,payload={}){
 const k=key,g=generation;if(!k)throw Error('Увійдіть до панелі');
 const r=await fetch(ENDPOINT,{method:'POST',headers:{Authorization:'Bearer '+k,'Content-Type':'application/json'},body:JSON.stringify({op,payload}),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(25000)});
 const v=await r.json().catch(()=>({error:'Некоректна відповідь сервера'}));
 if(g!==generation)throw Error('Сеанс завершено');
 if(!r.ok||v.error)throw Error(v.error||('HTTP '+r.status));return v;
}
async function action(op,payload,question,onSuccess){
 if(question&&!confirm(question))return;
 setStatus('Виконання…');try{await api(op,payload);setStatus('Зміни збережено','success');await onSuccess?.()}catch(e){setStatus('Помилка: '+e.message,'error')}
}
function privateExit(){generation++;epoch++;key='';clearInterval(clock);clock=null;$('key').value='';$('admin').hidden=true;$('login').hidden=false;$('loginError').textContent='';content.replaceChildren();toolbar.replaceChildren();setStatus()}
$('logout').onclick=privateExit;
$('loginForm').onsubmit=async e=>{e.preventDefault();const input=$('key'),btn=e.submitter,attempt=input.value.trim();$('loginError').textContent='';if(!/^[A-Za-z0-9_-]{43}$/.test(attempt)){$('loginError').textContent='Некоректний формат ключа';return}btn.disabled=true;key=attempt;generation++;try{await api('login');input.value='';$('login').hidden=true;$('admin').hidden=false;await open('overview')}catch(e){key='';$('loginError').textContent='Не вдалося увійти: '+e.message}finally{btn.disabled=false}};
const tabs={overview:'Огляд',players:'Гравці',presence:'Онлайн',reports:'Скарги',appeals:'Апеляції',maps:'Заявки карт',notifications:'Сповіщення',feedback:'Звернення',gifts:'Подарунки',coins:'Кубкоїни',maintenance:'Технічні роботи'};
const nav=$('nav');
for(const [id,label] of Object.entries(tabs)){const b=button(label,()=>open(id));b.dataset.tab=id;nav.append(b)}
async function open(id){active=id;const e=++epoch;clearInterval(clock);clock=null;content.replaceChildren();toolbar.replaceChildren();$('title').textContent=tabs[id];for(const b of nav.children)b.classList.toggle('active',b.dataset.tab===id);setStatus('Завантаження…');try{await screens[id](e);if(e===epoch&&status.textContent==='Завантаження…')setStatus()}catch(err){if(e===epoch)setStatus('Помилка: '+err.message,'error')}}
const fresh=e=>e===epoch&&!!key;
const blank=t=>el('div','empty',t||'Немає записів');
const card=(title,...kids)=>node('card',heading(title),...kids);
const item=(title,sub,...kids)=>node('list-item',el('div','list-head',title),meta(sub),...kids);
const appendList=(target,rows,render)=>{target.replaceChildren(...(rows.length?rows.map(render):[blank()]));};
const paging=(prev,next,offset,limit,more)=>node('pagination',Object.assign(button('Назад',prev),{disabled:offset===0}),meta('Сторінка '+(Math.floor(offset/limit)+1)),Object.assign(button('Далі',next),{disabled:!more}));
const retry=()=>button('Оновити',()=>open(active));
function pageScreen(e,{op,actionName='list',keyName,limit=50,filter,params={},render,cursor=false,moreKey='more'}){
 let offset=0,history=[null],cursorIndex=0,request=0;const list=node('list'),footer=node('pagination'),tools=node('toolbar');content.append(list,footer);toolbar.append(tools);
 const search=filter?field(filter,'search',{placeholder:'Пошук',maxLength:100}):null;
 if(search)tools.append(search.input,button('Знайти',()=>{offset=0;history=[null];cursorIndex=0;load()}));
 tools.append(button('Оновити',()=>load()));
 async function load(){if(!fresh(e))return;const seq=++request;setStatus('Завантаження…');try{
 const payload={action:actionName,...params,...(cursor?(history[cursorIndex]?{before:history[cursorIndex]}:{}):{offset}),...(search?{query:search.value}:{})};
 const v=await api(op,payload);if(!fresh(e)||seq!==request)return;const rr=Array.isArray(v[keyName])?v[keyName]:[];const rows=rr.slice(0,limit);appendList(list,rows,r=>render(r,load));const more=Boolean(v[moreKey]||rr.length>limit);
 footer.replaceChildren(paging(()=>{if(cursor)cursorIndex--;else offset=Math.max(0,offset-limit);load()},()=>{if(cursor){if(!rows.length)return;history[cursorIndex+1]=rows[rows.length-1].id;cursorIndex++}else offset+=limit;load()},cursor?cursorIndex*limit:offset,limit,more));setStatus();
 }catch(err){if(fresh(e)&&seq===request)setStatus('Помилка: '+err.message,'error')}}
 return load();
}
const screens={
 async overview(e){
 toolbar.append(retry());
 const [p,m]=await Promise.allSettled([api('presence',{action:'list',offset:0,query:'',ids:[]}),api('maintenance.status')]);if(!fresh(e))return;
 const grid=node('grid',card('Онлайн',el('div','metric',p.status==='fulfilled'?val(p.value.total):'—'),meta('Гостей: '+(p.status==='fulfilled'?val(p.value.guests):'—')),button('Переглянути онлайн',()=>open('presence'))),card('Технічні роботи',el('div',m.status==='fulfilled'?(m.value.enabled?'warn':'good'):'meta',m.status==='fulfilled'?(m.value.enabled?'Увімкнені':'Вимкнені'):'Недоступно'),button('Керувати',()=>open('maintenance'))));content.append(grid,card('Керування',node('actions',...Object.entries(tabs).filter(([id])=>id!=='overview').map(([id,label])=>button(label,()=>open(id))))));
 },
 players:e=>pageScreen(e,{op:'admin',keyName:'players',filter:'Гравці',render:(r,reload)=>{
 const id=Number(r.playerId),status=el('span',r.blocked?'bad':'good',r.blocked?'Заблоковано':'Активний'),reason=field('Причина','text',{required:true,maxLength:500}),duration=field('Тривалість','select',{options:[['1','1 година'],['24','1 день'],['72','3 дні'],['168','7 днів'],['720','30 днів'],['','Безстроково']]});
 const f=form(reason,...(r.blocked?[]:[duration]));submit(f,r.blocked?'Розблокувати':'Заблокувати',()=>action('admin',{action:r.blocked?'unban':'ban',target:id,reason:reason.value,hours:duration.value?Number(duration.value):null},'Підтвердити зміну для ID '+id+'?',reload),r.blocked?'primary':'danger');
 const history=el('details');history.append(el('summary','','Історія модерації'));const historyList=node('list');history.append(historyList);history.ontoggle=async()=>{if(!history.open)return;try{const v=await api('admin',{action:'history',target:id});appendList(historyList,v.history||[],x=>item(x.action,date(x.createdAt),msg(x.reason)))}catch(err){historyList.replaceChildren(meta(err.message))}};
 const manage=el('details');manage.append(el('summary','','Керування акаунтом'),f);
 return item(r.nickname||'Гравець','ID '+id+' · Lvl '+val(r.level)+' · '+val(r.xp)+' XP',status,...(r.reason?[msg(r.reason)]:[]),history,...(id!==1?[manage]:[]));
 }}),
 presence:e=>pageScreen(e,{op:'presence',keyName:'players',filter:'Пошук',params:{ids:[]},render:r=>item(r.nickname||'Гравець',(r.playerId?'ID '+r.playerId:'Гість')+' · '+val(r.mode),meta('Остання активність: '+date(r.seenAt)))}),
 reports:e=>pageScreen(e,{op:'reports',keyName:'reports',render:(r,reload)=>item('Скарга #'+r.id,date(r.createdAt)+' · Кімната '+val(r.roomId),meta('Від: '+val(r.reporterName)+' (ID '+val(r.reporterId)+')'),meta('На: '+val(r.targetName)+' (ID '+val(r.targetId)+')'),msg(r.reason),msg(r.detail),node('actions',button('Видалити скаргу',()=>action('reports',{action:'delete',id:Number(r.id)},'Видалити скаргу #'+r.id+'?',reload),'danger')))}),
 appeals:e=>pageScreen(e,{op:'appeals',keyName:'appeals',render:(r,reload)=>{
 const note=field('Коментар','textarea',{maxLength:1000}),f=form(note),accept=button('Прийняти',()=>action('appeals',{action:'review',id:Number(r.id),decision:'accepted',comment:note.value},'Прийняти апеляцію?',reload),'primary'),reject=button('Відхилити',()=>{if(!note.value){setStatus('Вкажіть коментар','error');return}return action('appeals',{action:'review',id:Number(r.id),decision:'rejected',comment:note.value},'Відхилити апеляцію?',reload)},'danger');f.append(node('actions full',accept,reject));f.onsubmit=x=>x.preventDefault();
 return item(r.nickname+' · #'+r.id,'ID '+r.playerId+' · '+r.status+' · '+date(r.createdAt),msg(r.reason),msg(r.message),...(r.status==='pending'?[f]:[meta(r.comment||'')]));
 }}),
 maps:e=>pageScreen(e,{op:'maps',keyName:'submissions',limit:20,render:(r,reload)=>{
 const statusField=field('Рішення','select',{options:[['accepted','Прийняти'],['rejected','Відхилити'],['changes_requested','Потрібні зміни']]}),comment=field('Коментар','textarea',{maxLength:2000}),f=form(statusField,comment);submit(f,'Зберегти рішення',()=>action('maps',{action:'review',id:Number(r.id),revision:Number(r.revision),status:statusField.value,comment:comment.value},'Зберегти рішення щодо заявки?',reload));
 const more=el('details');more.append(el('summary','','Деталі та історія'));const details=node('list');more.append(details);more.ontoggle=async()=>{if(!more.open)return;try{const v=await api('maps',{action:'detail',id:Number(r.id)});appendList(details,[v.submission,...(v.history||[])].filter(Boolean),x=>item(x.title||'Версія '+x.revision,'V'+x.revision+' · '+x.status,msg(x.description||''),msg(x.review_comment||''),button('Завантажити карти',async()=>{try{const data=await api('maps',{action:'download',id:Number(r.id),revision:Number(x.revision)});const u=URL.createObjectURL(new Blob([JSON.stringify(data.maps,null,2)],{type:'application/json'}));const a=el('a');a.href=u;a.download='KUBUMIX-maps-'+r.id+'-v'+x.revision+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}catch(err){setStatus(err.message,'error')}})))}catch(err){details.replaceChildren(meta(err.message))}};
 return item(r.title,'#'+r.id+' · '+val(r.nickname)+' · '+r.status+' · V'+r.revision,msg(r.description),more,f,button('Видалити заявку',()=>action('maps',{action:'delete',id:Number(r.id),revision:Number(r.revision)},'Назавжди видалити заявку #'+r.id+'?',reload),'danger'))
 }}),
 async notifications(e){
 const title=field('Заголовок','text',{required:true,maxLength:120}),body=field('Текст','textarea',{required:true,maxLength:2000}),enTitle=field('Заголовок EN','text',{maxLength:120}),enBody=field('Текст EN','textarea',{maxLength:2000}),recipient=field('ID одержувача (порожньо — всім)','number',{min:1,step:1}),f=form(title,body,enTitle,enBody,recipient);submit(f,'Опублікувати',()=>action('notifications',{action:'publish',title:title.value,body:body.value,title_en:enTitle.value,body_en:enBody.value,recipient_player_id:recipient.value?int(recipient.value):null,request_id:crypto.randomUUID()},'Опублікувати повідомлення '+(recipient.value?'для ID '+recipient.value:'для всіх гравців')+'?',()=>open('notifications')));
 content.append(card('Нове сповіщення',f));await pageScreen(e,{op:'notifications',actionName:'history',keyName:'items',cursor:true,render:(r,reload)=>item(r.title,date(r.created_at)+' · '+(r.recipient_player_id?'ID '+r.recipient_player_id:'Всім'),msg(r.body),button('Відкликати',()=>action('notifications',{action:'retract',ids:[Number(r.id)]},'Відкликати це сповіщення?',reload),'danger'))})
 },
 feedback:e=>pageScreen(e,{op:'notifications',actionName:'feedback_list',keyName:'items',cursor:true,render:(r,reload)=>item(r.title,'ID '+r.player_id+' · '+r.nickname+' · '+r.category+' · '+date(r.created_at),msg(r.body),...(r.read_at?[meta('Прочитано')]:[button('Позначити прочитаним',()=>action('notifications',{action:'feedback_read',id:Number(r.id)},null,reload))]))}),
 async gifts(e){
 const title=field('Назва','text',{required:true,maxLength:100}),desc=field('Опис','textarea',{required:true,maxLength:800}),amount=field('Кубкоїни','number',{required:true,min:0,max:1000,value:'0'}),recipient=field('ID одержувача (порожньо — всім)','number',{min:1,step:1}),theme=field('Тема','select',{options:'standard new_year christmas halloween easter birthday independence special nicholas defenders anniversary summer valentine winter spring autumn update compensation tournament community legendary mystery player_birthday map_creator playtester event elite'.split(' ').map(x=>[x,x])}),start=field('Початок','datetime-local'),end=field('Завершення','datetime-local');
 const languageRows={},translations=el('details');translations.append(el('summary','','Переклади (12 мов)'));for(const lang of ['en','uk','pl','de','es','pt-BR','fr','tr','it','id','cs','ro']){const t=field(lang+' · Назва','text',{maxLength:100}),d=field(lang+' · Опис','textarea',{maxLength:800});languageRows[lang]=[t,d];translations.append(node('field-grid',t.label,d.label))}
 const gearList=node('stack'),gearRows=[];const datalist=el('datalist');datalist.id='giftProducts';for(const id of GIFT_CATALOG){const o=el('option');o.value=id;datalist.append(o)}
 const addGear=()=>{const id=field('Предмет (ID)','text'),qty=field('Кількість','number',{min:1,max:9999,value:'1'});id.input.setAttribute('list','giftProducts');const line=node('inline-form',id.label,qty.label,button('Прибрати',()=>{gearRows.splice(gearRows.indexOf(pair),1);line.remove()}));const pair=[id,qty];gearRows.push(pair);gearList.append(line)};
 const gear=el('details');gear.append(el('summary','','Предмети та преміум'),datalist,gearList,button('Додати предмет',addGear));
 const f=form(title,desc,amount,recipient,theme,start,end);f.append(node('full stack',translations,gear));submit(f,'Створити подарунок',async()=>{const tr={},equipment={};for(const [lang,[t,d]] of Object.entries(languageRows)){if(t.value||d.value){if(!t.value||!d.value)throw Error('Заповніть назву та опис '+lang);tr[lang]={title:t.value,description:d.value}}}for(const [id,qty] of gearRows){if(!GIFT_CATALOG.includes(id.value))throw Error('Некоректний ID предмета');equipment[id.value]=(equipment[id.value]||0)+int(qty.value);if(equipment[id.value]>9999)throw Error('Завелика кількість предмета')}if(Number(amount.value)===0&&!Object.keys(equipment).length)throw Error('Додайте кубкоїни або предмети');await action('shop',{action:'gift_admin_create',title:title.value,description:desc.value,title_en:tr.en?.title||'',description_en:tr.en?.description||'',amount:Number(amount.value),theme:theme.value,recipient_player_id:recipient.value?int(recipient.value):null,starts_at:start.value?new Date(start.value).toISOString():null,ends_at:end.value?new Date(end.value).toISOString():null,equipment,translations:tr,gift_equipment_api:1,gift_catalog_api:1},'Створити подарунок?',()=>open('gifts'))});
 content.append(card('Новий подарунок',f));await pageScreen(e,{op:'shop',actionName:'gift_admin_list',keyName:'gifts',moreKey:'has_more',params:{gift_equipment_api:1,gift_catalog_api:1},render:(r,reload)=>item(r.title,val(r.id)+' · '+val(r.amount)+' кубкоїнів · '+(r.recipient_player_id?'ID '+r.recipient_player_id:'Всім'),msg(r.description),meta('Початок: '+date(r.starts_at)+' · Кінець: '+date(r.ends_at)),meta(Object.entries(r.equipment||{}).map(([id,n])=>id+' × '+n).join(', ')),...(r.id==='registration'?[]:[button('Видалити подарунок',()=>action('shop',{action:'gift_admin_delete',item:r.id},'Видалити подарунок?',reload),'danger')]))})
 },
 async coins(e){
 const player=field('ID гравця','number',{required:true,min:1,step:1}),qty=field('Кількість кубкоїнів','number',{min:1,step:1}),balance=el('p','metric','—'),b=button('Перевірити баланс',async()=>{try{const r=await api('shop',{action:'gift_admin_balance',recipient_player_id:int(player.value)});balance.textContent=val(r.balance);setStatus()}catch(err){setStatus(err.message,'error')}});
 const adjust=op=>{try{const id=int(player.value),n=int(qty.value);return action('shop',{action:op,recipient_player_id:id,amount:n,request_id:crypto.randomUUID()},(op==='gift_admin_grant'?'Нарахувати ':'Списати ')+n+' кубкоїнів гравцю ID '+id+'?',()=>b.click())}catch(err){setStatus(err.message,'error')}};
 content.append(card('Гаманець гравця',player.label,b,balance,qty.label,node('actions',button('Нарахувати',()=>adjust('gift_admin_grant'),'primary'),button('Списати',()=>adjust('gift_admin_deduct'),'danger'))));
 },
 async maintenance(e){
 toolbar.append(retry());const m=await api('maintenance.status');if(!fresh(e))return;
 const time=el('div','timer'),state=el('p',m.enabled?'warn':'good',m.enabled?'Технічні роботи увімкнені':'Технічні роботи вимкнені');
 const serverOffset=Number.isFinite(Number(m.server_now))?Number(m.server_now)-Date.now():0;const tick=()=>{if(!m.enabled||!m.ends_at){time.textContent='—';return}const sec=Math.max(0,Math.ceil((Date.parse(m.ends_at)-Date.now()-serverOffset)/1000));time.textContent=[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(x=>String(x).padStart(2,'0')).join(':')};tick();clock=setInterval(tick,1000);
 const minutes=field('Орієнтовний час, хвилин','number',{required:true,min:1,max:10080,step:1,value:String(m.enabled&&m.ends_at?Math.max(1,Math.min(10080,Math.ceil((Date.parse(m.ends_at)-Date.now()-serverOffset)/60000)||30)):30)}),message=field('Повідомлення гравцям','textarea',{maxLength:250,value:m.message||''});const f=form(minutes,message);
 submit(f,m.enabled?'Оновити таймер':'Увімкнути технічні роботи',()=>action('maintenance.set',{enabled:true,minutes:int(minutes.value),message:message.value,revision:Number(m.revision)},m.enabled?'Змінити таймер?':'Увімкнути технічні роботи?',()=>open('maintenance')));
 content.append(card('Поточний стан',state,time,meta('Таймер не вимикає технічні роботи автоматично.'),f,...(m.enabled?[button('Вимкнути технічні роботи',()=>action('maintenance.set',{enabled:false,minutes:1,message:'',revision:Number(m.revision)},'Відновити доступ до гри?',()=>open('maintenance')),'primary')]:[])));
 }
};

