/* ---------- stage unlock, 図鑑, tutorial ---------- */
const ICON_LOCK='<svg viewBox="0 0 8 8" aria-hidden="true"><path fill="#c4b5e0" d="M2 0h4v1h1v3h-1v-3h-4v3h-1v-3h1z"/><path fill="#8a7cb0" d="M1 4h6v4h-6z"/><path fill="#2b1d3a" d="M3.5 5h1v2h-1z"/></svg>';
const stageOpen=i=>i===0||(SAVE.stars[i-1]||0)>0||(SAVE.stars[i]||0)>0;

/* 図鑑 */
let bookTab='ch';
const ATKN={bump:'体当たり',sonic:'超音波（しびれ）',mist:'ねむりの霧',rock:'岩なげ（きぜつ）',bubble:'あわ',shock:'衝撃波（きぜつ）'};
const spdN=v=>v<.7?'おそい':v<1.25?'ふつう':'はやい';
function firstStage(k){for(let i=0;i<STAGES.length;i++){const X=STAGES[i].ext;if(!['bigslime','jelly','muton'].includes(k)||(X&&X[k]))return i+1}return 1}
function bookHTML(t){
 if(t==='ch')return'<p class="bkh">顔をタップすると、その子の楽器が鳴るよ。</p>'+Object.keys(ROLES).map(r=>`<div class="rh" style="--sc:${ROLES[r].col}">${ROLES[r].n}</div>`+CH.filter(c=>c.role===r).map(c=>{const sy=SYN.filter(z=>z.m.length<10&&z.m.includes(c.ins));
  return`<div class="bc"><img alt="${c.name}。タップすると楽器が鳴ります" src="${PORT[c.id]}" data-ins="${c.ins}"><div><b>${c.name}</b> <small style="color:var(--gold)">${ICON_COIN}${c.cost}</small><div class="tg"><i><img alt="" src="${ICU[c.ins]}">${INS[c.ins]}</i><i style="color:${ROLES[c.role].col}">${ROLES[c.role].n}</i></div><span>${c.skill}：${c.desc}</span><span>HP ${c.hp}${c.def?` ・ 防御${Math.round(c.def*100)}%`:''} ・ 射程${c.range}マス</span><div class="tg">${sy.map(z=>`<i class="c" style="--c:${z.col}">${z.n}</i>`).join('')}</div></div></div>`}).join('')).join('');
 if(t==='en')return Object.keys(EN).map(k=>{const b=EN[k];
  if(!SAVE.seen[k])return`<div class="bc"><div class="ei un"><img alt="" src="${EIMG[k]}"></div><div><b>？？？</b><span>まだ出会っていない敵。ステージ${firstStage(k)}から出てくるよ。</span></div></div>`;
  return`<div class="bc"><div class="ei"><img alt="" src="${EIMG[k]}"></div><div><b>${b.name}</b>${b.tip?'<span class="new">NEW</span>':''}<div class="tg"><i>HP ${b.hp}</i><i>${spdN(b.spd)}</i>${b.armor?`<i>かたさ ${b.armor}</i>`:''}<i>${b.atk?ATKN[b.atk.kind]:'攻撃しない'}</i>${b.fly?'<i>空を飛ぶ</i>':''}${b.boss?'<i>ボス</i>':''}</div><span>${b.desc}</span></div></div>`}).join('');
 return`<div class="synl" style="width:100%;margin:0">${synListHTML()}</div>`;
}
function setBookTab(t){bookTab=t;document.querySelectorAll('#ovBook .tabs button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.t===t)));
 const n=Object.keys(EN).filter(k=>SAVE.seen[k]).length;$('bkCnt').textContent=`${n}/${Object.keys(EN).length}`;$('bkBody').innerHTML=bookHTML(t);$('ovBook').scrollTop=0}
function openBook(t){if(G&&!G.over)G.paused=true;setBookTab(t||bookTab);$('ovBook').hidden=false}
function closeBook(){$('ovBook').hidden=true;if(G&&!G.over&&$('ovPause').hidden&&$('ovSyn').hidden)G.paused=false}
$('ovBook').querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sfx('click');setBookTab(b.dataset.t)});
$('bkBody').addEventListener('click',e=>{const im=e.target.closest('img[data-ins]');if(!im)return;ensureAudio();setTimeout(()=>lick(im.dataset.ins),AC&&AC.state==='running'?0:120)});
$('bkClose').addEventListener('click',()=>{sfx('click');closeBook()});
$('tBook').addEventListener('click',()=>{ensureAudio();sfx('click');openBook('ch')});
$('pBook').addEventListener('click',()=>{sfx('click');openBook()});

/* tutorial: three small animated scenes cut out of stage 1 */
const TUT=[
 {h:'敵がやってくる！',p:'敵は道を通って、<b>おうち</b>をめざして進んでくるよ。たどり着かれるとライフが減っちゃう。0になる前に守りきろう！'},
 {h:'キャラを置いて、たおそう',p:'下のキャラをタップして、<b>草のマスをタップ</b>（スマホは同じマスを2回）で配置。みんな<b>自分の楽器の音に合わせて</b>攻撃するよ。たおすとコイン、コインで強化できる！'},
 {h:'となりに置くとシナジー！',p:'楽器のちがう子を<b>上下左右にとなり合わせる</b>とシナジー発動。ドラムのコハクとベースのヨルなら<b>「リズム隊」</b>！ 2人とも音数が増えて、攻撃が速くなるよ。'},
];
let tutI=0,tutAfter=null,TUTMAP=null;
const TS={reset(){this.t=0;this.sl=[];this.shots=[];this.fx=[];this.txt=[];this.nx=.3;this.life=20;this.lastB=-1;this.atk={kohaku:0,yoru:0};this.play=0}};TS.reset();
const TP=[[.5,-.6],[.5,2.5],[6.5,2.5],[6.5,4.3]],TPC=[0];for(let i=1;i<TP.length;i++)TPC.push(TPC[i-1]+Math.abs(TP[i][0]-TP[i-1][0])+Math.abs(TP[i][1]-TP[i-1][1]));const TPL=TPC[TPC.length-1];
function tpos(d){let i=1;while(i<TP.length-1&&TPC[i]<d)i++;const a=TP[i-1],b=TP[i],f=Math.min(1,Math.max(0,(d-TPC[i-1])/(TPC[i]-TPC[i-1])));return{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f}}
function openTut(after){tutAfter=after||null;tutI=0;$('ovTut').hidden=false;tutShow()}
function tutShow(){const s=TUT[tutI];$('tutH').textContent=s.h;$('tutP').innerHTML=s.p;$('tutDots').innerHTML=TUT.map((_,i)=>`<i class="${i===tutI?'on':''}"></i>`).join('');
 $('tutNext').textContent=tutI<TUT.length-1?'つぎへ':(tutAfter?'はじめる！':'とじる');$('tutSkip').hidden=tutI===TUT.length-1&&!tutAfter;
 $('tutX').innerHTML=tutI===2?'<button class="btn alt sm" id="tutPlay">♪ 2人の音を聞いてみる</button>':'';TS.reset()}
function tutDone(){$('ovTut').hidden=true;if(!SAVE.tut){SAVE.tut=1;persist()}const f=tutAfter;tutAfter=null;if(f)f()}
$('tutNext').addEventListener('click',()=>{ensureAudio();sfx('click');if(tutI<TUT.length-1){tutI++;tutShow()}else tutDone()});
$('tutSkip').addEventListener('click',()=>{sfx('click');tutDone()});
$('tutX').addEventListener('click',e=>{if(!e.target.closest('#tutPlay'))return;ensureAudio();setTimeout(()=>{TS.play=demoPlay(0,['dr','ba'],2)},AC&&AC.state==='running'?0:150)});
$('tHow').addEventListener('click',()=>{ensureAudio();sfx('click');openTut(null)});
function tutDraw(dt){
 if($('ovTut').hidden)return;
 const cv2=$('tutCv'),w=cv2.clientWidth;if(!w)return;const h=Math.round(w*4/7);if(cv2.style.height!==h+'px')cv2.style.height=h+'px';
 const pw=Math.round(w*dpr),ph=Math.round(h*dpr);if(cv2.width!==pw||cv2.height!==ph){cv2.width=pw;cv2.height=ph}
 const c=cv2.getContext('2d'),TT=w/7,sl=tutI;c.setTransform(dpr,0,0,dpr,0,0);
 if(!TUTMAP){const S=STAGES[0];TUTMAP=renderMap(S,setupStage(S))}
 c.imageSmoothingEnabled=false;c.drawImage(TUTMAP,32,32,224,128,0,0,w,h);
 TS.t+=dt;if(TS.play>0)TS.play-=dt;const bpm=128,beat=TS.t*bpm/60,bi=Math.floor(beat*(sl===2?2:1));
 /* enemies */
 TS.nx-=dt;if(TS.nx<=0){TS.nx=[1.9,1.5,1.0][sl];TS.sl.push({d:0,hp:sl===2?4:3,fl:0,ph:Math.random()*6})}
 for(const e of TS.sl){e.d+=1.1*dt;if(e.fl>0)e.fl-=dt;if(e.d>=TPL&&!e.gone){e.gone=1;TS.life=TS.life<=15?20:TS.life-1;TS.txt.push({x:6.5,y:3.2,s:'ライフ -1',col:'#ff5a6e',l:1})}}
 TS.sl=TS.sl.filter(e=>!e.gone&&e.hp>0);
 /* girls */
 const girls=[];if(sl>=1){const k={id:'kohaku',x:3,y:1,show:sl===2||TS.t>1.4};if(k.show)girls.push(k)}if(sl===2)girls.push({id:'yoru',x:4,y:1,show:true});
 if(bi!==TS.lastB){TS.lastB=bi;for(const g of girls){if(g.id==='yoru'&&bi%2)continue;const ox=g.x+.5,oy=g.y+.5;let best=null,bd=2.7*2.7;for(const e of TS.sl){const p=tpos(e.d),q=(p.x-ox)**2+(p.y-oy)**2;if(q<bd){bd=q;best=e}}
   if(best){TS.atk[g.id]=.24;TS.shots.push({k:g.id==='yoru'?'orb':'star',x:ox+(g.id==='yoru'?-.2:.2),y:oy-.35,tg:best,dmg:g.id==='yoru'?2:1})}}}
 for(const s of TS.shots){const p=tpos(s.tg.d),tx=p.x,ty=p.y-.2,dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy),st=9*dt;
  if(d<=st+.05||s.tg.hp<=0){s.done=1;if(s.tg.hp>0){s.tg.hp-=s.dmg;s.tg.fl=.08;if(s.tg.hp<=0){for(let i=0;i<9;i++){const a=Math.random()*6.28,v=1.5+Math.random()*1.5;TS.fx.push({x:tx,y:ty,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:.6,col:'#8de3b5'})}TS.txt.push({x:tx,y:ty-.3,s:'+3',col:'#ffd23f',l:.9})}}}
  else{s.x+=dx/d*st;s.y+=dy/d*st}}
 TS.shots=TS.shots.filter(s=>!s.done);for(const g in TS.atk)TS.atk[g]=Math.max(0,TS.atk[g]-dt);
 for(const f of TS.fx){f.l-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=5*dt}TS.fx=TS.fx.filter(f=>f.l>0);for(const t of TS.txt){t.l-=dt;t.y-=.8*dt}TS.txt=TS.txt.filter(t=>t.l>0);
 /* draw */
 const pu=Math.pow(1-(beat-Math.floor(beat)),3);
 if(sl===1&&TS.t<1.6){const a=.4+.4*Math.sin(TS.t*10);c.fillStyle=`rgba(125,255,155,${a*.5})`;c.fillRect(3*TT+2,1*TT+2,TT-4,TT-4);const r=(TS.t%0.8)/0.8;c.strokeStyle=`rgba(255,255,255,${1-r})`;c.lineWidth=2;c.beginPath();c.arc(3.5*TT,1.5*TT,TT*(.15+r*.35),0,7);c.stroke();
  c.fillStyle='#fff';c.strokeStyle='#2b1d3a';c.lineWidth=2;c.beginPath();const fx=3.62*TT,fy=1.62*TT;c.moveTo(fx,fy);c.lineTo(fx+TT*.18,fy+TT*.42);c.lineTo(fx+TT*.06,fy+TT*.36);c.lineTo(fx+TT*.02,fy+TT*.5);c.lineTo(fx-TT*.06,fy+TT*.46);c.lineTo(fx-.02*TT,fy+TT*.33);c.lineTo(fx-TT*.12,fy+TT*.34);c.closePath();c.fill();c.stroke()}
 if(sl===2){const y=1.82*TT;c.lineCap='round';c.globalAlpha=.45;c.strokeStyle='#ff9a5a';c.lineWidth=TT*.34;c.beginPath();c.moveTo(3.5*TT,y);c.lineTo(4.5*TT,y);c.stroke();c.globalAlpha=1;c.strokeStyle='rgba(30,15,50,.55)';c.lineWidth=TT*.13;c.stroke();c.strokeStyle='#ff9a5a';c.lineWidth=TT*.07;c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(4*TT,y,TT*(.05+pu*.04),0,7);c.fill();
  for(const g of girls){c.strokeStyle='#ff9a5a';c.lineWidth=Math.max(2,TT*.06);c.beginPath();c.ellipse((g.x+.5)*TT,(g.y+.88)*TT,.36*TT,.14*TT,0,0,7);c.stroke()}}
 const ents=[];for(const g of girls)ents.push([g.y+.92,0,g]);for(const e of TS.sl){const p=tpos(e.d);ents.push([p.y+.3,1,e,p])}ents.push([4.1,2]);ents.sort((a,b)=>a[0]-b[0]);
 c.textAlign='center';c.textBaseline='middle';
 for(const[,k,o,p]of ents){
  if(k===2){const hw=1.45*TT,hh=hw*HOUSE_C.height/HOUSE_C.width;c.imageSmoothingEnabled=false;c.drawImage(HOUSE_C,6.5*TT-hw/2,4.02*TT-hh,hw,hh)}
  else if(k===1){const img=SE.slime[0][o.fl>0?1:0],sw=.62*TT,sh=sw*img.height/img.width,q=Math.pow(1-(beat-Math.floor(beat)),3)-.3,lift=Math.sin(Math.PI*(beat%1))*.12*TT;c.fillStyle='rgba(20,10,35,.28)';c.beginPath();c.ellipse(p.x*TT,(p.y+.27)*TT,sw*.36,sw*.12,0,0,7);c.fill();c.save();c.translate(p.x*TT,(p.y+.28)*TT-lift);c.scale(1+q*.14,1-q*.14);c.imageSmoothingEnabled=false;c.drawImage(img,-sw/2,-sh,sw,sh);c.restore()}
  else{const pose=TS.atk[o.id]>0?'atk':(sl===2&&TS.t<1)?'joy':'idle',app=sl===1?Math.min(1,(TS.t-1.4)*4):1,gx=(o.x+.5)*TT,gy=(o.y+.92)*TT,b=pu;c.fillStyle='rgba(20,10,35,.28)';c.beginPath();c.ellipse(gx,(o.y+.9)*TT,.3*TT,.1*TT,0,0,7);c.fill();
   c.save();c.globalAlpha=app;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';const sc=app<1?.6+.4*app:1;drawChar(c,o.id,pose,gx,gy-(pose==='joy'?Math.abs(Math.sin(TS.t*9))*.13*TT:0),SC*TT*sc,pose==='atk'&&CB[o.id].nat<0,1-b*.0+b*.02,1-b*.03);c.restore();
   const sz=TT*.5*(1+(TS.atk[o.id]>0?.16:0));c.imageSmoothingEnabled=false;c.drawImage(ICV[CB[o.id].ins],gx+TT*.42-sz/2,gy-TT*.1-sz,sz,sz);
   if(sl===1&&TS.t>1.4&&TS.t<2.2){for(let i=0;i<6;i++){const a=i*1.05+TS.t*3,r=TT*(.3+(TS.t-1.4)*.6);c.fillStyle=i%2?'#ffd23f':'#fff';c.fillRect(gx+Math.cos(a)*r-2,gy-TT*.5+Math.sin(a)*r*.6-2,4,4)}}}}
 for(const s of TS.shots){const x=s.x*TT,y=s.y*TT;if(s.k==='star'){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?TT*.054:TT*.12;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fillStyle='#ffe066';c.fill();c.strokeStyle='#7a4c00';c.lineWidth=1.3;c.stroke()}else{c.fillStyle='rgba(167,123,255,.35)';c.beginPath();c.arc(x,y,TT*.2,0,7);c.fill();c.fillStyle='#2a1450';c.beginPath();c.arc(x,y,TT*.12,0,7);c.fill();c.strokeStyle='#d9c4ff';c.lineWidth=2;c.stroke()}}
 for(const f of TS.fx){c.globalAlpha=Math.max(0,f.l/.6);c.fillStyle=f.col;c.fillRect(f.x*TT-2,f.y*TT-2,4,4)}c.globalAlpha=1;
 c.font=`${Math.round(TT*.3)}px DotGothic16,sans-serif`;c.lineJoin='round';for(const t of TS.txt){c.globalAlpha=Math.min(1,t.l*2.5);c.lineWidth=3;c.strokeStyle='#2b1d3a';c.strokeText(t.s,t.x*TT,t.y*TT);c.fillStyle=t.col;c.fillText(t.s,t.x*TT,t.y*TT)}c.globalAlpha=1;
 if(sl===0){c.font=`${Math.round(TT*.3)}px DotGothic16,sans-serif`;const lb='ライフ '+TS.life,tw=c.measureText(lb).width+TT*.55+12;c.fillStyle='rgba(24,16,38,.85)';c.beginPath();c.roundRect?c.roundRect(6,6,tw,TT*.46,8):c.rect(6,6,tw,TT*.46);c.fill();c.imageSmoothingEnabled=false;c.drawImage(HEART_C,12,6+TT*.08,TT*.3,TT*.3*HEART_C.height/HEART_C.width);c.fillStyle='#fff';c.textAlign='left';c.fillText(lb,16+TT*.32,6+TT*.24);c.textAlign='center';
  const a=.6+.4*Math.sin(TS.t*5);c.fillStyle=`rgba(255,240,160,${a})`;c.font=`${Math.round(TT*.28)}px DotGothic16,sans-serif`;c.lineWidth=3;c.strokeStyle='#2b1d3a';const hl='おうち ▼',hx=w-c.measureText(hl).width/2-6;c.strokeText(hl,hx,2.95*TT);c.fillText(hl,hx,2.95*TT)}
 if(sl===2){c.font=`${Math.round(TT*.28)}px DotGothic16,sans-serif`;const lb=TS.play>0?'♪ リズム隊 ♪':'リズム隊！ 音数+1',tw=c.measureText(lb).width+16,bh=TT*.42,x=4*TT,y=TT*.28;c.fillStyle='rgba(24,16,38,.9)';c.beginPath();c.roundRect?c.roundRect(x-tw/2,y-bh/2,tw,bh,bh/2):c.rect(x-tw/2,y-bh/2,tw,bh);c.fill();c.strokeStyle='#ff9a5a';c.lineWidth=2;c.stroke();c.fillStyle='#ff9a5a';c.fillText(lb,x,y+1)}
}
