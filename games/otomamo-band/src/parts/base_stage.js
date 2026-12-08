function pe(m,cx,cy,rx,ry,col){m.fillStyle=col;for(let dy=-ry;dy<=ry;dy++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(dy*dy)/(ry*ry))));m.fillRect(Math.round(cx-w),Math.round(cy+dy),w*2+1,1)}}
function hash2(x,y,s){let h=(x*374761393+y*668265263+s*982451653)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function vn(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,a=hash2(xi,yi,s),b=hash2(xi+1,yi,s),c=hash2(xi,yi+1,s),d=hash2(xi+1,yi+1,s),u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function blob(m,cx,cy,r,cols){pe(m,cx,cy,r+1,r+1,cols[0]);pe(m,cx,cy,r,r,cols[1]);pe(m,cx-r*.3,cy-r*.35,r*.55,r*.5,cols[2]);if(cols[3])pe(m,cx-r*.45,cy-r*.5,r*.22,r*.2,cols[3])}
function gshadow(m,cx,cy,rx,ry){m.fillStyle='rgba(10,20,10,.28)';for(let dy=-ry;dy<=ry;dy++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(dy*dy)/(ry*ry))));m.fillRect(cx-w,cy+dy,w*2+1,1)}}
const OBS={
 rock(m,x,y,th){gshadow(m,x+17,y+26,13,4);pe(m,x+16,y+19,12,9,'#3a3448');pe(m,x+16,y+19,11,8,'#8d8796');pe(m,x+14,y+16,8,5,'#aca6b4');pe(m,x+12,y+14,4,2,'#d2cdd8');m.fillStyle='#6d6778';m.fillRect(x+18,y+21,6,1);m.fillRect(x+20,y+22,3,1);pe(m,x+20,y+12,4,2,th.night?'#2f5a4a':'#5c9a4f');pe(m,x+19,y+11,2,1,th.night?'#3f7a5f':'#7cbf62')},
 bush(m,x,y,th){gshadow(m,x+16,y+27,13,4);const C=th.leaf;[[9,18,7],[23,18,7],[16,12,8]].forEach(([a,b,r])=>pe(m,x+a,y+b,r+1,r+1,C[0]));[[9,18,7],[23,18,7],[16,12,8]].forEach(([a,b,r])=>blob(m,x+a,y+b,r,[C[0],C[1],C[2],C[3]]));
  [[8,17],[22,15],[15,20],[19,9],[11,12]].forEach(([a,b],i)=>{m.fillStyle=['#ff6f9a','#fff3a0','#ffffff'][i%3];m.fillRect(x+a,y+b,2,2)})},
 flowers(m,x,y,th){for(let i=0;i<14;i++){const a=4+hash2(x+i,y,7)*24|0,b=6+hash2(x,y+i,9)*22|0,c=th.fl[i%th.fl.length];m.fillStyle=th.leaf[1];m.fillRect(x+a,y+b+2,1,3);m.fillStyle=c;m.fillRect(x+a-1,y+b,3,1);m.fillRect(x+a,y+b-1,1,3);m.fillStyle=th.fc;m.fillRect(x+a,y+b,1,1)}},
 tree(m,x,y,th){gshadow(m,x+17,y+28,14,4);m.fillStyle='#3a2618';m.fillRect(x+13,y+14,7,15);m.fillStyle='#6b4528';m.fillRect(x+14,y+14,4,15);m.fillStyle='#8a5c36';m.fillRect(x+15,y+16,1,10);m.fillStyle='#3a2618';m.fillRect(x+11,y+27,11,2);
  const C=th.tree;[[16,6,11],[7,11,7],[25,11,7],[16,-2,8]].forEach(([a,b,r])=>pe(m,x+a,y+b,r+1,r+1,C[0]));[[7,11,7],[25,11,7],[16,6,11],[16,-2,8]].forEach(([a,b,r])=>blob(m,x+a,y+b,r,C));
  for(let i=0;i<10;i++){const a=hash2(x,i,3)*26+3|0,b=hash2(i,y,4)*16-4|0;m.fillStyle=C[0];m.fillRect(x+a,y+b+8,1,1)}},
 pine(m,x,y){gshadow(m,x+16,y+28,12,4);m.fillStyle='#4a3020';m.fillRect(x+14,y+23,4,6);for(let i=0;i<4;i++){const top=y-8+i*7,wd=4+i*3;for(let r=0;r<9;r++){const ww=Math.round(wd*r/8);m.fillStyle='#173a30';m.fillRect(x+15-ww,top+r,ww*2+3,1);m.fillStyle=r<2?'#f4f8ff':r<3?'#cfe0f2':(r%3?'#2f6a53':'#3e7f63');m.fillRect(x+16-ww,top+r,Math.max(1,ww*2+1),1)}m.fillStyle='#ffffff';m.fillRect(x+16-wd+2,top+7,3,1);m.fillRect(x+16+wd-4,top+6,2,1)}},
 snowman(m,x,y){gshadow(m,x+16,y+28,11,3);pe(m,x+16,y+21,9,7,'#7f90b8');pe(m,x+16,y+21,8,6,'#ffffff');pe(m,x+14,y+19,4,2,'#ffffff');pe(m,x+16,y+11,6,5,'#7f90b8');pe(m,x+16,y+11,5,4,'#ffffff');m.fillStyle='#2b1d3a';m.fillRect(x+14,y+9,1,2);m.fillRect(x+18,y+9,1,2);m.fillRect(x+11,y+2,11,4);m.fillRect(x+9,y+5,15,2);m.fillStyle='#c2364f';m.fillRect(x+11,y+5,11,1);m.fillStyle='#ff9a3c';m.fillRect(x+16,y+12,4,1);m.fillStyle='#ff5a6e';m.fillRect(x+10,y+15,13,2);m.fillRect(x+19,y+17,2,4);m.fillStyle='#6b4528';m.fillRect(x+4,y+15,5,1);m.fillRect(x+24,y+15,5,1);m.fillStyle='#2b1d3a';m.fillRect(x+16,y+19,1,1);m.fillRect(x+16,y+23,1,1)},
 mush(m,x,y){m.fillStyle='rgba(200,120,255,.18)';pe(m,x+16,y+14,15,12,'rgba(200,120,255,.14)');gshadow(m,x+16,y+28,11,3);m.fillStyle='#d8cbb8';m.fillRect(x+13,y+15,7,13);m.fillStyle='#f3ead9';m.fillRect(x+14,y+15,3,13);pe(m,x+16,y+13,13,6,'#2b1d3a');pe(m,x+16,y+12,12,5,'#a64dff');pe(m,x+14,y+10,8,2,'#c88bff');[[10,12],[20,10],[16,9],[24,13]].forEach(([a,b])=>{m.fillStyle='#ffe3ff';m.fillRect(x+a,y+b,2,2)});pe(m,x+26,y+25,3,2,'#2b1d3a');pe(m,x+26,y+24,3,1,'#5ff0c0');m.fillStyle='#e9fff6';m.fillRect(x+25,y+26,2,3)},
 pond(m,x,y,th){const ice=th.snow;pe(m,x+16,y+17,14,10,ice?'#7f90b8':'#3f6e5a');pe(m,x+16,y+17,13,9,ice?'#bfe0f5':'#3b8fc9');pe(m,x+16,y+18,11,7,ice?'#d6efff':'#4aa6dd');m.fillStyle=ice?'#ffffff':'#bfe9ff';m.fillRect(x+8,y+14,6,1);m.fillRect(x+18,y+20,7,1);m.fillRect(x+12,y+22,3,1);
  if(!ice){pe(m,x+21,y+14,3,2,'#3f8a4a');m.fillStyle='#3b8fc9';m.fillRect(x+21,y+14,2,1);m.fillStyle='#ff9ac1';m.fillRect(x+20,y+13,2,2);pe(m,x+10,y+20,2,1,'#3f8a4a')}else{m.fillStyle='#ffffff';m.fillRect(x+20,y+12,1,4);m.fillRect(x+18,y+14,5,1)}},
 lamp(m,x,y){m.fillStyle='rgba(255,220,120,.16)';pe(m,x+16,y+8,13,11,'rgba(255,220,120,.13)');gshadow(m,x+16,y+28,7,2);m.fillStyle='#1c1828';m.fillRect(x+15,y+8,3,20);m.fillRect(x+12,y+27,9,2);m.fillStyle='#2e2a40';m.fillRect(x+11,y+2,11,2);m.fillRect(x+12,y+4,9,8);m.fillStyle='#ffe28a';m.fillRect(x+13,y+5,7,6);m.fillStyle='#fff6d0';m.fillRect(x+15,y+6,3,3);m.fillStyle='#2e2a40';m.fillRect(x+16,y+4,1,8);m.fillRect(x+12,y+12,9,1)},
};
function renderMap(S,M){
 const P=32,W=COLS*P,H=(ROWS+1)*P,c=document.createElement('canvas');c.width=W;c.height=H;const m=c.getContext('2d'),th=THEMES[S.theme],R=rng(S.seed),sd=S.seed;
 const isP=(x,y)=>M.path.has(x+','+y),gp=th.grass.map(rgb),pp=th.path.map(rgb),img=m.createImageData(W,H),D=img.data;
 for(let py=0;py<H;py++)for(let px=0;px<W;px++){
  const tx=px>>5,ty=(py>>5)-1,lx=px&31,ly=py&31,p=isP(tx,ty);let v,pal;
  if(p){v=.55*vn(px/9,py/9,sd)+.3*vn(px/3.5,py/3.5,sd+1)+.15*hash2(px,py,sd);
   let e=99;if(!isP(tx-1,ty)&&tx>0)e=Math.min(e,lx);if(!isP(tx+1,ty)&&tx<COLS-1)e=Math.min(e,31-lx);if(!isP(tx,ty-1)&&ty>-1)e=Math.min(e,ly);if(!isP(tx,ty+1)&&ty<ROWS-1)e=Math.min(e,31-ly);
   if(e<4)v-=.32*(4-e)/4;pal=pp}
  else{v=.5*vn(px/16,py/16,sd+5)+.32*vn(px/5,py/5,sd+6)+.18*hash2(px,py,sd+7)+((tx+ty)&1?.035:0);
   let e=99;if(isP(tx-1,ty))e=Math.min(e,lx);if(isP(tx+1,ty))e=Math.min(e,31-lx);if(isP(tx,ty-1))e=Math.min(e,ly);if(isP(tx,ty+1))e=Math.min(e,31-ly);if(e<3)v-=.18*(3-e)/3;pal=gp}
  v=Math.max(0,Math.min(.999,v));const n=pal.length-1,f=v*n,i=Math.floor(f),col=pal[Math.min(n,i+((f-i)>BAYER[(py&3)*4+(px&3)]?1:0))],o=(py*W+px)*4;D[o]=col[0];D[o+1]=col[1];D[o+2]=col[2];D[o+3]=255}
 m.putImageData(img,0,0);
 for(let y=-1;y<ROWS;y++)for(let x=0;x<COLS;x++){const ox=x*P,oy=(y+1)*P;
  if(isP(x,y)){
   for(let i=0;i<5;i++){const a=ox+3+Math.floor(R()*25),b=oy+3+Math.floor(R()*25),rw=2+Math.floor(R()*3),rh=1+Math.floor(R()*2);pe(m,a,b,rw+1,rh+1,th.stone[0]);pe(m,a,b,rw,rh,th.stone[1]);m.fillStyle=th.stone[2];m.fillRect(a-rw+1,b-rh,Math.max(1,rw),1)}
   const tuft=(sx,sy,dx,dy,len)=>{for(let k=0;k<len;k+=4){const h=1+Math.floor(R()*3);m.fillStyle=th.grass[1];for(let j=0;j<h;j++)m.fillRect(sx+dx*k+(dy?0:0)+(dx?0:j*(sx>ox+16?-1:1)),sy+dy*k+(dx?j*(sy>oy+16?-1:1):0),dx?2:1,dx?1:2);m.fillStyle=th.grass[3];m.fillRect(sx+dx*k,sy+dy*k,1,1)}};
   if(y>-1&&!isP(x,y-1))tuft(ox+1,oy,1,0,30);if(y<ROWS-1&&!isP(x,y+1))tuft(ox+1,oy+31,1,0,30);if(x>0&&!isP(x-1,y))tuft(ox,oy+1,0,1,30);if(x<COLS-1&&!isP(x+1,y))tuft(ox+31,oy+1,0,1,30);
   m.fillStyle=th.pe;if(y>-1&&!isP(x,y-1))m.fillRect(ox,oy,P,1);if(y<ROWS-1&&!isP(x,y+1))m.fillRect(ox,oy+P-1,P,1);if(x>0&&!isP(x-1,y))m.fillRect(ox,oy,1,P);if(x<COLS-1&&!isP(x+1,y))m.fillRect(ox+P-1,oy,1,P);
  }else{
   for(let i=0;i<9;i++){const a=ox+1+Math.floor(R()*30),b=oy+2+Math.floor(R()*28);m.fillStyle=th.grass[0];m.fillRect(a,b,1,3);m.fillStyle=th.grass[3];m.fillRect(a,b,1,1);if(R()<.5){m.fillStyle=th.grass[0];m.fillRect(a+2,b+1,1,2)}}
   if(!M.block.has(x+','+y)&&R()<th.fr){for(let k=0;k<1+Math.floor(R()*3);k++){const fx=ox+5+Math.floor(R()*22),fy=oy+5+Math.floor(R()*22);m.fillStyle=th.fl[Math.floor(R()*th.fl.length)];m.fillRect(fx-1,fy,3,1);m.fillRect(fx,fy-1,1,3);m.fillStyle=th.fc;m.fillRect(fx,fy,1,1)}}
   if(th.snow&&!M.block.has(x+','+y)){if(R()<.35){const a=ox+6+Math.floor(R()*20),b=oy+8+Math.floor(R()*18),w=4+Math.floor(R()*5);pe(m,a+1,b+1,w,2,'#b3c3e2');pe(m,a,b,w,2,'#ffffff');m.fillStyle='#e6eefb';m.fillRect(a-w+2,b+1,w,1)}for(let k=0;k<3;k++){m.fillStyle=R()<.5?'#ffffff':'#d3e6ff';m.fillRect(ox+Math.floor(R()*30),oy+Math.floor(R()*30),1,1)}}
   if(th.night&&R()<.3){m.fillStyle=R()<.5?'#5ff0c0':'#b99cff';m.fillRect(ox+Math.floor(R()*30),oy+Math.floor(R()*30),1,1)}
  }}
 [...S.obs].sort((a,b)=>a[1]-b[1]).forEach(([x,y,k])=>OBS[k](m,x*P,(y+1)*P,th));
 return c;
}
