'use strict';
const $=s=>document.querySelector(s), root=$('#stage'),params=new URLSearchParams(location.hash.slice(1)),host=params.get('host'),room=params.get('join'),base='https://109-68-213-160.sslip.io/noel-api/',joinURL='https://navseg-da.agency/noel/#join=';
const html=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let token='',localOK=true;
if(room){try{let k='angel-'+room;token=localStorage.getItem(k)||crypto.randomUUID();localStorage.setItem(k,token)}catch{localOK=false;token=crypto.randomUUID()}}
const pages=['Тайный ангел','Портреты Артёма','Где логика?','Кто пишет?'],subs=['Войти по QR-коду','13 рисунков','15 библейских загадок','9 переписок'],decks=[[],portraits,logic,chats];
let page=0,idx=0,step=0,stars={},state={},seen='',idea=Math.floor(Math.random()*deeds.length),editing=false,shown=false,confirming=false,polling=0,nonce=0;
try{stars=JSON.parse(sessionStorage.getItem('noel.points')||'{}')}catch{}
const b=(act,label,cls='')=>'<button class="'+cls+'" data-do="'+act+'">'+label+'</button>';
$('#snow').innerHTML=Array.from({length:54},()=>{const r=1+Math.random()*3;return '<i style="left:'+Math.random()*99+'%;width:'+r+'px;height:'+r+'px;opacity:'+(.18+Math.random()*.55)+';animation-duration:'+(13+Math.random()*25)+'s;animation-delay:-'+Math.random()*42+'s"></i>'}).join('');
function note(msg){$('#toast').hidden=false;$('#toast').textContent=msg;clearTimeout(note.t);note.t=setTimeout(()=>$('#toast').hidden=true,3800)}
async function call(path,body){
 const res=await fetch(base+path,{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'text/plain'},signal:AbortSignal.timeout(24000)});
 if(!res.ok)throw Error((await res.json().catch(()=>({}))).error||'Проверьте ссылку и подключение.');
 return path==='image'?URL.createObjectURL(await res.blob()):res.json()
}
let captions=[];
async function titles(){
 if(captions.length||!host)return;
 try{captions=(await call('game',{host,action:'status'})).captions||[];
 if($('#who'))$('#who').textContent=captions[portraits[idx]-1]||'Вот кто позировал!';
 }catch{note('Не загрузились имена. Нажмите «Повторить».')}
}
const imgs={},loading={},bad=new Set();
function picture(file){
 if(imgs[file]||loading[file]||!host)return;
 loading[file]=true;
 call('image',{file,host}).then(src=>{
  imgs[file]=src;bad.delete(file);document.querySelectorAll('[data-img="'+file+'"]').forEach(el=>{el.src=src;el.hidden=false});progress()
 }).catch(()=>{bad.add(file);progress();if(document.querySelector('[data-img="'+file+'"]'))note('Не удалось загрузить изображение. Нажмите «Повторить».')}).finally(()=>loading[file]=false)
}
function progress(){let p=$('#pre');if(p)p.textContent=bad.size?'Повторить загрузку':Object.keys(imgs).length+' / 27 готово';let r=$('#retry');if(r)r.hidden=!bad.size}
const files=['qr',...portraits.flatMap(i=>['d'+i,'p'+i])];
async function warm(){titles();let queue=files.filter(f=>!imgs[f]);async function run(){while(queue.length){let f=queue.shift();picture(f);while(loading[f])await new Promise(r=>setTimeout(r,150))}}await Promise.all([run(),run(),run()])}
function image(file,alt){picture(file);return '<img data-img="'+file+'" alt="'+alt+'" '+(imgs[file]?'src="'+imgs[file]+'"':'hidden')+'>'}
function bar(){return '<header>'+b('home','‹ Меню')+'<strong>'+pages[page]+(page?'　 '+(idx+1)+' / '+decks[page].length:'')+'</strong><div class="row"><button id="retry" data-do="retry" hidden>Повторить</button>'+b('full','⛶')+'</div></header>'}
const positions={};function home(){
 if(page>0&&idx<decks[page].length)positions[page]=[idx,step];
 page=-1;clearInterval(polling);document.body.classList.remove('inner');
 root.innerHTML='<header><strong>✦　 Домашняя группа</strong><div class="row">'+(host?'<button id="pre" data-do="retry"></button>':'')+b('full','Полный экран　⛶')+'</div></header><section class="hero"><div class="kicker">✧　Вечер вместе</div><h1>Рождество<br><em>в кругу своих</em></h1><p>«Слава в вышних Богу, и на земле мир…»　·　Луки 2:14</p></section><div class="tiles">'+pages.map((n,i)=>b('go'+i,'<b>0'+(i+1)+' <i>✦</i></b><strong>'+n+'</strong><span>'+subs[i]+'　→</span>')).join('')+'</div>';
 progress()
}
function max(){return page===1?1:page===2?2:chats[idx][0].length+1}
function score(){
 const id=page+'-'+idx;
 return [1,2].map(n=>b('score'+n,(stars[id+'-'+n]?'✓ ':'')+'Команда '+n+'　✦ '+Object.keys(stars).filter(k=>k.endsWith('-'+n)&&stars[k]).length,stars[id+'-'+n]?'mark':'')).join('')
}
function show(){
 document.body.classList.add('inner');
 if(!page){angel();return}
 let title='',content='',next='Дальше →',v=decks[page][idx];
 if(page===1){
 if(!captions.length)titles();
 title=step?'<span class="accent" id="who">'+html(captions[v-1]||'Вот кто позировал!')+'</span>':'Кого нарисовал Артём?';content='<div class="pictures">'+image('d'+v,'Рисунок')+(step?image('p'+v,'Фотография'):'')+'</div>';if(!step)next='Открыть фото →'
 }else if(page===2){
 title=idx<6?'Что объединяет картинки?':idx<10?'Что здесь лишнее?':'Что зашифровано?';
 content='<div class="clues">'+v[0].split(' ').map((x,i)=>'<div style="animation-delay:'+i*.07+'s">'+x+'</div>').join('')+'</div>';
 if(step===1)content+='<p class="hint">'+v[1]+'</p>';
 if(step===2)content+='<div class="reveal"><h3>'+v[2]+'</h3><p>'+v[3]+'</p><small>'+v[4]+'</small></div>';
 if(step<2)next=step?'Ответ →':'Подсказка →'
 }else{
 let n=v[0].length;title=step>=n?v[1]:'Кто в переписке?';
 content='<div class="messages">'+v[0].slice(0,step+1).map(x=>'<div>'+x+'</div>').join('')+'</div>';
 if(step>n)content+='<div class="reveal"><blockquote>«'+v[2]+'»</blockquote><small>'+v[3]+'　·　Синодальный перевод</small></div>';
 next=step<n-1?'Сообщение →':step<n?'Открыть героя →':step===n?'Из Писания →':'Дальше →'
 }
 if(step===max()&&idx===decks[page].length-1)next='В меню →';
 root.innerHTML=bar()+'<section class="center"><h2>'+title+'</h2>'+content+'</section><footer>'+b('prev','← Назад')+'<div class="row" id="scores">'+score()+'</div><div class="row">'+(page===2&&!step?b('answer','Сразу ответ'):'')+b('next',next,'gold')+'</div></footer>';progress()
}
function move(dir){
 if(page<1)return;
 step+=dir;
 if(step<0){if(!idx){step=0;return home()};idx--;step=max()}
 if(step>max()){idx++;step=0;if(idx>=decks[page].length){idx=0;step=0;return home()}}
 show()
}
function angel(){
 root.innerHTML=bar()+'<div class="angel"><div style="text-align:center">'+image('qr','QR-код для гостей')+'<p>Один телефон на участника</p></div><section class="panel"><div class="kicker">Добро втайне</div><h2>Тайный ангел</h2><p>Отсканируйте код, введите имя и оставьте страницу открытой. Когда все будут в сборе, начнём жеребьёвку.</p><div id="list"></div><div class="row" id="actions"></div><div id="link"></div></section></div>';progress();hostUpdate()
}
function hostUpdate(){
 if(!$('#list'))return;
 $('#list').textContent=state.names?'В игре: '+state.count+'　·　'+state.names.join(', '):'Подключаемся…';
 $('#actions').innerHTML=state.done?'<p class="accent">Готово! Откройте конверт на своём телефоне.</p>':confirming?b('yes','Да, все в сборе','gold')+b('no','Подождать'):b('draw','Распределить','gold');
 $('#link').innerHTML=state.room?b('copy','Скопировать ссылку для гостей'):'';
}
function guest(){
 document.body.classList.add('inner');
 let body='';
 if(state.target){
 body=shown?'<small>Сегодня ты ангел для</small><h2>'+html(state.target)+'</h2><p class="idea">'+deeds[idea]+'</p>'+b('idea','Ещё идея','gold')+b('hide','Спрятать имя'):'<h2>Твой конверт</h2><p>Открой, когда никто не подглядывает.</p>'+b('open','Открыть ✦','gold')
 }else if(state.done)body='<h2>Имена уже распределены</h2><p>Если ты участвовал, вернись в тот браузер, где ввёл имя.</p>';
 else if(!editing&&state.me)body='<h2>'+html(state.me)+', ты в игре!</h2><p>Участников: '+state.count+'. Ждём остальных. Конверт появится здесь автоматически.</p>'+b('edit','Исправить имя')+b('leave','Выйти из жеребьёвки');
 else body='<h2>Тайный ангел</h2><p>Введи имя, по которому тебя узнают. После жеребьёвки ты получишь имя одного человека и идеи добрых дел на сегодня.</p><form><input required maxlength="32" aria-label="Твоё имя" placeholder="Твоё имя" value="'+html(state.me||'')+'"><button class="gold">Я участвую</button></form>';
 root.innerHTML='<section class="guest panel"><small>✦　Рождество в кругу своих</small>'+body+'<p style="opacity:.72;font-size:.86em">'+(localOK?'Сохрани эту вкладку до конца встречи.':'Не обновляй страницу. Браузер не сохраняет участие.')+'</p></section>';
 if($('form'))$('form').onsubmit=e=>{e.preventDefault();update('join',$('input').value)}
}
async function update(action='status',name){
 if(action==='status'&&update.busy)return;
 const seq=++nonce;update.busy=true;
 try{
 const d=await call('game',room?{room,token,action,name}:{host,action});
 if(seq!==nonce)return;
 const sig=JSON.stringify(d);
 if(action!=='status'){editing=false;confirming=false}
 if(sig===seen&&action==='status')return;
 state=d;seen=sig;
 if(room){if(d.done||action!=='status'||!$('form'))guest()}
 else if(!page)hostUpdate()
 }catch(e){if(seq===nonce)note(e.message.includes('fetch')?'Нет связи. Проверь интернет, повторим подключение.':e.message)}finally{if(seq===nonce)update.busy=false}
}
function openPage(i){
 if((i===0||i===1)&&!host)return note('Нужна личная ссылка ведущего.');
 clearInterval(polling);page=i;[idx,step]=positions[i]||[0,0];show();
 if(i===0){update();polling=setInterval(()=>update(),3000)}
}
function act(a){
 if(a.startsWith('go'))return openPage(+a[2]);
 if(a.startsWith('score')){let k=page+'-'+idx+'-'+a.slice(-1);stars[k]=!stars[k];try{sessionStorage.setItem('noel.points',JSON.stringify(stars))}catch{}$('#scores').innerHTML=score();return}
 switch(a){
 case 'home':home();break;
 case 'prev':move(-1);break;
 case 'next':move(1);break;
 case 'answer':step=2;show();break;
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>note('Полный экран недоступен'));break;
 case 'retry':warm();break;
 case 'copy':navigator.clipboard.writeText(joinURL+state.room).then(()=>note('Гостевая ссылка скопирована')).catch(()=>$('#link').textContent=joinURL+state.room);break;
 case 'draw':if(!(state.count>=2))return note('Нужно хотя бы два участника');confirming=true;hostUpdate();break;
 case 'yes':update('draw');break;
 case 'no':confirming=false;hostUpdate();break;
 case 'edit':editing=true;guest();break;
 case 'leave':update('leave');break;
 case 'open':case 'hide':shown=a==='open';guest();break;
 case 'idea':idea=(idea+1)%deeds.length;guest();break;
 }
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-do]');if(b)act(b.dataset.do)});
document.addEventListener('keydown',e=>{
 if(room||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 let a=({KeyF:'full',Home:'home',Escape:'home',ArrowLeft:'prev',ArrowRight:'next',Space:'next'})[e.code];
 if(page>0&&['Digit1','Digit2'].includes(e.code))a='score'+e.code.at(-1);
 if(a){e.preventDefault();act(a)}
});
if(room){root.innerHTML='<section class="guest panel">Открываем конверт…</section>';update();polling=setInterval(()=>{if(!state.done)update()},3000)}
else{home();if(host)warm()}
