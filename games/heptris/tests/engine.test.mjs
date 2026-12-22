import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {Game,points} from '../src/engine.mjs';
import {heptrisMusic,heptrisPlayer} from '../src/music.mjs';
import {H,W,library,canonical,beamID,blank,transform,geometry,linePoints,chainFactor,holes} from '../src/shapes.mjs';
import {relics,prices,items,goal} from '../src/catalog.mjs';
function rand(seed=1){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
const game=()=>new Game('rogue',rand(34));
const mass=g=>g.grid.flat().filter(Boolean).length;
const shapeKey=ps=>ps.map(([x,y])=>x+','+y).sort().join(' ');
const row=(g,y=19,c=1)=>g.grid[y].fill(c);
const beam={size:7,id:beamID,rot:0,color:1};
test('35 hexominoes and 108 connected heptominoes, no duplicates under D4',()=>{
 for(const [size,count] of [[7,108],[6,35]]){
   const set=new Set();assert.equal(library[size].length,count);
   for(const orientations of library[size]){
     set.add(canonical(orientations[0].a));
     for(const [i,s] of orientations.entries()){
       const seen=new Set(),q=[s.a[0]];
       while(q.length){
         let [x,y]=q.pop();if(seen.has(y*W+x))continue;
         seen.add(y*W+x);q.push(...s.a.filter(([u,v])=>Math.abs(x-u)+Math.abs(y-v)===1));
       }
       assert.equal(seen.size,size);
       assert.equal(shapeKey(orientations[transform(i,'flip')].a),shapeKey(s.a.map(([x,y])=>[s.w-1-x,y])));
       assert.equal(shapeKey(orientations[transform(i,1)].a),shapeKey(s.a.map(([x,y])=>[s.h-1-y,x])));
     }
   }assert.equal(set.size,count);
 }
});
test('draw intervals, all four colors, random coverage and bias',()=>{
 const g=game();
 for(let i=0;i<108;i++)for(let c=1;c<=4;c++){
   const p=g.decode([(i+.5)/108,(c-.5)/4,0]);assert.deepEqual([p.id,p.color],[i,c]);
 }
 const counts=Array(108).fill(0),colors=[0,0,0,0];
 for(let i=0;i<108000;i++){const p=g.pull();counts[p.id]++;colors[p.color-1]++}
 assert.ok(counts.every(n=>n>800&&n<1200));assert.ok(colors.every(n=>n>26000&&n<28000));
 console.log('Shape range',Math.min(...counts),Math.max(...counts),'colors',colors);
 g.equip('bias1',4);assert.deepEqual(g.weights,[1,1,1,3]);assert.equal(g.rollColor(.501),4);
});
test('empty start, preview order and no timer for missions',()=>{
 const g=game(),before=g.snapshot(),p=g.previews[0];
 assert.equal(mass(g),0);assert.equal(g.held.length,2);assert.equal(g.itemCap,3);assert.equal(g.capacity,5);
 for(let i=0;i<200;i++)g.update(300);
 assert.deepEqual(g.snapshot(),before);
 g.place();assert.equal(g.active.id,p.id);assert.equal(mass(g),7);
 assert.equal(g.score,0);assert.equal(g.left,7);
 const s=new Game('simple',rand());assert.equal(s.speed,920);s.update(930);assert.equal(s.active.y,1);
 s.active.y=s.floor();s.update(750);assert.equal(mass(s),7);assert.equal(s.lines,0);
 s.lines=8;assert.ok(s.speed<920);assert.equal(s.buy(0),false);assert.equal(s.market.length,0);
});
test('rotate, flip and kick at the walls and floor for every piece',()=>{
 const g=game();
 for(let id=0;id<108;id++){
   g.spawn({...beam,id});g.active.y=8;const before={...g.active};
   g.rotate();g.rotate(-1);g.rotate('flip');g.rotate('flip');assert.deepEqual(g.active,before);
   for(const dir of [-1,1]){
     while(g.move(dir)){}g.active.y=g.floor();
     for(const k of [1,1,'flip',1,1,'flip']){assert.ok(g.rotate(k));assert.ok(g.fits(g.active.x,g.active.y))}
   }
 }
});
test('rows above a clear shift down intact, and all score breakpoints',()=>{
 const g=game();row(g,19);row(g,17);
 g.grid[18][2]=2;g.grid[16][4]=3;g.grid[15][4]=4;g.grid[14][9]=1; // gaps below each must survive
 g.resolve();assert.equal(g.score,3000);assert.equal(g.lines,2);assert.equal(g.coins,20);
 const cells=g.grid.flatMap((r,y)=>r.flatMap((c,x)=>c?[[x,y,c]]:[]));
 assert.deepEqual(cells,[[9,16,1],[4,17,4],[4,18,3],[2,19,2]]);
 const l=game();l.goal=1e9;for(const y of [17,18,19])l.grid[y][3]=1;l.grid[16][5]=2;l.addItem('laser');l.use(0,{x:3,y:19});assert.equal(l.grid[16][5],2);assert.equal(mass(l),1);
 for(const [i,v] of [0,1000,3000,5000,10000,20000,30000,77777].entries()){
   assert.equal(linePoints(i),v);const r=game();for(let j=1;j<=i;j++)row(r,H-j);r.resolve();assert.equal(r.score,v)
 }
 assert.deepEqual(Array.from({length:9},(_,i)=>chainFactor(i+1)),[1,1.2,1.5,2,2.5,3,5,10,15]);
});
test('two independent stock slots, third slot, and extra swap',()=>{
 const r=game();const a=r.active.id;
 assert.ok(r.hold(0));assert.equal(r.hold(1),false);r.place();assert.ok(r.hold(1));r.place();assert.ok(r.hold(0));assert.equal(r.active.id,a);
 assert.equal(r.hold(2),false);r.equip('rack');r.equip('swap');assert.equal(r.held.length,3);assert.ok(r.hold(2));
});
test('mission scoring, one of three, failure and saving',()=>{
 const r=game();r.spawn(beam);r.grid[19].fill(3);r.grid[19].fill(0,r.active.x,r.active.x+7);r.used=7;r.place();
 assert.equal(r.state,'reward');assert.equal(r.score,1000);assert.equal(r.coins,10);assert.equal(new Set(r.offers).size,3);
 const s=Game.restore(r.snapshot());assert.deepEqual(s.offers,r.offers);const [a,b]=s.offers;assert.ok(s.claim(a,2));assert.equal(s.claim(b,2),false);
 assert.equal(s.progress,0);assert.equal(s.stage,2);assert.equal(s.goal,2000);assert.equal(s.owned.length,1);assert.equal(s.refreshes,0);
 const g=game();g.used=7;g.place();assert.equal(g.state,'over');assert.equal(g.reason,'ミッション未達');
 const q=game();q.used=7;q.equip('safety');q.place();assert.equal(q.left,2);q.used=9;q.place();assert.equal(q.state,'over');
 const high=game();row(high,0);high.spawn(beam);assert.equal(high.state,'over');
 for(let i=1;i<70;i++)assert.ok(goal(i)<goal(i+1));
});
test('shop inventory, rerolls, discounts, caps and charge',()=>{
 const r=game();assert.equal(r.market.length,7);assert.equal(r.market.filter(o=>o.type==='item').length,5);
 assert.equal(r.price(0),10);assert.equal(r.buy(0),false);assert.equal(r.reroll(),false);
 r.coins=300;const inventory=JSON.stringify(r.market.map(e=>e.id));assert.ok(r.buy(1));assert.equal(r.coins,290);assert.equal(r.buy(1),false);
 assert.equal(JSON.stringify(r.market.map(e=>e.id)),inventory);assert.ok(r.market[1].sold);
 for(let i=1;i<=3;i++){const old=r.coins;assert.equal(r.refreshCost,i*5);assert.ok(r.reroll());assert.equal(r.coins,old-5*i);assert.ok(r.market.every(o=>!o.sold))}
 r.equip('sale');assert.equal(r.price(0),8);assert.equal(r.price(6),.8*prices[relics[r.market[6].id].tier]);
 while(r.bag.length<3)r.addItem('laser');assert.equal(r.buy(0),false);r.equip('bag0');assert.ok(r.buy(0));
 r.equip('refund');r.refreshes=0;const n=r.coins;r.reroll();assert.equal(r.coins,n);
});
test('nine consumables, precise targeting, invalid target keeps charges',()=>{
 assert.equal(Object.keys(items).length,9);
 const g=game();g.goal=50000;
 g.addItem('bomb');assert.equal(g.use(0,{x:1,y:19}),false);g.grid[19][1]=3;assert.ok(g.use(0,{x:1,y:19}));
 assert.equal(g.score,1000);assert.equal(g.coins,10);assert.equal(g.used,0);assert.equal(g.bag.length,0);
 g.addItem('laser');for(let j=10;j<20;j++)g.grid[j][2]=2;g.use(0,{x:2,y:12});assert.equal(mass(g),0);
 row(g);g.grid[19][5]=0;g.grid[18][5]=2;assert.deepEqual(holes(g.grid),[[5,19]]);g.addItem('cement');assert.ok(g.use(0,{x:5,y:19}));assert.equal(g.lines,2);assert.equal(mass(g),1);
 g.addItem('execute');g.grid[19][1]=g.grid[19][2]=1;
 for(const x of [5,1,2])assert.ok(g.use(0,{x,y:19}));
 assert.equal(g.bag.length,0);assert.equal(mass(g),0);
 g.addItem('doping');g.use(0);assert.equal(g.buff,4);g.addItem('bomb');g.grid[19][1]=3;g.use(0,{x:1,y:19});assert.equal(g.chain,3);assert.equal(g.score,1000+1200+2250);assert.equal(g.buff,4);
 g.place();assert.equal(g.buff,3);g.addItem('buddy');g.use(0);assert.equal(geometry(g.held[0]).w,7);
 g.addItem('paint');const color=g.active.color%4+1;g.use(0,{color});assert.equal(g.active.color,color);
 g.addItem('dice');const prev=g.serial;g.use(0);assert.equal(g.serial,prev+1);g.addItem('cell');g.use(0);assert.equal(g.limit,9);
});
test('61 relics, all obtainable, with five levels of inventory/multiplier/color',()=>{
 assert.equal(Object.keys(relics).length,61);
 for(const d of Object.values(relics)){
   const g=game();g.market[5]={type:'relic',id:d.id,sold:false};const price=prices[d.tier];g.coins=price;
   assert.ok(g.buy(5,2));assert.equal(g.coins,0);assert.ok(g.has(d.id));assert.equal(g.buy(5,2),false);
   assert.ok(!g.drawRelics(3).includes(d.id));
   if(d.id.startsWith('bag'))assert.equal(g.itemCap,3+d.n);
   if(d.id.startsWith('bias'))assert.deepEqual(g.weights,[1,d.n,1,1]);
   if(d.id.startsWith('tint')||d.id.startsWith('amp')){row(g,19,2);g.resolve();assert.equal(g.score,1000*d.n)}
 }
 const g=game();const log=new Set();for(let i=0;i<5000;i++)g.drawRelics(3).forEach(k=>log.add(k));assert.equal(log.size,61);
});
test('legendary changes, extra cells, economy, replacement and turn effects',()=>{
 const g=game();g.equip('hex');assert.ok(g.previews.every(p=>p.size===6));g.place();assert.equal(g.active.size,6);
 const b=game();b.equip('blast');row(b,18);row(b,17);b.grid[19][2]=1;b.grid[16][0]=3;b.resolve();assert.equal(b.lines,4);assert.equal(b.score,10000);
 const f=game();f.equip('patch');f.grid[18].fill(1,0,5);f.grid[19].fill(2,0,5);for(let x=1;x<4;x++)f.grid[19][x]=0;f.spawn(beam);while(f.move(1)){}f.place();assert.equal(f.lines,1);assert.equal(mass(f),5);
 const h=game();h.equip('sniper');h.grid[19][3]=h.grid[19][4]=2;assert.ok(h.use('sniper',{x:3,y:19}));assert.equal(h.use('sniper',{x:4,y:19}),false);h.place();assert.ok(!h.usedSnipe);
 const r=game();for(const id of ['mint','income','bank','bounty','extra'])assert.ok(r.equip(id));
 assert.equal(r.equip('swap'),false);assert.ok(r.equip('vault'));assert.equal(r.capacity,7);
 assert.ok(r.equip('doper'));assert.equal(r.equip('amp4',1,5),false);assert.ok(r.equip('amp4',1,0));
 r.addItem('execute');assert.equal(r.bag[0].uses,5);r.addItem('doping');r.use(1);assert.equal(r.buff,7);
 r.grid[19][2]=1;r.addItem('bomb');r.use(1,{x:2,y:19});assert.equal(r.state,'reward');assert.equal(r.coins,28);
 r.offers=['luck'];assert.ok(r.claim('luck',1,1));assert.equal(r.coins,38);assert.equal(r.bag.length,1);
});
test('all conditional score effects',()=>{
 const effects={cascade:1.5,solo:1.4,duo:1.75,trio:2,quad:3,rainbow:1.8,pair:1.6,invest:1.75,mirror:1.3,cache:1.4,wall:1.3,floor:1.5,risk:2,line:1.5,early:1.4,late:2.5,streak:1.6,reserve:1.35};
 for(const [id,m] of Object.entries(effects)){
   const data={n:1,chain:1,field:[[1,2]],marked:[0],tags:{[id]:true},coins:0,doping:false,after:blank()};
   assert.equal(points(data,[{id}]),Math.round(1000*m));
 }
});
test('random play, preview stability and conservation of cells',()=>{
 const rng=rand(771);let count=0;
 for(let i=0;i<600;i++){
   const r=new Game('simple',rng);
   for(let j=0;j<100&&r.playing;j++){
     if(rng()<.2)r.hold(rng()<.5?0:1);if(!r.playing)break;
     if(rng()<.5)r.rotate('flip');let rot=Math.floor(rng()*4);while(rot--)r.rotate();
     const x=Math.floor(rng()*(W-r.shape.w+1));while(x!==r.active.x&&r.move(Math.sign(x-r.active.x))){}
     const next=r.previews[0];assert.ok(r.fits(r.active.x,r.floor()));assert.ok(!r.fits(r.active.x,r.floor()+1));
     r.place();assert.equal(mass(r),r.drops*7-r.lines*12);if(r.playing)assert.equal(r.active.id,next.id);count++;
   }
 }
 console.log('Random placements',count)
});
test('offline bundle is self contained and parses',()=>{
 const html=readFileSync('index.html','utf8');assert.ok(html.includes('ヘプトリス'));
 assert.doesNotMatch(html,/((src|href)="(?!data:)|url\(['"]?\.\/|オクトリス|海底|OCTRIS|ヘクトリス|HECTRIS)/);
 new Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
});
test('mirror counts flips relative to the displayed piece, including stock',()=>{
 for(const rot of [0,4])for(const turns of [0,1,2]){
   const g=game();g.equip('mirror');g.spawn({...beam,rot});
   for(let i=0;i<turns;i++)g.rotate('flip');
   g.hold(0);g.swaps=0;g.hold(0);
   row(g);g.grid[19].fill(0,g.active.x,g.active.x+7);g.place();
   assert.equal(g.score,turns===1?1300:1000);
 }
});
test('a lowered piece can go back up in missions only',()=>{
 const g=game();g.move(0,1);g.move(0,1);assert.ok(g.move(0,-1));assert.equal(g.active.y,1);
 g.move(0,-1);assert.equal(g.move(0,-1),false);assert.equal(g.active.y,0);assert.equal(g.used,0);
 const o=game();o.spawn(beam);o.active.y=10;o.grid[9][o.active.x]=1;assert.equal(o.move(0,-1),false);
 const s=new Game('simple',rand());s.move(0,1);assert.equal(s.move(0,-1),false);assert.equal(s.active.y,1);
});
test('cement accepts a touch on the wall of a hole but not a reachable gap',()=>{
 const g=game();g.grid[18].fill(1,0,5);g.grid[19].fill(1,0,5);g.grid[19][2]=0;g.grid[18][8]=1;
 assert.deepEqual(g.aimCell('cement',3,19),{x:2,y:19});assert.deepEqual(g.aimCell('cement',8,19),{x:8,y:19});
 assert.deepEqual(g.aimCell('execute',3,19),{x:3,y:19});
 g.addItem('cement');assert.equal(g.use(0,{x:8,y:19}),false);assert.equal(g.bag.length,1);
 assert.ok(g.use(0,g.aimCell('cement',3,19)));assert.equal(g.grid[19][2],g.active.color);assert.equal(g.bag.length,0);
});
test('relic conditions hold for real placements',()=>{
 // Score of a one-row clear by a beam, with and without the relic.
 const play=(id,setup=()=>{},x=3,y=19)=>{
   const g=game();g.goal=1e9;g.used=4;if(id)g.equip(id,1);g.spawn({...beam});g.active.x=x;
   for(let c=0;c<W;c++)if(c<x||c>=x+7)g.grid[y][c]=1+c%4;
   if(y<19)for(let c=x;c<x+7;c+=2)g.grid[y+1][c]=1;
   setup(g);g.place();return g;
 };
 const check=(id,m,yes,no)=>{
   const a=play(id,...yes),b=play(null,...yes);assert.equal(a.score,Math.round(b.score*m),id+' on');assert.ok(b.score>0);
   if(no){const c=play(id,...no),d=play(null,...no);assert.equal(c.score,d.score,id+' off');assert.ok(d.score>0)}
 };
 const none=()=>{};
 check('wall',1.3,[none,0],[none,3]);check('floor',1.5,[none,3,19],[none,3,15]);check('risk',2,[none,3,9],[none,3,10]);
 check('line',1.5,[none]);check('solo',1.4,[none]);
 check('early',1.4,[g=>g.used=2],[g=>g.used=3]);check('late',2.5,[g=>g.used=7],[g=>g.used=6]);
 check('streak',1.6,[g=>g.streak=true],[none]);check('invest',1.75,[g=>g.coins=50],[g=>g.coins=49]);
 check('reserve',1.35,[g=>g.held=g.held.map(()=>({...beam}))],[g=>g.held[0]={...beam}]);
 check('cache',1.4,[g=>{const p=g.active;g.held[0]={...beam};g.hold(0);g.active.x=p.x}],[none]);
 check('mirror',1.3,[g=>g.rotate('flip')],[g=>{g.rotate('flip');g.rotate('flip')}]);
 check('rainbow',1.8,[none],[g=>g.grid[19].fill(1)&&g.grid[19].fill(0,3,10)]);
 check('pair',1.6,[g=>g.grid[19].fill(1)&&g.grid[19].fill(0,3,10)],[none]);
 assert.equal(play('clean').score,play(null).score+10000);
 assert.equal(play('mint').coins,11);
 const w=game();w.equip('weld');w.drops=2;w.grid[18].fill(1,0,5);w.grid[19].fill(1,0,5);w.grid[19][1]=w.grid[19][3]=0;w.spawn({...beam});w.active.x=5;assert.equal(holes(w.grid).length,2);w.place();assert.deepEqual(holes(w.grid).filter(([x])=>x<5),[]);
 const o=game();o.equip('overtime');assert.equal(o.limit,9);o.state='reward';o.offers=['luck'];o.claim('luck');assert.equal(o.limit,9);
 const s=game();s.equip('supply');s.state='reward';s.offers=['income'];s.claim('income');assert.equal(s.bag.length,1);assert.equal(s.coins,10);
 let p=0,q=0;const l=game(),n=game();l.equip('luck');for(let i=0;i<4000;i++){p+=relics[l.drawRelics(1)[0]].tier>1;q+=relics[n.drawRelics(1)[0]].tier>1}assert.ok(p/q>1.4&&p/q<1.8);
});
test('chain counts consecutive clearing placements, and items never break it',()=>{
 const clear=g=>{g.spawn({...beam});g.active.x=0;g.grid[19].fill(1);g.grid[19].fill(0,0,7);const s=g.score;assert.ok(g.place());return g.score-s};
 for(const mode of ['rogue','simple']){
   const g=new Game(mode,rand(5));g.goal=1e9;g.limit=99;
   assert.deepEqual([1,2,3,4,5,6,7,8].map(()=>clear(g)),[1000,1200,1500,2000,2500,3000,5000,10000]);
   assert.equal(g.chain,8);g.place();assert.equal(g.chain,0);assert.equal(g.maxChain,8);g.grid=blank();g.spawn(beam);assert.equal(clear(g),1000);
 }
 const g=game();g.goal=1e9;g.limit=99;g.equip('combopay');clear(g);assert.equal(g.coins,10);
 g.grid[19][3]=1;g.addItem('laser');g.use(0,{x:3,y:19});assert.equal(g.chain,1);
 g.addItem('doping');g.use(0);assert.equal(g.chain,1);g.hold(0);assert.equal(g.chain,1);g.buff=0;
 g.grid[19][3]=1;g.addItem('bomb');g.use(0,{x:3,y:19});assert.equal(g.chain,2);assert.equal(g.score,2200);assert.equal(g.coins,25);
 assert.equal(clear(g),1500);
 g.goal=1;clear(g);assert.equal(g.state,'reward');const s=Game.restore(g.snapshot(),rand());s.offers=['sale'];s.claim('sale');assert.equal(s.stage,2);assert.equal(s.chain,4);assert.equal(clear(s),2500);
 const old=game().snapshot();delete old.chain;assert.equal(Game.restore(old).chain,0);
});
test('cement pours into one closed space from the bottom, five cells or ten with the mixer',()=>{
 const setup=()=>{ // closed 4x3 room at x1-4,y17-19 and a separate hole at (8,19)
   const g=game();g.goal=1e9;for(let y=16;y<20;y++)g.grid[y].fill(1,0,6);for(let y=17;y<20;y++)g.grid[y].fill(0,1,5);
   g.grid[18].fill(1,7,10);g.grid[19][7]=g.grid[19][9]=1;g.addItem('cement');return g};
 const empty=g=>holes(g.grid).filter(([x])=>x<6).length;
 const a=setup();assert.equal(empty(a),12);assert.ok(a.use(0,{x:4,y:17}));
 assert.deepEqual([1,2,3,4].map(x=>a.grid[19][x]>0),[true,true,true,true]);assert.ok(a.grid[18][4]);
 assert.equal(empty(a),7);assert.equal(a.grid[19][8],0);assert.equal(a.used,0);assert.equal(a.bag.length,0);
 const b=setup();b.equip('mixer');b.use(0,{x:1,y:19});assert.equal(empty(b),2);assert.ok(b.grid[17][1]&&b.grid[17][2]);assert.equal(b.grid[19][8],0);
 const c=setup();c.use(0,{x:8,y:19});assert.ok(c.grid[19][8]);assert.equal(empty(c),12);
 const d=game();d.goal=1e9;row(d,19);d.grid[19].fill(0,3,7);d.grid[18].fill(2,2,8);d.addItem('cement');d.use(0,{x:3,y:19});assert.equal(d.lines,1);assert.equal(d.chain,1);
});

test('each arrangement renders its 48 bars in stereo and loops at the sample boundary',()=>{
  for(const quiet of [false,true]){
    const rate=44100,track=heptrisMusic(quiet,rate);
    assert.equal(track.bpm,quiet?100:120);
    assert.equal(track.beats,48*4);
    const beats=track.beats*4;
    let count=0,peak=0,stereo=0,left=0,right=0;
    for(let i=0;i<=beats;i++){
      const [l,r]=track.render();
      assert.equal(l.length,r.length);
      if(i===beats){
        assert.equal(count,(quiet?1152:960)*rate/10);
        assert.ok(Math.abs(l[0]-left)<.015&&Math.abs(r[0]-right)<.015,'loop pop');
      }
      let energy=0;
      for(let j=0;j<l.length;j++){
        energy+=l[j]*l[j]+r[j]*r[j];
        stereo+=Math.abs(l[j]-r[j]);
        peak=Math.max(peak,Math.abs(l[j]),Math.abs(r[j]));
      }
      assert.ok(Number.isFinite(energy)&&energy>.00001*l.length,'silent or invalid audio');
      count+=l.length;left=l.at(-1);right=r.at(-1);
      if(i%4===3)assert.equal(count,(i+1)*track.beatSize/4);
    }
    assert.ok(peak<1&&peak>.35);assert.ok(stereo/count>.01);
  }
});
test('instrument noise is repeatable and independent of the puzzle random stream',()=>{
  const a=heptrisMusic(false,48000),b=heptrisMusic(false,48000),c=heptrisMusic(true,48000);
  const first=a.render();
  assert.deepEqual(b.render(),first);
  assert.notDeepEqual(c.render()[0].slice(0,2000),first[0].slice(0,2000));
  assert.equal(first[0].length,6000);
});
function audioTestClock(){
  const events=[],noop=()=>{};
  return {
    events,state:'running',currentTime:0,sampleRate:48000,
    createGain:()=>({connect:noop,gain:{setValueAtTime:noop,linearRampToValueAtTime:noop,
      setTargetAtTime:noop,cancelScheduledValues:noop}}),
    createBuffer(channels,n,sr){
      const arrays=Array.from({length:channels},()=>new Float32Array(n));
      return {duration:n/sr,getChannelData:i=>arrays[i]};
    },
    createBufferSource(){
      return {connect:noop,disconnect:noop,start(when,offset){events.push(this);this.when=when;this.offset=offset},
        stop(when){this.stopped=when}};
    }
  };
}
test('music plays without animation frames, pauses and resumes at the same sample',()=>{
  const ctx=audioTestClock();
  let job=null;
  const clock={
    setTimeout(fn,ms){assert.equal(job,null);job={fn,at:ctx.currentTime+ms/1000};return job},
    clearTimeout(arg){assert.equal(arg,job);job=null}
  };
  function run(seconds){
    const end=ctx.currentTime+seconds;
    while(job&&job.at<=end){
      const {at,fn}=job;job=null;
      ctx.currentTime=Math.max(ctx.currentTime,at);fn();
    }
    ctx.currentTime=end;
  }
  const player=heptrisPlayer(ctx,{},false,clock);
  ctx.state='suspended';player.play();run(.5);assert.equal(ctx.events.length,0);
  ctx.state='running';run(1.38);
  ctx.currentTime+=.39; // below the look-ahead, should not drop a beat
  player.play();run(1);
  const old=ctx.events.slice();
  assert.ok(old.length>=16);
  for(let i=1;i<old.length;i++)assert.ok(Math.abs(old[i].when-old[i-1].when-.125)<1e-8);
  const here=old.findLast(s=>s.when<=ctx.currentTime),elapsed=ctx.currentTime-here.when;
  player.pause();player.pause();assert.equal(job,null);
  assert.ok(old.filter(s=>s.when>=here.when).every(s=>s.stopped<=ctx.currentTime+.04));
  run(31);player.play();
  const resumed=ctx.events[old.length];
  assert.equal(resumed.buffer,here.buffer);
  assert.ok(Math.abs(resumed.offset-elapsed)<1e-8);
  assert.ok(resumed.when>=ctx.currentTime);
  run(1);const n=ctx.events.length;
  ctx.currentTime+=5;run(.001);
  assert.equal(ctx.events.length,n+1);assert.ok(ctx.events.at(-1).when>=ctx.currentTime);
  player.pause();assert.equal(job,null);
});
