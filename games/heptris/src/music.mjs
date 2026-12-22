// 夜の等高線 — original instrumental for HEPTRIS.
// Positions and note lengths are in sixteenths. A bar is always 4/4.
// Each chord lists bass, a passing fifth, then five upper voices, low to high.
const heptrisChords={
  F:[29,36,53,57,60,64,67], G:[31,38,55,59,62,64,69],
  Am:[33,40,55,59,60,64,69], Em:[28,35,52,55,59,62,67],
  C:[36,43,55,59,62,64,67], B:[35,38,55,59,62,67,69],
  Dm:[38,45,53,57,60,64,69], E:[28,35,52,56,59,62,64],
  CE:[28,36,52,55,59,60,64], FG:[31,38,53,57,60,65,69],
  Bb:[34,41,53,57,60,62,65], C7:[36,43,52,55,58,60,67]
};
const heptrisForm=[
  'F G Am Em',                         //  0  signal
  'F G Am Em F G CE Am',              //  4  verse
  'Dm Em F FG',                        // 12  lift
  'C B Am C7 F Em Dm FG',             // 16  refrain
  'Am Em F G',                         // 24  interlude
  'F G Am Em Dm Em F FG',             // 28  variation
  'C B Am C7 F Em Dm FG',             // 36  refrain
  'Bb F Dm E'                          // 44  turn
].join(' ').split(' ');

// A short displaced call, an answer with a long rest, then a higher octave echo.
const heptrisCall=[
  [[0,69,2.6],[3,76,1.7],[6,74,3],[10,72,1.4],[12,69,2]],
  [[2,71,2],[5,67,5.4],[13,69,1.7]],
  [[0,72,2.6],[3,76,1.7],[6,79,3],[10,76,1.5],[12,72,2]],
  [[2,71,2],[5,67,6]]
];
const heptrisHook=[
  [[0,76,5],[6,74,2.4],[9,72,1.9],[12,67,3]],
  [[0,71,3],[4,74,1.8],[7,79,5.6],[14,74,1.6]],
  [[0,76,3],[3,72,2],[6,69,4.8],[12,72,2],[14,71,1.6]],
  [[0,70,5.4],[6,67,2.2],[9,64,4]],
  [[0,69,2.6],[3,76,2.2],[6,74,2],[8,72,5],[14,69,1.5]],
  [[0,67,3],[4,71,1.7],[7,76,5],[13,74,2]],
  [[0,72,5.5],[6,69,3.2],[10,65,1.8],[12,69,3]],
  [[0,72,2.4],[3,74,5.5],[10,72,2],[12,69,2],[14,67,1.6]]
];

function heptrisArrangement(quiet){
  const bars=heptrisForm.map(()=>[[],[],[],[]]);
  for(let b=0;b<bars.length;b++){
    const [root,fifth,...chord]=heptrisChords[heptrisForm[b]];
    const next=heptrisChords[heptrisForm[(b+1)%bars.length]][0];
    const hook=b>=16&&b<24||b>=36&&b<44,air=b>=24&&b<28||b>=44;
    const lift=b>=12&&b<16||b>=32&&b<36,turn=b===15||b===35||b===47;
    const fill=b%4===3,wide=hook||lift;
    function add(step,part,pitch,len,vol,pan=0,late=0){
      const swing=step%2?(quiet ? .009 : .005):0;
      bars[b][step>>2].push({at:step%4,part,pitch,len,vol,pan,delay:late+swing});
    }
    const hit=(step,sample,gain,pan=0,late=0)=>add(step,sample,0,0,gain,pan,late);

    // Pulse, syncopated ghost strokes, and a one-beat breath before the hook.
    if(!air||b===27||b===46){
      const kicks=quiet&&!hook?[0,8]:[0,4,8,12];
      for(const t of kicks)if(t<12||!turn)hit(t,'kick',t===0 ? .72 : .655);
      if(!quiet&&!turn&&b%8===6)hit(14,'kick',.35);
      for(const t of quiet&&!hook?[8]:[4,12]){
        if(t===12&&turn)continue;
        hit(t,'snare',quiet ? .31 : .414,.04,.009);
        if(wide||!quiet)hit(t,'clap',hook ? .201 : .134,-.15,.015);
      }
      for(let t=0;t<16;t+=2){
        if(t>=12&&turn)break;
        if(quiet&&t%4===0)continue;
        const open=t%4===2&&wide&&(!quiet||t===6);
        hit(t,open?'open':'hat',(t%4 ? .17 : .072)*(quiet ? .7 : 1),t%4 ? .31 : -.27,.003);
      }
      if(!quiet&&b>=4)for(const t of [3,7,9,11,15]){
        if(!turn||t<12)hit(t,'hat',t===9 ? .029 : .053,-.48,.009);
      }
      if(fill&&!quiet)for(const t of turn?[9,10,11]:[11,15])hit(t,'snare',t===11 ? .15 : .095,-.09);
    }
    if([3,15,27,35,47].includes(b))hit(8,'swell',quiet ? .065 : .11,-.22);
    if(b===16||b===36||b===24)hit(0,'wash',.13,.26);

    // Fingered bass. Anticipate the next root at the end of alternate bars.
    const bass=air?[[0,root,7],[10,fifth,3.7]]:
      quiet&&!hook?[[0,root,4.5],[6,fifth,1.55],[8,root,3.4],[13,root+12,1.3]]:
      b%2===0?[[0,root,2.9],[3,root+12,.84],[6,fifth,1.65],[8,root,2.6],[11,root,1.4],[14,root+12,1.4]]:
      [[0,root,2.2],[3,fifth,1.7],[6,root+12,1.3],[8,root,2.6],[12,fifth,1.3],[14,next,1.95]];
    for(const [t,p,d] of bass)if(t<12||!turn)
      add(t,'bass',p,d,(t%8===0 ? .451 : .365)*(air ? .63 : quiet ? .83 : 1));

    // A slowly opening stereo chord bed, muted upstrokes and answering keys.
    chord.forEach((p,i)=>add(0,'pad',p,turn?10.8:15.7,(air ? .106 : wide ? .089 : .069)*(i===0 ? .77 : 1),[-.44,.48,-.22,.18,-.03][i],i*.008));
    if(!air){
      if(!quiet){
        for(const t of (b%2?[1,7,10,13]:[3,5,10,15])){
          if(turn&&t>=12)continue;
          hit(t,'pick',t===10 ? .138 : .085,b%2?-.51:.54);
        }
      }
      for(const t of quiet?[6,14]:hook?[2,5,6,10,13,14]:[2,6,11,14]){
        if(t>=12&&turn)continue;
        for(let i=0;i<3;i++){
          const strum=t===5||t===13||t===11;
          add(t,'guitar',chord[2+i]+(i===0?12:0),strum ? .39 : .94,(strum ? .055 : .118)*(quiet ? .68 : 1),b%2 ? .46 : -.45,.003*i);
        }
      }
    }
    const arp=air?[0,3,6,10,14]:lift?[0,2,4,6,8,10,12,14]:quiet?[2,8,14]:[0,3,6,10,13];
    arp.forEach((t,i)=>{
      if(turn&&t>=12)return;
      const voice=[1,3,2,4,3,1,2,3][i];
      add(t,'key',chord[voice]+(lift&&i>=4?12:0),air?4:1.55,air ? .184 : hook ? .071 : .108,i%2?-.53:.54);
    });

    // Leave space between statements. On the second refrain a quiet high part answers.
    const call=b<4||b>=28&&b<32;
    const phrase=hook?heptrisHook[b-(b<24?16:36)]:call?heptrisCall[b%4]:
      b===5||b===9?[[6,67,3.2],[10,71,2],[13,74,2.2]]:
      b===6||b===10?[[0,72,5.6],[7,67,2],[10,64,3.6]]:
      lift?[[0,[65,67,69,72][b%4],5.5],[7,[69,71,72,74][b%4],turn?4:6.6]]:
      b===44?[[0,69,4],[6,65,4],[12,62,3]]:
      b===45?[[2,64,3],[6,60,6]]:[];
    for(const [t,p,d] of phrase){
      add(t,quiet&&!hook?'key':'lead',p,d,(hook ? .234 : .176)*(quiet ? .86 : 1),.025,.008);
      if(b>=36&&hook&&d>=4)add(t+2,'key',p+12,2.5,.056,-.4,.016);
    }
  }
  return bars.flat();
}

// Two band-limited waveforms per instrument. The brighter one falls away
// during the attack. All oscillators, percussion and room sound are local.
const heptrisTimbres={
  //                  attack, release, decay, detune, tone decay, dark and bright partials
  pad:   [.135,.21,2.8,.0037,.64, [1,.19,.11,.06,.03], [1,.38,.22,.17,.12,.07,.05,.03]],
  guitar:[.002,.024,.12,.002,.05,[1,.42,.17,.12], [.62,.58,-.38,.38,.23,-.18,.13,.1,-.08,.056]],
  key:   [.004,.135,.32,.0012,.11,[1,.08,.07], [1,.26,.12,0,.21,.025,0,.045]],
  lead:  [.019,.091,1.10,.0027,.19,[1,.26,-.23,.075,.087,.034,-.045], [1,.49,-.32,.14,.18,.065,-.074,.058,.03,.022]],
  bass:  [.003,.022,.59,.0004,.067,[1,.49,.23,.065,.045], [.9,.65,.31,.23,.19,.15,.13,.07,.05,.04,.02]]
};
function heptrisWaves(){
  const table=partials=>Float32Array.from({length:2048},(_,i)=>{
    const phase=i*Math.PI/1024;
    return partials.reduce((a,h,k)=>a+h*Math.sin((k+1)*phase),0);
  });
  return Object.fromEntries(Object.entries(heptrisTimbres).map(([name,spec])=>{
    const [attack,release,decay,detune,brightness,soft,hard]=spec;
    return [name,{attack,release,decay,detune,brightness,soft:table(soft),hard:table(hard)}];
  }));
}
let heptrisTables;
function* heptrisKit(rate,beat){
  // A private, fixed noise sequence never consumes the puzzle's random draws.
  let seed=861,prev=0,low=0;
  function hiss(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const n=seed/2147483648-1,h=n-prev;prev=n;low+=.32*(n-low);
    return [n-low,h];
  }
  const sin=t=>Math.sin(2*Math.PI*t);
  function* sample(seconds,sound){
    const n=Math.round(seconds*rate),out=new Float32Array(n);
    for(let i=0;i<n;i++){
      // Defer the rest of the kit until the next timer tick during the opening chime.
      if(i&&i%8192===0)yield;
      const t=i/rate;
      out[i]=sound(t)*Math.min(1,i/(rate*.0006),(n-1-i)/(rate*.009));
    }
    return out;
  }
  const kick=yield* sample(.4,t=>{
    const p=49*t+2.65*(1-Math.exp(-t*41))+.35*(1-Math.exp(-t*460));
    return (sin(p)+.23*sin(2*p)*Math.exp(-t*22))*Math.exp(-t*9.2)+(.28*hiss()[0]+.34*sin(3.04*p))*Math.exp(-t*135);
  });
  const snare=yield* sample(.29,t=>{
    const p=184*t+.46*(1-Math.exp(-t*89));
    return (.89*sin(p)+.38*sin(1.68*p))*Math.exp(-t*24)+.76*hiss()[0]*Math.exp(-t*21);
  });
  const clap=yield* sample(.27,t=>{
    const a=t<.03?t%.01:t-.03;
    return hiss()[0]*Math.exp(-a*(t<.03?260:23));
  });
  const pick=yield* sample(.062,t=>{
    const strings=.32*sin(572*t)+.24*sin(1027*t)+.16*sin(2139*t)+.1*sin(4124*t);
    return (strings+.61*hiss()[0])*Math.exp(-t*73);
  });
  const hatTone=t=>.52*hiss()[1]+.11*(sin(5311*t)+sin(7321*t)+sin(8221*t)+sin(9487*t));
  const hat=yield* sample(.10,t=>hatTone(t)*Math.exp(-t*62));
  const open=yield* sample(.32,t=>hatTone(t)*Math.exp(-t*13.8));
  const wash=yield* sample(1.12,t=>hatTone(t)*Math.exp(-t*4.5));
  const rise=beat*2;
  const swell=yield* sample(rise,t=>hiss()[0]*Math.pow(t/rise,4));
  return {kick,snare,clap,hat,open,wash,swell,pick};
}

// A short stereo line with low-pass feedback. The two effect pairs use
// different lengths so the picked notes have an echo and the pad stays wide.
function heptrisDelay(length){
  const line=new Float32Array(length);let i=0,lp=0;
  return (sample,feedback)=>{
    lp+=.43*(line[i]-lp);
    line[i]=sample+feedback*lp;
    if(++i===line.length)i=0;
    return lp;
  };
}

export function heptrisMusic(quiet,rate=44100){
  const bpm=quiet?100:120;
  const beatSize=Math.round(rate*60/bpm),beat=beatSize/rate,step=beatSize/4;
  const score=heptrisArrangement(quiet),builder=heptrisKit(rate,beat);
  let kit;
  function prepare(){
    if(!kit)kit=builder.next().value;
    return !!kit;
  }
  const waves=heptrisTables??=heptrisWaves();
  const echoL=heptrisDelay(Math.round(beatSize*.75)),echoR=heptrisDelay(Math.round(beatSize*1.25));
  const roomL=heptrisDelay(Math.round(rate*.0373)),roomR=heptrisDelay(Math.round(rate*.0511));
  let index=0,voices=[],tailL=0,tailR=0,count=Math.ceil(step);
  const drums=[new Float32Array(count),new Float32Array(count)];
  const duck=Float32Array.from({length:beatSize},(_,i)=>1-.66*(1-Math.exp(-i/(rate*.0024)))*Math.exp(-i/(rate*.087)));
  function strike({part,pitch,len,vol,pan,delay}){
    const offset=Math.round(delay*rate),tone=waves[part];
    const v={left:vol*Math.sqrt(1-pan),right:vol*Math.sqrt(1+pan),pos:-offset};
    if(!tone){v.sample=kit[part];v.stop=v.sample.length}
    else{
      const frequency=440*2**((pitch-69)/12);
      const speed=2048*frequency/rate,gate=Math.round(step*len);
      Object.assign(v,{tone,speed,gate,phase:0,phase2:part==='pad'?406:0,
        attack:1/(rate*tone.attack),fade:Math.exp(-1/(rate*tone.decay)),
        release:Math.exp(-1/(rate*tone.release)),amp:1,bright:1,
        drop:Math.exp(-1/(rate*tone.brightness)),stop:Math.round(gate+rate*tone.release*6),
        vibrato:part==='lead' ? .0028 : 0,bass:part==='bass'});
    }
    voices.push(v);
  }
  function mix(v,left,right){
    const t=v.tone,first=Math.max(0,-v.pos),last=Math.min(count,v.stop-v.pos);
    if(!t){
      for(let i=first;i<last;i++){
        const a=v.sample[v.pos+i];
        drums[0][i]+=a*v.left;drums[1][i]+=a*v.right;
      }
    }else{
      let {phase:p,phase2:q,amp,bright}=v;
      const bend=v.bass ? .019 : .004;
      for(let i=first;i<last;i++){
        const age=v.pos+i;
        const gain=Math.min(1,age*v.attack)*amp;
        const u=p&2047,w=q&2047;
        const a=t.soft[u]+bright*(t.hard[u]-t.soft[u]);
        const b=t.soft[w]+bright*(t.hard[w]-t.soft[w]);
        const side=v.bass ? .5 : .32;
        left[i]+=(a+side*(b-a))*gain*v.left;
        right[i]+=(b+side*(a-b))*gain*v.right;
        const vib=v.vibrato?Math.min(1,age/(rate*.27))*Math.sin(age*32/rate)*v.vibrato:0;
        const speed=v.speed*(1+vib+bend*bright*bright*bright);
        p+=speed*(1-t.detune);q+=speed*(1+t.detune);
        amp*=age<v.gate?v.fade:v.release;bright*=v.drop;
      }
      Object.assign(v,{phase:p,phase2:q,amp,bright});
    }
    v.pos+=count;
  }
  function render(){
    while(!prepare()){}
    // Split a beat across four short jobs, carrying voices and effects across boundaries.
    const sub=index%4,base=Math.round(sub*step),notes=score[index>>2];
    count=Math.round((sub+1)*step)-base;
    index=(index+1)%(score.length*4);
    const l=new Float32Array(count),r=new Float32Array(count);
    drums[0].fill(0);drums[1].fill(0);
    for(const n of notes)if(n.at===sub)strike(n);
    const pump=notes.some(n=>n.part==='kick');
    for(const v of voices)mix(v,l,r);
    voices=voices.filter(v=>v.pos<v.stop);
    for(let i=0;i<count;i++){
      const dl=echoL(l[i]+tailR*.12,.26),dr=echoR(r[i]+tailL*.12,.26);
      const al=roomL(l[i]+dr*.36,.48),ar=roomR(r[i]+dl*.36,.47);
      tailL=dl;tailR=dr;
      const env=pump?duck[base+i]:1;
      const a=(l[i]+.17*dr+.125*ar)*env+drums[0][i];
      const b=(r[i]+.17*dl+.125*al)*env+drums[1][i];
      l[i]=.8*a/(1+.32*Math.abs(a));r[i]=.8*b/(1+.32*Math.abs(b));
    }
    return [l,r];
  }
  return {prepare,render,bpm,beats:score.length,beatSize};
}

// Audio time owns tempo. A timer independent of drawing refills a short
// queue in sixteenths, without allocating a full song on the phone.
export function heptrisPlayer(context,master,quiet,clock=globalThis){
  const rate=Math.min(48000,context.sampleRate);
  const synth=heptrisMusic(quiet,rate),queue=[];
  const opening=context.currentTime+.76;
  let gain=null,next=0,started=false,timer=null;
  function trim(now){
    while(queue.length&&queue[0].end<=now)queue.shift();
  }
  function schedule(block){
    const source=context.createBufferSource();
    source.buffer=block.buffer;source.connect(gain);
    source.onended=()=>source.disconnect();
    block.source=source;block.start=next;
    source.start(next,block.offset);
    next+=block.buffer.duration-block.offset;
    block.end=next;
  }
  function pump(){
    if(context.state!=='running')return 90;
    if(!synth.prepare())return 8;
    const now=context.currentTime;
    if(!gain){
      gain=context.createGain();gain.connect(master);
      next=Math.max(now+.045,started?0:opening);
      gain.gain.setValueAtTime(0,next);
      gain.gain.linearRampToValueAtTime(quiet ? .62 : .64,next+.024);
      for(const block of queue)schedule(block);
      started=true;
    }
    trim(now);
    if(next>now+.78)return 80;
    const channels=synth.render(),buffer=context.createBuffer(2,channels[0].length,rate);
    for(let c=0;c<2;c++)buffer.getChannelData(c).set(channels[c]);
    // After a long stall, continue the phrase once without replaying missed beats.
    if(next<=context.currentTime)next=context.currentTime+.025;
    const block={buffer,offset:0};schedule(block);queue.push(block);
    return next-now<.78?10:90;
  }
  function play(){
    if(timer!==null)return;
    const delay=pump();
    timer=clock.setTimeout(()=>{timer=null;play()},delay);
  }
  function pause(){
    if(timer!==null){clock.clearTimeout(timer);timer=null}
    if(!gain)return;
    const now=context.currentTime,stop=now+.035;
    trim(now);
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0,now,.006);
    for(const block of queue){
      block.offset+=Math.max(0,now-block.start);
      block.source.stop(stop);block.source=null;
    }
    // Cached audio keeps its sample offset. New sources use a fresh gain on resume.
    gain=null;
  }
  return {play,pause};
}
