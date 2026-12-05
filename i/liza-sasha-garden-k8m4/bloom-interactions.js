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
writers.forEach(function(box){
 if(reduced.matches)return;box.classList.add('ink-ready');var paths=Array.from(box.querySelectorAll('.ink-letter')),delay=0;
 paths.forEach(function(path){var duration=Math.max(.10,Math.min(.26,path.getTotalLength()/450));path.style.setProperty('--ink-delay',delay+'s');path.style.setProperty('--ink-duration',duration+'s');path.dataset.start=delay;path.dataset.duration=duration;delay+=duration*.86});box.dataset.duration=delay;
});
function write(box){
 if(box.classList.contains('ink-done')||box.classList.contains('ink-writing')||reduced.matches)return;
 var previous=writers[writers.indexOf(box)-1];if(previous&&!previous.classList.contains('ink-done')){setTimeout(function(){write(box)},300);return;}
 box.classList.add('ink-writing');var start=performance.now(),paths=Array.from(box.querySelectorAll('.ink-letter')),svg=box.querySelector('svg'),pen=box.querySelector('.ink-pen'),total=Number(box.dataset.duration)+.4;
 function frame(now){var t=(now-start)/1000;if(document.hidden){finish();return}var current=paths.find(function(p){return t>=Number(p.dataset.start)&&t<Number(p.dataset.start)+Number(p.dataset.duration)})||paths[paths.length-1];var progress=Math.max(0,Math.min(1,(t-Number(current.dataset.start))/Number(current.dataset.duration)));var pt=current.getPointAtLength(current.getTotalLength()*progress),v=svg.viewBox.baseVal;pen.style.left=(pt.x/v.width*100)+'%';pen.style.top=(pt.y/v.height*100)+'%';if(t<total){activeFrames.set(box,requestAnimationFrame(frame))}else finish()}
 function finish(){box.classList.add('ink-done');box.classList.remove('ink-writing');activeFrames.delete(box)}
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
