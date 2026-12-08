function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function starPath(x,y,r){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}ctx.closePath()}
function shadow(x,y,rx,ry){ctx.fillStyle='rgba(20,10,35,.28)';ctx.beginPath();ctx.ellipse(x*T,y*T,rx*T,ry*T,0,0,7);ctx.fill()}
function drawRange(x,y,r,col){const sn=G.S.theme==='snow';ctx.fillStyle=col||(sn?'rgba(90,70,170,.12)':'rgba(255,255,255,.13)');ctx.strokeStyle=sn?'rgba(70,50,130,.75)':'rgba(255,255,255,.75)';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc((x+.5)*T,(y+.5)*T,r*T,0,7);ctx.fill();ctx.stroke();ctx.setLineDash([])}
function drawHouse(){const[gx,gy]=G.M.goal,w=1.45*T,h=w*HOUSE_C.height/HOUSE_C.width,sh=G.hurt>0?(Math.random()-.5)*G.hurt*T*.2:0;ctx.imageSmoothingEnabled=false;ctx.drawImage(HOUSE_C,(gx+.5)*T-w/2+sh,(gy+.98)*T-h,w,h)}
function drawPortal(){const p=G.entry,r=T*.55;ctx.save();ctx.translate(p.x*T,p.y*T);ctx.scale(p.side?.55:1,p.side?1:.55);const cols=['#1a0f2e','#3b1f66','#6a3bb0','#a77bff'];for(let i=0;i<4;i++){ctx.fillStyle=cols[i];ctx.beginPath();ctx.arc(0,0,r*(1-i*.22)*(1+.05*Math.sin(clock*3+i)),0,7);ctx.fill()}ctx.fillStyle='#e9dcff';for(let i=0;i<6;i++){const a=clock*2+i*1.047;ctx.fillRect(Math.cos(a)*r*.8-2,Math.sin(a)*r*.8-2,4,4)}ctx.restore()}
let decoCache=null;
function drawDeco(){
 const th=G.S.theme;
 if(th==='night'){if(!decoCache||decoCache.w!==cvW||decoCache.h!==cvH){const g=ctx.createRadialGradient(cvW/2,cvH/2,cvH*.25,cvW/2,cvH/2,cvH*.75);g.addColorStop(0,'rgba(10,5,30,0)');g.addColorStop(1,'rgba(10,5,30,.45)');decoCache={w:cvW,h:cvH,g}}ctx.fillStyle=decoCache.g;ctx.fillRect(0,0,cvW,cvH);
  for(let i=0;i<14;i++){const x=((i*71.3+Math.sin(clock*.5+i)*30)%cvW+cvW)%cvW,y=((i*113.7+Math.cos(clock*.4+i*2)*25)%cvH+cvH)%cvH,a=.5+.5*Math.sin(clock*3+i);ctx.fillStyle=`rgba(190,255,170,${a*.9})`;ctx.fillRect(x,y,3,3)}}
 else if(th==='snow'){ctx.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<34;i++){const sp=.5+(i%4)*.18,x=((i*53.7+Math.sin(clock*.8+i)*14)%cvW+cvW)%cvW,y=(i*97.3+clock*T*sp)%cvH,s=i%3?2:3;ctx.fillRect(x,y,s,s)}}
 else{for(let i=0;i<8;i++){const x=((i*131.7+clock*T*.35)%(cvW+40))-20,y=((i*89.3+Math.sin(clock+i)*20+clock*T*.12)%cvH);ctx.fillStyle=i%2?'rgba(255,154,193,.85)':'rgba(255,255,255,.8)';ctx.fillRect(x,y,3,2)}}
}
