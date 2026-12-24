/* The drawing engine. A scene is a stack of vector layers in a 1600 x 900 world.
   Every movement is a function of p, the position in the loop (0 to 1), and always
   completes a whole number of cycles, so the last frame runs straight into the first. */
export const W=1600,H=900,X0=-340,X1=1940,TAU=Math.PI*2;
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,frac=x=>x-Math.floor(x);
export function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function noise1(seed){const r=rng(seed),v=[];for(let i=0;i<512;i++)v.push(r()*2-1);return x=>{const i=Math.floor(x),f=x-i,a=v[((i%512)+512)%512],b=v[(((i+1)%512)+512)%512],u=(1-Math.cos(f*Math.PI))/2;return a*(1-u)+b*u}}
const fbm=(n,x,o)=>{let s=0,a=1,f=1,m=0;for(let i=0;i<o;i++){s+=n(x*f)*a;m+=a;a*=.5;f*=2.1}return s/m};
export function interp(k,x,lin){if(x<=k[0][0])return k[0][1];for(let i=0;i<k.length-1;i++){const[xa,ya]=k[i],[xb,yb]=k[i+1];if(x<=xb){let u=(x-xa)/(xb-xa);if(!lin)u=u*u*(3-2*u);return ya+(yb-ya)*u}}return k[k.length-1][1]}
export function line(k,o={}){const n=noise1(o.seed||1),p=[];for(let x=X0;x<=X1;x+=5)p.push([x,interp(k,x,o.lin)+fbm(n,x*(o.freq||.012),o.oct||5)*(o.rough??20)]);return p}
export const yAt=(p,x)=>{const f=clamp((x-X0)/5,0,p.length-1),i=Math.floor(f),j=Math.min(i+1,p.length-1);return mix(p[i][1],p[j][1],f-i)};
export function area(p,bottom=1500){const P=new Path2D();P.moveTo(p[0][0],bottom);p.forEach(([x,y])=>P.lineTo(x,y));P.lineTo(p[p.length-1][0],bottom);P.closePath();return P}
export function snow(p,lineY,depth,seed,jf=.03){const n=noise1(seed),P=new Path2D();P.moveTo(...p[0]);p.forEach(q=>P.lineTo(...q));for(let i=p.length-1;i>=0;i--){const[x,y]=p[i],jl=lineY+n(x*jf)*depth*.6;P.lineTo(x,y<jl?Math.min(jl,y+depth*(.75+.25*n(x*.05+9))):y)}P.closePath();return P}
export function shade(p,px,x2,baseY,slant=.3){const P=new Path2D();let first=true;p.forEach(([x,y])=>{if(x>=px&&x<=x2){first?P.moveTo(x,y):P.lineTo(x,y);first=false}});P.lineTo(x2+(baseY-yAt(p,x2))*.5,baseY);P.lineTo(px+(x2-px)*slant,baseY);P.closePath();return P}
export const rect=(x,y,w,h)=>{const P=new Path2D();P.rect(x,y,w,h);return P};
export const poly=pts=>{const P=new Path2D();pts.forEach((q,i)=>i?P.lineTo(...q):P.moveTo(...q));P.closePath();return P};
export const blobs=list=>{const P=new Path2D();list.forEach(([x,y,r,ry])=>{P.moveTo(x+r,y);P.ellipse(x,y,r,ry||r,0,0,TAU)});return P};
export function dome(P,cx,b,w,h){P.moveTo(cx-w/2,b);P.bezierCurveTo(cx-w*.68,b-h*.55,cx-w*.1,b-h*.78,cx,b-h);P.bezierCurveTo(cx+w*.1,b-h*.78,cx+w*.68,b-h*.55,cx+w/2,b);P.closePath();P.rect(cx-1.5,b-h*1.14,3,h*.16)}
export function archOpen(P,x,y,w,h){P.moveTo(x,y+h);P.lineTo(x,y+w*.5);P.quadraticCurveTo(x,y,x+w/2,y-w*.15);P.quadraticCurveTo(x+w,y,x+w,y+w*.5);P.lineTo(x+w,y+h);P.closePath()}
export function shikhara(P,cx,b,w,h){P.moveTo(cx-w/2,b);P.bezierCurveTo(cx-w/2,b-h*.55,cx-w*.22,b-h*.92,cx,b-h);P.bezierCurveTo(cx+w*.22,b-h*.92,cx+w/2,b-h*.55,cx+w/2,b);P.closePath();P.moveTo(cx+w*.16,b-h);P.ellipse(cx,b-h,w*.16,w*.06,0,0,TAU)}

/* ---------- colour and light ---------- */
const PC=new Map(),rgb=c=>{let v=PC.get(c);if(!v){const h=c.length===4?'#'+[...c.slice(1)].map(q=>q+q).join(''):c;v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));PC.set(c,v)}return v};
const css=(v,a)=>a===undefined||a>=1?`rgb(${v[0]|0},${v[1]|0},${v[2]|0})`:`rgba(${v[0]|0},${v[1]|0},${v[2]|0},${a.toFixed(3)})`;
const mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const mixHex=(a,b,t)=>'#'+mx(rgb(a),rgb(b),t).map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
/* hour, sky from top to horizon, light on things, haze, how dark (0 to 1) */
const HOURS=[[0,['#060a22','#0f1a47','#1c2c62','#34457a'],[.3,.37,.64],'#1b2a5c',1],[4.8,['#10174a','#37357a','#94608f','#e79a80'],[.48,.46,.7],'#74588e',.7],[6.4,['#4a70b8','#a3b5da','#f8c5a8','#ffe4c0'],[1,.87,.82],'#f0c4b2',.05],[9,['#3f88d2','#7fbbea','#c6e3f3','#f3f0e2'],[1,.98,.94],'#c9e0ef',0],[13,['#2c7dd2','#69b1ec','#b3dcf6','#e6f4f9'],[1,1,1],'#c4dff0',0],[16.4,['#4a88c8','#9fc1da','#f3d8a9','#ffe7b8'],[1.02,.94,.8],'#efd4aa',0],[18.1,['#46307c','#bd4f7c','#fa874e','#ffd080'],[1,.72,.58],'#f2986a',.12],[19.4,['#15184a','#463379','#9d4d7f','#e6876a'],[.56,.49,.7],'#674583',.65],[21.3,['#070b26','#111c4b','#1f2e66','#38487d'],[.32,.38,.65],'#1c2b5e',1],[24,['#060a22','#0f1a47','#1c2c62','#34457a'],[.3,.37,.64],'#1b2a5c',1]];
export function light(hour){hour=((hour%24)+24)%24;let i=0;while(i<HOURS.length-2&&hour>=HOURS[i+1][0])i++;const a=HOURS[i],b=HOURS[i+1],t=clamp((hour-a[0])/(b[0]-a[0]));return{hour,sky:a[1].map((c,k)=>mx(rgb(c),rgb(b[1][k]),t)),L:mx(a[2],b[2],t),haze:mx(rgb(a[3]),rgb(b[3]),t),night:mix(a[4],b[4],t)}}

/* ---------- the environment handed to every moving thing ---------- */
function makeEnv(c,S,st,p){
  const G=st.hour==null?null:light(st.hour==='day'?6+p*24:st.hour),D=st.D||20,memo=new Map();
  const E={c,p,D,G,st,wind:st.wind??1,night:G?G.night:(S.stars||S.dark?1:0),scene:S,
    tone(hex,d=.5,w){const k=hex+d+(w||'');let v=memo.get(k);if(!v){v=rgb(hex);if(G){v=v.map((q,i)=>Math.min(255,q*G.L[i]));v=mx(v,G.haze,(1-d)*.34);if(w)v=mx(v,mx(G.sky[1],G.sky[2],.35),w*1.75)}memo.set(k,v)}return v},
    col:(hex,d,a,w)=>css(E.tone(hex,d,w),a),raw:(hex,a)=>css(rgb(hex),a),
    osc:(k,ph=0)=>Math.sin(TAU*(k*p+ph)),            /* k must be whole */
    k:sec=>Math.max(1,Math.round(D/sec)),              /* whole cycles of about sec seconds */
    life(ph){const q=frac(p+ph);return[q,Math.min(1,Math.sin(q*Math.PI)*1.6)]},  /* fades in, lives, fades out */
    lamp:a=>G?a*clamp(G.night*1.35):a};
  /* where the sun or moon is */
  const hz=S.hz||600;
  if(G){const up=(G.hour-5.9)/12.8;if(up>-.03&&up<1.03){const q=clamp(up);E.sun={x:W*(.12+.76*q),y:hz+20-Math.sin(q*Math.PI)*(hz-120),r:mix(56,34,Math.sin(q*Math.PI)),c:css(mx(rgb('#ffcf80'),rgb('#fffdf0'),Math.sin(q*Math.PI))),glow:1}}
    else{const q=clamp(((G.hour-18.7+24)%24)/11.2);E.sun={x:W*(.14+.72*q),y:hz+34-Math.sin(q*Math.PI)*(hz-140),r:32,c:'#f6f1dc',moon:1}}}
  else if(S.sun)E.sun={...S.sun,moon:S.sun.flat,glow:!S.sun.flat};
  return E}
function drawSun(E){const s=E.sun,c=E.c;if(!s)return;const b=1+.05*E.osc(E.k(7));const g=c.createRadialGradient(s.x,s.y,s.r*.5,s.x,s.y,s.r*(s.moon?3:4.2)*b);const m=s.c[0]==='#'?rgb(s.c):s.c.match(/\d+/g).map(Number);g.addColorStop(0,css(m,s.moon?.38:.62));g.addColorStop(.4,css(m,s.moon?.12:.22));g.addColorStop(1,css(m,0));c.fillStyle=g;c.fillRect(s.x-s.r*5,s.y-s.r*5,s.r*10,s.r*10);c.fillStyle=css(m);c.beginPath();c.arc(s.x,s.y,s.r,0,TAU);c.fill();if(s.moon){c.fillStyle='rgba(120,125,160,.22)';[[-.3,-.2,.22],[.25,.25,.28],[.2,-.42,.13],[-.35,.4,.12]].forEach(([x,y,r])=>{c.beginPath();c.arc(s.x+x*s.r,s.y+y*s.r,r*s.r,0,TAU);c.fill()})}}

/* ---------- things that move ---------- */
const item=(n,draw)=>({n,draw});
export const clouds=(seed,n,y0,y1,o={})=>{const r=rng(seed),L=Array.from({length:n},(_,i)=>({x:(i+.2+r()*.7)/n*2100-250,y:y0+r()*(y1-y0),w:(o.w||150)*(.6+r()*.8),ph:(i*.618)%1,v:.7+r()*.6,b:Array.from({length:4},(_,j)=>[(j-1.5)*.5+r()*.16,.3+.3*Math.sin((j+.7)/4*Math.PI)+r()*.1])}));
  return item('Clouds',(E,d)=>{const c=E.c;L.forEach(k=>{const[q,a]=E.life(k.ph),x=k.x+(q-.5)*E.D*11*k.v*E.wind;c.globalAlpha=a*(o.a??.75);c.fillStyle=E.col(o.c||'#ffffff',d);c.beginPath();k.b.forEach(([bx,br])=>{c.moveTo(x+(bx+br)*k.w,k.y);c.arc(x+bx*k.w,k.y,br*k.w*.62,0,Math.PI,true)});c.moveTo(x+k.w*1.12,k.y);c.ellipse(x,k.y,k.w*1.12,k.w*.075,0,0,TAU,true);c.fill()});c.globalAlpha=1})};
export const mist=(seed,y,h,o={})=>{const r=rng(seed),L=Array.from({length:o.n||7},(_,i)=>[r()*2200-300,y+(r()-.5)*h,330+r()*380,(i*.618)%1]);
  return item('Mist',(E,d)=>{const c=E.c;L.forEach(([x,yy,w,ph])=>{const[q,a]=E.life(ph),X=x+(q-.5)*E.D*8*E.wind,g=c.createRadialGradient(0,0,0,0,0,1);const v=E.tone(o.c||'#ffffff',d);g.addColorStop(0,css(v,(o.a??.5)*a));g.addColorStop(1,css(v,0));c.save();c.translate(X,yy);c.scale(w,h*.5);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()})})};
export const water=(y0,y1,g,o={})=>{const r=rng(o.seed||5),n=o.n||70,L=Array.from({length:n},(_,i)=>{const q=Math.pow(r(),1.6);return{y:y0+4+q*(Math.min(y1,960)-y0),x:r()*2300-350,w:(18+r()*70)*(.45+q*1.5),h:1.2+q*2.6,ph:r(),k:1+(i%2)}});
  return item('Water',(E,d)=>{const c=E.c,G=c.createLinearGradient(0,y0,0,Math.min(y1,920));g.forEach(([s,q])=>G.addColorStop(s,E.col(q,Math.max(d,.6),1,.32)));c.fillStyle=G;c.fillRect(X0-200,y0,2680,y1-y0);
    const s=E.sun;if(s&&s.y<y0+40){const m=s.c[0]==='#'?rgb(s.c):s.c.match(/\d+/g).map(Number);c.fillStyle=css(m);for(let i=0;i<26;i++){const q=i/26,y=y0+3+q*q*(Math.min(y1,900)-y0),w=(s.r*(.5+q*2.1))*(.65+.35*E.osc(E.k(2.4)+(i%3),i*.37));c.globalAlpha=(s.moon?.3:.5)*(1-q*.75);c.beginPath();c.ellipse(s.x+E.osc(E.k(3)+(i%2),i*.21)*8*(1+q),y,Math.max(3,w),1.6+q*4,0,0,TAU);c.fill()}}
    c.fillStyle=E.G?css(E.G.sky[3]):(o.gc||'#ffffff');L.forEach(l=>{const q=frac(E.p*l.k+l.ph),a=Math.sin(q*Math.PI);c.globalAlpha=a*a*(o.ga??.42);const w=l.w*(.5+a*.6);c.beginPath();c.ellipse(l.x+(q-.5)*26*E.wind,l.y,w,l.h,0,0,TAU);c.fill()});c.globalAlpha=1})};
/* a broken-up mirror image: fn draws the thing upright, y is the waterline */
export const reflect=(fn,y,h,o={})=>item('Water',(E,d)=>{const c=E.c,n=o.n||16,sq=o.sq||.8;for(let i=0;i<n;i++){const q=i/n,yy=y+q*h;c.save();if(o.clip){c.clip(o.clip)}c.beginPath();c.rect(X0-100,yy,2480,h/n+.6);c.clip();c.transform(1,0,0,-sq,E.osc(E.k(3.2)+(i%3),i*.23)*(1.5+q*(o.wob||9)),y*(1+sq));c.globalAlpha=(o.a??.34)*(1-q*.7);fn(E,d);c.restore()}});
export const birds=(seed,n,x,y,o={})=>{const r=rng(seed),L=Array.from({length:n},(_,i)=>[-Math.abs(i-n/2|0)*26-r()*16,(i-n/2)*13+r()*12,.8+r()*.4,r()]);
  return item('Birds',(E,d)=>{const c=E.c,full=E.D>=14,s=o.s||1;let X,a=1;if(full)X=X0+frac(E.p+(x-X0)/2500)*2500;else{const[q,f]=E.life(.35);X=x+(q-.5)*E.D*34;a=f}c.strokeStyle=E.col(o.c||'#2a2438',d);c.lineCap='round';c.globalAlpha=a*(1-E.night*.75);L.forEach(([bx,by,z,ph])=>{const f=E.osc(Math.round(E.D*1.5),ph),X1=X+bx*s,Y=y+by*s+E.osc(1,ph)*9,w=9*z*s;c.lineWidth=2.1*s;c.beginPath();c.moveTo(X1-w,Y-f*w*.55);c.quadraticCurveTo(X1-w*.4,Y-w*.35-f*2,X1,Y);c.quadraticCurveTo(X1+w*.4,Y-w*.35-f*2,X1+w,Y-f*w*.55);c.stroke()});c.globalAlpha=1})};
export const flag=(x,y,s,col,o={})=>item('Flags',(E,d)=>{const c=E.c,k=E.k(1.5);c.strokeStyle=E.col(o.pole||'#3b1d33',d);c.lineWidth=2.4*s;c.beginPath();c.moveTo(x,y+(o.h||44)*s);c.lineTo(x,y);c.stroke();c.fillStyle=E.col(col,Math.max(d,.8));const w=(o.w||34)*s,h=(o.fh||18)*s,f=q=>E.osc(k,x*.01-q*.7)*q*5*s*E.wind;c.beginPath();c.moveTo(x,y);for(let i=1;i<=8;i++)c.lineTo(x+w*i/8,y+f(i/8)+(o.tri===false?0:h/2*i/8));for(let i=o.tri===false?8:7;i>=0;i--)c.lineTo(x+w*i/8,y+h-(o.tri===false?0:h/2*i/8)+f(i/8));c.fill()});
export const palm=(x,y,h,lean,o={})=>item('Trees',(E,d)=>{const c=E.c,sw=(E.osc(E.k(5),x*.0013)*.022+E.osc(E.k(2.6),x*.002)*.007)*h*E.wind,tx=x+lean+sw,ty=y-h,w=o.w||h*.034;c.fillStyle=E.col(o.t||'#5a4630',d);const mxp=x+lean*.2+sw*.3,my=y-h*.6;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(mxp-w*.6,my,tx-w*.38,ty);c.lineTo(tx+w*.38,ty);c.quadraticCurveTo(mxp+w*.6,my,x+w,y);c.fill();
    const n=o.n||9,l=h*(o.l||.44);for(let i=0;i<n;i++){const a=-Math.PI*1.04+i/(n-1)*Math.PI*1.08,s2=E.osc(E.k(2.4),i*.19+x*.001)*.05*E.wind,A=a+s2+sw/h*1.4,ex=tx+Math.cos(A)*l,ey=ty+Math.sin(A)*l*.55+l*.36+s2*l*.4,cx=tx+Math.cos(A)*l*.55,cy=ty+Math.sin(A)*l*.62-l*.24;c.fillStyle=E.col(i%2?(o.f||'#2d6a2f'):mixHex(o.f||'#2d6a2f','#0c2a16',.28),d);c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(cx,cy-l*.05,ex,ey);c.quadraticCurveTo(cx,cy+l*.17,tx,ty+l*.03);c.fill()}
    c.fillStyle=E.col('#6b4a2a',d);[[-.5,.3],[.4,.5],[0,.9]].forEach(([a,b])=>{c.beginPath();c.arc(tx+a*w*1.6,ty+b*w*1.8,w*.8,0,TAU);c.fill()})});
export const rowboat=(x,y,s,o={})=>item('Boats',(E,d)=>{const c=E.c,X=x+E.osc(1,o.ph||0)*(o.drift??46),Y=y+E.osc(E.k(3.4),x*.01)*2.6*s,t=E.osc(E.k(3.4),x*.01+.2)*.018;c.save();c.translate(X,Y);c.rotate(t);c.scale(s,s);c.fillStyle=E.col(o.c||'#2a1830',d);c.beginPath();c.moveTo(-92,-16);c.quadraticCurveTo(0,24,92,-16);c.lineTo(74,-1);c.quadraticCurveTo(0,8,-74,-1);c.fill();if(o.man!==false){const a=E.osc(E.k(3),x*.01);c.beginPath();c.roundRect(-7,-42,13,34,5);c.fill();c.beginPath();c.arc(-1+a*1.5,-49,7,0,TAU);c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(2,-32);c.lineTo(22+a*9,-20);c.moveTo(14+a*12,-40);c.lineTo(34-a*13,12);c.stroke()}if(o.lamp){c.fillStyle=E.raw('#ffd27a',E.lamp(.95));c.beginPath();c.arc(60,-22,4,0,TAU);c.fill();glow(E,60,-22,34,'#ffb347',.45)}c.restore()});
export function glow(E,x,y,r,hex,a){const c=E.c;a=E.lamp(a);if(a<.01)return;const v=rgb(hex),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,css(v,a));g.addColorStop(1,css(v,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
export const windows=(seed,n,x0,x1,y0,y1,o={})=>{const r=rng(seed),P=Array.from({length:6},()=>new Path2D()),w=o.w||3,h=o.h||4;for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0);if(o.keep&&!o.keep(x,y))continue;P[i%6].rect(x,y,w,h)}return item('Lights',E=>{E.c.fillStyle=E.raw(o.c||'#ffd27a');P.forEach((q,i)=>{E.c.globalAlpha=E.lamp(o.a??.85)*(.62+.38*E.osc(E.k(5)+(i%3),i*.17));E.c.fill(q)});E.c.globalAlpha=1})};
export const lampRow=(L,o={})=>item('Lights',E=>L.forEach(([x,y,r],i)=>{const f=.9+.1*E.osc(E.k(2)+(i%4),i*.31);glow(E,x,y,r*4*f,o.c||'#ffb347',.6*f);E.c.fillStyle=E.raw('#fff0bd',E.lamp(1)||.35);E.c.beginPath();E.c.arc(x,y,r,0,TAU);E.c.fill()}));
export const smoke=(x,y,o={})=>item('Smoke',(E,d)=>{const c=E.c;for(let i=0;i<9;i++){const q=frac(E.p*E.k(6)+i/9),r=(o.r||7)*(1+q*3.4);c.globalAlpha=(1-q)*Math.min(1,q*6)*(o.a||.4);c.fillStyle=E.col(o.c||'#e9e4ee',d);c.beginPath();c.arc(x+q*(o.dx||50)*E.wind+E.osc(E.k(4),i*.2)*4,y-q*(o.dy||90),r,0,TAU);c.fill()}c.globalAlpha=1});

/* ---------- weather over the whole picture ---------- */
const WX={rain:(E,n,s,w,h)=>{const c=E.c,k=E.k(.75),r=rng(3);c.strokeStyle='rgba(225,236,250,.5)';c.lineCap='round';for(let i=0;i<n*5;i++){const z=.5+r()*.8,q=frac(r()+E.p*k),x=r()*(w+200*s)-60*s-q*70*s,y=q*(h+90*s)-50*s;c.globalAlpha=.25+z*.35;c.lineWidth=1.5*z*s;c.beginPath();c.moveTo(x,y);c.lineTo(x-7*z*s,y+34*z*s);c.stroke()}},
 snow:(E,n,s,w,h)=>{const c=E.c,r=rng(4);c.fillStyle='#fff';for(let i=0;i<n*4;i++){const z=.4+r(),k=Math.max(1,Math.round(E.D/14*z)),q=frac(r()+E.p*k),x=r()*w+E.osc(1+(i%3),r())*24*s*z,y=q*(h+20*s)-10*s;c.globalAlpha=.45+z*.35;c.beginPath();c.arc(x,y,2.5*z*s,0,TAU);c.fill()}},
 petals:(E,n,s,w,h)=>{const c=E.c,r=rng(6);for(let i=0;i<n*1.4;i++){const z=.6+r()*.8,k=Math.max(1,Math.round(E.D/13*z)),o=r(),q=frac(o+E.p*k),x=frac(r()+E.p*k*.0)*w*1.2-q*w*.18+E.osc(2,o)*30*s,y=q*(h+30*s)-15*s;c.fillStyle=i%3?'#ffc4d2':'#fff0f3';c.globalAlpha=.9;c.save();c.translate(x,y);c.rotate(TAU*(E.p*(1+(i%3))+o));c.scale(1,.55+.4*E.osc(3,o));c.beginPath();c.ellipse(0,0,6.5*z*s,3.9*z*s,0,0,TAU);c.fill();c.restore()}},
 fireflies:(E,n,s,w,h)=>{const c=E.c,r=rng(8);for(let i=0;i<n*.8;i++){const x=r()*w+E.osc(1,r())*38*s,y=h*(.45+r()*.52)+E.osc(2,r())*20*s,a=Math.max(0,E.osc(E.k(3)+(i%3),r()));const g=c.createRadialGradient(x,y,0,x,y,15*s);g.addColorStop(0,`rgba(240,255,150,${a})`);g.addColorStop(.18,`rgba(225,245,110,${a*.65})`);g.addColorStop(1,'rgba(220,240,90,0)');c.fillStyle=g;c.fillRect(x-15*s,y-15*s,30*s,30*s)}},
 lanterns:(E,n,s,w,h)=>{const c=E.c,r=rng(9);for(let i=0;i<n*.55;i++){const z=.35+r()*.9,[q,a]=E.life(r()),x=r()*w+E.osc(1,r())*22*s,y=h*(.08+r()*.72)-(q-.5)*E.D*9*s*z,u=12*z*s;c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,u*3.4);g.addColorStop(0,'rgba(255,170,70,.55)');g.addColorStop(1,'rgba(255,150,60,0)');c.fillStyle=g;c.fillRect(x-u*3.4,y-u*3.4,u*6.8,u*6.8);c.fillStyle='#ffb553';c.beginPath();c.moveTo(x-u*.62,y+u*.8);c.bezierCurveTo(x-u*1.05,y-u*.6,x-u*.7,y-u,x,y-u);c.bezierCurveTo(x+u*.7,y-u,x+u*1.05,y-u*.6,x+u*.62,y+u*.8);c.fill();c.fillStyle='#fff2c0';c.beginPath();c.ellipse(x,y+u*.45,u*.34,u*.34,0,0,TAU);c.fill()}},
 dust:(E,n,s,w,h)=>{const c=E.c,r=rng(12);for(let i=0;i<n*2;i++){const[q,a]=E.life(r()),z=r();c.globalAlpha=a*.5;c.fillStyle='#ffe3b0';c.beginPath();c.ellipse(r()*w+(q-.5)*E.D*42*s,h*(.55+r()*.45)+E.osc(2,z)*8*s,(5+z*13)*s,1.1*s,0,0,TAU);c.fill()}}};
export const WEATHER=['none',...Object.keys(WX)];

const STAR=(()=>{const r=rng(99);return Array.from({length:230},()=>[r(),r()*.62,r()*1.5+.5,r()])})();
let grainTile;const grain=()=>{if(!grainTile){grainTile=document.createElement('canvas');grainTile.width=grainTile.height=256;const x=grainTile.getContext('2d'),d=x.createImageData(256,256),r=rng(77);for(let i=0;i<d.data.length;i+=4){const v=r()<.5?0:255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=r()*9}x.putImageData(d,0,0)}return grainTile};

/* Draw one frame. st: {hour,D,cam,wind,weather,amount,hide,grain,zoom,pan} */
export function render(c,w,h,S,st,p){
  p=frac(p);const E=makeEnv(c,S,st,p),G=E.G,hide=st.hide||new Set(),base=Math.max(w/W,h/H);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  const g=c.createLinearGradient(0,0,0,h*.78);if(G)G.sky.forEach((q,i)=>g.addColorStop([0,.42,.78,1][i],css(q)));else S.sky.forEach(([o,q])=>g.addColorStop(o,q));c.fillStyle=g;c.fillRect(0,0,w,h);
  const sa=G?G.night:S.stars?1:0;if(sa>.02&&!hide.has('Stars')){c.fillStyle='#fff';STAR.forEach(([x,y,s,o],i)=>{c.globalAlpha=sa*(.45+.45*E.osc(E.k(4)+(i%4),o));c.beginPath();c.arc(x*w,y*h,s*base*.95,0,TAU);c.fill()});c.globalAlpha=1}
  const cam=st.cam??.6,z=(st.zoom||1)*(1.035+.02*cam*(1-Math.cos(TAU*p))/2),fx=800+(st.pan||0)*380*(1-1/((st.zoom||1)*1.25)),fy=450+((st.zoom||1)-1)*60;
  for(const L of S.layers){const s=base*(1+(z-1)*(.35+.65*L.d)),ox=w/2-fx*s-Math.sin(TAU*p)*34*cam*base*(.12+L.d),oy=h/2-fy*s-Math.sin(TAU*p+1)*7*cam*base*(.2+L.d);
    c.setTransform(s,0,0,s,ox,oy);
    for(const it of L.items){const n=it.n||L.n;if(n&&hide.has(n))continue;c.globalAlpha=1;
      if(it.sun){if(!hide.has('Sun and moon'))drawSun(E);continue}
      if(it.draw){c.save();it.draw(E,L.d);c.restore();continue}
      const a=it.lamp?E.lamp(it.a??1):(it.a??1);if(a<=0)continue;c.globalAlpha=a;const col=q=>it.lamp?q:E.col(q,L.d,1,it.w);
      if(it.s){c.strokeStyle=col(it.s);c.lineWidth=it.lw||2;c.lineCap=c.lineJoin='round';c.stroke(it.p)}
      else{if(it.g){const[x0,y0,x1,y1,sp]=it.g,l=c.createLinearGradient(x0,y0,x1,y1);sp.forEach(([o,q])=>l.addColorStop(o,col(q)));c.fillStyle=l}else c.fillStyle=col(it.f);c.fill(it.p,it.eo?'evenodd':'nonzero')}}}
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  if(WX[st.weather]){c.save();WX[st.weather](E,Math.round(24+100*(st.amount??.5)),base,w,h);c.restore();c.globalAlpha=1}
  if(st.grain!==false){c.fillStyle=c.createPattern(grain(),'repeat');c.fillRect(0,0,w,h)}
}
/* the names of the parts a scene has, for the show and hide list */
export const parts=S=>{const o=['Sun and moon','Stars'],s=new Set(o);S.layers.forEach(L=>L.items.forEach(i=>{const n=i.n||L.n;if(n)s.add(n)}));return[...s]};
