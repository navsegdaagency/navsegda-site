/* роза из лепестков: форма считается по степени раскрытия */
const B=window.INV,NU=18,NV=16;
const cl=x=>Math.max(0,Math.min(1,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
async function rose(cv,{dark}){
 const T=await import('./vendor/three.module.min.js');let r;try{r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'})}catch(e){cv.remove();return}
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=dark?1.02:1.12;
 const sc=new T.Scene,cam=new T.PerspectiveCamera(26,1,.1,30);cam.position.set(0,3.9,3.3);cam.lookAt(0,.33,0);
 sc.add(new T.HemisphereLight(0xffffff,dark?0x1a1614:0x8d7c72,dark?.55:.95));const L=new T.DirectionalLight(0xfff6ea,dark?3.7:3.1);L.position.set(-2.6,3.6,1.0);L.castShadow=true;L.shadow.mapSize.set(1024,1024);Object.assign(L.shadow.camera,{left:-1.7,right:1.7,top:1.7,bottom:-1.7,near:.5,far:9});L.shadow.bias=-.0012;L.shadow.normalBias=.012;L.shadow.radius=5;sc.add(L);
 const N=38,vn=(NU+1)*(NV+1),pos=new Float32Array(N*vn*3),col=new Float32Array(N*vn*3),idx=[];
 for(let i=0;i<N;i++)for(let a=0;a<NV;a++)for(let b=0;b<NU;b++){const k=i*vn+a*(NU+1)+b;idx.push(k,k+1,k+NU+1,k+1,k+NU+2,k+NU+1)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(idx);
 const c1=new T.Color('#f7f3ec'),c2=new T.Color('#d2b1a4'),cc=new T.Color;
 function shape(o){for(let i=0;i<N;i++){const t=i/(N-1),th=i*2.39996+Math.sin(i*7.1)*.12,own=ss(0,1,o*1.5-.5*(1-t)),len=.52+.50*t,lean=-.12+(.10+1.28*Math.pow(t,1.25))*(.22+.78*own),lip=.35+(.5+.9*t)*own,W=.36+.40*t,rb=.02+.10*t;let R=rb,Y=.10*(1-t);const jit=Math.sin(i*3.7);
   for(let a=0;a<=NV;a++){const v=a/NV,ph=.95*(1-1.55*v)*(1-.35*t)+lean+lip*Math.pow(ss(.62,1,v),1.3);if(a){R+=Math.sin(ph)*len/NV;Y+=Math.cos(ph)*len/NV}
    const w=W*Math.pow(Math.sin(Math.PI*(.09+.56*Math.pow(v,.8))),.8)*Math.sqrt(1-.80*Math.pow(cl((v-.66)/.34),2.4));
    for(let b=0;b<=NU;b++){const u=b/NU*2-1,k=(i*vn+a*(NU+1)+b)*3,dr=Math.pow(Math.abs(u),2.4)*v,rr=Math.max(.012,R*(1-.10*dr)+.028*u*(1-t*.6)+.018*Math.sin(u*5+i)*v*t),an=th+u*Math.min(2.3,w/(Math.max(.05,R)*.80+.10));
     pos[k]=Math.cos(an)*rr;pos[k+2]=Math.sin(an)*rr;pos[k+1]=Y-dr*len*.20+.022*Math.sin(u*4+i*2+jit)*v*(.3+t);
     cc.copy(c1).lerp(c2,cl((1-v)*.55+(1-t)*.42-.05));const s=.45+.55*ss(0,.7,v);col[k]=cc.r*s;col[k+1]=cc.g*s;col[k+2]=cc.b*s}}}
  g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;g.computeVertexNormals()}
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;sc.add(m);
 let o=-1,cur=dark?0:.0,on=false,run=0,b=0;
 const fr=t=>{run=0;const dt=Math.min(.05,(t-b)/1000||.016);b=t;const goal=dark?.05+.95*B.end:.34+.66*B.bloom;cur+=(goal-cur)*Math.min(1,dt*(dark?5:2.1));if(B.calm)cur=1;if(Math.abs(cur-o)>.0015){o=cur;shape(o)}
  const s=cv.clientWidth,d=Math.min(2,devicePixelRatio||1);if(s&&cv._s!==s*d){cv._s=s*d;r.setPixelRatio(d);r.setSize(s,s,false)}
  m.rotation.y=(dark?B.end*1.1:cur*.9)+Math.sin(t/2600)*.06;m.scale.setScalar(dark?.94:.98);r.render(sc,cam);if(on&&!B.calm)go()};
 const go=()=>{if(!run)run=requestAnimationFrame(fr)};new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;if(on){b=performance.now();go()}},{rootMargin:'80px'}).observe(cv)}
const near=(cv,o)=>{if(!cv)return;const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();rose(cv,o)}},{rootMargin:'900px'});io.observe(cv)};
if(!B.calm)near(document.querySelector('#rose'),{dark:false});near(document.querySelector('#rose2'),{dark:true});
