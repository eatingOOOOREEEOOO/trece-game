/* TRECE meja 3D – tahap 2a: meja + tangan pemain (Three.js r128) */
(function(){
if(!window.THREE)return;
window.startBgCanvas=function(){};window.T3=true;let dirty=2; // animasi latar lama dimatikan
const W=1280,H=720,game=document.getElementById('game');
const stage=document.createElement('div');stage.id='stage3d';game.prepend(stage);
const ui=document.createElement('div');ui.id='t3ui';game.appendChild(ui);
['chipBar','actRow','comboHint','gstat','comboBadge','notif','powerBar','shopBtn','emoteBtn','emotePicker'].forEach(id=>{const e=document.getElementById(id);if(e)ui.appendChild(e)});
const R=new THREE.WebGLRenderer({antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.25;stage.appendChild(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color(0x0b0d0c);
const C=new THREE.PerspectiveCamera(38,W/H,.1,100);const cam={t0:0,a:new THREE.Vector3(0,16,13),b:new THREE.Vector3(0,10,7.2)};C.position.copy(cam.b);C.lookAt(0,0,.9);let inGame=false;
function fit(){const s=Math.min(innerWidth/W,innerHeight/H);stage.style.transform=ui.style.transform=`translate(-50%,-50%) scale(${s})`;R.setPixelRatio(Math.min(devicePixelRatio*s,2));R.setSize(W,H,false);dirty=2}
addEventListener('resize',fit);fit();
S.add(new THREE.HemisphereLight(0xfff4e0,0x101410,.55));{const rim=new THREE.DirectionalLight(0xa8c0ff,.45);rim.position.set(0,4,-8);S.add(rim)}
const L=new THREE.SpotLight(0xffe9c4,1.35,40,.8,.6,1);L.position.set(0,14,2);L.target.position.set(0,0,.5);L.castShadow=true;L.shadow.mapSize.set(1024,1024);L.shadow.bias=-.0004;S.add(L,L.target);
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
const felt=cv(256,256,(g,w,h)=>{g.fillStyle='#1f3b30';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.07)';g.fillRect(Math.random()*w,Math.random()*h,1,1)}});
felt.wrapS=felt.wrapT=THREE.RepeatWrapping;
const fib=cv(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const x=Math.random()*w,y=Math.random()*h,a=Math.random()*Math.PI,l=2+Math.random()*5;g.strokeStyle=Math.random()<.5?'rgba(255,255,255,.5)':'rgba(0,0,0,.5)';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}});fib.wrapS=fib.wrapT=THREE.RepeatWrapping;
const A=3.2,RI=4.6,RC=4.98;
function stad(R,y,n=64){const q=[];for(let i=0;i<=n;i++){const t=-Math.PI/2+Math.PI*i/n;q.push(new THREE.Vector3(A+R*Math.cos(t),y,R*Math.sin(t)))}
for(let i=1;i<6;i++)q.push(new THREE.Vector3(A-(2*A)*i/6,y,R));
for(let i=0;i<=n;i++){const t=Math.PI/2+Math.PI*i/n;q.push(new THREE.Vector3(-A+R*Math.cos(t),y,R*Math.sin(t)))}
for(let i=1;i<6;i++)q.push(new THREE.Vector3(-A+(2*A)*i/6,y,-R));return q}
const sh=new THREE.Shape(stad(RI,0).map(v=>new THREE.Vector2(v.x,-v.z)));
felt.repeat.set(.45,.45);fib.repeat.set(1.4,1.4);
const table=new THREE.Mesh(new THREE.ShapeGeometry(sh,24),new THREE.MeshStandardMaterial({map:felt,bumpMap:fib,bumpScale:.018,roughness:.95}));table.rotation.x=-Math.PI/2;table.receiveShadow=true;S.add(table);
const lea=new THREE.MeshPhysicalMaterial({color:0x2a1d17,roughness:.48,clearcoat:.4,clearcoatRoughness:.4}),brass=new THREE.MeshStandardMaterial({color:0xb8945a,metalness:.85,roughness:.32}),dark=new THREE.MeshStandardMaterial({color:0x0b0a09,roughness:.8});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,30),new THREE.MeshStandardMaterial({color:0x0d0f0e,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=-.03;floor.receiveShadow=true;S.add(floor);
const rail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stad(RC,0,48),true),220,.42,18,true),lea);rail.scale.y=.72;rail.position.y=.3;rail.castShadow=rail.receiveShadow=true;S.add(rail);
S.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stad(RI+.02,.02,48),true),220,.025,8,true),brass));
S.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stad(RI-.75,.012,48),true),220,.012,6,true),new THREE.MeshStandardMaterial({color:0xf4efe6,roughness:.8,transparent:true,opacity:.28})));
[[-4.4,-RC],[0,-RC],[4.4,-RC],[-4.4,RC],[4.4,RC],[A+RC,0],[-A-RC,0]].forEach(([x,z])=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(.2,.032,10,28),brass),hole=new THREE.Mesh(new THREE.CircleGeometry(.2,28),dark);
ring.rotation.x=hole.rotation.x=-Math.PI/2;ring.position.set(x,.6,z);hole.position.set(x,.612,z);S.add(ring,hole)});
const cache={};
function faceTex(c,blk){const k=c.id+(blk?'?':'');return cache[k]||(cache[k]=cv(256,358,(g,w,h)=>{const sym=c.isJoker?'★':SUITS[c.suit],v=c.isJoker?'J':blk?'?':String(c.val);
g.fillStyle='#f4efe6';g.fillRect(0,0,w,h);g.strokeStyle='rgba(28,28,28,.14)';g.lineWidth=3;g.strokeRect(14,14,w-28,h-28);
g.fillStyle=(c.suit===0||c.suit===2)?'#a3333d':'#1c1c1c';g.textAlign='center';g.font='bold 54px Georgia,serif';g.fillText(v,44,70);g.font='40px Georgia,serif';g.fillText(sym,44,112);
g.save();g.translate(w-44,h-70);g.rotate(Math.PI);g.font='bold 54px Georgia,serif';g.fillText(v,0,0);g.font='40px Georgia,serif';g.fillText(sym,0,42);g.restore();
g.font='130px Georgia,serif';g.fillText(sym,w/2,h/2+46)}))}
const backTex=cv(256,358,(g,w,h)=>{g.fillStyle='#4e1820';g.fillRect(0,0,w,h);g.strokeStyle='#b8945a';g.lineWidth=2;g.strokeRect(16,16,w-32,h-32);g.save();g.beginPath();g.rect(26,26,w-52,h-52);g.clip();g.globalAlpha=.32;g.beginPath();for(let i=-h;i<w+h;i+=20){g.moveTo(i,0);g.lineTo(i+h,h);g.moveTo(i,0);g.lineTo(i-h,h)}g.stroke();g.restore()});
const CW=.66,CH=.92,edge=new THREE.MeshStandardMaterial({color:0xe9e2d4,roughness:.7});
function roundGeo(g,r){const p=g.attributes.position,hw=CW/2,hh=CH/2;for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);if(Math.abs(x)>hw-r-1e-4&&Math.abs(z)>hh-r-1e-4){const cx=Math.sign(x)*(hw-r),cz=Math.sign(z)*(hh-r),dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d>r){p.setX(i,cx+dx*r/d);p.setZ(i,cz+dz*r/d)}}}g.computeVertexNormals();return g}
const geo=roundGeo(new THREE.BoxGeometry(CW,.008,CH,16,1,22),.07);
function bendMat(mat,u){mat.onBeforeCompile=sh=>{sh.uniforms.uBend=u;sh.vertexShader='uniform float uBend;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=uBend*(1.0-transformed.z*transformed.z/0.2116);')};return mat}
function mk(){const u={value:0},pm=map=>bendMat(new THREE.MeshPhysicalMaterial({map,roughness:.42,clearcoat:.5,clearcoatRoughness:.3}),u),e=bendMat(edge.clone(),u);
const m=new THREE.Mesh(geo,[e,e,pm(null),pm(backTex),e,e]);m.userData.u=u;m.rotation.order='XYZ';m.castShadow=m.receiveShadow=true;m.position.set(0,.05,.3);m.rotation.z=Math.PI;S.add(m);return m}
const tw=[];
const stop=m=>{for(let i=tw.length-1;i>=0;i--)if(tw[i].m===m)tw.splice(i,1)};
function go(m,p,r,d=380,del=0,arc=0){stop(m);tw.push({m,b:p,rb:r,d,arc,t0:performance.now()+del,a:new THREE.Vector3(),ra:new THREE.Euler(),st:0})}
const LB=new THREE.Color(0xffe9c4),LRED=new THREE.Color(0xff8f86),LBOMB=new THREE.Color(0xffb38a),lcol=new THREE.Color();let pokerEl=null,shakeT=0,shakePow=0,flashT=0;
function fx(now){if(!pokerEl)pokerEl=document.getElementById('pokerIntenseOverlay');let it=1.35;lcol.copy(LB);
  if(pokerEl&&pokerEl.classList.contains('active')){const w=.5+.5*Math.sin(now/380);lcol.lerp(LRED,.35*w);it=1.2+.2*w}
  try{if(G&&activePowers&&activePowers.blackout&&activePowers.blackoutCasterSlot!==G.mySlot)it*=.5}catch(e){}
  if(flashT){const k=(now-flashT)/700;if(k>=0){if(k<1){const f=(1-k)*(1-k);it+=1.8*f;lcol.lerp(LBOMB,.5*f)}else flashT=0}}
  L.intensity=it;L.color.copy(lcol);
  if(shakeT&&!cam.t0){const k=(now-shakeT)/600;if(k>=0){if(k<1){const a=shakePow*(1-k)*(1-k);C.position.set(cam.b.x+(Math.random()-.5)*a*2,cam.b.y+(Math.random()-.5)*a,cam.b.z+(Math.random()-.5)*a*2)}else{C.position.copy(cam.b);shakeT=0}C.lookAt(0,0,.9)}}}
function tick(now){if(game.classList.contains('show')){for(let i=tw.length-1;i>=0;i--){const o=tw[i];let k=(now-o.t0)/o.d;if(k<0)continue;if(!o.st){o.st=1;o.a.copy(o.m.position);o.ra.copy(o.m.rotation)}if(k>1)k=1;const e=k==1?1:1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2),ey=1-Math.pow(1-k,3),pp=o.m.position;
pp.set(o.a.x+(o.b.x-o.a.x)*e,o.a.y+(o.b.y-o.a.y)*ey+Math.sin(Math.PI*k)*o.arc,o.a.z+(o.b.z-o.a.z)*e);
o.m.rotation.set(o.ra.x+(o.rb[0]-o.ra.x)*e+(o.arc?Math.sin(Math.PI*k)*.35:0),o.ra.y+(o.rb[1]-o.ra.y)*e,o.ra.z+(o.rb[2]-o.ra.z)*ey);
if(o.m.userData.u)o.m.userData.u.value=(o.m.userData.rest||0)+(o.arc?Math.sin(Math.PI*k)*.08:0);if(k==1)tw.splice(i,1)}if(cam.t0){const k=Math.min(1,(now-cam.t0)/1500),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;C.position.lerpVectors(cam.a,cam.b,e);C.lookAt(0,0,.9);if(k==1)cam.t0=0}if(tw.length||cam.t0||shakeT||flashT||drag||dirty||(pokerEl&&pokerEl.classList.contains('active'))){fx(now);R.render(S,C);if(dirty)dirty--}}requestAnimationFrame(tick)}
requestAnimationFrame(tick);
let meshes={},hand=[];
function lay(skip,st=0){const n=hand.length;hand.forEach((m,i)=>{if(m===skip)return;m.userData.rest=.008;const t=i-(n-1)/2,k=t*t*.005-(m.userData.sel?.42:0);go(m,new THREE.Vector3(t*.44,.85+t*.0162-.81*k,3.67+t*.0227+.58*k),[.95,-t*.045,0],380,st?i*st:(m.userData.fresh?i*40:0));m.userData.fresh=0})}
const opp={1:[],2:[],3:[]},prev={},plateEls={};let pile=[],pileH=.03,comboKey='';
const esc=t=>String(t).replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';');
[0,1,2,3].forEach(r=>{const d=document.createElement('div');d.className='t3-plate t3-p'+r;ui.appendChild(d);plateEls[r]=d});
const rel=p=>(p-G.mySlot+4)%4;
function layOpp(r,st=0,off=0){const a=opp[r],n=a.length;a.forEach((m,i)=>{const t=i-(n-1)/2,o=t*.17,y=.02+i*.012;
  const pos=r==2?new THREE.Vector3(o,y,-3.8):new THREE.Vector3(r==1?-5.4:5.4,y,.2+(r==1?-o:o));go(m,pos,[0,(r==2?0:Math.PI/2)+t*.03,Math.PI],380,st?off+i*st:0)})}
function toPile(ms){const a=(Math.random()-.5)*.8,ox=(Math.random()-.5)*.5,oz=(Math.random()-.5)*.4,n=ms.length;
  pile.forEach(l=>l.forEach(m=>m.material[2].color.multiplyScalar(.86)));
  ms.forEach((m,i)=>{m.userData.rest=0;m.material[2].color.setScalar(1);const lx=(i-(n-1)/2)*.27;go(m,new THREE.Vector3(ox+Math.cos(a)*lx,pileH+i*.012,.3+oz-Math.sin(a)*lx),[0,a+(Math.random()-.5)*.12,0],560,i*70,1.1)});
  pileH+=n*.012+.004;pile.push(ms);if(pile.length>6)pile.shift().forEach(m=>S.remove(m))}
function sweep(){const all=pile.flat();all.forEach((m,i)=>go(m,new THREE.Vector3(-10,.05+i*.012,m.position.z-1),[0,m.rotation.y,0],520,i*15));setTimeout(()=>all.forEach(m=>S.remove(m)),800);pile=[];pileH=.03;inPile.clear()}
let bidN=0;const inPile=new Set();
function fly(src,cards,ms){cards=cards.filter(c=>!inPile.has(c.id));if(!cards.length)return;const out=cards.map(c=>{let m;inPile.add(c.id);
  if(src===ms&&meshes[c.id]){m=meshes[c.id];delete meshes[c.id]}
  else if(src>=0&&src!==ms&&opp[rel(src)].length)m=opp[rel(src)].pop();
  else{m=mk();m.position.set(0,1.5,1)}
  m.material[2].map=faceTex(c,false);m.material[2].needsUpdate=true;m.material[2].emissive.setHex(0);return m});
  if(src>=0&&src!==ms)layOpp(rel(src));toPile(out)}
function syncPile(ms){const bp=G.bidPlays||[];if(bp.length<bidN)bidN=0;while(bidN<bp.length){const e=bp[bidN++];fly(e.pidx,e.cards||[],ms)}
  const cc=G.currentCombo,cards=(cc&&cc.cards)||[],key=cards.map(c=>c.id).join(',');
  if(key!==comboKey){comboKey=key;
    if(!cards.length)sweep();else{let src=-1;for(let p=0;p<4;p++){const n=(G.hands[p]||[]).length;if(prev[p]!=null&&n<prev[p])src=p}
      fly(src,cards,ms)}}
  for(let p=0;p<4;p++)prev[p]=(G.hands[p]||[]).length}
function syncOpp(ms){for(let p=0;p<4;p++){const r=rel(p),n=(G.hands[p]||[]).length;if(p!==ms){const a=opp[r];let ch=0;
  while(a.length<n){a.push(mk());ch=1}while(a.length>n){S.remove(a.pop());ch=1}if(ch)layOpp(r)}
  const pl=G.players[p],done=G.finished.includes(p),cs=(typeof chipSession!=='undefined'&&chipSession[pl.id])?chipSession[pl.id].chips:null;
  plateEls[r].innerHTML=`<div class="t3-av">${esc(pl.name[0].toUpperCase())}</div><div><div class="t3-nm">${esc(pl.name)}</div><div class="t3-ct">${done?'Selesai #'+(G.finished.indexOf(p)+1):n+' kartu'}${p===ms&&G.phase==='bid'&&G.bidDone?' · Fase BID '+G.bidDone.filter(Boolean).length+'/4':''}${cs!=null?' · '+cs.toLocaleString('id-ID')+' chip':''}</div></div>`;
  plateEls[r].classList.toggle('on',G.current===p&&!done)}}
function clearAll(){for(const id in meshes)S.remove(meshes[id]);meshes={};hand=[];[1,2,3].forEach(r=>{opp[r].forEach(m=>S.remove(m));opp[r].length=0;plateEls[r].innerHTML=''});
  pile.flat().forEach(m=>S.remove(m));pile=[];pileH=.03;comboKey='';bidN=0;inPile.clear();plateEls[0].innerHTML='';inGame=false;for(const k in prev)delete prev[k]}
function sync(){
  dirty=2;if(!G){clearAll();return}
  if(!inGame){inGame=true;C.position.copy(cam.a);cam.t0=performance.now()}
  syncPile(G.mySlot);
  const ms=G.mySlot,cards=G.hands[ms]||[],bid=G.phase==="bid",ap=activePowers;
  const blk=!!(ap&&ap.blackout&&ap.blackoutCasterSlot!==ms),seen={};
  hand=cards.map((c,i)=>{let m=meshes[c.id];if(!m){m=meshes[c.id]=mk();m.userData.fresh=1}
    const key=c.id+(blk?'?':'');if(m.userData.key!==key){m.material[2].map=faceTex(c,blk);m.material[2].needsUpdate=true;m.userData.key=key}
    m.userData.i=i;m.userData.sel=!!(G.selected&&G.selected.includes(i));m.material[2].emissive.setHex(m.userData.sel?0x3a2a0e:0);m.material[2].color.setScalar(bid&&c.val!==3?.45:1);seen[c.id]=1;return m});
  for(const id in meshes)if(!seen[id]){S.remove(meshes[id]);delete meshes[id]}
  if(!drag)lay();
  syncOpp(ms);
}
window.runSlideInDeal=function(h,onDone){try{sync();const all=[...hand,...opp[1],...opp[2],...opp[3]];
  all.forEach((m,k)=>{stop(m);m.position.set(0,.05+k*.009,.3);m.rotation.set(0,0,Math.PI)});
  const D=55;lay(null,D*4);[1,2,3].forEach(r=>layOpp(r,D*4,r*D));
  const n=Math.max(hand.length,13);let c=0;const iv=setInterval(()=>{try{if(typeof SFX!=='undefined'&&SFX.cardDeal)SFX.cardDeal()}catch(e){}if(++c>=n)clearInterval(iv)},D*4);
  setTimeout(onDone,n*D*4+450)}catch(err){console.error(err);onDone()}};
window.showEmoteBubble=function(name,emoji,text,isMe){const el=document.createElement('div');el.className='emote-bubble t3-eb';
  let r=0;if(!isMe&&G){for(let p=0;p<4;p++)if(p!==G.mySlot&&G.players[p]&&G.players[p].name===name)r=rel(p)}
  el.classList.add('t3-eb'+(isMe?0:r||2));
  el.innerHTML=`<div class="eb-name">${isMe?'Kamu':esc(name)}</div>${emoji?`<div class="eb-emoji">${esc(emoji)}</div>`:''}${text?`<div class="eb-text">${esc(text)}</div>`:''}`;
  ui.appendChild(el);setTimeout(()=>el.remove(),3400)};
window.triggerBombEffect=function(isPoker){const t=performance.now()+450;shakeT=flashT=t;shakePow=isPoker?.24:.15;
  setTimeout(()=>pile.slice(0,-1).forEach(l=>l.forEach(m=>{m.rotation.y+=(Math.random()-.5)*.25;m.position.x+=(Math.random()-.5)*.12;m.position.z+=(Math.random()-.5)*.12;dirty=2})),450);
  const lbl=document.getElementById('bombLabelEl');if(lbl){lbl.textContent=isPoker?'Bom poker':'Bom';lbl.classList.remove('active');void lbl.offsetWidth;lbl.classList.add('active');setTimeout(()=>lbl.classList.remove('active'),1500)}};
function spyBox(inner){const o=document.getElementById('spyOverlay');if(o)o.remove();const ov=document.createElement('div');ov.id='spyOverlay';ov.className='t3-spy';ov.innerHTML=`<div class="t3-spy-box">${inner}</div>`;document.body.appendChild(ov);return ov}
window._showSpyOverlay=function(name,hand){const ov=spyBox(`<div class="t3-spy-t">Tangan ${esc(name)}</div><div class="t3-spy-cards">${(hand||[]).map(c=>`<span class="t3-mini${(c.suit===0||c.suit===2)?' r':''}">${c.isJoker?'★':esc(String(c.val))}<i>${c.isJoker?'':SUITS[c.suit]}</i></span>`).join('')}</div><div class="t3-spy-s">Menghilang dalam 5 detik. Ketuk untuk menutup.</div>`);ov.onclick=()=>ov.remove();setTimeout(()=>ov.remove(),5000)};
window._showSpyOverlayLoading=function(name){const ov=spyBox(`<div class="t3-spy-t">Mengintip tangan ${esc(name)}…</div>`);setTimeout(()=>ov.remove(),6000)};
const _rg=window.renderGame;window.renderGame=function(){const r=_rg.apply(this,arguments);try{sync()}catch(err){console.error(err)}return r};
const ray=new THREE.Raycaster(),mv=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.9),hit=new THREE.Vector3();let drag=null;
function aim(e){const b=R.domElement.getBoundingClientRect();mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(mv,C)}
document.addEventListener('pointerdown',e=>{if(!G||!game.classList.contains('show')||e.target.closest('button,input,a,[onclick]'))return;aim(e);const h=ray.intersectObjects(hand)[0];if(!h)return;e.preventDefault();drag={m:h.object,x:e.clientX,y:e.clientY,mv:0}},true);
addEventListener('pointermove',e=>{if(!drag||!G)return;if(!drag.mv&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.mv=1;aim(e);if(!ray.ray.intersectPlane(plane,hit))return;
  const m=drag.m,n=hand.length;stop(m);m.position.set(hit.x,.9,3.92);m.rotation.set(.95,0,0);const to=Math.max(0,Math.min(n-1,Math.round(hit.x/.44+(n-1)/2))),from=hand.indexOf(m);
  if(to!==from){const arr=G.hands[G.mySlot],ids=new Set((G.selected||[]).map(i=>arr[i]&&arr[i].id));arr.splice(to,0,arr.splice(from,1)[0]);hand.splice(to,0,hand.splice(from,1)[0]);
    G.selected=arr.reduce((a,c,i)=>(ids.has(c.id)&&a.push(i),a),[]);hand.forEach((h,i)=>h.userData.i=i);lay(m)}});
function end(){if(!drag)return;const d=drag;drag=null;if(!d.mv&&typeof toggleCard==='function'){toggleCard(d.m.userData.i);sync()}else renderGame()}
addEventListener('pointerup',end);addEventListener('pointercancel',end);
})();
