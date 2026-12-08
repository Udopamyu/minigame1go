/* ---------- audio ---------- */
let AC=null,master=null,NB=null,OUT=null;const LS={};const dest=()=>OUT||master;
const LIM={thud:.06,screech:.15,boo:.2,bzz:.3,zzz:.3,stun:.3,star:.07,ice:.09,orb:.1,zap:.09,coin:.06,toss:.08,pop:.08,hit:.05,heal:.12,down:.2,bump:.08,shield:.09,shbreak:.12,split:.15,mute:.6,newe:1};
function ensureAudio(){try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.55;const cp=AC.createDynamicsCompressor();cp.threshold.value=-10;cp.knee.value=6;cp.ratio.value=8;cp.attack.value=.003;cp.release.value=.2;master.connect(cp);cp.connect(AC.destination)}if(AC.state==='suspended')AC.resume()}catch(e){AC=null}}
function tone(f0,f1,d,type,v,delay=0){const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();g.gain.value=0;o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.03)}
function nbuf(){if(!NB){NB=AC.createBuffer(1,AC.sampleRate*.5|0,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}return NB}
function noise(d,v,hp,at){const t=at||AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();g.gain.value=0;s.buffer=nbuf();s.loop=d>.45;f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(dest());s.start(t);s.stop(t+d+.02)}
function sfx(n){if(!AC||!SAVE.sfx||AC.state!=='running')return;const now=AC.currentTime,lim=LIM[n]||0;if(lim&&now-(LS[n]||-1)<lim)return;LS[n]=now;
 switch(n){
  case'coin':tone(1319,0,.04,'square',.022);tone(1760,0,.06,'square',.02,.04);break;
  case'place':[523,659,784].forEach((f,i)=>tone(f,0,.09,'square',.05,i*.06));break;
  case'up':[523,659,784,1047].forEach((f,i)=>tone(f,0,.09,'square',.05,i*.05));break;
  case'sell':tone(784,392,.15,'square',.045);break;
  case'nope':tone(190,150,.12,'square',.05);break;
  case'wave':tone(392,0,.1,'square',.06);tone(523,0,.18,'square',.06,.1);break;
  case'hurt':tone(330,110,.3,'sawtooth',.08);break;
  case'boom':noise(.45,.14,180);tone(130,40,.45,'square',.07);break;
  case'win':[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,0,.16,'square',.06,i*.12));break;
  case'lose':[392,330,262,196].forEach((f,i)=>tone(f,0,.24,'triangle',.09,i*.2));break;
  case'click':tone(660,0,.04,'square',.035);break;
  case'thud':tone(170,70,.12,'square',.06);break;
  case'bump':tone(140,60,.1,'sine',.12);break;
  case'zzz':tone(320,200,.45,'sine',.06);break;
  case'stun':[1200,1500,1200,1500].forEach((f,i)=>tone(f,0,.06,'square',.03,i*.07));break;
  case'bzz':noise(.25,.05,2500);tone(90,0,.25,'sawtooth',.035);break;
  case'wake':tone(600,1200,.12,'square',.05);break;
  case'screech':tone(2400,1800,.1,'square',.025);break;
  case'boo':tone(420,250,.3,'triangle',.045);break;
  case'toss':tone(500,900,.12,'sine',.07);break;
  case'heal':tone(880,1320,.18,'sine',.045);tone(1760,0,.12,'sine',.02,.06);break;
  case'down':tone(520,180,.45,'triangle',.08);break;
  case'revive':[660,880,1175].forEach((f,i)=>tone(f,0,.1,'triangle',.06,i*.06));break;
  case'syn':[784,988,1175,1568].forEach((f,i)=>tone(f,0,.14,'triangle',.05,i*.07));break;
  case'shield':tone(1900,2600,.05,'sine',.03);break;
  case'shbreak':tone(1400,500,.12,'sine',.05);noise(.06,.03,3000);break;
  case'split':[330,440,550].forEach((f,i)=>tone(f,f*1.4,.07,'sine',.07,i*.06));break;
  case'mute':tone(700,180,.35,'triangle',.05);break;
  case'newe':[880,660,880,660].forEach((f,i)=>tone(f,0,.08,'square',.035,i*.09));break;
  case'unlock':[784,988,1175,1568,1976].forEach((f,i)=>tone(f,0,.14,'triangle',.06,i*.08));break;
 }}
/* hit sounds: small blips tuned to the chord that is playing, so they sit inside the song */
let hitLast=0;
function hitSfx(kind){
 if(!AC||!SAVE.sfx||AC.state!=='running'||!G)return;const now=AC.currentTime;
 if(now-hitLast<.075||now-(LS['h'+kind]||-1)<.11)return;hitLast=now;LS['h'+kind]=now;
 const S=SONGS[G.si],ch=S.chAt[((Math.floor(G.beat*4)%S.L)+S.L)%S.L],n=ch[Math.floor(Math.random()*ch.length)];let f=mf(n);while(f<1000)f*=2;while(f>2000)f/=2;
 switch(kind){
  case'star':tone(f*1.5>2600?f:f*1.5,0,.045,'triangle',.03);break;
  case'ice':tone(f*2,0,.06,'sine',.02);noise(.025,.01,7000);break;
  case'water':tone(f*.6,f*.3,.06,'sine',.035);break;
  case'orb':tone(f/4,f/8,.09,'sine',.06);tone(f,0,.03,'triangle',.012);break;
  case'moon':tone(f,0,.07,'sine',.025);tone(f*1.5,0,.05,'sine',.01);break;
  case'riff':tone(f,0,.03,'square',.012);tone(f*1.01,0,.03,'square',.01,.03);break;
  case'heart':tone(f*.5,f*.75,.06,'sine',.04);break;
  case'slash':noise(.05,.03,2200);tone(f/2,0,.04,'triangle',.015);break;
  case'bolt':tone(f*2,f,.04,'square',.008);noise(.03,.014,5000);break;
 }}

/*INST*/
const mf=m=>440*Math.pow(2,(m-69)/12);
let DC=null;const dcurve=()=>{if(!DC){DC=new Float32Array(513);for(let i=0;i<513;i++){const x=(i-256)/256;DC[i]=Math.tanh(x*5)}}return DC}; /* odd length: silence maps to exactly 0, so no DC */
function osc(t,f,d,type,v,o={}){const x=AC.createOscillator(),g=AC.createGain();g.gain.value=0;x.type=type;x.frequency.setValueAtTime(f,t);if(o.f1)x.frequency.exponentialRampToValueAtTime(o.f1,t+(o.gl||d));if(o.det)x.detune.value=o.det;
 let n=x;if(o.dist){const w=AC.createWaveShaper();w.curve=dcurve();n.connect(w);n=w}
 if(o.lp){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(o.lp,t);if(o.lp1)fl.frequency.exponentialRampToValueAtTime(o.lp1,t+(o.lpT||d));fl.Q.value=o.q||.7;n.connect(fl);n=fl}
 const a=o.att||.004;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d);n.connect(g);g.connect(dest());x.start(t);x.stop(t+d+.05)}
function sus(t,f,d,type,v,o={}){const x=AC.createOscillator(),g=AC.createGain();g.gain.value=0;x.type=type;
 if(o.scoop){x.frequency.setValueAtTime(f*o.scoop,t);x.frequency.exponentialRampToValueAtTime(f,t+(o.gl||.05))}else x.frequency.setValueAtTime(f,t);
 if(o.det)x.detune.value=o.det;
 const a=o.att||.01,r=o.rel||.1,hold=Math.max(a+.02,d),sl=o.sl||.75;
 if(o.vib&&hold>.2){const l=AC.createOscillator(),lg=AC.createGain(),vd=Math.min(o.vd||.15,hold*.5);l.frequency.value=o.vib;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+vd);lg.gain.linearRampToValueAtTime(f*(o.vdep||.008),t+vd+.2);l.connect(lg);lg.connect(x.frequency);l.start(t);l.stop(t+hold+r+.05)}
 let n=x;if(o.lp){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(o.lp,t);if(o.lp1)fl.frequency.exponentialRampToValueAtTime(o.lp1,t+Math.min(hold,o.lpT||hold));fl.Q.value=o.q||.7;n.connect(fl);n=fl}
 const dk=Math.min(hold,a+.12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(v*sl,t+dk);g.gain.setValueAtTime(v*sl,t+hold);g.gain.exponentialRampToValueAtTime(.0008,t+hold+r);
 n.connect(g);g.connect(dest());x.start(t);x.stop(t+hold+r+.05)}
function nz(t,d,v,type,f,q,f1){const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();g.gain.value=0;s.buffer=nbuf();s.loop=d>.45;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f1)fl.frequency.exponentialRampToValueAtTime(f1,t+d);fl.Q.value=q||1;
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(dest());s.start(t);s.stop(t+d+.02)}
/* sung voice: saw through vowel formants; the lead cycles vowels so it sounds like syllables */
const VOW={a:[[800,6,1],[1150,8,.5],[2900,10,.25]],o:[[460,6,1],[820,8,.45],[2800,10,.2]],e:[[420,6,1],[1750,9,.42],[2600,10,.25]],u:[[340,6,1],[720,8,.35],[2500,10,.15]],i:[[310,6,.9],[2200,10,.38],[3000,10,.25]]};
const VSEQ='aaoeaiuoaeoaau';let VI=0;
function vox(t,f,d,v,w,o={}){const F=VOW[w]||VOW.a,g=AC.createGain(),pre=AC.createGain();g.gain.value=0;const hold=Math.max(.08,d),r=o.rel||.14,a=o.att||.035,xs=[];
 for(const dt of o.ens?[-o.ens,o.ens]:[0]){const x=AC.createOscillator();x.type='sawtooth';x.frequency.setValueAtTime(f*.97,t);x.frequency.exponentialRampToValueAtTime(f,t+.06);if(dt)x.detune.value=dt;x.connect(pre);xs.push(x)}
 pre.gain.value=o.ens?.72:1;
 if(hold>.22){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.5;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+.14);lg.gain.linearRampToValueAtTime(f*(o.vib||.012),t+.38);l.connect(lg);xs.forEach(x=>lg.connect(x.frequency));l.start(t);l.stop(t+hold+r+.05)}
 for(const[fr,q,amp]of F){const bp=AC.createBiquadFilter(),ga=AC.createGain();bp.type='bandpass';bp.frequency.value=fr;bp.Q.value=q;ga.gain.value=amp*2.6;pre.connect(bp);bp.connect(ga);ga.connect(g)}
 const lp=AC.createBiquadFilter(),lg2=AC.createGain();lp.type='lowpass';lp.frequency.value=900;lg2.gain.value=.18;pre.connect(lp);lp.connect(lg2);lg2.connect(g);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(v*.8,t+Math.min(hold,a+.12));g.gain.setValueAtTime(v*.8,t+hold);g.gain.exponentialRampToValueAtTime(.0008,t+hold+r);
 g.connect(dest());xs.forEach(x=>{x.start(t);x.stop(t+hold+r+.05)})}
function ep(t,f,d,v){const c=AC.createOscillator(),m=AC.createOscillator(),mg=AC.createGain(),g=AC.createGain();g.gain.value=0;c.type='sine';m.type='sine';c.frequency.value=f;m.frequency.value=f;mg.gain.setValueAtTime(f*2.2,t);mg.gain.exponentialRampToValueAtTime(f*.12,t+.5);m.connect(mg);mg.connect(c.frequency);
 const e=d+.7;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+e);c.connect(g);g.connect(dest());c.start(t);m.start(t);c.stop(t+e+.05);m.stop(t+e+.05)}
/* mixing bus: per-part gain -> pan -> (kick-ducked "pump" bus | master), sends to a room reverb and a dotted-8th delay */
let BUS=null;
function impulse(sec,dk){const sr=AC.sampleRate,n=sr*sec|0,b=AC.createBuffer(2,n,sr);for(let c=0;c<2;c++){const a=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const x=i/n;lp+=((Math.random()*2-1)-lp)*(.55-.4*x);a[i]=lp*Math.pow(1-x,dk)*(i<sr*.012?i/(sr*.012):1)}}return b}
function bus(){if(BUS&&BUS.ctx===AC)return BUS;const B={ctx:AC,si:-1,spd:-1};
 B.pump=AC.createGain();B.pump.connect(master);
 B.rvIn=AC.createBiquadFilter();B.rvIn.type='highpass';B.rvIn.frequency.value=280;B.rv=AC.createConvolver();B.rv.buffer=impulse(2.3,3.4);B.rg=AC.createGain();B.rg.gain.value=.5;B.rvIn.connect(B.rv);B.rv.connect(B.rg);B.rg.connect(master);
 B.dl=AC.createDelay(2);B.dl.delayTime.value=.35;const fb=AC.createGain();fb.gain.value=.3;const df=AC.createBiquadFilter();df.type='lowpass';df.frequency.value=3200;B.dg=AC.createGain();B.dg.gain.value=.5;B.dl.connect(df);df.connect(fb);fb.connect(B.dl);df.connect(B.dg);B.dg.connect(master);const dr=AC.createGain();dr.gain.value=.3;B.dg.connect(dr);dr.connect(B.rvIn);
 BUS=B;return B}
function busFor(S,spd){const B=bus(),si=S.style.si;if(B.si===si&&B.spd===spd)return B;B.si=si;B.spd=spd;B.rg.gain.value=S.style.rv||.5;B.dl.delayTime.value=Math.min(1.9,(S.style.dly||.75)*60/(S.bpm*spd));return B}
const PAN={dr:0,ba:0,gt:-.38,vo:0,kb:.32,tp:.24,sx:-.26,vn:-.16,hp:.42,fl:.3,pd:0};
const RVS={dr:.05,ba:0,gt:.1,vo:.3,kb:.16,tp:.16,sx:.2,vn:.32,hp:.34,fl:.3,pd:.4};
const DLS={dr:0,ba:0,gt:.07,vo:.17,kb:.12,tp:.1,sx:.09,vn:.06,hp:.12,fl:.2,pd:0};
const DRUM={
 0:(t,v,s)=>{const k=(s.dr==='soft'||s.dr==='brush')?.72:1;osc(t,172,.36,'sine',1.05*v*k,{f1:47,gl:.075});osc(t,110,.09,'triangle',.3*v*k,{f1:50,gl:.05});nz(t,.007,.26*v*k,'highpass',2500);
  if(s.pump&&v>.75){const P=bus().pump.gain;P.setTargetAtTime(1-s.pump,t,.006);P.setTargetAtTime(1,t+.035,.085)}},
 1:(t,v,s)=>{if(s.dr==='brush'){nz(t,.22,.2*v,'bandpass',2600,.5);return}nz(t,.17,.38*v,'bandpass',2000,.7);nz(t,.06,.18*v,'highpass',6000);osc(t,230,.08,'triangle',.25*v,{f1:175})},
 2:(t,v,s)=>nz(t,.032,(s.dr==='brush'?.13:.21)*v,'highpass',s.dr==='brush'?7000:9500),
 3:(t,v,s)=>nz(t,s.dr==='disco'?.2:.26,.17*v,'highpass',7800,.7),
 4:(t,v)=>{nz(t,1.4,.18*v,'highpass',5200);nz(t,.9,.08*v,'bandpass',3500,.5)},
 5:(t,v)=>{nz(t,.045,.28*v,'bandpass',2700,3);osc(t,820,.03,'square',.05*v)},
 6:(t,v)=>osc(t,210,.26,'sine',.5*v,{f1:110}),
 7:(t,v)=>{for(const o of[0,.012,.024])nz(t+o,.028,.3*v,'bandpass',1150,1.5);nz(t+.034,.15,.22*v,'bandpass',1250,1.2)},
 8:(t,v)=>nz(t,.05,.11*v,'bandpass',8200,1.1),
};
const each=(N,f)=>N.forEach((n,i)=>f(n,i===N.length-1));
const VOICE={
 dr:(N,t,d,v,s)=>{for(const n of N)if(DRUM[n])DRUM[n](t,v,s)},
 ba:(N,t,d,v,s)=>{const f=mf(N[0]);
  if(s.ba==='synth'){const dd=Math.min(d,.42)+.05;osc(t,f,dd,'sawtooth',.26*v,{lp:2300,lp1:210,q:6});osc(t,f,dd,'square',.05*v,{lp:800});osc(t,f,dd+.02,'sine',.3*v)}
  else if(s.ba==='soft'){osc(t,f,d+.15,'triangle',.42*v,{att:.012});osc(t,f*2,d*.5+.05,'sine',.08*v)}
  else if(s.ba==='funk'){osc(t,f,Math.min(d,.28)+.05,'sawtooth',.36*v,{lp:2100,lp1:300,q:2.5});osc(t,f,.22,'sine',.32*v)}
  else{osc(t,f,d*.9+.06,'sawtooth',.32*v,{lp:1150,lp1:260});osc(t,f,d*.9+.06,'sine',.3*v)}},
 gt:(N,t,d,v,s)=>{
  if(s.gt==='cut'){N.forEach((n,i)=>osc(t+i*.004,mf(n),.085,'sawtooth',.05*v,{lp:4800,lp1:1300,q:1.2,att:.002}));nz(t,.018,.03*v,'bandpass',3200,1.2)}
  else if(s.gt==='clean')N.forEach((n,i)=>{const tt=t+i*.014;osc(tt,mf(n),Math.max(.45,d+.3),'triangle',.13*v,{att:.002,lp:2600,lp1:900});osc(tt,mf(n)*2,.2,'square',.014*v,{lp:3000})});
  else if(s.gt==='funk')N.forEach(n=>osc(t,mf(n),.11,'square',.055*v,{lp:1700,lp1:650,q:3}));
  else N.forEach(n=>osc(t,mf(n),d+.07,'sawtooth',.06*v,{dist:1,lp:3400,lp1:1500}))},
 vo:(N,t,d,v,s)=>{if(s.vo==='lead'){const w=VSEQ[VI++%VSEQ.length];each(N,(n,top)=>vox(t,mf(n),d,(top?.16:.075)*v,top?w:'u',{ens:top?5:0}))}else N.forEach(n=>vox(t,mf(n),d,.1*v,'a',{ens:9,att:.12,vib:.006,rel:.3}))},
 kb:(N,t,d,v,s)=>{if(s.kb==='synth'){const dd=Math.min(d,.6)+.06;N.forEach(n=>{const f=mf(n);for(const dt of[-10,10])osc(t,f,dd,'sawtooth',.042*v,{det:dt,lp:5200,lp1:1100,q:1,att:.004})})}
  else if(s.kb==='ep')N.forEach(n=>ep(t,mf(n),d,.07*v));else N.forEach(n=>{const f=mf(n);osc(t,f,d+.6,'triangle',(s.kb==='soft'?.11:.15)*v,{att:.003,lp:3200,lp1:800});osc(t,f*2,.3,'sine',.04*v);osc(t,f*3,.08,'sine',.02*v)})},
 tp:(N,t,d,v,s)=>each(N,(n,top)=>{const f=mf(n),k=top?1:.6;if(s.tp==='muted')sus(t,f,d,'sawtooth',.13*v*k,{scoop:.98,lp:600,lp1:1500,lpT:.08,att:.04,rel:.12,vib:5,vdep:.006});else sus(t,f,d,'sawtooth',.15*v*k,{scoop:.97,gl:.04,lp:800,lp1:3200,lpT:.05,att:.025,rel:.08})}),
 sx:(N,t,d,v)=>each(N,(n,top)=>{const f=mf(n),k=top?1:.55;sus(t,f,d,'sawtooth',.13*v*k,{scoop:.95,gl:.06,lp:1900,q:1.6,att:.035,vib:5,vd:.2,vdep:.01,rel:.1,sl:.8});sus(t,f,d,'square',.035*v*k,{lp:1100,att:.04,rel:.1});if(top)nz(t,.07,.04*v,'bandpass',2500,1.5)}),
 vn:(N,t,d,v,s)=>{const pad=s.vn!=='lead';each(N,(n,top)=>{const f=mf(n);for(const dt of[-8,8])sus(t,f,d,'sawtooth',(pad?.05:top?.075:.042)*v,{det:dt,lp:pad?2600:4000,att:pad?.22:.08,vib:5.6,vd:.18,vdep:pad?.004:.007,rel:pad?.3:.16,sl:.9})})},
 hp:(N,t,d,v)=>N.forEach(n=>{const f=mf(n);osc(t,f,1.3,'triangle',.3*v,{att:.002});osc(t,f*2,.4,'sine',.07*v,{att:.002});osc(t,f*3,.12,'sine',.03*v)}),
 fl:(N,t,d,v)=>each(N,(n,top)=>{const f=mf(n),k=top?1:.5;sus(t,f,d,'sine',.2*v*k,{att:.04,vib:5,vd:.15,vdep:.01,rel:.1,sl:.85});sus(t,f*2,d,'sine',.02*v*k,{att:.04});if(top)nz(t,.08,.05*v,'bandpass',Math.min(9000,f*2),2)}),
};
/* stage x instrument gains: offline loudness measured and evened out, lead part a little forward */
const MIXS=[{"dr":0.157,"ba":0.222,"gt":2.191,"vo":0.436,"kb":0.787,"tp":0.244,"sx":0.379,"vn":0.628,"hp":0.125,"fl":0.142},{"dr":0.219,"ba":0.312,"gt":0.502,"vo":0.427,"kb":0.387,"tp":0.354,"sx":0.304,"vn":0.587,"hp":0.126,"fl":0.135},{"dr":0.159,"ba":0.208,"gt":2.2,"vo":0.719,"kb":0.343,"tp":0.284,"sx":0.459,"vn":0.619,"hp":0.126,"fl":0.137},{"dr":0.227,"ba":0.26,"gt":0.325,"vo":0.66,"kb":0.376,"tp":0.443,"sx":0.312,"vn":0.54,"hp":0.135,"fl":0.246},{"dr":0.151,"ba":0.228,"gt":1.113,"vo":0.477,"kb":0.25,"tp":0.507,"sx":0.321,"vn":0.562,"hp":0.119,"fl":0.134},{"dr":0.156,"ba":0.299,"gt":0.502,"vo":0.461,"kb":1.081,"tp":0.242,"sx":0.332,"vn":0.552,"hp":0.123,"fl":0.132}];
let IGc={};
function ig(id){if(IGc.ctx!==AC)IGc={ctx:AC};if(!IGc[id]){const B=bus(),g=AC.createGain();let n=g;if(AC.createStereoPanner&&PAN[id]){const p=AC.createStereoPanner();p.pan.value=PAN[id];g.connect(p);n=p}n.connect(id==='dr'?master:B.pump);
  if(RVS[id]){const r=AC.createGain();r.gain.value=RVS[id];g.connect(r);r.connect(B.rvIn)}if(DLS[id]){const q=AC.createGain();q.gain.value=DLS[id];g.connect(q);q.connect(B.dl)}IGc[id]=g}return IGc[id]}
function play(ins,N,t,d,v,s){const g=ig(ins);g.gain.value=MIXS[s.si][ins];OUT=g;try{VOICE[ins](N,t,d,v,s)}finally{OUT=null}}
function padPlay(N,t,d,s){const g=ig('pd');g.gain.value=1;OUT=g;try{N.forEach(n=>{for(const dt of[-9,9])sus(t,mf(n),d,'sawtooth',.013,{det:dt,lp:1100,att:.45,rel:.6,sl:1})})}finally{OUT=null}}
/* songs: per level, merge the events that sound at that level; a note is an attack if its attack level is reached */
function lvlEvents(S,ins,L){const m=new Map();for(const e of S.parts[ins]){if(e[3]>L)continue;let o=m.get(e[0]);const at=e[4]<=L?1:0,v=e[5]||1;
  if(!o){m.set(e[0],[e[0],e[1].slice(),e[2],at,v]);continue}for(const n of e[1])if(!o[1].includes(n))o[1].push(n);o[1].sort((a,b)=>a-b);o[2]=Math.max(o[2],e[2]);o[3]|=at;o[4]=Math.max(o[4],v)}
 const a=[...m.values()].sort((x,y)=>x[0]-y[0]);if(ins!=='dr'&&ins!=='hp')a.forEach((o,i)=>{const nx=i+1<a.length?a[i+1][0]:a[0][0]+S.L;o[2]=Math.max(1,Math.min(o[2],nx-o[0]))});return a}
SONGS.forEach((S,i)=>{S.style.si=i;S.L=S.bars*16;S.lv={};for(const ins in S.parts)S.lv[ins]=[1,2,3].map(L=>lvlEvents(S,ins,L));
 S.padAt=new Array(S.L).fill(null);for(const p of S.pad)S.padAt[p[0]]=p;S.chAt=[];let cur=S.pad[0][1];for(let k=0;k<S.L;k++){if(S.padAt[k])cur=S.padAt[k][1];S.chAt.push(cur)}});
/*/INST*/
/* event index: EVI[stage][ins][lv-1][step] = [step,notes,len,attack,vel]; STEPS = attack steps only */
const SPB=4; /* steps per beat (16th notes) */
const EVI=SONGS.map(S=>{const o={};for(const ins in S.lv)o[ins]=S.lv[ins].map(evs=>{const a=new Array(S.L).fill(null);for(const e of evs)a[e[0]]=e;return a});return o});
const STEPS=SONGS.map(S=>{const o={};for(const ins in S.lv)o[ins]=S.lv[ins].map(evs=>evs.filter(e=>e[3]).map(e=>e[0]));return o});
function silent(t){if(t.down>0||t.mute>0)return true;const sk=t.st&&t.st.type;return sk==='stun'||sk==='sleep'}
function playStep(k,at){
 const si=G.si,S=SONGS[si],L=S.L,i=((k%L)+L)%L,sp=15/(S.bpm*G.speed);
 if(!SAVE.bgm)return;
 busFor(S,G.speed);
 const pe=S.padAt[i];if(pe)padPlay(pe[1],at,pe[2]*sp*.97,S.style);
 if(i%4===2)noise(.02,.008,6500,at);
 const lv={},cnt={};
 for(const t of G.towers){if(silent(t))continue;const sk=t.st&&t.st.type;if(sk==='para'&&(k>>2)%2)continue;const c=CB[t.type],e=effLv(t);lv[c.ins]=Math.max(lv[c.ins]||0,e);cnt[c.ins]=(cnt[c.ins]||0)+1}
 for(const ins in lv){const ev=EVI[si][ins][lv[ins]-1][i];if(ev)play(ins,ev[1],at,ev[2]*sp,ev[4]*Math.min(1.35,1+.15*(cnt[ins]-1))*(G.over&&!G.won?.5:1),S.style)}
}
let schedK=-1;
setInterval(()=>{
 if(!AC||AC.state!=='running'||!G||G.paused||(G.over&&!G.won)){schedK=-1;return}
 const rate=G.S.bpm*G.speed/60,nowA=AC.currentTime,bNow=G.beat+(nowA-G.anchorA)*rate,hor=bNow+.16*rate;
 let k=Math.max(schedK+1,Math.ceil(bNow*SPB));
 for(;k/SPB<=hor;k++)playStep(k,Math.max(nowA,nowA+(k/SPB-bNow)/rate));
 schedK=k-1;
},25);
/* tap a girl: her part for the next bar, on the grid */
function lick(ins){
 if(!AC||!SAVE.sfx||AC.state!=='running')return;
 const si=G?G.si:0,S=SONGS[si],L=S.L,spd=G?G.speed:1,sp=15/(S.bpm*spd);let k0,t0;busFor(S,spd);
 if(G&&!G.paused){const rate=S.bpm*spd/60,b=G.beat+(AC.currentTime-G.anchorA)*rate;k0=Math.ceil(b*SPB+.05);t0=AC.currentTime+(k0/SPB-b)/rate}else{k0=(lick.n=(lick.n||0)+16);t0=AC.currentTime+.02}
 for(let j=0;j<16;j++){const ev=EVI[si][ins][2][((k0+j)%L+L)%L];if(ev)play(ins,ev[1],t0+j*sp,ev[2]*sp,1.2*ev[4],S.style)}
}
/* tutorial / title demo: a few instruments of a stage together for n bars */
function demoPlay(si,list,bars){
 if(!AC||AC.state!=='running')return 0;const S=SONGS[si],sp=15/S.bpm,t0=AC.currentTime+.05;busFor(S,1);
 for(let k=0;k<bars*16;k++){const at=t0+k*sp,pe=S.padAt[k%S.L];if(pe)padPlay(pe[1],at,pe[2]*sp*.97,S.style);for(const ins of list){const ev=EVI[si][ins][1][k%S.L];if(ev)play(ins,ev[1],at,ev[2]*sp,ev[4],S.style)}}
 return bars*16*sp;
}
