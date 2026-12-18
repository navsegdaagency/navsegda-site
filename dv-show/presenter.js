(()=>{'use strict';
const games=['facts','portraits','logic','music','karaoke'];
const sections=[['menu','Меню интерактивов'],['teams','Перерыв · счёт'],['welcome','Welcome'],['facts','Факты о коллегах'],['hunt','Фотоохота'],['portraits','Портреты Артёма'],['logic','Где логика?'],['music','Перевёртыши'],['awards','Тайный Санта'],['karaoke','Караоке-батл'],['final','Финал']];
function activeAnswer(board,team){const undone=new Set(board.ledger.filter(e=>e.kind==='undo').map(e=>e.reference));return board.ledger.find(e=>e.kind==='answer'&&e.team===team&&e.reference===board.view.section+'-'+roundId(board)&&!undone.has(e.id));}
function roundId(board){return board.view.section==='logic'?(window.DV_LOGIC?.[board.view.index]?.id||board.view.index+101):board.view.index+1}
function cueFor(section,index=0,step=0){if(section==='portraits'&&step===2)return null;if(section==='logic')return {common:'logic',odd:'logic-odd',cinema:'logic-cinema'}[window.DV_LOGIC?.[index]?.type]||'logic';if(section==='facts')return 'playful';if(section==='portraits')return 'portraits';return null;}

window.DV_PRESENTER={activeAnswer,cueFor,create(api){
 let soundPreference=true;
 let launched=false,enabled=false,volume=.22,currentCue=null,returnView=null,signature='',signalTimer,fadeToken=0,navigation=false,localScoring=false,processing=false;
 const actions=[];
 async function drain(){if(processing||api.blocked())return;processing=true;try{while(actions.length&&!api.blocked()){const result=await actions.shift()();if(result===false){actions.length=0;break;}}}finally{processing=false;}}
 function enqueue(action){if(actions.length>=20)return;actions.push(action);drain();}
 try{soundPreference=sessionStorage.getItem('dv-show-sound')!=='false';returnView=JSON.parse(sessionStorage.getItem('dv-show-return-view')||'null');const v=Number(localStorage.getItem('dv-show-volume'));if(v>0&&v<=1)volume=v;}catch(e){}
 const gate=document.createElement('section');gate.id='show-launch';gate.hidden=true;
 gate.innerHTML='<div class="show-start-card"><p class="eyebrow">DV CONSULTING · 18 ДЕКАБРЯ</p><h1>Пора <em>играть.</em></h1><p class="show-intro">Полный экран для гостей. Управление — с клавиатуры и нажатием на команды.</p><label>Начать с блока<select id="show-start-section"></select></label><label class="show-music-choice"><input id="show-start-music" type="checkbox" checked> Музыкальные подложки</label><button id="show-start" class="primary">Начать показ</button> <button data-cover>Заставка DV · B</button><div class="show-key-guide"><span><b>→ / пробел</b> вариант / ответ / дальше</span><span><b>←</b> назад</span><span><b>↑ ↓</b> счёт / игра</span><span><b>1–5</b> верный стол</span><span><b>M</b> музыка</span><span><b>F</b> полный экран</span></div><p class="show-start-note">Клик по команде внизу — верный ответ. Повторный клик снимает отметку только этого стола. Ctrl/⌘ + Z — отменить последнее начисление за этот вопрос. [ и ] — сменить блок.</p><p id="show-start-error" role="status"></p><a id="show-control-link" target="_blank" rel="noopener">Отдельный пульт DJ</a></div>';
 document.body.append(gate);gate.querySelector('#show-start-music').checked=soundPreference;
 const tools=document.createElement('nav');tools.id='show-navigation';tools.setAttribute('aria-label','Управление вечером');tools.innerHTML='<button data-cover>Заставка DV · B</button><button data-show-menu>Меню</button><button data-show-balances>Общий счёт</button><button data-show-names>Названия команд</button><button data-open-money>Добавить деньги</button><button data-open-awards="photo">За задания</button><button id="show-sound" data-show-sound aria-pressed="false">Звук: выкл.</button>';document.querySelector('#projection').prepend(tools);
 const cover=document.querySelector('#dv-cover');
 function toggleCover(){
   cover.hidden=!cover.hidden;
   if(!cover.hidden){cover.focus({preventScroll:true});if(!document.fullscreenElement)fullscreen()}
   else cover.blur();
   music();
 }
 cover.onclick=toggleCover;
 document.addEventListener('click',e=>{if(e.target.closest('[data-cover]'))toggleCover()});
 document.addEventListener('keydown',e=>{
   if(e.target.closest('input,textarea,select,[contenteditable="true"]')||document.querySelector('dialog[open]')||document.body.classList.contains('in-game')||e.ctrlKey||e.metaKey||e.altKey)return;
   if(cover.hidden&&e.code!=='KeyB')return;
   e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
   if(e.code==='KeyF')fullscreen();
   else if(['KeyB','Escape','Space','Enter','Home'].includes(e.code))toggleCover();
 },true);
 const signal=document.createElement('div');signal.id='show-signal';signal.hidden=true;signal.setAttribute('role','status');document.body.append(signal);
 const players={};for(const cue of ['logic','playful','pause','portraits','logic-odd','logic-cinema']){const a=document.createElement('audio');a.src='audio/'+cue+'.mp3';a.loop=true;a.preload='none';a.dataset.cue=cue;a.dataset.playing='false';document.body.append(a);players[cue]=a;}
 function ping(message){signal.textContent=message;signal.hidden=false;clearTimeout(signalTimer);signalTimer=setTimeout(()=>signal.hidden=true,2200);}
 function fade(a,to,duration,token){const start=a.volume,t0=performance.now();return new Promise(resolve=>{function tick(now){if(token!==fadeToken)return resolve();const p=Math.min(1,(now-t0)/duration);a.volume=Math.max(0,Math.min(1,start+(to-start)*p));if(p<1)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick);});}
 async function music(){
  if(!cover.hidden||document.body.classList.contains('in-game')){if(currentCue)++fadeToken;currentCue=null;for(const a of Object.values(players)){a.pause();a.dataset.playing='false'}return;}
  const wanted=enabled&&launched&&api.mode()==='screen'?cueFor(api.board()?.view.section,api.board()?.view.index,api.board()?.view.step):null;
  if(currentCue===wanted)return;
  const token=++fadeToken;currentCue=wanted;
  for(const [name,a] of Object.entries(players)){if(name===wanted)continue;if(!a.paused){fade(a,0,500,token).then(()=>{if(token===fadeToken){a.pause();a.dataset.playing='false';}});}}
  if(!wanted)return;
  const a=players[wanted];a.volume=0;
  try{await a.play();if(token!==fadeToken){if(currentCue!==wanted)a.pause();return;}a.dataset.playing='true';await fade(a,volume,650,token);}catch(e){if(token===fadeToken){currentCue=null;enabled=false;ping('♪ Музыка не запустилась · M — повторить');api.notify('Музыка не запустилась. Нажми M на устройстве показа.');}}
 }
 function soundLabel(){const button=tools.querySelector('[data-show-sound]');button.textContent=enabled?'Звук: вкл.':'Звук: выкл.';button.setAttribute('aria-pressed',String(enabled));button.setAttribute('aria-label',enabled?'Выключить звук':'Включить звук')}
 function toggleSound(){enabled=!enabled;try{sessionStorage.setItem('dv-show-sound',String(enabled))}catch(e){}if(!enabled){++fadeToken;currentCue=null;for(const player of Object.values(players)){player.pause();player.dataset.playing='false';}}soundLabel();music();ping(enabled?'♪ Музыка включена':'♪ Музыка выключена')}
 function setVolume(value){volume=Math.max(.02,Math.min(.65,value));try{localStorage.setItem('dv-show-volume',String(volume));}catch(e){}if(currentCue)players[currentCue].volume=volume;ping('♪ '+Math.round(volume*100)+'%');}
 async function fullscreen(){try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();}catch(e){/* The viewport layout remains usable when the browser denies fullscreen. */}}
 function menu(){return api.view({section:'menu',index:0,step:0,finalCount:0})}
 function balances(){const b=api.board();if(b?.view.section!=='teams')remember(b.view);return api.view({section:'teams',index:0,step:0,finalCount:0})}
 function remember(v){returnView={...v};try{sessionStorage.setItem('dv-show-return-view',JSON.stringify(returnView));}catch(e){}}
 async function pause(resume=false){const b=api.board();if(!b||api.blocked())return;if(b.view.section==='teams'){if(returnView&&returnView.section!=='teams')return api.view(returnView);return;}if(resume)return;remember(b.view);return api.view({section:'teams',index:0,step:0,finalCount:0});}
 function count(section){if(section==='logic')return api.logic().length;if(['facts','portraits'].includes(section))return api.materials().profiles.length;if(section==='official')return 3;return 100;}
 async function move(direction){
  const b=api.board();if(!b||api.blocked()||navigation)return;navigation=true;
  try{const v=b.view;
   if(v.section==='portraits'&&v.step===2){if(direction>0)return await api.view({index:api.cardProfiles('portraits')[0]?.id-1||0,step:0});return await menu();}
   if(['facts','portraits'].includes(v.section)){
    const cards=api.cardProfiles(v.section),position=cards.findIndex(p=>p.id===v.index+1),choices=v.step?4:Number.isInteger(v.choices)?v.choices:0;
    if(direction>0){if(v.section==='facts'&&!v.step&&choices<4)return await api.view({choices:choices+1});if(!v.step)return await api.view({step:1,choices:4});const next=cards[position+1];if(next)return await api.view({index:next.id-1,step:0,choices:0});return await menu();}
    if(v.step)return await api.view({step:0,choices:4});if(v.section==='facts'&&choices>0)return await api.view({choices:choices-1});const previous=cards[position-1];if(previous)return await api.view({index:previous.id-1,step:1,choices:4});if(v.section==='portraits')return await api.view({step:2});return;
   }
   if(v.section==='logic'){
    const all=api.logic(),reserve=!!all[v.index]?.reserve,deck=all.map((q,i)=>({q,i})).filter(x=>!!x.q.reserve===reserve),position=deck.findIndex(x=>x.i===v.index);
    if(direction>0){if(!v.step)return await api.view({step:1});const next=deck[position+1];if(next)return await api.view({index:next.i,step:0});return await menu();}
    if(v.step)return await api.view({step:0});const previous=deck[position-1];if(previous)return await api.view({index:previous.i,step:1});return;
   }
   if(v.section==='teams')return await pause(true);
   if(v.section==='official')return await api.view({index:Math.max(0,Math.min(2,v.index+direction)),step:0});
   if(v.section==='awards')return await jump(direction);
   if(v.section==='final'){const next=Math.max(0,Math.min(5,v.finalCount+direction));return await api.view({finalCount:next});}
   if(['music','karaoke'].includes(v.section))return await api.view({index:Math.max(0,Math.min(99,v.index+direction)),step:0});
  }finally{navigation=false;}
 }
 async function mark(team){const b=api.board();if(!b||api.blocked()||localScoring||(!games.includes(b.view.section)||(b.view.section==='portraits'&&b.view.step===2)))return;const answer=activeAnswer(b,team);localScoring=true;try{if(answer){const ok=await api.send({type:'undo',team,reference:answer.id,reason:'Снять отметку стола за текущий вопрос'});if(ok===false||answer.correct)return;}const p=Number(document.querySelector('#question-points')?.value)||1;await api.send({type:'answer',team,game:b.view.section,question:roundId(b),correct:true,points:p,reason:sections.find(x=>x[0]===b.view.section)?.[1]+', вопрос '+(b.view.index+1)+': верно'});}finally{localScoring=false;}}
 async function undo(){const b=api.board();if(!b||api.blocked()||(!games.includes(b.view.section)||(b.view.section==='portraits'&&b.view.step===2)))return;const undone=new Set(b.ledger.filter(e=>e.kind==='undo').map(e=>e.reference));const a=[...b.ledger].reverse().find(e=>e.kind==='answer'&&e.reference===b.view.section+'-'+roundId(b)&&!undone.has(e.id));if(a)return api.send({type:'undo',team:a.team,reference:a.id,reason:'Отмена ответа в режиме показа'});}
 async function jump(direction){const b=api.board();if(!b||api.blocked())return;const list=sections.filter(s=>!['teams','menu'].includes(s[0])).map(x=>x[0]);const index=list.indexOf(b.view.section);const next=list[Math.max(0,Math.min(list.length-1,index+direction))];if(next)return api.view({section:next,index:0,step:0,finalCount:0});}
 async function start(){if(api.blocked())return;enabled=gate.querySelector('#show-start-music').checked;try{sessionStorage.setItem('dv-show-sound',String(enabled))}catch(e){}soundLabel();launched=true;gate.hidden=true;document.body.classList.add('show-running');fullscreen();music();const section=gate.querySelector('select').value;if(section==='poy'||section==='rhyme'){document.querySelector('#sections [data-concert="'+section+'"]').click();return}if(section!==api.board().view.section)await api.view({section,index:0,step:0,finalCount:0});music();document.activeElement?.blur();}
 gate.querySelector('#show-start').addEventListener('click',start);
 function queueMark(team){const b=api.board();if(!b)return;const scope=b.view.section+'-'+b.view.index;enqueue(()=>{if(api.board().view.section+'-'+api.board().view.index!==scope){ping('Вопрос уже сменился');return;}return mark(team);});}
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-show-menu'))enqueue(menu);if(b.hasAttribute('data-show-balances'))enqueue(balances);if(b.hasAttribute('data-show-names'))api.openNames();if(b.hasAttribute('data-show-sound'))toggleSound();if(b.dataset.showTeam){e.preventDefault();queueMark(b.dataset.showTeam);}if(b.hasAttribute('data-show-next'))enqueue(()=>move(1));if(b.hasAttribute('data-show-prev'))enqueue(()=>move(-1));if(b.hasAttribute('data-show-pause'))enqueue(()=>pause());},true);
 document.addEventListener('keydown',e=>{
  if(api.mode()!=='screen'||!launched||e.repeat||e.target.closest('input,textarea,select,[contenteditable="true"]')||document.querySelector('dialog[open]'))return;
  if(e.code==='Home'||e.code==='Escape'){e.preventDefault();enqueue(menu);return;}
  if(e.code==='KeyT'){e.preventDefault();enqueue(balances);return;}if(e.code==='KeyN'){e.preventDefault();api.openNames();return;}
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();enqueue(undo);return;}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const digit=/^(?:Digit|Numpad)([1-5])$/.exec(e.code);if(digit){e.preventDefault();queueMark('t'+digit[1]);return;}
  if(['ArrowRight','ArrowLeft','PageDown','PageUp','Space','ArrowUp','ArrowDown','KeyP','KeyF','KeyM','Equal','Minus','BracketLeft','BracketRight'].includes(e.code))e.preventDefault();
  if(['ArrowRight','PageDown','Space'].includes(e.code))enqueue(()=>move(1));if(['ArrowLeft','PageUp'].includes(e.code))enqueue(()=>move(-1));if(e.code==='ArrowUp')enqueue(()=>api.board().view.section==='teams'?undefined:pause());if(e.code==='ArrowDown')enqueue(()=>pause(true));if(e.code==='KeyP')enqueue(()=>pause());if(e.code==='KeyF')fullscreen();if(e.code==='KeyM')toggleSound();if(e.code==='Equal')setVolume(volume+.05);if(e.code==='Minus')setVolume(volume-.05);if(e.code==='BracketLeft')enqueue(()=>jump(-1));if(e.code==='BracketRight')enqueue(()=>jump(1));
 });
 function sync(){const b=api.board();if(!b)return;const screen=api.mode()==='screen';gate.hidden=!screen||launched;document.body.classList.toggle('show-running',screen&&launched);document.body.classList.toggle('show-idle',screen&&b.view.section==='teams');if(!screen)music();
  const sig=JSON.stringify([screen,b.view.section,b.teams,api.materials()?.profiles.map(p=>!!p.drawing)]);
  if(sig!==signature){signature=sig;const select=gate.querySelector('select'),old=select.value;select.innerHTML=[...sections,['rhyme','Рифмобол'],['poy','ПойБой']].map(([id,n])=>'<option value="'+id+'">'+n+'</option>').join('');select.value=sections.some(s=>s[0]===b.view.section)?b.view.section:(old||'menu');gate.querySelector('#show-control-link').href=location.origin+location.pathname;}
  if(b.view.section!=='teams')remember(b.view);if(launched)music();drain();
 }
 function panel(){return '<div class="presenter-panel"><h3>Управление показом</h3><div class="view-actions"><button data-show-prev>← Назад</button><button data-show-next>Ответ / дальше →</button><button data-show-pause>Перерыв / счёт ↔ игра</button><button data-show-menu>Меню интерактивов</button><button data-show-balances>Общий счёт</button><button data-show-names>Названия команд</button></div><p class="note">На устройстве показа: стрелки ← → — варианты / ответ / дальше, Home — меню, T — общий счёт, N — названия; ↑ — счёт, ↓ — вернуться; 1–5 или клик по столу — отметить / снять отметку; Ctrl/⌘ + Z — отмена. M — музыка, +/− — громкость, F — полный экран. [ и ] — смена блока.</p><p class="note">Этот пульт открывай с телефона / второго устройства при дублировании экрана. Музыку включает DJ на устройстве показа.</p></div>';}
 return {sync,panel,mark,move,pause};
 }};
})();
