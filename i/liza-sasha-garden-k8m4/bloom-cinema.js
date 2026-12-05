import * as THREE from '/assets/vendor/three.module.min.js';

const root=document.documentElement,host=document.getElementById('bloom-stage'),control=document.getElementById('bloom-replay'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const gated=[...document.querySelectorAll('.hero-photos,.hero-copy,.sculpture,.hero-stage>.scroll-link,.nav')];
let renderer,raf=0,last=0,elapsed=0,playing=false,visible=true,revealed=false;
function reveal(){root.classList.remove('bloom-intro');gated.forEach(e=>e.inert=false);revealed=true;}
function finish(){reveal();playing=false;control.textContent='Смотреть цветение';control.setAttribute('aria-label','Повторить раскрытие цветов');host.dataset.state='open';}
function ease(a,b,v){v=THREE.MathUtils.clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);}
try{
 const atlas=await new THREE.TextureLoader().loadAsync('img/bloom-atlas.webp');atlas.colorSpace=THREE.SRGBColorSpace;
 renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0x263e32,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;host.appendChild(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,80);
 scene.add(new THREE.HemisphereLight(0xffefd6,0x263e32,2));const key=new THREE.DirectionalLight(0xffe6b5,3);key.position.set(-4,5,7);scene.add(key);
 // A soft studio environment gives the sculpted bands real gold reflections.
 const ec=document.createElement('canvas');ec.width=512;ec.height=256;const ctx=ec.getContext('2d');ctx.fillStyle='#384b3b';ctx.fillRect(0,0,512,256);const eg=ctx.createLinearGradient(0,0,512,0);eg.addColorStop(0,'#1f3229');eg.addColorStop(.12,'#f8f0db');eg.addColorStop(.23,'#8e977d');eg.addColorStop(.45,'#2c3e30');eg.addColorStop(.58,'#fff8df');eg.addColorStop(.7,'#c7c7aa');eg.addColorStop(1,'#243b2b');ctx.fillStyle=eg;ctx.fillRect(0,0,512,256);const env=new THREE.CanvasTexture(ec);env.mapping=THREE.EquirectangularReflectionMapping;env.colorSpace=THREE.SRGBColorSpace;const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromEquirectangular(env).texture;env.dispose();pmrem.dispose();
 const flowerGeo=new THREE.PlaneGeometry(3.2,3.2,24,24),flowers=[];
 function flower(index){
  const uniforms={atlas:{value:atlas},bloom:{value:0},bend:{value:0},shade:{value:1}};
  const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,
   vertexShader:'varying vec2 vUv;uniform float bend;void main(){vUv=uv;vec3 p=position;p.z+=sin(uv.x*3.14159)*sin(uv.y*3.14159)*bend;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
   fragmentShader:'uniform sampler2D atlas;uniform float bloom;uniform float shade;varying vec2 vUv;vec4 stage(float i){vec2 tile=vec2(mod(i,2.),1.-floor(i/2.));return texture2D(atlas,(vUv+tile)*.5);}void main(){float n=clamp(bloom,0.,.99999)*3.;float a=floor(n),f=smoothstep(0.,1.,fract(n));vec4 x=stage(a),y=stage(min(3.,a+1.));vec4 c=mix(vec4(x.rgb*x.a,x.a),vec4(y.rgb*y.a,y.a),f);if(c.a<.004)discard;c.rgb=c.rgb/max(.001,c.a);c.rgb*=shade;gl_FragColor=c;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
  });
  const mesh=new THREE.Mesh(flowerGeo,material);mesh.renderOrder=index;scene.add(mesh);flowers.push(mesh);
 }
 for(let i=0;i<3;i++)flower(i);
 const ringGroup=new THREE.Group(),gold=new THREE.MeshPhysicalMaterial({color:0xe9bd64,metalness:1,roughness:.19,clearcoat:1,envMapIntensity:1.6,transparent:true});
 for(let i=0;i<2;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(.59,.052,20,112),gold);m.position.x=i?.29:-.29;m.position.z=i?-.07:.07;m.rotation.y=i?-.52:.52;m.rotation.z=i?.2:-.2;ringGroup.add(m);}scene.add(ringGroup);
 // A few matte ivory sepals pass through depth during the reveal, without glitter.
 const petalShape=new THREE.Shape();petalShape.moveTo(0,0);petalShape.bezierCurveTo(-.12,.08,-.14,.28,0,.33);petalShape.bezierCurveTo(.14,.28,.12,.08,0,0);
 const petalGeo=new THREE.ShapeGeometry(petalShape,10),petals=[];
 for(let i=0;i<7;i++){const mat=new THREE.MeshStandardMaterial({color:0xeee4cc,roughness:.86,side:THREE.DoubleSide,transparent:true});const p=new THREE.Mesh(petalGeo,mat);scene.add(p);petals.push(p);}
 function paint(t){
  const mobile=camera.aspect<.8,spread=ease(3.1,5.25,t);camera.position.set(.03*Math.sin(t*.4),.02*Math.cos(t*.3),mobile?8.8:7.6);camera.lookAt(0,0,0);
  const half=Math.tan(THREE.MathUtils.degToRad(18))*camera.position.z*camera.aspect;
  flowers.forEach((g,i)=>{
   const starts=[[-.62,.66,.0],[.64,-.6,.6],[.6,1.72,-.8]],ends=[[-half-.46,-2.36,.1],[half+.5,2.7,-.3],[-half-.95,3.35,-1.1]];
   g.position.set(...starts[i]).lerp(new THREE.Vector3(...ends[i]),spread);
   g.rotation.set(.08*Math.sin(i+t*.3),.12*Math.sin(i+t*.2),(i-1)*.24+spread*(i===0?-.3:.3));
   g.scale.setScalar(THREE.MathUtils.lerp(mobile?1.06:1.08,mobile?.76:.96,spread));
   g.material.uniforms.bloom.value=ease(.05+i*.16,3.2+i*.14,t);g.material.uniforms.bend.value=.12*(1-spread);g.material.uniforms.shade.value=i===2?.86:1.;
  });
  gold.opacity=ease(1.65,2.6,t)*(1-ease(3.8,4.55,t));ringGroup.visible=gold.opacity>.001;ringGroup.position.set(0,THREE.MathUtils.lerp(.05,-1.9,ease(3.45,4.55,t)),1.6);ringGroup.rotation.set(-.1,Math.sin(t*.6)*.19,-.15+t*.04);ringGroup.scale.setScalar(.87);
  petals.forEach((p,i)=>{const a=ease(3.4,6.2,t);p.visible=a>0&&a<1;p.material.opacity=Math.sin(a*Math.PI)*.65;p.position.set(Math.sin(i*2.4)*half*(.5+a),2.3-a*(3.5+i*.15)+Math.sin(i)*.4,1+i*.11);p.rotation.set(t*.4+i,t*.8+i,i+t*.3);p.scale.setScalar(.4+(i%3)*.12);});
  if(t>4.65&&!revealed)reveal();renderer.render(scene,camera);
 }
 function tick(now){raf=0;if(!visible||document.hidden){last=0;return;}if(last)elapsed+=Math.min(now-last,250)/1000;last=now;paint(elapsed);if(playing&&elapsed<6.35)request();else if(elapsed>=6.35)finish();}
 function request(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick);}
 function resize(){renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();request();}
 function skip(){elapsed=6.35;paint(elapsed);finish();}
 function play(){if(reduced.matches){skip();return;}elapsed=0;last=0;playing=true;revealed=false;root.classList.add('bloom-intro');gated.forEach(e=>e.inert=true);control.textContent='Пропустить вступление';control.setAttribute('aria-label','Пропустить раскрытие цветов и открыть приглашение');host.dataset.state='blooming';request();}
 control.addEventListener('click',()=>{if(playing)skip();else{document.getElementById('home').scrollIntoView({behavior:'instant'});play();}});
 addEventListener('scroll',()=>{if(playing&&scrollY>70)skip();},{passive:true});addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',()=>{last=0;request();});reduced.addEventListener('change',()=>{if(reduced.matches)skip();});
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;if(visible)request();},{rootMargin:'100px'}).observe(host);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();finish();root.classList.remove('bloom-scene-ready');control.hidden=true;cancelAnimationFrame(raf);});
 clearTimeout(window.bloomIntroFallback);root.classList.add('bloom-scene-ready');resize();if(root.classList.contains('bloom-intro')&&!reduced.matches)play();else skip();
}catch(error){finish();host.hidden=true;control.hidden=true;root.classList.remove('bloom-scene-ready');}
