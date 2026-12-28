(()=>{'use strict';
/* ---- настройки пары ---- */
const CONFIG=window.INVITE_CONFIG||{
 api:'https://109-68-213-160.sslip.io/api/kab/inv/dmitriy-kseniya-p4w8',
 // организатор: имя, телефон вида +79991234567, имя в Telegram без @. Пустые поля на сайте не показываются
 org:{name:'',phone:'+7 987 609-49-67',tg:'NavsegdaOrg'}
};
const $=s=>document.querySelector(s),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches||/[?&]calm/.test(location.search);
const cl=x=>Math.max(0,Math.min(1,x));

/* календарь */
const heart='<svg viewBox="0 0 76 70" aria-hidden="true"><defs><filter id="graf" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" result="d"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -4.2 3.1" result="g"/><feComposite in="d" in2="g" operator="in"/></filter></defs><g filter="url(#graf)"><path class="p" id="heart" pathLength="1" stroke-width="2.9" d="M37 18C31 3 8 1 5 21c-3 19 18 32 33 45C54 53 74 39 71 20 68 2 45 3 38 20c-5-14-26-19-32 0-5 18 14 32 31 47 13-12 36-26 35-46C70 5 48 0 40 15"/></g><g class="pencil" id="pencil"><path fill="#efd9ae" d="M0 0l3.400-13 9.200 3.800z"/><path fill="#7d1a21" d="M0 0l1.200-4.600 3.200 1.300z"/><path fill="#8d1922" d="M3.400-13l23-56 9.200 3.800-23 56z"/><path fill="#b33a42" d="M6.500-11.700l23-56 2.600 1-23 56z"/><path fill="#d8d3c2" d="M26.400-69l2.300-5.600 9.200 3.800-2.300 5.600z"/></g></svg>';
function month(el,start,len,mark){el.innerHTML=['пн','вт','ср','чт','пт','сб','вс'].map(d=>`<span class="wd">${d}</span>`).join('')+'<span></span>'.repeat(start)+Array.from({length:len},(_,i)=>i+1===mark?`<span class="big" aria-label="14 июня, день свадьбы">${i+1}${heart}</span>`:`<span>${i+1}</span>`).join('')}
month($('#grid'),1,30,14);month($('#grid-may'),5,31,0);
const now=new Date(),left=Math.max(0,Math.round((Date.UTC(2027,5,14)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/864e5)),a=left%10,b=left%100;
$('#days').textContent=left||'Сегодня';$('#days-w').textContent=left?(a===1&&b!==11?'день':a>1&&a<5&&(b<12||b>14)?'дня':'дней')+' до свадьбы':'наш день';
$('#ics').addEventListener('click',()=>{const t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NAVSEGDA//Wedding//RU','BEGIN:VEVENT','UID:dmitriy-kseniya-20270614@navseg-da.agency','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:20270614T120000Z','DTEND:20270614T200000Z','SUMMARY:Свадьба Дмитрия и Ксении','LOCATION:Веранда «Мыс»\\, комплекс «Солнечный берег»\\, городской округ Мытищи','END:VEVENT','END:VCALENDAR'].join('\r\n'),u=URL.createObjectURL(new Blob([t],{type:'text/calendar;charset=utf-8'})),l=document.createElement('a');l.href=u;l.download='dmitriy-kseniya-14-06-2027.ics';l.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});

/* фото проявляется, как полароид: из светлой дымки */
(()=>{const box=$('#print'),c=$('#dev'),im=box.querySelector('img');if(calm){c.remove();return}
 const g=c.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g){c.remove();return}
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o},P=g.createProgram();
 g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
 g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D t;uniform float p,z;uniform vec4 f;
 float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n(vec2 q){vec2 i=floor(q),u=fract(q);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
 void main(){vec3 c=texture2D(t,vec2(f.x+v.x*f.z,f.y+(1.-v.y)*f.w)).rgb;float l=dot(c,vec3(.3,.6,.1)),m=n(v*vec2(2.,3.)+3.)*.7+n(v*7.)*.3;
 float k=smoothstep(0.,1.,p*1.7-.7*m),q=smoothstep(0.,1.,p*1.9-.45*l-.45*m);vec3 veil=mix(vec3(.80,.79,.75),vec3(.90,.89,.86),v.y*.6+m*.4);
 vec3 soft=mix(vec3(.80,.79,.76),c,.45);gl_FragColor=vec4(mix(veil,mix(soft,c,q),k),1.);}`));
 g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS)){c.remove();return}g.useProgram(P);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'a');g.vertexAttribPointer(g.getAttribLocation(P,'a'),2,g.FLOAT,false,0,0);
 const U=n=>g.getUniformLocation(P,n);let run=0;
 const play=()=>{const my=++run,d=Math.min(2,devicePixelRatio||1),W=c.width=Math.round(c.clientWidth*d),H=c.height=Math.round(c.clientHeight*d);g.viewport(0,0,W,H);c.style.transition='none';c.style.opacity=1;
  const s=Math.max(W/im.naturalWidth,H/im.naturalHeight),fw=W/s/im.naturalWidth,fh=H/s/im.naturalHeight;g.uniform4f(U('f'),(1-fw)*.5,(1-fh)*.38,fw,fh);
  let p=0,b=performance.now();const z0=b;const fr=t=>{if(my!==run)return;p=Math.min(1,p+Math.min(.4,Math.max(0,(t-b)/1000))/3.4);b=t;g.uniform1f(U('p'),p);g.uniform1f(U('z'),(t-z0)/1000);g.drawArrays(g.TRIANGLES,0,3);if(p<1)requestAnimationFrame(fr);else{c.style.transition='opacity .4s';c.style.opacity=0}};requestAnimationFrame(fr)};
 const go=()=>{g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);play();box.addEventListener('click',play)};
 im.decode().then(go).catch(()=>c.remove());
 if(matchMedia('(hover:hover)').matches){box.addEventListener('pointermove',e=>{const r=box.getBoundingClientRect();box.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*9+'deg');box.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*7+'deg')});box.addEventListener('pointerleave',()=>{box.style.setProperty('--ry','0deg');box.style.setProperty('--rx','0deg')})}
})();

/* карандаш обводит дату */
let drew=false;function pencil(){if(drew)return;drew=true;const h=$('#heart'),k=$('#pencil'),L=h.getTotalLength(),T=2300;let e=0,b=performance.now();const fr=t=>{e+=Math.min(300,Math.max(0,t-b));b=t;const u=Math.min(1,e/T),v=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,p=h.getPointAtLength(L*v);h.style.strokeDashoffset=1-v;const out=cl((e-T-150)/600);k.setAttribute('transform',`translate(${p.x+out*46} ${p.y-out*26}) rotate(${Math.sin(e/90)*3*(1-out)+out*16})`);k.style.opacity=Math.min(1,e/180)*(1-out);if(e<T+800)requestAnimationFrame(fr);else cal.classList.add('drawn')};requestAnimationFrame(fr)}

/* мазки кистью */
const N=(s=>{const r=new Float32Array(4096);for(let i=0;i<4096;i++)r[i]=((s=Math.imul(s,48271)%2147483647)&65535)/65535;return(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(m,n)=>r[(m*57+n*131)&4095];return(q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b}})(71);
const sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
function stroke(c,n){const d=Math.min(2,devicePixelRatio||1),W=Math.min(1200,Math.round(c.clientWidth*d)),H=Math.round(W/2.5);if(!W)return null;const o=document.createElement('canvas');o.width=c.width=W;o.height=c.height=H;const x=o.getContext('2d'),I=x.createImageData(W,H),D=I.data,[R,G,B]=c.dataset.c.split(',').map(Number),Z=n*17.3,hh=new Float32Array(W*H),aa=new Float32Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const s=i/W,v=(j/H-.5)*2,cen=.16*Math.sin(s*3.3+n*1.7)-.05,hw=.56+.13*Math.sin(s*2.6+n)+.05*N(s*9,Z),u=(v-cen)/hw,q=u+.05*Math.sin(s*5+n);
  if(Math.abs(u)>1.3)continue;
  const wob=.03*N(s*22,q*5+Z),b=N(q*6+50+wob*8,s*1.6+Z)*.52+N(q*17+90,s*2.4+Z)*.3+N(q*44+9,s*5+Z)*.18,dry=sm(.6,1.02,s)*.72,
   a0=.05+.1*u*u+.03*N(q*6+20,Z),a1=.9-.2*u*u+.09*N(q*9+70,Z+5),edge=(1-.28*sm(.62,1,s))*(1.04-.13*N(s*7,Z+(u>0?3:9))-.05*N(s*26,Z+(u>0?5:1)));
  let a=sm(a0-.008,a0+.008,s)*(1-sm(a1-.02,a1+.03,s))*(1-sm(edge-.03,edge+.015,Math.abs(u)));a*=sm(dry-.06,dry+.06,b+.1*(1-Math.abs(u)));
  const k=j*W+i;aa[k]=a;hh[k]=b*1.5+.75*Math.exp(-Math.pow((Math.abs(u)-edge+.1)/.075,2))+.8*Math.exp(-Math.pow((s-a0-.035)/.03,2))+.22*N(s*9,q*4+Z)}
 const sc=H*.03;for(let j=2;j<H-2;j++)for(let i=2;i<W-2;i++){const k=j*W+i,a=aa[k];if(a<.004)continue;const dx=(hh[k+2]-hh[k-2])*sc*.5,dy=(hh[k+2*W]-hh[k-2*W])*sc*.5,l=1/Math.hypot(dx,dy,1),df=(dx*.4+dy*.8+.62)*l,sp=Math.pow(Math.max(0,(dx*.3+dy*.5+.81)*l),34),m=(R+G+B>450?.7:.55)+(R+G+B>450?.52:.72)*Math.max(0,df),p=k*4;D[p]=R*m+sp*74;D[p+1]=G*m+sp*72;D[p+2]=B*m+sp*70;D[p+3]=a*255}
 x.putImageData(I,0,0);return o}
const paints=[...document.querySelectorAll('#paints canvas')].map((c,n)=>({c,n,o:null,t:calm?1:0}));
function brush(m){if(!m.o)return;const x=m.c.getContext('2d'),{width:W,height:H}=m.o,K=Math.round(H/4);x.clearRect(0,0,W,H);if(m.t>=1){x.drawImage(m.o,0,0);return}for(let i=0;i<K;i++){const y=Math.floor(i*H/K),h=Math.ceil(H/K)+1,w=W*(m.t*1.16-.16*N(i*13/K,m.n*5)-.03*N(i*40/K,3)+.03*m.t);if(w>1)x.drawImage(m.o,0,y,w,h,0,y,w,h)}}
function paint(m,wait){setTimeout(()=>{m.o=stroke(m.c,m.n);let b=performance.now(),e=0;const fr=t=>{e+=Math.min(300,Math.max(0,t-b));b=t;const u=Math.min(1,e/950);m.t=1-Math.pow(1-u,2.2);brush(m);if(u<1)requestAnimationFrame(fr)};requestAnimationFrame(fr)},wait)}
if(calm)paints.forEach(m=>{m.o=stroke(m.c,m.n);brush(m)});

/* появление по мере прокрутки */
const seen=(els,f,m='0px 0px -22% 0px')=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);f(e.target)}}),{rootMargin:m});els.forEach(e=>io.observe(e))};
if(!calm){seen(document.querySelectorAll('h2:not(#lh),.end-big'),e=>e.classList.add('in'),'0px 0px -12% 0px');seen(paints.map(m=>m.c),e=>{const m=paints.find(p=>p.c===e);paint(m,innerWidth>=900?m.n*420:60)})}

/* движение по прокрутке */
const cal=$('#cal'),place=$('.place'),gate=$('.gate'),etch=$('#etch'),route=$('#route'),steps=[...document.querySelectorAll('#steps li')],ink=$('.ink'),mail=$('.mail'),wax=$('#wax'),card=$('#card');
let way=null;
function layout(){const w=route.clientWidth,h=route.clientHeight,pts=[[w/2,0],...steps.map(s=>{const p=s.querySelector('.pt');return[p.offsetLeft+11,s.offsetTop+p.offsetTop+11]}),[w/2,h]];
 let d=`M${pts[0]}`;for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[x,y]=pts[i],m=(y-b)*.66;d+=`C${a} ${b+m} ${x} ${y-m} ${x} ${y}`}
 document.querySelectorAll('.way>path').forEach(p=>p.setAttribute('d',d));const L=ink.getTotalLength(),lut=[];for(let i=0;i<=240;i++){const p=ink.getPointAtLength(L*i/240);lut.push([p.x,p.y])}ink.style.strokeDasharray=L;way={L,lut,h,ys:pts.slice(1,-1).map(p=>p[1])};move()}
function move(){if(!way)return;const y=calm?way.h:innerHeight*.6-route.getBoundingClientRect().top,Y=Math.max(0,Math.min(way.h,y));let i=0;while(i<239&&way.lut[i+1][1]<Y)i++;const[a,b]=way.lut[i],[c,d]=way.lut[i+1],f=d>b?cl((Y-b)/(d-b)):0;ink.style.strokeDashoffset=way.L*(1-(i+f)/240);
 mail.setAttribute('transform',`translate(${a+(c-a)*f} ${Y}) rotate(${Math.max(-16,Math.min(16,(c-a)*1.5))})`);mail.style.opacity=calm?0:1;steps.forEach((s,k)=>s.classList.toggle('on',Y>=way.ys[k]-4))}
/* календарь дошёл до середины экрана: страница перелистывается сама, один раз */
let flipped=false;function flip(){flipped=true;const m=cal.querySelector('.may');cal.classList.add('flip');let done=0;const end=()=>{if(done)return;done=1;m.style.visibility='hidden';pencil()};m.addEventListener('animationend',e=>{if(e.target===m&&!e.pseudoElement)end()});setTimeout(end,2600)}
function scroll(){const H=innerHeight;move();
 const r1=place.getBoundingClientRect(),r2=$('#rsvp').getBoundingClientRect(),r3=gate.getBoundingClientRect(),r4=etch.getBoundingClientRect();wax.classList.toggle('show',r1.bottom<H*.7&&r2.top>H*.75);
 if(calm){cal.querySelector('.may').style.visibility='hidden';return}
 const r=cal.getBoundingClientRect();if(!flipped&&r.top+r.height/2<=H*.54)flip();
 const q=cl((-r3.top/(r3.height-H)-.04)/.62),o=q*q*(3-2*q);gate.style.setProperty('--o',o.toFixed(4));if(o>.55)gate.classList.add('opened');
 etch.style.setProperty('--e',cl((H*.42-r4.top)/(H*.5)).toFixed(4))}
let q=0;const ask=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;scroll()})};addEventListener('scroll',ask,{passive:true});let w0=innerWidth;
addEventListener('resize',()=>{ask();if(innerWidth!==w0){w0=innerWidth;layout();paints.forEach(m=>{if(m.o){m.o=stroke(m.c,m.n);m.t=1;brush(m)}})}});layout();scroll();if(document.fonts)document.fonts.ready.then(layout);

/* сложенный лист с анкетой */
const cover=$('#unfold');
async function unfold(){if(card.classList.contains('open')||card.classList.contains('opening'))return;cover.setAttribute('aria-expanded','true');
 if(calm){card.classList.add('open');return}
 card.classList.add('opening');const pws=[...card.querySelectorAll('.pw')].filter(p=>!p.hidden),hs=pws.map(p=>p.offsetHeight);pws.forEach(p=>{p.style.height='0px';p.style.visibility='hidden'});
 card.scrollIntoView({block:'start',behavior:'smooth'});
 await cover.animate([{transform:'rotateX(0deg)',filter:'brightness(1)'},{transform:'rotateX(-90deg)',filter:'brightness(.72)'}],{duration:430,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'}).finished;
 card.classList.add('open');
 for(let i=0;i<pws.length;i++){const p=pws[i],n=p.firstElementChild;p.style.visibility='';const o={duration:i?520:560,easing:'cubic-bezier(.15,.6,.3,1)'};p.animate([{height:'0px'},{height:hs[i]+'px'}],{...o,fill:'forwards'});await n.animate([{transform:'rotateX(90deg)',filter:'brightness(.6)'},{transform:'rotateX(0deg)',filter:'brightness(1)'}],o).finished;p.getAnimations().forEach(x=>x.cancel());p.style.height=''}
 card.classList.remove('opening');$('#rh').setAttribute('tabindex','-1');$('#rh').focus({preventScroll:true})}
cover.addEventListener('click',unfold);
/* подсказка «нажмите» играет, только пока лист на экране и закрыт */
if(!calm)new IntersectionObserver(e=>cover.classList.toggle('hint',e[0].isIntersecting),{threshold:.45}).observe(cover);if(calm)unfold();

/* анкета */
const form=$('#form'),msg=$('#msg'),ok=$('#ok'),el=form.elements;let busy=false;
const pick=n=>form.querySelector(`[name="${n}"]:checked`)?.value||'';
if(CONFIG.api)$('#preview-note').hidden=true;
const LAST='dk-mate',norm=s=>s.trim().replace(/\s+/g,' '),low=s=>norm(s).toLowerCase().replace(/ё/g,'е');
let mates={};try{mates=JSON.parse(localStorage.getItem(LAST))||{}}catch(x){}
const keep=()=>{try{localStorage.setItem(LAST,JSON.stringify(mates))}catch(x){}};
const drinks=k=>[...form.querySelectorAll(`[name=drink-${k}]:checked`)].map(d=>d.value);
const state=()=>{const no=pick('attendance')==='Не смогу',two=!no&&pick('pair')==='да';form.querySelectorAll('.yes').forEach(p=>p.hidden=no);$('#mate-f').hidden=$('#mate-p').hidden=!two;for(const k of'gc')$('#other-'+k).hidden=!drinks(k).includes('Другое')};
form.addEventListener('input',()=>msg.textContent='');form.addEventListener('change',state);
const fail=(t,f)=>{msg.textContent=t;f&&f.focus()};
form.addEventListener('submit',async e=>{e.preventDefault();if(busy||el.website.value)return;msg.textContent='';
 const guest=norm(el.guest.value),att=pick('attendance'),yes=att==='Буду',two=yes&&pick('pair')==='да',mate=two?norm(el.mate.value):'',full=s=>s.split(' ').length>1;
 if(!full(guest))return fail('Напишите имя и фамилию.',el.guest);
 if(!att)return fail('Отметьте, сможете ли вы прийти.',form.querySelector('[name=attendance]'));
 if(yes&&!pick('pair'))return fail('Отметьте, придёте ли вы со спутником.',form.querySelector('[name=pair]'));
 if(two&&!full(mate))return fail('Напишите имя и фамилию спутника.',el.mate);
 if(two&&low(mate)===low(guest))return fail('Имя спутника совпадает с вашим.',el.mate);
 if(!el.consent.checked)return fail('Нужно согласие на обработку данных.',el.consent);
 // каждый гость отдельной строкой: так таблица сама считает людей
 const row=(name,go,pair,k)=>[['Имя и фамилия',name],['Будете на свадьбе?',go],['Вместе с',pair],['Предпочтения по алкоголю',k?drinks(k).map(d=>d==='Другое'&&norm(el['other-'+k].value)?'Другое: '+norm(el['other-'+k].value).replace(/,\s*/g,' / '):d).join(', '):''],['Особенности питания',k?el['diet-'+k].value.trim():''],['Трансфер',k?pick('bus'):''],['Комментарий',k==='g'?el.note.value.trim():'']];
 const rows=[row(guest,att,mate,yes?'g':'')],old=mates[low(guest)];
 if(two)rows.push(row(mate,'Буду',guest,'c'));
 if(old&&low(old)!==low(mate))rows.push(row(old,'Не смогу',guest,''));
 const btn=form.querySelector('[type=submit]');
 if(!CONFIG.api)return done('Предпросмотр',`Это предпросмотр: ответ не сохранён. После подключения таблицы здесь появится подтверждение для гостя «${guest}».`);
 busy=true;btn.disabled=true;btn.textContent='Сохраняем…';const c=new AbortController(),t=setTimeout(()=>c.abort(),45000);
 try{for(const answers of rows){const r=await fetch(CONFIG.api+'/rsvp',{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},signal:c.signal,body:JSON.stringify({answers,consent:true,_hp:''})}),j=await r.json();
   if(!r.ok||!j.ok||j.sheet_saved!==true)throw Error('not saved');
   if(answers===rows[0]&&mate&&!old){mates[low(guest)]=mate;keep()}}
  if(mate)mates[low(guest)]=mate;else delete mates[low(guest)];keep();
  done('Спасибо за&nbsp;ваш ответ!',yes?'Обнимаем и с нетерпением ждём встречи!':'Если планы изменятся, просто заполните анкету ещё раз с тем же именем.')}
 catch(x){fail('Ответ не сохранился. Всё осталось в анкете, попробуйте отправить ещё раз.')}
 finally{clearTimeout(t);busy=false;btn.disabled=false;btn.textContent='Отправить ответ'}});
function done(h,p){$('#ok-h').innerHTML=h;$('#ok-p').textContent=p;form.hidden=true;ok.hidden=false;ok.focus({preventScroll:true});$('.card').scrollIntoView({block:'start'})}
const back=()=>{ok.hidden=true;form.hidden=false;msg.textContent='';el.guest.focus({preventScroll:true});$('.card').scrollIntoView({block:'start'})};
$('#edit').addEventListener('click',back);$('#next').addEventListener('click',()=>{form.reset();state();back()});
/* контакты организатора */
{const o=CONFIG.org||{};$('#org').textContent=o.name||o.phone?[o.name,o.phone].filter(Boolean).join(', '):'Имя и телефон появятся здесь чуть позже.';
 if(o.phone)$('#tel').href='tel:'+o.phone.replace(/[^+\d]/g,'');else $('#tel').hidden=true;
 if(o.tg)$('#tg').href='https://t.me/'+o.tg.replace(/^@/,'');else $('#tg').hidden=true;
 $('#reach').hidden=!(o.phone||o.tg);window.__org=o}
state();if(calm)root.classList.add('flat');
})();
