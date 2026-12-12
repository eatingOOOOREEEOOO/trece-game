// ═══════════════════════════════════════════════════════
// TRECE — audio.js
// SFX Engine (Web Audio API) + Poker Intense BGM + UI
// ═══════════════════════════════════════════════════════
'use strict';

// ══ SOUND ENGINE (Web Audio API) ══
const SFX=(()=>{
  let ctx=null,out=null,verb=null;
  function getCtx(){
    if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();build(ctx);}
    if(ctx.state==='suspended')ctx.resume();
    return ctx;
  }
  // Rantai output: EQ hangat -> kompresor -> speaker, plus reverb ruangan pendek
  function build(ac){
    out=ac.createGain();out.gain.value=0.9;
    const warm=ac.createBiquadFilter();warm.type='highshelf';warm.frequency.value=5500;warm.gain.value=-5;
    const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=3;comp.attack.value=0.005;comp.release.value=0.18;
    out.connect(warm);warm.connect(comp);comp.connect(ac.destination);
    const len=Math.floor(ac.sampleRate*0.8),ir=ac.createBuffer(2,len,ac.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
    verb=ac.createConvolver();verb.buffer=ir;const vg=ac.createGain();vg.gain.value=0.22;verb.connect(vg);vg.connect(out);
  }
  function play(fn){try{fn(getCtx());}catch(e){}}
  function bus(ac,vol=0.5,wet=0.25){const g=ac.createGain();g.gain.value=vol;g.connect(out);if(wet>0){const s=ac.createGain();s.gain.value=wet;g.connect(s);s.connect(verb);}return g;}
  const rnd=(a=0.94,b=1.06)=>a+Math.random()*(b-a);
  function tone(ac,d,f,type,t,dur,vol,att=0.006,f2=0){
    const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;
    o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+dur);
    g.gain.setValueAtTime(0.0001,n);g.gain.linearRampToValueAtTime(vol,n+att);g.gain.exponentialRampToValueAtTime(0.0001,n+dur);
    o.connect(g);g.connect(d);o.start(n);o.stop(n+dur+0.02);
  }
  function bell(ac,d,f,t,dur,vol){tone(ac,d,f,'sine',t,dur,vol,0.004);tone(ac,d,f*2.01,'sine',t,dur*0.6,vol*0.22,0.004);tone(ac,d,f*3.02,'sine',t,dur*0.35,vol*0.08,0.004);}
  function nz(ac,d,t,dur,vol,type,freq,q=0.8,f2=0){
    const len=Math.max(1,Math.floor(ac.sampleRate*dur)),b=ac.createBuffer(1,len,ac.sampleRate),a=b.getChannelData(0);
    for(let i=0;i<len;i++)a[i]=Math.random()*2-1;
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime+t;
    s.buffer=b;f.type=type;f.frequency.setValueAtTime(freq,n);if(f2)f.frequency.exponentialRampToValueAtTime(f2,n+dur);f.Q.value=q;
    g.gain.setValueAtTime(0.0001,n);g.gain.linearRampToValueAtTime(vol,n+0.004);g.gain.exponentialRampToValueAtTime(0.0001,n+dur);
    s.connect(f);f.connect(g);g.connect(d);s.start(n);
  }
  // Kartu menyentuh felt: usapan kertas + hentakan rendah, sedikit bervariasi tiap kali
  function slap(ac,vol,pitch=1){const m=bus(ac,1,0.1);nz(ac,m,0,0.06,vol,'bandpass',2400*pitch,0.9);nz(ac,m,0,0.03,vol*0.5,'highpass',5000);tone(ac,m,120*pitch,'sine',0,0.07,vol*0.55,0.003,55);}
  let _dealT=0,_shufT=0;
  function cardDeal(){play(ac=>{const n=ac.currentTime;if(n-_dealT<0.025)return;_dealT=n;slap(ac,0.30*rnd(.85,1.1),rnd());});}
  function shuffle(){play(ac=>{const n=ac.currentTime;if(n-_shufT<0.08)return;_shufT=n;const m=bus(ac,0.5,0.15);for(let i=0;i<5;i++)nz(ac,m,i*0.018,0.05,0.16,'bandpass',3200*rnd(.9,1.1),1.1);});}
  return{
    cardSelect(){play(ac=>{const m=bus(ac,0.5,0.2),p=rnd(.97,1.03);tone(ac,m,1050*p,'sine',0,0.07,0.22);tone(ac,m,1580*p,'sine',0.012,0.06,0.09);});},
    cardDeselect(){play(ac=>{const m=bus(ac,0.4,0.15);tone(ac,m,760,'sine',0,0.07,0.18,0.005,620);});},
    cardDeal,shuffle,
    cardPlay(){play(ac=>{slap(ac,0.5*rnd(.9,1.08),rnd(.95,1.05));const m=bus(ac,0.35,0.25);tone(ac,m,210,'triangle',0.008,0.14,0.2,0.006,120);});},
    skip(){play(ac=>{const m=bus(ac,0.3,0.15);nz(ac,m,0,0.22,0.14,'lowpass',1400,0.6,350);tone(ac,m,330,'sine',0,0.2,0.08,0.01,230);});},
    bomb(){play(ac=>{const m=bus(ac,0.75,0.35);tone(ac,m,92,'sine',0,0.7,0.85,0.004,34);nz(ac,m,0,0.35,0.55,'lowpass',900,0.7,120);tone(ac,m,60,'triangle',0.02,0.5,0.35,0.01,30);nz(ac,m,0,0.05,0.3,'highpass',2500);});},
    yourTurn(){play(ac=>{const m=bus(ac,0.4,0.3);bell(ac,m,880,0,0.5,0.28);bell(ac,m,1318.5,0.14,0.6,0.24);});},
    playerFinish(){play(ac=>{const m=bus(ac,0.42,0.35);[523.25,659.25,783.99,1046.5].forEach((f,i)=>bell(ac,m,f,i*0.08,0.6,0.22));});},
    win(){play(ac=>{const m=bus(ac,0.5,0.4);[[523.25,0],[659.25,.11],[783.99,.22],[1046.5,.33],[1318.5,.5]].forEach(([f,t])=>bell(ac,m,f,t,0.9,0.24));tone(ac,m,261.6,'triangle',0.3,1.2,0.12,0.05);});},
    lose(){play(ac=>{const m=bus(ac,0.35,0.35);[[392,0],[349.2,.16],[311.1,.32],[261.6,.5]].forEach(([f,t])=>tone(ac,m,f,'triangle',t,0.5,0.16,0.02));});},
    pokerBombed(){play(ac=>{const m=bus(ac,0.85,0.45);tone(ac,m,80,'sine',0,1.1,0.9,0.004,28);nz(ac,m,0,0.6,0.6,'lowpass',1100,0.7,90);tone(ac,m,150,'triangle',0.05,0.9,0.3,0.02,45);nz(ac,m,0,0.06,0.35,'highpass',2200);bell(ac,m,196,0.35,1.4,0.1);});},
    newRound(){play(ac=>{const m=bus(ac,0.4,0.3);for(let i=0;i<4;i++)nz(ac,m,i*0.025,0.05,0.12,'bandpass',3000,1);bell(ac,m,784,0.14,0.45,0.15);bell(ac,m,988,0.24,0.5,0.13);});},
    gameStart(){play(ac=>{const m=bus(ac,0.5,0.45);[[261.6,0],[329.6,.12],[392,.24],[523.25,.36]].forEach(([f,t])=>{tone(ac,m,f,'triangle',t,1.1,0.2,0.03);bell(ac,m,f*2,t,0.8,0.1);});});},
    ready(){play(ac=>{const m=bus(ac,0.4,0.25);bell(ac,m,659.25,0,0.35,0.22);bell(ac,m,880,0.09,0.4,0.2);});},
    timerWarn(){play(ac=>{const m=bus(ac,0.3,0.1);tone(ac,m,620,'sine',0,0.09,0.18,0.004);});},
    timerTick(){play(ac=>{const m=bus(ac,0.22,0.05);tone(ac,m,900,'sine',0,0.04,0.2,0.002,700);nz(ac,m,0,0.02,0.08,'bandpass',2600,1.5);});}
  };
})();

// ══ POKER INTENSE BACKSOUND ══
// Backsound loop menegangkan tapi halus saat ada Poker (angka 2) di meja
const PokerIntenseBGM = (()=>{
  let ctx2 = null;
  let gainNode = null;
  let nodes = [];
  let running = false;
  let _fadeTimer = null;

  function getCtx(){
    if(!ctx2) ctx2 = new(window.AudioContext||window.webkitAudioContext)();
    if(ctx2.state==='suspended') ctx2.resume();
    return ctx2;
  }

  function start(){
    if(running) return;
    running = true;
    if(_fadeTimer){ clearTimeout(_fadeTimer); _fadeTimer=null; }

    const ac = getCtx();
    const masterG = ac.createGain();
    masterG.gain.setValueAtTime(0, ac.currentTime);
    masterG.gain.linearRampToValueAtTime(0.20, ac.currentTime + 1.2); // versi pertama 0.28, dikecilkan sedikit
    masterG.connect(ac.destination);
    gainNode = masterG;

    const comp = ac.createDynamicsCompressor();
    comp.threshold.value=-18; comp.knee.value=6; comp.ratio.value=4;
    comp.attack.value=0.003; comp.release.value=0.12;
    comp.connect(masterG);

    // 1) Bass drone — sawtooth mendebarkan
    const bass = ac.createOscillator();
    const bassG = ac.createGain();
    bass.type = 'sawtooth';
    bass.frequency.setValueAtTime(55, ac.currentTime);
    const lfo = ac.createOscillator();
    const lfoG = ac.createGain();
    lfo.frequency.value = 0.22;
    lfoG.gain.value = 3.5;
    lfo.connect(lfoG); lfoG.connect(bass.frequency);
    lfo.start();
    bassG.gain.value = 0.55;
    bass.connect(bassG); bassG.connect(comp);
    bass.start();

    // 2) Mid distorted pad — gelap
    const pad = ac.createOscillator();
    const padG = ac.createGain();
    pad.type = 'square';
    pad.frequency.value = 110;
    padG.gain.value = 0.12;
    const padLP = ac.createBiquadFilter();
    padLP.type = 'lowpass'; padLP.frequency.value = 320;
    pad.connect(padLP); padLP.connect(padG); padG.connect(comp);
    pad.start();

    // 3) Heartbeat — thump-thump
    let beatInterval = null;
    const beatBuf = ac.createBuffer(1, Math.floor(ac.sampleRate*0.08), ac.sampleRate);
    const bd = beatBuf.getChannelData(0);
    for(let i=0;i<bd.length;i++){
      const env = Math.pow(1-i/bd.length, 3);
      bd[i] = (Math.random()*2-1)*env;
    }
    function playBeat(){
      if(!running) return;
      try{
        const src = ac.createBufferSource();
        src.buffer = beatBuf;
        const g = ac.createGain();
        const lp = ac.createBiquadFilter();
        lp.type='lowpass'; lp.frequency.value=180;
        g.gain.setValueAtTime(0.7, ac.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime+0.08);
        src.connect(lp); lp.connect(g); g.connect(comp);
        src.start();
      }catch(e){}
    }
    playBeat();
    let beatPhase = 0;
    beatInterval = setInterval(()=>{
      if(!running){ clearInterval(beatInterval); return; }
      beatPhase++;
      if(beatPhase%2===0) playBeat();
      else setTimeout(playBeat, 220);
    }, 900);

    // 4) High tension string tremolo
    const str = ac.createOscillator();
    const strG = ac.createGain();
    str.type = 'triangle';
    str.frequency.value = 220;
    const trem = ac.createOscillator();
    const tremG = ac.createGain();
    trem.frequency.value = 7;
    tremG.gain.value = 0.08;
    trem.connect(tremG); tremG.connect(strG.gain);
    strG.gain.value = 0.09;
    trem.start();
    const strLP = ac.createBiquadFilter();
    strLP.type = 'lowpass'; strLP.frequency.value = 800;
    str.connect(strLP); strLP.connect(strG); strG.connect(comp);
    str.start();

    nodes = [bass, lfo, pad, str, trem, beatInterval, masterG, comp];
  }

  function stop(){
    if(!running) return;
    running = false;
    if(gainNode){
      try{
        const ac2 = getCtx();
        gainNode.gain.setValueAtTime(gainNode.gain.value, ac2.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, ac2.currentTime + 1.5);
      }catch(e){}
    }
    _fadeTimer = setTimeout(()=>{
      nodes.forEach(n=>{
        try{
          if(typeof n === 'number') clearInterval(n);
          else if(n && n.stop) n.stop();
          else if(n && n.disconnect) n.disconnect();
        }catch(e){}
      });
      nodes = [];
      gainNode = null;
    }, 1600);
  }

  return { start, stop };
})();

// ══ POKER INTENSE UI ══
let _pokerIntenseActive = false;

function activatePokerIntense(){
  if(_pokerIntenseActive) return;
  _pokerIntenseActive = true;
  document.getElementById('pokerIntenseOverlay').classList.add('active');
  document.getElementById('pokerIntenseScanlines').classList.add('active');
  document.getElementById('pokerWarnBanner').classList.add('active');
  document.getElementById('felt').classList.add('poker-intense');
  document.getElementById('gameWrap').classList.add('poker-shake-loop');
  PokerIntenseBGM.start();
}

function deactivatePokerIntense(){
  if(!_pokerIntenseActive) return;
  _pokerIntenseActive = false;
  document.getElementById('pokerIntenseOverlay').classList.remove('active');
  document.getElementById('pokerIntenseScanlines').classList.remove('active');
  document.getElementById('pokerWarnBanner').classList.remove('active');
  document.getElementById('felt').classList.remove('poker-intense');
  document.getElementById('gameWrap').classList.remove('poker-shake-loop');
  PokerIntenseBGM.stop();
}
