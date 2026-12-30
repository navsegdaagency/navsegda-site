(()=>{'use strict';
/* ---- настройки пары ---- */
const CONFIG={
 date:'2027-08-27',   // день свадьбы ГГГГ-ММ-ДД
 api:'https://109-68-213-160.sslip.io/api/kab/inv/andrey-tamara-r7m2'     // адрес приёма ответов. Пусто: анкета работает как предпросмотр
};
const qs=new URLSearchParams(location.search),local=/^(127\.0\.0\.1|localhost)$/.test(location.hostname);
if(local){if(qs.get('date'))CONFIG.date=qs.get('date');if(window.INVITE_API)CONFIG.api=window.INVITE_API}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches||qs.has('calm'),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
if(calm){root.classList.remove('js');root.classList.add('flat')}
const BUS=window.INV={calm,bloom:0,end:0,placed:false};

/* рукописные строки */
const I=window.INK,NS='http://www.w3.org/2000/svg';
const body=g=>{let k=0;return g.f.map(([d,n])=>{const s=g.p.slice(k,k+n).map(q=>`<path class="s" d="${q}"/>`).join('');k+=n;return s+`<path class="f" d="${d}"/>`}).join('')};
function join(s){let x=0,p=[],b=[1e9,1e9,-1e9,-1e9];for(const c of s){const g=I[c];if(!g)continue;p.push(`<g transform="translate(${x})">${body(g)}</g>`);if(g.b){b=[Math.min(b[0],g.b[0]+x),Math.min(b[1],g.b[1]),Math.max(b[2],g.b[0]+g.b[2]+x),Math.max(b[3],g.b[1]+g.b[3])]}x+=c===':'?g.w*.5:g.w}return{b:[b[0],b[1],b[2]-b[0],b[3]-b[1]],h:p.join('')}}
function ink(el,g,speed=1){el.innerHTML=`<svg viewBox="${g.b.join(' ')}" aria-hidden="true">${g.h||body(g)}</svg>`;let t=0;for(const p of el.querySelectorAll('path')){if(p.classList.contains('f')){p.style.setProperty('--w0',t+'s');continue}p.setAttribute('pathLength',100);const n=p.getAttribute('d').length,d=cl(n/1700,.12,.62)*speed;p.style.setProperty('--d',d+'s');p.style.setProperty('--w0',t+'s');t+=d*.62}el._t=t}
$$('[data-ink]').forEach(e=>ink(e,I[e.dataset.ink]));
const seen=(els,f,m='0px 0px -18% 0px')=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);f(e.target)}}),{rootMargin:m});els.forEach(e=>io.observe(e))};
const write=e=>e.classList.add('w');

/* дата */
const day=CONFIG.date&&/^\d{4}-\d\d-\d\d$/.test(CONFIG.date)?CONFIG.date.split('-'):null,dg=$('#digits');
if(day){const[y,m,d]=day;$('[data-date]').textContent=`${d}.${m}.${y}`;for(const s of[d,m,y]){const i=document.createElement('i');i.dataset.ink='';ink(i,join(s),1.5);dg.append(i)}
 const D=new Date(Date.UTC(+y,m-1,+d)),n=new Date(),left=Math.max(0,Math.round((D-Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))/864e5)),a=left%10,b=left%100,wd=D.toLocaleDateString('ru',{weekday:'long',timeZone:'UTC'}),full=D.toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 dg.setAttribute('role','img');dg.setAttribute('aria-label',full);$('#day-t').textContent=`${wd[0].toUpperCase()+wd.slice(1)}. ${left?`До встречи ${left} ${a===1&&b!==11?'день':a>1&&a<5&&(b<12||b>14)?'дня':'дней'}`:'Сегодня наш день'}`;
 const btn=$('#ics');btn.hidden=false;btn.addEventListener('click',()=>{const k=y+m+d,t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NAVSEGDA//Wedding//RU','BEGIN:VEVENT',`UID:andrey-tamara-${k}@navseg-da.agency`,'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),`DTSTART:${k}T120000Z`,`DTEND:${k}T190000Z`,'SUMMARY:Свадьба Андрея и Тамары','LOCATION:Rooftop\\, Никольская улица\\, 12\\, Москва\\, 8 этаж','END:VEVENT','END:VCALENDAR'].join('\r\n'),u=URL.createObjectURL(new Blob([t],{type:'text/calendar;charset=utf-8'})),l=document.createElement('a');l.href=u;l.download=`andrey-tamara-${d}-${m}-${y}.ics`;l.click();setTimeout(()=>URL.revokeObjectURL(u),1000)})
}else{$('[data-date]').textContent='дата';dg.classList.add('soon');const i=document.createElement('i');i.dataset.ink='';ink(i,I.date,1.6);dg.append(i);$('#day-t').textContent='Здесь перо выведет день свадьбы'}

/* время пером */
$$('#steps li').forEach(li=>{const t=li.querySelector('time');if(calm)return;const i=document.createElement('i');i.className='tm';i.dataset.ink='';ink(i,join(li.dataset.t),.9);t.classList.add('vh');li.prepend(i)});
if(!calm){setTimeout(()=>{let t=0;$$('.hero [data-ink]').forEach(e=>{setTimeout(write,t,e);t+=e._t*1000+80})},2300);
 seen($$('.dress-c [data-ink],.rsvp [data-ink],.end [data-ink],.time h2 [data-ink],.post-h [data-ink]'),write);seen([dg],()=>{let t=0;[...dg.children].forEach(e=>{setTimeout(write,t,e);t+=e._t*800})},'0px 0px -35% 0px')}

/* мятая калька: рельеф из карты наклонов, свет идёт за пальцем */
(()=>{const c=$('#paper'),g=c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!g){c.style.background='url(img/paper.webp) center/0';return}
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o},P=g.createProgram();
 g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}'));
 g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 r,l;uniform float s,u;
 float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 vec3 m(vec2 q){return vec3(0.);}
 void main(){vec2 p=v*r/s;float k=1.-u;
  p+=k*.34*(vec2(n(p*2.6+3.),n(p*2.6+9.))-.5)*(1.+u*2.);p+=k*.12*(vec2(n(p*9.),n(p*9.+5.))-.5);p/=mix(.42,1.,u);float w=k*1.5;p=mat2(cos(w),-sin(w),sin(w),cos(w))*p;
  vec2 q=vec2(p.x/.75,-p.y)*.5+.5;vec3 o=vec3(.043);
  if(q.x>.002&&q.x<.998&&q.y>.002&&q.y<.998){vec2 e=q*.5;float A=texture2D(t,e+vec2(.5,.5)).r;
   vec2 d=vec2(texture2D(t,e).r,texture2D(t,e+vec2(.5,0.)).r)*6.-3.;d*=1.+k*.8;float ao=texture2D(t,e+vec2(0.,.5)).r;
   vec3 N=normalize(vec3(-d,1.3)),L=normalize(vec3(l-p*vec2(1.,-1.)*.32,.62));float f=dot(N,L)*.5+.5,sp=pow(max(0.,dot(N,normalize(L+vec3(0,0,1)))),26.);
   float b=(.045+.93*pow(f,1.75))*ao+sp*.10*ao;b*=.93+.07*n(q*620.);vec3 col=mix(vec3(.93,.95,1.),vec3(1.,.985,.955),f)*b;float a=smoothstep(.12,.2,A);o=mix(o,col,a);}
  float vg=dot(v,v);gl_FragColor=vec4(o*(1.-.10*vg),1.);}`));
 g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS)){console.error(g.getProgramInfoLog(P));return}g.useProgram(P);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const al=g.getAttribLocation(P,'a');g.enableVertexAttribArray(al);g.vertexAttribPointer(al,2,g.FLOAT,false,0,0);
 const U=n=>g.getUniformLocation(P,n),im=new Image;let on=true,run=0,u=calm?1:0,b=0,tx=null,ty=0,x=-.55,y=-.62;
 const size=()=>{const d=Math.min(2,devicePixelRatio||1),W=Math.round(c.clientWidth*d),H=Math.round(c.clientHeight*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H;g.viewport(0,0,W,H)}g.uniform2f(U('r'),W/2,H/2);const tw=$('.tile').offsetWidth*d;g.uniform1f(U('s'),tw/.70*.86)};
 const fr=t=>{run=0;if(!on)return;const dt=Math.min(.05,(t-b)/1000||0);b=t;u=Math.min(1,u+dt/1.7);const a=t/3800,gx=tx===null?-.35+.75*Math.sin(a):tx,gy=tx===null?-.62+.25*Math.cos(a*.8):ty;x+=(gx-x)*Math.min(1,dt*4);y+=(gy-y)*Math.min(1,dt*4);size();g.uniform2f(U('l'),x,y);g.uniform1f(U('u'),1-Math.pow(1-u,3.2));g.drawArrays(g.TRIANGLES,0,3);if(!calm)go()};
 const go=()=>{if(!run)run=requestAnimationFrame(fr)};
 im.onload=()=>{g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);for(const[k,q]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,q);new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on){b=performance.now();go()}}).observe(c);go()};im.src='img/paper.webp';
 const mv=e=>{tx=cl(e.clientX/innerWidth*2-1,-1,1)*1.1;ty=cl(e.clientY/innerHeight*2-1,-1,1)*1.1};$('.hero').addEventListener('pointermove',mv);$('.hero').addEventListener('pointerleave',()=>tx=null);$('.hero').addEventListener('pointercancel',()=>tx=null)})();

/* конверт: роза раскрывается, нить уходит, письмо поднимается */
const env=$('#env'),rose=$('#rose'),sheet=$('#sheet'),btn=$('#open');let opened=false;
const off=(el,p)=>{let x=0,y=0;while(el&&el!==p){x+=el.offsetLeft;y+=el.offsetTop;el=el.offsetParent}return[x,y]};
function seat(){const p=$('.post');if(!opened){const[x,y]=off(btn,p),w=btn.offsetWidth,h=btn.offsetHeight,s=w*.62;rose.style.setProperty('--rs',s+'px');rose.style.transform=`translate(${x+w/2-s/2}px,${y+h*.57-s/2}px)`}
 else{const[x,y]=off(sheet,p),s=rose.offsetWidth;rose.style.transform=`translate(${x+sheet.offsetWidth/2-s/2}px,${y-s*.70}px)`}BUS.placed=true}
const wait=t=>new Promise(r=>setTimeout(r,t));
async function openMail(){if(opened)return;btn.setAttribute('aria-expanded','true');btn.disabled=true;$('#cue').style.opacity=0;BUS.bloom=1;await wait(650);
 env.classList.add('open');const from=rose.style.transform;await wait(1750);
 const slip=$('.slip').getBoundingClientRect(),r=sheet.getBoundingClientRect();opened=true;sheet.classList.add('up');seat();
 const o={duration:950,easing:'cubic-bezier(.3,.7,.15,1)'};rose.animate([{transform:from},{transform:rose.style.transform}],o);
 env.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(90px)'}],{duration:700,easing:'ease-in'}).finished.then(()=>env.classList.add('gone'));
 sheet.animate([{transform:`translate(${slip.left+slip.width/2-r.left-r.width/2}px,${slip.top+slip.height/2-r.top-r.height/2}px) scale(${slip.width/r.width},${slip.height/r.height})`},{transform:'none'}],o);
 [...sheet.children].forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:650,delay:520+i*170,easing:'ease-out',fill:'backwards'}));
 sheet.tabIndex=-1;sheet.focus({preventScroll:true})}
btn.addEventListener('click',openMail);

/* лифт: стрелка этажей и ночная улица под гирляндами */
const dial=$('#dial');{let s='<path d="M30 160A130 130 0 0 1 290 160"/><path d="M52 160A108 108 0 0 1 268 160" opacity=".4"/>';for(let i=0;i<8;i++){const a=Math.PI*(1-(i+.5)/8),x=160+Math.cos(a)*148,y=160-Math.sin(a)*148;s+=`<text x="${x}" y="${y+7}">${i+1}</text><line x1="${160+Math.cos(a)*130}" y1="${160-Math.sin(a)*130}" x2="${160+Math.cos(a)*116}" y2="${160-Math.sin(a)*116}"/>`}dial.innerHTML=s+'<g id="hand"><path d="M160 160L157 78L160 48L163 78Z" style="fill:#f3f1ec"/><circle cx="160" cy="160" r="7" style="fill:#f3f1ec"/></g>'}
const city=$('#city'),cx=city.getContext('2d'),R=(s=>()=>(s=Math.imul(s,48271)%2147483647,(s&65535)/65535))(77);
const far=Array.from({length:46},(_,i)=>({x:i/46*1.1-.05+R()*.02,w:.022+R()*.03,h:.05+R()*.13+(R()>.9?.12:0),k:R()})),stars=Array.from({length:120},()=>[R(),R(),R()]),win=Array.from({length:2400},()=>R()),lamps=Array.from({length:9},(_,i)=>({y:.30+i*.30,z:.35+(i%3)*.32,s:R()}));
let up=0;
function drawCity(p){const d=Math.min(2,devicePixelRatio||1),W=city.clientWidth,H=city.clientHeight;if(!W)return;if(city.width!==Math.round(W*d)||city.height!==Math.round(H*d)){city.width=Math.round(W*d);city.height=Math.round(H*d)}cx.setTransform(d,0,0,d,0,0);
 const e=p,sky=cx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#050505');sky.addColorStop(1,`rgb(${20+22*e},${19+20*e},${19+19*e})`);cx.fillStyle=sky;cx.fillRect(0,0,W,H);
 cx.fillStyle='#fff';for(const[a,b,c]of stars){cx.globalAlpha=(.15+.6*c)*ss(.55,1,e);cx.fillRect(a*W,b*H*.8,c>.8?2:1.2,c>.8?2:1.2)}cx.globalAlpha=1;
 /* дальние крыши выезжают снизу, когда лифт выше домов */
 const base=H*(1.38-.42*ss(.45,1,e));for(const b of far){const x=b.x*W,w=b.w*Math.max(W,700),h=b.h*H,t=base-h;cx.fillStyle=`rgb(${24+b.k*16},${23+b.k*15},${22+b.k*15})`;cx.fillRect(x,t,w,H);if(b.k>.6){cx.beginPath();cx.moveTo(x,t);cx.lineTo(x+w/2,t-w*.7);cx.lineTo(x+w,t);cx.fill()}
  cx.fillStyle='#e9e4d8';for(let i=0;i<w/6-1;i++)for(let j=0;j<h/8+4;j++){const v=win[(i*31+j*97+Math.floor(b.k*900))%2400];if(v>.7){cx.globalAlpha=(v-.6)*1.8;cx.fillRect(x+3+i*6,t+5+j*8,2,3)}}cx.globalAlpha=1}
 /* стены улицы в перспективе уходят вниз */
 const fl=H*.30,off=e*fl*9.2,vy=H*.55;for(const s of[-1,1]){const X=q=>s<0?q:W-q,ed=W<700?W*.30:W*.26,top=vy-fl*7.5+off;
  const Yt=(y,q)=>vy+(y-vy)*(1-q*.52);cx.fillStyle=s<0?'#171615':'#121110';cx.beginPath();cx.moveTo(X(0),Yt(top,0));cx.lineTo(X(ed),Yt(top,1));cx.lineTo(X(ed),H*1.2);cx.lineTo(X(0),H*1.2);cx.fill();
  cx.strokeStyle='#4a4641';cx.lineWidth=1;for(let f=0;f<14;f++){const y=top+f*fl*.62;if(Yt(y,0)>H+200&&Yt(y,1)>H+200)break;cx.beginPath();cx.moveTo(X(0),Yt(y,0));cx.lineTo(X(ed),Yt(y,1));cx.globalAlpha=f?.5:1;cx.stroke();cx.globalAlpha=1;
   for(let c=0;c<4;c++){const a=.05+c*.24,b=a+.13,y1=y+fl*.16,y2=y+fl*.5,v=win[(f*7+c*13+(s>0?400:0))%2400];cx.beginPath();cx.moveTo(X(a*ed),Yt(y1,a));cx.lineTo(X(b*ed),Yt(y1,b));cx.lineTo(X(b*ed),Yt(y2,b));cx.lineTo(X(a*ed),Yt(y2,a));cx.closePath();if(v>.42){const g=cx.createLinearGradient(0,Yt(y1,a),0,Yt(y2,a));g.addColorStop(0,`rgba(240,230,208,${.10+v*.3})`);g.addColorStop(1,`rgba(250,242,224,${.25+v*.62})`);cx.fillStyle=g}else cx.fillStyle='#0a0a0a';cx.fill();
    /* переплёт и подоконник */cx.strokeStyle='#0d0c0c';cx.lineWidth=2;const mx=(a+b)/2,y3=y1+(y2-y1)*.34;cx.beginPath();cx.moveTo(X(mx*ed),Yt(y1,mx));cx.lineTo(X(mx*ed),Yt(y2,mx));cx.moveTo(X(a*ed),Yt(y3,a));cx.lineTo(X(b*ed),Yt(y3,b));cx.stroke();cx.strokeStyle='#5a554d';cx.lineWidth=2.4;cx.beginPath();cx.moveTo(X((a-.015)*ed),Yt(y2+3,a));cx.lineTo(X((b+.015)*ed),Yt(y2+3,b));cx.stroke();cx.strokeStyle='#4a4641';cx.lineWidth=1}}}
 /* свет улицы снизу */{const g=cx.createRadialGradient(W/2,H*(1.02+e*1.3),0,W/2,H*(1.02+e*1.3),H*.75);g.addColorStop(0,`rgba(255,240,214,${.42*(1-ss(.1,.75,e))})`);g.addColorStop(1,'rgba(255,240,214,0)');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 /* гирлянды над улицей */
 for(let i=0;i<9;i++){const z=1-i/9*.62,y=vy+((i*4%9)*.25-1.62)*H+off*(.62+.34*z);if(y>H*1.25||y<-H*.4)continue;const x0=W*(.5-.5*z)-4,x1=W-x0,sag=H*.10*z,n=Math.round((x1-x0)/(9*z+5));for(let k=0;k<=n;k++){const t=k/n,x=x0+(x1-x0)*t,yy=y+sag*4*t*(1-t),r=(1.1+z*1.3)*(.8+.4*win[(k*17+i*51)%2400]),tw=.72+.28*Math.sin(k*2.3+i+e*40);cx.fillStyle=`rgba(255,246,226,${.10*tw})`;cx.beginPath();cx.arc(x,yy,r*4.2,0,7);cx.fill();cx.fillStyle=`rgba(255,250,238,${.95*tw})`;cx.beginPath();cx.arc(x,yy,r,0,7);cx.fill()}}
 const top=cx.createLinearGradient(0,0,0,H*.42);top.addColorStop(0,'rgba(5,5,5,.9)');top.addColorStop(.6,'rgba(5,5,5,.72)');top.addColorStop(1,'rgba(5,5,5,0)');cx.fillStyle=top;cx.fillRect(0,0,W,H*.42)
}

/* часы */
const clock=$('#clock'),hours=[15,16,17,22];{let s='';for(let i=0;i<60;i++){const a=i*6,b=i%5?4:12;s+=`<line x1="0" y1="${-104}" x2="0" y2="${-104+b}" transform="rotate(${a})" stroke-width="${i%5?.6:1.4}"/>`}clock.innerHTML=s+'<path class="arc" id="arc"/><line id="hh" y2="-56" y1="12" stroke-width="3.4"/><line id="mh" y2="-88" y1="16" stroke-width="1.5"/><circle r="3.6" style="fill:currentColor"/>'}
function setClock(h){$('#hh').setAttribute('transform',`rotate(${h*30})`);$('#mh').setAttribute('transform',`rotate(${h%1*360})`);const a=15*30,b=h*30,P=d=>[Math.sin(d*Math.PI/180)*96,-Math.cos(d*Math.PI/180)*96];$('#arc').setAttribute('d',b-a<.5?'':`M${P(a)}A96 96 0 ${b-a>180?1:0} 1 ${P(b)}`)}
let cur=-1;

/* шёлк: складки текут сами, новый цвет проходит волной */
const silk=$('#silk'),looks=$$('.looks li'),sw=$$('#swatch button');let look=-1,dye=()=>{};
(()=>{const c=$('#cloth'),g=!calm&&c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'}),C=[[.085,.082,.08],[.40,.415,.17],[.83,.675,.61],[.52,.635,.83]];if(!g){dye=i=>c.style.background=`rgb(${C[i].map(v=>v*255|0)})`;return}
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o},P=g.createProgram();
 g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
 g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;uniform vec2 r;uniform float t,m;uniform vec3 A,B;
 float H(vec2 p){float k=sin(p.y*.9+t*.21)*1.1+sin(p.y*2.1-t*.17+1.7)*.38+sin(p.x*.8+t*.11)*.5,x=p.x*2.3+p.y*.9+k;
  float h=sin(x)*.55+.27*sin(x*2.1+p.y*1.3+t*.23+sin(p.y*1.7))+.13*sin(x*4.2-p.y*2.2+1.3*sin(x*.9+t*.2));return h+.05*sin(x*8.5+p.y*3.+2.*sin(p.y*2.3+x));}
 float n(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
 void main(){vec2 p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y)*1.32;vec2 e=vec2(.006,0.);float h=H(p);vec2 d=vec2(H(p+e)-h,H(p+e.yx)-h)/e.x;
  vec3 N=normalize(vec3(-d*mix(.42,.30,smoothstep(.05,.3,dot(B,vec3(.3,.6,.1)))),1.)),L=normalize(vec3(-.55,.65,.75)),V=vec3(0.,0.,1.);float f=clamp(dot(N,L),0.,1.);vec3 T=normalize(cross(N,vec3(.35,1.,0.)));float a=dot(T,normalize(L+V)),s=pow(max(0.,1.-a*a),46.)*smoothstep(.1,.8,f);
  float w=p.x*.55+p.y*.8+h*.38,q=smoothstep(-.10,.10,mix(-2.2,2.2,m)-w);vec3 c=mix(A,B,q);float lum=dot(c,vec3(.3,.6,.1));
  float lt=smoothstep(.05,.3,lum);vec3 o=c*mix(.34+.86*f,.60+.50*f,lt)+mix(vec3(.21),c*.10+.09,lt)*s+vec3(.05)*f*(1.-lt);o*=mix(.80,.90,lt)+mix(.26,.13,lt)*smoothstep(-.9,.5,h);o+=c*c*lt*.05;
  o+=.16*exp(-pow((mix(-2.2,2.2,m)-w)*7.,2.))*step(.001,m)*step(m,.999);gl_FragColor=vec4(o+(n(gl_FragCoord.xy)-.5)*.018,1.);}`));
 g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS)){console.error(g.getProgramInfoLog(P));return}g.useProgram(P);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const al=g.getAttribLocation(P,'a');g.enableVertexAttribArray(al);g.vertexAttribPointer(al,2,g.FLOAT,false,0,0);
 const U=n=>g.getUniformLocation(P,n),u={r:U('r'),t:U('t'),m:U('m'),A:U('A'),B:U('B')};let from=C[0],to=C[0],m=1,on=false,run=0,b=0,T=0;
 dye=i=>{from=m>.5?to:from;to=C[i];m=0};
 const fr=t=>{run=0;if(!on)return;const dt=Math.min(.05,(t-b)/1000||0);b=t;T+=dt;m=Math.min(1,m+dt/1.5);const d=Math.min(1.5,devicePixelRatio||1),W=Math.round(c.clientWidth*d),H=Math.round(c.clientHeight*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H;g.viewport(0,0,W,H)}
  g.uniform2f(u.r,W,H);g.uniform1f(u.t,T);g.uniform1f(u.m,m>=1?1:m*m*(3-2*m));g.uniform3fv(u.A,from);g.uniform3fv(u.B,to);g.drawArrays(g.TRIANGLES,0,3);go()};const go=()=>{if(!run)run=requestAnimationFrame(fr)};
 new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;if(on){b=performance.now();go()}},{rootMargin:'60px'}).observe(c)})();
function wear(i){if(i===look)return;look=i;dye(i);looks.forEach((l,k)=>{l.classList.toggle('on',k===i);const w=l.querySelector('[data-ink]');w.classList.remove('w');if(k===i){void w.offsetWidth;w.classList.add('w')}});sw.forEach((s,k)=>k===i?s.setAttribute('aria-current','true'):s.removeAttribute('aria-current'))}
sw.forEach((s,i)=>s.addEventListener('click',()=>{const r=silk.getBoundingClientRect();scrollTo({top:r.top+scrollY+(r.height-innerHeight)*(i+.5)/4,behavior:'smooth'})}));

/* прокрутка */
const lift=$('.lift'),time=$('.time'),end=$('#rose2'),tag=$('#tag');
function scroll(){const H=innerHeight;if(calm){drawCity(1);$('#hand').setAttribute('transform','rotate(78.75 160 160)');setClock(22);BUS.end=1;return}
 const a=lift.getBoundingClientRect();if(a.top<H&&a.bottom>0){const p=cl(-a.top/(a.height-H)),q=ss(.02,.72,p);drawCity(q);$('#hand').setAttribute('transform',`rotate(${-78.75+157.5*q} 160 160)`);const on=q>.93;if(on!==$('#roof').classList.contains('up')){$('#roof').classList.toggle('up',on);if(on)$('#roof [data-ink]').classList.add('w')}}
 const t=time.getBoundingClientRect();if(t.top<H&&t.bottom>0){const p=cl(-t.top/(t.height-H))*3.5-.25,i=cl(Math.floor(p),0,2),h=hours[i]+(hours[i+1]-hours[i])*ss(.28,.8,p-i);setClock(h);const n=p<.55?0:p<1.55?1:p<2.6?2:3;if(n!==cur){cur=n;$$('#steps li').forEach((l,k)=>{l.classList.toggle('on',k===n);const w=l.querySelector('.tm');w.classList.remove('w');if(k===n){void w.offsetWidth;w.classList.add('w')}})}}
 const k=silk.getBoundingClientRect();if(k.top<H&&k.bottom>0)wear(cl(Math.floor(-k.top/(k.height-H)*4),0,3));
 const r=end.getBoundingClientRect();BUS.end=cl((H*1.02-r.top)/(H*.95))}
let q=0;const ask=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;scroll()})};

/* бирка качается на нити от прокрутки */
if(!calm){let an=5,v=0,sy=scrollY,b=0,run=0;const f=t=>{run=0;const dt=Math.min(.04,(t-b)/1000||.016);b=t;v+=(-an*26-v*1.15)*dt;an+=v*dt;tag.style.transform=`rotate(${an.toFixed(3)}deg)`;if(vis&&(Math.abs(an)>.03||Math.abs(v)>.05))run=requestAnimationFrame(f)};let vis=false;const go=()=>{if(!run&&vis){b=performance.now();run=requestAnimationFrame(f)}};
 new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis){v+=34;go()}}).observe(tag);addEventListener('scroll',()=>{const d=scrollY-sy;sy=scrollY;if(vis){v=cl(v+d*.10,-70,70);go()}},{passive:true});tag.addEventListener('pointerenter',()=>{v+=26;go()})}
const card=$('#card');tag.addEventListener('click',()=>{if(card.classList.contains('up'))return card.scrollIntoView({behavior:'smooth'});card.classList.add('up');tag.setAttribute('aria-expanded','true');if(!calm)card.animate([{clipPath:'inset(0 0 100% 0)',transform:'translateY(-40px)'},{clipPath:'inset(0)',transform:'none'}],{duration:900,easing:'cubic-bezier(.3,.7,.15,1)'});card.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})});

/* анкета */
const form=$('#form'),msg=$('#msg'),ok=$('#ok'),el=form.elements;let busy=false;const pick=n=>form.querySelector(`[name="${n}"]:checked`)?.value||'',norm=s=>s.trim().replace(/\s+/g,' ');
$('#draft').hidden=!!CONFIG.api;const state=()=>{form.querySelector('.yes').hidden=pick('attendance')==='Не смогу'};form.addEventListener('change',state);form.addEventListener('input',()=>msg.textContent='');
const fail=(t,f)=>{msg.textContent=t;f&&f.focus()};
form.addEventListener('submit',async e=>{e.preventDefault();if(busy||el.website.value)return;msg.textContent='';const guest=norm(el.guest.value),att=pick('attendance'),yes=att==='Буду';
 if(guest.split(' ').length<2)return fail('Напишите имя и фамилию.',el.guest);if(!att)return fail('Отметьте, сможете ли вы прийти.',form.querySelector('[name=attendance]'));if(yes&&!pick('hot'))return fail('Выберите горячее: мясо или рыба.',form.querySelector('[name=hot]'));if(!el.consent.checked)return fail('Нужно согласие на обработку данных.',el.consent);
 const answers=[['Имя и фамилия',guest],['Будете на свадьбе?',att],['Предпочтение по горячему',yes?pick('hot'):''],['Предпочтения по алкоголю',yes?[...form.querySelectorAll('[name=drink]:checked')].map(d=>d.value).join(', '):''],['Особенности питания',yes?el.diet.value.trim():'']];
 if(!CONFIG.api)return done('Предпросмотр','Ответ не сохранён: таблица ещё не подключена.');
 const b=form.querySelector('[type=submit]');busy=true;b.disabled=true;b.textContent='Сохраняем…';const c=new AbortController(),t=setTimeout(()=>c.abort(),45000);
 try{const r=await fetch(CONFIG.api+'/rsvp',{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},signal:c.signal,body:JSON.stringify({answers,consent:true,_hp:''})}),j=await r.json();if(!r.ok||!j.ok||j.sheet_saved!==true)throw 0;done('Спасибо за ответ!',yes?'Обнимаем и с нетерпением ждём встречи!':'Если планы изменятся, заполните анкету ещё раз с тем же именем.')}
 catch(x){fail('Ответ не сохранился. Всё осталось в анкете, попробуйте отправить ещё раз.')}finally{clearTimeout(t);busy=false;b.disabled=false;b.textContent='Отправить ответ'}});
function done(h,p){$('#ok-h').textContent=h;$('#ok-p').textContent=p;form.hidden=true;ok.hidden=false;ok.focus({preventScroll:true});card.scrollIntoView({block:'start'})}
const back=()=>{ok.hidden=true;form.hidden=false;msg.textContent='';el.guest.focus({preventScroll:true});card.scrollIntoView({block:'start'})};$('#edit').addEventListener('click',back);$('#next').addEventListener('click',()=>{form.reset();state();back()});

const lay=()=>{if(!calm)seat();ask()};addEventListener('scroll',ask,{passive:true});addEventListener('resize',lay);state();lay();document.fonts&&document.fonts.ready.then(lay);
})();
