window.createConcert=function(api){
 const box=document.createElement('section');
 box.id='concert';box.hidden=true;
 box.innerHTML=`<nav class="tools"><button data-op="back">← Назад</button><button data-op="menu">Меню · Home</button><button data-op="rhyme">Рифмобол</button><button data-op="poy">ПойБой</button><output></output><button data-op="full">На весь экран · F</button></nav>
 <div class="loading">Загружаем игру… <button data-op="retry">Повторить</button></div>
 <nav class="desk"><input aria-label="Сумма за ответ" type="number" step="1" min="1" max="1000000" value="5000">${Array.from({length:5},(_,i)=>'<button data-i="'+i+'" title="Начислить или снять · Shift + '+(i+1)+'"></button>').join('')}<button data-op="undo">↶ Отменить</button><button data-op="add">+ Сумма</button><button data-op="sync" hidden>Повторить отправку</button></nav><button class="clean" data-op="menu">Меню · Home</button>`;
 document.body.append(box);
 const q=s=>box.querySelector(s), frames={},clips=new Map(),names={rhyme:'Рифмобол',poy:'ПойБой'};
 let active='',mirror=false,last='',seen=0,loaded=false,status='',until=0,ready=0,total=136,returnFocus,frameState,preparing=false;
 const bus=typeof BroadcastChannel==='function'?new BroadcastChannel('dv-evening-music-18'):null;
 const game=()=>frames[active]?.contentWindow.stageGame;
 const current=()=>game()?.current();
 const format=n=>Number(n).toLocaleString('ru-RU');
 const note=t=>{status=t;until=Date.now()+2600;sync()};
 window.eventClip=src=>clips.get(src)||src;
 async function preload(data){
  if(preparing||!data)return;
  preparing=true;
  const list=[...data.categories.flatMap(c=>c.tracks.map(t=>t.src)),...data.rounds.flatMap(r=>[r.question,r.answer])];
  total=list.length;
  const jobs=list.filter(x=>!clips.has(x));
  async function next(){while(jobs.length){
   const src=jobs.shift();
   try{const r=await fetch('music-games/'+src,{signal:AbortSignal.timeout(18000),priority:'low'});
    if(!r.ok||!r.headers.get('Content-Type')?.startsWith('audio/'))continue;
    const blob=await r.blob();if(blob.size>1024){clips.set(src,URL.createObjectURL(blob));ready=clips.size}
   }catch{}
  }}
  await Promise.all([next(),next(),next()]);preparing=false;
 }
 function prepare(id){
  const f=document.createElement('iframe');f.title=names[id];f.hidden=true;f.allow='autoplay; fullscreen';
  f.onload=()=>{
   if(!f.contentWindow.stageGame){q('.loading').firstChild.textContent='Игра не загрузилась. ';return}
   preload(f.contentWindow.MUSIC_GAME_DATA);
   f.contentWindow.document.addEventListener('keydown',keys,true);
   if(active===id)show();
  };
  frames[id]=f;f.src='music-games/?event=1&v=18live1#'+id;
  box.insertBefore(f,q('.desk'));
 }
 function focus(){if(active&&!mirror&&!document.querySelector('dialog[open]'))frames[active].contentWindow.focus()}
 function show(){
  const f=frames[active],ok=!!game();
  q('.loading').hidden=ok;f.hidden=!ok;
  if(ok){if(!mirror&&api.screen()&&!f.contentDocument.body.classList.contains('guest-mode'))f.contentDocument.querySelector('#guest-mode').click();if(mirror&&frameState)game().mirror(frameState);else focus()}
  sync()
 }
 function open(id,remote=false){
  if(!Object.hasOwn(names,id)||!api.board())return;
  if(!active)returnFocus=document.activeElement;
  if(active&&active!==id){game()?.pause();frames[active].hidden=true}
  active=id;mirror=remote;last='';
  box.hidden=false;box.classList.toggle('mirror',mirror);
  document.body.classList.add('in-game');document.querySelector('#workspace').inert=true;api.refresh();
  if(!frames[id])prepare(id);
  show()
 }
 window.eventExit=function(menu=false){
  if(!active)return;
  game()?.pause();frames[active].hidden=true;
  if(!mirror)bus?.postMessage({close:true});
  active='';mirror=false;box.hidden=true;document.body.classList.remove('in-game');
  document.querySelector('#workspace').inert=false;returnFocus?.focus?.({preventScroll:true});
  if(menu&&api.board().view.section!=='menu')api.menu();
  api.refresh()
 };
 window.eventFull=()=>{try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>note('Полный экран недоступен'))}catch{note('Полный экран недоступен')}};
 function entries(){
  const log=api.board().ledger,removed=new Set(log.filter(x=>x.kind==='undo').map(x=>x.reference));
  return log.filter(x=>x.kind==='award'&&(x.reference?.startsWith('concert-')||x.reference==='music-extra')&&!removed.has(x.id))
 }
 async function award(i,undo=false){
  if(api.busy()||mirror)return;
  const c=current(),b=api.board(),ref='concert-'+c?.key,team=b.teams[i]?.id;
  const hit=undo?entries().at(-1):entries().find(x=>x.team===team&&x.reference===ref);
  if(!hit&&!c)return note('Сначала выберите трек');
  if(undo&&!hit)return note('Нет начислений за музыкальные игры');
  const delta=q('input').valueAsNumber;
  if(!hit&&(!q('input').checkValidity()||!delta))return note('Введите сумму от 1 до 1 000 000');
  const ok=await api.send(hit?{type:'undo',team:hit.team,reference:hit.id,reason:'Отмена · '+hit.reason.slice(0,115)}:{type:'award',team,delta,reference:ref,reason:c.name});
  note(ok?(hit?'Снято '+format(hit.delta):'Начислено '+format(delta)):'Проверьте связь и счёт')
 }
 function sync(){
  if(!loaded&&api.board()){loaded=true;prepare('rhyme');prepare('poy')}
  if(!active||mirror)return;
  const c=current(),b=api.board(),items=entries();
  box.classList.toggle('clean',!!frames[active].contentDocument?.body?.classList.contains('guest-mode'));
  q('output').textContent=Date.now()<until?status:(c?.name||'Выберите трек')+'  ·  Аудио '+ready+'/'+total;
  q('[data-op=sync]').hidden=!api.pending();
  box.querySelectorAll('[data-i]').forEach((el,i)=>{
   const t=b.teams[i],hit=items.find(x=>x.team===t.id&&x.reference==='concert-'+c?.key);
   const label=(hit?'✓ ':'')+t.name+' · '+format(b.balances[t.id]);
   if(el.textContent!==label)el.textContent=label;
   el.setAttribute('aria-pressed',String(!!hit));el.disabled=!c||api.busy()
  })
 }
 function keys(e){
  if(!active||mirror||document.querySelector('dialog[open]'))return;
  if(e.code==='KeyG'&&e.key.toLowerCase()!=='g'&&!e.target.matches?.('input,select,textarea')){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)frames[active].contentDocument.querySelector('#guest-mode')?.click();return}
  if(e.target.matches?.('input,select,textarea')&&e.code!=='Home'&&!(e.target.type==='range'&&!['ArrowLeft','ArrowRight'].includes(e.code))){if(e.code==='Enter'||e.code==='Escape')e.target.blur();return}
  let action;
  if(e.code==='Home')action=()=>eventExit(true);
  if(e.code==='Enter'&&e.target.matches?.('button'))return;
  if(e.code==='KeyF'&&!e.ctrlKey&&!e.metaKey)action=eventFull;
  if(e.shiftKey&&/^Digit[1-5]$/.test(e.code))action=()=>award(+e.code.slice(-1)-1);
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ')action=()=>award(-1,true);
  if(e.code==='Backspace')action=()=>eventExit();
  if(action){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)action();return}
  if(e.view===window&&!e.target.matches?.('input,select,textarea')){e.preventDefault();e.stopImmediatePropagation();focus();frames[active].contentDocument.dispatchEvent(new KeyboardEvent('keydown',e))}
 }
 document.addEventListener('keydown',keys,true);
 document.addEventListener('click',e=>{
  const id=e.target.closest('[data-concert]')?.dataset.concert;
  if(id)open(id)
 });
 box.onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  const op=btn.dataset.op;
  if(btn.dataset.i!==undefined)award(+btn.dataset.i);
  if(op==='undo')award(-1,true);
  if(op==='sync')api.retry();
  if(op==='add'){api.editor.open();document.querySelector('#money-reason').value=current()?.name||names[active];return}
  if(op==='retry'){frames[active].remove();prepare(active)}
  if(op==='full')eventFull();
  if(op==='menu'||op==='back')return eventExit(op==='menu');
  if(names[op])open(op);
  focus()
 };
 document.querySelector('#screen-money')?.addEventListener('close',focus);
 if(bus)bus.onmessage=({data})=>{
  if(!api.screen()||active&&!mirror||!api.board())return;
  if(data.close){if(mirror)eventExit();return}
  if(!names[data.id])return;
  seen=Date.now();frameState=data.state;
  if(active!==data.id)open(data.id,true);
  else if(last!==data.sig)game()?.mirror(frameState);
  last=data.sig
 };
 let sent=0;
 setInterval(()=>{
  if(!active)return;
  if(mirror){if(Date.now()-seen>6500)eventExit();return}
  sync();if(!game()||!bus)return;
  const state=game().state();state.timers=state.timers.map(t=>({...t,remaining:Math.ceil(t.remaining)}));
  const sig=JSON.stringify(state);
  if(sig!==last||Date.now()-sent>1500){bus.postMessage({id:active,state,sig});last=sig;sent=Date.now()}
 },170);
 window.addEventListener('pagehide',()=>{if(active&&!mirror){game()?.pause();bus?.postMessage({close:true})}});
 window.addEventListener('online',()=>preload(frames.rhyme?.contentWindow.MUSIC_GAME_DATA));
 return {sync}
}
