(function(){
'use strict';
var reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)'),paused=false,frame=0,pointerX=0,pointerY=0;
var cards=Array.from(document.querySelectorAll('.hero-photo,.memory,.wedding-calendar,.general-venue'));
var blooms=Array.from(document.querySelectorAll('.fx-bloom')),letter=document.querySelector('.letter-scene'),motion=document.getElementById('motion');
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function render(){
 frame=0;if(document.hidden)return;
 var h=innerHeight,still=reduced.matches||paused;
 cards.forEach(function(el,i){var r=el.parentElement.getBoundingClientRect();if(r.bottom< -100||r.top>h+100)return;var p=clamp((h*.5-(r.top+r.height*.5))/h,-1,1),side=i%2?-1:1;el.style.setProperty('--rx',(still?0:p*5+pointerY*2)+'deg');el.style.setProperty('--ry',(still?0:side*(3+p*5)+pointerX*4)+'deg');el.style.setProperty('--lift',(still?0:p*side*15)+'px')});
 blooms.forEach(function(el,i){var r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>h)return;el.style.setProperty('--bloom-y',(still?0:clamp((h*.5-r.top)*.08,-38,38)*(i%2?-1:1))+'px')});
 if(letter){var r=letter.getBoundingClientRect(),p=still?1:clamp((h*.94-r.top)/(h*.36),0,1);letter.style.setProperty('--unfold',p.toFixed(3))}
}
function request(){if(!frame)frame=requestAnimationFrame(render)}
addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});
addEventListener('pointermove',function(e){if(!fine.matches||paused||reduced.matches)return;pointerX=(e.clientX/innerWidth-.5)*2;pointerY=(e.clientY/innerHeight-.5)*2;request()},{passive:true});
document.addEventListener('pointerleave',function(){pointerX=pointerY=0;request()});
document.addEventListener('visibilitychange',request);
reduced.addEventListener('change',request);
if(motion){motion.addEventListener('click',function(){paused=motion.getAttribute('aria-pressed')==='true';document.documentElement.classList.toggle('fx-paused',paused);request()});motion.setAttribute('aria-label','Остановить или возобновить движение композиции и объёмных фотографий')}
request();
})();
