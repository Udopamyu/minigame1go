const THEMES={
 meadow:{grass:['#3f8a45','#4f9e4d','#62b356','#79c765','#9ddc80'],path:['#9c7446','#b88b55','#cfa36a','#e2bd85','#f0d3a0'],stone:['#6a5a4a','#a39a90','#d6cfc6'],pe:'#7a5631',fl:['#ff8fb3','#fff3a0','#ffffff','#c9b5ff'],fc:'#ffd23f',fr:.22,leaf:['#24502c','#3f8a4a','#62b35e','#8fd67a'],tree:['#1f4a2e','#3a8048','#5aa956','#8fd67a'],bg:'#1b2a1c'},
 snow:{snow:1,grass:['#b9c9e6','#cfdcf1','#e1eaf8','#f0f5fd','#ffffff'],path:['#7d8fb8','#90a2c8','#a5b5d6','#bac8e3','#ccd8ee'],stone:['#5d6c92','#8f9fc2','#d2dcf0'],pe:'#61719a',fl:['#bfe6ff','#ffffff'],fc:'#9fd3ff',fr:.08,leaf:['#1f4a3c','#3e7a5e','#5d9c7c','#8fc9a8'],tree:['#1f4a3c','#3e7a5e','#5d9c7c','#8fc9a8'],bg:'#1d2333'},
 night:{night:1,grass:['#173330','#1f413b','#284f47','#315e53','#3f7464'],path:['#2f2748','#3a3157','#463c68','#544878','#625688'],stone:['#221c36','#5e5284','#8a7cb0'],pe:'#211b33',fl:['#9effd0','#c8a2ff','#fff6a8'],fc:'#ffffff',fr:.14,leaf:['#10261f','#24493c','#356a55','#4d8a72'],tree:['#0e221c','#1f4436','#2f6250','#4b8a6e'],bg:'#120d1e'},
};
/* ---------- pixel sprites ---------- */
const PIX={
 slime:{pal:{k:'#1f3b34',m:'#8de3b5',d:'#4fb48a',w:'#eafff5',e:'#1f2a33',p:'#ff9ab8'},frames:[[
  ".....kkkk.....","...kkmmmmkk...","..kmmmmmmwwk..",".kmmmmmmmmwmk.",".kmmmmmmmmmmk.","kmmmemmmmemmmk","kmmmemmmmemmmk","kmmpmmmmmmpmmk","kdmmmmmmmmmmdk",".kddmmmmmmddk.","..kkkkkkkkkk.."]]},
 bat:{pal:{k:'#2a1838',b:'#6b4a8f',p:'#9d6fc9',e:'#ffd84a'},frames:[[
  "k.............k","kk...........kk","kpk...k.k...kpk","kppk.kbkbk.kppk","kpppkbbbbbkpppk",".kppkbebebkppk.","..kkkbbbbbkkk..","......kbk......","..............."],[
  "...............","......k.k......",".....kbkbk.....","....kbbbbbk....","..kkkbebebkkk..",".kppkbbbbbkppk.","kpppkkbbbkkpppk","kppk..kbk..kppk","kk...........kk"]]},
 ghost:{pal:{k:'#3a2d5c',w:'#f2f0ff',s:'#c9c3ef',e:'#3a2d5c',p:'#ffb3cf'},frames:[[
  "....kkkk....","..kkwwwwkk..",".kwwwwwwwwk.",".kwwwwwwwwk.","kwwewwwwewwk","kwwewwwwewwk","kwpwwwwwwpwk","kwwwweewwwwk","kwwwwwwwwwwk","kwwwwwwwwssk","kwwwwwwwsssk","kwwwkwwkwwwk",".kkk.kk.kkk."]]},
 golem:{pal:{k:'#2e2838',s:'#a89f91',d:'#7a7266',m:'#6fbf5f',o:'#ff9a3c'},frames:[[
  "....kkkkkk....","...kmmmmssk...","..kssssssssk..","..ksoossoosk..","..kssssssssk..",".kkkssddsskkk.","kssk"+"ssssss"+"kssk","kssk"+"ssssss"+"kssk","kddk"+"ssssss"+"kddk",".kkkssddsskkk.","..kssssssssk..","..kssskksssk..","..kdddkkdddk..","..kkkkkkkkkk.."]]},
 boss:{pal:{k:'#1e1030',v:'#7b4bb3',d:'#4f2d7f',w:'#e7d6ff',y:'#ffd23f',r:'#ff4f6d',o:'#fff06a'},frames:[[
  "......y..yy..y......","......yy.yy.yy......","......yyyyyyyy......","......yryyyyry......",".....kkkkkkkkkk.....","...kkvvvvvvvvvvkk...","..kvvvvvvvvvvvvwvk..",".kvvvvvvvvvvvvvvwvk.",".kvvkkvvvvvvvvkkvvk.","kvvvvkokvvvvkokvvvvk","kvvvvkkkvvvvkkkvvvvk","kvvvvvvvvvvvvvvvvvvk","kvvvvvkwkkkkwkvvvvvk","kdvvvvvkkkkkkvvvvvdk","kddvvvvvvvvvvvvvvddk",".kdddvvvvvvvvvvdddk.","..kkkkkkkkkkkkkkkk.."]]},
};
const HOUSE=[".......kk.......","......krrk......",".....krrrrk.....","....krrrrrrk....","...krrrrrrrrk...","..krrrrrrrrrrk..",".krrrrrrrrrrrrk.","kkkkkkkkkkkkkkkk",".kcccccccccccck.",".kcbbccddccbbck.",".kcbbccddccbbck.",".kcccccddccccck.",".kcccccdyccccck.",".kcccccddccccck.","kkkkkkkkkkkkkkkk"];
const HPAL={k:'#3a2340',r:'#ff7aa8',c:'#fff1d6',b:'#8fd3ff',d:'#9b6a43',y:'#ffd23f'};
const HEARTP=[".kk.kk.","kppkppk","kpwpppk","kpppppk",".kpppk.","..kpk..","...k..."];

function mix(a,b,f){const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));const A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*f).toString(16).padStart(2,'0')).join('')}
function makeSpr(rows,pal,mode){const w=Math.max(...rows.map(r=>r.length)),h=rows.length,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');rows.forEach((r,j)=>{[...r].forEach((ch,i)=>{const col0=pal[ch];if(!col0)return;x.fillStyle=mode===1?'#ffffff':mode===2?mix(col0,'#6fc3ff',.45):col0;x.fillRect(i,j,1,1)})});return c}
const SE={};for(const k in PIX)SE[k]=PIX[k].frames.map(f=>[0,1,2].map(m=>makeSpr(f,PIX[k].pal,m)));
const HOUSE_C=(()=>{const c=document.createElement('canvas');c.width=48;c.height=46;const m=c.getContext('2d'),f=(col,x,y,w,h)=>{m.fillStyle=col;m.fillRect(x,y,w,h)};
 f('#3a2340',6,20,36,24);f('#fff1d6',7,21,34,22);f('#f1dcb8',7,38,34,5);f('#e6c99a',7,42,34,1);
 f('#3a2340',33,3,7,12);f('#b5536f',34,4,5,11);f('#d77894',34,4,2,11);
 for(let r=0;r<12;r++){const w=4+r*2;f('#3a2340',24-w-1,5+r,w*2+2,1);f(r%3===2?'#d9557f':'#ff7aa8',24-w,5+r,w*2,1)}
 f('#3a2340',1,17,46,3);f('#ff9cc0',2,17,44,1);for(let i=0;i<5;i++)f('#ffc1d6',8+i*8,8+(i%2)*4,3,1);
 f('#3a2340',20,28,10,15);f('#9b6a43',21,29,8,14);f('#b9875c',22,30,2,12);f('#ffd23f',27,36,1,2);f('#6b4528',18,43,14,2);
 [[10,25],[34,25]].forEach(([x,y])=>{f('#3a2340',x-1,y-1,8,9);f('#8fd3ff',x,y,6,7);f('#d8f2ff',x,y,2,3);f('#3a2340',x+3,y,1,7);f('#3a2340',x,y+3,6,1);f('#8a5c36',x-1,y+8,8,2);f('#ff6f9a',x,y+7,2,1);f('#fff3a0',x+3,y+7,2,1);f('#62b356',x+5,y+7,1,1)});
 f('#3a2340',21,21,8,5);f('#ffe7a8',22,22,6,3);f('#ff7aa8',24,22,1,3);f('#ff7aa8',25,22,2,1);return c})(),HEART_C=makeSpr(HEARTP,{k:'#7a1f45',p:'#ff7aa8',w:'#ffffff'},0);

function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
