import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { ColorCorrectionShader } from 'three/addons/shaders/ColorCorrectionShader.js';
import './style.css';
import { addUrbanStreetDetails } from './urban-street-details.js';
import { addBuildingDetail } from './city-detail.js';

const app=document.querySelector('#app');
app.innerHTML=`<div id="game">
<header class="topbar"><div class="brand"><span class="brand-mark">M</span><div><b>METRO LIFE</b><small>REAL WORLD SIMULATOR</small></div></div><div class="stat"><small>YOUR CASH</small><b id="money">Rp 2.500.000</b></div><div class="stat day"><small>MONDAY · 08:30</small><b>DAY 01</b></div><button id="visualBtn" class="visual-btn" aria-label="Visual settings">⚙ GRAPHICS</button><button id="menuBtn" class="menu-btn">☰</button></header>
<div id="scene"></div><div class="location"><span class="dot"></span><div><b>NEW HORIZON</b><small>Residential District</small></div></div>
<div class="needs"><div><span>HUNGER</span><i><em style="width:82%"></em></i></div><div><span>ENERGY</span><i><em style="width:94%"></em></i></div><div><span>HYGIENE</span><i><em style="width:76%"></em></i></div></div>
<div class="controls"><div class="joystick" aria-label="Movement joystick"><span></span></div><div class="actions"><button id="runBtn">RUN</button><button id="interactBtn">INTERACT</button></div></div>
<div class="toast" id="toast">Welcome to Metro Life</div><div class="menu hidden" id="menu"><div class="menu-card"><button id="closeMenu" class="close">✕</button><p class="eyebrow">PLAYER PHONE</p><h2>YOUR LIFE</h2><p>Build your future, one day at a time.</p><small class="asset-credit">3D human characters: Vinish.dev · CC BY 4.0</small><div class="menu-grid"><button>CHARACTER</button><button>INVENTORY</button><button>BUSINESS</button><button>BANKING</button><button>INVESTMENT</button><button>PROPERTY</button></div></div></div>
<div class="visual-panel hidden" id="visualPanel"><div class="visual-card"><button id="visualClose" class="visual-close">✕</button><p class="eyebrow">WORLD SETTINGS</p><h2>GRAPHICS & WEATHER</h2><label>GRAPHICS QUALITY<select id="qualitySelect"><option value="auto">AUTO</option><option value="low">LOW</option><option value="medium">MEDIUM</option><option value="high">HIGH</option><option value="ultra">ULTRA</option></select></label><label>WEATHER<select id="weatherSelect"><option value="clear">CLEAR</option><option value="cloudy">CLOUDY</option><option value="fog">FOG</option><option value="rain">RAIN</option><option value="storm">STORM</option></select></label><label class="joystick-size-label">JOYSTICK SIZE <output id="joystickSizeValue">120%</output><input id="joystickSize" type="range" min="90" max="160" step="5" value="120"></label><p class="visual-note">Settings affect rendering and atmosphere. Gameplay and save data remain unchanged.</p></div></div><div class="rotate">PLEASE ROTATE YOUR DEVICE<br><small>METRO LIFE IS DESIGNED FOR LANDSCAPE</small></div></div>`;

const host=document.querySelector('#scene');
const scene=new THREE.Scene();scene.background=new THREE.Color('#b7cbd0');scene.fog=new THREE.Fog('#b7cbd0',82,205);
const camera=new THREE.PerspectiveCamera(54,1,.1,320);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.setClearColor('#9dbfc9');host.appendChild(renderer.domElement);
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
const gradePass=new ShaderPass(ColorCorrectionShader);gradePass.uniforms.powRGB.value.set(1.04,1.02,.98);gradePass.uniforms.mulRGB.value.set(1.07,1.035,.98);gradePass.uniforms.addRGB.value.set(.006,.004,.002);composer.addPass(gradePass);
// Stage 1 lighting: lightweight procedural studio environment for soft PBR reflections.
const pmremGenerator=new THREE.PMREMGenerator(renderer);pmremGenerator.compileEquirectangularShader();
const roomEnvironment=new RoomEnvironment();const environmentTarget=pmremGenerator.fromScene(roomEnvironment,0.04);
scene.environment=environmentTarget.texture;scene.environmentIntensity=0.62;roomEnvironment.dispose();pmremGenerator.dispose();
scene.add(new THREE.HemisphereLight(0xe7f5ff,0x66735b,2.1));
const sun=new THREE.DirectionalLight(0xffe2b7,3.1);sun.position.set(-35,55,28);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=4;sun.shadow.bias=-0.00015;sun.shadow.normalBias=0.025;sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;scene.add(sun);
const material=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
// Runtime visual profile. Conservative defaults keep mid-range Android devices responsive.
const graphicsProfiles={low:{pixel:1,shadow:512,particles:180},medium:{pixel:1.25,shadow:1024,particles:420},high:{pixel:1.5,shadow:1536,particles:760},ultra:{pixel:1.75,shadow:2048,particles:1200}};
let graphicsQuality=localStorage.getItem('metro-graphics-quality')||'auto';
let weatherMode='clear',weatherStrength=0;
const visualPanel=document.querySelector('#visualPanel');
document.querySelector('#visualBtn').onclick=(event)=>{event.stopPropagation();visualPanel.classList.remove('hidden');};
document.querySelector('#visualClose').onclick=()=>visualPanel.classList.add('hidden');
const qualitySelect=document.querySelector('#qualitySelect'),weatherSelect=document.querySelector('#weatherSelect');
const joystickSizeInput=document.querySelector('#joystickSize'),joystickSizeValue=document.querySelector('#joystickSizeValue');
function applyJoystickSize(value){const size=THREE.MathUtils.clamp(Number(value)||120,90,160);const diameter=Math.round(88*size/100),knob=Math.round(38*size/100);document.documentElement.style.setProperty('--joystick-diameter',`${diameter}px`);document.documentElement.style.setProperty('--joystick-knob',`${knob}px`);joystickSizeInput.value=String(size);joystickSizeValue.textContent=`${size}%`;localStorage.setItem('metro-joystick-size',String(size));}
applyJoystickSize(localStorage.getItem('metro-joystick-size')||120);
joystickSizeInput.addEventListener('input',()=>applyJoystickSize(joystickSizeInput.value));
qualitySelect.value=graphicsQuality;
function applyGraphicsQuality(value){
 graphicsQuality=value;
 const key=value==='auto'?(matchMedia('(max-width: 700px)').matches?'medium':'high'):value;
 const profile=graphicsProfiles[key]||graphicsProfiles.medium;
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,profile.pixel));
 sun.shadow.mapSize.set(profile.shadow,profile.shadow);sun.shadow.map?.dispose();sun.shadow.map=null;
 renderer.shadowMap.enabled=key!=='low';
 renderer.shadowMap.type=key==='low'?THREE.BasicShadowMap:THREE.PCFSoftShadowMap;
 rainCount=profile.particles;
 rainGeometry.setDrawRange(0,rainCount);
 localStorage.setItem('metro-graphics-quality',value);
 resize();
}
qualitySelect.onchange=()=>applyGraphicsQuality(qualitySelect.value);
const mats={road:material('#353d43'),sidewalk:material('#c3c2b7'),line:material('#e8d5a0'),glass:material('#6e9eaa',.22,.25),darkGlass:material('#253d48',.28,.3),concrete:material('#aaa99e'),trunk:material('#70513c'),leaf:material('#477b55')};
// Procedural surface detail for a richer city without downloading large assets.
function noiseTexture(base, fleck, size=256, density=1800){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,size,size);
 for(let i=0;i<density;i++){ctx.globalAlpha=Math.random()*.16;ctx.fillStyle=fleck;const s=Math.random()*2+0.5;ctx.fillRect(Math.random()*size,Math.random()*size,s,s);}
 ctx.globalAlpha=1;const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
const asphalt=noiseTexture('#343a3e','#aeb4b5');asphalt.repeat.set(18,2);
const grass=noiseTexture('#71886b','#c0c99a');grass.repeat.set(24,24);
mats.road.map=asphalt;mats.road.roughness=1;mats.sidewalk.map=noiseTexture('#b9b7ac','#f1eee0');mats.sidewalk.map.repeat.set(8,2);
const asphaltBump=noiseTexture('#777777','#c9c9c9',256,3200);asphaltBump.repeat.set(22,3);mats.road.bumpMap=asphaltBump;mats.road.bumpScale=.055;mats.road.roughness=1;mats.sidewalk.bumpMap=noiseTexture('#888888','#c4c4c4',128,900);mats.sidewalk.bumpScale=.025;

const add=(parent,geo,mat,pos,cast=true)=>{const o=new THREE.Mesh(geo,mat);o.position.set(...pos);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o;};
const groundMat=material('#82977b');groundMat.map=grass;const ground=add(scene,new THREE.PlaneGeometry(300,300),groundMat,[0,-.12,0],false);ground.rotation.x=-Math.PI/2;
function cube(parent,w,h,d,x,y,z,mat){return add(parent,new THREE.BoxGeometry(w,h,d),mat,[x,y,z]);}
function road(x,z,w,d){cube(scene,w,.12,d,x,0,z,mats.road);}
road(0,0,260,15);road(0,-62,260,13);road(0,62,260,13);road(-66,0,13,150);road(66,0,13,150);
for(let x=-126;x<130;x+=7){cube(scene,3,.025,.16,x,.075,0,mats.line);cube(scene,3,.025,.16,x,.075,-62,mats.line);cube(scene,3,.025,.16,x,.075,62,mats.line);}
for(const z of [-10,10,-71,-53,53,71])cube(scene,260,.22,3,0,.08,z,mats.sidewalk);
for(const x of [-76,-56,56,76])cube(scene,3,.22,124,x,.08,0,mats.sidewalk);
// Raised curb lips, tiled sidewalks and zebra crossings make the street legible.
for(const z of [-10.25,10.25,-71.25,-52.75,52.75,71.25])cube(scene,260,.32,.22,0,.18,z,material('#e0ded2'));
for(const x of [-76.25,-55.75,55.75,76.25])cube(scene,.22,.32,124,x,.18,0,material('#e0ded2'));
for(const roadZ of [-62,0,62])for(let i=0;i<7;i++)cube(scene,1.2,.035,5.8,-5+i*1.7,.09,roadZ,mats.line);
for(const sideZ of [-12,12,-73,73])for(let x=-120;x<120;x+=4.5)cube(scene,4,.025,.035,x,.205,sideZ,material('#a9a79c'));
const buildingLoader=new GLTFLoader();
const buildingAssetUrls=[
 '/models/city/building-h-city-kit-commercial-kenney.glb',
 '/models/city/building-f-city-kit-commercial-kenney.glb',
 '/models/city/building-a-city-kit-commercial-kenney.glb'
];
const buildingAssetPromises=buildingAssetUrls.map(url=>new Promise(resolve=>{
 buildingLoader.load(url,gltf=>resolve(gltf.scene),undefined,error=>{console.warn('Building GLB unavailable:',url,error);resolve(null);});
}));
function makeShopSign(g,sign,w,d){
 if(!sign)return;
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
 const c=canvas.getContext('2d');c.fillStyle='#18323c';c.fillRect(0,0,512,128);
 c.strokeStyle='#e2bd7a';c.lineWidth=7;c.strokeRect(5,5,502,118);
 c.fillStyle='#fff0cc';c.font='bold 58px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(sign,256,66);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 add(g,new THREE.PlaneGeometry(Math.min(w*.72,10),1.05),new THREE.MeshBasicMaterial({map:tex}),[0,4.0,-d/2-.28],false);
}
function addNightWindows(g,w,h,d){
 for(let floor=0;floor<Math.max(2,Math.floor(h/3.4));floor++){
  const y=2.0+floor*3.1;if(y>h-1)continue;
  for(let x=-w/2+1.2;x<w/2-1;x+=2.65){
   const win=add(g,new THREE.PlaneGeometry(1.0,1.35),new THREE.MeshBasicMaterial({color:0xffd99a,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}),[x,y,-d/2-.025],false);
   win.userData.nightWindow=true;
  }
 }
}
function building({x,z,w,d,h,color,shop=false,sign=''},index=0){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 const fallback=new THREE.Group();g.add(fallback);
 const wall=material(color,.82),trim=material('#e8e1d4',.7),roof=material('#3d4b50',.72),glass=material('#477786',.2,.35),frame=material('#d5d2c7',.55);
 cube(fallback,w,h,d,0,h/2,0,wall);cube(fallback,w+.45,.35,d+.45,0,h+.18,0,roof);
 const floors=Math.max(2,Math.floor(h/3.25));
 for(let floor=0;floor<floors;floor++){
  const y=1.7+floor*3.15;
  for(let xx=-w/2+1.3;xx<w/2-.5;xx+=2.7){
   cube(fallback,1.55,1.8,.1,xx,y,-d/2-.06,frame);
   cube(fallback,1.3,1.55,.035,xx,y,-d/2-.12,glass);
  }
 }
 if(shop){cube(fallback,w*.82,2.35,.18,0,1.35,-d/2-.17,glass);cube(fallback,w*.9,.45,.28,0,2.95,-d/2-.22,material('#b77a4a'));}
 makeShopSign(g,sign,w,d);addNightWindows(g,w,h,d);
 g.userData.building={w,h,d,color,shop,index};
 return g;
}

const blocks=[
{x:-29,z:-25,w:19,d:15,h:21,color:'#c9d4d2'},{x:0,z:-25,w:19,d:15,h:15,color:'#d9c7ad',shop:true,sign:'CAFE'},{x:29,z:-25,w:19,d:15,h:25,color:'#aebfc4'},
{x:-29,z:25,w:19,d:15,h:13,color:'#d9c6ae',shop:true,sign:'MARKET'},{x:0,z:25,w:19,d:15,h:18,color:'#c1cfbf'},{x:29,z:25,w:19,d:15,h:12,color:'#d2bba6',shop:true,sign:'STYLE'},
{x:-96,z:-24,w:22,d:20,h:30,color:'#9eafb5'},{x:-96,z:25,w:22,d:20,h:24,color:'#c8c7ba'},{x:96,z:-25,w:23,d:20,h:28,color:'#bdc9c8'},{x:96,z:25,w:23,d:20,h:18,color:'#d4c2a8',shop:true,sign:'BAKERY'},
{x:-96,z:-91,w:23,d:18,h:20,color:'#c9b9a8',shop:true,sign:'DINER'},{x:96,z:-91,w:23,d:18,h:26,color:'#aabdc4'},
{x:-96,z:91,w:23,d:18,h:17,color:'#c4cbb9',shop:true,sign:'PHARMACY'},{x:96,z:91,w:23,d:18,h:22,color:'#cdb9a6'},
{x:-30,z:-91,w:19,d:17,h:12,color:'#d5c5b2',shop:true,sign:'PIZZA'},{x:30,z:91,w:19,d:17,h:15,color:'#b9c9c0',shop:true,sign:'HOTEL'}
];const buildingGroups=blocks.map((b,i)=>building(b,i));
Promise.all(buildingAssetPromises).then(templates=>{
 const usable=templates.filter(Boolean);
 if(!usable.length){console.warn('No city GLB assets loaded; procedural building fallback remains.');return;}
 buildingGroups.forEach((group,i)=>{
  const template=usable[i%usable.length],model=template.clone(true);
  model.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  if(size.x<.001||size.y<.001||size.z<.001)return;
  const {w,h,d,color}=group.userData.building;
  model.position.set(-center.x,-box.min.y,-center.z);
  model.scale.set(w/size.x,h/size.y,d/size.z);
  model.traverse(o=>{
   if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material=o.material.clone();if(o.material.color)o.material.color.multiply(new THREE.Color(color));o.material.roughness=Math.max(o.material.roughness??.7,.5);}}
  });
  const fallback=group.children.find(c=>c.type==='Group');if(fallback)group.remove(fallback);
  group.add(model);group.userData.hasGLB=true;\n  // Dense facade meshes are desktop-only; keep mobile draw calls and GPU memory bounded.\n  if(!matchMedia('(max-width: 900px)').matches){try{addBuildingDetail(THREE,group);}catch(error){console.warn('Optional facade details skipped:',error);}}
 });
 console.info('City GLB buildings loaded:',usable.length);
});
const windTrees=[];
function tree(x,z,s=1){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);windTrees.push(g);
 const planter=material('#b6b2a2'),bark=material('#5e4332'),foliage=[material('#315d42'),material('#3d7048'),material('#548454')];
 add(g,new THREE.CylinderGeometry(1.05*s,1.05*s,.22*s,12),planter,[0,.12*s,0]);
 add(g,new THREE.CylinderGeometry(.17*s,.29*s,2.65*s,9),bark,[0,1.4*s,0]);
 add(g,new THREE.CylinderGeometry(.09*s,.16*s,1.35*s,7),bark,[.42*s,2.35*s,0]).rotation.z=-.65;
 add(g,new THREE.CylinderGeometry(.09*s,.16*s,1.2*s,7),bark,[-.4*s,2.25*s,.08*s]).rotation.z=.62;
 const clusters=[[0,3.05,0,1.35],[.78,3.25,.12,.88],[-.72,3.22,-.08,.92],[.12,3.9,.05,.82],[-.18,2.75,.58,.72]];
 clusters.forEach((v,i)=>{const crown=add(g,new THREE.SphereGeometry(v[3]*s,14,11),foliage[i%foliage.length],[v[0]*s,v[1]*s,v[2]*s]);crown.scale.set(1,1.08,.95);});
}
for(let x=-115;x<=115;x+=15){tree(x,13,.85);tree(x,-13,.85);tree(x,75,.9);tree(x,-75,.9);}
function streetlight(x,z){const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);add(g,new THREE.CylinderGeometry(.07,.11,5,8),mats.darkGlass,[0,2.5,0]);add(g,new THREE.BoxGeometry(1.1,.12,.22),mats.line,[.48,4.9,0]);add(g,new THREE.SphereGeometry(.17,8,8),new THREE.MeshBasicMaterial({color:'#ffe4a4'}),[.95,4.82,0],false);}
for(let x=-110;x<=110;x+=22){streetlight(x,11);streetlight(x,-11);}
function car(x,z,color,rot=0){
 const g=new THREE.Group();scene.add(g);g.position.set(x,.15,z);g.rotation.y=rot;
 const body=material(color,.36,.18),rubber=material('#202428',.9),chrome=material('#bfc9c9',.3,.65);
 cube(g,3.55,.62,1.72,0,.78,0,body);cube(g,2.05,.72,1.48,-.12,1.42,0,mats.darkGlass);
 cube(g,1.92,.08,1.5,-.12,1.05,0,chrome);
 for(const wx of [-1.12,1.12])for(const wz of [-.91,.91]){
  const wheel=add(g,new THREE.CylinderGeometry(.34,.34,.22,14),rubber,[wx,.38,wz]);wheel.rotation.z=Math.PI/2;
  add(g,new THREE.CylinderGeometry(.17,.17,.225,12),chrome,[wx,.38,wz]).rotation.z=Math.PI/2;
 }
 for(const side of [-1,1]){
  cube(g,.16,.2,.1,1.79,.88,side*.48,material('#fff4d5',.28,.1));
  cube(g,.16,.18,.1,-1.79,.88,side*.48,material('#d84c3e',.3,.05));
  cube(g,.12,.16,.1,-1.2,.92,side*.89,material('#f4c66e',.28,.1));
  // Side mirrors and door handles.
  cube(g,.22,.12,.2,.62,1.48,side*.82,body);
  cube(g,.09,.08,.12,-.15,.94,side*.89,chrome);
 }
 // Front/rear bumpers, grille, registration plate and windshield details.
 cube(g,3.25,.16,.16,1.82,.48,0,chrome);
 cube(g,3.25,.16,.16,-1.82,.48,0,chrome);
 cube(g,.92,.22,.055,1.835,.73,0,dark);
 for(let gx=-.34;gx<=.34;gx+=.17)cube(g,.035,.18,.025,1.87,.73,gx,chrome);
 cube(g,.72,.16,.055,1.86,.38,0,material('#dce4e3',.45));
 cube(g,.72,.16,.055,-1.86,.38,0,material('#dce4e3',.45));
 // Rear window and a subtle roof panel break.
 cube(g,1.35,.48,.035,-1.18,1.43,0,mats.darkGlass);
 cube(g,1.25,.045,1.12,-.12,1.81,0,chrome);
 return g;
}
const cars=[
 car(-22,.5,'#b84d42'),car(24,-2,'#d1d4d1'),car(-80,-62,'#486c86',Math.PI/2),car(82,62,'#c39a52',-Math.PI/2),
 car(-105,.4,'#4d7d68'),car(65,-1.8,'#d9d1c2'),car(-48,-62,'#9b5e50',Math.PI/2),car(112,62,'#567a9b',-Math.PI/2),
 car(5,-62,'#c5a05c',Math.PI/2),car(-5,62,'#6b657f',-Math.PI/2),car(105,.2,'#8c9b9c'),car(-112,-1.7,'#d2a56d')
];
const streetProps=new THREE.Group();scene.add(streetProps);
addUrbanStreetDetails(THREE,scene);
const metal=material('#34464b',.55,.55),wood=material('#9a7652',.82),signWhite=material('#f0e8d5',.65);
function bench(x,z,rot=0){
 const g=new THREE.Group();streetProps.add(g);g.position.set(x,.2,z);g.rotation.y=rot;
 for(let i=0;i<4;i++)cube(g,1.75,.12,.16,0,.58,i*.22-.33,wood);
 for(const side of [-1,1]){
  cube(g,.12,.55,.12,side*.68,.32,-.08,metal);
  cube(g,.12,.55,.12,side*.68,.32,.55,metal);
  cube(g,.12,.12,.8,side*.68,.08,.22,metal);
 }
 cube(g,1.75,.12,.12,0,1.02,-.38,wood);
}

for(const [x,z,r] of [[-46,12,0],[46,-12,Math.PI],[0,73,Math.PI/2],[0,-73,-Math.PI/2]])bench(x,z,r);
// Stage 2 public-realm details: bus shelters, parking bays, bins and a small plaza fountain.
function streetBin(x,z){
 const g=new THREE.Group();streetProps.add(g);g.position.set(x,0,z);
 add(g,new THREE.CylinderGeometry(.38,.32,.9,12),metal,[0,.48,0]);
 add(g,new THREE.CylinderGeometry(.4,.4,.1,12),signWhite,[0,.96,0]);
}
function busStop(x,z,rot=0){
 const g=new THREE.Group();streetProps.add(g);g.position.set(x,0,z);g.rotation.y=rot;
 for(const side of [-1,1])add(g,new THREE.CylinderGeometry(.06,.08,2.6,8),metal,[side*1.7,1.3,0]);
 cube(g,3.6,.12,1.25,0,2.65,0,material('#4d6970',.35,.25));
 cube(g,3.35,1.15,.08,0,1.55,-.55,mats.glass);
 cube(g,3.5,.12,1.1,0,.65,0,wood);
 cube(g,.85,.7,.12,-1.15,2.12,.62,signWhite);
}
busStop(-58,14,Math.PI/2);busStop(58,-14,-Math.PI/2);busStop(-58,-74,Math.PI/2);busStop(58,74,-Math.PI/2);
for(const [x,z] of [[-50,14],[-42,14],[42,-14],[50,-14],[-50,-74],[50,74]])streetBin(x,z);
function parkingBay(x,z,rot=0){
 const g=new THREE.Group();streetProps.add(g);g.position.set(x,.22,z);g.rotation.y=rot;
 for(const dx of [-2.4,2.4])cube(g,.08,.025,5,dx,0,0,mats.line);
 cube(g,4.8,.025,.08,0,0,2.5,mats.line);
}
for(const x of [-110,-90,90,110]){parkingBay(x,14);parkingBay(x,-14);}
function fountain(x,z){
 const g=new THREE.Group();streetProps.add(g);g.position.set(x,0,z);
 add(g,new THREE.CylinderGeometry(3.4,3.7,.45,32),material('#9b9c91'),[0,.22,0]);
 add(g,new THREE.CylinderGeometry(2.8,2.8,.12,32),material('#4f8b9a',.2,.25),[0,.52,0]);
 add(g,new THREE.CylinderGeometry(.55,.75,1.2,16),material('#aaa99e'),[0,1.1,0]);
 add(g,new THREE.SphereGeometry(.28,12,10),new THREE.MeshBasicMaterial({color:'#9fe5f1'}),[0,1.9,0],false);
}
fountain(0,0);

function roadSign(x,z,label,rot=0){
 const g=new THREE.Group();streetProps.add(g);g.position.set(x,0,z);g.rotation.y=rot;
 add(g,new THREE.CylinderGeometry(.055,.075,2.8,8),metal,[0,1.4,0]);
 cube(g,1.35,.72,.1,0,2.55,0,signWhite);
 const c=document.createElement('canvas');c.width=384;c.height=160;const ctx=c.getContext('2d');
 ctx.fillStyle='#f3ead2';ctx.fillRect(0,0,384,160);ctx.strokeStyle='#244b52';ctx.lineWidth=12;ctx.strokeRect(6,6,372,148);
 ctx.fillStyle='#244b52';ctx.font='bold 48px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,192,82);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 add(g,new THREE.PlaneGeometry(1.25,.62),new THREE.MeshBasicMaterial({map:tex}),[0,2.55,.061],false);
}
roadSign(-8,11,'CAUTION',Math.PI);roadSign(8,-11,'PARK',0);roadSign(60,12,'SLOW',Math.PI);
function billboard(x,z,label,sub){
 const g=new THREE.Group();streetProps.add(g);g.position.set(x,0,z);
 for(const side of [-1,1])add(g,new THREE.CylinderGeometry(.09,.12,3.6,8),metal,[side*2.5,1.8,0]);
 cube(g,5.5,2.2,.22,0,4.2,0,material('#203d45'));
 const c=document.createElement('canvas');c.width=1024;c.height=420;const ctx=c.getContext('2d');
 const grad=ctx.createLinearGradient(0,0,1024,420);grad.addColorStop(0,'#244f55');grad.addColorStop(1,'#b17b4e');ctx.fillStyle=grad;ctx.fillRect(0,0,1024,420);
 ctx.fillStyle='#f7e8c7';ctx.font='bold 100px Arial';ctx.textAlign='center';ctx.fillText(label,512,180);
 ctx.font='42px Arial';ctx.fillText(sub,512,270);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 add(g,new THREE.PlaneGeometry(5.25,2.0),new THREE.MeshBasicMaterial({map:tex}),[0,4.2,.125],false);
}
billboard(-42,-17,'METRO LIFE','LIVE • WORK • PLAY');
billboard(42,17,'NEW HORIZON','A CITY TO CALL HOME');
function trafficLight(x,z,rot=0){
 const g=new THREE.Group();streetProps.add(g);g.position.set(x,0,z);g.rotation.y=rot;
 add(g,new THREE.CylinderGeometry(.07,.1,4.8,8),metal,[0,2.4,0]);
 cube(g,.55,1.35,.48,0,4.45,0,material('#263238'));
 for(let i=0;i<3;i++)add(g,new THREE.SphereGeometry(.15,12,10),new THREE.MeshStandardMaterial({color:['#e65b4f','#e8bd56','#69a875'][i],emissive:['#6c1713','#604510','#164b24'][i],emissiveIntensity:.3}),[0,4.88-i*.42,.25],false);
}
trafficLight(-8,-8,0);trafficLight(8,8,Math.PI);
function planterShrub(x,z,scale=1){
 const g=new THREE.Group();streetProps.add(g);g.position.set(x,0,z);
 add(g,new THREE.BoxGeometry(2.1*scale,.45*scale,.9*scale),material('#b9b3a2'),[0,.22*scale,0]);
 for(let i=0;i<5;i++)add(g,new THREE.SphereGeometry(.38*scale,10,8),material(i%2?'#47734d':'#5d8755'),[(i-2)*.34*scale,.65*scale,0]);
}
for(const x of [-54,-36,36,54]){planterShrub(x,12,.85);planterShrub(x,-12,.85);}
function person(color,x,z,scale=1){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 const skin=material('#b97d5d'),shirt=material(color),pants=material('#293744'),shoe=material('#171e22'),hair=material('#30251f');
 add(g,new THREE.CapsuleGeometry(.34*scale,.78*scale,5,10),shirt,[0,1.42*scale,0]);
 add(g,new THREE.SphereGeometry(.29*scale,20,16),skin,[0,2.25*scale,0]);
 add(g,new THREE.SphereGeometry(.30*scale,16,10),hair,[0,2.43*scale,-.045*scale]).scale.set(1,.52,1);
 for(const side of [-1,1]){
  const eye=add(g,new THREE.SphereGeometry(.035*scale,8,8),shoe,[side*.105*scale,2.28*scale,.255*scale],false);
  const leg=add(g,new THREE.CapsuleGeometry(.13*scale,.68*scale,4,8),pants,[side*.16*scale,.48*scale,0]);leg.userData.limb=true;leg.userData.arm=false;
  add(g,new THREE.BoxGeometry(.24*scale,.13*scale,.38*scale),shoe,[side*.16*scale,.12*scale,.07*scale]);
  const arm=add(g,new THREE.CapsuleGeometry(.105*scale,.62*scale,4,8),shirt,[side*.42*scale,1.48*scale,0]);arm.userData.limb=true;arm.userData.arm=true;arm.rotation.z=side*.12;
 }
 return g;
}
const avatar=person('#315e70',0,5,1);avatar.traverse(o=>{if(o.isMesh)o.castShadow=true;});
const pedestrians=[
 person('#a85d48',-7,13,.88),person('#526d4b',13,-12,.9),person('#8b709b',-17,-12,.86),person('#c08a43',36,13,.9),
 person('#496b86',-42,13,.9),person('#b56f78',42,-13,.86),person('#8a7654',-54,-12,.9),person('#537b69',54,12,.88),
 person('#7c668d',-42,73,.88),person('#b07b4d',42,-73,.9),person('#56758a',-18,73,.86),person('#a05f4d',18,-73,.9),
 person('#6c8052',-92,12,.88),person('#8b6a60',92,-12,.9),person('#547b83',-92,-73,.86),person('#a27c55',92,73,.9),
 person('#4d7d78',-65,12,.9),person('#b56b4f',65,-12,.88),person('#7c7898',-65,-73,.9),person('#c09155',65,73,.88),
 person('#58718b',-18,-73,.9),person('#9a6d62',18,73,.88),person('#71834f',-112,12,.86),person('#a76b83',112,-12,.9)
];
// Living-city NPC profiles: each resident has a different pace, routine and preferred activity.
const npcActivities=['commuting','shopping','strolling','meeting','taking a break','exploring'];
pedestrians.forEach((p,i)=>{
 const angle=(i*2.399)% (Math.PI*2);
 p.userData.ai={target:new THREE.Vector3(p.position.x+Math.cos(angle)*10,0,p.position.z+Math.sin(angle)*10),walking:true,pause:0,speed:.82+(i%7)*.105,profile:i%6,state:'walk',think:2+(i%5)*.7,lookTimer:0,homeX:p.position.x,homeZ:p.position.z,phase:(i%4)*Math.PI/2,chatPartner:null};
});

const characterAnimationStates=[];
const characterAnimationByTarget=new WeakMap();
// Stage 3: unique textured, rigged city residents (CC BY 4.0, vinish.dev).
// The 24 NPCs use distinct casual/business outfits; the player uses a separate higher-detail model.
const npcCharacterUrls=[
 '/models/casual-people/man-in-hoodie.glb',
 '/models/casual-people/woman-in-summer-dress.glb',
 '/models/casual-people/man-in-shorts-and-cap.glb',
 '/models/casual-people/woman-in-denim-jacket.glb',
 '/models/casual-people/man-in-flannel-shirt.glb',
 '/models/casual-people/woman-in-oversized-sweater.glb',
 '/models/casual-people/older-man-in-cardigan.glb',
 '/models/casual-people/woman-in-puffer-jacket.glb',
 '/models/casual-people/man-with-backpack.glb',
 '/models/casual-people/woman-in-dungarees.glb',
 '/models/casual-people/man-in-polo-shirt.glb',
 '/models/casual-people/woman-in-tracksuit.glb',
 '/models/business-people/businessman-with-briefcase.glb',
 '/models/business-people/businesswoman-with-tablet.glb',
 '/models/business-people/man-walking-with-phone.glb',
 '/models/business-people/woman-with-coffee.glb',
 '/models/business-people/male-presenter.glb',
 '/models/business-people/female-presenter.glb',
 '/models/business-people/man-in-three-piece-suit.glb',
 '/models/business-people/woman-with-clipboard.glb',
 '/models/business-people/senior-executive.glb',
 '/models/business-people/man-in-blazer-and-chinos.glb',
 '/models/business-people/woman-with-handbag.glb',
 '/models/business-people/man-carrying-laptop.glb'
];
const playerCharacterUrl='/models/player/casual-man.glb';
function attachAnimatedCharacter(target,gltf){
 const model=cloneSkinned(gltf.scene);
 model.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(model);
 const size=bounds.getSize(new THREE.Vector3());
 const center=bounds.getCenter(new THREE.Vector3());
 const height=Math.max(size.y,.01);
 const scale=(target===avatar?1.82:1.76)/height;
 model.scale.setScalar(scale);
 model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
 model.traverse(o=>{
  if(o.isMesh){
   o.castShadow=true;o.receiveShadow=true;
   if(o.material){
    const materials=Array.isArray(o.material)?o.material:[o.material];
    materials.forEach(m=>{m.needsUpdate=true;if('roughness' in m)m.roughness=Math.max(.42,m.roughness??.7);});
   }
  }
 });
 // Keep the old procedural body hidden as a safe fallback if an asset fails.
 target.children.forEach(child=>{if(child!==model)child.visible=false;});
 target.add(model);
 const mixer=new THREE.AnimationMixer(model);
 const actions={};
 (gltf.animations||[]).forEach(clip=>{
  const name=clip.name.toLowerCase();
  const key=name.includes('idle')?'idle':name.includes('walk')?'walk':name.includes('run')?'run':null;
  if(key&&!actions[key])actions[key]=mixer.clipAction(clip);
 });
 const fallback=Object.keys(actions)[0];
 let active=null;
 function set(mode,blend=1){
  const key=actions[mode]?mode:(actions.idle?'idle':fallback);
  const next=actions[key];if(!next)return;
  if(active!==next){next.reset().setEffectiveWeight(1).fadeIn(.22).play();if(active)active.fadeOut(.22);active=next;}
  next.setEffectiveTimeScale(key==='run'?1.12:key==='walk'?THREE.MathUtils.clamp(.72+blend*.28,.72,1.08):1);
 }
 set('idle');
 const controller={mixer,set,model};
 target.userData.animatedCharacter=controller;
 characterAnimationStates.push(controller);
 characterAnimationByTarget.set(target,controller);
 return controller;
}
async function loadCharacterForTarget(loader,target,url){
 try{
  const gltf=await loader.loadAsync(url);
  return attachAnimatedCharacter(target,gltf);
 }catch(error){
  console.warn('Character model unavailable; procedural fallback kept:',url,error);
  return null;
 }
}
async function loadAnimatedCharacterPack(){
 const loader=new GLTFLoader();
 // Load the main character first so the player gets the detailed model without waiting for the crowd.
 const playerModel=await loadCharacterForTarget(loader,avatar,playerCharacterUrl);
 const jobs=pedestrians.map((target,index)=>loadCharacterForTarget(loader,target,npcCharacterUrls[index%npcCharacterUrls.length]));
 const results=await Promise.all(jobs);
 const loaded=results.filter(Boolean).length;
 console.info('Distinct textured NPC models loaded:',loaded,'/ ',pedestrians.length);
 notify(playerModel?'Karakter utama HD aktif · '+loaded+' NPC unik dimuat.':'NPC 3D dimuat: '+loaded+' dari '+pedestrians.length);
}
loadAnimatedCharacterPack();

const player={x:0,z:5,yaw:0};let move={x:0,z:0},cameraYaw=0,dragging=false,lastX=0,run=false;
const playerVelocity=new THREE.Vector3();const playerFacing=new THREE.Vector3(0,0,1);
const SAVE_KEY='metro-life-simulator-save-v1';
function saveGame(){try{const payload={version:1,state,player:{x:player.x,z:player.z,yaw:player.yaw},cameraYaw};localStorage.setItem(SAVE_KEY,JSON.stringify(payload));return true;}catch(error){console.warn('Save unavailable:',error);return false;}}
function loadGame(){try{const raw=localStorage.getItem(SAVE_KEY);if(!raw)return;const data=JSON.parse(raw);if(!data||data.version!==1||!data.state)return;Object.assign(state,data.state);if(data.player){player.x=THREE.MathUtils.clamp(Number(data.player.x)||0,-120,120);player.z=THREE.MathUtils.clamp(Number(data.player.z)||5,-105,105);player.yaw=Number(data.player.yaw)||0;}cameraYaw=Number(data.cameraYaw)||0;}catch(error){console.warn('Save could not be loaded:',error);}}
loadGame();
const keys=new Set();addEventListener('keydown',e=>keys.add(e.key.toLowerCase()));addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;});addEventListener('pointerup',()=>dragging=false);addEventListener('pointermove',e=>{if(dragging&&e.target===renderer.domElement){cameraYaw-=(e.clientX-lastX)*.004;lastX=e.clientX;}});
const joy=document.querySelector('.joystick');let joyPointer=null;
joy.addEventListener('pointerdown',e=>{e.preventDefault();joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);setJoy(e);});
joy.addEventListener('pointermove',e=>{if(joyPointer===e.pointerId){e.preventDefault();setJoy(e);}});
function setJoy(e){
 const r=joy.getBoundingClientRect(),knob=joy.querySelector('span');
 const max=Math.max(12,Math.min(r.width,r.height)/2-knob.offsetWidth/2-7);
 let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
 const len=Math.hypot(dx,dy),clamped=Math.min(len,max);
 if(len>0){dx=dx/len*clamped;dy=dy/len*clamped;}
 const rawX=dx/max,rawForward=-dy/max;
 const magnitude=Math.min(1,Math.hypot(rawX,rawForward));
 const deadZone=.13;
 const strength=magnitude<=deadZone?0:(magnitude-deadZone)/(1-deadZone);
 const angle=Math.atan2(rawForward,rawX);
 move.x=-Math.cos(angle)*strength; // Invert horizontal joystick axis: drag right moves right on screen.
 move.z=Math.sin(angle)*strength;
 if(strength===0){move.x=0;move.z=0;}
 knob.style.transform=`translate3d(${dx}px,${dy}px,0)`;
}
function resetJoy(){joyPointer=null;move={x:0,z:0};joy.querySelector('span').style.transform='translate3d(0,0,0)';}
joy.addEventListener('pointerup',resetJoy);joy.addEventListener('pointercancel',resetJoy);
document.querySelector('#runBtn').onpointerdown=()=>run=true;document.querySelector('#runBtn').onpointerup=()=>run=false;document.querySelector('#runBtn').onpointerleave=()=>run=false;
const toast=document.querySelector('#toast');let toastTimer;
function notify(t){toast.textContent=t;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1900);}
document.querySelector('#menuBtn').onclick=()=>document.querySelector('#menu').classList.remove('hidden');document.querySelector('#closeMenu').onclick=()=>document.querySelector('#menu').classList.add('hidden');
document.querySelectorAll('.menu-grid button').forEach(b=>b.onclick=()=>notify(b.textContent+' will be unlocked in a future update'));
document.querySelector('#interactBtn').onclick=()=>notify('Explore the city to find places to interact with.');
const state={cash:2500000,hunger:82,energy:94,hygiene:76,day:1,hour:8,minute:30,inventory:[],owned:[],businesses:[],loan:0};
const fmt=n=>'Rp '+Math.round(n).toLocaleString('id-ID');
const panel=document.createElement('div');panel.id='gamePanel';panel.className='game-panel hidden';panel.innerHTML='<div class="panel-card"><button class="panel-close" id="panelClose">×</button><div class="panel-kicker">METRO LIFE SERVICES</div><h2 id="panelTitle">CITY</h2><p id="panelDesc"></p><div id="panelBody"></div></div>';document.querySelector('#game').appendChild(panel);
const pt=panel.querySelector('#panelTitle'),pd=panel.querySelector('#panelDesc'),pb=panel.querySelector('#panelBody');
function hud(){document.querySelector('#money').textContent=fmt(state.cash);document.querySelectorAll('.needs em').forEach((e,i)=>e.style.width+[state.hunger,state.energy,state.hygiene][i]+'%');}
function openPanel(t,d,h){pt.textContent=t;pd.textContent=d;pb.innerHTML=h;panel.classList.remove('hidden');pb.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act(b.dataset.a,Number(b.dataset.c||0),b.dataset.v||''));}
panel.querySelector('#panelClose').onclick=()=>panel.classList.add('hidden');
function act(a,c,v){if(a==='work'){state.cash+=Number(v);state.energy=Math.max(0,state.energy-12);notify('Kerja selesai, '+fmt(v)+' diterima.');}
else if(a==='eat'||a==='drink'||a==='shower'||a==='sleep'){if(state.cash<c){notify('Uang tidak cukup.');return;}state.cash-=c;if(a==='eat')state.hunger=Math.min(100,state.hunger+38);if(a==='drink')state.hunger=Math.min(100,state.hunger+14);if(a==='shower')state.hygiene=100;if(a==='sleep')state.energy=100;notify('Kebutuhan berhasil dipenuhi.');}
else if(a==='clothes'){if(state.cash<c)return notify('Uang tidak cukup.');state.cash-=c;state.inventory.push(v);notify('Pakaian dibeli.');}
else if(a==='home'||a==='business'){if(state.cash<c)return notify('Uang tidak cukup.');state.cash-=c;if(a==='home')state.owned.push(v);else state.businesses.push({name:v,level:1,profit:35000});notify(v+' berhasil dimiliki!');}
else if(a==='loan'){state.cash+=Number(v);state.loan+=Number(v)*1.15;notify('Pinjaman cair, tagihan '+fmt(state.loan));}
else if(a==='repay'){let n=Math.min(state.loan,state.cash,Number(v));state.cash-=n;state.loan-=n;notify('Cicilan dibayar '+fmt(n));}
else if(a==='invest'){if(state.cash<c)return notify('Uang tidak cukup.');state.cash-=c;let gain=Math.round(c*(.04+Math.random()*.16));state.cash+=c+gain;notify('Hasil investasi simulasi '+fmt(gain));}
hud();saveGame();}
function needs(){openPanel('LIFE & NEEDS','Rawat karakter agar tetap produktif.','<div class="service-grid"><button data-a="eat" data-c="18000">🍜 Makan <b>Rp18.000</b></button><button data-a="drink" data-c="5000">🥤 Minum <b>Rp5.000</b></button><button data-a="shower" data-c="8000">🚿 Mandi <b>Rp8.000</b></button><button data-a="sleep">🛏️ Tidur <b>Gratis</b></button></div>');}
function business(){let list=state.businesses.map(b=>'<div class="owned-row">🏪 '+b.name+' · Level '+b.level+'<small>'+fmt(b.profit)+'/hari</small></div>').join('');openPanel('BUSINESS TYCOON','Bangun usaha dari nol dan kumpulkan pemasukan.','<div class="service-grid"><button data-a="business" data-c="500000" data-v="Coffee Corner">☕ Coffee Corner <b>Rp500.000</b></button><button data-a="business" data-c="850000" data-v="Mini Market">🛒 Mini Market <b>Rp850.000</b></button><button data-a="business" data-c="1200000" data-v="Fashion Store">👗 Fashion Store <b>Rp1.200.000</b></button></div>'+list);}
function bank(){openPanel('BANKING','Pinjaman simulasi berbunga 15%. Saldo: '+fmt(state.cash),'Pinjaman berjalan: '+fmt(state.loan)+'<div class="service-grid"><button data-a="loan" data-v="1000000">💳 Pinjam Rp1 juta</button><button data-a="loan" data-v="3000000">💳 Pinjam Rp3 juta</button><button data-a="repay" data-v="250000">Bayar Rp250 ribu</button><button data-a="repay" data-v="1000000">Bayar Rp1 juta</button></div>');}
function invest(){openPanel('INVESTMENT MARKET','Pasar simulasi dengan risiko untung/rugi.','<div class="service-grid"><button data-a="invest" data-c="100000">Invest Rp100 ribu</button><button data-a="invest" data-c="500000">Invest Rp500 ribu</button></div>');}
function property(){openPanel('PROPERTY','Koleksi properti milikmu.','<div class="service-grid"><button data-a="home" data-c="8500000" data-v="Studio apartment">🏢 Studio <b>Rp8,5 juta</b></button><button data-a="home" data-c="18500000" data-v="Family house">🏡 Rumah <b>Rp18,5 juta</b></button></div>'+state.owned.map(x=>'<p>✓ '+x+'</p>').join(''));}
document.querySelectorAll('.menu-grid button').forEach(b=>b.onclick=()=>{document.querySelector('#menu').classList.add('hidden');let map={CHARACTER:needs,INVENTORY:()=>openPanel('INVENTORY','Barang yang kamu miliki.',state.inventory.map(x=>'<p>👕 '+x+'</p>').join('')||'<p>Masih kosong.</p>'),BUSINESS:business,BANKING:bank,INVESTMENT:invest,PROPERTY:property};(map[b.textContent]||needs)();});
document.querySelector('#interactBtn').onclick=()=>openPanel('CITY SERVICES','Pilih aktivitas di kota.','<div class="service-grid"><button data-a="work" data-v="125000">💼 Kerja harian <b>+Rp125.000</b></button><button data-a="eat" data-c="18000">🍜 Makan <b>Rp18.000</b></button><button data-a="clothes" data-c="175000" data-v="Urban outfit">👕 Pakaian <b>Rp175.000</b></button><button data-a="home" data-c="8500000" data-v="Studio apartment">🏠 Apartemen <b>Rp8,5 juta</b></button></div>');
setInterval(()=>{state.minute+=5;if(state.minute>=60){state.minute=0;state.hour++;}if(state.hour>=24){state.hour=0;state.day++;state.hunger=Math.max(0,state.hunger-8);state.energy=Math.max(0,state.energy-7);state.hygiene=Math.max(0,state.hygiene-6);state.businesses.forEach(b=>state.cash+=b.profit);hud();}const d=document.querySelector('.day b'),l=document.querySelector('.day small');if(d)d.textContent='DAY '+String(state.day).padStart(2,'0');if(l)l.textContent=String(state.hour).padStart(2,'0')+':'+String(state.minute).padStart(2,'0')+' · CITY TIME';},5000);hud();

// Smooth time-of-day palette: dawn, midday, sunset and night.
const skyPalette=[{t:0.00,sky:new THREE.Color('#17263b'),fog:new THREE.Color('#29394b'),sun:0.16,hemi:0.55},{t:0.22,sky:new THREE.Color('#e7a77c'),fog:new THREE.Color('#c99b83'),sun:1.55,hemi:1.25},{t:0.40,sky:new THREE.Color('#8fc6e2'),fog:new THREE.Color('#a8c8ce'),sun:2.65,hemi:1.9},{t:0.68,sky:new THREE.Color('#e9a06f'),fog:new THREE.Color('#c9a18b'),sun:1.65,hemi:1.25},{t:0.82,sky:new THREE.Color('#34465f'),fog:new THREE.Color('#465365'),sun:0.5,hemi:0.8},{t:1.00,sky:new THREE.Color('#17263b'),fog:new THREE.Color('#29394b'),sun:0.16,hemi:0.55}];
// Weather layer: instanced rain particles, low-cost cloud banks and road puddle sheen.
const rainCountMax=1200;let rainCount=420;
const rainPositions=new Float32Array(rainCountMax*3);
for(let i=0;i<rainCountMax;i++){rainPositions[i*3]=(Math.random()-.5)*150;rainPositions[i*3+1]=Math.random()*32;rainPositions[i*3+2]=(Math.random()-.5)*150;}
const rainGeometry=new THREE.BufferGeometry();rainGeometry.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));rainGeometry.setDrawRange(0,rainCount);
const rainMaterial=new THREE.PointsMaterial({color:0xbad9e8,size:.11,transparent:true,opacity:.72,depthWrite:false});
const rain=new THREE.Points(rainGeometry,rainMaterial);rain.visible=false;scene.add(rain);
const cloudGroup=new THREE.Group();scene.add(cloudGroup);
for(let i=0;i<9;i++){const cloud=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshStandardMaterial({color:0x82909a,roughness:1,transparent:true,opacity:.34,depthWrite:false}));cloud.scale.set(9+Math.random()*8,1.5+Math.random()*1.8,5+Math.random()*5);cloud.position.set((Math.random()-.5)*230,25+Math.random()*9,(Math.random()-.5)*180);cloudGroup.add(cloud);}
const puddleMaterial=new THREE.MeshPhysicalMaterial({color:0x344a55,roughness:.12,metalness:.22,transparent:true,opacity:0,clearcoat:.8,clearcoatRoughness:.08});
const puddles=[];
for(const [x,z,w,d] of [[0,0,16,2.8],[0,-62,12,2.5],[0,62,14,2.5],[-66,0,2.5,14],[66,0,2.5,14]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),puddleMaterial);p.rotation.x=-Math.PI/2;p.position.set(x,.075,z);scene.add(p);puddles.push(p);}
function setWeather(mode){
 weatherMode=mode;weatherStrength=mode==='rain'?0.65:mode==='storm'?1:0;
 rain.visible=weatherStrength>0;cloudGroup.visible=mode!=='clear';
 puddleMaterial.opacity=weatherStrength*.48;
 rainMaterial.opacity=mode==='storm'?.9:.68;
 scene.fog.density=mode==='fog'?.012:mode==='storm'?.006:mode==='cloudy'?.002:0;
 if(mode==='fog'){scene.fog.near=18;scene.fog.far=105;}else{scene.fog.near=58;scene.fog.far=190;}
 if(mode==='cloudy'||mode==='rain'||mode==='storm'){sun.intensity*=.72;cloudGroup.children.forEach(c=>c.material.opacity=mode==='storm'?.55:.36);}
 weatherSelect.value=mode;
}
weatherSelect.onchange=()=>setWeather(weatherSelect.value);
function sampleSky(time){let a=skyPalette[0],b=skyPalette[1];for(let i=0;i<skyPalette.length-1;i++){if(time>=skyPalette[i].t&&time<=skyPalette[i+1].t){a=skyPalette[i];b=skyPalette[i+1];break;}}const k=THREE.MathUtils.clamp((time-a.t)/(b.t-a.t),0,1);return{sky:new THREE.Color().lerpColors(a.sky,b.sky,k),fog:new THREE.Color().lerpColors(a.fog,b.fog,k),sun:THREE.MathUtils.lerp(a.sun,b.sun,k),hemi:THREE.MathUtils.lerp(a.hemi,b.hemi,k)};}
let previous=performance.now();
function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);composer.setSize(w,h);}
addEventListener('resize',resize);resize();applyGraphicsQuality(graphicsQuality);
function animate(now){requestAnimationFrame(animate);
const dt=Math.min((now-previous)/1000,.05);previous=now;
characterAnimationStates.forEach(a=>a.mixer.update(dt));
let x=move.x,z=move.z;if(keys.has('w')||keys.has('arrowup'))z+=1;if(keys.has('s')||keys.has('arrowdown'))z-=1;if(keys.has('a')||keys.has('arrowleft'))x-=1;if(keys.has('d')||keys.has('arrowright'))x+=1;
const dir=new THREE.Vector3(x,0,z);if(dir.length()>1)dir.normalize();dir.applyAxisAngle(new THREE.Vector3(0,1,0),cameraYaw);
const speed=run?7:4.1;
const desiredVelocity=dir.clone().multiplyScalar(speed);
playerVelocity.lerp(desiredVelocity,1-Math.exp(-(dir.lengthSq()>.001?10:7)*dt));
const nextX=THREE.MathUtils.clamp(player.x+playerVelocity.x*dt,-120,120);
const nextZ=THREE.MathUtils.clamp(player.z+playerVelocity.z*dt,-105,105);
function blocked(px,pz){return blocks.some(b=>Math.abs(px-b.x)<b.w/2+.75&&Math.abs(pz-b.z)<b.d/2+.75);}
if(!blocked(nextX,player.z))player.x=nextX;
if(!blocked(player.x,nextZ))player.z=nextZ;
avatar.position.set(player.x,0,player.z);
const actualSpeed=Math.hypot(playerVelocity.x,playerVelocity.z);
if(actualSpeed>.12){playerFacing.set(playerVelocity.x,0,playerVelocity.z).normalize();const targetYaw=Math.atan2(playerFacing.x,playerFacing.z);let delta=targetYaw-avatar.rotation.y;delta=Math.atan2(Math.sin(delta),Math.cos(delta));avatar.rotation.y+=delta*(1-Math.exp(-12*dt));}
const gait=THREE.MathUtils.clamp(actualSpeed/7,0,1);const animName=actualSpeed<.18?'idle':actualSpeed>5.2?'run':'walk';
const playerAnim=characterAnimationByTarget.get(avatar);if(playerAnim)playerAnim.set(animName,gait);
avatar.traverse(o=>{if(o.isMesh&&o.userData.limb){const swing=actualSpeed>.12?Math.sin(now*(run?.013:.009))*Math.min(.62,gait*.62):0;o.rotation.x=o.userData.arm?-swing:swing;}});
const desired=new THREE.Vector3(player.x-Math.sin(cameraYaw)*9,5.3,player.z-Math.cos(cameraYaw)*9);camera.position.lerp(desired,1-Math.exp(-5*dt));camera.lookAt(player.x,1.25,player.z);
// NPC brain: residents wander with purpose, pause, talk and notice the player.
pedestrians.forEach((p,i)=>{
 const ai=p.userData.ai;
 ai.think-=dt;
 const dxPlayer=player.x-p.position.x,dzPlayer=player.z-p.position.z,playerDistance=Math.hypot(dxPlayer,dzPlayer);
 if(playerDistance<7&&playerDistance>.01&&ai.state==='walk'&&playerDistance<3.2&&ai.think<0){ai.state='notice';ai.walking=false;ai.pause=.7+(i%3)*.25;ai.think=4+(i%4);}
 if(ai.state==='notice'){
  const yaw=Math.atan2(dxPlayer,dzPlayer);let turn=yaw-p.rotation.y;turn=Math.atan2(Math.sin(turn),Math.cos(turn));p.rotation.y+=turn*(1-Math.exp(-4*dt));
  ai.pause-=dt;if(ai.pause<=0){ai.state='walk';ai.walking=true;ai.think=2.5;}
 }else if(ai.state==='talk'){
  ai.pause-=dt;
  if(ai.chatPartner){const other=ai.chatPartner,tx=other.position.x-p.position.x,tz=other.position.z-p.position.z,yaw=Math.atan2(tx,tz);let turn=yaw-p.rotation.y;turn=Math.atan2(Math.sin(turn),Math.cos(turn));p.rotation.y+=turn*(1-Math.exp(-3*dt));}
  if(ai.pause<=0){ai.state='walk';ai.walking=true;ai.chatPartner=null;ai.think=3+(i%5);}
 }else if(ai.state==='idle'){
  ai.pause-=dt;if(ai.pause<=0){ai.state='walk';ai.walking=true;ai.think=2+(i%6);}
 }else if(ai.state==='walk'){
  const dx=ai.target.x-p.position.x,dz=ai.target.z-p.position.z,dist=Math.hypot(dx,dz);
  if(dist<.65||ai.think<=0){
   ai.walking=false;const roll=(i*13+Math.floor(now/1000))%10;ai.state=roll<2?'talk':'idle';ai.pause=ai.state==='talk'?2.8+(i%4)*.65:1.3+(i%5)*.8;
   if(ai.state==='talk'){
    let partner=null,best=5.5;
    pedestrians.forEach(q=>{if(q===p||q.userData.ai.state!=='walk')return;const d=q.position.distanceTo(p.position);if(d<best){best=d;partner=q;}});
    ai.chatPartner=partner;
    if(partner){const other=partner.userData.ai;other.state='talk';other.walking=false;other.pause=ai.pause;other.chatPartner=p;}else ai.state='idle';
   }
   ai.activity=npcActivities[ai.profile];
   if(ai.state!=='talk'){
    let chosen=null;
    for(let attempt=0;attempt<10;attempt++){
     const a=ai.phase+attempt*2.17+Math.random()*.55,radius=9+((i+attempt)%4)*4;
     const tx=THREE.MathUtils.clamp(ai.homeX+Math.cos(a)*radius,-116,116),tz=THREE.MathUtils.clamp(ai.homeZ+Math.sin(a)*radius,-100,100);
     if(!blocks.some(b=>Math.abs(tx-b.x)<b.w/2+1.1&&Math.abs(tz-b.z)<b.d/2+1.1)){chosen=new THREE.Vector3(tx,0,tz);break;}
    }
    if(chosen)ai.target.copy(chosen);
   }
  }else{
   let steerX=dx/dist,steerZ=dz/dist;
   pedestrians.forEach(q=>{if(q===p)return;const sx=p.position.x-q.position.x,sz=p.position.z-q.position.z,d2=sx*sx+sz*sz;if(d2>.001&&d2<4.41){const inv=1/Math.sqrt(d2);steerX+=sx*inv*.8;steerZ+=sz*inv*.8;}});
   const length=Math.hypot(steerX,steerZ)||1;steerX/=length;steerZ/=length;
   const step=Math.min(dist,ai.speed*dt),nx=p.position.x+steerX*step,nz=p.position.z+steerZ*step;
   if(!blocks.some(b=>Math.abs(nx-b.x)<b.w/2+.6&&Math.abs(nz-b.z)<b.d/2+.6)){p.position.x=nx;p.position.z=nz;}else ai.think=0;
   const yaw=Math.atan2(steerX,steerZ);let turn=yaw-p.rotation.y;turn=Math.atan2(Math.sin(turn),Math.cos(turn));p.rotation.y+=turn*(1-Math.exp(-5*dt));
  }
 }
 const controller=characterAnimationByTarget.get(p);if(controller)controller.set(ai.walking?'walk':'idle',ai.speed/1.6);
 if(!controller)p.traverse(o=>{if(o.isMesh&&o.userData.limb)o.rotation.x=ai.walking?Math.sin(now*.008+ai.phase)*.42:Math.sin(now*.0015+ai.phase)*.035;});
});
cars.forEach((c,i)=>{c.position.x+=dt*(i%2?2.2:-1.8);if(c.position.x>125)c.position.x=-125;if(c.position.x< -125)c.position.x=125;});
// Wind, weather and atmosphere animation.
windTrees.forEach((tree,i)=>{tree.rotation.z=Math.sin(now*.00055+i*1.7)*(.012+weatherStrength*.025);});
cloudGroup.position.x=Math.sin(now*.000012)*7;
if(weatherStrength>0){
 const positions=rainGeometry.attributes.position.array;
 for(let i=0;i<rainCount;i++){const j=i*3;positions[j+1]-=dt*(weatherMode==='storm'?27:18);positions[j]+=dt*(weatherMode==='storm'?2.2:.7);if(positions[j+1]<.1){positions[j+1]=28+Math.random()*5;positions[j]=(Math.random()-.5)*150;positions[j+2]=(Math.random()-.5)*150;}}
 rainGeometry.attributes.position.needsUpdate=true;
}
const t=(state.hour+state.minute/60)/24;const lighting=sampleSky(t);
sun.intensity=lighting.sun;sun.position.set(-35+Math.cos(t*Math.PI*2)*18,12+lighting.sun*18,28);
scene.background.copy(lighting.sky);scene.fog.color.copy(lighting.fog);if(weatherMode!=='fog'){scene.fog.near=weatherMode==='storm'?38:58;scene.fog.far=weatherMode==='storm'?125:190;}if(weatherMode==='cloudy'||weatherMode==='rain'||weatherMode==='storm')sun.intensity=lighting.sun*(weatherMode==='storm'?.42:.72);else sun.intensity=lighting.sun;
const nightFactor=THREE.MathUtils.clamp((.34-lighting.sun)/.34,0,1);scene.traverse(o=>{if(o.userData.nightWindow&&o.material)o.material.opacity=nightFactor*.82;});
scene.children.find(o=>o.isHemisphereLight).intensity=lighting.hemi;
composer.render();}
requestAnimationFrame(animate);
setInterval(saveGame,15000);
addEventListener('pagehide',saveGame);
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveGame();});
saveGame();

