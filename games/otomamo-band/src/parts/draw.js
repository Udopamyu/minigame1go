const jit=(j,x)=>{const v=Math.sin(j*12.9898+x*78.233)*43758.5453;return(v-Math.floor(v))*2-1};
let scr=null,sctx=null;
function poseOf(t){if(G&&G.over&&G.towers.includes(t))return G.won?'joy':'down';if(t.down>0)return'down';const sk=t.st&&t.st.type;if(sk==='stun'||sk==='sleep')return'hurt';if(t.atkT>0)return'atk';if(t.joyT>0)return'joy';return'idle'}
function drawChar(c2,id,pose,x,y,s,flip,sx,sy){const f=FR[id][pose],im=f.im;if(!im.complete||!im.naturalWidth)return;c2.save();c2.translate(x,y);c2.scale((flip?-1:1)*sx,sy);c2.drawImage(im,-f.ax*s,-f.ay*s,im.naturalWidth*s,im.naturalHeight*s);c2.restore()}
function playsNow(t){if(!G||silent(t))return false;const L=SONGS[G.si].L,k=Math.floor(G.beat*SPB);return!!EVI[G.si][CB[t.type].ins][effLv(t)-1][((k%L)+L)%L]}
function headY(t,pose){return(t.y+.92)-FR[t.type][pose].ay*SC}
function drawTower(t,alpha){
 const pose=alpha?'idle':poseOf(t),k=clock+(t.ph||0),c=CB[t.type];
 let sx=1,sy=1+.018*Math.sin(k*2.4),ox=0,oy=0,tint=null,flip=false;
 if(!alpha&&pose!=='down'){const b=G.beat,pu=Math.pow(1-(b-Math.floor(b)),4);sy*=1-pu*.03;sx*=1+pu*.02}
 if(pose==='atk'){const p=Math.max(0,t.atkT/.24);sx*=1+.07*p;sy*=1+.07*p;flip=t.face!==c.nat}
 if(pose==='joy')oy=-Math.abs(Math.sin(clock*9+(t.ph||0)))*.13;
 if(pose==='hurt'&&t.st&&t.st.type==='stun')ox=Math.sin(k*18)*.02;
 if(t.st&&t.st.type==='para'){const j=Math.floor(k*9);ox+=jit(j,1)*.03;if(j%3===0)tint='rgba(255,230,80,.45)'}
 if(t.hitT>0){const p=t.hitT/.28;ox+=Math.sin(p*28)*.05*p*(t.hitS||1);tint=`rgba(255,255,255,${(.75*p).toFixed(3)})`}
 if(pose==='down'&&!(G&&G.over))tint='rgba(45,30,80,.38)';
 if(t.mute>0&&!(t.down>0)&&!alpha)tint='rgba(70,64,96,.32)';
 const s=SC*T,fx=(t.x+.5+ox)*T,fy=(t.y+.92+oy)*T;
 if(tint||alpha){
  const SW=Math.ceil(3.2*T),SH=Math.ceil(2.4*T),ay=SH-Math.round(.3*T),nw=Math.ceil(SW*dpr),nh=Math.ceil(SH*dpr);
  if(!scr){scr=document.createElement('canvas');sctx=scr.getContext('2d')}
  if(scr.width<nw||scr.height<nh){scr.width=nw;scr.height=nh}
  sctx.setTransform(1,0,0,1,0,0);sctx.clearRect(0,0,nw,nh);sctx.setTransform(dpr,0,0,dpr,0,0);sctx.imageSmoothingEnabled=true;sctx.imageSmoothingQuality='high';
  drawChar(sctx,t.type,pose,SW/2,ay,s,flip,sx,sy);
  if(tint){sctx.globalCompositeOperation='source-atop';sctx.fillStyle=tint;sctx.fillRect(0,0,SW,SH);sctx.globalCompositeOperation='source-over'}
  ctx.save();if(alpha)ctx.globalAlpha=alpha;ctx.drawImage(scr,0,0,nw,nh,fx-SW/2,fy-ay,SW,SH);ctx.restore();
 }else{ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';drawChar(ctx,t.type,pose,fx,fy,s,flip,sx,sy);ctx.restore()}
 if(alpha)return;
 const gx=(t.x+.5)*T,gy=(t.y+.92)*T;
 {const fr=G.beat*SPB-Math.floor(G.beat*SPB),bo=playsNow(t)?Math.pow(1-fr,2):0,sz=T*.5*(1+bo*.16);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(ICV[c.ins],gx+T*.42-sz/2,gy-T*.1-sz-bo*T*.1,sz,sz)}
 if(t.lv>1){const r=Math.max(3,T*.07);for(let i=0;i<t.lv;i++){starPath(gx-T*.3+i*.16*T,gy-T*.02,r);ctx.fillStyle='#ffd23f';ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#5a3a00';ctx.stroke()}}
 const mh=maxHP(t);
 if(t.down>0||t.hp<mh-.01){const bw=T*.62,bh=Math.max(3,T*.075),bx=gx-bw/2,by=gy+T*.05;ctx.fillStyle='#2b1d3a';ctx.fillRect(bx-1,by-1,bw+2,bh+2);
  if(t.down>0){ctx.fillStyle='#6f6290';ctx.fillRect(bx,by,bw*(1-t.down/DOWN_T),bh)}
  else{const f=Math.max(0,t.hp/mh);ctx.fillStyle=f>.5?'#7dff9b':f>.25?'#ffd23f':'#ff5a6e';ctx.fillRect(bx,by,bw*f,bh)}}
 if(t.down>0&&!G.over){const hy=headY(t,'down')*T;ctx.font=`${Math.round(T*.22)}px DotGothic16,sans-serif`;const lb='ダウン '+Math.ceil(t.down),w=ctx.measureText(lb).width+10,bh=T*.32;rr(gx-w/2,hy-bh-2,w,bh,bh/2);ctx.fillStyle='#4a3a6b';ctx.fill();ctx.fillStyle='#fff';ctx.fillText(lb,gx,hy-bh/2-1)}
 if(t.st)drawStatus(t,pose);
 else if(t.mute>0&&!(t.down>0))drawMuted(t,pose);
}
function drawMuted(t,pose){const x=(t.x+.5)*T,y=(headY(t,pose)-.05)*T,r=T*.2;ctx.fillStyle='rgba(30,26,42,.9)';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.strokeStyle='#b3acc8';ctx.lineWidth=2;ctx.stroke();
 ctx.font=`${Math.round(T*.26)}px DotGothic16,sans-serif`;ctx.fillStyle='#ffffff';ctx.fillText('♪',x,y+1);ctx.strokeStyle='#ff5a6e';ctx.lineWidth=Math.max(2,T*.05);ctx.beginPath();ctx.moveTo(x-r*.7,y+r*.7);ctx.lineTo(x+r*.7,y-r*.7);ctx.stroke()}
function drawMuteAura(e){const r=EN.muton.muteR*T,x=e.x*T,y=e.y*T,a=.45+.15*Math.sin(clock*4+e.ph);ctx.save();ctx.fillStyle=`rgba(40,34,60,${a*.35})`;ctx.strokeStyle=`rgba(179,172,200,${a+.2})`;ctx.lineWidth=2;ctx.setLineDash([T*.12,T*.1]);ctx.lineDashOffset=-clock*T*.4;ctx.beginPath();ctx.ellipse(x,y,r,r*.82,0,0,7);ctx.fill();ctx.stroke();ctx.setLineDash([]);
 ctx.font=`${Math.round(T*.24)}px DotGothic16,sans-serif`;for(let i=0;i<3;i++){const an=clock*.9+i*2.09+e.ph,qx=x+Math.cos(an)*r*.72,qy=y+Math.sin(an)*r*.6;ctx.globalAlpha=.75;ctx.fillStyle='#d9d3ea';ctx.fillText('♪',qx,qy);ctx.strokeStyle='#ff5a6e';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(qx-T*.09,qy+T*.09);ctx.lineTo(qx+T*.09,qy-T*.09);ctx.stroke()}ctx.restore()}
function drawEShot(s){const x=s.x*T,y=s.y*T;
 if(s.k==='sonic'){const a=Math.atan2(s.tw.y+.35-s.y,s.tw.x+.5-s.x);ctx.strokeStyle='#ffe066';ctx.lineWidth=Math.max(1.5,T*.045);for(let i=0;i<3;i++){ctx.globalAlpha=1-i*.28;ctx.beginPath();ctx.arc(x-Math.cos(a)*i*T*.1,y-Math.sin(a)*i*T*.1,T*(.08+i*.05),a-.9,a+.9);ctx.stroke()}ctx.globalAlpha=1}
 else if(s.k==='mist'){ctx.fillStyle='rgba(200,170,255,.6)';ctx.beginPath();ctx.arc(x,y,T*.15,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(x-T*.05,y-T*.05,T*.045,0,7);ctx.fill();ctx.font=`${Math.round(T*.2)}px DotGothic16,sans-serif`;ctx.fillStyle='#3a2d5c';ctx.fillText('z',x+T*.02,y+T*.02)}
 else if(s.k==='bubble'){const r=T*(.11+.015*Math.sin(s.t*12));ctx.fillStyle='rgba(127,216,255,.35)';ctx.strokeStyle='#bfefff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(x-r*.35,y-r*.35,r*.25,0,7);ctx.fill()}
 else{shadow(s.gx,s.gy+.25,.12,.05);ctx.save();ctx.translate(x,y);ctx.rotate(s.t*10);const q=T*.1;ctx.fillStyle='#2e2838';ctx.fillRect(-q,-q,q*2,q*2);ctx.fillStyle='#a89f91';ctx.fillRect(-q*.8,-q*.8,q*1.6,q*1.6);ctx.fillStyle='#d4cdbf';ctx.fillRect(-q*.6,-q*.6,q*.6,q*.6);ctx.restore()}
}
function drawEnemy(e){
 const b=EN[e.type],fr=SE[e.type],f=fr.length>1?fr[Math.floor(clock*(b.float?4:8)+e.ph)%2]:fr[0],img=f[e.flash>0?1:(e.freezeT>0||e.slowT>0)?2:0];
 const w=b.size*T,h=w*img.height/img.width;let sx=1,sy=1,lift=0;
 const bph=G.beat-Math.floor(G.beat);
 if(e.type==='slime'||e.type==='boss'||e.type==='bigslime'){const q=e.freezeT>0?0:Math.pow(1-bph,3)-.3;sx=1+q*.14;sy=1-q*.14}
 if(e.type==='muton'){sx=1+.04*Math.sin(clock*6+e.ph);sy=1-.04*Math.sin(clock*6+e.ph)}
 if(b.fly)lift=(.35+Math.sin(clock*5+e.ph)*.06)*T;if(b.ghost)lift=(.1+Math.sin(clock*3+e.ph)*.05)*T;if(b.float)lift=(.16+Math.sin(clock*2.4+e.ph)*.06)*T;if(e.type==='golem')lift=Math.sin(Math.PI*bph)*.05*T;else if(!b.fly&&!b.ghost&&!b.float&&e.freezeT<=0)lift=Math.sin(Math.PI*bph)*.12*T;
 const L=e.atkA>0?Math.sin((1-e.atkA/.35)*Math.PI):0;sx*=1+L*.2;sy*=1+L*.2;
 const px=e.x*T+e.atkDir*L*T*.1,py=(e.y+.28)*T-lift;
 ctx.save();ctx.translate(px,py);ctx.scale(sx,sy);if(b.ghost)ctx.globalAlpha=.88;ctx.imageSmoothingEnabled=false;ctx.drawImage(img,-w/2,-h,w,h);ctx.restore();
 if(e.sh>0){const r=w*.66,cy=py-h*.52;ctx.fillStyle=`rgba(191,239,255,${.16+.06*Math.sin(clock*5+e.ph)})`;ctx.strokeStyle='rgba(214,246,255,.9)';ctx.lineWidth=Math.max(1.5,T*.04);ctx.beginPath();ctx.arc(px,cy,r,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(px-r*.45,cy-r*.45,r*.13,0,7);ctx.fill();
  for(let i=0;i<b.shield;i++){ctx.fillStyle=i<e.sh?'#bfefff':'rgba(60,70,110,.7)';ctx.beginPath();ctx.arc(px+(i-(b.shield-1)/2)*T*.14,cy-r-T*.06,T*.045,0,7);ctx.fill()}}
 if(e.confT>0){ctx.font=`${Math.round(T*.3)}px DotGothic16,sans-serif`;ctx.lineWidth=3;ctx.strokeStyle='#2b1d3a';ctx.strokeText('?',px+Math.sin(clock*8)*T*.1,py-h-4);ctx.fillStyle='#ff8fa3';ctx.fillText('?',px+Math.sin(clock*8)*T*.1,py-h-4)}
 if(e.freezeT>0){ctx.strokeStyle='rgba(191,234,255,.9)';ctx.lineWidth=2;ctx.strokeRect(px-w/2-2,py-h-2,w+4,h+4)}
 if(e.hp<e.max){const bw=(b.boss?1.1:.55)*T,bh=Math.max(3,T*(b.boss?.1:.07)),bx=px-bw/2,by=py-h-bh-4-(e.sh>0?T*.16:0),f2=Math.max(0,e.hp/e.max);ctx.fillStyle='#2b1d3a';ctx.fillRect(bx-1,by-1,bw+2,bh+2);ctx.fillStyle=f2>.5?'#7dff9b':f2>.25?'#ffd23f':'#ff5a6e';ctx.fillRect(bx,by,bw*f2,bh)}
}
const STLBL={stun:'きぜつ',sleep:'ねむり',para:'しびれ'};
function drawStatus(t,pose){
 const x=(t.x+.5)*T,y=(headY(t,pose)+.12)*T,ty=t.st.type;
 if(ty==='stun'){for(let i=0;i<3;i++){const a=clock*5+i*2.094;starPath(x+Math.cos(a)*T*.28,y+Math.sin(a)*T*.09,T*.07);ctx.fillStyle='#ffe066';ctx.fill();ctx.strokeStyle='#6b4a00';ctx.lineWidth=1;ctx.stroke()}}
 else if(ty==='sleep'){for(let i=0;i<3;i++){const f=(clock*.7+i/3)%1;ctx.globalAlpha=1-f;ctx.font=`${Math.round(T*(.17+f*.14))}px DotGothic16,sans-serif`;const zx=x+T*(.14+f*.3),zy=y-T*f*.5;ctx.lineWidth=3;ctx.strokeStyle='#2b1d3a';ctx.strokeText('Z',zx,zy);ctx.fillStyle='#bfe0ff';ctx.fillText('Z',zx,zy)}ctx.globalAlpha=1}
 else{const cy=(t.y+.35)*T;ctx.strokeStyle='#ffe066';ctx.lineWidth=Math.max(1.5,T*.04);for(let i=0;i<2;i++){let px=x+(Math.random()-.5)*T*.7,py=cy+(Math.random()-.5)*T*.8;ctx.beginPath();ctx.moveTo(px,py);for(let j=0;j<3;j++){px+=(Math.random()-.5)*T*.2;py+=T*.08;ctx.lineTo(px,py)}ctx.stroke()}}
 ctx.font=`${Math.round(T*.22)}px DotGothic16,sans-serif`;const lb=(ty!=='para'&&Math.sin(clock*4)>0)?'タップ！':STLBL[ty],w=ctx.measureText(lb).width+10,bh=T*.32,by=y-T*.4-bh/2;
 rr(x-w/2,by,w,bh,bh/2);ctx.fillStyle=ty==='sleep'?'#3a2d5c':ty==='stun'?'#6b4a00':'#5a4a00';ctx.fill();ctx.fillStyle='#fff';ctx.fillText(lb,x,by+bh/2+1);
}
function drawShot(s){
 const x=s.x*T,y=s.y*T;
 if(s.kind==='star'){starPath(x,y,T*.12);ctx.fillStyle='#ffe066';ctx.fill();ctx.strokeStyle='#7a4c00';ctx.lineWidth=1.3;ctx.stroke()}
 else if(s.kind==='ice'){const a=Math.atan2(s.ty-s.y,s.tx-s.x);ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.moveTo(T*.17,0);ctx.lineTo(0,T*.06);ctx.lineTo(-T*.12,0);ctx.lineTo(0,-T*.06);ctx.closePath();ctx.fillStyle='#d6f3ff';ctx.fill();ctx.strokeStyle='#2a6fa8';ctx.lineWidth=1.3;ctx.stroke();ctx.restore()}
 else if(s.kind==='orb'){const r=T*(s.crit?.17:.12);ctx.fillStyle='rgba(167,123,255,.35)';ctx.beginPath();ctx.arc(x,y,r*1.8,0,7);ctx.fill();ctx.fillStyle='#2a1450';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.strokeStyle='#d9c4ff';ctx.lineWidth=2;ctx.stroke()}
 else if(s.kind==='water'){ctx.fillStyle='#4fd1ff';ctx.beginPath();ctx.arc(x,y,T*.1,0,7);ctx.fill();ctx.fillStyle='#e8fbff';ctx.beginPath();ctx.arc(x-T*.03,y-T*.03,T*.035,0,7);ctx.fill()}
 else if(s.kind==='moon'){ctx.save();ctx.translate(x,y);ctx.rotate(s.rot*.5);ctx.fillStyle='rgba(185,166,255,.35)';ctx.beginPath();ctx.arc(0,0,T*.19,0,7);ctx.fill();ctx.fillStyle='#e9ddff';ctx.beginPath();ctx.arc(0,0,T*.12,0,7);ctx.fill();ctx.fillStyle='#4a2f8a';ctx.beginPath();ctx.arc(T*.05,-T*.03,T*.09,0,7);ctx.fill();ctx.restore()}
 else if(s.kind==='riff'){ctx.save();ctx.translate(x,y);ctx.rotate(s.rot);ctx.fillStyle='#3fe0e8';ctx.fillRect(-T*.08,-T*.08,T*.16,T*.16);ctx.fillStyle='#10202a';ctx.fillRect(-T*.04,-T*.04,T*.08,T*.08);ctx.restore()}
 else if(s.kind==='heart'){const p=Math.min(1,s.t/s.T);shadow(s.sx+(s.ex-s.sx)*p,s.sy+(s.ey-s.sy)*p+.3,.12,.05);const w=T*.3,h=w*HEART_C.height/HEART_C.width;ctx.imageSmoothingEnabled=false;ctx.drawImage(HEART_C,x-w/2,y-h/2,w,h)}
}
function drawLinks(list,pv){
 const cnt={};ctx.lineCap='round';
 for(const l of list){const k=[l.a.x,l.a.y,l.b.x,l.b.y].join(),n=cnt[k]=(cnt[k]||0)+1,o=(n===1?0:(n%2?1:-1)*Math.ceil((n-1)/2))*T*.12,h=l.a.y===l.b.y;
  const ax=(l.a.x+.5)*T+(h?0:o),ay=(l.a.y+.82)*T+(h?o:0),bx=(l.b.x+.5)*T+(h?0:o),by=(l.b.y+.82)*T+(h?o:0);
  ctx.setLineDash(pv?[T*.14,T*.1]:[]);ctx.globalAlpha=pv?.55:.4;ctx.strokeStyle=l.z.col;ctx.lineWidth=T*.34;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
  ctx.globalAlpha=1;ctx.strokeStyle='rgba(30,15,50,.55)';ctx.lineWidth=T*.13;ctx.stroke();ctx.strokeStyle=l.z.col;ctx.lineWidth=T*.07;ctx.stroke();
  if(!pv){const pu=Math.pow(1-(G.beat-Math.floor(G.beat)),3);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc((ax+bx)/2,(ay+by)/2,T*(.05+pu*.04),0,7);ctx.fill()}}
 ctx.setLineDash([]);ctx.globalAlpha=1}
function drawDeco2(){const th=THEMES[G.S.theme];
 if(th.sunset){const g=ctx.createLinearGradient(0,0,0,cvH);g.addColorStop(0,'rgba(255,120,80,.22)');g.addColorStop(.5,'rgba(255,170,90,.06)');g.addColorStop(1,'rgba(120,40,90,.12)');ctx.fillStyle=g;ctx.fillRect(0,0,cvW,cvH);
  ctx.strokeStyle='rgba(60,30,40,.7)';ctx.lineWidth=2;for(let i=0;i<3;i++){const x=((clock*T*.6+i*173)%(cvW+60))-30,y=PAD+T*(1+i*1.3)+Math.sin(clock*2+i)*4,f=Math.sin(clock*8+i)*3;ctx.beginPath();ctx.moveTo(x-7,y-f);ctx.lineTo(x,y);ctx.lineTo(x+7,y-f);ctx.stroke()}}
 else if(th.castle){for(let i=0;i<16;i++){const x=((i*71.3+Math.sin(clock*.5+i)*30)%cvW+cvW)%cvW,y=((i*113.7+Math.cos(clock*.4+i*2)*25)%cvH+cvH)%cvH,a=.5+.5*Math.sin(clock*3+i);ctx.fillStyle=i%2?`rgba(255,210,90,${a*.8})`:`rgba(200,162,255,${a*.8})`;ctx.fillRect(x,y,3,3)}}
 else if(G.S.theme==='flower'){for(let i=0;i<12;i++){const x=((i*131.7+clock*T*.35)%(cvW+40))-20,y=((i*89.3+Math.sin(clock+i)*20+clock*T*.12)%cvH);ctx.fillStyle=['rgba(255,154,193,.9)','rgba(255,243,160,.9)','rgba(255,255,255,.85)'][i%3];ctx.fillRect(x,y,3,2)}}
 else drawDeco()}
function draw(){
 ctx.setTransform(dpr,0,0,dpr,0,0);
 if(!G){ctx.fillStyle='#1a1228';ctx.fillRect(0,0,cvW,cvH);return}
 const shk=G.shake>0?(Math.random()-.5)*G.shake*T*.25:0;
 ctx.save();ctx.translate(shk,PAD);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(G.map,0,-T,COLS*T,(ROWS+1)*T);
 ctx.fillStyle='rgba(15,8,35,.25)';ctx.fillRect(0,-PAD,cvW,PAD);
 for(const en of G.entries){G.entry=en;drawPortal()}
 if(G.selType){ctx.fillStyle='rgba(255,255,255,.11)';for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(canBuild(x,y))ctx.fillRect(x*T+2,y*T+2,T-4,T-4)}
 if(G.sel){const t=G.sel;drawRange(t.x,t.y,rangeOf(t),CB[t.type].heal?'rgba(125,255,155,.12)':null);if(t.type==='momo')drawRange(t.x,t.y,CB.momo.auraR+.3*(t.lv-1),'rgba(255,122,168,.14)')}
 const gh=G.selType&&G.ghost;
 if(gh){const ok=canBuild(gh.x,gh.y);ctx.fillStyle=ok?'rgba(125,255,155,.35)':'rgba(255,90,110,.4)';ctx.fillRect(gh.x*T,gh.y*T,T,T);if(ok){const c=CB[G.selType],pp=synPreview(G.selType,gh.x,gh.y);drawRange(gh.x,gh.y,c.range+(pp.eff.range||0),'rgba(125,255,155,.12)')}}
 for(const e of G.enemies)if(EN[e.type].muteR)drawMuteAura(e);
 for(const e of G.enemies){const b=EN[e.type];shadow(e.x,e.y+.27,b.size*.36,b.size*.12)}
 for(const t of G.towers)shadow(t.x+.5,t.y+.9,.3,.1);
 for(const t of G.towers){if(!t.syn||!t.syn.length||t.down>0)continue;t.syn.forEach((id,i)=>{ctx.strokeStyle=SYNMAP[id].col;ctx.lineWidth=Math.max(2,T*.06);ctx.beginPath();ctx.ellipse((t.x+.5)*T,(t.y+.88)*T,(.36+i*.07)*T,(.14+i*.035)*T,0,0,7);ctx.stroke()})}
 drawLinks(G.synLinks,false);
 const gpv=gh&&canBuild(gh.x,gh.y)?synPreview(G.selType,gh.x,gh.y):null;if(gpv)drawLinks(gpv.links,true);
 ctx.textAlign='center';ctx.textBaseline='middle';
 if(G.sel){const a=.5+.5*Math.sin(clock*6);ctx.strokeStyle=`rgba(255,122,168,${.5+a*.5})`;ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse((G.sel.x+.5)*T,(G.sel.y+.9)*T,.38*T,.13*T,0,0,7);ctx.stroke()}
 const ents=[];for(const t of G.towers)ents.push([t.y+.92,0,t]);for(const e of G.enemies)ents.push([e.y+.3,1,e]);ents.push([G.M.goal[1]+.97,2,null]);
 ents.sort((a,b)=>a[0]-b[0]);
 for(const[,k,o]of ents){ctx.textAlign='center';ctx.textBaseline='middle';k===0?drawTower(o):k===1?drawEnemy(o):drawHouse()}
 if(gh&&canBuild(gh.x,gh.y))drawTower({type:G.selType,x:gh.x,y:gh.y,lv:1,face:1,ph:0},.6);
 if(gpv&&gpv.ids.length){ctx.font=`${Math.round(T*.26)}px DotGothic16,sans-serif`;const tx=gpv.ids.map(id=>SYNMAP[id].n).join('・'),w=ctx.measureText(tx).width+12,bh=T*.36,x=Math.min(Math.max((gh.x+.5)*T,w/2+2),cvW-w/2-2),y=(gh.y-.6)*T;rr(x-w/2,y-bh/2,w,bh,bh/2);ctx.fillStyle='rgba(24,16,38,.9)';ctx.fill();ctx.strokeStyle=SYNMAP[gpv.ids[0]].col;ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=SYNMAP[gpv.ids[0]].col;ctx.fillText(tx,x,y+1)}
 for(const s of G.shots)drawShot(s);
 for(const s of G.eshots)drawEShot(s);
 for(const w of G.swaves){ctx.strokeStyle=`rgba(200,162,255,${Math.max(0,1-w.r/(w.max+.3))})`;ctx.lineWidth=Math.max(2,T*.08);ctx.beginPath();ctx.ellipse(w.x*T,w.y*T,w.r*T,w.r*T*.6,0,0,7);ctx.stroke()}
 for(const s of G.slashes){const a=Math.max(0,s.life/s.max),p=1-a;ctx.globalAlpha=a;ctx.strokeStyle='#ff4f6d';ctx.lineWidth=Math.max(3,T*.12*a);ctx.lineCap='round';ctx.beginPath();ctx.ellipse(s.x*T,s.y*T,s.r*T*(.6+.4*p),s.r*T*.45*(.6+.4*p),s.dir*.4,-.3*Math.PI+p,.7*Math.PI+p);ctx.stroke();ctx.strokeStyle='#fff0f2';ctx.lineWidth=Math.max(1,T*.035);ctx.stroke();ctx.globalAlpha=1}
 if(G.bolts.length){ctx.lineJoin='round';ctx.lineCap='round';for(const b of G.bolts){ctx.globalAlpha=Math.max(0,b.life/b.max);ctx.beginPath();b.pts.forEach((p,i)=>i?ctx.lineTo(p[0]*T,p[1]*T):ctx.moveTo(p[0]*T,p[1]*T));ctx.strokeStyle='rgba(125,255,155,.55)';ctx.lineWidth=T*.14;ctx.stroke();ctx.strokeStyle='#efffef';ctx.lineWidth=Math.max(1.5,T*.045);ctx.stroke()}ctx.globalAlpha=1}
 for(const p of G.fx){const a=Math.max(0,p.life/p.max);ctx.globalAlpha=a;if(p.ring){const r=p.r*T*(.3+.7*(1-a));ctx.strokeStyle=p.col;ctx.lineWidth=Math.max(2,T*.06);ctx.beginPath();ctx.ellipse(p.x*T,p.y*T,r,r*.6,0,0,7);ctx.stroke()}else if(p.plus){const s=Math.max(3,T*.1);ctx.fillStyle=p.col;ctx.fillRect(p.x*T-s/2,p.y*T-s/6,s,s/3);ctx.fillRect(p.x*T-s/6,p.y*T-s/2,s/3,s)}else{const s=Math.max(2,p.s*T);ctx.fillStyle=p.col;ctx.fillRect(p.x*T-s/2,p.y*T-s/2,s,s)}}
 ctx.globalAlpha=1;
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${Math.round(T*.3)}px DotGothic16,sans-serif`;ctx.lineJoin='round';
 for(const t of G.texts){ctx.globalAlpha=Math.min(1,t.life*2.5);ctx.lineWidth=3;ctx.strokeStyle='#2b1d3a';ctx.strokeText(t.txt,t.x*T,t.y*T);ctx.fillStyle=t.col;ctx.fillText(t.txt,t.x*T,t.y*T)}
 ctx.globalAlpha=1;
 ctx.font=`${Math.round(T*.27)}px DotGothic16,sans-serif`;
 const placed=[];for(const t of [...G.towers].sort((a,b)=>a.y-b.y))if(t.say&&!t.st&&!(t.down>0)){const tw=ctx.measureText(t.say.txt).width+12,bh=T*.42,bx=Math.min(Math.max((t.x+.5)*T-tw/2,2),cvW-tw-2);let by=Math.max(-PAD+2,headY(t,poseOf(t))*T-bh-2);for(let k=0;k<3;k++){const hit=placed.find(r=>bx<r[0]+r[2]+2&&bx+tw+2>r[0]&&by<r[1]+r[3]+2&&by+bh+2>r[1]);if(!hit)break;by=hit[1]-bh-3}placed.push([bx,by,tw,bh]);ctx.globalAlpha=Math.min(1,t.say.life*3);rr(bx,by,tw,bh,6);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#2b1d3a';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#2b1d3a';ctx.fillText(t.say.txt,bx+tw/2,by+bh/2+1);ctx.globalAlpha=1}
 ctx.restore();
 drawDeco2();
 if(waveOn()){const b=G.beat,pu=Math.pow(1-(b-Math.floor(b)),3);ctx.fillStyle=`rgba(255,240,255,${pu*.03})`;ctx.fillRect(0,0,cvW,cvH)}
 if(G.hurt>0){ctx.fillStyle=`rgba(255,60,90,${G.hurt*.4})`;ctx.fillRect(0,0,cvW,cvH)}
}
