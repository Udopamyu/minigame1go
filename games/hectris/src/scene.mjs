import {library,palette} from './shapes.mjs';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function mix(rgb,target,k){return 'rgb('+rgb.map(v=>Math.round(v+(target-v)*k)).join(',')+')'}
const pigments=palette.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
function fitCanvas(canvas,w,h,ratio=Math.min(2,window.devicePixelRatio||1)){
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  const g=canvas.getContext('2d');g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);return g;
}
function poly(g,points,fill,stroke,line=1){
  g.beginPath();points.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke()}
}
function colorGradient(g,a,b,stops){
  const ramp=g.createLinearGradient(...a,...b);stops.forEach(([stop,c])=>ramp.addColorStop(stop,c));return ramp;
}
function aura(g,x,y,r,tone,alpha=1){
  const glow=g.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,tone);glow.addColorStop(1,tone.slice(0,7)+'00');
  g.save();g.globalAlpha=alpha;g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
}
// Orthographic cabinet of individual beveled cubes, with three visible sides.
function cluster(g,shape,id,cx,cy,scale,rz,rx,ry){
  const C=Math.cos,S=Math.sin,col=pigments[id],light=k=>mix(col,255,k),dark=k=>mix(col,0,k);
  function project(x,y,z){
    const a=x*C(ry)+z*S(ry),b=-x*S(ry)+z*C(ry);
    const d=y*C(rx)-b*S(rx);
    return [cx+scale*(a*C(rz)-d*S(rz)),cy+scale*(a*S(rz)+d*C(rz)),y*S(rx)+b*C(rx)];
  }
  const cells=shape.a.map(([x,y])=>[x-(shape.w-1)/2,y-(shape.h-1)/2]);
  cells.sort(([x,y],[a,b])=>project(x,y,0)[2]-project(a,b,0)[2]);
  aura(g,cx,cy,scale*3.45,palette[id],.135);
  g.lineJoin='round';
  for(const [x,y] of cells){
    const p=(i,j,z)=>project(x+i,y+j,z).slice(0,2);
    const s=.477,z=.424;
    const sideX=ry>0?-s:s,sideY=rx>0?s:-s;
    const a=p(sideX,-s,z),b=p(sideX,s,z),c=p(sideX,s,-z),d=p(sideX,-s,-z);
    poly(g,[a,b,c,d],colorGradient(g,d,b,[[0,dark(.68)],[.65,dark(.36)],[1,dark(.14)]]),light(.06),.85);
    const e=p(-s,sideY,z),f=p(s,sideY,z),h=p(s,sideY,-z),j=p(-s,sideY,-z);
    poly(g,[e,f,h,j],colorGradient(g,j,f,[[0,dark(.62)],[.45,dark(.5)],[1,dark(.25)]]),palette[id],.9);
    const face=(m,cut=.055)=>[[-m+cut,-m],[m-cut,-m],[m,-m+cut],[m,m-cut],[m-cut,m],[-m+cut,m],[-m,m-cut],[-m,-m+cut]].map(([i,j])=>p(i,j,z));
    const A=p(-s,-s,z),B=p(s,s,z);
    poly(g,face(s),colorGradient(g,A,B,[[0,light(.85)],[.27,light(.15)],[.67,dark(.28)],[1,light(.5)]]),light(.3),1);
    poly(g,face(.431,.036),colorGradient(g,p(-.1,-.5,z),p(.14,.5,z),[[0,light(.26)],[.38,light(.01)],[.78,dark(.13)],[1,dark(.02)]]),dark(.14),.62);
    poly(g,[p(-.398,-.398,z),p(.398,-.398,z),p(.398,-.29,z),p(-.398,.04,z)],'#ffffff12');
    g.lineWidth=Math.max(.7,.021*scale);g.strokeStyle=light(.63);
    g.beginPath();g.moveTo(...p(-.47,.33,z));g.lineTo(...p(-.47,-.41,z));g.lineTo(...p(-.41,-.47,z));g.lineTo(...p(.35,-.47,z));g.stroke();
    g.fillStyle='#ffffff99';const dot=p(-.362,-.354,z);g.fillRect(...dot,scale*.04,scale*.04);
  }
}
export function scene(canvas){
  let w=0,h=0,g,bg,last=-100;
  const dust=Array.from({length:105},(_,i)=>[Math.random(),Math.random(),Math.random(),i]);
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
    const ratio=Math.min(1.7,devicePixelRatio||1);g=fitCanvas(canvas,w,h,ratio);
    bg=document.createElement('canvas');let k=fitCanvas(bg,w,h,ratio);
    k.fillStyle='#060912';k.fillRect(0,0,w,h);
    aura(k,w*.44,h*.41,Math.max(w*.42,h*.53),'#103756',.35);
    aura(k,w*.68,h*.65,Math.max(w*.37,h*.4),'#322059',.24);
    const gap=Math.max(31,Math.min(64,Math.round(w/24)));
    for(let x=w/2%gap;x<w;x+=gap)for(let y=h/2%gap;y<h;y+=gap){
      k.fillStyle='#84bbff0b';k.fillRect(x,y,gap,.8);k.fillRect(x,y,.8,gap);
      if(Math.round((x-w/2)/gap)%3===0&&Math.round((y-h/2)/gap)%3===0){
        k.fillStyle='#9cc8ff45';k.fillRect(x-3,y,7,1);k.fillRect(x,y-3,1,7);
      }
    }
    last=-100;
  }
  function paint(t,menu){
    if(canvas.clientWidth!==w||canvas.clientHeight!==h)resize();
    if(!g)return;
    if(menu&&t-last<32)return;
    last=t;if(reduce)t=0;
    g.drawImage(bg,0,0,w,h);
    if(!menu)return;
    const ratio=w/h,small=ratio<.88,mid=ratio<1.25;
    for(const [x,y,a,i] of dust){
      const phase=.5+.5*Math.sin(t*.0011+i);
      g.fillStyle='#bfeaff';g.globalAlpha=phase*.35+.06;g.fillRect(x*w,y*h,1+a,1+a);
    }
    g.globalAlpha=1;
    const cfg=small?[
      [.16,.19,1,14,-.35,.37,.38,1],[.82,.21,0,7,.38,.38,-.47,.9],
      [.14,.833,2,51,.38,.42,.45,.87],[.826,.84,3,25,-.33,.45,-.38,.91]
    ]:mid?[
      [.15,.18,1,14,-.35,.37,.38,1],[.84,.2,0,7,.38,.4,-.44,.94],
      [.13,.804,2,51,.38,.42,.45,.96],[.84,.827,3,25,-.33,.42,-.38,.91]
    ]:[
      [.134,.245,1,14,-.36,.37,.41,1],[.865,.264,0,7,.39,.39,-.46,.95],
      [.132,.738,2,51,.38,.43,.42,.92],[.859,.733,3,25,-.34,.46,-.41,.93]
    ];
    const u=small?Math.min(w*.065,h*.033):mid?Math.min(w*.046,h*.055):Math.min(w*.042,h*.065);
    cfg.forEach(([x,y,id,k,rz,rx,ry,size],i)=>{
      const time=t*.00067+i*2;
      const cx=x*w+Math.cos(time)*u*.09,cy=y*h+Math.sin(time)*u*.16;
      cluster(g,library[7][k][i===2?2:0],id,cx,cy,u*size,rz+Math.sin(time)*.06,rx+Math.cos(time*.8)*.12,ry+Math.sin(time*.77)*.1);
    });
  }
  resize();return {resize,paint};
}
export function tile(g,x,y,s,c,alpha=1){
  const col=pigments[c-1];if(!col)return;
  const pad=Math.max(.72,s*.042),r=s*.105,k=s-2*pad;
  g.save();g.globalAlpha=alpha;g.translate(x+pad,y+pad);
  g.beginPath();g.roundRect(0,0,k,k,r);
  g.fillStyle=colorGradient(g,[0,0],[s*.25,s],[[0,mix(col,255,.32)],[.28,palette[c-1]],[.83,mix(col,0,.14)],[1,mix(col,0,.38)]]);
  g.fill();g.strokeStyle=mix(col,255,.32);g.lineWidth=Math.max(.7,s*.026);g.stroke();
  g.clip();g.fillStyle='#ffffff23';g.fillRect(0,0,k,s*.085);
  g.fillStyle='#00041f32';g.fillRect(0,k-s*.095,k,s*.095);
  if(s>12){g.fillStyle='#ffffff86';g.fillRect(s*.08,s*.08,s*.22,Math.max(1,s*.032))}
  g.restore();
}
