(function () {
  'use strict';
  const embedded=(()=>{try{return window!==parent && location.search.includes('event=1') && typeof parent.eventClip==='function'}catch{return false}})();
  const data = window.MUSIC_GAME_DATA;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem('navsegda-music-'+key)) ?? fallback; } catch (_) { return fallback; } };
  const save = (key, value) => { try { localStorage.setItem('navsegda-music-'+key, JSON.stringify(value)); } catch (_) {} };
  let game = ''; let cat = Math.min(data.categories.length-1, Math.max(0, Number(read('category',0))||0));
  let round = Math.min(data.rounds.length-1, Math.max(0, Number(read('round',0))||0));
  let choices = 0, revealed = false, started = false, selected = null;
  const played = new Set(embedded?read('event-played',[]):[]);
  const teamNames = read('teams',['Команда 1','Команда 2']);
  const timers = [{remaining:300, running:false},{remaining:300,running:false}];
  let lastTick = performance.now();
  const time = sec => `${Math.floor(Math.max(0,sec)/60)}:${String(Math.floor(Math.max(0,sec)%60)).padStart(2,'0')}`;
  const player = new ExactAudioPlayer(null, state => {
    const labels = {idle:'Выберите трек',loading:'Загружаем…',playing:'Играет',paused:'Пауза',stopped:'Остановлено',ended:'Фрагмент завершён',error:'Ошибка воспроизведения'};
    const publicName = state.track?.publicName || '';
    $('audio-status').textContent = state.error || `${labels[state.status]}${publicName?' · '+publicName:''}`;
    $('toggle-play').textContent = ['paused','stopped','ended','error'].includes(state.status) ? 'Продолжить · Пробел' : 'Пауза · Пробел';
    $('mute').textContent = state.muted ? 'Звук выключен · M' : 'Звук включён · M';
    $('mute').setAttribute('aria-pressed',String(state.muted));
    $('retry').hidden = state.status !== 'error';
    $('elapsed').textContent = time(state.time); $('duration').textContent = time(state.duration);
    $('seek').max = state.duration || 100; $('seek').value = state.time; $('seek').disabled = !state.duration;
    if (game === 'poy') {
      document.querySelectorAll('[data-track]').forEach(b => b.classList.toggle('active', b.dataset.track === state.track?.id));
    }
  });
  function setGame(next) {
    player.clear(); timers.forEach(t=>t.running=false); game=next;
    $('track-list').hidden=true; $('list-toggle').hidden=next!=='poy'; $('transport').hidden=!next;
    document.body.dataset.game=next;
    if(next==='poy') renderPoy(); else if(next==='rhyme') {choices=0;revealed=false;started=false;selected=null;renderRhyme();} else renderHome();
  }
  function renderHome() {
    $('main').innerHTML = `<section class="hero"><p class="eyebrow">НАВСЕГДА · ПУЛЬТ МУЗЫКАЛЬНЫХ ИГР</p><h1>Пой. Угадывай.<br>Подхватывай.</h1><p class="muted">Два интерактива для общего экрана. Выберите игру — звук запускается кнопками и клавиатурой.</p></section><div class="game-grid"><button class="game-card" data-game="poy"><small>01 / 8 КАТЕГОРИЙ · 46 ТРЕКОВ</small><b>ПойБой</b><span>От 80-х до рока. Выбираем категорию, запускаем номер, поём командами.</span><i>Начать игру ↗</i></button><button class="game-card" data-game="rhyme"><small>02 / 45 ЗАДАНИЙ</small><b>Рифмобол</b><span>Слушаем строчку. Четыре варианта, один ответ — и неожиданное продолжение.</span><i>Начать игру ↗</i></button></div><div class="home-links"><button id="help-open">Управление с клавиатуры</button><a href="https://navseg-da.agency/dv-show/" target="_blank" rel="noopener">Команды и игровая валюта ↗</a></div>`;
    document.querySelectorAll('.game-card').forEach(b=>b.onclick=()=>location.hash=b.dataset.game);
    $('help-open').onclick=()=>$('help').showModal();
  }
  function renderPoy() {
    const category=data.categories[cat];
    $('main').innerHTML=`<div class="section-top"><div><p class="eyebrow">ПОЙБОЙ / КОМАНДНЫЙ МУЗЫКАЛЬНЫЙ БАТТЛ</p><h1>${esc(category.name)}</h1></div><span class="muted">${category.tracks.length} треков в категории</span></div><div class="category-row">${data.categories.map((c,i)=>`<button data-cat="${i}" class="${i===cat?'active':''}">${esc(c.name)}</button>`).join('')}</div><div class="tracks">${category.tracks.map(t=>`<button class="track ${played.has(t.id)?'played':''} ${player.track?.id===t.id?'active':''}" data-track="${t.id}" aria-label="Запустить трек ${t.number}"><span class="num">${String(t.number).padStart(2,'0')}</span><span class="label">КЛАВИША ${t.number} · ЗАПУСТИТЬ</span></button>`).join('')}</div><div class="timers">${timers.map((t,i)=>`<div class="timer ${t.running?'active':''}" id="timer-card-${i}"><input aria-label="Название команды ${i+1}" id="team-${i}" value="${esc(teamNames[i]||'Команда '+(i+1))}" maxlength="28"><button id="timer-${i}" aria-label="Запустить или остановить таймер команды ${i+1}">${time(Math.ceil(t.remaining))}</button><button class="timer-reset" data-reset="${i}" aria-label="Сбросить таймер команды ${i+1}">↺</button></div>`).join('')}</div><p class="keyboard-note">1–${category.tracks.length} — конкретный трек этой категории · H — названия песен для DJ · Пробел — пауза · Esc — стоп<br>Таймеры команд запускаются отдельно нажатием на время.</p>`;
    document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>changeCategory(Number(b.dataset.cat)));
    document.querySelectorAll('.track').forEach(b=>b.onclick=()=>playPoy(b.dataset.track));
    timers.forEach((t,i)=>{
      $('timer-'+i).onclick=()=>{ const start=!t.running; timers.forEach(x=>x.running=false);t.running=start;lastTick=performance.now();updateTimers();};
      $('team-'+i).onchange=e=>{teamNames[i]=e.target.value.trim()||'Команда '+(i+1);save('teams',teamNames);};
    });
    document.querySelectorAll('[data-reset]').forEach(b=>b.onclick=()=>{Object.assign(timers[Number(b.dataset.reset)],{remaining:300,running:false});updateTimers();});
    renderList();
  }
  function changeCategory(i) { player.clear();cat=i;save('category',i);renderPoy(); }
  function playPoy(id) {
    const category=data.categories[cat];const t=category.tracks.find(x=>x.id===id);if(!t)return;
    played.add(t.id);if(embedded)save("event-played",[...played]);player.play({...t,publicName:category.name+' / трек '+t.number});
    document.querySelector(`.track[data-track="${t.id}"]`)?.classList.add('played');
    renderList();
  }
  function renderList() {
    const category=data.categories[cat];
    $('track-list').innerHTML=`<h2>${esc(category.name)} · список DJ</h2><p>Названия видны только при открытой панели. Перед показом гостям закройте её клавишей H.</p>${category.tracks.map(t=>`<button data-track="${t.id}" class="${player.track?.id===t.id?'active':''}"><b>${t.number}.</b> ${esc(t.title)}</button>`).join('')}`;
    $('track-list').querySelectorAll('button').forEach(b=>b.onclick=()=>playPoy(b.dataset.track));
  }
  function updateTimers() {timers.forEach((t,i)=>{if($('timer-'+i))$('timer-'+i).textContent=time(Math.ceil(t.remaining));$('timer-card-'+i)?.classList.toggle('active',t.running);});}
  setInterval(()=>{const now=performance.now(),dt=(now-lastTick)/1000;lastTick=now;let changed=false;timers.forEach(t=>{if(t.running){t.remaining=Math.max(0,t.remaining-dt);if(!t.remaining)t.running=false;changed=true;}});if(changed)updateTimers();},100);
  function renderRhyme() {
    const r=data.rounds[round];
    $('main').innerHTML=`<div class="section-top"><div><p class="eyebrow">РИФМОБОЛ / ПРОДОЛЖИТЕ СТРОЧКУ</p><h1>Песня ${String(r.number).padStart(2,'0')} <span class="muted">/ 45</span></h1></div><div class="round-actions"><button id="previous">← Назад</button><select id="round-select" aria-label="Выбрать задание">${data.rounds.map((x,i)=>`<option value="${i}" ${i===round?'selected':''}>Песня ${x.number}</option>`).join('')}</select><button id="next">Далее →</button></div></div><section class="prompt">${r.prompt.map(t=>`<p>${esc(t)}</p>`).join('')}</section><div class="options">${r.options.map((o,i)=>`<button class="option ${i>=choices?'concealed':''} ${selected===i?'selected':''} ${revealed?(i===r.correct?'correct':'wrong'):''}" data-option="${i}" ${i>=choices?'disabled':''}><span class="letter">${['А','Б','В','Г'][i]}</span><span>${i<choices?esc(o):'· · ·'}</span></button>`).join('')}</div><div class="answer-strip" aria-live="polite">${revealed?'Верный ответ: '+['А','Б','В','Г'][r.correct]:(started?'Какое продолжение прозвучит?':'Нажмите → или «Слушать вопрос»')}</div><div class="controls"><button id="question" class="primary">${started?'Повторить вопрос':'Слушать вопрос'} · Q</button><button id="choices" ${choices===4?'disabled':''}>${choices<4?'Вариант '+['А','Б','В','Г'][choices]+' · →':'Все варианты открыты'}</button><button id="answer">Ответ + музыка · R</button></div><div class="round-progress"><i style="width:${100*(round+1)/45}%"></i></div><p class="keyboard-note">→ — фрагмент, варианты, ответ, следующее задание · ← — шаг назад · Пробел — пауза · Esc — стоп<br>А / Б / В / Г или 1–4 — отметить выбранный вариант. Верный откроется по команде ведущего.</p>`;
    $('question').onclick=playQuestion; $('choices').onclick=revealChoice; $('answer').onclick=revealAnswer;
    $('previous').onclick=()=>goRound(round-1,false);$('next').onclick=()=>goRound(round+1,false);
    $('previous').disabled=round===0;$('next').disabled=round===44;
    $('round-select').onchange=e=>goRound(Number(e.target.value),false);
    document.querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>choose(Number(b.dataset.option)));
  }
  function playQuestion() {const r=data.rounds[round];started=true;revealed=false;player.play({id:r.id+'-q',src:r.question,publicName:'Песня '+r.number+' / вопрос'});renderRhyme();}
  function revealChoice(){if(choices<4){choices++;renderRhyme();}}
  function choose(i){if(i>=choices||revealed)return;selected=selected===i?null:i;renderRhyme();}
  function revealAnswer(){const r=data.rounds[round];choices=4;revealed=true;started=true;player.play({id:r.id+'-a',src:r.answer,publicName:'Песня '+r.number+' / ответ'});renderRhyme();}
  function goRound(i,autoplay){if(i<0||i>=data.rounds.length)return;player.clear();round=i;save('round',i);choices=0;revealed=false;started=false;selected=null;renderRhyme();if(autoplay)playQuestion();}
  function backStep(){
    player.clear();
    if(revealed)revealed=false;
    else if(choices){choices--;if(selected>=choices)selected=null;}
    else if(started)started=false;
    else return goRound(round-1,false);
    renderRhyme();
  }
  function advance(){if(!started)playQuestion();else if(choices<4)revealChoice();else if(!revealed)revealAnswer();else if(round<44)goRound(round+1,true);else {player.clear();if(embedded)parent.eventExit(true);else location.hash='';}}
  $('menu').onclick=()=>{if(!location.hash)setGame('');else location.hash='';};
  $('list-toggle').onclick=()=>{$('track-list').hidden=!$('track-list').hidden;};
  $('mute').onclick=()=>player.setMuted(!player.muted);
  $('toggle-play').onclick=()=>player.toggle();$('stop').onclick=()=>player.stop();
  $('retry').onclick=()=>{if(player.track)player.play(player.track);};
  $('seek').oninput=e=>player.seek(Number(e.target.value));
  $('fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{});};
  $('close-help').onclick=()=>$('help').close();
  window.addEventListener('hashchange',()=>setGame(location.hash==='#poy'?'poy':location.hash==='#rhyme'?'rhyme':''));
  if(embedded){
    const sheet=document.createElement('style');
    sheet.textContent='@media(min-width:950px) and (max-height:680px){body:not(.guest-mode){zoom:.87}} @media(min-width:950px) and (max-height:560px){body:not(.guest-mode){zoom:.76}} #guest-exit{opacity:.22} #guest-exit:hover{opacity:1}';
    document.head.append(sheet);
    const basePlay=player.play.bind(player);
    player.play=t=>basePlay({...t,src:parent.eventClip(t.src)});
    $('menu').textContent='К программе';
    $('menu').onclick=()=>parent.eventExit(false);
    document.querySelector('.brand').onclick=e=>{e.preventDefault();parent.eventExit(true)};
    $('fullscreen').onclick=()=>parent.eventFull();
    window.stageGame={
      pause(){if(player.intent)player.toggle();timers.forEach(t=>t.running=false);$('track-list').hidden=true;updateTimers()},
      step:backStep,
      current(){return game==='poy'?(player.track?{key:player.track.id,name:'ПойБой · '+player.track.publicName}:null):{key:'rhyme-'+round,name:'Рифмобол · песня '+(round+1)}},
      state(){return {cat,round,choices,started,revealed,selected,timers,teamNames,played:[...played],track:player.track?.id}},
      mirror(x){cat=x.cat;round=x.round;choices=x.choices;started=x.started;revealed=x.revealed;selected=x.selected;
        x.played.forEach(id=>played.add(id));x.teamNames.forEach((v,i)=>teamNames[i]=v);
        timers.forEach((t,i)=>Object.assign(t,x.timers[i],{running:false}));
        if(game==='poy'){renderPoy();document.querySelectorAll('.track').forEach(b=>b.classList.toggle('active',b.dataset.track===x.track))}else renderRhyme();
        if(!document.body.classList.contains('guest-mode'))$('guest-mode').click();
      }
    };
  }
  window.addEventListener('pagehide',()=>player.stop());
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
    if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable)return;
    if($('help').open)return;
    const k=e.key.toLowerCase();
    if(k==='home'){e.preventDefault();location.hash='';return;}
    if(k==='f'){$('fullscreen').click();return;}
    if(k==='m'||k==='ь'){player.setMuted(!player.muted);return;}
    if(k==='escape'){e.preventDefault();player.stop();$('track-list').hidden=true;return;}
    if(k===' '){e.preventDefault();player.toggle();return;}
    if(game==='poy'){
      if(k==='h'||k==='р'){$('list-toggle').click();return;}
      if(/^[1-9]$/.test(k)){const t=data.categories[cat].tracks[Number(k)-1];if(t){e.preventDefault();playPoy(t.id);}return;}
      if(k==='arrowright'||k==='arrowleft'){e.preventDefault();changeCategory((cat+(k==='arrowright'?1:-1)+data.categories.length)%data.categories.length);}
    }else if(game==='rhyme'){
      if(k==='arrowright'){e.preventDefault();advance();}
      else if(k==='arrowleft'){e.preventDefault();backStep();}
      else if(k==='q'||k==='й'){playQuestion();}
      else if(k==='r'||k==='к'){revealAnswer();}
      else {const letters={'a':0,'а':0,'б':1,'в':2,'г':3,'b':1,'c':2,'d':3};const i=/^[1-4]$/.test(k)?Number(k)-1:letters[k];if(i!==undefined)choose(i);}
    }
  });
  setGame(location.hash==='#poy'?'poy':location.hash==='#rhyme'?'rhyme':'');
})();
