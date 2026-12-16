// Catalog editor: the server selects three definitions daily and freezes their rules.
import {api,authenticated} from '../core/api.js?v=10';
const actions={kill:'Знищити противників',build:'Розмістити блоки',destroy:'Зруйнувати блоки',finish:'Завершити бої',win:'Перемогти'};
const modes={'':'Усі режими',0:'Контра',1:'Битва',2:'Захоплення',3:'Виживання',5:'Зараження'};
const weapons={'':'Будь-яка',primary:'Основна зброя',pistol:'Пістолет',knife:'Ніж',shovel:'Лопата',grenade:'Граната'};
const classes={'':'Будь-який',assault:'Штурмовик',medic:'Медик',engineer:'Інженер',recon:'Розвідник',support:'Підтримка'};
function el(tag,text='',cls=''){const n=document.createElement(tag);n.textContent=text;n.className=cls;return n}
function select(values,value){const n=el('select');for(const [v,label] of Object.entries(values)){const o=el('option',label);o.value=v;n.append(o)}n.value=value??'';return n}
function field(label,input){const n=el('label',label,'taskAdminField');n.append(input);return n}
function number(value,min,max){const n=el('input');Object.assign(n,{type:'number',value,min,max,step:1,required:true});return n}
function btn(text,fn){const b=el('button',text);b.type='button';b.onclick=fn;return b}
function title(t){return [actions[t.action],t.target,modes[t.mode??''],weapons[t.weapon??''],classes[t.class??'']].join(' · ')}
export async function render(pane){
 let alive=()=>authenticated()&&!pane.hidden&&pane.isConnected;
 const root=el('div','','taskAdmin'),status=el('p','','adminNotice'),today=el('div','','taskAdminToday'),list=el('div','','taskAdminList'),editor=el('div','','taskAdminEditor');
 root.append(el('h2','Щоденні завдання'),el('p','Щодня обираються до трьох активних правил. Зміни застосовуються до наступного набору о 00:00 UTC.'),status,today,editor,list);
 pane.replaceChildren(root);
 async function refresh(){try{const r=await api('tasks.list');if(!alive()||!root.isConnected)return;draw(r)}catch(e){status.textContent=e.message}}
 function form(d={}){
  const f=el('form','','taskAdminForm'),action=select(actions,d.action||'kill'),mode=select(modes,d.mode),weapon=select(weapons,d.weapon),cls=select(classes,d.class),target=number(d.target||20,1,500),reward=number(d.reward||10,1,100),enabled=el('input');
  enabled.type='checkbox';enabled.checked=d.enabled!==false;
  const sync=()=>{weapon.disabled=action.value!=='kill';if(weapon.disabled)weapon.value='';cls.disabled=!['kill','build','destroy'].includes(action.value);if(cls.disabled)cls.value=''};
  action.onchange=sync;sync();
  const save=el('button',d.id?'Зберегти':'Додати завдання');save.type='submit';
  f.append(field('Дія',action),field('Режим',mode),field('Зброя',weapon),field('Клас',cls),field('Кількість',target),field('Нагорода KC',reward),field('Активне в каталозі',enabled),save,btn('Нове',()=>form()));
  f.onsubmit=async e=>{e.preventDefault();save.disabled=true;try{
   await api('tasks.save',{id:d.id,action:action.value,mode:mode.value,weapon:weapon.value,class:cls.value,target:Number(target.value),reward:Number(reward.value),enabled:enabled.checked});
   if(alive()){status.textContent='Збережено';form();await refresh()}
  }catch(e){status.textContent=e.message}finally{save.disabled=false}};
  editor.replaceChildren(el('h3',d.id?'Редагування':'Нове завдання'),f);
 }
 function draw(r){
  today.replaceChildren(el('h3','Сьогодні'));
  for(const t of r.today)today.append(el('p',title(t)+' · +'+t.reward+' KC'));
  if(!r.today.length)today.append(el('p','Денний набір ще не сформований'));
  list.replaceChildren(el('h3','Каталог'));
  for(const t of r.catalog){const row=el('div','','taskAdminRow');row.append(el('div',title(t)+' · +'+t.reward+' KC '+(t.enabled?'':'(вимкнено)')),btn('Редагувати',()=>form(t)));if(t.enabled)row.append(btn('Вимкнути',async()=>{try{await api('tasks.disable',{id:t.id});await refresh()}catch(e){status.textContent=e.message}}));list.append(row)}
 }
 form();await refresh();
}
