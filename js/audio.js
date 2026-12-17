// 所有声音走同一主音量。浏览器不支持或禁止音频时，保留静音游戏。
export const AUDIO_KEY='terra.audio.enabled';
let ctx,master,noise;
let enabled=true;
try { enabled=localStorage.getItem(AUDIO_KEY)!=='off'; } catch {}

export const soundEnabled=()=>enabled;

export function unlockAudio() {
  if(!enabled) return;
  try {
    const Audio=globalThis.AudioContext || globalThis.webkitAudioContext;
    if(!Audio) return;
    if(!ctx) {
      ctx=new Audio();
      master=ctx.createGain();
      master.gain.value=.28;
      master.connect(ctx.destination);
      noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.18),ctx.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    }
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});
  } catch { ctx=null; }
}

export function setSound(on) {
  enabled=!!on;
  try { localStorage.setItem(AUDIO_KEY,on?'on':'off'); } catch {}
  if(on) unlockAudio();
  if(ctx) master.gain.setTargetAtTime(on ? .28 : 0,ctx.currentTime,.006);
}

function voice(type,hz,end,gain,length,delay=0,distort=false) {
  const start=ctx.currentTime+delay;
  const env=ctx.createGain();
  env.gain.setValueAtTime(.0001,start);
  env.gain.exponentialRampToValueAtTime(gain,start+Math.min(.008,length/5));
  env.gain.exponentialRampToValueAtTime(.0001,start+length);
  env.connect(master);
  let src;
  if(type==='noise') {
    src=ctx.createBufferSource();
    src.buffer=noise;
    const filter=ctx.createBiquadFilter();
    filter.type='bandpass';
    filter.frequency.value=hz;
    src.connect(filter).connect(env);
  } else {
    src=ctx.createOscillator();
    src.type=type;
    src.frequency.setValueAtTime(hz,start);
    src.frequency.exponentialRampToValueAtTime(end,start+length);
    if(distort) {
      const shaper=ctx.createWaveShaper();
      shaper.curve=Float32Array.from({length:257},(_,i)=>Math.tanh((i-128)/52));
      src.connect(shaper).connect(env);
    } else src.connect(env);
  }
  src.start(start);
  src.stop(start+length+.01);
}

const cues={
  honor() {
    for(const [i,hz] of [261.63,392,523.25].entries()) {
      voice('sine',hz,hz,.45,.92,i*.11);
      voice('triangle',hz*2.01,hz*2,.12,.54,i*.11);
    }
  },
  relay() {
    voice('noise',2600,0,.75,.038);
    voice('triangle',1080,320,.32,.043);
    voice('noise',1450,0,.65,.044,.047);
  },
  seal() {
    voice('sine',170,38,1,.42);
    voice('noise',540,0,.8,.11);
    voice('triangle',661,601,.17,.19);
    voice('sine',97,49,.6,.28,.07);
  },
  warp() {
    voice('sine',57,46,.49,1.1,0,true);
    voice('triangle',61,52,.35,1.2,.018,true);
    voice('sine',128,101,.21,.9,.08);
  },
  summons() {
    voice('triangle',294,277,.32,.2,.07);
    voice('triangle',196,185,.34,.27,.22);
  },
  alarm() {
    voice('triangle',174,166,.66,.36,.09);
    voice('triangle',116,108,.68,.48,.34);
  }
};
export function play(cue) {
  if(!enabled || !ctx || ctx.state==='closed') return;
  try { cues[cue]?.(); } catch { /* 音频设备切换不影响批示 */ }
}

export function audioSnapshot(s) {
  const {lord,empire}=s;
  return {
    throne:empire.throneStability, corruption:lord.corruption, gaze:{...lord.warpGaze},
    dark:Object.keys(empire.segmentums).filter(id=>empire.segmentums[id].isDarkImperium),
    numbers:{...lord.stats,loyalty:lord.loyalty,...empire.council,...empire.organs,
      ...Object.fromEntries(Object.entries(empire.segmentums).map(([id,z])=>[id,z.stability]))}
  };
}

export function feedback(before,now) {
  if(!before) return;
  if(now.corruption>before.corruption ||
    Object.entries(now.gaze).some(([k,n])=>n>=40 && before.gaze[k]<40)) play('warp');
  if((now.throne<=25 && before.throne>25) || now.dark.some(id=>!before.dark.includes(id)) ||
    Object.entries(now.numbers).some(([k,n])=>n<15 && before.numbers[k]>=15)) play('alarm');
}
