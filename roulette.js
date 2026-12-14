/* TRECE roulette hukuman – daftar hukuman diatur room master, hasil diputar di semua pemain */
(function(){
const DEF=['Traktir minuman','Push up 10 kali','Nyanyi satu lagu','Kirim selfie lucu','Chat pakai bahasa alay','Bebas hukuman'];
const KEY='trece_rlt_cfg',MAXN=8,MAXL=24;
function sanitize(c){const items=((c&&c.items)||[]).map(x=>String(x==null?'':x).trim().slice(0,MAXL)).filter(Boolean).slice(0,MAXN);
  return items.length>=2?{enabled:!c||c.enabled!==false,items}:{enabled:true,items:DEF.slice()}}
window.RLT={enabled:true,items:DEF.slice()};
try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c)window.RLT=sanitize(c)}catch(e){}
window.setRlt=function(c){window.RLT=sanitize(c)};
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};

/* ── Pengaturan (room master bisa ubah, pemain lain hanya melihat) ── */
window.openRltCfg=function(){
  const old=document.getElementById('rltCfg');if(old)old.remove();
  const ro=!isHost,draft={enabled:RLT.enabled,items:RLT.items.slice()};
  const ov=el('div','rlt-ov');ov.id='rltCfg';const box=el('div','rlt-box rlt-cfg');ov.appendChild(box);document.body.appendChild(ov);
  const close=()=>ov.remove();ov.addEventListener('pointerdown',e=>{if(e.target===ov)close()});
  function render(){
    box.textContent='';
    box.append(el('div','rlt-t','Roulette hukuman'),el('div','rlt-s',ro?'Hanya room master yang bisa mengubah daftar ini. Pemain yang kalah memutarnya setelah game selesai.':'Pemain yang kalah memutar roulette ini setelah game selesai. Isi sendiri hukumannya.'));
    const tg=el('label','rlt-tg'),cb=document.createElement('input');cb.type='checkbox';cb.checked=draft.enabled;cb.disabled=ro;cb.onchange=()=>{draft.enabled=cb.checked};
    tg.append(cb,el('span',null,'Aktifkan roulette'));box.appendChild(tg);
    draft.items.forEach((t,i)=>{const row=el('div','rlt-row'),inp=document.createElement('input');inp.type='text';inp.value=t;inp.maxLength=MAXL;inp.disabled=ro;inp.placeholder='Tulis hukuman';inp.oninput=()=>{draft.items[i]=inp.value};
      row.appendChild(inp);if(!ro){const d=el('button','rlt-x','✕');d.disabled=draft.items.length<=2;d.setAttribute('aria-label','Hapus');d.onclick=()=>{draft.items.splice(i,1);render()};row.appendChild(d)}box.appendChild(row)});
    const act=el('div','rlt-act');
    if(!ro){if(draft.items.length<MAXN){const a=el('button','rlt-btn alt','Tambah hukuman');a.onclick=()=>{draft.items.push('');render()};act.appendChild(a)}
      const r=el('button','rlt-btn alt','Kembalikan standar');r.onclick=()=>{draft.items=DEF.slice();draft.enabled=true;render()};act.appendChild(r);
      const s=el('button','rlt-btn','Simpan');s.onclick=()=>{const c=sanitize(draft);c.enabled=draft.enabled&&c.items.length>=2;window.RLT=c;try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}
        try{if(typeof broadcastLobby==='function'&&roomCode)broadcastLobby()}catch(e){}close()};act.appendChild(s)}
    else{const c=el('button','rlt-btn','Tutup');c.onclick=close;act.appendChild(c)}
    box.appendChild(act);
  }
  render();
};

/* ── Roulette ── */
let sentKey=0,lastK=0;
window.closeRlt=function(){const e=document.getElementById('rltModal');if(e)e.remove()};
window.resetRlt=function(){sentKey=0;lastK=0;window.closeRlt()};
function drawWheel(cv,items){
  const g=cv.getContext('2d'),W=cv.width,c=W/2,r=c-10,n=items.length,a=2*Math.PI/n;
  g.clearRect(0,0,W,W);
  items.forEach((t,i)=>{g.beginPath();g.moveTo(c,c);g.arc(c,c,r,-Math.PI/2+i*a,-Math.PI/2+(i+1)*a);g.closePath();g.fillStyle=i%2?'#2b4f40':'#1d3a2f';g.fill();g.strokeStyle='rgba(184,148,90,.55)';g.lineWidth=2;g.stroke();
    g.save();g.translate(c,c);g.rotate(-Math.PI/2+(i+.5)*a);g.textAlign='right';g.fillStyle='#f4efe6';let fs=28;g.font='600 '+fs+'px Outfit,Arial,sans-serif';
    while(g.measureText(t).width>r-84&&fs>12){fs--;g.font='600 '+fs+'px Outfit,Arial,sans-serif'}g.fillText(t,r-26,fs/3);g.restore()});
  g.beginPath();g.arc(c,c,r,0,7);g.strokeStyle='#b8945a';g.lineWidth=8;g.stroke();
  g.beginPath();g.arc(c,c,34,0,7);g.fillStyle='#121417';g.fill();g.strokeStyle='#b8945a';g.lineWidth=4;g.stroke();
}
function runSpin(d){
  if(!d||!Array.isArray(d.items)||d.items.length<2)return;
  if(d.k&&d.k===lastK)return;lastK=d.k;window.closeRlt();
  const items=d.items.slice(0,MAXN).map(x=>String(x).slice(0,MAXL)),n=items.length,a=360/n,idx=Math.max(0,Math.min(n-1,d.idx|0)),me=d.loserId===myId;
  const ov=el('div','rlt-ov');ov.id='rltModal';const box=el('div','rlt-box');
  const wrap=el('div','rlt-wheelwrap'),disc=el('div','rlt-disc'),cv=el('canvas','rlt-wheel');cv.width=cv.height=520;drawWheel(cv,items);disc.appendChild(cv);wrap.append(disc,el('div','rlt-ptr'));
  const right=el('div'),res=el('div','rlt-res','Memutar…'),btn=el('button','rlt-btn','Tutup');btn.style.visibility='hidden';btn.onclick=window.closeRlt;
  right.append(el('div','rlt-t','Roulette hukuman'),el('div','rlt-s',(me?'Kamu':String(d.loserName||'Pemain'))+' kena putar!'),res,btn);
  box.append(wrap,right);ov.appendChild(box);document.body.appendChild(ov);
  try{SFX.shuffle()}catch(e){}
  const R=360*6-(idx+.5)*a+((+d.jit||.5)-.5)*a*.7,t0=performance.now(),D=5200;let seg=-1;
  (function f(now){const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,4),ang=R*e;cv.style.transform='rotate('+ang+'deg)';
    const s=Math.floor(ang/a);if(s!==seg){seg=s;try{SFX.timerTick()}catch(x){}}
    if(k<1)requestAnimationFrame(f);else{res.textContent=items[idx];btn.style.visibility='visible';try{SFX.playerFinish()}catch(x){}}})(t0);
}
window.rltHandle=function(d){if(d.by===myId)return;runSpin(d)};
function afterEnd(){
  if(!G||G.finished.length!==4||!RLT.enabled||RLT.items.length<2||!isHost||sentKey)return;
  sentKey=Date.now();const k=sentKey;
  setTimeout(()=>{if(!G||G.finished.length!==4||sentKey!==k)return;const lp=G.players[G.finished[3]];if(!lp)return;
    const m={type:'rlt_spin',k,by:myId,idx:Math.floor(Math.random()*RLT.items.length),items:RLT.items.slice(),loserId:lp.id,loserName:lp.name,jit:Math.random()};
    send(m);runSpin(m)},2400);
}
const _sem=window.showEndModal;
if(typeof _sem==='function')window.showEndModal=function(){const r=_sem.apply(this,arguments);try{afterEnd()}catch(e){console.error(e)}return r};
})();
