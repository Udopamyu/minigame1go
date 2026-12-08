/* ---------- DOM ---------- */
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d');
let T=40,PAD=30,cvW=360,cvH=520,dpr=1,clock=0,G=null,isTouch=false;
const POSES=['idle','atk','hurt','joy','down'],FR={},PORT={};
CH.forEach(c=>{FR[c.id]={};POSES.forEach(p=>{const d=SPR[c.id][p],im=new Image();im.src=d[0];FR[c.id][p]={im,ax:d[1],ay:d[2]}});PORT[c.id]=SPR[c.id].port});
const SC=1.5/96; /* tiles per sprite pixel (idle is ~96px tall) */
const roleCol=c=>ROLES[c.role].col;
$('cards').innerHTML=CH.map((c,i)=>`<button class="card" data-i="${i}" style="--rc:${roleCol(c)}" aria-label="${c.name}・${INS[c.ins]}・${ROLES[c.role].n}（${c.cost}コイン）"><span class="rl"></span><span class="k">${(i+1)%10}</span><img class="ins" alt="" src="${ICU[c.ins]}"><img class="por" alt="" src="${PORT[c.id]}"><span class="nm">${c.name}</span><span class="ct">${ICON_COIN}${c.cost}</span></button>`).join('');
function synListHTML(){const cnt=G&&G.syn?G.syn.cnt:{};return SYN.map(z=>{const n=cnt[z.id]||0;return`<div class="${n?'on':''}" style="--c:${z.col}"><b>${z.n}</b>${n?` <small style="color:${z.col}">発動中${n>1?' ×'+n:''}</small>`:''}<span>${z.txt}</span><div class="mm">${z.m.map(i=>`<i class="${n?'h':''}"><img alt="" src="${ICU[i]}">${INS[i]}（${BYINS[i].name}）</i>`).join('')}</div></div>`}).join('')}
let toastT=0;
function toast(s,ms=1800){const t=$('toast');t.textContent=s;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms)}
function layout(){const b=$('stage').getBoundingClientRect();let t=Math.floor(Math.min((b.width-12)/COLS,(b.height-14)/(ROWS+.75)));T=Math.max(18,Math.min(66,t));PAD=Math.round(T*.75);cvW=T*COLS;cvH=T*ROWS+PAD;dpr=Math.min(3,window.devicePixelRatio||1);cv.width=Math.round(cvW*dpr);cv.height=Math.round(cvH*dpr);$('board').style.width=cvW+'px';$('board').style.height=cvH+'px'}
const ro=new ResizeObserver(layout);ro.observe($('stage'));
