/* ---------- new enemy sprites ---------- */
const PIX2={
 bigslime:{pal:{k:'#4a1f35',m:'#ff9ab8',d:'#e0679a',w:'#fff0f6',e:'#2b1d3a',p:'#ffd23f'},frames:[[
  "......kkkk......","....kkmmmmkk....","...kmmmmmmwwk...","..kmmmmmmmmwwk..",".kmmmmmmmmmmwmk.",".kmmmmmmmmmmmmk.","kmmmemmmmmmemmmk","kmmmemmmmmmemmmk","kmmpmmmddmmmpmmk","kmmmmmmmmmmmmmmk","kddmmmmmmmmmmddk",".kddddmmmmddddk.","..kkkkkkkkkkkk.."]]},
 jelly:{pal:{k:'#1f2f5a',b:'#7fd8ff',l:'#e6fbff',e:'#1f2f5a',p:'#ff9ab8',t:'#a9c4ff'},frames:[[
  "....kkkkkk....","..kkbbbbbbkk..",".kbbllbbbbbbk.",".kbllbbbbbbbk.","kbbllbbbbbbbbk","kbbbbbbbbbbbbk","kbbbebbbbebbbk","kbbbebbbbebbbk","kbpbbbbbbbbpbk","kkkkkkkkkkkkkk","..t..t..t..t..","..t..t..t..t..",".t..t..t..t...",".t..t..t..t..."],[
  "....kkkkkk....","..kkbbbbbbkk..",".kbbllbbbbbbk.",".kbllbbbbbbbk.","kbbllbbbbbbbbk","kbbbbbbbbbbbbk","kbbbebbbbebbbk","kbbbebbbbebbbk","kbpbbbbbbbbpbk","kkkkkkkkkkkkkk","..t..t..t..t..","..t..t..t..t..","...t..t..t..t.","...t..t..t..t."]]},
 muton:{pal:{k:'#1e1a2a',g:'#7b7396',l:'#b3acc8',w:'#ffffff',e:'#1e1a2a',r:'#ff5a6e',d:'#4a4560'},frames:[[
  "...kkkkkkk...","..kglllgggk..",".kglllgggggk.","kggllgggggggk","kgwwwgggwwwgk","kgwewgggwewgk","kgwwwgggwwwgk","kggggrgrggggk","kgggggrgggggk","kggggrgrggggk",".kgggggggggk.","..kdkdkdkdk.."]]},
};
/* ---------- extra themes and props ---------- */
Object.assign(THEMES,{
 flower:{grass:['#4a9a4a','#5eb35a','#78c96a','#9adc84','#c3ee9e'],path:['#a87a4c','#bf905c','#d3a671','#e4bd8a','#f2d4a6'],stone:['#6a5a4a','#a39a90','#d6cfc6'],pe:'#7a5631',fl:['#ff8fb3','#fff3a0','#ffffff','#c9b5ff','#ffb347','#ff6f9a','#8fd3ff'],fc:'#ffd23f',fr:.55,leaf:['#24502c','#3f8a4a','#62b35e','#8fd67a'],tree:['#1f4a2e','#3a8048','#5aa956','#8fd67a'],bg:'#1b2a1c'},
 harbor:{grass:['#c18f56','#d1a266','#dfb67e','#ebca98','#f6e0b8'],path:['#4f321c','#634026','#784f30','#8b5f3b','#9e7048'],stone:['#5a4636','#8a7866','#c9bba8'],pe:'#3a2414',fl:['#ffffff','#ffd0c0'],fc:'#ff9a7a',fr:.04,leaf:['#24502c','#3f8a4a','#62b35e','#8fd67a'],tree:['#1f4a2e','#3a8048','#5aa956','#8fd67a'],bg:'#2a1a1a',sunset:1},
 castle:{grass:['#2c2640','#38314e','#443c5e','#50486e','#5d557f'],path:['#641830','#78203a','#8d2a45','#a23552','#b54360'],stone:['#1c1730','#4e4470','#7a6ea0'],pe:'#d8a840',fl:['#ffd23f','#c8a2ff'],fc:'#ffffff',fr:.03,leaf:['#10261f','#24493c','#356a55','#4d8a72'],tree:['#0e221c','#1f4436','#2f6250','#4b8a6e'],bg:'#120d1e',night:1,castle:1},
});
OBS.palm=(m,x,y)=>{gshadow(m,x+17,y+28,12,4);for(let i=0;i<22;i++){const tx=x+13+Math.round(Math.sin(i/22*1.5)*5),ty=y+28-i;m.fillStyle='#4a2e18';m.fillRect(tx-1,ty,6,1);m.fillStyle=i%3?'#a8743e':'#7a5230';m.fillRect(tx,ty,4,1)}
 const cx=x+19,cy=y+6;for(const a of[-.25,.35,.9,2.25,2.8,3.4,-1.4]){for(let k=0;k<13;k++){const px=Math.round(cx+Math.cos(a)*k),py=Math.round(cy+Math.sin(a)*k*.55+k*k*.05);m.fillStyle='#1f5a32';m.fillRect(px-1,py-1,3,3);m.fillStyle=k%2?'#4aa35a':'#2f7a42';m.fillRect(px,py,2,1)}}
 pe(m,cx-2,cy+3,2,2,'#4a2e18');pe(m,cx+2,cy+4,2,2,'#5a3a22')};
OBS.crate=(m,x,y)=>{gshadow(m,x+16,y+28,12,3);m.fillStyle='#3a2414';m.fillRect(x+5,y+9,22,19);m.fillStyle='#a8743e';m.fillRect(x+6,y+10,20,17);m.fillStyle='#7a5230';for(let i=0;i<3;i++)m.fillRect(x+6,y+15+i*5,20,1);m.fillStyle='#c99a62';m.fillRect(x+6,y+10,20,2);m.fillStyle='#5a3a22';for(let i=0;i<18;i++)m.fillRect(x+7+i,y+11+Math.round(i*15/18),2,1)};
OBS.pillar=(m,x,y)=>{m.fillStyle='rgba(255,190,90,.16)';pe(m,x+16,y+2,13,10,'rgba(255,190,90,.12)');gshadow(m,x+16,y+29,11,3);m.fillStyle='#1c1730';m.fillRect(x+7,y+24,18,5);m.fillRect(x+10,y+6,12,19);m.fillRect(x+7,y+3,18,4);
 m.fillStyle='#8a80b4';m.fillRect(x+8,y+25,16,3);m.fillRect(x+11,y+7,10,18);m.fillRect(x+8,y+4,16,2);m.fillStyle='#b3a9d8';m.fillRect(x+12,y+7,2,18);m.fillStyle='#5e5486';m.fillRect(x+19,y+7,2,18);
 m.fillStyle='#ff9a3c';pe(m,x+16,y,3,3,'#ff9a3c');m.fillStyle='#ffe28a';m.fillRect(x+15,y-2,2,3)};
/* ---------- game ---------- */
function setupStage(S){
 const paths=(S.paths||[S.path]).map(R=>{const pts=R.map(p=>[p[0]+.5,p[1]+.5]),cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.abs(pts[i][0]-pts[i-1][0])+Math.abs(pts[i][1]-pts[i-1][1]));return{raw:R,pts,cum,len:cum[cum.length-1]}});
 const path=new Set();
 for(const P of paths){const R=P.raw;for(let i=1;i<R.length;i++){let[x,y]=R[i-1];const[bx,by]=R[i],sx=Math.sign(bx-x),sy=Math.sign(by-y);path.add(x+','+y);while(x!==bx||y!==by){x+=sx;y+=sy;path.add(x+','+y)}}}
 const R0=paths[0].raw;return{paths,pts:paths[0].pts,cum:paths[0].cum,len:paths[0].len,path,block:new Set(S.obs.map(o=>o[0]+','+o[1])),goal:R0[R0.length-1]};
}
function startStage(i){
 const S=STAGES[i],M=setupStage(S);
 G={si:i,S,M,map:renderMap(S,M),gold:S.gold,lives:20,wave:0,total:S.waves,paid:0,enemies:[],towers:[],shots:[],eshots:[],swaves:[],fx:[],texts:[],bolts:[],slashes:[],spawns:[],time:0,over:false,won:false,paused:false,endless:false,sel:null,selType:null,ghost:null,eid:0,kills:0,hurt:0,shake:0,speed:SAVE.spd||1,beat:0,anchorA:AC?AC.currentTime:0,lastReal:performance.now(),syn:{on:[],cnt:{}},synKey:null,synLinks:[],synGK:null};
 const seenE=new Set();G.entries=[];for(const P of M.paths){const p0=P.pts[0],k=p0.join();if(seenE.has(k))continue;seenE.add(k);G.entries.push({x:Math.min(COLS-.2,Math.max(.2,p0[0])),y:p0[1],side:p0[0]<0||p0[0]>COLS})}G.entry=G.entries[0];
 ['ovTitle','ovPause','ovRes','ovSyn','ovBook','ovTut'].forEach(id=>$(id).hidden=true);
 $('vTot').textContent=S.waves;$('bSpd').textContent='x'+G.speed;
 calcSyn(true);syncDock();updateUI(true);toast('キャラを置いて、バンドを組もう！',3000);
}
function posAt(d,pi){const Q=G.M.paths[pi||0],P=Q.pts,C=Q.cum;let i=1;while(i<P.length-1&&C[i]<d)i++;const a=P[i-1],b=P[i],L=C[i]-C[i-1],f=Math.min(1,Math.max(0,(d-C[i-1])/L));return{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f}}
function inGrid(x,y){return x>=0&&y>=0&&x<COLS&&y<ROWS}
function towerAt(x,y){return G.towers.find(t=>t.x===x&&t.y===y)}
function canBuild(x,y){return inGrid(x,y)&&!G.M.path.has(x+','+y)&&!G.M.block.has(x+','+y)&&!towerAt(x,y)}
const pick=a=>a[Math.floor(Math.random()*a.length)];
const d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;

/* synergies: instruments joined up/down/left/right; only those members get the buff */
const ADJ=[[1,0],[-1,0],[0,1],[0,-1]],SYNMAP={},NOEFF={};SYN.forEach(z=>SYNMAP[z.id]=z);
const E=t=>t.eff||NOEFF;
function synCompute(list){
 const live=list.filter(t=>!(t.down>0)),at={};for(const t of live)at[t.x+','+t.y]=t;
 const nb=t=>{const o=[];for(const[dx,dy]of ADJ){const n=at[(t.x+dx)+','+(t.y+dy)];if(n)o.push(n)}return o};
 const idx=new Map(live.map((t,i)=>[t,i])),memb=new Map(),groups=[];
 for(const z of SYN){
  const M=new Set(z.m),cand=live.filter(t=>M.has(CB[t.type].ins));
  if(new Set(cand.map(t=>CB[t.type].ins)).size<M.size)continue;
  const seen=new Set();let budget=40000;
  const grow=(S,used)=>{if(--budget<0)return;const key=S.map(t=>idx.get(t)).sort((a,b)=>a-b).join(',');if(seen.has(key))return;seen.add(key);
   if(S.length===M.size){groups.push({z,mem:S.slice()});return}
   for(const s of S)for(const n of nb(s)){if(S.includes(n))continue;const i=CB[n.type].ins;if(!M.has(i)||used.has(i))continue;S.push(n);used.add(i);grow(S,used);S.pop();used.delete(i)}};
  for(const t of cand)grow([t],new Set([CB[t.type].ins]));
 }
 const links=[],lk=new Set();
 for(const g of groups){for(const t of g.mem){if(!memb.has(t))memb.set(t,new Set());memb.get(t).add(g.z.id)}
  for(let i=0;i<g.mem.length;i++)for(let j=i+1;j<g.mem.length;j++){const a=g.mem[i],b=g.mem[j];if(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)!==1)continue;const k=g.z.id+':'+[a.x,a.y,b.x,b.y].join(',');if(lk.has(k))continue;lk.add(k);links.push({a,b,z:g.z})}}
 return{memb,links,groups};
}
function effOf(set){const e={};if(set)for(const id of set){const z=SYNMAP[id];for(const k in z.eff)e[k]=(e[k]||0)+z.eff[k]}return e}
function calcSyn(silent){
 const off=!!window.__NOSYN,r=off?{memb:new Map(),links:[],groups:[]}:synCompute(G.towers),om=G.towers.map(t=>maxHP(t));
 for(const t of G.towers){const s=r.memb.get(t);t.syn=s?[...s]:[];t.eff=effOf(s)}
 G.towers.forEach((t,i)=>{if(!(t.down>0)){const nm=maxHP(t);t.hp=Math.min(nm,t.hp*nm/om[i])}});
 G.synLinks=r.links;const cnt={};for(const g of r.groups)cnt[g.z.id]=(cnt[g.z.id]||0)+1;
 const gk=new Set(r.groups.map(g=>g.z.id+':'+g.mem.map(t=>t.x+'.'+t.y).sort().join(','))),prev=G.synGK||new Set();
 const key=G.towers.map(t=>t.syn.join('+')).join('|');if(key!==G.synKey){G.synKey=key;for(const t of G.towers)t.nk=null}
 const nw=r.groups.filter(g=>!prev.has(g.z.id+':'+g.mem.map(t=>t.x+'.'+t.y).sort().join(',')));
 G.syn={on:Object.keys(cnt),cnt};G.synGK=gk;
 if(!silent&&nw.length){const g=nw[nw.length-1];toast(`シナジー発動！ ${g.z.n}（${g.mem.map(t=>CB[t.type].name).join('・')}）：${g.z.txt}`,2800);sfx('syn');
  for(const t of g.mem){sparkle(t.x+.5,t.y+.2,g.z.col);t.joyT=.8}}
 fillSyn();
}
let SPC={k:''};
function synPreview(id,x,y){const k=id+','+x+','+y+','+G.synKey;if(SPC.k===k)return SPC.v;const f={type:id,x,y,lv:1,down:0},r=synCompute(G.towers.concat([f])),s=r.memb.get(f);SPC={k,v:{ids:s?[...s]:[],links:r.links.filter(l=>l.a===f||l.b===f),eff:effOf(s)}};return SPC.v}
function synHint(ins){const two=SYN.filter(z=>z.m.length===2&&z.m.includes(ins));if(two.length)return'となりに'+two.map(z=>INS[z.m.find(i=>i!==ins)]+'で'+z.n).join('、');const z=SYN.find(q=>q.m.length===4&&q.m.includes(ins));return z.m.filter(i=>i!==ins).map(i=>INS[i]).join('・')+'とつなげて'+z.n}
function effLv(t){return Math.min(3,t.lv+(E(t).den||0))}
function maxHP(t){return CB[t.type].hp*HPL[t.lv-1]*(1+(E(t).hp||0))}
function aura(t){let a=0,d=0;for(const o of G.towers){if(o===t||o.type!=='momo'||o.down>0||o.mute>0||(o.st&&o.st.type!=='para'))continue;const r=CB.momo.auraR+.3*(o.lv-1);if(d2(o,t)<=r*r){a=Math.max(a,CB.momo.atkL[o.lv-1]);d=Math.max(d,CB.momo.defL[o.lv-1])}}return{a,d}}
function defOf(t){return Math.min(.7,CB[t.type].def+(t.lv-1)*.05+(E(t).def||0)+(G.towers.includes(t)?aura(t).d:0))}
const loopSec=()=>SONGS[G.si].bars*240/SONGS[G.si].bpm;
function rangeOf(t){return CB[t.type].range+[0,.25,.5][t.lv-1]+(E(t).range||0)}
function stat(t){
 const c=CB[t.type],L=t.lv,hits=STEPS[G.si][c.ins][L-1].length,e=E(t),au=G.towers.includes(t)?aura(t).a:0;
 let dmg=1.1*c.dps*(c.lvm||LVM)[L-1]*loopSec()/hits*(1+(e.atk||0))*(1+au);if(L===3&&e.den)dmg*=1.15;
 return{hits,bars:SONGS[G.si].bars,dmg,range:rangeOf(t),heal:c.heal?c.hpsL[L-1]*loopSec()/hits:0,au};
}
function upCost(t){const c=CB[t.type];return t.lv===1?Math.round(c.cost*.75):t.lv===2?Math.round(c.cost*1.25):0}

function placeTower(id,x,y){const c=CB[id];G.gold-=c.cost;const t={type:id,x,y,lv:1,mode:c.target||'first',spent:c.cost,ph:Math.random()*6,dealt:0,healed:0,imm:0,st:null,down:0,hp:c.hp,syn:[],eff:{},face:c.nat,atkT:0,joyT:.9,hitT:0,hitS:1,nk:null,say:{txt:pick(c.say),life:1.6}};G.towers.push(t);sparkle(x+.5,y+.5,c.col);sfx('place');calcSyn();return t}
function doUpgrade(t){const u=upCost(t);if(!u||G.gold<u)return false;const r=t.down>0?0:t.hp/maxHP(t);G.gold-=u;t.spent+=u;t.lv++;if(!(t.down>0))t.hp=r*maxHP(t);t.nk=null;t.joyT=.9;t.say={txt:t.lv===3?'MAX！':'レベルアップ！',life:1.4};sparkle(t.x+.5,t.y+.3,'#ffd23f');sfx('up');return true}
function sellTower(t){const v=Math.floor(t.spent*.7);G.gold+=v;G.towers=G.towers.filter(o=>o!==t);addText(t.x+.5,t.y,'+'+v,'#ffd23f');burst(t.x+.5,t.y+.4,'#ffffff',8);sfx('sell');calcSyn()}

function waveGroups(n){
 const S=G.S,g=[['slime',5+Math.floor(n*1.1),.72]];
 if(n%2===0)g.push(['bat',3+Math.floor(n*.6),.42]);
 if(n>=3&&n%3===0)g.push(['ghost',2+Math.floor(n/3),.85]);
 if(n>=5&&n%2===1)g.push(['golem',1+Math.floor((n-3)/4),1.5]);
 const X=S.ext||{};
 if(X.bigslime&&n>=X.bigslime&&(n-X.bigslime)%3===0)g.push(['bigslime',1+Math.floor((n-X.bigslime)/6),1.7]);
 if(X.jelly&&n>=X.jelly&&(n-X.jelly)%3===0)g.push(['jelly',2+Math.floor((n-X.jelly)/5),.75]);
 if(X.muton&&n>=X.muton&&(n-X.muton)%4===0)g.push(['muton',1+Math.floor((n-X.muton)/8),2]);
 const fin=n===S.waves,mid=n===S.mid,end=n>S.waves&&n%5===0;
 if(fin||mid||end)g.push(['boss',end?1+Math.floor((n-S.waves)/10):1,4,mid?.55:1]);
 return g;
}
function makeWave(n){
 const S=G.S,out=[];let t=G.time+.8;
 const hb=TUNE.bs?TUNE.bs[G.si]:S.b,hpm=S.d*TUNE.k*(1+TUNE.a*(n-1)+hb*(n-1)*(n-1));
 const np=G.M.paths.length;let q=n;for(const[type,cnt,gap,hm]of waveGroups(n)){for(let i=0;i<cnt;i++){out.push({t,type,hpm:hpm*(hm||1),pi:(q++)%np});t+=gap*(np>1?.85:1)}t+=1.4}
 return out;
}
const waveOn=()=>!!G&&(G.spawns.length>0||G.enemies.length>0);
function callWave(){
 if(!G||G.over||G.paused||waveOn())return;
 if(!G.endless&&G.wave>=G.total)return;
 G.wave++;G.spawns.push(...makeWave(G.wave));
 const boss=G.spawns.some(s=>s.type==='boss');toast(`WAVE ${G.wave} スタート！${boss?' ボスが来るよ！':''}`);sfx('wave');updateUI(true);
}
for(const k in PIX2)SE[k]=PIX2[k].frames.map(f=>[0,1,2].map(m=>makeSpr(f,PIX2[k].pal,m)));
const EIMG={};for(const k in SE)EIMG[k]=SE[k][0][0].toDataURL();
function spawnEnemy(type,hpm,dist,pi=0){const b=EN[type],p=posAt(dist,pi);const e={type,pi,len:G.M.paths[pi].len,hp:b.hp*hpm,max:b.hp*hpm,hpm,spd:b.spd*(.95+Math.random()*.1),armor:b.armor,gold:b.gold+Math.floor(G.wave/6),dist,x:p.x,y:p.y,ph:Math.random()*6,alive:true,flash:0,slowT:0,slowF:0,freezeT:0,confT:0,wkT:0,wk:0,atkA:0,atkDir:1,dm:G.S.ed*(1+.07*(Math.max(1,G.wave)-1)),acd:b.atk?b.atk.cd*(.4+Math.random()*.6):0,sh:b.shield||0,shR:0,id:++G.eid};G.enemies.push(e);if(!SAVE.seen[type]){SAVE.seen[type]=1;persist();if(b.tip){toast(`はじめての敵：${b.name}！ ${b.tip}`,3400);sfx('newe')}}if(b.boss){toast('やみのキングがあらわれた！');sfx('boom');G.shake=.4}return e}
function loseLife(n){G.lives-=n;G.hurt=.5;G.shake=.35;sfx('hurt');const p=$('pLife');p.classList.remove('hit');void p.offsetWidth;p.classList.add('hit');if(G.lives<=0){G.lives=0;endGame(false)}}
function hurt(e,dmg,src){if(!e.alive)return;if(e.sh>0){e.sh--;e.flash=.05;sfx('shield');if(e.sh<=0){e.shR=EN[e.type].shT;sfx('shbreak');burst(e.x,e.y-.25,'#bfefff',9,2);if(G.texts.length<20)addText(e.x,e.y-.6,'バリアわれた！','#bfefff')}return}let d=dmg;const cr=src&&E(src).crit;if(cr&&Math.random()<cr){d*=2;if(G.texts.length<20)addText(e.x,e.y-.6,'会心','#e3d2ff')}
 const a=e.wkT>0?d*(1+e.wk):Math.max(d*.25,d-e.armor);e.hp-=a;e.flash=.07;if(src)src.dealt+=a;if(e.hp<=0)kill(e,src)}
function kill(e,src){e.alive=false;let g=e.gold;if(src&&src.type==='wakaba')g*=1.5;g=Math.round(g);G.gold+=g;G.kills++;addText(e.x,e.y-.4,'+'+g,'#ffd23f');burst(e.x,e.y-.15,EN[e.type].col,EN[e.type].boss?30:9);sfx('coin');
 if(EN[e.type].split){for(let i=0;i<EN[e.type].split;i++)spawnEnemy('slime',e.hpm*.45,Math.max(0,e.dist-.22*i),e.pi);sfx('split')}
 if(e.type==='boss'){for(let i=0;i<4;i++)spawnEnemy('slime',e.hpm*1.2,Math.max(0,e.dist-.25*i),e.pi);ring(e.x,e.y,1.4,'#c8a2ff',.6);G.shake=.5;sfx('boom')}}
function applySlow(e,f,t,frz){f*=1-(EN[e.type].slowRes||0);if(f>=e.slowF||e.slowT<=0)e.slowF=f;e.slowT=Math.max(e.slowT,t);if(frz&&!EN[e.type].boss&&Math.random()<frz){e.freezeT=.8;ring(e.x,e.y,.4,'#bfeaff',.3)}}
function findTarget(t,range,ex){let best=null,bv=-Infinity;const cx=t.x+.5,cy=t.y+.5,r2=range*range;for(const e of G.enemies){if(!e.alive||e===ex)continue;const dx=e.x-cx,dy=e.y-cy,q=dx*dx+dy*dy;if(q>r2)continue;const v=t.mode==='first'?e.dist-e.len:t.mode==='strong'?e.hp:-q;if(v>bv){bv=v;best=e}}return best}
function origin(t){return{x:t.x+.5+t.face*.22,y:t.y+.15}}
function addShot(kind,o,tg,dmg,src){const s={kind,x:o.x,y:o.y,tg,tx:tg.x,ty:tg.y,dmg,src,spd:{star:10,ice:8,orb:7,water:8,moon:8,riff:9}[kind],done:false,rot:Math.random()*6};G.shots.push(s);return s}
function leadPos(tg,fl){const m=tg.freezeT>0?0:tg.slowT>0?1-tg.slowF:1;return posAt(Math.min(tg.len,Math.max(0,tg.dist+tg.spd*m*fl)),tg.pi)}
function fire(t,tg,st){
 const o=origin(t),c=CB[t.type],sm=1+(E(t).status||0);
 switch(t.type){
  case'kohaku':{addShot('star',o,tg,st.dmg,t);if(t.lv===3){const t2=findTarget(t,st.range,tg);if(t2)addShot('star',o,t2,st.dmg,t)}break}
  case'yuki':{const s=addShot('ice',o,tg,st.dmg,t);s.slow=Math.min(.8,(c.slow+[0,.07,.14][t.lv-1])*sm);s.slowT=c.slowT*sm;s.frz=t.lv===3?c.frz*sm:0;break}
  case'shizuku':{const s=addShot('water',o,tg,st.dmg,t);s.kb=c.kbL[t.lv-1]*sm;break}
  case'momo':{const fl=.5,p=leadPos(tg,fl);G.shots.push({kind:'heart',x:o.x,y:o.y,sx:o.x,sy:o.y,ex:p.x,ey:p.y,t:0,T:fl,dmg:st.dmg,rad:.55,src:t,done:false});break}
  case'akane':{const r=c.splash+[0,.1,.25][t.lv-1];for(const e of G.enemies)if(e.alive&&(e.x-tg.x)**2+(e.y-tg.y)**2<=r*r)hurt(e,st.dmg,t);G.slashes.push({x:tg.x,y:tg.y-.2,r,life:.24,max:.24,dir:t.face});hitSfx('slash');burst(tg.x,tg.y-.2,'#ff6a7e',6,2.2);break}
  case'tsuki':{const s=addShot('moon',o,tg,st.dmg,t);s.wk=c.wkL[t.lv-1];s.wkT=c.wkT*sm;break}
  case'yoru':{let d=st.dmg,crit=false;if(t.lv===3&&Math.random()<c.critP){d*=c.critM;crit=true}const s=addShot('orb',o,tg,d,t);s.crit=crit;break}
  case'chloe':{const s=addShot('riff',o,tg,st.dmg,t);s.conf=Math.min(.9,c.confL[t.lv-1]*sm);break}
  case'wakaba':{const n=c.chain+(t.lv===3?2:0),hit=[tg];let cur=tg;for(let i=1;i<n;i++){let nb=null,nd=1.8*1.8;for(const e of G.enemies){if(!e.alive||hit.includes(e))continue;const q=(e.x-cur.x)**2+(e.y-cur.y)**2;if(q<nd){nd=q;nb=e}}if(!nb)break;hit.push(nb);cur=nb}
   const pts=[[o.x,o.y]];hit.forEach(e=>pts.push([e.x,e.y-.2]));hit.forEach((e,i)=>{burst(e.x,e.y-.2,'#7dff9b',3,1.5);hurt(e,st.dmg*Math.pow(.8,i),t)});
   G.bolts.push({pts:jag(pts),life:.22,max:.22});hitSfx('bolt');break}
 }
}
function healNote(t,st){
 const c=CB.hikari,r=rangeOf(t);let best=null,bf=1;
 for(const o of G.towers){if(o.down>0||d2(o,t)>r*r)continue;const f=o.hp/maxHP(o);if(f<bf-.001){bf=f;best=o}}
 let did=false;
 if(best&&bf<.999){const amt=Math.min(maxHP(best)-best.hp,st.heal);best.hp+=amt;t.healed+=amt;did=true;ring(best.x+.5,best.y+.75,.42,'#9dffb5',.4);for(let i=0;i<4&&G.fx.length<450;i++)G.fx.push({x:best.x+.3+Math.random()*.4,y:best.y+.4+Math.random()*.3,vx:0,vy:-1,g:0,life:.6,max:.6,col:i%2?'#9dffb5':'#ffffff',s:.06,plus:1});if(G.texts.length<24)addText(best.x+.5,best.y-.2,'+'+Math.round(amt),'#9dffb5');sfx('heal')}
 for(const o of G.towers){if(!o.st||o.down>0||d2(o,t)>r*r)continue;if(Math.random()<c.cureP){o.st=null;o.imm=2.5;o.say={txt:'なおった！',life:.9};sparkle(o.x+.5,o.y+.2,'#c9a8ff');did=true;break}}
 if(did){t.atkT=.24;t.face=best&&best.x<t.x?-1:1}
}
function noteAct(t){const c=CB[t.type],st=stat(t);if(c.heal){healNote(t,st);return}const tg=findTarget(t,st.range);if(!tg)return;t.face=tg.x<t.x+.5?-1:1;t.atkT=.24;fire(t,tg,st)}
function nextStep(steps,b){const L=SONGS[G.si].L,k0=Math.ceil(b*SPB-1e-6),base=Math.floor(k0/L)*L;for(const s of steps)if(base+s>=k0)return base+s;return base+L+steps[0]}
function jag(p){const out=[p[0]];for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;for(let k=1;k<4;k++){const f=k/4,j=(Math.random()-.5)*.28;out.push([a[0]+dx*f+nx*j,a[1]+dy*f+ny*j])}out.push(b)}return out}
function burst(x,y,col,n,spd=2.2){for(let i=0;i<n&&G.fx.length<450;i++){const a=Math.random()*6.283,v=spd*(.4+Math.random()*.8);G.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,g:5,life:.45+Math.random()*.3,max:.75,col,s:.05+Math.random()*.05})}}
function sparkle(x,y,col){ring(x,y+.35,.6,col,.45);for(let i=0;i<10&&G.fx.length<450;i++)G.fx.push({x:x+(Math.random()-.5)*.8,y:y+Math.random()*.4,vx:0,vy:-1.2-Math.random(),g:0,life:.6+Math.random()*.3,max:.9,col:i%2?col:'#ffffff',s:.06})}
function ring(x,y,r,col,life){G.fx.push({ring:1,x,y,r,col,life,max:life})}
function addText(x,y,txt,col){if(G.texts.length<40)G.texts.push({x,y,txt,col,life:.9})}

function enemyAttack(e,tw){const a=EN[e.type].atk,dmg=a.dmg*e.dm;e.atkA=.35;e.atkDir=Math.sign(tw.x+.5-e.x)||1;
 if(a.kind==='bump'){hitTower(tw,null,0,e.x,dmg);burst(tw.x+.5,tw.y+.55,'#8de3b5',4,1.6);sfx('bump');return}
 if(a.kind==='shock'){G.swaves.push({x:e.x,y:e.y,r:0,max:a.range,hit:new Set(),st:a.st,dur:a.dur,dmg});G.shake=Math.max(G.shake,.25);sfx('boom');return}
 const s={k:a.kind,x:e.x,y:e.y-.25,ox:e.x,tw,st:a.st,dur:a.dur,dmg,spd:a.kind==='sonic'?5:a.kind==='bubble'?2.2:2.4,t:0,ph:Math.random()*6};
 if(a.kind==='rock'){s.sx=e.x;s.sy=e.y-.3;s.T=.6;s.gx=s.sx;s.gy=s.sy}
 G.eshots.push(s);sfx(a.kind==='sonic'?'screech':a.kind==='mist'?'boo':'toss')}
const OUCH=['いたっ','きゃっ','うぅ…','わわっ'],STSAY={stun:['きゅう〜','いたた…'],sleep:['ふわぁ…','すや…'],para:['びびっ！','しびれる〜']};
function hitTower(t,type,dur,srcX,dmg){
 if(!G.towers.includes(t)||t.down>0)return;
 if(dmg){t.hp-=dmg*(1-defOf(t));t.hitT=.28;t.hitS=srcX<t.x+.5?1:-1;if(t.hp<=0){downTower(t);return}}
 sfx('thud');
 if(!type){if(Math.random()<.15&&!t.say)t.say={txt:pick(OUCH),life:.8};return}
 if(t.st&&t.st.type===type){t.st.time=Math.max(t.st.time,dur*.6);return}
 if(t.imm>0||t.st){if(Math.random()<.3)t.say={txt:pick(OUCH),life:.9};return}
 t.st={type,time:dur,t0:G.time};if(type!=='para')t.nk=null;
 t.say={txt:pick(STSAY[type]),life:1.1};sfx(type==='sleep'?'zzz':type==='stun'?'stun':'bzz');
 if(type==='sleep'&&!G.wakeHint){G.wakeHint=1;toast('ねむったキャラはタップで起こせるよ！',2600)}
}
function downTower(t){t.revMul=1/(1-(E(t).revive||0));t.hp=0;t.st=null;t.down=DOWN_T;t.nk=null;t.say={txt:pick(['うぅ…','やられた〜','きゅう…']),life:1.4};burst(t.x+.5,t.y+.4,'#ffffff',10,2);sfx('down');calcSyn();if(!G.downHint){G.downHint=1;toast('HPが0でダウン。しばらくすると復活するよ（ヒカリがいると早い）',3000)}}
function reviveTower(t){t.down=0;t.hp=maxHP(t)*.5;t.imm=2;t.joyT=.8;t.nk=null;t.say={txt:'ふっかつ！',life:1};sparkle(t.x+.5,t.y+.3,'#9dffb5');sfx('revive');calcSyn()}
function wakeUp(t){t.st=null;t.imm=2.2;t.nk=null;t.joyT=.5;t.say={txt:'はっ！',life:.9};sparkle(t.x+.5,t.y+.3,'#ffffff');sfx('wake')}

function update(dt){
 G.time+=dt;const pb=G.beat;G.beat+=dt*G.S.bpm/60;const beatX=Math.floor(G.beat)>Math.floor(pb);
 while(G.spawns.length&&G.spawns[0].t<=G.time){const s=G.spawns.shift();spawnEnemy(s.type,s.hpm,0,s.pi||0)}
 for(const e of G.enemies){
  if(!e.alive)continue;if(e.flash>0)e.flash-=dt;
  let m=1;if(e.freezeT>0){e.freezeT-=dt;m=0}else if(e.slowT>0){e.slowT-=dt;m=1-e.slowF;if(e.slowT<=0)e.slowF=0}
  if(e.wkT>0)e.wkT-=dt;
  if(e.confT>0){e.confT-=dt;if(m>0)m=-.7*m}
  const bph=G.beat-Math.floor(G.beat),hop=(EN[e.type].fly||EN[e.type].ghost||EN[e.type].float)?1:2*Math.sin(Math.PI*bph)**2;
  e.dist=Math.max(0,e.dist+e.spd*m*hop*dt);if(e.dist/e.len>(G.maxProg||0))G.maxProg=e.dist/e.len;
  if(e.dist>=e.len){e.alive=false;loseLife(EN[e.type].lives||1);if(G.over)return;continue}
  const p=posAt(e.dist,e.pi);e.x=p.x;e.y=p.y;
  if(e.atkA>0)e.atkA-=dt;
  const ak=EN[e.type].atk;
  if(ak&&m!==0&&G.towers.length){e.acd-=dt;if(e.acd<=0&&beatX){let best=null,bd=ak.range*ak.range;for(const t of G.towers){if(t.down>0)continue;const q=(t.x+.5-e.x)**2+(t.y+.5-e.y)**2;if(q<bd){bd=q;best=t}}if(best){enemyAttack(e,best);e.acd=ak.cd*(.85+Math.random()*.3)}else e.acd=.35}}
 }
 for(const t of G.towers)if(t.mute>0)t.mute-=dt;
 for(const e of G.enemies){const b=EN[e.type];if(!e.alive)continue;
  if(b.shield&&e.sh<=0){e.shR-=dt;if(e.shR<=0){e.sh=b.shield;ring(e.x,e.y-.2,.45,'#bfefff',.35)}}
  if(b.muteR){for(const t of G.towers){if(t.down>0)continue;if((t.x+.5-e.x)**2+(t.y+.5-e.y)**2<=b.muteR*b.muteR){if(!(t.mute>0)){if(!t.st)t.say={txt:'♪…？',life:.9};sfx('mute');if(!G.muteHint){G.muteHint=1;toast('ミュートンの近くの子は音が消えて、攻撃できない！遠くからたおそう',3000)}}t.mute=.25}}}}
 for(const t of G.towers){
  if(t.say){t.say.life-=dt;if(t.say.life<=0)t.say=null}
  if(t.atkT>0)t.atkT-=dt;if(t.joyT>0)t.joyT-=dt;if(t.hitT>0)t.hitT-=dt;if(t.imm>0)t.imm-=dt;
  if(t.down>0){let r=t.revMul||1;for(const o of G.towers)if(o.type==='hikari'&&o!==t&&!(o.down>0)&&!(o.mute>0)&&d2(o,t)<=rangeOf(o)**2){r*=2;break}t.down-=dt*r;if(t.down<=0)reviveTower(t);continue}
  if(E(t).regen)t.hp=Math.min(maxHP(t),t.hp+maxHP(t)*E(t).regen*dt);
  if(t.st){t.st.time-=dt;if(t.st.time<=0){t.st=null;t.imm=3;t.nk=null}}
  const sk=t.st&&t.st.type;
  if(sk==='stun'||sk==='sleep'||t.mute>0){t.nk=null;continue}
  const steps=STEPS[G.si][CB[t.type].ins][effLv(t)-1];
  if(t.nk==null)t.nk=nextStep(steps,G.beat);
  if(G.beat*SPB>=t.nk){const k=t.nk;t.nk=nextStep(steps,G.beat+1e-4);if(sk==='para'&&(k>>2)%2)continue;if(G.beat*SPB-k<1)noteAct(t)}
 }
 for(const s of G.eshots){
  const tw=s.tw;if(!G.towers.includes(tw)||tw.down>0){s.done=true;continue}
  const tx=tw.x+.5,ty=tw.y+.35;s.t+=dt;
  if(s.k==='rock'){const p=Math.min(1,s.t/s.T);s.gx=s.sx+(tx-s.sx)*p;s.gy=s.sy+(ty-s.sy)*p;s.x=s.gx;s.y=s.gy-Math.sin(p*Math.PI)*.9;if(p>=1){s.done=true;burst(tx,ty,'#a89f91',8,2);hitTower(tw,s.st,s.dur,s.sx,s.dmg)}continue}
  const dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy),sp=s.spd*dt;
  if(d<=sp+.08){s.done=true;hitTower(tw,s.st,s.dur,s.ox,s.dmg)}else{s.x+=dx/d*sp;s.y+=dy/d*sp+(s.k==='mist'?Math.sin(s.t*8+s.ph)*.015:0)}
 }
 G.eshots=G.eshots.filter(s=>!s.done);
 for(const w of G.swaves){w.r+=4.5*dt;for(const t of G.towers){if(w.hit.has(t))continue;const d=Math.hypot(t.x+.5-w.x,t.y+.5-w.y);if(d<=w.r&&d<=w.max){w.hit.add(t);hitTower(t,w.st,w.dur,w.x,w.dmg)}}}
 G.swaves=G.swaves.filter(w=>w.r<w.max+.3);
 for(const s of G.shots){
  if(s.kind==='heart'){s.t+=dt;const p=Math.min(1,s.t/s.T);s.x=s.sx+(s.ex-s.sx)*p;s.y=s.sy+(s.ey-s.sy)*p-Math.sin(p*Math.PI)*1.1;
   if(p>=1){s.done=true;hitSfx('heart');for(const e of G.enemies)if(e.alive&&(e.x-s.ex)**2+(e.y-s.ey)**2<=s.rad*s.rad)hurt(e,s.dmg,s.src);ring(s.ex,s.ey,s.rad,'#ff7aa8',.3);burst(s.ex,s.ey-.1,'#ff9ac1',6,2.2)}continue}
  if(s.tg.alive){s.tx=s.tg.x;s.ty=s.tg.y-.18}
  const dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy),step=s.spd*dt;s.rot+=dt*12;
  if(d<=step+.06){s.done=true;const e=s.tg;
   if(e.alive){const blk=e.sh>0;hurt(e,s.dmg,s.src);hitSfx(s.kind);
    if(blk)burst(s.tx,s.ty,'#bfefff',3,1.2);
    else if(s.kind==='ice'){if(e.alive)applySlow(e,s.slow,s.slowT,s.frz);burst(s.tx,s.ty,'#bfeaff',4,1.4)}
    else if(s.kind==='water'){if(e.alive){e.dist=Math.max(0,e.dist-s.kb*(EN[e.type].boss?.2:1));const q=posAt(e.dist,e.pi);e.x=q.x;e.y=q.y}burst(s.tx,s.ty,'#8fe9ff',6,1.8)}
    else if(s.kind==='riff'){if(e.alive&&!EN[e.type].boss&&Math.random()<s.conf){e.confT=1.4;addText(e.x,e.y-.5,'こんらん','#7ff0f5')}burst(s.tx,s.ty,'#3fe0e8',4,1.6)}
    else if(s.kind==='moon'){if(e.alive){if(!(e.wkT>0)&&G.texts.length<20)addText(e.x,e.y-.5,'よわよわ','#d9c4ff');e.wk=Math.max(e.wkT>0?e.wk:0,s.wk);e.wkT=Math.max(e.wkT,s.wkT)}burst(s.tx,s.ty,'#b9a6ff',5,1.6)}
    else if(s.kind==='orb'){ring(s.tx,s.ty+.15,s.crit?.6:.35,'#a77bff',.3);burst(s.tx,s.ty,'#c8a2ff',s.crit?12:5,1.8);if(s.crit)addText(s.tx,s.ty-.5,'会心！','#e3d2ff')}
    else burst(s.tx,s.ty,'#fff2a0',3,1.4)}
  }else{s.x+=dx/d*step;s.y+=dy/d*step;if(s.kind==='orb'&&Math.random()<.5&&G.fx.length<450)G.fx.push({x:s.x,y:s.y,vx:0,vy:0,g:0,life:.25,max:.25,col:'#8a5cf0',s:.07})}
 }
 G.shots=G.shots.filter(s=>!s.done);G.enemies=G.enemies.filter(e=>e.alive);
 for(const p of G.fx){p.life-=dt;if(!p.ring){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt}}
 G.fx=G.fx.filter(p=>p.life>0);
 for(const t of G.texts){t.life-=dt;t.y-=.8*dt}G.texts=G.texts.filter(t=>t.life>0);
 for(const b of G.bolts)b.life-=dt;G.bolts=G.bolts.filter(b=>b.life>0);
 for(const s of G.slashes)s.life-=dt;G.slashes=G.slashes.filter(s=>s.life>0);
 if(!waveOn()&&G.paid<G.wave){
  let bonus=0;for(let k=G.paid+1;k<=G.wave;k++)bonus+=10+2*k;G.paid=G.wave;G.gold+=bonus;
  for(const t of G.towers){t.down=0;t.st=null;t.hp=maxHP(t);t.joyT=1.1;t.nk=null}calcSyn(true);
  if(!G.endless&&G.wave>=G.total){endGame(true);return}
  toast(`WAVE ${G.wave} クリア！ ボーナス +${bonus}（みんな全回復）`,2400);
 }
}
function endGame(won){
 G.over=true;G.won=won;G.sel=null;G.selType=null;syncDock();
 const k=String(G.si);let html='',title,stars='',msg;
 if(G.endless){const best=Math.max(SAVE.endless[k]||0,G.wave-1);SAVE.endless[k]=best;persist();title='エンドレスおしまい';msg=`WAVE ${G.wave-1} まで守りきったよ（最高 ${best}）`;sfx('lose')}
 else if(won){const st=G.lives>=18?3:G.lives>=10?2:1,first=!(SAVE.stars[k]>0);SAVE.stars[k]=Math.max(SAVE.stars[k]||0,st);persist();if(first&&G.si<STAGES.length-1){html+=`<p class="unl">ステージ${G.si+2}「${STAGES[G.si+1].name}」が遊べるようになったよ！</p>`;setTimeout(()=>sfx('unlock'),1300)}title='ステージクリア！';stars='★'.repeat(st)+'<i>'+'★'.repeat(3-st)+'</i>';msg=`ライフ ${G.lives} ・ たおした敵 ${G.kills}`;sfx('win');
  if(G.si<STAGES.length-1)html+=`<button class="btn" data-a="next">つぎのステージへ</button>`;html+=`<button class="btn alt" data-a="endless">このままエンドレス</button>`}
 else{title='おうちが占領されちゃった…';msg=`WAVE ${G.wave} でやられちゃった。キャラの配置やシナジーを見直してみよう`;sfx('lose')}
 html+=`<button class="btn${won&&!G.endless?' alt':''}" data-a="retry">もういちど</button><button class="btn alt" data-a="title">ステージえらびへ</button>`;
 $('rT').textContent=title;$('rS').innerHTML=stars;$('rS').hidden=!stars;$('rM').textContent=msg;$('rB').innerHTML=html;
 setTimeout(()=>{if(G&&G.over)$('ovRes').hidden=false},won?900:900);
}
$('rB').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sfx('click');const a=b.dataset.a;
 if(a==='next')startStage(G.si+1);else if(a==='retry')startStage(G.si);else if(a==='title')showTitle();
 else if(a==='endless'){G.over=false;G.endless=true;G.total=Infinity;$('vTot').textContent='∞';$('ovRes').hidden=true;toast('エンドレス開始！どこまで守れるかな');updateUI(true)}});
