export const W=12,H=20;
export const colorNames=['赤','青','緑','黄'];
export const palette=['#ff435d','#348eff','#23ed99','#ffda32'];
export function norm(ps){
  const l=Math.min(...ps.map(p=>p[0])),t=Math.min(...ps.map(p=>p[1]));
  const a=ps.map(([x,y])=>[x-l,y-t]).sort(([x,y],[i,j])=>y-j||x-i);
  return {a,w:1+Math.max(...a.map(p=>p[0])),h:1+Math.max(...a.map(p=>p[1]))};
}
export function orientations(ps){
  return Array.from({length:8},(_,k)=>norm(ps.map(([x,y])=>{
    if(k>=4)x=-x;
    for(let i=0;i<(k%4);i++)[x,y]=[-y,x];
    return [x,y];
  })));
}
const sig=s=>s.a.map(([x,y])=>String.fromCharCode(65+7*y+x)).join('');
export const canonical=ps=>orientations(ps).map(sig).sort()[0];
function enumerate(){
  let level=[[[0,0]]];const out={};
  for(let size=2;size<=7;size++){
    const next=new Map();
    for(const p of level)for(const [x,y] of p)for(const [u,v] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
      if(p.some(([i,j])=>i===u&&j===v))continue;
      const q=[...p,[u,v]],code=canonical(q);
      if(!next.has(code))next.set(code,q);
    }
    level=[...next.values()];
    if(size>=6)out[size]=level.map(p=>orientations(p)).map(variants=>{
      const shape=variants.find(s=>s.w>=s.h);return orientations(shape.a);
    });
  }
  return out;
}
export const library=enumerate();
export const beamID=library[7].findIndex(s=>s[0].w===7);
export function geometry(p){return library[p.size][p.id][p.rot]}
export function transform(r,change){
  if(change==='flip')return ((4-(r%4))%4)+(r<4?4:0);
  return (r>=4?4:0)+(r%4+change+4)%4;
}
export const baseTable=[0,1000,3000,5000,10000,20000,30000,77777];
export const chainTable=[0,1,1.2,1.5,2,2.5,3];
export const linePoints=n=>n<=7?baseTable[n]:77777*(n-6);
export const chainFactor=n=>n<=6?chainTable[n]:5*(n-6);
export function holes(board){
  const seen=new Set(),q=[];
  function visit(x,y){const index=y*W+x;
    if(x<0||x>=W||y<0||y>=H||board[y][x]!==0||seen.has(index))return;
    q.push([x,y]);seen.add(index);
  }
  for(let x=0;x<W;x++)visit(x,0);
  for(let n=0;n<q.length;n++){const [x,y]=q[n];visit(x+1,y);visit(x-1,y);visit(x,y-1);visit(x,y+1)}
  return board.flatMap((row,y)=>row.flatMap((c,x)=>c===0&&!seen.has(y*W+x)?[[x,y]]:[]));
}
export const blank=()=>Array.from({length:H},()=>Array(W).fill(0));
export const cloneGrid=a=>a.map(r=>r.slice());
