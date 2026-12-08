/* ---------- UI ---------- */
const UI={};
const SYNSH={rhythm:'攻撃速度UP',horns:'射程UP',strings:'防御・射程UP',idol:'HP・攻撃UP',wood:'攻撃・足止めUP',rock:'攻撃力UP',jazz:'会心',orch:'回復・防御UP',full:'全部UP'};
function fillSyn(){
 if(!G)return;const cnt=G.syn.cnt,act=SYN.filter(z=>cnt[z.id]),rest=SYN.filter(z=>!cnt[z.id]);
 $('syn').innerHTML=(act.length?act.map(z=>`<div class="chip on" style="--c:${z.col}">${z.n}${cnt[z.id]>1?' ×'+cnt[z.id]:''}<small>${SYNSH[z.id]}</small></div>`).join(''):'<div class="chip hint">楽器のちがう子を<br>上下左右にとなり合わせて発動</div>')
  +rest.map(z=>`<div class="chip" style="--c:${z.col}">${z.n}<small>${z.m.length>4?'10種類つなげる':z.m.map(i=>`<img alt="${INS[i]}" src="${ICU[i]}">`).join('')}</small></div>`).join('');
 if(!$('ovSyn').hidden)$('synList').innerHTML=synListHTML();
}
function updateUI(force){
 if(!G)return;
 const gd=Math.floor(G.gold);
 if(force||UI.gold!==gd){if(UI.gold!==undefined&&gd>UI.gold){const p=$('pGold');p.classList.remove('bump');void p.offsetWidth;p.classList.add('bump')}UI.gold=gd;$('vGold').textContent=gd;document.querySelectorAll('.card').forEach(b=>b.classList.toggle('poor',gd<CH[+b.dataset.i].cost))}
 if(force||UI.lives!==G.lives){UI.lives=G.lives;$('vLife').textContent=G.lives}
 if(force||UI.wave!==G.wave){UI.wave=G.wave;$('vWave').textContent=G.wave}
 const can=!G.over&&!waveOn()&&(G.endless||G.wave<G.total);
 const lbl=can?`WAVE ${G.wave+1} ▶<span class="ne">${[...new Set(waveGroups(G.wave+1).map(g=>g[0]))].map(ty=>`<img alt="${EN[ty].name}" src="${EIMG[ty]}">${ty==='boss'?'<b>BOSS</b>':''}`).join('')}</span>`:'';
 if(force||lbl!==UI.go){UI.go=lbl;const b=$('go');b.hidden=!lbl;if(lbl)b.innerHTML=lbl;b.setAttribute('aria-label',lbl?`WAVE ${G.wave+1} をはじめる`:'')}
 if((G.sel||G.selType)&&(force||(clock*4|0)!==UI.pt)){UI.pt=clock*4|0;fillPanel()}
}
function syncDock(){
 const showP=!!(G&&(G.sel||G.selType));$('panel').hidden=!showP;$('cards').hidden=showP;
 document.querySelectorAll('.card').forEach(b=>b.classList.toggle('sel',!!G&&G.selType===CH[+b.dataset.i].id));
 if(showP){UI.pimg=null;fillPanel()}
}
function ghostOK(){return G.selType&&G.ghost&&canBuild(G.ghost.x,G.ghost.y)?G.ghost:null}
function fillPanel(){
 const pv=!G.sel&&!!G.selType;let t=G.sel;
 if(pv){const c=CB[G.selType],gh=ghostOK(),p=gh?synPreview(c.id,gh.x,gh.y):null;t={type:c.id,x:-9,y:-9,lv:1,mode:c.target||'first',eff:p?p.eff:{},syn:p?p.ids:[],down:0,dealt:0,healed:0};t.hp=maxHP(t)}
 if(!t)return;
 const c=CB[t.type],s=stat(t),u=upCost(t),mh=maxHP(t),bars=SONGS[G.si].bars;
 $('panel').classList.toggle('pv',pv);
 if(UI.pimg!==c.id){UI.pimg=c.id;$('pImg').src=PORT[c.id]}
 $('pName').textContent=c.name;$('pLv').textContent=pv?'Lv1':'Lv'+t.lv+(t.lv===3?' MAX':'');
 $('pSk').innerHTML=`<img alt="" src="${ICU[c.ins]}">${INS[c.ins]}・${ROLES[c.role].n}`;
 $('pDesc').textContent=c.desc;
 const hp=t.down>0?`<b>ダウン中</b> あと${Math.ceil(t.down)}秒`:`HP <b>${Math.ceil(t.hp)}</b>/${Math.round(mh)}`;
 const l3=c.heal?`回復1回<b>${s.heal.toFixed(1)}</b>`:c.id==='momo'?`応援 攻<b>+${Math.round(c.atkL[t.lv-1]*100)}%</b>防<b>+${Math.round(c.defL[t.lv-1]*100)}%</b>`:`1発<b>${s.dmg.toFixed(s.dmg<10?1:0)}</b>${s.au?'(応援中)':''}`;
 $('pSt').innerHTML=`${hp}・防御${Math.round(defOf(t)*100)}%・${l3}・音数${(STEPS[G.si][c.ins][effLv(t)-1].length/bars).toFixed(1)}`;
 const names=t.syn.map(id=>`<b style="color:${SYNMAP[id].col}">${SYNMAP[id].n}</b>`).join('・');
 $('pSyn').innerHTML=t.syn.length?(pv?'ここに置くと ♪ ':'♪ ')+names:(pv&&ghostOK()?'ここではシナジーなし。':'')+synHint(c.ins);
 const b=$('bUp');
 if(pv){const lack=c.cost-Math.floor(G.gold);b.innerHTML=lack>0?`コインが足りない<small>あと${ICON_COIN}${lack}</small>`:`${isTouch?'置きたいマスを2回タップ':'置きたいマスをクリック'}<small>${ICON_COIN}${c.cost}</small>`;b.disabled=true;return}
 b.innerHTML=u?`強化<small>${ICON_COIN}${u}</small>`:'MAX';b.disabled=!u||G.gold<u;
 const md=$('bMode');md.disabled=!!c.heal;md.innerHTML='ねらい<small>'+(c.heal?'回復':MODES[t.mode])+'</small>';$('bSell').innerHTML=`売る<small>+${Math.floor(t.spent*.7)}</small>`;
}
function selectTower(t){G.sel=t;G.selType=null;G.ghost=null;UI.pimg=null;syncDock();if(t)sfx('click')}
function pickType(id){
 if(!G||G.over)return;const c=CB[id];
 if(G.selType===id){G.selType=null;G.ghost=null}
 else{G.selType=id;G.sel=null;G.ghost=null;sfx('click')}
 syncDock();
}
function tap(p,mouse){
 if(!G||G.over||G.paused)return;
 const tw=towerAt(p.x,p.y);
 if(tw&&!(tw.down>0)){lick(CB[tw.type].ins);if(tw.st&&(tw.st.type==='sleep'||tw.st.type==='stun')){wakeUp(tw);return}tw.joyT=Math.max(tw.joyT,.45)}
 if(G.selType){
  if(tw){selectTower(tw);return}
  if(!canBuild(p.x,p.y)){G.ghost=p;toast('そこには置けないよ');sfx('nope');fillPanel();return}
  if(mouse||(G.ghost&&G.ghost.x===p.x&&G.ghost.y===p.y)){const id=G.selType;if(G.gold<CB[id].cost){toast('コインが足りないよ');sfx('nope');return}placeTower(id,p.x,p.y);G.selType=null;G.ghost=null;syncDock();updateUI(true)}
  else{G.ghost=p;fillPanel()}
  return;
 }
 if(tw){if(tw!==G.sel)selectTower(tw);return}
 selectTower(null);
}
function tileOf(e){const r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*cvW/T),y=Math.floor(((e.clientY-r.top)/r.height*cvH-PAD)/T);return inGrid(x,y)?{x,y}:null}
cv.addEventListener('pointerdown',e=>{isTouch=e.pointerType!=='mouse';ensureAudio();const p=tileOf(e);if(p)tap(p,!isTouch);else if(G&&!G.selType)selectTower(null)});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&G&&G.selType){const p=tileOf(e),o=G.ghost;G.ghost=p;if((p&&p.x)!==(o&&o.x)||(p&&p.y)!==(o&&o.y))fillPanel()}});
cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!isTouch&&G&&G.selType)G.ghost=null});
$('cards').addEventListener('click',e=>{const b=e.target.closest('.card');if(!b)return;ensureAudio();pickType(CH[+b.dataset.i].id)});
$('bUp').addEventListener('click',()=>{if(G&&G.sel&&doUpgrade(G.sel)){fillPanel();updateUI(true)}});
$('bMode').addEventListener('click',()=>{if(!G||!G.sel)return;const t=G.sel;t.mode=MODE_ORDER[(MODE_ORDER.indexOf(t.mode)+1)%3];sfx('click');fillPanel()});
$('bSell').addEventListener('click',()=>{if(!G||!G.sel)return;sellTower(G.sel);G.sel=null;syncDock();updateUI(true)});
$('bX').addEventListener('click',()=>{if(G&&G.selType){G.selType=null;G.ghost=null;syncDock()}else if(G)selectTower(null)});
$('go').addEventListener('click',()=>{ensureAudio();callWave();updateUI(true)});
$('bSpd').addEventListener('click',()=>{if(!G)return;G.speed=G.speed%3+1;SAVE.spd=G.speed;persist();$('bSpd').textContent='x'+G.speed;sfx('click')});
function pause(on){if(!G||G.over)return;G.paused=on;$('ovPause').hidden=!on;if(on)syncToggles()}
$('bPause').addEventListener('click',()=>{ensureAudio();pause(true)});
function openSyn(){if(!G||G.over)return;G.paused=true;$('synList').innerHTML=synListHTML();$('ovSyn').hidden=false}
$('bSyn').addEventListener('click',openSyn);$('syn').addEventListener('click',openSyn);$('syn').addEventListener('keydown',e=>{if(e.key==='Enter')openSyn()});
$('synClose').addEventListener('click',()=>{$('ovSyn').hidden=true;if(G&&$('ovPause').hidden)G.paused=false});
$('pResume').addEventListener('click',()=>pause(false));
$('pRetry').addEventListener('click',()=>startStage(G.si));
$('pTitle').addEventListener('click',showTitle);
function syncToggles(){const s=(id,on,l)=>{const b=$(id);b.textContent=l+(on?' ON':' OFF');b.classList.toggle('off',!on)};s('tSfx',SAVE.sfx,'効果音');s('tBgm',SAVE.bgm,'BGM');s('pSfx',SAVE.sfx,'効果音');s('pBgm',SAVE.bgm,'BGM')}
[['tSfx','sfx'],['pSfx','sfx'],['tBgm','bgm'],['pBgm','bgm']].forEach(([id,k])=>$(id).addEventListener('click',()=>{ensureAudio();SAVE[k]=!SAVE[k];persist();syncToggles();sfx('click')}));
function showTitle(){
 G=null;['ovPause','ovRes','ovSyn','ovBook','ovTut'].forEach(id=>$(id).hidden=true);$('ovTitle').hidden=false;$('panel').hidden=true;$('cards').hidden=false;$('syn').innerHTML='';$('go').hidden=true;

 $('stgList').innerHTML=STAGES.map((s,i)=>{const st=SAVE.stars[i]||0,eb=SAVE.endless[i];if(!stageOpen(i))return`<button class="lock" data-s="${i}" aria-disabled="true"><b>${i+1}. ${s.name}</b><span class="st">${ICON_LOCK}</span><small>ステージ${i}をクリアすると遊べるよ</small></button>`;return`<button data-s="${i}"><b>${i+1}. ${s.name}</b><span class="st">${'★'.repeat(st)}<i>${'★'.repeat(3-st)}</i></span><small>${s.sub} ・ 全${s.waves}ウェーブ ・ むずかしさ ${'●'.repeat(s.dif)+'○'.repeat(5-s.dif)}${s.paths?' ・ <b style="color:var(--gold);font-weight:400">'+(s.paths[0][0].join()===s.paths[1][0].join()?'分かれ道':'二方向')+'</b>':''}${eb?` ・ エンドレス最高 ${eb}`:''}</small></button>`}).join('');
 syncToggles();
}
$('stgList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;ensureAudio();const i=+b.dataset.s;if(!stageOpen(i)){sfx('nope');b.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:240});return}sfx('click');if(!SAVE.tut)openTut(()=>startStage(i));else startStage(i)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('ovBook').hidden){closeBook();return}
 if(e.key==='Escape'&&!$('ovTut').hidden){tutDone();return}
 if(!G||G.over||e.repeat)return;
 if(e.key>='0'&&e.key<='9'){const i=(+e.key+9)%10;if(CH[i])pickType(CH[i].id)}
 else if(e.key===' '||e.key==='Enter'){e.preventDefault();ensureAudio();callWave()}
 else if(e.key==='Escape'){if(G.paused){if(!$('ovSyn').hidden)$('synClose').click();else pause(false)}else{G.selType=null;G.ghost=null;selectTower(null)}}
 else if(e.key==='p'||e.key==='P')pause(!G.paused);
 else if((e.key==='u'||e.key==='U')&&G.sel){if(doUpgrade(G.sel)){fillPanel();updateUI(true)}}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.over&&!G.paused&&G.wave>0)pause(true)});

/* title: the band */
const TL=['akane','shizuku','hikari','tsuki','chloe','yoru','yuki','momo','kohaku','wakaba'].map((id,i)=>({id,ph:i*1.3,pose:'idle',pt:0,nx:1+i*.6}));
const tcv=$('tcv'),tctx=tcv.getContext('2d');
function tGeom(w,h){const rh=h/2,gap=Math.min(w/5,rh*.78);return{rh,gap,x0:w/2-gap*2}}
function drawTitle(dt){
 if($('ovTitle').hidden)return;
 const w=tcv.clientWidth,h=tcv.clientHeight;if(!w)return;const pw=Math.round(w*dpr),ph=Math.round(h*dpr);
 if(tcv.width!==pw||tcv.height!==ph){tcv.width=pw;tcv.height=ph}
 tctx.setTransform(1,0,0,1,0,0);tctx.clearRect(0,0,pw,ph);tctx.setTransform(dpr,0,0,dpr,0,0);tctx.imageSmoothingEnabled=true;tctx.imageSmoothingQuality='high';
 const{rh,gap,x0}=tGeom(w,h);
 TL.forEach((t,i)=>{const row=i<5?0:1,col=i%5,fx=x0+gap*col,fy=row?h-4:rh+2,s=rh*.9/96*(row?1:.94);
  if(t.pt>0){t.pt-=dt;if(t.pt<=0)t.pose='idle'}else{t.nx-=dt;if(t.nx<=0){t.nx=2.5+Math.random()*3;t.pose=Math.random()<.6?'joy':'atk';t.pt=t.pose==='joy'?.9:.35}}
  const k=clock+t.ph,oy=t.pose==='joy'?-Math.abs(Math.sin(k*9))*rh*.06:0,sy=1+.02*Math.sin(k*2.4);
  tctx.fillStyle='rgba(0,0,0,.25)';tctx.beginPath();tctx.ellipse(fx,fy,gap*.26,4,0,0,7);tctx.fill();
  drawChar(tctx,t.id,t.pose,fx,fy+oy,s,t.pose==='atk'&&CB[t.id].nat<0&&col<2,1,sy);
  const z=Math.round(gap*.28);tctx.imageSmoothingEnabled=false;tctx.drawImage(ICV[CB[t.id].ins],fx+gap*.26-z/2,fy-z-1,z,z);tctx.imageSmoothingEnabled=true;
 });
}
tcv.addEventListener('pointerdown',e=>{ensureAudio();const r=tcv.getBoundingClientRect(),{rh,gap,x0}=tGeom(r.width,r.height),c=Math.round((e.clientX-r.left-x0)/gap),row=e.clientY-r.top>rh?1:0;if(c<0||c>4)return;const t=TL[row*5+c];t.pose='joy';t.pt=.9;t.nx=3;setTimeout(()=>lick(CB[t.id].ins),AC&&AC.state==='running'?0:120)});
let last=performance.now();
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;clock+=dt;
 if(G){if(!G.paused&&!G.over){for(let i=0;i<G.speed&&!G.over;i++)update(dt)}else if(!G.paused&&G.won)G.beat+=dt*G.S.bpm/60;G.anchorA=AC?AC.currentTime:0;G.lastReal=now;G.hurt=Math.max(0,G.hurt-dt);G.shake=Math.max(0,G.shake-dt);updateUI()}
 draw();drawTitle(dt);tutDraw(dt);requestAnimationFrame(frame);
}
layout();showTitle();requestAnimationFrame(frame);

window.__td={TUNE,STAGES,EN,start:i=>startStage(i),get:()=>G,canBuild:(x,y)=>canBuild(x,y),CB,SYN,
 place:(id,x,y)=>{if(!canBuild(x,y)||G.gold<CB[id].cost)return false;placeTower(id,x,y);return true},
 up:i=>doUpgrade(G.towers[i]),next:()=>callWave(),CH,runStep:()=>update(1/60),wake:t=>wakeUp(t),spawn:(ty,h,d,pi)=>spawnEnemy(ty,h,d,pi||0),stat:t=>stat(t),maxHP:t=>maxHP(t),synPreview:(id,x,y)=>synPreview(id,x,y),
 run:(maxT=900,wk=0)=>{let n=0,downs=0;const dn=new Set();while(!G.over&&waveOn()&&n<maxT*60){update(1/60);n++;for(const t of G.towers)if(t.down>0&&!dn.has(t)){dn.add(t);downs++}else if(!(t.down>0))dn.delete(t);if(wk&&n%6===0)for(const t of G.towers)if(t.st&&t.st.type!=='para'&&G.time-t.st.t0>wk)wakeUp(t)}if(!G.over)update(1/60);const mp=G.maxProg||0;G.maxProg=0;return{lives:G.lives,gold:Math.floor(G.gold),wave:G.wave,over:G.over,won:G.won,mp,downs,syn:G.syn.on.join('+')}}};
