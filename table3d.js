/* TRECE meja 3D – tahap 2a: meja + tangan pemain (Three.js r128) */
(function(){
if(!window.THREE)return;
window.startBgCanvas=function(){}; // animasi latar lama dimatikan
const W=1280,H=720,game=document.getElementById('game');
const stage=document.createElement('div');stage.id='stage3d';game.prepend(stage);
const R=new THREE.WebGLRenderer({antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputEncoding=THREE.sRGBEncoding;stage.appendChild(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color(0x0b0d0c);
const C=new THREE.PerspectiveCamera(38,W/H,.1,100);C.position.set(0,10,7.2);C.lookAt(0,0,.9);
function fit(){const s=Math.min(innerWidth/W,innerHeight/H);stage.style.transform=`translate(-50%,-50%) scale(${s})`;R.setPixelRatio(Math.min(devicePixelRatio*s,2));R.setSize(W,H,false)}
addEventListener('resize',fit);fit();
S.add(new THREE.HemisphereLight(0xfff4e0,0x101410,.55));
const L=new THREE.SpotLight(0xffe9c4,1.35,40,.8,.6,1);L.position.set(0,14,2);L.target.position.set(0,0,.5);L.castShadow=true;L.shadow.mapSize.set(1024,1024);L.shadow.bias=-.0004;S.add(L,L.target);
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
const felt=cv(256,256,(g,w,h)=>{g.fillStyle='#1f3b30';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.07)';g.fillRect(Math.random()*w,Math.random()*h,1,1)}});
felt.wrapS=felt.wrapT=THREE.RepeatWrapping;felt.repeat.set(6,4);
const table=new THREE.Mesh(new THREE.PlaneGeometry(15,9.4),new THREE.MeshStandardMaterial({map:felt,roughness:.95}));table.rotation.x=-Math.PI/2;table.receiveShadow=true;S.add(table);
const wood=new THREE.MeshStandardMaterial({color:0x2a1e16,roughness:.5});
[[0,-4.9,15.8,.4],[0,4.9,15.8,.4],[-7.7,0,.4,10.2],[7.7,0,.4,10.2]].forEach(([x,z,w,d])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,.35,d),wood);m.position.set(x,.17,z);m.receiveShadow=true;S.add(m)});
const cache={};
function faceTex(c,blk){const k=c.id+(blk?'?':'');return cache[k]||(cache[k]=cv(256,358,(g,w,h)=>{const sym=c.isJoker?'★':SUITS[c.suit],v=c.isJoker?'J':blk?'?':String(c.val);
g.fillStyle='#f4efe6';g.fillRect(0,0,w,h);g.strokeStyle='rgba(28,28,28,.14)';g.lineWidth=3;g.strokeRect(14,14,w-28,h-28);
g.fillStyle=(c.suit===0||c.suit===2)?'#a3333d':'#1c1c1c';g.textAlign='center';g.font='bold 54px Georgia,serif';g.fillText(v,44,70);g.font='40px Georgia,serif';g.fillText(sym,44,112);
g.save();g.translate(w-44,h-70);g.rotate(Math.PI);g.font='bold 54px Georgia,serif';g.fillText(v,0,0);g.font='40px Georgia,serif';g.fillText(sym,0,42);g.restore();
g.font='130px Georgia,serif';g.fillText(sym,w/2,h/2+46)}))}
const backTex=cv(256,358,(g,w,h)=>{g.fillStyle='#4e1820';g.fillRect(0,0,w,h);g.strokeStyle='#b8945a';g.lineWidth=2;g.strokeRect(16,16,w-32,h-32);g.save();g.beginPath();g.rect(26,26,w-52,h-52);g.clip();g.globalAlpha=.32;g.beginPath();for(let i=-h;i<w+h;i+=20){g.moveTo(i,0);g.lineTo(i+h,h);g.moveTo(i,0);g.lineTo(i-h,h)}g.stroke();g.restore()});
const geo=new THREE.BoxGeometry(.66,.008,.92),edge=new THREE.MeshStandardMaterial({color:0xe9e2d4,roughness:.7}),backMat=new THREE.MeshStandardMaterial({map:backTex,roughness:.6});
function mk(){const m=new THREE.Mesh(geo,[edge,edge,new THREE.MeshStandardMaterial({roughness:.55}),backMat,edge,edge]);m.rotation.order='XYZ';m.castShadow=m.receiveShadow=true;m.position.set(0,.05,.3);m.rotation.z=Math.PI;S.add(m);return m}
const tw=[];
const stop=m=>{for(let i=tw.length-1;i>=0;i--)if(tw[i].m===m)tw.splice(i,1)};
function go(m,p,r,d=380,del=0){stop(m);tw.push({m,b:p,rb:r,d,t0:performance.now()+del,a:new THREE.Vector3(),ra:new THREE.Euler(),st:0})}
function tick(now){if(game.classList.contains('show')){for(let i=tw.length-1;i>=0;i--){const o=tw[i];let k=(now-o.t0)/o.d;if(k<0)continue;if(!o.st){o.st=1;o.a.copy(o.m.position);o.ra.copy(o.m.rotation)}if(k>1)k=1;const e=1-Math.pow(1-k,3);
o.m.position.lerpVectors(o.a,o.b,e);o.m.rotation.set(o.ra.x+(o.rb[0]-o.ra.x)*e,o.ra.y+(o.rb[1]-o.ra.y)*e,o.ra.z+(o.rb[2]-o.ra.z)*e);if(k==1)tw.splice(i,1)}R.render(S,C)}requestAnimationFrame(tick)}
requestAnimationFrame(tick);
let meshes={},hand=[];
function lay(skip){const n=hand.length;hand.forEach((m,i)=>{if(m===skip)return;const t=i-(n-1)/2,k=t*t*.005-(m.userData.sel?.32:0);go(m,new THREE.Vector3(t*.44,.85+i*.007-.81*k,3.67+i*.0097+.58*k),[.95,-t*.045,0],380,m.userData.fresh?i*40:0);m.userData.fresh=0})}
function sync(){
  if(!G){for(const id in meshes)S.remove(meshes[id]);meshes={};hand=[];return}
  const ms=G.mySlot,cards=G.hands[ms]||[],bid=G.phase==="bid",ap=activePowers;
  const blk=!!(ap&&ap.blackout&&ap.blackoutCasterSlot!==ms),seen={};
  hand=cards.map((c,i)=>{let m=meshes[c.id];if(!m){m=meshes[c.id]=mk();m.userData.fresh=1}
    const key=c.id+(blk?'?':'');if(m.userData.key!==key){m.material[2].map=faceTex(c,blk);m.material[2].needsUpdate=true;m.userData.key=key}
    m.userData.i=i;m.userData.sel=!!(G.selected&&G.selected.includes(i));m.material[2].color.setScalar(bid&&c.val!==3?.45:1);seen[c.id]=1;return m});
  for(const id in meshes)if(!seen[id]){S.remove(meshes[id]);delete meshes[id]}
  if(!drag)lay();
}
const _rg=window.renderGame;window.renderGame=function(){const r=_rg.apply(this,arguments);try{sync()}catch(err){console.error(err)}return r};
const ray=new THREE.Raycaster(),mv=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.9),hit=new THREE.Vector3();let drag=null;
function aim(e){const b=R.domElement.getBoundingClientRect();mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(mv,C)}
document.addEventListener('pointerdown',e=>{if(!G||!game.classList.contains('show')||e.target.closest('button,input,a,[onclick]'))return;aim(e);const h=ray.intersectObjects(hand)[0];if(!h)return;e.preventDefault();drag={m:h.object,x:e.clientX,y:e.clientY,mv:0}},true);
addEventListener('pointermove',e=>{if(!drag||!G)return;if(!drag.mv&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.mv=1;aim(e);if(!ray.ray.intersectPlane(plane,hit))return;
  const m=drag.m,n=hand.length;stop(m);m.position.set(hit.x,.9,3.92);m.rotation.set(.95,0,0);const to=Math.max(0,Math.min(n-1,Math.round(hit.x/.44+(n-1)/2))),from=hand.indexOf(m);
  if(to!==from){const arr=G.hands[G.mySlot],ids=new Set((G.selected||[]).map(i=>arr[i]&&arr[i].id));arr.splice(to,0,arr.splice(from,1)[0]);hand.splice(to,0,hand.splice(from,1)[0]);
    G.selected=arr.reduce((a,c,i)=>(ids.has(c.id)&&a.push(i),a),[]);hand.forEach((h,i)=>h.userData.i=i);lay(m)}});
function end(){if(!drag)return;const d=drag;drag=null;if(!d.mv&&typeof toggleCard==='function')toggleCard(d.m.userData.i);else renderGame()}
addEventListener('pointerup',end);addEventListener('pointercancel',end);
})();
