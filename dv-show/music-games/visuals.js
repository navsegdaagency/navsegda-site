(function () {
  'use strict';
  const main = document.getElementById('main');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let guest = false, effects = !reduce.matches, previous = {game:'', round:'', open:0, answer:false};
  const wave = '<span class="wave-bars" aria-hidden="true">' + Array.from({length:9},(_,i)=>'<i style="--i:'+i+'"></i>').join('') + '</span>';
  const poyMark = '<span class="poy-mark" aria-label="ПойБой"><span>ПОЙ</span><span>БОЙ</span><i aria-hidden="true">+</i></span>';
  const rhymeMark = '<span class="rhyme-mark" aria-label="Рифмобол">РИФМО<span>БОЛ</span><i aria-hidden="true">✦</i></span>';
  function enabled() { return effects && !reduce.matches; }
  function animate(element,frames,options) { if (element && enabled()) element.animate(frames,options); }
  function burst(kind,element) {
    if (!enabled()) return;
    const r=element.getBoundingClientRect(),box=document.createElement('div');box.className='celebration '+kind;box.setAttribute('aria-hidden','true');
    const colors=kind==='gold'?['#ffe9a7','#c99d4c','#ffffff','#7ceab5']:['#ff334c','#ffffff','#ff727b'];
    for(let i=0;i<22;i++){
      const p=document.createElement('i');const angle=(i/22)*Math.PI*2;const distance=85+(i%6)*27;
      p.style.cssText='left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px;--dx:'+(Math.cos(angle)*distance)+'px;--dy:'+(Math.sin(angle)*distance-55)+'px;--rot:'+(i*49)+'deg;--delay:'+(i%4)*22+'ms;background:'+colors[i%colors.length];box.append(p);
    }
    document.body.append(box);setTimeout(()=>box.remove(),1500);
  }
  function decorate() {
    const game=document.body.dataset.game||'';
    main.classList.toggle('home-stage',!game);
    if(!game){
      const hero=main.querySelector('.hero');
      if(hero&&!hero.dataset.designed){hero.dataset.designed='1';hero.innerHTML='<p class="eyebrow"><span class="live-dot"></span> МУЗЫКАЛЬНЫЙ ВЕЧЕР</p><h1>ВЕСЬ ЗАЛ.<br><em>В ОДИН ГОЛОС.</em></h1><p class="hero-sub">Выберите игру. Остальное — дело вашей команды.</p><span class="hero-orbit" aria-hidden="true"></span>';}
      const poy=main.querySelector('.game-card[data-game="poy"]'),rhyme=main.querySelector('.game-card[data-game="rhyme"]');
      if(poy&&!poy.dataset.designed){poy.dataset.designed='1';poy.classList.add('poy-card');poy.innerHTML='<span class="card-kicker">КОМАНДНЫЙ МУЗЫКАЛЬНЫЙ БАТТЛ <span>01</span></span><span class="card-art">'+poyMark+'<span class="cross cross-one">+</span><span class="cross cross-two">+</span></span><span class="card-bottom"><span>8 категорий <i>·</i> 46 треков</span><b class="card-arrow">↗</b></span>';}
      if(rhyme&&!rhyme.dataset.designed){rhyme.dataset.designed='1';rhyme.classList.add('rhyme-card');rhyme.innerHTML='<span class="card-kicker">ПРОДОЛЖИТЕ СТРОЧКУ ИЗ ПЕСНИ <span>02</span></span><span class="card-art">'+rhymeMark+'<span class="gold-seal">45<br><small>ПЕСЕН</small></span></span><span class="card-bottom"><span>Четыре версии <i>·</i> один ответ</span><b class="card-arrow">↗</b></span>';}
    }else{
      const top=main.querySelector('.section-top');
      if(top&&!top.querySelector('.game-sign')){
        const sign=document.createElement('div');sign.className='game-sign';sign.innerHTML=game==='poy'?poyMark:rhymeMark;top.prepend(sign);
      }
      if(game==='poy'){
        main.querySelectorAll('.track').forEach(t=>{if(!t.querySelector('.wave-bars')){t.insertAdjacentHTML('beforeend',wave);const hint=document.createElement('span');hint.className='track-hint';hint.textContent='ПОЁМ ВМЕСТЕ';t.append(hint);}});
        main.querySelectorAll('.timer').forEach((t,i)=>{t.classList.add('team-'+i);if(!t.querySelector('.team-label')){const label=document.createElement('span');label.className='team-label';label.textContent='КОМАНДА '+String(i+1).padStart(2,'0');t.prepend(label);}});
      }else if(game==='rhyme'){
        const round=main.querySelector('h1')?.textContent||'',open=main.querySelectorAll('.option:not(.concealed)').length,answer=!!main.querySelector('.option.correct');
        const newRound=game!==previous.game||round!==previous.round;
        if(newRound){animate(main.querySelector('.prompt'),[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,easing:'cubic-bezier(.16,1,.3,1)'});}
        main.querySelectorAll('.option').forEach((o,i)=>{
          if(!newRound&&!answer&&i<open&&i>=previous.open)animate(o,[{opacity:0,transform:'translateY(18px) scale(.96)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:440,easing:'cubic-bezier(.16,1,.3,1)'});
          if(answer&&!previous.answer&&o.classList.contains('correct')){animate(o,[{transform:'scale(.96)',filter:'brightness(1.7)'},{transform:'scale(1.025)',filter:'brightness(1.2)',offset:.45},{transform:'scale(1)',filter:'brightness(1)'}],{duration:700,easing:'ease-out'});burst('gold',o);}
        });
        main.querySelector('.answer-strip')?.classList.toggle('answer-visible',answer);
        previous={game,round,open,answer};
      }
    }
    if(game!=='rhyme')previous={game,round:'',open:0,answer:false};
    main.classList.add('designed');
  }
  const navigation=document.querySelector('header nav');
  const guestButton=document.createElement('button');guestButton.id='guest-mode';guestButton.textContent='Экран гостей · G';guestButton.setAttribute('aria-pressed','false');
  const effectsButton=document.createElement('button');effectsButton.id='effects-mode';effectsButton.textContent='Эффекты · E';effectsButton.setAttribute('aria-pressed',String(effects));
  navigation.insertBefore(guestButton,document.getElementById('fullscreen'));navigation.append(effectsButton);
  const exit=document.createElement('button');exit.id='guest-exit';exit.textContent='Пульт DJ · G';exit.hidden=true;document.body.append(exit);
  function toggleGuest(){guest=!guest;document.body.classList.toggle('guest-mode',guest);guestButton.setAttribute('aria-pressed',String(guest));exit.hidden=!guest;document.getElementById('track-list').hidden=true;}
  function toggleEffects(){effects=!effects;document.body.classList.toggle('effects-off',!effects);effectsButton.setAttribute('aria-pressed',String(effects));}
  guestButton.onclick=exit.onclick=toggleGuest;effectsButton.onclick=toggleEffects;
  document.body.classList.toggle('effects-off',!effects);
  document.getElementById('help').insertAdjacentHTML('beforeend','<p>G — чистый экран для гостей: панели DJ скрываются, клавиши продолжают работать. E — включить или выключить визуальные эффекты. Эти переключатели не меняют звук.</p>');
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable||document.getElementById('help').open)return;
    if(e.key.toLowerCase()==='g'){e.preventDefault();toggleGuest();}
    if(e.key.toLowerCase()==='e'){e.preventDefault();toggleEffects();}
  });
  document.addEventListener('click',e=>{
    const track=e.target.closest('.track');if(track)burst('red',track);
  });
  document.addEventListener('keydown',e=>{
    if(document.body.dataset.game!=='poy'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable||document.getElementById('help').open)return;
    if(/^[1-9]$/.test(e.key)){const t=main.querySelectorAll('.track')[Number(e.key)-1];if(t)burst('red',t);}
  });
  new MutationObserver(decorate).observe(main,{childList:true});
  const attached=new WeakSet();
  function bindAudio(){
    const a=document.querySelector('audio');
    const sync=()=>document.body.classList.toggle('is-playing',!!(document.querySelector('audio')&&!document.querySelector('audio').paused&&!document.querySelector('audio').ended));
    if(a&&!attached.has(a)){attached.add(a);['playing','pause','ended','error','waiting'].forEach(event=>a.addEventListener(event,sync));}
    sync();
  }
  new MutationObserver(bindAudio).observe(document.body,{childList:true});
  setInterval(()=>main.querySelectorAll('.timer').forEach(t=>{
    const txt=t.querySelector('button')?.textContent||'5:00',parts=txt.split(':').map(Number),remaining=parts.length===2?parts[0]*60+parts[1]:300;
    t.style.setProperty('--time-left',Math.max(0,Math.min(1,remaining/300)));t.classList.toggle('time-low',remaining>0&&remaining<=30);t.classList.toggle('time-expired',remaining===0);
  }),1000);
  decorate();bindAudio();
})();
