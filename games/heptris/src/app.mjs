
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>Math.round(n).toLocaleString('en-US');
const homeScreen=$('#home'),playScreen=$('#game'),root=$('#root'),field=$('#field'),board=$('#board'),sheet=$('#sheet'),shade=$('#shade');
const sky=scene($('#space'));
const storePrefix='heptris.2.';
const mem={
  get(k,def=null){try{return JSON.parse(localStorage.getItem(storePrefix+k))??def}catch{return def}},
  set(k,v){try{if(v==null)localStorage.removeItem(storePrefix+k);else localStorage.setItem(storePrefix+k,JSON.stringify(v));return true}catch{return false}}
};
// Carry over saves made under the game's former name (renamed 2026-12-22, before release).
try{for(const k of ['audio','run','bestsimple','bestrogue']){
  const old='hectris.2.'+k,v=localStorage.getItem(old);if(v===null)continue;
  if(localStorage.getItem(storePrefix+k)===null)localStorage.setItem(storePrefix+k,v);
  localStorage.removeItem(old);
}}catch{}
let audioOn=mem.get('audio',true),ac,bus;
function audioStart(){
  if(!audioOn)return;
  try{
    if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();bus=ac.createGain();bus.gain.value=.2;bus.connect(ac.destination)}
    if(ac.state==='suspended')ac.resume().catch(()=>{});
  }catch{}
}
function note(freq,dur=.085,vol=.3,end=0,wait=0,wave='sine'){
  if(!audioOn||!ac||ac.state!=='running')return;
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+wait;
  o.type=wave;o.frequency.setValueAtTime(freq,t);if(end)o.frequency.exponentialRampToValueAtTime(end,t+dur*.8);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.01);
}
const riff=(tones,gap=.073)=>tones.forEach((f,i)=>note(f,.36,.43,0,gap*i,'triangle'));
function audioBtn(){
  $$('[data-act=audio]').forEach(b=>{b.innerHTML=icon(audioOn?'sound':'mute');b.setAttribute('aria-label',audioOn?'音を消す':'音を出す')});
}
const icoFill=()=>$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
icoFill();audioBtn();
let game=null,saved=mem.get('run'),paused=false,pages=[],aim=null,hoverCell=null,gesture=null,soft=false;
let sequence=[],elapsed=0,noticeId,burstId,beatTime=0,beat=0,lastHUD='',lastNow=0,dirty=true,autoSave=true;
const pressed=new Map();
let ctx,unit;
function playing(){return game?.playing&&!paused&&!sequence.length}
function save(){
  if(!game)return;
  const key='best'+game.mode;
  if(game.score>mem.get(key,0))mem.set(key,game.score);
  if(game.rogue){
    saved=game.state==='over'?null:game.snapshot();autoSave=mem.set('run',saved);
  }
}
function homeContinue(){
  const b=$('#continue');b.hidden=!saved;
  if(saved)b.innerHTML=`${icon('play')} ミッション ${String(saved.stage).padStart(2,'0')} を再開`;
}
homeContinue();
function resetInput(){
  pressed.clear();gesture=null;soft=false;
  $$('.pressed').forEach(b=>b.classList.remove('pressed'));
}
function hideSheets(){
  pages=[];paused=false;shade.hidden=true;$('#shell').inert=false;
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  dirty=true;
}
function showHome(){
  if(game)save();
  endIntro(true);game=null;aim=null;sequence=[];resetInput();hideSheets();homeContinue();
  homeScreen.hidden=false;playScreen.hidden=true;sky.resize();sky.paint(performance.now(),true);
}
function start(mode){
  if(mode==='restore'){
    try{game=Game.restore(saved)}catch{saved=null;mem.set('run',null);game=new Game('rogue')}
  }else game=new Game(mode);
  hideSheets();resetInput();aim=null;hoverCell=null;sequence=[];beat=0;beatTime=800;
  homeScreen.hidden=true;playScreen.hidden=false;playScreen.classList.toggle('rogue',game.rogue);
  $('#notice').hidden=true;$('#burst').hidden=true;$('.gameShop').hidden=!game.rogue;
  sky.paint(performance.now(),false);refresh();resizeBoard();save();riff([220,330,440,660]);
  endIntro(true);
  if(game.state==='reward')reward();
  else if(game.rogue&&mode!=='restore')intro();
}
function say(text,ms=1600){
  const b=$('#notice');clearTimeout(noticeId);b.textContent=text;b.hidden=false;
  $('#live').textContent=text;noticeId=setTimeout(()=>b.hidden=true,ms);
}
// Mission opening. A touch on the card or any key skips it; it never blocks play.
let introId;
function endIntro(now=false){
  const el=$('#intro');clearTimeout(introId);
  if(el.hidden)return;
  if(now||reduce){el.hidden=true;playScreen.classList.remove('enter');return}
  el.classList.add('out');introId=setTimeout(()=>endIntro(true),260);
}
function intro(){
  const el=$('#intro');clearTimeout(introId);
  el.innerHTML=`<div class="introBand"><span class="introTag">MISSION</span><strong>${String(game.stage).padStart(2,'0')}</strong><i></i><span class="introGoal"><em>${game.limit}</em>手以内に<em>${fmt(game.goal)}</em>点</span></div>`;
  el.classList.remove('out');playScreen.classList.remove('enter');el.hidden=false;void el.offsetWidth;playScreen.classList.add('enter');
  $('#live').textContent=`ミッション${game.stage}。${game.limit}手以内に${fmt(game.goal)}点`;
  introId=setTimeout(endIntro,1900);
}
function popScore(f){
  clearTimeout(burstId);const b=$('#burst');b.hidden=true;void b.offsetWidth;
  b.innerHTML=`+${fmt(f.score)}<b>${f.n}列${f.chain>1?'　'+f.chain+'連鎖 ×'+chainFactor(f.chain):''}${f.coins?'　+'+f.coins+' C':''}</b>`;
  b.hidden=false;burstId=setTimeout(()=>b.hidden=true,770);
  $('#live').textContent=b.textContent;
}
function music(dt){
  if(!audioOn||!ac)return;beatTime-=dt;if(beatTime>0)return;
  const root=[41.203,49,36.708,55][Math.floor(beat/8)%4];
  const s=[0,7,12,15,19,15,12,7,0,7,12,16,19,16,12,7][beat%16];
  if(beat%4===0)note(root*2,.56,.18,0,0,'triangle');
  if(beat%4!==3)note(root*4*Math.pow(2,s/12),.36,.047);
  if(!game.rogue&&beat%4===0)note(110,.17,.23,38);
  beat=(beat+1)%32;beatTime=game.rogue?280:174;
}
function mini(p){
  const sh=geometry(p),cell=24;
  return `<svg class="mini" viewBox="0 0 ${Math.max(sh.w,4)*cell} ${Math.max(sh.h,3)*cell}" preserveAspectRatio="xMidYMid meet" aria-label="${colorNames[p.color-1]}、${p.size}マス">
  <g transform="translate(${Math.max(0,4-sh.w)*12} ${Math.max(0,3-sh.h)*12})" fill="${palette[p.color-1]}" stroke="#ffffff52" stroke-width="1">${sh.a.map(([x,y])=>`<rect x="${1+x*cell}" y="${1+y*cell}" width="22" height="22" rx="3"/>`).join('')}</g></svg>`;
}
const chainTag=r=>r.chain?`<span class="chainTag">${r.chain}連鎖</span>`:'';
function hud(){
  const r=game;
  if(!r)return;
  const key=JSON.stringify([r.serial,r.state,r.coins,r.score,r.limit,r.used,r.stage,r.owned,r.bag,r.held,r.chain,r.buff,r.usedSnipe,aim]);
  if(lastHUD===key)return;lastHUD=key;
  playScreen.classList.toggle('targeting',!!aim);
  board.classList.toggle('aim',!!aim);
  field.classList.toggle('danger',r.grid.slice(0,4).some(row=>row.some(Boolean)));
  $('#readout').innerHTML=r.rogue?
  `<div class="missionTop">${icon('flag')}M${String(r.stage).padStart(2,'0')}</div>
   <div class="missionScore"><b>${fmt(r.progress)}</b><small>/ ${fmt(r.goal)}</small></div>
   <div class="meter"><div style="width:${Math.min(100,100*r.progress/r.goal)}%"></div></div>
   <div class="missionLeft">${chainTag(r)}残り <strong class="${r.left<=2?'critical':''}">${r.left}</strong> 手</div>`:
  `<div class="numrow" aria-label="スコア">${icon('medal')}${fmt(r.score)}</div>
   <div class="meterrow">${chainTag(r)}<span aria-label="消した列">${icon('layers')}${r.lines}</span><span aria-label="レベル">${icon('up')}${r.level}</span></div>`;
  $('#held').innerHTML=r.held.map((p,i)=>`<button data-act="hold" data-i="${i}" class="slotBtn ${p?'':'empty'}" aria-label="ストック${i+1}と交換" ${!r.canHold||aim?'disabled':''}>${p?mini(p):icon('swap')}</button>`).join('');
  $('#queue').innerHTML=r.previews.map(p=>`<div class="preview">${mini(p)}</div>`).join('');
  $('.gameShop').innerHTML=icon('shop')+fmt(r.coins);
  $('.gameShop').setAttribute('aria-label','ショップ '+r.coins+'コイン');
  const a=$('#aux');a.hidden=!r.rogue;
  if(!r.rogue)return;
  if(aim){
    a.innerHTML=`<div class="aimBar"><span>${aim.label}を選択</span><button class="iconBtn" data-act="cancel" aria-label="指定を中止">${icon('close')}</button></div>`;
  }else{
    a.innerHTML=`<button class="auxBtn" data-act="bag" aria-label="アイテム">${icon('bag')}<span>${r.bag.length}<small>/${r.itemCap}</small></span></button>
    <button class="auxBtn" data-act="owned" aria-label="所持レリック">${icon('gem')}<span>${r.owned.length}<small>/${r.capacity}</small></span></button>
    ${r.has('sniper')?`<button class="auxBtn go" data-act="sniper" aria-label="精密解体" ${r.usedSnipe?'disabled':''}>${icon('target')}${r.usedSnipe?0:1}</button>`:''}
    ${r.buff?`<button class="auxBtn boost" data-act="bag" aria-label="ドーピング残り手数">${icon('bolt')}${r.buff}</button>`:''}`;
  }
}
function refresh(){lastHUD='';hud();dirty=true}
function resizeBoard(){
  if(!game||!board.clientWidth)return;
  unit=board.getBoundingClientRect().width/W;
  ctx=fitCanvas(board,unit*W,unit*H);
  dirty=true;
}
function gridDraw(){
  const g=ctx,s=unit,w=s*W,h=s*H,r=game,f=sequence[0];
  if(!g||!r)return;
  g.clearRect(0,0,w,h);
  g.fillStyle='#0a101c';g.fillRect(0,0,w,h);
  g.lineWidth=.7;
  for(let x=1;x<W;x++){g.strokeStyle=x%3?'#1b2839':'#223144';g.beginPath();g.moveTo(x*s,0);g.lineTo(x*s,h);g.stroke()}
  for(let y=1;y<H;y++){g.strokeStyle='#1b2839';g.beginPath();g.moveTo(0,y*s);g.lineTo(w,y*s);g.stroke()}
  if(f?.kind==='fall'){
    const q=Math.min(1,elapsed/f.ms);
    for(const [x,y,to,c] of f.falls)tile(g,x*s,(y+(to-y)*q*q)*s,s,c);
  }else{
    const matrix=f?.board||r.grid;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(matrix[y][x])tile(g,x*s,y*s,s,matrix[y][x]);
  }
  if(f){
    const q=Math.min(1,elapsed/f.ms);
    if(f.kind==='clear')for(const y of f.marked){
      g.globalAlpha=.25+.75*q;
      g.fillStyle='#f1ffff';g.fillRect(0,y*s,w,s);
      g.shadowColor='#5efcff';g.shadowBlur=s*.5;g.fillStyle='#fff';g.fillRect(0,(y+.43)*s,w,s*.14);g.shadowBlur=0;
      g.globalAlpha=1;
    }
    if(f.cells){g.fillStyle='#efffff';g.globalAlpha=.5*(1-q);for(const [x,y] of f.cells)g.fillRect(x*s,y*s,s,s);g.globalAlpha=1}
  }else if(r.playing&&!aim){
    const p=r.active,land=r.floor(),tone=palette[p.color-1];
    if(land>p.y){
      g.strokeStyle=tone+'b8';g.lineWidth=Math.max(1,s*.045);
      for(const [a,b] of r.shape.a){
        const x=(p.x+a)*s,y=(land+b)*s;
        g.fillStyle=tone+'26';g.fillRect(x+1,y+1,s-2,s-2);
        g.strokeRect(x+1.6,y+1.6,s-3.2,s-3.2);
      }
    }
    for(const [a,b] of r.shape.a){
      const x=(p.x+a)*s,y=(p.y+b)*s;tile(g,x,y,s,p.color);
      if(r.lock>40){g.globalAlpha=r.lock/1800;g.fillStyle='#fff';g.fillRect(x+1,y+1,s-2,s-2);g.globalAlpha=1}
    }
  }else if(aim){
    const close=aim.id==='cement';
    const targets=close?holes(r.grid):r.grid.flatMap((row,y)=>row.flatMap((v,x)=>v?[[x,y]]:[]));
    for(const [x,y] of targets){
      g.strokeStyle='#fff8';g.lineWidth=1.5;g.strokeRect(s*x+2,s*y+2,s-4,s-4);
      if(close){g.fillStyle='#fff';g.fillRect((x+.22)*s,(y+.45)*s,.56*s,.1*s);g.fillRect((x+.45)*s,(y+.22)*s,.1*s,.56*s)}
    }
    if(hoverCell){
      const {x,y}=hoverCell;
      g.fillStyle=r.validTarget(aim.id,x,y)?'#d1fcff99':'#ff335944';
      if(aim.id==='bomb')g.fillRect(0,s*y,w,s);
      else if(aim.id==='laser')g.fillRect(s*x,0,s,h);
      else if(close&&r.validTarget('cement',x,y)){g.fillStyle=palette[r.active.color-1]+'cc';for(const [a,b] of r.cementCells(x,y))g.fillRect(s*a,s*b,s,s)}
      else g.fillRect(s*x,s*y,s,s);
    }
  }
  dirty=false;
}
function frontFrame(){
  const f=sequence[0];
  if(f?.kind==='clear'){
    popScore(f);const root=440*Math.pow(2,Math.min(f.chain-1,8)/6);
    riff([root,root*1.25,root*1.5,root*2],.05);
  }else if(f?.kind==='lock'){note(185,.19,.56,42)}
  else if(f?.kind==='tool'){note(870,.14,.27,125)}
  dirty=true;
}
function finishAction(){
  refresh();
  if(game.state==='reward')reward();
  else if(game.state==='over'){
    resetInput();riff([392,330,262,165],.125);go('over');
  }else if(game.info){say(game.info);game.info=''}
}
function process(){
  save();sequence=game.frames.splice(0);elapsed=0;gesture=null;
  if(sequence.length)frontFrame();else finishAction();
}
function frame(now){
  const dt=Math.min(90,Math.max(0,now-lastNow));lastNow=now;
  if(!paused){
    if(!game){sky.paint(now,true)}
    else{
      music(dt);
      if(sequence.length){
        elapsed+=dt;
        if(elapsed>=(reduce?36:sequence[0].ms)){
          sequence.shift();elapsed=0;
          if(sequence.length)frontFrame();else finishAction();
        }
        dirty=true;
      }else if(playing()&&!aim){
        autoRepeat(dt);
        const y=game.active.y;
        if(game.update(dt,soft))process();
        else if(game.active.y!==y||game.lock>0)dirty=true;
      }
      if(dirty||sequence.length)gridDraw();
    }
  }
  requestAnimationFrame(frame);
}


const actionButton=(act,text,cls='',data='')=>`<button class="action ${cls}" data-act="${act}" ${data}>${text}</button>`;
const money=n=>`<span class="money">${icon('coin')}${fmt(n)}</span>`;
const meter=(tag,value)=>`<div class="summary"><span>${tag}</span><b>${value}</b></div>`;
const iconButton=(act,symbol,label)=>`<button class="iconBtn" data-act="${act}" aria-label="${label}">${icon(symbol)}</button>`;
const shelf=(name,detail)=>`<h3 class="shelf">${name}<em>${detail}</em></h3>`;
function cardspec(id,{color,act,data='',extra='',disabled=false,cls='',uses=0}={}){
  const isItem=!!items[id],d=items[id]||relics[id],tag=act?'button':'div';
  let desc=d.desc;
  if(color)desc=desc.replace('選んだ色',colorNames[color-1]);
  if(isItem&&id==='execute'&&game?.has('extra')&&!uses)desc=desc.replace('3回','5回');
  if(id==='cement'&&game?.has('mixer'))desc=desc.replace('5マス','10マス');
  if(isItem&&id==='doping'&&game?.has('doper'))desc=desc.replace('4手','7手');
  if(id==='execute'&&uses)desc='指定した固定マスを1つ消す。残り'+uses+'回。';
  return `<${tag} class="card ${isItem?'item':''} ${cls}" style="--tone:${isItem?'#69dfff':tints[d.tier]}" ${act?'data-act="'+act+'"':''} ${data} ${disabled?'disabled':''}>
    <span class="row"><span class="emblem">${icon(d.icon)}</span>${isItem?'':`<span class="rarity">${rarity[d.tier]}</span>`}</span>
    <b>${color?`<i class="swatch" style="--tone:${palette[color-1]}"></i> `:''}${d.name}</b>
    <span class="desc">${desc}</span>${extra}</${tag}>`;
}
function page(title,body,symbol='gem',options={}){
  const {wide=false,close=true,side=''}=options;
  resetInput();paused=true;shade.hidden=false;$('#shell').inert=true;
  sheet.className=wide?'wide':'';
  sheet.innerHTML=`<div class="barHead"><h2 id="dialogTitle">${icon(symbol)}${title}</h2>${side}${close?iconButton('back','close','閉じる'):''}</div><div class="sheetBody">${body}</div>`;
  sheet.querySelector('.sheetBody').scrollTop=0;
}
function go(screen,detail={}){
  const old=pages.at(-1);if(old)old.scroll=sheet.querySelector('.sheetBody')?.scrollTop||0;
  pages.push({screen,...detail});renderPage();
}
function back(){
  if(!pages.length)return;
  if(pages.length===1&&pages[0].screen==='reward')return;
  if(pages.length===1&&pages[0].screen==='over')return showHome();
  pages.pop();
  if(pages.length)renderPage();else hideSheets();
}
function reward(){
  pages=[];riff([523,659,784,988,1046],.088);go('reward');
}
function renderPage(){
  const cfg=pages.at(-1);if(!cfg){hideSheets();return}
  const {screen,id,index}=cfg,r=game;
  let body='';
  if(screen==='help'){
    const tabs=['操作','野心的モード','得点'];
    const active=cfg.tab||0;
    body=`<div class="filters">${tabs.map((s,i)=>`<button data-act="filter" data-i="${i}" class="${active===i?'on':''}">${s}</button>`).join('')}</div>`;
    if(active===0){
      body+=`<p>7マスのピース全108種が、赤・青・緑・黄から均等に出現。横一列が埋まると消え、その上のブロックが形を保ったまま、消えた列の数だけ下がります。</p>
      <p><strong>シンプル</strong> では自動で落下。8列ごとに加速します。<strong>野心的</strong> では設置するまで落ちません。</p>`;
      const rows=[['swap','ストックと交換','1 / 2 / 3'],['left','左右にスライド','← →'],['rotate','タップで回転','↑ / X・Z'],['flip','裏返す','F'],['drop','下フリックで設置','Space'],['pause','一時停止','P / Esc']];
      body+=rows.map(([i,n,k])=>`<div class="kbdline">${icon(i)}<span>${n}</span><kbd>${k}</kbd></div>`).join('');
      body+=`<p>ストックは各手に1回、好きな枠と交換できます。↓ で1マス下へ移動。野心的モードでは、盤面を上にゆっくりドラッグするか W で上に戻せます。上フリックでも裏返せます。新しいピースが出せなくなると終了。</p>`;
    }else if(active===1){
      body+=`<h3>8手以内に1,000点</h3><p>得点目標に達するごとに、ランダムなレリック3候補のうち1つを獲得。ミッション得点と手数がリセットされ、盤面・ストック・所持品・コインは引き継ぎます。手数を使い切ると終了です。</p>
      <p>獲得したレリックは常時有効。${baseRelics}枠が埋まると新しいものと交換します。色の効果は入手時に選択。色の抽選は赤・青・緑・黄の重みをもとに計算します。</p>
      <h3>ショップとアイテム</h3><p>横1列につき10コイン。設置前はいつでもショップを開けます。アイテムは10枚、レリックは50枚から。在庫はクリアごとに更新されます。</p>
      <p>リロールするたびに全品が補充され、費用は5枚ずつ上昇。次のミッションでは5枚に戻ります。</p>
      <p>アイテムは最初${baseItems}枠。かばんから選び、指定が必要なときは盤面をタップ。使用や交換で手数は減りません。閉鎖マスは、盤面上端から上下左右にたどれない空きマスです。</p><p>この端末に野心的モードの進行を自動保存します。</p>`;
    }else{
      body+=`<p>同時に消した横列の基礎点に、そのときの連鎖倍率とレリックなどの倍率を掛けます。</p>
      <table><thead><tr><th>列数</th><th>基礎点</th><th>連鎖</th><th>倍率</th></tr></thead><tbody>${Array.from({length:7},(_,i)=>`<tr><td>${i+1}列</td><td>${fmt(linePoints(i+1))}</td><td>${i+1}</td><td>×${chainFactor(i+1)}</td></tr>`).join('')}</tbody></table>
      <p>ピースを置くたびに1列以上消し続けると、連鎖が1ずつ増えます。1列も消えない置き方をすると途切れて ×1 に戻ります。</p>
      <p>アイテムで列を消しても連鎖は増えます。アイテムで列が消えなくても途切れません。連鎖は次のミッションにも続きます。</p>
      <p>7連鎖からは ×5、×10、×15…と増加。8列以上は1列ごとに77,777点を追加。</p>
      <p><strong>例　2列 → 3列 → 1列</strong><br>3,000 ＋ 6,000 ＋ 1,500 ＝ 10,500点</p>`;
    }
    page('遊び方',body,'help');
  }
  if(screen==='catalog'){
    const tab=cfg.tab||0;
    body=`<div class="filters">${['全'+Object.keys(relics).length+'種',...rarity].map((s,i)=>`<button data-act="filter" data-i="${i}" class="${tab===i?'on':''}" style="--tone:${tints[i-1]||'#eef6ff'}">${s}</button>`).join('')}</div>`;
    body+=`<div class="cardGrid">${Object.values(relics).filter(d=>!tab||d.tier===tab-1).sort((a,b)=>a.tier-b.tier).map(d=>cardspec(d.id)).join('')}</div>`;
    page('レリック図鑑',body,'book',{wide:true});
  }
  if(screen==='pause'||screen==='over'){
    const over=screen==='over';
    const best=mem.get('best'+r.mode,0);
    body=(over?`<p class="center">${r.reason}</p>`:'')+`<div class="big">${fmt(r.score)}<small style="font-size:14px"> pt</small></div>`;
    if(r.rogue)body+=meter('ミッション '+r.stage,fmt(r.progress)+' / '+fmt(r.goal));
    body+=meter('ベストスコア',fmt(Math.max(best,r.score)))+meter('消した列 / 最大連鎖',r.lines+' / '+r.maxChain)+meter('設置数',r.drops);
    if(!over&&r.rogue)body+=`<p>${autoSave?'自動保存済み。タイトルから再開できます。':'この環境では進行を保存できません。'}</p>`;
    body+=`<div class="actions">${actionButton('exit',icon('home')+'タイトル')}${actionButton(over?'retry':'resume',icon(over?'rotate':'play')+(over?'再挑戦':'再開'),'primary')}</div>`;
    page(over?'ゲームオーバー':'一時停止',body,over?'medal':'pause',{close:false,side:iconButton('audio',audioOn?'sound':'mute','音の切り替え')+iconButton('help','help','遊び方')});
  }
  if(screen==='confirm'){
    body=`<p>${cfg.reset?'保存中の野心的モードの進行を消して、ミッション1から始めますか？':'このプレイを終了してタイトルに戻りますか？'}</p><div class="actions">${actionButton('back','キャンセル')}${actionButton(cfg.reset?'newrun':'quit',cfg.reset?'新しく始める':'終了する','danger')}</div>`;
    page(cfg.reset?'新しいプレイ':'タイトルに戻る',body,'flag');
  }
  if(screen==='shop'){
    const offers=r.market.map((entry,i)=>cardspec(entry.id,{
      data:`data-i="${i}"`,act:'product',extra:entry.sold?'<span class="tag">売り切れ</span>':money(r.price(i)),disabled:entry.sold,cls:entry.sold?'sold':''
    }));
    body=`<div class="shopTop"><span>次の補充はクリア時</span>${actionButton('reroll',icon('shuffle')+'リロール '+money(r.refreshCost),'thin',r.coins<r.refreshCost?'disabled':'')}</div>
    ${r.has('sale')?'<div class="tip">優待パス　全商品20%オフ</div>':''}
    ${cfg.msg?'<div class="tip" role="status">'+cfg.msg+'</div>':''}
    ${shelf('アイテム',r.bag.length+' / '+r.itemCap)}<div class="cardGrid five">${offers.slice(0,5).join('')}</div>
    ${shelf('レリック',r.owned.length+' / '+r.capacity)}<div class="cardGrid">${offers.slice(5).join('')}</div>
    <div class="actions">${actionButton('bag',icon('bag')+'持ち物')}${actionButton('resume','盤面に戻る','primary')}</div>`;
    page('ショップ',body,'shop',{wide:true,side:money(r.coins)});
  }
  if(screen==='bag'){
    body=(r.buff?`<div class="tip">${icon('bolt')}ドーピング ×1.5　残り${r.buff}手</div>`:'')+shelf('アイテム',r.bag.length+' / '+r.itemCap);
    if(!r.bag.length)body+=`<p>まだアイテムがありません。横列を消して集めたコインで購入できます。</p>`;
    else body+=`<div class="cardGrid">${r.bag.map((it,i)=>cardspec(it.id,{uses:it.uses,act:'inspect',data:'data-i="'+i+'"',extra:`<span class="tag">${it.uses}回</span>`})).join('')}</div>`;
    body+=`<div class="actions">${actionButton('shop',icon('shop')+'ショップ')}${actionButton('resume','盤面に戻る','primary')}</div>`;
    page('持ち物',body,'bag',{wide:r.bag.length>2,side:money(r.coins)});
  }
  if(screen==='owned'){
    const w=r.weights,sum=w.reduce((x,y)=>x+y);
    body=`${shelf('所持枠',r.owned.length+' / '+r.capacity)}<div class="filters">${w.map((v,i)=>`<span class="note"><i class="swatch" style="--tone:${palette[i]}"></i> ${Math.round(1000*v/sum)/10}% </span>`).join(' ')}</div>`;
    body+=r.owned.length?`<div class="cardGrid">${r.owned.map(o=>cardspec(o.id,{color:o.color})).join('')}</div>`:'<p>ミッションをクリアすると3候補から1つ獲得できます。</p>';
    body+=`<div class="actions">${actionButton('catalog',icon('book')+'図鑑')}${actionButton('back','戻る','primary')}</div>`;
    page('所持レリック',body,'gem',{wide:r.owned.length>2});
  }
  if(screen==='inspect'){
    const it=r.bag[index],d=items[it.id];
    const msg=unusable(it.id);
    body=cardspec(it.id,{uses:it.uses})+(msg?`<p>${msg}</p>`:'')+`<div class="actions">${actionButton('discard','捨てる','danger')}${actionButton('use','使用する','primary',msg?'disabled':'')}</div>`;
    page(d.name,body,d.icon);
  }
  if(screen==='discard'){
    page('アイテムを捨てる',`<p>${items[r.bag[index].id].name}を捨てますか？</p><div class="actions">${actionButton('back','戻る')}${actionButton('trash','捨てる','danger')}</div>`,'bag');
  }
  if(screen==='reward'){
    body=`<p class="center">ミッション ${r.stage} 達成　${fmt(r.progress)} / ${fmt(r.goal)} pt</p>
    <h3>レリックを1つ選択</h3>
    <div class="cardGrid tri">${r.offers.map((v,i)=>cardspec(v,{act:'take',data:`data-i="${i}"`,cls:'choice',extra:'<span class="pick">選択</span>'})).join('')}</div>
    <p class="center">次の目標　${8+Number(r.has('overtime'))}手以内に ${fmt(goal(r.stage+1))} 点</p>`;
    page('ミッションクリア',body,'flag',{wide:true,close:false,side:iconButton('owned','gem','所持レリック')});
  }
  if(screen==='product'){
    const o=r.market[index],price=r.price(index);
    const msg=r.coins<price?'コインが足りません。':o.type==='item'&&r.bag.length>=r.itemCap?'所持枠がいっぱいです。':'';
    body=cardspec(o.id)+`<div class="summary">所持コイン${money(r.coins)}</div>${msg?'<p>'+msg+'</p>':''}
    <div class="actions">${actionButton('back','戻る')}${actionButton('buy','購入 '+money(price),'',msg?'disabled':'')}</div>`;
    page('購入の確認',body,'shop');
  }
  if(screen==='color'){
    const d=items[id]||relics[id];
    body=cardspec(id)+`<div class="colors">${colorNames.map((v,i)=>`<button data-act="color" data-i="${i+1}" style="--tone:${palette[i]}" ${id==='paint'&&r.active.color===i+1?'disabled':''}><i class="swatch"></i>${v}</button>`).join('')}</div>`;
    page('色を選択',body,d.icon);
  }
  if(screen==='replace'){
    body=`<p>満枠です。${relics[id].name} と交換するレリックを1つ選んでください。</p>
    <div class="cardGrid">${r.owned.map((o,i)=>cardspec(o.id,{color:o.color,act:'replace',data:`data-i="${i}"`,disabled:!r.canReplace(i,id)})).join('')}</div>
    <p>所持数が上限を超える枠拡張や、使用中の追加ストックは交換できません。</p>`;
    page('レリックを交換',body,'swap',{wide:true});
  }
  if(screen==='replaceConfirm'){
    page('交換の確認',`<p>「${relics[r.owned[cfg.replace].id].name}」を手放し、次のレリックを獲得します。</p>${cardspec(cfg.id,{color:cfg.color})}<div class="actions">${actionButton('back','戻る')}${actionButton('confirmReplace','交換する','primary')}</div>`,'swap');
  }
  sheet.querySelector('.sheetBody').scrollTop=cfg.scroll||0;
}


function unusable(id){
  if(id==='buddy'&&!game.held.includes(null))return '空きストックが必要です。';
  if(id==='cement'&&!holes(game.grid).length)return '今は閉鎖マスがありません。';
  if(['execute','bomb','laser','sniper'].includes(id)&&!game.grid.some(row=>row.some(Boolean)))return 'まだ固定マスがありません。';
  return '';
}
function beginUse(index){
  const id=index==='sniper'?'sniper':game.bag[index].id;
  const msg=unusable(id);if(msg){say(msg);return}
  if(id==='paint'){go('color',{id,index,source:'item'});return}
  const label={sniper:'壊すマス',bomb:'消す横1列',laser:'消す縦1列',cement:'埋める閉鎖空間',execute:'壊すマス'}[id];
  hideSheets();
  if(label){
    aim={index,id,label};hoverCell=null;resetInput();refresh();
  }else if(game.use(index)){
    process();riff([440,660]);say(items[id].name+' を使用');
  }
}
function purchaseFlow(request){
  const {source,id,index,color,replace}=request;
  if(source==='item'){
    if(game.use(index,{color})){hideSheets();process();riff([523,784])}
    return;
  }
  if(relics[id]?.choose&&!color){go('color',{source,id,index});return}
  if(relics[id]&&game.needReplace(id)&&replace===undefined){
    go('replace',{source,id,index,color});return;
  }
  if(source==='reward'){
    if(!game.claim(id,color,replace))return;
    hideSheets();refresh();save();riff([440,660,880]);
    if(game.state==='over')go('over');
    else intro();
  }else if(game.buy(index,color,replace)){
    save();refresh();riff([740,988]);
    pages=[{screen:'shop',msg:(items[id]||relics[id]).name+' を購入',scroll:pages.find(p=>p.screen==='shop')?.scroll||0}];renderPage();
  }
}
function cancelAim(){aim=null;hoverCell=null;gesture=null;refresh()}
function action(act,i=0){
  audioStart();
  const cfg=pages.at(-1);
  if(aim&&['pause','shop','bag','owned'].includes(act))cancelAim();
  if(act==='audio'){
    audioOn=!audioOn;mem.set('audio',audioOn);audioStart();audioBtn();
    if(bus)bus.gain.setTargetAtTime(audioOn ? .2 : 0,ac.currentTime,.02);
    if(audioOn)riff([440,660]);return;
  }
  if(!['hold','back','pause','resume'].includes(act))note(600,.05,.13,390);
  switch(act){
    case 'simple':start('simple');break;
    case 'continue':start('restore');break;
    case 'rogue':if(saved)go('confirm',{reset:true});else start('rogue');break;
    case 'newrun':start('rogue');break;
    case 'quit':showHome();break;
    case 'retry':start(game.mode);break;
    case 'exit':if(game.state==='over'||game.rogue&&autoSave)showHome();else go('confirm');break;
    case 'pause':if(game&&!paused&&game.state==='play'){save();go('pause')}break;
    case 'back':back();break;
    case 'resume':hideSheets();break;
    case 'cancel':cancelAim();break;
    case 'catalog':case 'help':go(act);break;
    case 'filter':cfg.tab=i;cfg.scroll=0;renderPage();break;
    case 'shop':case 'bag':case 'owned':
      if(!game?.rogue||sequence.length)return;
      if(game.state==='reward'&&act!=='owned')return;
      if(act==='shop'||act==='bag')pages=[];
      go(act);break;
    case 'inspect':go('inspect',{index:i});break;
    case 'use':beginUse(cfg.index);break;
    case 'sniper':if(playing())beginUse('sniper');break;
    case 'discard':go('discard',{index:cfg.index});break;
    case 'trash':game.bag.splice(cfg.index,1);save();refresh();pages=[{screen:'bag'}];renderPage();break;
    case 'product':go('product',{index:i});break;
    case 'buy':purchaseFlow({source:'shop',id:game.market[cfg.index].id,index:cfg.index});break;
    case 'take':purchaseFlow({source:'reward',id:game.offers[i]});break;
    case 'color':purchaseFlow({...cfg,color:i});break;
    case 'replace':go('replaceConfirm',{source:cfg.source,id:cfg.id,index:cfg.index,color:cfg.color,replace:i});break;
    case 'confirmReplace':purchaseFlow(cfg);break;
    case 'reroll':
      if(game.reroll()){
        cfg.msg='すべての商品を入れ替えました';cfg.scroll=0;save();refresh();renderPage();riff([440,554,660]);
      }break;
    case 'hold':if(playing()&&!aim&&game.hold(i)){riff([659,494],.04);process()}break;
  }
}
function control(act,id){
  if(!playing()||aim)return;
  endIntro();
  const r=game;
  let ok=false;
  if(act==='drop'){if(r.place())process();return}
  if(act==='turn'||act==='ccw'||act==='flip'){
    ok=r.rotate(act==='flip'?'flip':act==='turn'?1:-1);
    if(ok)note(act==='flip'?818:500,.09,.21,act==='flip'?408:755);
  }else if(act==='left'||act==='right'){
    const d=act==='left'?-1:1;ok=r.move(d);
    if(id!==undefined)pressed.set(id,{d,t:158});
    if(ok)note(275,.055,.11,240);
  }else if(act==='soft'){soft=true;ok=r.move(0,1)}
  else if(act==='raise')ok=r.move(0,-1);
  if(ok)dirty=true;
}
function autoRepeat(dt){
  const m=[...pressed.values()].at(-1);if(!m)return;
  m.t-=dt;if(m.t<=0){m.t+=55;dirty=game.move(m.d)||dirty}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b){if(e.target===shade&&!['over','reward'].includes(pages.at(-1)?.screen))back();return}
  if(b.disabled||b.closest('[hidden]')||b.closest('[inert]'))return;
  if(b.classList.contains('key')){if(!e.detail)control(b.dataset.act);return}
  action(b.dataset.act,Number(b.dataset.i||0));
  if(e.detail)b.blur();
});
$$('.key').forEach(b=>{
  b.addEventListener('pointerdown',e=>{
    if(e.button||!playing()||aim)return;
    e.preventDefault();audioStart();b.setPointerCapture(e.pointerId);
    b.classList.add('pressed');control(b.dataset.act,e.pointerId);
  });
  for(const name of ['lostpointercapture','pointerup','pointercancel'])b.addEventListener(name,e=>{
    b.classList.remove('pressed');pressed.delete(e.pointerId);if(game?.rogue)save();
  });
});
function boardCell(e){
  const box=board.getBoundingClientRect();
  return {x:Math.floor((e.clientX-box.left)*W/box.width),y:Math.floor((e.clientY-box.top)*H/box.height)};
}
const aimedCell=e=>{const {x,y}=boardCell(e);return game.aimCell(aim.id,x,y)};
$('#intro').addEventListener('pointerdown',e=>{e.preventDefault();endIntro()});
board.addEventListener('pointerdown',e=>{
  if(!playing()||e.button||gesture)return;
  audioStart();e.preventDefault();board.setPointerCapture(e.pointerId);
  gesture={id:e.pointerId,serial:game.serial,t:e.timeStamp,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false};
  if(aim){hoverCell=aimedCell(e);dirty=true}
});
function slide(e){
  if(aim){hoverCell=aimedCell(e);dirty=true;return}
  const v=gesture;
  if(!playing()||!v||v.id!==e.pointerId||v.serial!==game.serial)return;
  const d=unit*.88,dx=e.clientX-v.x,dy=e.clientY-v.y,steps=Math.trunc(dx/d);
  if(Math.abs(dx)>unit*.56||Math.abs(e.clientY-v.sy)>unit*.6)v.moved=true;
  if(steps){
    for(let k=0;k<Math.abs(steps);k++)if(!game.move(Math.sign(steps)))break;
    v.x+=steps*d;dirty=true;
  }
  if(dy>unit&&e.timeStamp-v.t>180){
    const n=Math.floor(dy/unit);for(let j=0;j<n;j++)if(!game.move(0,1))break;
    v.y+=unit*n;dirty=true;
  }else if(game.rogue&&-dy>unit&&e.timeStamp-v.t>=375){
    // Later than the flick window, so an upward flick still flips the piece.
    const n=Math.floor(-dy/unit);for(let j=0;j<n;j++)if(!game.move(0,-1))break;
    v.y-=unit*n;dirty=true;
  }
}
board.addEventListener('pointermove',slide);
board.addEventListener('pointerup',e=>{
  const v=gesture;if(!v||e.pointerId!==v.id)return;
  slide(e);gesture=null;
  if(!playing()||v.serial!==game.serial)return;
  if(aim){
    const cell=aimedCell(e);
    if(game.use(aim.index,cell)){cancelAim();process();riff([880,660])}
    else say(aim.id==='cement'?'＋印の空間だけ埋められます。横から届く隙間は対象外です':'対象のマスを選んでください',2400);
    return;
  }
  const d=e.clientY-v.sy,dt=e.timeStamp-v.t;
  if(Math.abs(d)>Math.abs(e.clientX-v.sx)*.72&&Math.abs(d)>Math.max(22,unit*1.25)&&dt<375&&Math.abs(d)/Math.max(dt,12)>.2){
    if(d>0)control('drop');else control('flip');
  }else if(!v.moved&&dt<420)control('turn');
  if(game.rogue)save();
});
for(const name of ['lostpointercapture','pointercancel'])board.addEventListener(name,e=>{if(gesture?.id===e.pointerId)gesture=null});
const keys={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',ArrowUp:'turn',KeyX:'turn',KeyZ:'ccw',ArrowDown:'soft',KeyS:'soft',KeyW:'raise',KeyF:'flip',Space:'drop'};
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.code;
  if(k==='Tab'&&paused){
    const btns=[...sheet.querySelectorAll('button:not([disabled])')];if(!btns.length)return;
    const current=btns.indexOf(document.activeElement);e.preventDefault();btns[(current+(e.shiftKey?-1:1)+btns.length)%btns.length].focus();return;
  }
  if(k==='KeyM'&&!e.repeat){action('audio');return}
  if(['Space','Enter'].includes(k)&&document.activeElement?.tagName==='BUTTON'&&!e.repeat)return;
  if(paused){
    if(e.repeat)return;
    if(k==='Escape'||k==='KeyP'){e.preventDefault();back()}
    if(k==='Enter'&&pages.at(-1).screen==='over')action('retry');
    return;
  }
  if(!game){
    if(e.repeat)return;
    if(k==='Enter'||k==='Space'||k==='Digit1'){e.preventDefault();action('simple')}
    if(k==='Digit2')action('rogue');if(k==='KeyH')action('help');return;
  }
  if(e.repeat)return;
  if(['KeyP','Escape'].includes(k)){if(aim)cancelAim();else action('pause');return}
  if(!playing()||aim)return;
  if(keys[k]){e.preventDefault();audioStart();control(keys[k],k)}
  if(['Digit1','Digit2','Digit3','KeyC','ShiftLeft','ShiftRight'].includes(k))action('hold',k==='Digit2'||k==='ShiftRight'?1:k==='Digit3'?2:0);
  if(k==='KeyH')action('help');
  if(game.rogue){
    if(k==='KeyB')action('bag');if(k==='KeyR')action('owned');if(k==='KeyQ')action('shop');
  }
});
window.addEventListener('keyup',e=>{
  pressed.delete(e.code);if(keys[e.code]==='soft')soft=false;if(game?.rogue&&!paused)save();
});
function background(){
  resetInput();if(!game)return;save();
  if(!paused&&game.state==='play'){if(aim)cancelAim();action('pause')}
}
window.addEventListener('blur',background);
document.addEventListener('visibilitychange',()=>{if(document.hidden)background()});
window.addEventListener('pagehide',()=>save());
document.addEventListener('contextmenu',e=>{if(e.target.closest('#root'))e.preventDefault()});
function sizeAll(){sky.resize();sky.paint(performance.now(),!game);resizeBoard();if(game)gridDraw()}
new ResizeObserver(sizeAll).observe($('#shell'));
window.addEventListener('resize',sizeAll);
sizeAll();requestAnimationFrame(frame);

