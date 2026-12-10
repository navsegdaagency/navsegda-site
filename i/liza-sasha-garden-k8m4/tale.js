
(() => {
 'use strict';
 const root=document.documentElement;
 let paused=false,bookOpen=0,bookFrame=0;
 const motionButton=document.getElementById('tale-motion');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(n)=>Math.min(1,Math.max(0,n));
 const range=(x,a,b)=>clamp((x-a)/(b-a));
 const ease=(q)=>q*q*(3-2*q);
 const step=(x,a,b)=>ease(range(x,a,b));
 const percent=(x)=>x.toFixed(3)+'%';
 const px=(x)=>x.toFixed(2)+'px';
 const put=(el,vars)=>{for(const [k,v] of Object.entries(vars)){const key='--'+k, val=String(v);if(el.style.getPropertyValue(key)!==val)el.style.setProperty(key,val);}};
 const acts=Array.from(document.querySelectorAll('[data-scroll]'));
 const scribes=new Map();
 const setInk=(box,count)=>{
   if(!box)return; const st=scribes.get(box);
   const n=Math.max(0,Math.min(st.glyphs.length,Math.round(count)));
   if(n===st.last)return;
   for(let i=Math.min(n,st.last);i<Math.max(n,st.last);i++)st.glyphs[i].classList.toggle('shown',i<n);
   st.last=n;
 };
 for(const box of document.querySelectorAll('[data-scribe]')){
   const full=box.innerText; let g=[];
   for(const p of box.querySelectorAll('p')){
     const alt=document.createElement('span');
     alt.className='sr-only';alt.textContent=p.innerText;
     const all=document.createElement('span');all.setAttribute('aria-hidden','true');
     for(const child of Array.from(p.childNodes)){
       if(child.nodeName==='BR'){all.append(document.createElement('br'));continue;}
       const parts=child.textContent.split(/(\s+)/u);
       for(const part of parts){
         if(!part)continue;if(/^\s+$/u.test(part)){all.append(document.createTextNode(part));continue;}
         const word=document.createElement('span');word.className='word';
         for(const char of Array.from(part)){
           const s=document.createElement('span');s.className='glyph shown';s.textContent=char;g.push(s);word.append(s);
         }
         all.append(word);
       }
     }
     p.replaceChildren(alt,all);
   }
   scribes.set(box,{glyphs:g,last:g.length,full});
 }
 const progress=(el)=>{
   const pin=el.querySelector('.pin');const rect=el.getBoundingClientRect();
   if(getComputedStyle(pin).position==='sticky'){
     const head=parseFloat(getComputedStyle(pin).top)||0;
     return clamp(((el.dataset.scroll==='opening'?0:head)-rect.top)/Math.max(1,el.offsetHeight-pin.offsetHeight));
   }
   return clamp((innerHeight*.79-rect.top)/Math.max(1,el.offsetHeight-innerHeight*.4));
 };
 const noSpaces=(s)=>s.replace(/\s/g,'');
 const opening=(el,p,b)=>{
   p=Math.max(p,bookOpen);el.dataset.bookState=String(p>.82);
   document.querySelectorAll('[data-book-open]').forEach(button=>button.setAttribute('aria-expanded',String(p>.55)));
   document.querySelector('.scroll-invite button').textContent=p>.82?'Первая глава':'Открыть книгу';
   const n=scribes.get(b).glyphs.length;
   setInk(b,n*range(p,.34,.79));
   const down=step(p,.048,.32), open=step(p,.24,.56), page=step(p,.40,.64), pop=step(p,.61,.83);
   el.classList.toggle('past-intro',p>.095);
   put(el,{
     'title-a':1-step(p,.018,.19),'button-a':1-step(p,.041,.085),'cue-a':step(p,.1,.27),
     'velvet-light':.54+.35*down-.25*open,
     'volume-x':percent(50*open),'volume-y':percent(22*down-9*open+7*(1-down)),
     'volume-tilt':(67*down-12*open).toFixed(2)+'deg','volume-scale':1-.045*down+.065*open+.14*(1-down),
     'lid-angle':(-179*open).toFixed(2)+'deg','lid-lower':step(p,.40,.56),'spread-vis':p>.455?'visible':'hidden','spread-width':step(p,.445,.56),'leaf-angle':(-178*page).toFixed(2)+'deg',
     'leaf-show':step(p,.31,.41),'leaf-two-angle':(-178*step(p,.45,.69)).toFixed(2)+'deg','leaf-three-angle':(-178*step(p,.49,.73)).toFixed(2)+'deg','castle-show':pop,
     'pop-fold':(56*(1-pop)).toFixed(2)+'deg','pop-grow':.20+.80*pop
   });
 };
 const meeting=(el,p,b)=>{
   const s=scribes.get(b), n=s.glyphs.length, t=noSpaces(s.full);
   const first='В одном королевстве жил молодой принц по имени Александр и прекрасная принцесса Елизавета.';
   const k=noSpaces(first).length;
   const letters=k*range(p,.015,.39)+(n-k)*range(p,.43,.77);
   setInk(b,letters);
   const aa=step(letters,t.indexOf('Александр')+1,t.indexOf('Александр')+9);
   const ea=step(letters,t.indexOf('Елизавета')+1,t.indexOf('Елизавета')+9);
   put(el,{'prince-a':aa,'princess-a':ea,'prince-x':percent(-85*(1-aa)),'princess-x':percent(85*(1-ea)),'meet-bob':px(-Math.abs(Math.sin(p*18))*3*(1-step(p,.65,.82))),'meet-lean':(Math.sin(p*18)*1.5*(1-step(p,.65,.82))).toFixed(2)+'deg','star-a':step(p,.78,.86),'star-y':px(45*range(p,.82,1))});
 };
 const letters=(el,p)=>{
   for(const [i,msg] of [...el.querySelectorAll('.msg')].entries()){
     const a=getComputedStyle(el.querySelector('.pin')).position==='sticky' ? step(p,.15+i*.235,.33+i*.229) : step((innerHeight-msg.parentElement.getBoundingClientRect().top)/(innerHeight*.68),.1+i*.21,.31+i*.225);
     put(msg,{'msg-y':px(21*(1-a)),'msg-a':a});
   }
 };
 const season=(n)=>{
   const c=[[233,227,209],[223,233,214],[241,223,210],[216,227,232]];
   const u=clamp(n)*3,j=Math.min(2,Math.floor(u)),r=u-j;
   return 'rgb('+c[j].map((v,k)=>Math.round(v+(c[j+1][k]-v)*r)).join(',')+')';
 };
 const together=(el,p,b)=>{
   const n=scribes.get(b).glyphs.length;
   setInk(b,n*(.22+.78*range(p,.02,.69)));
   const walk=step(p,.11,.86);
   const bstep=Math.sin(walk*8*Math.PI)*1.75*Math.sin(Math.PI*walk);
   put(el,{'walk-l':percent(-48+54.1*walk),'walk-r':percent(48-54.8*walk),'bob-l':percent(-Math.abs(bstep)),'bob-r':percent(-Math.abs(bstep*.82)),'lean-l':bstep.toFixed(2)+'deg','lean-r':(-bstep).toFixed(2)+'deg','join':step(p,.83,.91),'season':season(p),'season-turn':(-35+walk*75).toFixed(2)+'deg'});
 };
 const views={opening,meeting,letters,together};
 let queued=false;
 function draw(){
   queued=false;
   if(reduced.matches) {
     root.classList.remove('motion-ready');
     for(const [b,s] of scribes)setInk(b,s.glyphs.length);
     for(const a of acts){a.removeAttribute('style');a.classList.remove('past-intro');for(const m of a.querySelectorAll('.msg'))m.removeAttribute('style');}
     return;
   }
   if(paused){
     for(const el of acts){const r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)views[el.dataset.scroll](el,1,el.querySelector('[data-scribe]'));}
     for(const [b,s] of scribes)setInk(b,s.glyphs.length);
     return;
   }
   root.classList.add('motion-ready');
   for(const el of acts)views[el.dataset.scroll](el,progress(el),el.querySelector('[data-scribe]'));
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(draw);}}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);reduced.addEventListener?.('change',queue);draw();

 document.querySelectorAll('[data-book-open]').forEach(button=>button.addEventListener('click',()=>{
  if(document.querySelector('.prologue').dataset.bookState==='true'&&!button.classList.contains('book-hit')){document.getElementById('meeting').scrollIntoView({behavior:reduced.matches?'auto':'smooth'});return;}
  if(reduced.matches||paused){document.getElementById('meeting').scrollIntoView({behavior:'auto'});return;}
  cancelAnimationFrame(bookFrame);bookOpen=0;const start=performance.now();
  function flip(now){if(document.hidden)return;const t=clamp((now-start)/2600);bookOpen=ease(t)*.91;queue();if(t<1&&!paused&&!reduced.matches)bookFrame=requestAnimationFrame(flip);}
  bookFrame=requestAnimationFrame(flip);
 }));
 motionButton.addEventListener('click',()=>{paused=!paused;motionButton.setAttribute('aria-pressed',String(paused));motionButton.setAttribute('aria-label',paused?'Возобновить анимации сказки':'Приостановить анимации сказки');motionButton.textContent=paused?'Оживить':'Пауза';if(paused)cancelAnimationFrame(bookFrame);queue();document.dispatchEvent(new CustomEvent('tale:motion',{detail:{paused}}));});
 const films=[];
 for(const f of document.querySelectorAll('[data-film]')){
  const v=f.querySelector('video'),btn=f.querySelector('button'),final=f.querySelector('.end-photo');let inView=false,manualPause=false,done=false;
  v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');btn.hidden=false;
  function play(manual){if(manual){manualPause=false;done=false;if(final){final.classList.remove('shown');f.classList.remove('is-ended');}if(v.ended)try{v.currentTime=0}catch(e){}}if(!manual&&(paused||reduced.matches||manualPause||done))return;const promise=v.play();if(promise)promise.catch(()=>{btn.textContent=btn.dataset.play;f.classList.add('needs-play');});}
  btn.addEventListener('click',()=>{if(!v.paused&&!v.ended){manualPause=true;v.pause();}else play(true);});
  v.addEventListener('playing',()=>{btn.textContent='Пауза';f.classList.remove('needs-play');});
  v.addEventListener('pause',()=>{if(!v.ended)btn.textContent=v.currentTime>0?'Продолжить':btn.dataset.play;});
  v.addEventListener('ended',()=>{done=true;btn.textContent=btn.dataset.replay;if(final){final.classList.add('shown');f.classList.add('is-ended');}});
  v.addEventListener('error',()=>{btn.textContent=btn.dataset.play;f.classList.add('needs-play');});
  new IntersectionObserver(([e])=>{inView=e.isIntersecting&&e.intersectionRatio>.25;if(inView)play(false);else if(!v.paused)v.pause();},{threshold:[0,.25,.5]}).observe(f);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)v.pause();else if(inView)play(false);});
  document.addEventListener('tale:motion',()=>{if(paused)v.pause();else if(inView)play(false);});
  reduced.addEventListener('change',()=>{if(reduced.matches)v.pause();else if(inView)play(false);});
  films.push(v);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(bookFrame);else queue();});
 const aliases={place:'location',details:'dress-code',contact:'coordinator',home:'top'};
 if(aliases[location.hash.slice(1)]){const target=aliases[location.hash.slice(1)];history.replaceState(null,'','#'+target);document.getElementById(target).scrollIntoView();}

 let navigationTouched=false;['wheel','touchstart','pointerdown','keydown'].forEach(type=>addEventListener(type,()=>{navigationTouched=true},{once:true,passive:true}));
 const openingHash=location.hash;
 function settleAnchor(){if(navigationTouched||!openingHash||location.hash!==openingHash)return;const el=document.getElementById(openingHash.slice(1));if(el)el.scrollIntoView({behavior:'instant'});}
 requestAnimationFrame(()=>requestAnimationFrame(settleAnchor));if(document.fonts)document.fonts.ready.then(settleAnchor);
 const sections=['location','schedule','dress-code','rsvp','coordinator'].map(id=>document.getElementById(id));
 new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){document.querySelectorAll('.nav-details a').forEach(a=>a.classList.toggle('is-current',a.hash==='#'+e.target.id));}});},{rootMargin:'-20% 0px -55% 0px'}).observe(document.getElementById('invitation'));
 const navObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)document.querySelectorAll('.nav-details a').forEach(a=>a.classList.toggle('is-current',a.hash==='#'+e.target.id));}),{rootMargin:'-15% 0px -55% 0px'});sections.forEach(e=>navObserver.observe(e));
var salutePlayed=false;
function celebrate(box){
 if(salutePlayed||reduced.matches||document.hidden||paused)return;
 var rect=box.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight)return;
 salutePlayed=true;
 var canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
 canvas.className='wedding-fireworks';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:90';
 var w=innerWidth,h=innerHeight,ratio=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.scale(ratio,ratio);document.body.appendChild(canvas);
 var particles=[],start=performance.now(),last=start,frame=0,stopped=false,palette=['#f1d899','#d8b566','#fff2c9'];
 var y=Math.max(h*.18,Math.min(h*.5,rect.top-55));
 var bursts=[{at:0,x:w*.23,y:y+30},{at:.38,x:w*.77,y:y-10},{at:.78,x:w*.5,y:Math.max(h*.13,y-90)}];
 function stop(){if(stopped)return;stopped=true;cancelAnimationFrame(frame);canvas.remove();document.removeEventListener('visibilitychange',hidden);reduced.removeEventListener('change',motion);window.removeEventListener('resize',stop)}
 function hidden(){if(document.hidden)stop()}
 function motion(){if(reduced.matches)stop()}
 function burst(b){canvas.dataset.bursts=String(Number(canvas.dataset.bursts||0)+1);for(var i=0;i<64;i++){var a=i/64*Math.PI*2,speed=(70+Math.random()*100)*Math.min(1.4,w/390);particles.push({x:b.x,y:b.y,px:b.x,py:b.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,age:0,life:1.25+Math.random()*.65,color:palette[i%3],size:i%5===0?1.7:1})}}
 function draw(now){if(stopped)return;var t=(now-start)/1000,dt=Math.min(.04,(now-last)/1000);last=now;ctx.clearRect(0,0,w,h);
  bursts.forEach(function(b){if(!b.done&&t>=b.at){b.done=true;burst(b)}});
  particles.forEach(function(p){p.age+=dt;if(p.age>=p.life)return;p.px=p.x;p.py=p.y;p.vx*=Math.pow(.985,dt*60);p.vy+=30*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=Math.pow(1-p.age/p.life,1.2)*.85;ctx.strokeStyle=p.color;ctx.fillStyle=p.color;ctx.lineWidth=p.size*.7;ctx.beginPath();ctx.moveTo(p.x-p.vx*.065,p.y-p.vy*.065);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill()});
  ctx.globalAlpha=1;if(t<2.9)frame=requestAnimationFrame(draw);else stop();
 }
 document.addEventListener('visibilitychange',hidden);reduced.addEventListener('change',motion);window.addEventListener('resize',stop,{passive:true});frame=requestAnimationFrame(draw);
}

 const announcement=document.querySelector('.announcement h3');
 if(!reduced.matches){
  const text=announcement.textContent;announcement.setAttribute('aria-label',text);const ink=document.createElement('span');ink.setAttribute('aria-hidden','true');
  const glyphs=Array.from(text).map(ch=>{const el=document.createElement('span');el.textContent=ch;el.style.opacity='0';ink.appendChild(el);return el;});announcement.replaceChildren(ink);
  new IntersectionObserver((entries,observer)=>{if(!entries[0].isIntersecting)return;observer.disconnect();const start=performance.now();
   function inscribe(now){const count=Math.min(glyphs.length,Math.floor((now-start)/38));glyphs.forEach((g,i)=>g.style.opacity=i<count?'1':'0');if(count<glyphs.length&&!document.hidden&&!paused&&!reduced.matches)requestAnimationFrame(inscribe);else{glyphs.forEach(g=>g.style.opacity='1');celebrate(announcement)}}requestAnimationFrame(inscribe);
  },{threshold:.6}).observe(announcement);
 }

})();
