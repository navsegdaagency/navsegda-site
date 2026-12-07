(function(){
'use strict';
var reduced=matchMedia('(prefers-reduced-motion: reduce)'),letter=document.querySelector('.letter-scene'),calendar=document.querySelector('.calendar-story'),drawTimer=0;
function letterOpen(open){letter.classList.toggle('is-open',open);letter.setAttribute('aria-expanded',String(open));letter.setAttribute('aria-label',(open?'Закрыть':'Открыть')+' приглашение Александра и Елизаветы')}
letter.addEventListener('click',function(){letterOpen(true)});
letter.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();letter.click()}});
letter.addEventListener('pointerenter',function(e){if(e.pointerType!=='touch')letterOpen(true)});
document.querySelectorAll('.hero-photo,.memory').forEach(function(photo){
 var groom=photo.classList.contains('sasha'),overlay=document.createElement('span');overlay.className='photo-recollection';overlay.innerHTML='<em>Узнали? Это я!</em>'+(groom?'Будущий жених':'Будущая невеста');photo.appendChild(overlay);photo.tabIndex=0;photo.setAttribute('role','button');photo.setAttribute('aria-pressed','false');photo.setAttribute('aria-label',(groom?'Александр':'Елизавета')+' в детстве. Показать подпись');
 function toggle(){var on=photo.classList.toggle('is-remembering');photo.setAttribute('aria-pressed',String(on))}
 photo.addEventListener('click',toggle);photo.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
});
var writers=Array.from(document.querySelectorAll('.ink-title')),activeFrames=new Map();
var salutePlayed=false;
function celebrate(box){
 if(salutePlayed||reduced.matches||document.hidden||box.getAttribute('aria-label')!=='Мы женимся!')return;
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
writers.forEach(function(box){
 if(reduced.matches)return;box.classList.add('ink-ready');var paths=Array.from(box.querySelectorAll('.ink-letter')),delay=0;
 paths.forEach(function(path){var duration=Math.max(.10,Math.min(.26,path.getTotalLength()/450));path.style.setProperty('--ink-delay',delay+'s');path.style.setProperty('--ink-duration',duration+'s');path.dataset.start=delay;path.dataset.duration=duration;delay+=duration*.86});box.dataset.duration=delay;
});
function write(box){
 if(box.classList.contains('ink-done')||box.classList.contains('ink-writing')||reduced.matches)return;
 var previous=writers[writers.indexOf(box)-1];if(previous&&!previous.classList.contains('ink-done')){setTimeout(function(){write(box)},300);return;}
 box.classList.add('ink-writing');var start=performance.now(),paths=Array.from(box.querySelectorAll('.ink-letter')),svg=box.querySelector('svg'),pen=box.querySelector('.ink-pen'),total=Number(box.dataset.duration)+.4;
 function frame(now){var t=(now-start)/1000;if(document.hidden){finish();return}var current=paths.find(function(p){return t>=Number(p.dataset.start)&&t<Number(p.dataset.start)+Number(p.dataset.duration)})||paths[paths.length-1];var progress=Math.max(0,Math.min(1,(t-Number(current.dataset.start))/Number(current.dataset.duration)));var pt=current.getPointAtLength(current.getTotalLength()*progress),v=svg.viewBox.baseVal;pen.style.left=(pt.x/v.width*100)+'%';pen.style.top=(pt.y/v.height*100)+'%';if(t<total){activeFrames.set(box,requestAnimationFrame(frame))}else finish()}
 function finish(){box.classList.add('ink-done');box.classList.remove('ink-writing');activeFrames.delete(box);celebrate(box)}
 activeFrames.set(box,requestAnimationFrame(frame));
}
function circle(){
 if(reduced.matches){calendar.classList.add('is-drawn');return;}calendar.classList.remove('is-drawn');calendar.classList.add('is-drawing');
 var path=calendar.querySelector('.date-pencil-circle path'),pen=calendar.querySelector('.date-pencil'),svg=calendar.querySelector('.date-pencil-circle'),start=performance.now();
 var cs=getComputedStyle(svg),left=parseFloat(cs.left),top=parseFloat(cs.top);
 function tick(now){var p=Math.min(1,(now-start)/1600),e=p*p*(3-2*p),pt=path.getPointAtLength(path.getTotalLength()*e);pen.style.left=(left+pt.x)+'px';pen.style.top=(top+pt.y)+'px';if(p<1&&!document.hidden)requestAnimationFrame(tick);else{calendar.classList.remove('is-drawing');calendar.classList.add('is-drawn')}}
 requestAnimationFrame(tick);
}
function openCalendar(){clearTimeout(drawTimer);calendar.classList.add('is-open');drawTimer=setTimeout(circle,reduced.matches?0:1050)}
calendar.classList.add('calendar-ready');
document.querySelector('.calendar-replay').addEventListener('click',function(){clearTimeout(drawTimer);calendar.classList.remove('is-open','is-drawn','is-drawing');drawTimer=setTimeout(openCalendar,reduced.matches?0:500)});
if('IntersectionObserver'in window){
 var observer=new IntersectionObserver(function(entries){entries.forEach(function(e){if(!e.isIntersecting)return;if(e.target===letter){letterOpen(true)}else if(e.target===calendar)openCalendar();else write(e.target);observer.unobserve(e.target)})},{threshold:.45});
 writers.forEach(function(e){observer.observe(e)});observer.observe(letter);observer.observe(calendar);
}else{writers.forEach(function(b){b.classList.add('ink-done')});letterOpen(true);openCalendar()}
reduced.addEventListener('change',function(){if(!reduced.matches)return;activeFrames.forEach(function(id){cancelAnimationFrame(id)});writers.forEach(function(b){b.classList.add('ink-done');b.classList.remove('ink-writing')});calendar.classList.add('is-open','is-drawn');calendar.classList.remove('is-drawing')});
})();
