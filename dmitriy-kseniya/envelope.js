/* Объёмный конверт: сургуч, гнущийся клапан, письмо на сгибе с фотографией. */
const root=document.documentElement,stage=document.getElementById('stage'),canvas=document.getElementById('env'),cue=document.getElementById('cue'),sec=document.getElementById('contact');
const flat=()=>root.classList.add('flat');
if(!root.classList.contains('flat')){
 const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();start().catch(err=>{console.error(err);flat()})}},{rootMargin:'900px'});io.observe(sec)}
async function start(){
 const T=await import('./vendor/three.module.min.js');
 let R;try{R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){flat();return}
 const small=innerWidth<900,cl=x=>Math.max(0,Math.min(1,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
 let dpr=Math.min(small?2:1.75,devicePixelRatio||1);R.setPixelRatio(dpr);R.shadowMap.enabled=true;R.shadowMap.type=T.VSMShadowMap;R.toneMapping=T.NoToneMapping;
 await Promise.all(['60px "Great Vibes"','italic 60px "Noto Serif Display"','40px "Sofia Sans Condensed"'].map(f=>document.fonts.load(f,'Дмитрий и Ксения').catch(()=>0)));
 const S=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,60);
 // мягкое студийное окружение для бликов
 {const E=new T.Scene(),box=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};E.background=new T.Color('#6d5b55');box(5,5,-5,6,5,'#fff4e2',7);box(2,7,7,1,4,'#ffe9d8',4);box(9,3,0,-7,3,'#8a3a36',1);const g=new T.PMREMGenerator(R);S.environment=g.fromScene(E,.035).texture;S.environmentIntensity=.36;g.dispose()}
 const sun=new T.SpotLight('#fff8ee',4.0,0,.40,.9,0);sun.position.set(-5.4,7.4,9.5);sun.castShadow=true;sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);sun.shadow.camera.near=5;sun.shadow.camera.far=22;sun.shadow.radius=small?5:7;sun.shadow.blurSamples=14;sun.shadow.bias=-.0004;S.add(sun,sun.target);
 const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.letterSpacing='-2px';return[c,x]};
 // зерно бумаги
 const [gc,gx]=cv(256,256);{const d=gx.createImageData(256,256);for(let i=0;i<65536;i++){const v=118+Math.random()*24;d.data.set([v,v,v,255],i*4)}gx.putImageData(d,0,0);gx.globalAlpha=.25;for(let i=0;i<500;i++){gx.strokeStyle=i%2?'#fff':'#444';gx.lineWidth=.7;gx.beginPath();const x=Math.random()*256,y=Math.random()*256;gx.moveTo(x,y);gx.lineTo(x+Math.random()*16-8,y+Math.random()*16-8);gx.stroke()}}
 const grain=new T.CanvasTexture(gc);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(1.3,1.3);
 const wine=(o={})=>new T.MeshPhysicalMaterial({color:'#6a0a14',roughness:.6,envMapIntensity:.3,sheen:.1,sheenColor:new T.Color('#c23a47'),sheenRoughness:.38,bumpMap:grain,bumpScale:2.6,...o});
 // подкладка с вензелем
 const [lc,lx]=cv(512,512);lx.fillStyle='#d9d3bd';lx.fillRect(0,0,512,512);lx.fillStyle='#7d1a21';lx.font='italic 74px "Noto Serif Display"';lx.textAlign='center';for(let j=0;j<5;j++)for(let i=0;i<5;i++)lx.fillText('ДК',i*128+(j%2?64:0),j*102.4+70);
 const lining=new T.CanvasTexture(lc);lining.colorSpace=T.SRGBColorSpace;lining.wrapS=lining.wrapT=T.RepeatWrapping;lining.repeat.set(.85,.85);
 const W=3.3,H=2.25,env=new T.Group();S.add(env);
 const ext=(sh,z,m,d=.016)=>{const g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:.007,bevelSize:.007,bevelSegments:2,curveSegments:20}),o=new T.Mesh(g,m);o.position.z=z;o.castShadow=o.receiveShadow=true;env.add(o);return o};
 const w=W/2,h=H/2,rc=.05,rect=new T.Shape();rect.moveTo(-w+rc,-h);rect.lineTo(w-rc,-h);rect.quadraticCurveTo(w,-h,w,-h+rc);rect.lineTo(w,h);rect.lineTo(-w,h);rect.lineTo(-w,-h+rc);rect.quadraticCurveTo(-w,-h,-w+rc,-h);ext(rect,-.03,wine());
 const inner=new T.Mesh(new T.PlaneGeometry(W-.06,H-.04),new T.MeshStandardMaterial({map:lining,roughness:.8}));inner.position.z=.003;inner.receiveShadow=true;env.add(inner);
 for(const s of[-1,1]){const a=new T.Shape();a.moveTo(s*w,-h+.03);a.lineTo(s*w,h);a.quadraticCurveTo(s*(w-.05),h-.03,s*(w*.55),h*.36);a.lineTo(s*.2,-.02);a.quadraticCurveTo(s*.05,-.14,s*.2,-.26);a.lineTo(s*(w-.05),-h+.02);ext(a,.085+(s+1)*.002,wine())}
 {const a=new T.Shape();a.moveTo(-w+.03,-h);a.lineTo(w-.03,-h);a.quadraticCurveTo(w,-h,w-.04,-h+.05);a.lineTo(.24,-.0);a.quadraticCurveTo(0,.17,-.24,0);a.lineTo(-w+.04,-h+.05);a.quadraticCurveTo(-w,-h,-w+.03,-h);ext(a,.112,wine())}
 {const [c,x]=cv(1024,256);x.fillStyle='#fff';x.textAlign='center';x.letterSpacing='0px';x.font='136px "Great Vibes"';x.fillText('лично в руки',512,165);const a=new T.CanvasTexture(c);const m=new T.Mesh(new T.PlaneGeometry(1.75,.4375),new T.MeshStandardMaterial({color:'#e9e4d6',metalness:.55,roughness:.34,alphaMap:a,transparent:true,envMapIntensity:3}));m.position.set(0,-.80,.139);env.add(m)}
 // клапан: сетка, которая гнётся
 const FX=28,FY=30,L=1.42,fp=new Float32Array((FX+1)*(FY+1)*3),fu=new Float32Array((FX+1)*(FY+1)*2),fi=[];const half=t=>{const e=w*(1-t*.90);return t<.86?e:mix(w*(1-.86*.9),0,1-Math.sqrt(Math.max(0,1-((t-.86)/.14)**2)))};
 for(let j=0;j<=FY;j++)for(let i=0;i<=FX;i++){const k=j*(FX+1)+i;fu[k*2]=i/FX*W*half(1-(1-j/FY))/w*.5;fu[k*2+1]=j/FY*L;if(j<FY&&i<FX)fi.push(k,k+FX+1,k+1,k+1,k+FX+1,k+FX+2)}
 const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp,3));fg.setAttribute('uv',new T.BufferAttribute(fu,2));fg.setIndex(fi);
 const fo=new T.Mesh(fg,wine({side:T.FrontSide})),fin=new T.Mesh(fg,new T.MeshStandardMaterial({map:lining,roughness:.8,side:T.BackSide}));fo.castShadow=true;fo.receiveShadow=true;fin.receiveShadow=true;fo.frustumCulled=fin.frustumCulled=false;env.add(fo,fin);
 // сургуч с объёмным вензелем
 const seal=new T.Group();{const n=small?110:150,[c,x]=cv(256,256);x.fillStyle='#000';x.fillRect(0,0,256,256);x.fillStyle='#fff';x.textAlign='center';x.font='italic 118px "Noto Serif Display"';x.fillText('Д',99,163);x.fillText('К',160,169);x.lineWidth=3;x.strokeStyle='#fff';x.beginPath();x.arc(128,128,96,0,7);x.stroke();const [c2,x2]=cv(256,256);for(let i=0;i<13;i++){x2.globalAlpha=1/(i+1);x2.drawImage(c,Math.cos(i*2.4)*i*.16,Math.sin(i*2.4)*i*.16)}const D=x2.getImageData(0,0,256,256).data;
  const P=[],I=[];for(let j=0;j<=40;j++)for(let i=0;i<=n;i++){}
  const rings=small?52:70,seg=small?120:168;for(let j=0;j<=rings;j++)for(let i=0;i<seg;i++){const r=j/rings,a=i/seg*6.28318,rim=.335*(1+.035*Math.sin(a*3+1)+.03*Math.sin(a*5+.4)+.014*Math.sin(a*9)),X=Math.cos(a)*r,Y=Math.sin(a)*r;let z;if(r<.80){const u=Math.round(128+X/.80*112),v=Math.round(128-Y/.80*112);z=.042+D[(v*256+u)*4]/255*.020}else{const q=(r-.80)/.20;z=q<.45?mix(.042,.088,ss(0,.45,q)):.088*Math.sqrt(Math.max(0,1-((q-.45)/.55)**2))}P.push(X*rim,Y*rim,z);if(j<rings){const A=j*seg+i,B=j*seg+(i+1)%seg;I.push(A,A+seg,B,B,A+seg,B+seg)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshPhysicalMaterial({color:'#8d0e19',roughness:.36,clearcoat:.65,clearcoatRoughness:.24}));m.castShadow=true;seal.add(m)}env.add(seal);
 function flap(o){const base=mix(0,Math.PI*.985,o),curl=Math.sin(o*Math.PI)*.95;let y=h-.004,z=mix(.142,-.012,ss(.35,.8,o)),a=0;const puff=(1-o)*.075;const st=L/FY;
  for(let j=0;j<=FY;j++){const t=j/FY;a=base-curl*(t-.15)*(1-t*.25);const wd=half(t);for(let i=0;i<=FX;i++){const k=(j*(FX+1)+i)*3;fp[k]=(i/FX*2-1)*wd;fp[k+1]=y;fp[k+2]=z+puff*Math.sin(Math.PI*Math.min(1,t*.92))*(1-.55*(i/FX*2-1)**2)}
   if(j===Math.round(FY*.80)){seal.position.set(0,y,z+puff*Math.sin(Math.PI*t*.92));seal.rotation.set(-a,0,-.12);seal.translateZ(.004)}
   y-=Math.cos(a)*st;z+=Math.sin(a)*st}fg.attributes.position.needsUpdate=true;fg.computeVertexNormals()}
 // письмо: две половины листа на сгибе
 const LW=2.86,LH=2.02,[tc,tx]=cv(1144,808);tx.fillStyle='#f8f6ea';tx.fillRect(0,0,1144,808);{const o=window.__org||{};tx.strokeStyle='#5c0f14';tx.lineWidth=2.5;tx.strokeRect(38,38,1068,732);tx.lineWidth=1.2;tx.strokeRect(50,50,1044,708);tx.textAlign='center';tx.letterSpacing='0px';tx.fillStyle='#5c0f14';tx.font='132px "Great Vibes"';tx.fillText('Наш организатор',572,232);
  const put=(s,y,z,w)=>{tx.font=w+' '+z+'px "Sofia Sans Condensed"';while(tx.measureText(s).width>940)tx.font=w+' '+(z-=4)+'px "Sofia Sans Condensed"';tx.fillText(s,572,y)};tx.fillStyle='#2c1214';
  if(o.name||o.phone){if(o.name)put(o.name,410,104,600);if(o.phone)put(o.phone,o.name?530:470,o.name?84:112,o.name?400:600);if(o.tg)put('Telegram: @'+o.tg.replace(/^@/,''),640,68,400)}else{put('Имя и телефон появятся здесь',420,72,400);put('чуть позже',506,72,400)}}
 const tt=new T.CanvasTexture(tc);tt.colorSpace=T.SRGBColorSpace;tt.anisotropy=8;
 const pt=await new T.TextureLoader().loadAsync('img/pismo.webp');pt.colorSpace=T.SRGBColorSpace;pt.anisotropy=8;
 const paper={roughness:.92,bumpMap:grain,bumpScale:.5,envMapIntensity:1},letter=new T.Group(),lower=new T.Group(),upper=new T.Group();S.add(letter);letter.add(lower,upper);
 const [mc,mx]=cv(572,404);mx.fillStyle='#f4f1e2';mx.fillRect(0,0,572,404);mx.fillStyle='#7d1a21';mx.textAlign='center';mx.font='italic 120px "Noto Serif Display"';mx.fillText('ДК',286,245);const mt=new T.CanvasTexture(mc);mt.colorSpace=T.SRGBColorSpace;
 const pg=new T.PlaneGeometry(LW,LH),face=(m,s)=>{const o=new T.Mesh(pg,new T.MeshStandardMaterial({...paper,...m,side:s||T.FrontSide}));o.castShadow=o.receiveShadow=true;return o};
 const lo=face({map:tt}),lb=face({color:'#f4f1e2'});lb.rotation.y=Math.PI;lb.position.z=-.004;lower.add(lo,lb);
 const [fc,fx]=cv(1144,808);fx.fillStyle='#f8f6ea';fx.fillRect(0,0,1144,808);{const im=pt.image,m=44,iw=1144-2*m,ih=808-m-16,s=Math.max(iw/im.width,ih/im.height),sw=iw/s,sh=ih/s;fx.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,m,m,iw,ih)}const ft=new T.CanvasTexture(fc);ft.colorSpace=T.SRGBColorSpace;ft.anisotropy=8;
 const up=face({map:ft}),ub=face({map:mt});ub.rotation.set(0,Math.PI,Math.PI);ub.position.z=-.004;const ug=new T.Group();ug.add(up,ub);ug.position.y=LH/2;upper.add(ug);upper.position.y=LH/2;
 // тень на странице
 const wall=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({color:'#3a0a0c',opacity:.42}));wall.position.z=-.42;wall.receiveShadow=true;S.add(wall);
 const st={o:0,goal:0,px:0,py:0,tx:0,ty:0,t:0,x:0,hover:false,wide:false,y:0};
 function size(){const W0=stage.clientWidth,H0=stage.clientHeight,a=W0/H0;R.setSize(W0,H0,false);cam.aspect=a;st.wide=W0>=900;const vh=Math.max(st.wide?5.9:7.1,3.66/a);cam.position.set(0,0,vh/2/Math.tan(13*Math.PI/180));cam.updateProjectionMatrix();st.x=st.wide?vh*a*.17:0;st.y=st.wide?0:-.15;st.vh=vh;st.fit=Math.min(1.18,st.wide?1.12:(vh*a*.93)/LW)}
 function pose(){const o=st.o,b=Math.sin(st.t*1.1)*.03;flap(ss(.03,.40,o));
  const op=ss(.45,.85,o);env.position.set(st.x,st.y+b+mix(.15,st.wide?-1.55:-2.35,op),mix(0,-.12,op));env.rotation.set(mix(-.10,-.04,o)+st.py*.16,st.px*.30+.0,mix(-.055,.02,o)+Math.sin(st.t*.8)*.006);
  const up1=ss(.30,.60,o),fw=ss(.54,.82,o),un=ss(.62,1,o);
  const p=new T.Vector3(0,mix(-.06,2.28,up1),.045);p.applyEuler(env.rotation).add(env.position);
  const f=st.fit,ty=st.y-LH*f/2+(st.wide?.42:.12);letter.position.set(mix(p.x,st.x,fw),mix(p.y,ty,fw),mix(p.z,.62,fw));const s=mix(1,f/(1+.62*.055),fw);letter.scale.set(mix(.985,s,fw),mix(.985,s,fw),1);
  letter.rotation.set(mix(env.rotation.x,st.py*.10,fw),mix(env.rotation.y,st.px*.16,fw),mix(env.rotation.z,-.018,fw));
  const al=(1-un)*(Math.PI-.012);upper.rotation.x=al;upper.position.z=al>3?.006:0;lower.rotation.x=-.05*Math.sin(un*Math.PI)}
 let raf=0,last=0,slow=0,fr=0,vis=false;
 function tick(t){raf=vis?requestAnimationFrame(tick):0;const dt=Math.min(.1,(t-last)/1000||.016);last=t;st.t+=dt;const sp=st.goal?1/3.1:-1/1.7;st.o=cl(st.o+sp*dt);st.px+=(st.tx-st.px)*Math.min(1,dt*5);st.py+=(st.ty-st.py)*Math.min(1,dt*5);pose();R.render(S,cam);
  fr++;if(dt>.026)slow++;if(fr%80===0){if(slow>50&&dpr>1){dpr=Math.max(1,dpr-.4);R.setPixelRatio(dpr);size()}slow=0}}
 function set(v){if(st.goal===+v)return;st.goal=+v;stage.setAttribute('aria-expanded',!!v);stage.setAttribute('aria-label',v?'Закрыть конверт':'Открыть конверт с контактами организатора');cue.style.opacity=v?0:1}
 const touch=matchMedia('(hover:none)').matches;cue.textContent=touch?'Коснитесь конверта':'Наведите на конверт';
 // наведение: только когда курсор над самим конвертом, закрывается при уходе из зоны
 const ray=new T.Raycaster(),v2=new T.Vector2();const over=e=>{const r=stage.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(v2,cam);return ray.intersectObjects([...env.children,letter],true).length>0};
 let leave=0,block=0;stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();st.tx=(e.clientX-r.left)/r.width*2-1;st.ty=(e.clientY-r.top)/r.height*2-1;if(e.pointerType!=='mouse')return;const o=over(e);stage.style.cursor=o?'pointer':'default';if(o){clearTimeout(leave);leave=0;if(performance.now()>block)set(true)}else if(st.goal&&!leave)leave=setTimeout(()=>{leave=0;set(false)},900)});
 stage.addEventListener('pointerleave',e=>{st.tx=st.ty=0;if(e.pointerType==='mouse'&&!leave)leave=setTimeout(()=>{leave=0;set(false)},900)});
 let pt0='mouse';stage.addEventListener('pointerdown',e=>pt0=e.pointerType);
 stage.addEventListener('click',e=>{const key=e.detail===0;if(key||pt0!=='mouse')set(!st.goal);else if(over(e)){if(st.goal&&st.o>.95){block=performance.now()+1800;set(false)}else set(true)}});
 size();pose();new ResizeObserver(()=>{size();pose();R.render(S,cam)}).observe(stage);
 new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}}).observe(stage);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();vis=false;flat()});
 window.__env={st,set,render(o){st.o=o;st.goal=+(o>0);pose();R.render(S,cam)}};
}
