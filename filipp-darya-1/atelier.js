(()=>{'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),root=document.documentElement;
const inkStates=new Map(),frames=new Map();
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>n*n*(3-2*n);
function finishInk(box){const s=inkStates.get(box);if(!s)return;cancelAnimationFrame(frames.get(box));frames.delete(box);for(const p of s.paths){p.style.strokeDashoffset='0';p.style.fillOpacity='1';p.style.strokeWidth='0'}box.classList.remove('is-writing');box.classList.add('ink-done');}
function prepareInk(box){const svg=box.querySelector('.writing-svg'),paths=[...svg.querySelectorAll('.ink-glyph')];const lengths=paths.map(p=>Math.max(60,Math.min(700,p.getTotalLength()))),sum=lengths.reduce((a,b)=>a+b,0);let offset=0;const segments=lengths.map(l=>{const seg={start:offset/sum,end:(offset+l)/sum};offset+=l;return seg});inkStates.set(box,{svg,paths,segments,pen:box.querySelector('.writing-pen'),duration:Number(box.dataset.duration)||3000});}
function write(box,replay=false){if(!inkStates.has(box))return;if(reduce.matches){finishInk(box);return}if(!replay&&(box.classList.contains('ink-done')||box.classList.contains('is-writing')))return;
cancelAnimationFrame(frames.get(box));box.classList.remove('ink-done');box.classList.add('is-writing');const s=inkStates.get(box);for(const p of s.paths){p.style.strokeDasharray='1';p.style.strokeDashoffset='1';p.style.fillOpacity='0';p.style.strokeWidth='1.25'}
const start=performance.now();
function draw(now){if(document.hidden||reduce.matches){finishInk(box);return}const progress=clamp((now-start)/s.duration);let active=0,local=0;for(let i=0;i<s.paths.length;i++){const seg=s.segments[i],q=clamp((progress-seg.start)/(seg.end-seg.start)),p=s.paths[i];p.style.strokeDashoffset=String(1-q);p.style.fillOpacity=String(clamp((q-.64)/.36));p.style.strokeWidth=String(1.25*(1-clamp((q-.85)/.15)));if(progress>=seg.start){active=i;local=q}}
const path=s.paths[active],point=path.getPointAtLength(path.getTotalLength()*local),v=s.svg.viewBox.baseVal;s.pen.style.left=(point.x/v.width*100)+'%';s.pen.style.top=(point.y/v.height*100)+'%';if(progress<1)frames.set(box,requestAnimationFrame(draw));else finishInk(box);}
frames.set(box,requestAnimationFrame(draw));}
document.querySelectorAll('[data-ink]').forEach(prepareInk);
const heart=document.querySelector('.heart-drawing path'),heartSvg=document.querySelector('.heart-drawing'),chosen=document.querySelector('.chosen'),heartPen=document.querySelector('.heart-pen');let heartFrame=0;
function finishHeart(){cancelAnimationFrame(heartFrame);heart.style.strokeDashoffset='0';chosen.classList.remove('is-drawing');chosen.classList.add('heart-done');}
function drawHeart(replay=false){if(reduce.matches){finishHeart();return}if(!replay&&chosen.classList.contains('heart-done'))return;cancelAnimationFrame(heartFrame);heart.style.strokeDashoffset='1';chosen.classList.remove('heart-done');chosen.classList.add('is-drawing');const start=performance.now(),len=heart.getTotalLength();
function frame(now){if(document.hidden||reduce.matches){finishHeart();return}const t=clamp((now-start)/1650),q=ease(t),point=heart.getPointAtLength(len*q),rect=heartSvg.getBoundingClientRect(),base=chosen.getBoundingClientRect();heart.style.strokeDashoffset=String(1-q);heartPen.style.left=(rect.left-base.left+point.x/64*rect.width)+'px';heartPen.style.top=(rect.top-base.top+point.y/58*rect.height)+'px';if(t<1)heartFrame=requestAnimationFrame(frame);else finishHeart()}
heartFrame=requestAnimationFrame(frame);}
const envelope=document.querySelector('.grand-envelope'),replay=document.querySelector('.envelope-replay');
function openEnvelope(){envelope.classList.add('open');envelope.setAttribute('aria-expanded','true');envelope.setAttribute('aria-label','Приглашение Филиппа и Дарьи открыто');replay.hidden=false;}
envelope.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')openEnvelope()});envelope.addEventListener('click',()=>{openEnvelope();document.querySelector('.envelope-stage').scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'center'})});envelope.addEventListener('focus',openEnvelope);
let replayTimer=0;replay.addEventListener('click',()=>{clearTimeout(replayTimer);envelope.classList.remove('open');envelope.setAttribute('aria-expanded','false');replayTimer=setTimeout(openEnvelope,reduce.matches?0:900)});
document.querySelector('[data-rewrite]').addEventListener('click',()=>write(document.querySelector('.hero [data-ink]'),true));document.querySelector('.heart-replay').addEventListener('click',()=>drawHeart(true));
const hero=document.querySelector('.hero'),timeline=document.querySelector('.timeline'),ribbon=timeline.querySelector('.ribbon path');let queued=false;
function scrollFrame(){queued=false;const h=hero.getBoundingClientRect(),p=clamp(-h.top/Math.max(1,h.height));hero.style.setProperty('--hero-progress',reduce.matches?'0':p.toFixed(3));document.body.classList.toggle('on-cover',h.bottom>140);const t=timeline.getBoundingClientRect(),q=clamp((innerHeight*.72-t.top)/Math.max(1,t.height));ribbon.style.strokeDashoffset=reduce.matches?'0':String(1-q);}
function queue(){if(!queued){queued=true;requestAnimationFrame(scrollFrame)}}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);queue();
if('IntersectionObserver' in window){
 const inkObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){write(e.target);inkObserver.unobserve(e.target)}}),{threshold:.35});document.querySelectorAll('[data-ink]').forEach(b=>inkObserver.observe(b));
 const dateObserver=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){drawHeart();dateObserver.disconnect()}},{threshold:.6});dateObserver.observe(document.querySelector('.calendar-folio'));
 const moments=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('moment-seen');moments.unobserve(e.target)}}),{threshold:.35});document.querySelectorAll('.program-moment').forEach(e=>moments.observe(e));
}else{inkStates.forEach((s,b)=>finishInk(b));finishHeart();document.querySelectorAll('.program-moment').forEach(e=>e.classList.add('moment-seen'));}
if(!reduce.matches)root.classList.add('motion-enabled');
reduce.addEventListener('change',()=>{root.classList.toggle('motion-enabled',!reduce.matches);if(reduce.matches){inkStates.forEach((s,b)=>finishInk(b));finishHeart();document.querySelectorAll('.program-moment').forEach(e=>e.classList.add('moment-seen'));openEnvelope()}queue()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){frames.forEach((id,b)=>finishInk(b));if(chosen.classList.contains('is-drawing'))finishHeart()}else queue()});
})();
