import {W,H,geometry,transform,library,beamID,blank,cloneGrid,holes,chainFactor,linePoints} from './shapes.mjs';
import {relics,items,itemIds,prices,goal} from './catalog.mjs';

export const baseRelics=5,baseItems=3;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const fullRows=board=>board.flatMap((row,y)=>row.every(Boolean)?[y]:[]);
const clone=p=>({...p});
export function points({n,chain,field,marked,tags,coins,doping,after},owned){
  const colors=marked.map(y=>new Set(field[y].filter(Boolean)));
  let base=linePoints(n),mult=chainFactor(chain);
  if(doping>0)mult*=1.5;
  const effects={
    cascade:chain>1,solo:n===1,duo:n===2,trio:n===3,quad:n>=4,
    rainbow:colors.some(set=>set.size===4),pair:colors.some(set=>set.size>0&&set.size<=2),
    invest:coins>=50,...tags
  };
  const boost={cascade:1.5,solo:1.4,duo:1.75,trio:2,quad:3,rainbow:1.8,pair:1.6,invest:1.75,
    mirror:1.3,cache:1.4,wall:1.3,floor:1.5,risk:2,line:1.5,early:1.4,late:2.5,streak:1.6,reserve:1.35};
  for(const {id,color} of owned){
    const d=relics[id];
    if(id.startsWith('amp'))mult*=d.n;
    if(id.startsWith('tint')&&colors.some(set=>set.has(color)))mult*=d.n;
    if(id==='clean'&&!after.some(row=>row.some(Boolean)))base+=10000;
    if(boost[id]&&effects[id])mult*=boost[id];
  }
  return Math.round(base*mult);
}
export class Game{
  constructor(mode='simple',rng=Math.random){
    this.rand=rng;this.mode=mode;this.state='play';this.grid=blank();
    this.score=0;this.lines=0;this.drops=0;this.maxChain=0;this.chain=0;
    this.held=[null,null];this.swaps=0;this.fromStock=false;
    this.stage=1;this.used=0;this.progress=0;this.limit=8;this.goal=goal(1);
    this.coins=0;this.owned=[];this.bag=[];this.market=[];this.refreshes=0;
    this.buff=0;this.usedSnipe=false;this.insured=false;this.streak=false;
    this.offers=[];this.frames=[];this.info='';this.serial=0;
    this.queue=Array.from({length:3},()=>this.token());
    this.beginTurn();
    if(this.rogue)this.restock();
  }
  static restore(data,rng=Math.random){
    const r=Object.assign(Object.create(Game.prototype),{chain:0},data,{rand:rng,frames:[],info:''});
    if(!r.rogue||r.grid.length!==H||r.grid.some(a=>a.length!==W)||!['play','reward'].includes(r.state))throw Error('Invalid save');
    if(!r.owned.every(o=>relics[o.id])||!r.bag.every(o=>items[o.id]))throw Error('Invalid collection');
    if(r.active&&!geometry(r.active))throw Error('Invalid shape');return r;
  }
  snapshot(){const {frames,info,rand,...state}=this;return JSON.parse(JSON.stringify(state))}
  get rogue(){return this.mode==='rogue'}
  has(id){return this.owned.some(o=>o.id===id)}
  get capacity(){return baseRelics+2*Number(this.has('vault'))}
  get itemCap(){return baseItems+this.owned.reduce((n,o)=>n+(o.id.startsWith('bag')?relics[o.id].n:0),0)}
  get left(){return this.limit-this.used}
  get level(){return 1+Math.floor(this.lines/8)}
  get speed(){return Math.max(138,920*Math.pow(.86,this.level-1))}
  get shape(){return geometry(this.active)}
  get refreshCost(){return 5*(1+this.refreshes)}
  get canHold(){return this.swaps<(this.has('swap')?2:1)}
  get playing(){return this.state==='play'&&!!this.active}
  token(){return [this.rand(),this.rand(),this.rand()]}
  get weights(){
    const weights=[1,1,1,1];
    for(const o of this.owned)if(o.id.startsWith('bias'))weights[o.color-1]*=relics[o.id].n;
    return weights;
  }
  rollColor(u=this.rand()){
    const w=this.weights;
    let v=u*w.reduce((a,b)=>a+b,0);
    for(let c=0;c<4;c++)if((v-=w[c])<0)return c+1;
    return 4;
  }
  decode([s,c,t]){
    const size=this.has('hex')?6:7;
    return {size,id:Math.floor(s*library[size].length),color:this.rollColor(c),rot:[0,2,4,6][Math.floor(t*4)]};
  }
  get previews(){return this.queue.map(q=>this.decode(q))}
  pull(){const p=this.decode(this.queue.shift());this.queue.push(this.token());return p}
  beginTurn(){this.swaps=0;this.fromStock=false;this.usedSnipe=false;this.spawn(this.pull())}
  spawn(p){
    const x=Math.floor((W-geometry(p).w)/2);
    this.active={flipped:false,...p,x,y:0};this.serial++;this.gravity=0;this.lock=0;this.resets=0;
    if(!this.fits(x,0))this.end('上が詰まりました');
  }
  end(reason){this.state='over';this.reason=reason;this.active=null}
  fits(x,y,s=this.shape){
    return x>=0&&y>=0&&x+s.w<=W&&y+s.h<=H&&s.a.every(([u,v])=>!this.grid[y+v][x+u]);
  }
  floor(){
    const {x,y}=this.active;let z=y;while(this.fits(x,z+1))z++;return z;
  }
  grounded(){return !this.fits(this.active.x,this.active.y+1)}
  delay(){if(this.grounded()&&this.resets<12){this.lock=0;this.resets++}}
  move(dx,dy=0){
    if(!this.playing||(dy<0&&!this.rogue))return false;
    const p=this.active;if(!this.fits(p.x+dx,p.y+dy))return false;
    if(!dy)this.delay();else this.lock=this.gravity=0;
    p.x+=dx;p.y+=dy;return true;
  }
  rotate(dir=1){
    if(!this.playing)return false;
    const p=this.active,r=transform(p.rot,dir),s=geometry({...p,rot:r}),old=this.shape;
    const base=library[p.size][p.id][0];
    const offset=(n,m)=>Math.floor((n-m)/2);
    const x=clamp(p.x+offset(base.w,s.w)-offset(base.w,old.w),0,W-s.w);
    const y=clamp(p.y+offset(base.h,s.h)-offset(base.h,old.h),0,H-s.h);
    for(const [dx,dy] of [[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0],[-1,-1],[1,-1],[0,-2],[0,1],[0,-3]]){
      if(!this.fits(x+dx,y+dy,s))continue;
      this.delay();if(dir==='flip')p.flipped=!p.flipped;p.rot=r;p.x=x+dx;p.y=y+dy;return true;
    }
    return false;
  }
  hold(i){
    if(!this.playing||!this.canHold||!Number.isInteger(i)||i<0||i>=this.held.length)return false;
    const prev=this.held[i],{size,id,color,rot,flipped}=this.active;
    this.held[i]={size,id,rot,color,flipped};this.swaps++;this.fromStock=!!prev;
    this.spawn(prev||this.pull());return true;
  }
  update(dt,soft=false){
    if(!this.playing||this.rogue)return false;
    if(this.grounded()){
      this.lock+=dt;if(this.lock>=Math.max(360,625-(this.level-1)*20))return this.place();
    }else{
      this.gravity+=dt;if(this.gravity>=(soft?38:this.speed))this.move(0,1);
    }
    return false;
  }
  fill(count,color,blocked=[]){
    const open=holes(this.grid).filter(([x,y])=>!blocked.some(([a,b])=>a===x&&b===y));
    const result=[];
    while(count-->0&&open.length){
      const [x,y]=open.splice(Math.floor(this.rand()*open.length),1)[0];
      this.grid[y][x]=color;result.push([x,y]);
    }
    return result;
  }
  place(){
    if(!this.playing)return false;
    const p=this.active,s=this.shape,y=this.floor();
    const cells=s.a.map(([u,v])=>[p.x+u,y+v]);
    const flags={mirror:!!p.flipped,cache:this.fromStock,wall:p.x===0||p.x+s.w===W,
      floor:y+s.h===H,risk:y<H/2,line:s.w>=5||s.h>=5,early:this.used<3,late:this.left===1,
      streak:this.streak,reserve:this.held.every(Boolean)};
    for(const [x,j] of cells)this.grid[j][x]=p.color;
    this.drops++;if(this.rogue)this.used++;
    const added=this.fillIfNeeded(p.color);
    this.frames=[{kind:'lock',board:cloneGrid(this.grid),cells:cells.concat(added),ms:88}];
    this.active=null;
    this.streak=this.resolve(flags);
    if(!this.streak)this.chain=0;
    if(this.buff>0)this.buff--;
    this.finish(true);return true;
  }
  fillIfNeeded(color){
    let count=this.has('patch')?3:0;
    if(this.has('weld')&&this.drops%3===0)count+=2;
    return count?this.fill(count,color):[];
  }
  // Rows above a cleared row move down as they are; gaps inside them stay.
  dropRows(cleared){
    const next=blank(),falls=[];let shift=0;
    for(let y=H-1;y>=0;y--){
      if(cleared.includes(y)){shift++;continue}
      next[y+shift]=this.grid[y].slice();
      this.grid[y].forEach((color,x)=>{if(color)falls.push([x,y,y+shift,color])});
    }
    const moved=falls.some(([,y,to])=>to>y);
    this.grid=next;
    if(moved)this.frames.push({kind:'fall',board:next,falls,ms:75+Math.round(39*Math.sqrt(shift))});
  }
  // Clears complete rows once. Every clear, by a piece or an item, extends the chain.
  // Only place() breaks it, when a placed piece clears nothing.
  resolve(tags={},forced=[]){
    const set=new Set([...fullRows(this.grid),...forced]);
    if(!set.size)return false;
    if(this.has('blast'))for(const y of [...set])for(const j of [y-1,y+1]){
      if(this.grid[j]?.some(Boolean))set.add(j);
    }
    const marked=[...set],n=marked.length,field=cloneGrid(this.grid);
    for(const j of marked)this.grid[j].fill(0);
    const chain=++this.chain;this.maxChain=Math.max(this.maxChain,chain);
    const score=points({n,chain,field,marked,tags,coins:this.coins,doping:this.buff,after:this.grid},this.owned);
    const coins=this.rogue?n*(10+Number(this.has('mint'))+(chain>1&&this.has('combopay')?5:0)):0;
    this.score+=score;this.coins+=coins;this.lines+=n;
    if(this.rogue)this.progress+=score;
    this.frames.push({kind:'clear',board:field,marked,n,chain,score,coins,ms:270});
    this.dropRows(marked);return true;
  }
  finish(placed){
    if(this.rogue){
      if(this.progress>=this.goal){
        if(this.has('bank'))this.coins+=Math.min(30,Math.floor(this.coins/5));
        if(this.has('bounty'))this.coins+=2*this.left;
        this.offers=this.drawRelics(3);this.state='reward';return;
      }
      if(this.left===0){
        if(this.has('safety')&&!this.insured){this.insured=true;this.limit+=2;this.info='緊急延長 ＋2手'}
        else{this.end('ミッション未達');return}
      }
    }
    if(placed)this.beginTurn();
    else this.reposition();
  }
  reposition(){
    const p=this.active;if(!p)return;
    if(!this.fits(p.x,p.y)){
      let y=p.y;while(y>0&&!this.fits(p.x,y))y--;
      if(!this.fits(p.x,y))this.end('上が詰まりました');else p.y=y;
    }
  }
  drawRelics(count){
    const all=Object.values(relics).filter(d=>!this.has(d.id));
    const result=[];
    for(let i=0;i<count;i++){
      const tiers=[48,29,14,7,2].map((weight,k)=>all.some(d=>d.tier===k)?weight*(this.has('luck')&&k>=2?2:1):0);
      let t=this.rand()*tiers.reduce((a,b)=>a+b,0);
      const tier=tiers.findIndex(w=>(t-=w)<0);
      const subset=all.filter(d=>d.tier===tier);
      const d=subset[Math.floor(this.rand()*subset.length)];result.push(d.id);all.splice(all.indexOf(d),1);
    }
    return result;
  }
  restock(){
    const group=itemIds.slice();this.market=[];
    for(let i=0;i<5;i++){
      const id=group.splice(Math.floor(this.rand()*group.length),1)[0];
      this.market.push({id,type:'item',sold:false});
    }
    for(const id of this.drawRelics(2))this.market.push({id,type:'relic',sold:false});
  }
  reroll(){
    if(!this.rogue||!this.playing||this.coins<this.refreshCost)return false;
    this.coins-=this.refreshCost;
    if(this.refreshes===0&&this.has('refund'))this.coins+=5;
    this.refreshes++;this.restock();return true;
  }
  price(i){
    const offer=this.market[i];if(!offer)return Infinity;
    const base=offer.type==='item'?10:prices[relics[offer.id].tier];
    return Math.round(base*(this.has('sale') ? .8 : 1));
  }
  addItem(id){
    if(this.bag.length>=this.itemCap||!items[id])return false;
    this.bag.push({id,uses:id==='execute'?(this.has('extra')?5:3):1});return true;
  }
  needReplace(id){return this.owned.length>=this.capacity&&id!=='vault'}
  canReplace(index,id){
    const prev=this.owned[index];if(!prev)return false;
    if(prev.id==='vault'&&this.owned.length>baseRelics)return false;
    if(prev.id==='rack'&&this.held.at(-1))return false;
    if(prev.id.startsWith('bag')&&this.bag.length>this.itemCap-relics[prev.id].n+(id.startsWith('bag')?relics[id].n:0))return false;
    return true;
  }
  equip(id,color,replace=-1){
    const data=relics[id];if(!data||this.has(id)||!this.rogue)return false;
    if(data.choose&&![1,2,3,4].includes(color))return false;
    if(this.needReplace(id)){
      if(!this.canReplace(replace,id))return false;
      const old=this.owned.splice(replace,1)[0];
      if(old.id==='rack')this.held.pop();
      if(old.id==='overtime'&&this.left>1)this.limit--;
    }
    this.owned.push({id,color:data.choose?color:null});
    if(id==='rack')this.held.push(null);
    if(id==='overtime')this.limit++;
    return true;
  }
  buy(index,color,replace){
    const offer=this.market[index],price=this.price(index);
    if(!this.rogue||!this.playing||!offer||offer.sold||price>this.coins)return false;
    const ok=offer.type==='item'?this.addItem(offer.id):this.equip(offer.id,color,replace);
    if(!ok)return false;
    this.coins-=price;offer.sold=true;return true;
  }
  claim(id,color,replace){
    if(this.state!=='reward'||!this.offers.includes(id)||!this.equip(id,color,replace))return false;
    this.stage++;this.goal=goal(this.stage);this.progress=0;this.used=0;this.limit=8+Number(this.has('overtime'));
    this.insured=false;this.refreshes=0;this.offers=[];this.state='play';this.streak=false;
    if(this.has('income'))this.coins+=10;
    if(this.has('supply'))this.addItem(itemIds[Math.floor(this.rand()*itemIds.length)]);
    this.restock();if(!this.active)this.beginTurn();else this.reposition();
    return true;
  }
  validTarget(id,x,y){
    if(!Number.isInteger(x)||!Number.isInteger(y)||y<0||y>=H||x<0||x>=W)return false;
    if(id==='bomb')return this.grid[y].some(Boolean);
    if(id==='laser')return this.grid.some(row=>row[x]);
    if(id==='cement')return holes(this.grid).some(([a,b])=>a===x&&b===y);
    return !!this.grid[y][x];
  }
  // A touch that lands on the wall around a closed hole means the nearest hole.
  // Reachable empty cells are never redirected, so no charge is spent by surprise.
  aimCell(id,x,y){
    if(id!=='cement'||!this.grid[y]?.[x])return {x,y};
    const near=holes(this.grid).map(([a,b])=>({x:a,y:b,d:Math.hypot(a-x,b-y)})).filter(c=>c.d<1.5).sort((a,b)=>a.d-b.d)[0];
    return near?{x:near.x,y:near.y}:{x,y};
  }
  get cementSize(){return this.has('mixer')?10:5}
  // The closed space around a cell, filled from its lowest row, nearest the touch first.
  cementCells(x,y){
    const closed=new Set(holes(this.grid).map(([a,b])=>b*W+a)),q=[];
    const visit=(a,b)=>{if(a>=0&&a<W&&closed.delete(b*W+a))q.push([a,b])};
    visit(x,y);
    for(let n=0;n<q.length;n++){const [a,b]=q[n];visit(a+1,b);visit(a-1,b);visit(a,b+1);visit(a,b-1)}
    return q.sort((p,r)=>r[1]-p[1]||Math.abs(p[0]-x)-Math.abs(r[0]-x)||p[0]-r[0]).slice(0,this.cementSize);
  }
  use(index,arg={}){
    if(!this.rogue||!this.playing)return false;
    const special=index==='sniper',it=this.bag[index];
    if(special?(!this.has('sniper')||this.usedSnipe):!it)return false;
    const id=special?'sniper':it.id,{x,y,color}=arg;
    const targeting=special||['bomb','laser','cement','execute'].includes(id);
    if(targeting&&!this.validTarget(id,x,y))return false;
    if(id==='buddy'&&!this.held.includes(null))return false;
    if(id==='paint'&&(![1,2,3,4].includes(color)||this.active.color===color))return false;
    const old=targeting?cloneGrid(this.grid):null;
    this.frames=[];
    if(special)this.usedSnipe=true;
    else if(--it.uses===0)this.bag.splice(index,1);
    if(id==='cell')this.limit++;
    if(id==='doping')this.buff+=this.has('doper')?7:4;
    if(id==='buddy')this.held[this.held.indexOf(null)]={size:7,id:beamID,color:this.rollColor(),rot:0};
    if(id==='paint')this.active.color=color;
    if(id==='dice'){this.spawn(this.decode(this.token()));this.fromStock=false}
    if(targeting){
      if(id!=='bomb'){
        const cells=[];
        if(id==='laser'){
          for(let j=0;j<H;j++)if(this.grid[j][x]){cells.push([x,j]);this.grid[j][x]=0}
        }else if(id==='cement'){
          for(const [a,b] of this.cementCells(x,y)){this.grid[b][a]=this.active.color;cells.push([a,b])}
        }else{this.grid[y][x]=0;cells.push([x,y])}
        this.frames.push({kind:'tool',board:id==='cement'?cloneGrid(this.grid):old,cells,ms:146});
      }
      this.resolve({},id==='bomb'?[y]:[]);this.finish(false);
    }else if(this.playing){this.resolve();this.finish(false)}
    return true;
  }
}
