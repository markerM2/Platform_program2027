let lessons=[], schedule=[], currentLesson=0, currentSchedule=0, deferredPrompt=null;
const nav=document.getElementById('dayNav'), content=document.getElementById('lessonContent');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
Promise.all([fetch('lessons.json').then(r=>{if(!r.ok)throw Error('lessons');return r.json()}),fetch('schedule.json').then(r=>{if(!r.ok)throw Error('schedule');return r.json()})])
.then(([l,s])=>{lessons=l;schedule=s;renderNav();showLesson(0,false);renderScheduleTabs();showSchedule(0)})
.catch(()=>{content.textContent='Не удалось загрузить материалы. Проверьте подключение к сайту и обновите страницу.'});

function renderNav(){
 nav.innerHTML='';
 lessons.forEach((l,i)=>{
  const b=document.createElement('button');b.type='button';b.className='day-btn'+(i===currentLesson?' active':'');
  b.innerHTML=`<span class="day-num">0${i+1}</span><span class="day-label"><b>${esc(l.title.replace(/^\d+\s*[—-]\s*/,''))}</b><small>${esc(l.subtitle||'Тема урока')}</small></span>`;
  b.addEventListener('click',()=>showLesson(i));nav.appendChild(b);
 });
}
function showLesson(i,scroll=true){
 currentLesson=i;const l=lessons[i];
 document.getElementById('lessonIcon').textContent=l.emoji||'✦';
 document.getElementById('lessonDay').textContent=`УРОК 0${i+1}`;
 document.getElementById('lessonTitle').textContent=l.title.replace(/^\d+\s*[—-]\s*/,'');
 document.getElementById('lessonSubtitle').textContent=l.subtitle||'';
 content.innerHTML='';
 l.paragraphs.forEach((line,j)=>{
  const p=document.createElement('p');p.textContent=line;
  const clean=line.replace(/^[\d.\-\s]+/,'');
  if(j>1&&(/:$/.test(line)||/^(Основная часть|Вывод|Мотивация|Закрепление|Применение|Изучение|Повторение|Вступление|Личный пример|Прими решение|Как поговорить|Кто такой)/.test(clean)))p.className='section';
  else if(/^[-•●]/.test(line))p.className='bullet';
  content.appendChild(p);
 });
 document.getElementById('slideLink').href=`slides/Презентация-день-${i+1}.pptx`;
 renderNav();
 if(scroll)document.getElementById('lessons').scrollIntoView({behavior:'smooth',block:'start'});
}
function renderScheduleTabs(){
 const tabs=document.getElementById('scheduleTabs');tabs.innerHTML='';
 schedule.forEach((d,i)=>{const b=document.createElement('button');b.type='button';b.className='schedule-tab'+(i===currentSchedule?' active':'');b.setAttribute('role','tab');b.setAttribute('aria-selected',String(i===currentSchedule));b.textContent=d.label;b.addEventListener('click',()=>showSchedule(i));tabs.appendChild(b)});
}
function showSchedule(i){
 currentSchedule=i;const d=schedule[i];
 document.getElementById('scheduleDate').textContent=d.date+' · '+d.description;
 const timeline=document.getElementById('timeline');timeline.innerHTML='';
 d.items.forEach(([time,event,sub])=>{
  const item=document.createElement('div');item.className='time-item';
  const t=document.createElement('div');t.className='time';t.textContent=time;
  const e=document.createElement('div');e.className='event';e.textContent=event;
  if(sub&&sub.length){const ul=document.createElement('ul');sub.forEach(s=>{const li=document.createElement('li');li.textContent=s;ul.appendChild(li)});e.appendChild(ul)}
  item.append(t,e);timeline.appendChild(item);
 });
 renderScheduleTabs();
}
document.getElementById('textSize').addEventListener('click',()=>document.body.classList.toggle('large'));
document.getElementById('topBtn').addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;document.getElementById('install').hidden=false});
document.getElementById('install').addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;document.getElementById('install').hidden=true});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
