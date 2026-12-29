import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
app.innerHTML = `
  <div id="game">
    <div class="topbar">
      <div class="brand"><span class="brand-mark">M</span><div><b>METRO LIFE</b><small>REAL WORLD SIMULATOR</small></div></div>
      <div class="stat"><small>WALLET</small><b id="money">Rp 2.500.000</b></div>
      <div class="stat"><small>DAY 01 · 08:30</small><b>MONDAY</b></div>
      <button id="menuBtn" class="menu-btn">☰</button>
    </div>
    <div id="scene"></div>
    <div class="location"><span class="dot"></span><div><b>NEW HORIZON</b><small>Residential District</small></div></div>
    <div class="needs"><div><span>HUNGER</span><i><em style="width:82%"></em></i></div><div><span>ENERGY</span><i><em style="width:94%"></em></i></div><div><span>HYGIENE</span><i><em style="width:76%"></em></i></div></div>
    <div class="controls"><div class="joystick"><span></span></div><div class="actions"><button>RUN</button><button>INTERACT</button></div></div>
    <div class="toast" id="toast">Welcome to Metro Life</div>
    <div class="menu hidden" id="menu"><div class="menu-card"><button id="closeMenu">✕</button><h2>YOUR LIFE</h2><p>Build your future, one day at a time.</p><div class="menu-grid"><button>CHARACTER</button><button>INVENTORY</button><button>BUSINESS</button><button>BANKING</button><button>INVESTMENT</button><button>PROPERTY</button></div></div></div>
  </div>`;

const host = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#9bc4d3');
scene.fog = new THREE.Fog('#9bc4d3', 38, 145);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 250);
camera.position.set(0, 7, 12);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9efff, 0x59604c, 2.0));
const sun = new THREE.DirectionalLight(0xffe5bf, 3.2);
sun.position.set(-18, 28, 12); sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-30; sun.shadow.camera.right=30; sun.shadow.camera.top=30; sun.shadow.camera.bottom=-30;
scene.add(sun);

const mat=(color,roughness=0.85)=>new THREE.MeshStandardMaterial({color,roughness});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),mat('#718b70'));
ground.rotation.x=-Math.PI/2; ground.position.y=-0.06; ground.receiveShadow=true; scene.add(ground);

function box(w,h,d,x,y,z,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
const roadMat=mat('#343c42'), sidewalk=mat('#b9b9ad'), glass=new THREE.MeshStandardMaterial({color:'#8eb9c5',metalness:.25,roughness:.22}), wallColors=['#d8c8ae','#c4d0d0','#b7c5b5','#d5b8a3'];
box(220,.08,13,0,0,0,roadMat);
for(let x=-105;x<110;x+=8) box(3,.012,.12,x,.05,0,mat('#e5d8a9'));
box(220,.18,3,0,.03,8,sidewalk); box(220,.18,3,0,.03,-8,sidewalk);

function building(x,z,w,d,h,color,kind='shop'){
 const base=box(w,h,d,x,h/2,z,mat(color));
 box(w+.25,.22,d+.25,x,h+.11,z,mat('#424d52'));
 const floors=Math.max(2,Math.floor(h/3));
 for(let f=1;f<floors;f++) for(let xx=x-w/2+1.1;xx<x+w/2-.5;xx+=2.2){
  const win=new THREE.Mesh(new THREE.BoxGeometry(1.15,1.15,.08),glass);win.position.set(xx,f*3,z-d/2-.045);scene.add(win);
 }
 if(kind==='shop'){box(w*.72,1.8,.12,x,1.05,z-d/2-.09,glass);box(w*.8,.22,.35,x,h*.35,z-d/2-.22,mat('#d7a85c'));}
}
building(-12,-15,13,11,13,'#d9c8ad'); building(7,-17,15,12,19,'#b8c8c8'); building(25,-14,12,10,10,'#c8b9a8','shop');
building(-26,16,15,12,16,'#c3d0c2'); building(-7,17,12,11,11,'#d7c2aa','shop'); building(15,18,16,13,22,'#b7c6cc');
building(31,18,12,11,14,'#d6c4ad','shop');
function tree(x,z){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,2,7),mat('#70513b'));trunk.position.set(x,1,z);scene.add(trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(1.45,9,7),mat('#477b55'));crown.position.set(x,3,z);crown.scale.set(1,1.15,1);crown.castShadow=true;scene.add(crown);}
for(let x=-38;x<40;x+=9){tree(x,10);tree(x,-10);}
const avatar=new THREE.Group();scene.add(avatar);
const skin=mat('#c78c68'), shirt=mat('#365c70'), pants=mat('#27313b');
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.85,4,8),shirt);torso.position.y=1.55;avatar.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),skin);head.position.y=2.35;avatar.add(head);
for(const s of [-1,1]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.72,3,7),pants);leg.position.set(s*.19,.55,0);avatar.add(leg);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.68,3,7),shirt);arm.position.set(s*.53,1.55,0);arm.rotation.z=s*.12;avatar.add(arm);}
avatar.position.set(0,0,4);
camera.lookAt(0,1,0);

let move={x:0,z:0}, dragging=false,last={x:0,y:0},yaw=0;
const keys=new Set();window.addEventListener('keydown',e=>keys.add(e.key.toLowerCase()));window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;last={x:e.clientX,y:e.clientY};});
window.addEventListener('pointerup',()=>dragging=false);
window.addEventListener('pointermove',e=>{if(dragging&&e.target===renderer.domElement)yaw-=(e.clientX-last.x)*.004,last={x:e.clientX,y:e.clientY};});
const joystick=document.querySelector('.joystick');joystick.addEventListener('pointerdown',e=>{joystick.setPointerCapture(e.pointerId);move={x:0,z:0};});
joystick.addEventListener('pointermove',e=>{if(e.buttons){const r=joystick.getBoundingClientRect();move.x=THREE.MathUtils.clamp((e.clientX-(r.left+r.width/2))/38,-1,1);move.z=THREE.MathUtils.clamp((e.clientY-(r.top+r.height/2))/38,-1,1);}});
joystick.addEventListener('pointerup',()=>move={x:0,z:0});
const toast=document.querySelector('#toast');
function notify(t){toast.textContent=t;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1800);}
document.querySelector('#menuBtn').onclick=()=>document.querySelector('#menu').classList.remove('hidden');
document.querySelector('#closeMenu').onclick=()=>document.querySelector('#menu').classList.add('hidden');
document.querySelectorAll('.menu-grid button').forEach(b=>b.onclick=()=>notify(b.textContent+' — coming in the next development phase'));
document.querySelector('.actions button:last-child').onclick=()=>notify('No nearby interaction yet');
let prev=performance.now();
function resize(){const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));}
window.addEventListener('resize',resize);resize();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-prev)/1000,.05);prev=now;
 let x=move.x,z=move.z;if(keys.has('w')||keys.has('arrowup'))z-=1;if(keys.has('s')||keys.has('arrowdown'))z+=1;if(keys.has('a')||keys.has('arrowleft'))x-=1;if(keys.has('d')||keys.has('arrowright'))x+=1;
 const v=new THREE.Vector3(x,0,z);if(v.length()>1)v.normalize();v.applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
 avatar.position.addScaledVector(v,dt*4);if(v.lengthSq()>.01)avatar.rotation.y=Math.atan2(v.x,v.z);
 const desired=new THREE.Vector3(avatar.position.x-Math.sin(yaw)*9,6,avatar.position.z-Math.cos(yaw)*9);camera.position.lerp(desired,1-Math.exp(-5*dt));camera.lookAt(avatar.position.x,1.3,avatar.position.z);
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
