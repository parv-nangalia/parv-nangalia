/* Storytelling widgets. Each one is W.name(box): it fills the box, reads its colours from CSS (--a accent, --b second, --ink, --paper) and pauses when off screen. */
{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches, TAU=Math.PI*2;
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const rand=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}, mix=(a,b,t)=>a+(b-a)*t;
const css=(el,n,d)=>getComputedStyle(el).getPropertyValue(n).trim()||d;
function stage(box,ratio,draw,label){
  const c=h('canvas','wcv');c.style.aspectRatio=ratio;c.setAttribute('role','img');c.setAttribute('aria-label',label);box.append(c);
  const x=c.getContext('2d');let vis=true,t0=performance.now(),run=false;
  const col=()=>({a:css(box,'--a','#d33'),b:css(box,'--b','#fa0'),ink:css(box,'--ink','#111'),paper:css(box,'--wbg','#fff'),line:css(box,'--ink','#111')});
  let C=null;
  const frame=now=>{run=false;if(!c.isConnected)return;const w=c.clientWidth,ht=c.clientHeight;
    if(w){const d=Math.min(devicePixelRatio||1,2);if(c.width!==Math.round(w*d)||c.height!==Math.round(ht*d)){c.width=Math.round(w*d);c.height=Math.round(ht*d)}
      C=C||col();x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,ht);draw(x,w,ht,RM?2:(now-t0)/1000,C)}
    if(vis&&!RM)kick()};
  const kick=()=>{if(!run){run=true;requestAnimationFrame(frame)}};
  const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)kick()});io.observe(c);
  const ro=new ResizeObserver(()=>kick());ro.observe(c);kick();
  c.kick=kick;return c;
}
const chips=(box,items,cur,on,label)=>{const r=h('div','chips');r.setAttribute('role','group');if(label)r.setAttribute('aria-label',label);items.forEach(([id,t])=>{const b=h('button','chip',t);b.setAttribute('aria-pressed',id===cur);b.onclick=()=>{[...r.children].forEach(k=>k.setAttribute('aria-pressed',k===b));on(id)};r.append(b)});box.append(r);return r};
const say=(box,t)=>{const p=h('p','wcap',t||'');p.setAttribute('aria-live','polite');box.append(p);return p};
const pt=(c,e)=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*c.clientWidth,(e.clientY-r.top)/r.height*c.clientHeight]};
const inside=(p,q)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const[a,b]=q[i],[c,d]=q[j];if((b>p[1])!==(d>p[1])&&p[0]<(c-a)*(p[1]-b)/(d-b)+a)r=!r}return r};
const slider=(box,name,min,max,val,step,on)=>{const l=h('label','sl'),s=h('span','',name),i=h('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=val;i.oninput=()=>on(+i.value);l.append(s,i);box.append(l);return i};

window.W={
/* ---------- VastraAI: pattern, mesh, drape, print ---------- */
vastra(box){
  let s=0,goal=0,auto=!RM,print='cloud';const S=512,tex=h('canvas');tex.width=tex.height=S;const tx=tex.getContext('2d');
  function paint(C){tx.clearRect(0,0,S,S);const r=rand(4);
    if(print==='cloud'){tx.fillStyle='#ece3d0';tx.fillRect(0,0,S,S);tx.lineWidth=2.2;for(let i=0;i<70;i++){const x=r()*S,y=r()*S*.42,R=22+r()*26;tx.fillStyle=['#b9ced1','#a5bfc4','#cbdcdc'][i%3];tx.strokeStyle='#59757b';tx.beginPath();tx.arc(x,y,R,0,TAU);tx.fill();tx.stroke();tx.beginPath();for(let k=0;k<30;k++){const a=k*.45,q=R*(1-k/32);tx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}tx.stroke()}}
    if(print==='buti'){tx.fillStyle=C.a;tx.fillRect(0,0,S,S);for(let y=0;y<12;y++)for(let x=0;x<12;x++){const X=x*44+(y%2)*22+10,Y=y*44+14;tx.fillStyle='#fff';for(let k=0;k<6;k++){tx.beginPath();tx.ellipse(X+Math.cos(k*TAU/6)*7,Y+Math.sin(k*TAU/6)*7,5,3,k*TAU/6,0,TAU);tx.fill()}tx.fillStyle=C.b;tx.beginPath();tx.arc(X,Y,3.5,0,TAU);tx.fill()}}
    if(print==='ikat'){tx.fillStyle='#1d1a2b';tx.fillRect(0,0,S,S);for(let y=-1;y<9;y++)for(let x=0;x<128;x++){const v=Math.abs(((x+8)%32)-16);tx.fillStyle=[C.b,'#fff',C.a][((y%3)+3)%3];const j=r()*9;tx.fillRect(x*4,y*60+v*2.6+j,3.4,24+r()*6)}}
    if(print==='plain'){tx.fillStyle=C.b;tx.fillRect(0,0,S,S)}}
  /* three panels, each a grid between two edges, in assembled coordinates (0..1 wide) */
  const lerp=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)];
  const panels=[
    {n:42,m:20,off:[0,0],rot:0,f(u,v){const top=.13+.055*Math.sin(clamp((u-.28)/.44)*Math.PI)*(u>.28&&u<.72?1:0)+Math.abs(u-.5)*.09,l=v<.28?mix(.29,.315,v/.28):.315-.012*Math.sin((v-.28)*4),r=1-l;return[mix(l,r,u),mix(top,.93+.012*Math.sin(u*Math.PI),v)]}},
    {n:20,m:9,off:[-.1,.05],rot:-.22,f(u,v){return lerp(lerp([.29,.175],[.315,.385],v),lerp([.07,.345],[.145,.49],v),u)}},
    {n:20,m:9,off:[.1,.05],rot:.22,f(u,v){return lerp(lerp([.71,.175],[.685,.385],v),lerp([.93,.345],[.855,.49],v),u)}}];
  let C0;
  const c=stage(box,'4/3',(x,w,H,t,C)=>{
    if(!C0){C0=C;paint(C)} if(auto){goal=Math.min(3,t*.55);if(goal>=3)auto=false;r.value=goal}s+=(goal-s)*.14;
    const k=Math.min(w,H*1.12),ox=(w-k)/2,oy=(H-k*.98)/2-k*.02, sep=1-ss(0,1,s),mesh=ss(.25,1,s)*(1-ss(2,2.7,s)),fold=ss(1,2,s),fill=ss(1.9,2.9,s);
    x.lineJoin='round';
    if(sep>.02){x.globalAlpha=sep*.16;x.strokeStyle=C.ink;x.lineWidth=1;for(let i=0;i<w;i+=k/16){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke()}for(let i=0;i<H;i+=k/16){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}x.globalAlpha=1}
    panels.forEach((P,pi)=>{
      const mid=P.f(.5,.5),pos=[],shd=[];
      for(let j=0;j<=P.m;j++)for(let i=0;i<=P.n;i++){let[a,b]=P.f(i/P.n,j/P.m);const ang=P.rot*sep,dx=a-mid[0],dy=b-mid[1];
        a=mid[0]+dx*Math.cos(ang)-dy*Math.sin(ang)+P.off[0]*sep;b=mid[1]+dx*Math.sin(ang)+dy*Math.cos(ang)+P.off[1]*sep;
        const q=j/P.m,ph=a*26+Math.sin(b*7+pi)*1.6+Math.sin(t*.9)*.5,z=Math.sin(ph)*(.2+q*.8)+.5*Math.sin(a*11-b*15+t*.6);
        a+=fold*.007*q*Math.sin(t*1.1+b*6);b+=fold*.006*q*Math.sin(a*30);pos.push([ox+a*k,oy+b*k,a,b]);shd.push(z)}
      const N=P.n+1,edge=[];for(let i=0;i<=P.n;i++)edge.push(pos[i]);for(let j=1;j<=P.m;j++)edge.push(pos[j*N+P.n]);for(let i=P.n-1;i>=0;i--)edge.push(pos[P.m*N+i]);for(let j=P.m-1;j>0;j--)edge.push(pos[j*N]);
      const outline=()=>{x.beginPath();edge.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath()};
      outline();x.fillStyle=sep>.5?C.paper:'#f1eee6';x.fill();
      if(fill>.01){x.save();outline();x.clip();x.globalAlpha=fill;x.drawImage(tex,ox+(P.off[0]*sep)*k,oy+.08*k,k,k*.9);x.restore();x.globalAlpha=1}
      for(let j=0;j<P.m;j++)for(let i=0;i<P.n;i++){const A=j*N+i,q=[A,A+1,A+N+1,A+N],G=pi?4:3,mq=[A,A+Math.min(G,P.n-i),0,A+N];
        if(fold>.02){const d=(shd[q[1]]-shd[q[0]])+(shd[q[2]]-shd[q[3]]);x.fillStyle=d>0?'#fff':'#0a0820';x.globalAlpha=clamp(Math.abs(d)*.62,0,.4)*fold*(d>0?.6:1);x.beginPath();q.forEach((n,e)=>e?x.lineTo(pos[n][0],pos[n][1]):x.moveTo(pos[n][0],pos[n][1]));x.closePath();x.fill();x.globalAlpha=1}
        if(mesh>.02&&i%G===0&&(i+j)/(P.n+P.m)<ss(.2,1,s)*1.05){x.globalAlpha=mesh*.8;x.strokeStyle=C.a;x.lineWidth=.9;x.beginPath();x.moveTo(pos[mq[0]][0],pos[mq[0]][1]);x.lineTo(pos[mq[1]][0],pos[mq[1]][1]);x.lineTo(pos[mq[3]][0],pos[mq[3]][1]);x.closePath();x.stroke();x.globalAlpha=1}}
      outline();x.strokeStyle=C.ink;x.lineWidth=1.8;x.stroke();
      if(sep>.05){x.globalAlpha=sep;x.setLineDash([5,4]);x.lineWidth=1;const cx=edge.reduce((a,p)=>a+p[0],0)/edge.length,cy=edge.reduce((a,p)=>a+p[1],0)/edge.length;x.beginPath();edge.forEach((p,i)=>{const X=cx+(p[0]-cx)*1.045,Y=cy+(p[1]-cy)*1.045;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath();x.stroke();x.setLineDash([]);x.beginPath();x.moveTo(cx,cy-k*.07);x.lineTo(cx,cy+k*.07);x.moveTo(cx-4,cy-k*.07+7);x.lineTo(cx,cy-k*.07);x.lineTo(cx+4,cy-k*.07+7);x.stroke();x.fillStyle=C.ink;x.font='600 13px sans-serif';x.textAlign='center';x.fillText(['Front','Sleeve','Sleeve'][pi],cx,cy+k*.07+18);x.globalAlpha=1}
    });
    if(fold>.3){x.globalAlpha=fold;x.strokeStyle=C.ink;x.lineWidth=k*.013;x.beginPath();x.moveTo(ox+.405*k,oy+.145*k);x.quadraticCurveTo(ox+.5*k,oy+.245*k,ox+.595*k,oy+.145*k);x.stroke();x.globalAlpha=1}
    cap.textContent=['Pattern: three flat pieces, seam allowance and all.','Mesh: every piece becomes triangles.','Drape: gravity gets a say.','Print: pick one and it follows the folds.'][Math.round(clamp(s,0,3))];
  },'A T-shirt going from flat pattern to finished garment');
  const row=h('div','wrow');box.append(row);const r=slider(row,'Pattern to print',0,3,0,.01,v=>{auto=false;goal=v;c.kick()});
  chips(box,[['cloud','Cloud'],['buti','Buti'],['ikat','Ikat'],['plain','Plain']],print,v=>{print=v;paint(C0);auto=false;goal=3;r.value=3;c.kick()},'Print');
  const cap=say(box);
},
/* ---------- AntiHealth: the habit is the background ---------- */
anti(box){
  let m='smoke';const n={smoke:1,pour:1,scroll:1},eased={smoke:1,pour:1,scroll:1};let off=0,last=0;
  const c=stage(box,'16/10',(x,w,H,t,C)=>{
    const dt=Math.min(.05,t-last);last=t;for(const k in n)eased[k]+=(n[k]-eased[k])*.05;const e=eased[m];
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0c1312');g.addColorStop(1,'#070b0a');x.fillStyle=g;x.fillRect(0,0,w,H);
    if(m==='smoke'){const L=w*.34,ex=w*.5,ey=H*.8;
      for(let s=0;s<Math.min(26,5+e*3);s++){x.beginPath();const amp=w*(.02+.012*e);for(let i=0;i<=60;i++){const q=i/60,y=ey-q*H*(.62+.03*Math.min(e,6)),k=Math.pow(q,1.6);const X=ex+Math.sin(q*5-t*1.1+s*.18)*amp*k*4+Math.sin(q*13-t*1.9+s*.35)*amp*k*(.6+s*.12)+(s-6)*k*w*.006*e*.5;i?x.lineTo(X,y):x.moveTo(X,y)}
        x.strokeStyle='#ffe6d6';x.globalAlpha=.05+.09/(1+s*.12);x.lineWidth=1.2+s*.25;x.stroke()}x.globalAlpha=1;
      const hz=clamp(e/14)*.34;x.fillStyle=`rgba(214,200,190,${hz})`;x.fillRect(0,0,w,H*.55);
      x.save();x.translate(ex,ey);x.rotate(.16);const burn=clamp(e/12)*.4,len=L*(1-burn);x.fillStyle='#cfcac0';x.fillRect(6,-7,len*.72,14);x.fillStyle='#e9e5dc';x.fillRect(10,-7,len*.72,6);x.fillStyle='#c98b55';x.fillRect(6+len*.72,-7,L*.28,14);x.fillStyle='#8d877f';x.fillRect(-10,-7,16,14);const gl=x.createRadialGradient(4,0,0,4,0,34);gl.addColorStop(0,'rgba(255,120,50,.95)');gl.addColorStop(1,'rgba(255,90,30,0)');x.fillStyle=gl;x.fillRect(-40,-40,80,80);x.restore()}
    if(m==='pour'){const lvl=H*(1-clamp(.06+e*.075,0,.86)),bx=w*.66;
      x.fillStyle='#d9922e';x.globalAlpha=.9;x.beginPath();x.moveTo(bx-4,H*.2);for(let i=0;i<=20;i++)x.lineTo(bx-7+Math.sin(i*.8+t*6)*1.6,H*.2+(lvl-H*.2)*i/20);for(let i=20;i>=0;i--)x.lineTo(bx+7*(1-i/40)+Math.sin(i*.7+t*5)*1.6,H*.2+(lvl-H*.2)*i/20);x.fill();
      x.beginPath();x.moveTo(0,H);for(let i=0;i<=40;i++)x.lineTo(i/40*w,lvl+Math.sin(i*.5+t*2.2)*5+Math.exp(-Math.pow((i/40*w-bx)/60,2))*-7);x.lineTo(w,H);x.closePath();const lg=x.createLinearGradient(0,lvl,0,H);lg.addColorStop(0,'#e7a63e');lg.addColorStop(1,'#7a3f0e');x.fillStyle=lg;x.fill();x.globalAlpha=.5;x.fillStyle='#ffe3a3';for(let i=0;i<26;i++){const q=(i*.618+t*.09*(1+i%3))%1;x.beginPath();x.arc((i*97%w),H-(H-lvl)*q,1.5+i%3,0,TAU);x.fill()}x.globalAlpha=1;
      x.save();x.translate(bx,H*.2);x.rotate(-2.25+Math.sin(t*.8)*.02);x.fillStyle='#22452f';x.beginPath();x.roundRect(-9,-H*.17,18,H*.17,3);x.fill();x.beginPath();x.roundRect(-26,-H*.62,52,H*.48,14);x.fill();x.fillStyle='#b7a0ff';x.fillRect(-26,-H*.5,52,H*.19);x.restore()}
    if(m==='scroll'){off+=dt*(40+e*70)*(1+Math.max(0,Math.sin(t*1.7))*2.5);const pw=Math.min(w*.42,H*.62),px=(w-pw)/2,cd=H*.4,cols=['#7dd7d2','#f6ad84','#b7a0ff','#ccf56d','#ff7a90'];
      const gc=cols[Math.floor(off/cd/3)%5],gg=x.createRadialGradient(w/2,H/2,20,w/2,H/2,w*.6);gg.addColorStop(0,gc+'66');gg.addColorStop(1,'transparent');x.fillStyle=gg;x.fillRect(0,0,w,H);
      x.save();x.beginPath();x.roundRect(px,H*.05,pw,H*.9,18);x.clip();x.fillStyle='#101817';x.fill();const st=Math.floor(off/cd);for(let i=-1;i<4;i++){const k=st+i,y=H*.05+i*cd-(off%cd)+10,q=cols[Math.floor(k/3)%5];x.fillStyle='#fff';x.globalAlpha=.5;x.beginPath();x.arc(px+20,y+12,8,0,TAU);x.fill();x.fillRect(px+34,y+8,pw*.4,7);x.globalAlpha=.85;x.fillStyle=q;x.beginPath();x.roundRect(px+10,y+28,pw-20,cd*.66,8);x.fill();x.globalAlpha=.25;x.fillStyle='#000';x.beginPath();x.arc(px+pw/2+Math.sin(k)*30,y+28+cd*.33,cd*(.1+.08*Math.abs(Math.sin(k*2))),0,TAU);x.fill()}x.globalAlpha=1;x.restore();x.strokeStyle='#3a4644';x.lineWidth=4;x.beginPath();x.roundRect(px,H*.05,pw,H*.9,18);x.stroke()}
  },'An animated background that grows with every habit you log');
  const T={smoke:['Log a cigarette',v=>`${v} logged. Lung function is measured in a clinic, so we won’t guess it from this.`],pour:['Log a glass of wine',v=>`${v} logged, ${(v*150*.12*.789).toFixed(1)} g of alcohol. That’s volume × strength × 0.789.`],scroll:['Log 15 minutes',v=>`${v*15} minutes logged. We count the time. How it felt is yours to say.`]};
  chips(box,[['smoke','Smoking'],['pour','Alcohol'],['scroll','Doomscrolling']],m,v=>{m=v;up();c.kick()},'Habit');
  const row=h('div','wrow'),b=h('button','btn'),z=h('button','btn ghost','Start over');row.append(b,z);box.append(row);const cap=say(box);
  const up=()=>{b.textContent=T[m][0];cap.textContent=T[m][1](n[m])};b.onclick=()=>{n[m]=Math.min(12,n[m]+1);up();c.kick()};z.onclick=()=>{n[m]=0;up();c.kick()};up();
},
/* ---------- GyaanDweep: a paper boat between islets ---------- */
gyaan(box){
  const SUB={space:['Space','#11164a','#0a0b26','#c9b8ff','#ece2ff'],health:['Health','#bff2e2','#8edcc3','#2fb592','#ffffff'],history:['History','#f1dcae','#c99c62','#b98336','#f9e2a8'],science:['Science','#0d4a50','#062a30','#27cdbb','#8ff5e6']};
  const N={you:[.08,.78,'You'],dns:[.23,.58,'Route 53'],cdn:[.38,.72,'CloudFront'],s3:[.46,.88,'S3'],alb:[.54,.57,'Load balancer'],ecs:[.7,.72,'App service'],db:[.88,.56,'PostgreSQL'],fn:[.87,.87,'Lambda']};
  const R={read:['Read an article',['you','dns','cdn','alb','ecs','db','ecs','alb','cdn','you'],{cdn:'CloudFront looks in its cache. Not there, so on we go.',alb:'The load balancer picks a healthy server.',ecs:'The app builds the page in a container.',db:'PostgreSQL hands over the article.',you:'Back home with a page to read.',dns:'Route 53 knows the address.'}],
    pic:['Load an image',['you','dns','cdn','s3','cdn','you'],{dns:'Route 53 knows the address.',cdn:'CloudFront keeps a copy for the next reader.',s3:'S3 has the original file.',you:'Home in five hops. The servers never woke up.'}],
    tr:['Translate it',['you','dns','cdn','alb','ecs','fn','ecs','alb','cdn','you'],{dns:'Route 53 knows the address.',cdn:'Not a cached page, so on we go.',alb:'The load balancer picks a healthy server.',ecs:'The app hands the slow work to someone else.',fn:'A Lambda job asks for the translation.',you:'Home, in the reader’s language.'}]};
  let sub='space',req='read',p=0,go=true;
  const c=stage(box,'16/10',(x,w,H,t,C)=>{
    const[,s1,s2,i1,i2]=SUB[sub],dark=sub==='space'||sub==='science',ink=dark?'#fff':'#1f2430';
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,s1);g.addColorStop(1,s2);x.fillStyle=g;x.fillRect(0,0,w,H);
    const r=rand(9);x.fillStyle=ink;for(let i=0;i<60;i++){x.globalAlpha=(.2+.5*r())*(dark?1:.25);x.fillRect(r()*w,r()*H*.55,1.6,1.6)}x.globalAlpha=1;
    x.fillStyle=dark?'rgba(255,255,255,.09)':'rgba(255,255,255,.4)';for(let k=0;k<3;k++){x.beginPath();x.moveTo(0,H);for(let i=0;i<=30;i++)x.lineTo(i/30*w,H*(.6+k*.12)+Math.sin(i*.6+t*(.6+k*.2)+k)*4);x.lineTo(w,H);x.fill()}
    /* the island */
    const ix=w*.5,iy=H*.3+Math.sin(t*.9)*5,R0=Math.min(w*.16,H*.26),blob=(rx,ry,y,col)=>{x.fillStyle=col;x.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,k=1+.09*Math.sin(a*3+1)+.05*Math.cos(a*5);x.lineTo(ix+Math.cos(a)*rx*k,iy+y+Math.sin(a)*ry*k)}x.fill()};
    x.fillStyle=i1;x.globalAlpha=.55;x.beginPath();x.moveTo(ix-R0*.85,iy+10);x.lineTo(ix+R0*.85,iy+10);x.lineTo(ix+R0*.2,iy+R0*.95);x.lineTo(ix-R0*.12,iy+R0*1.1);x.closePath();x.fill();x.globalAlpha=1;blob(R0*1.05,R0*.42,12,i1);blob(R0,R0*.38,0,i2);blob(R0*.68,R0*.24,0,i1);
    /* an open book on it */
    x.save();x.translate(ix,iy-R0*.12);const B=R0*.5;for(const s of[-1,1]){x.fillStyle='#fff';x.strokeStyle='#1f2430';x.lineWidth=2;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(s*B*.5,-B*.28,s*B,-B*.08);x.lineTo(s*B,-B*.75);x.quadraticCurveTo(s*B*.5,-B*.95,0,-B*.66);x.closePath();x.fill();x.stroke();x.lineWidth=1.4;x.globalAlpha=.5;for(let i=0;i<3;i++){x.beginPath();x.moveTo(s*B*.16,-B*(.24+i*.15));x.quadraticCurveTo(s*B*.5,-B*(.42+i*.15),s*B*.86,-B*(.3+i*.14));x.stroke()}x.globalAlpha=1}x.restore();
    const orb=['#ffb95e','#5fd4ff','#ff7f9f'];orb.forEach((q,i)=>{const a=t*.4+i*2.1;x.fillStyle=q;x.beginPath();x.arc(ix+Math.cos(a)*R0*1.7,iy-R0*.2+Math.sin(a)*R0*.55,R0*.1*(1-i*.18),0,TAU);x.fill()});
    /* route */
    const path=R[req][1],P=k=>[N[k][0]*w,N[k][1]*H];x.setLineDash([2,7]);x.lineCap='round';x.lineWidth=2.4;x.strokeStyle=ink;x.globalAlpha=.6;x.beginPath();path.forEach((k,i)=>{const[a,b]=P(k);i?x.lineTo(a,b):x.moveTo(a,b)});x.stroke();x.setLineDash([]);x.globalAlpha=1;
    x.font=`600 ${w<520?11:13}px sans-serif`;x.textAlign='center';for(const k in N){const[a,b]=P(k),used=path.includes(k);x.globalAlpha=used?1:.35;x.fillStyle=i1;x.beginPath();x.ellipse(a,b+4,w*.036,H*.026,0,0,TAU);x.fill();x.fillStyle=i2;x.beginPath();x.ellipse(a,b,w*.034,H*.022,0,0,TAU);x.fill();x.fillStyle=ink;x.fillText(N[k][2],clamp(a,34,w-34),b+H*.026+15);x.globalAlpha=1}
    if(go){p=RM?path.length-1:p+.016;if(p>=path.length-1){p=path.length-1;go=false}}
    const i=Math.min(path.length-2,Math.floor(p)),f=ss(.12,.88,p-i),A=P(path[i]),B2=P(path[i+1]),bx=mix(A[0],B2[0],f),by=mix(A[1],B2[1],f)-13-Math.sin(f*Math.PI)*8+Math.sin(t*4)*1.5,dir=B2[0]>=A[0]?1:-1,z=Math.max(11,w*.022);
    x.save();x.translate(bx,by);x.scale(dir,1);x.rotate(Math.sin(t*3)*.06);x.strokeStyle='#1f2430';x.lineWidth=1.6;x.lineJoin='round';x.fillStyle='#ff5a3c';x.beginPath();x.moveTo(-z*.55,0);x.lineTo(0,-z*1.25);x.lineTo(z*.55,0);x.closePath();x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(-z*1.3,-z*.12);x.lineTo(z*1.3,-z*.12);x.lineTo(z*.75,z*.6);x.lineTo(-z*.75,z*.6);x.closePath();x.fill();x.stroke();x.restore();
    const at=path[Math.min(path.length-1,Math.round(p))];const back=p>path.length/2&&at!=='you';cap.textContent=p<.4?'A paper boat leaves with your request.':back&&(at==='cdn'||at==='alb'||at==='ecs')?'And back the way it came.':R[req][2][at]||'';
  },'A paper boat sailing between small islands named after cloud services');
  const sail=()=>{p=0;go=true;c.kick()};
  chips(box,Object.entries(R).map(([k,v])=>[k,v[0]]),req,v=>{req=v;sail()},'Request');
  chips(box,Object.entries(SUB).map(([k,v])=>[k,v[0]]),sub,v=>{sub=v;c.kick()},'Island');
  const cap=say(box);
},
/* ---------- GeoFence ---------- */
geo(box){
  const Z=[{n:'Whitefield Restricted Yard',c:'#e23b2e',p:[[.66,.16],[.88,.2],[.86,.46],[.68,.42]]},{n:'Indiranagar Delivery Zone',c:'#2f6bde',p:[[.36,.12],[.55,.16],[.53,.4],[.35,.36]]},{n:'Silk Board Toll Gantry',c:'#f2b705',p:[[.28,.6],[.5,.58],[.52,.84],[.3,.86]]}];
  let truck=[.14,.5],tgt=[.14,.5],drag=false,draw=null,ev=[],inn=new Set(),idle=true,ping=[],ang=0;
  const log=(z,k)=>{ev.unshift([z,k,new Date()]);ev=ev.slice(0,4);ping.push([...truck,0,z.c]);feed.replaceChildren(...ev.map(([z,k,d])=>{const li=h('li');li.style.setProperty('--z',z.c);li.append(h('b','',k),h('span','',' '+z.n+' '),h('time','',d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'})));return li}))};
  const c=stage(box,'16/10',(x,w,H,t)=>{
    if(idle&&!RM)tgt=[.5+.4*Math.sin(t*.42-1.6),.42+.3*Math.sin(t*.61+.4)];
    const dx=(tgt[0]-truck[0]),dy=(tgt[1]-truck[1]);truck[0]+=dx*.09;truck[1]+=dy*.09;if(Math.hypot(dx,dy)>.004){let a=Math.atan2(dy*H,dx*w),d=a-ang;d=Math.atan2(Math.sin(d),Math.cos(d));ang+=d*.15}
    x.fillStyle='#e6ebdf';x.fillRect(0,0,w,H);x.fillStyle='#a9d3e6';x.beginPath();x.ellipse(w*.7,H*.78,w*.09,H*.09,.3,0,TAU);x.fill();x.fillStyle='#cfe0bd';x.beginPath();x.ellipse(w*.12,H*.18,w*.1,H*.12,0,0,TAU);x.fill();
    const road=(p,l)=>{for(const[q,cc]of[[l+3,'#c6cbbd'],[l,'#fff']]){x.strokeStyle=cc;x.lineWidth=q;x.lineCap='round';x.beginPath();x.moveTo(p[0]*w,p[1]*H);x.bezierCurveTo(p[2]*w,p[3]*H,p[4]*w,p[5]*H,p[6]*w,p[7]*H);x.stroke()}};
    for(let i=0;i<7;i++){road([i/6,-.05,i/6+.03,.3,i/6-.03,.7,i/6+.02,1.05],3);road([-.05,i/6+.04,.3,i/6,.7,i/6+.05,1.05,i/6],3)}road([-.05,.52,.3,.4,.6,.62,1.05,.5],9);road([.58,-.05,.5,.4,.64,.6,.6,1.05],9);
    [...Z].forEach(z=>{const on=inside(truck,z.p);x.beginPath();z.p.forEach((p,i)=>i?x.lineTo(p[0]*w,p[1]*H):x.moveTo(p[0]*w,p[1]*H));x.closePath();x.fillStyle=z.c;x.globalAlpha=on?.42:.2;x.fill();x.globalAlpha=1;x.strokeStyle=z.c;x.lineWidth=on?3.5:2;x.stroke();const cx=z.p.reduce((a,p)=>a+p[0],0)/z.p.length*w,ty=Math.min(...z.p.map(p=>p[1]))*H-7;x.font=`600 ${w<520?10:12.5}px sans-serif`;x.textAlign='center';x.fillStyle='#14181c';x.fillText(z.n,cx,ty);
      if(on&&!inn.has(z)){inn.add(z);log(z,'Entered')}else if(!on&&inn.has(z)){inn.delete(z);log(z,'Left')}});
    ping=ping.filter(p=>(p[2]+=.02)<1);ping.forEach(p=>{x.globalAlpha=1-p[2];x.strokeStyle=p[3];x.lineWidth=3;x.beginPath();x.arc(p[0]*w,p[1]*H,14+p[2]*60,0,TAU);x.stroke();x.globalAlpha=1});
    if(draw){x.strokeStyle='#14181c';x.setLineDash([6,5]);x.lineWidth=2;x.beginPath();draw.forEach((p,i)=>i?x.lineTo(p[0]*w,p[1]*H):x.moveTo(p[0]*w,p[1]*H));x.stroke();x.setLineDash([]);x.fillStyle='#14181c';draw.forEach(p=>{x.beginPath();x.arc(p[0]*w,p[1]*H,5,0,TAU);x.fill()})}
    x.save();x.translate(truck[0]*w,truck[1]*H);x.rotate(ang);const s=Math.max(.8,w/760);x.scale(s,s);x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.roundRect(-20,-8,44,22,5);x.fill();x.fillStyle='#fff';x.strokeStyle='#14181c';x.lineWidth=2;x.beginPath();x.roundRect(-22,-11,30,22,3);x.fill();x.stroke();x.fillStyle='#f2b705';x.beginPath();x.roundRect(9,-10,14,20,4);x.fill();x.stroke();x.fillStyle='#bfe3f2';x.fillRect(16,-7,4,14);x.restore();
  },'A map with coloured zones and a truck you can drag');
  c.style.touchAction='none';c.style.cursor='grab';
  const nn=e=>{const[a,b]=pt(c,e);return[a/c.clientWidth,b/c.clientHeight]};
  c.onpointerdown=e=>{const p=nn(e);if(draw){draw.push(p);if(draw.length===4){Z.push({n:'Your zone',c:'#8b3fd1',p:draw});draw=null;d.textContent='Draw a zone';cap.textContent='Your zone is live. Drag the truck into it.'}else cap.textContent=`${4-draw.length} more corner${draw.length===3?'':'s'}.`;c.kick();return}idle=false;drag=true;tgt=p;try{c.setPointerCapture(e.pointerId)}catch(_){ }c.kick()};
  c.onpointermove=e=>{if(drag)tgt=nn(e)};c.onpointerup=c.onpointercancel=()=>drag=false;
  const row=h('div','wrow'),d=h('button','btn','Draw a zone');row.append(d);box.append(row);d.onclick=()=>{idle=false;tgt=[...truck];draw=draw?null:[];d.textContent=draw?'Cancel':'Draw a zone';cap.textContent=draw?'Tap four corners on the map.':''};
  const cap=say(box,''),feed=h('ul','feed');feed.setAttribute('aria-label','Live alerts');box.append(feed);
},
/* ---------- résumé projects ---------- */
forest(box){
  const P=['Read SMS','Camera','Contacts','Draw over apps','Install packages','Location','Run at start','Internet'],w=[2.6,.7,1.2,2.4,2.8,.8,1.1,.2],on=new Set([7,1]),r=rand(12),T=Array.from({length:9},()=>({k:P.map(()=>.45+r()*1.1),th:2.5+r()*2.4}));
  const f=h('div','forest');box.append(f);const trees=T.map(()=>{const s=h('div','tree');s.innerHTML='<svg viewBox="0 0 60 70" aria-hidden="true"><path d="M27 44h6v24h-6z" fill="#7a4a2a"/><path class="lf" d="M30 3 52 30H42l14 18H4l14-18H8z"/></svg><span></span>';f.append(s);return s});
  const c=h('div','chips');box.append(c);P.forEach((p,i)=>{const b=h('button','chip',p);b.setAttribute('aria-pressed',on.has(i));b.onclick=()=>{on.has(i)?on.delete(i):on.add(i);b.setAttribute('aria-pressed',on.has(i));up()};c.append(b)});const cap=say(box);
  function up(){let bad=0;T.forEach((t,i)=>{const v=[...on].reduce((a,k)=>a+w[k]*t.k[k],0)>t.th;bad+=v;trees[i].classList.toggle('bad',v);trees[i].lastChild.textContent=v?'Unsafe':'Safe'});cap.textContent=`${bad} of 9 trees say unsafe. Verdict: ${bad>4?'don’t install it':'looks fine'}. (A toy forest; the real one reads far more than permissions.)`}up();
},
lips(box){
  const V={a:[.62,.62],e:[.8,.3],i:[.86,.2],o:[.42,.62],u:[.28,.36],m:[.6,.02],b:[.6,.02],p:[.6,.02],f:[.66,.1],v:[.66,.1],w:[.26,.26],q:[.26,.26],l:[.62,.34],t:[.68,.2],d:[.68,.22],s:[.76,.12],z:[.76,.12],r:[.5,.28]};
  let word='namaste',cur=[.6,.05],t0=null,idx=-1;
  const c=stage(box,'16/9',(x,w,H,t,C)=>{if(t0==null)t0=t;const n=(t-t0)/.34,i=Math.floor(n),L=word.length;if(n>L+3)t0=t;const g=i<L?(V[word[i]]||[.62,.24]):[.6,.02];idx=i<L?i:-1;cur=cur.map((v,k)=>v+(g[k]-v)*.24);
    const cx=w/2,cy=H*.44,W=w*.34*cur[0]+w*.05,O=H*.36*cur[1],up=H*.09;x.fillStyle='#2a0c14';x.beginPath();x.moveTo(cx-W,cy);x.quadraticCurveTo(cx,cy-O*1.15,cx+W,cy);x.quadraticCurveTo(cx,cy+O*1.5,cx-W,cy);x.fill();
    if(O>H*.07){x.save();x.clip();x.fillStyle='#fff';x.fillRect(cx-W*.6,cy-O*.8,W*1.2,O*.42);x.fillStyle='#e0637a';x.beginPath();x.ellipse(cx,cy+O*.85,W*.5,O*.45,0,0,TAU);x.fill();x.restore()}
    x.fillStyle=C.a;x.beginPath();x.moveTo(cx-W*1.12,cy);x.bezierCurveTo(cx-W*.6,cy-O*.6-up*1.7,cx-W*.2,cy-O*.6-up*2,cx,cy-O*.6-up*1.25);x.bezierCurveTo(cx+W*.2,cy-O*.6-up*2,cx+W*.6,cy-O*.6-up*1.7,cx+W*1.12,cy);x.quadraticCurveTo(cx,cy-O*1.15,cx-W*1.12,cy);x.fill();x.beginPath();x.moveTo(cx-W*1.12,cy);x.quadraticCurveTo(cx,cy+O*1.5,cx+W*1.12,cy);x.quadraticCurveTo(cx+W*.5,cy+O*.8+up*2.3,cx,cy+O*.8+up*2.3);x.quadraticCurveTo(cx-W*.5,cy+O*.8+up*2.3,cx-W*1.12,cy);x.fill();
    x.fillStyle='#29b36b';for(let k=0;k<14;k++){const a=k/14*TAU,yy=Math.sin(a);x.beginPath();x.arc(cx+Math.cos(a)*W*1.12,cy+yy*(yy<0?O*.6+up*1.45:O*.8+up*2),3,0,TAU);x.fill()}
    x.textAlign='center';x.font=`700 ${Math.min(30,w/14)}px sans-serif`;[...word].forEach((l,k)=>{x.fillStyle=k===idx?C.a:C.ink;x.globalAlpha=k===idx?1:.45;x.fillText(l,cx+(k-(word.length-1)/2)*Math.min(30,w/14)*.86,H*.94);x.globalAlpha=1})},'A mouth forming each letter of a word');
  const l=h('label','sl txt'),i=h('input');i.type='text';i.maxLength=12;i.value=word;i.id='lipword';l.append(h('span','','Your word'),i);box.append(l);i.oninput=()=>{word=i.value.toLowerCase().replace(/[^a-z]/g,'')||'namaste';t0=null;c.kick()};
},
shop(box){
  const S=['Login','Users','Products','Orders'],up=S.map(()=>[true,true]),g=h('div','shop'),els=[];
  S.forEach((n,i)=>{const d=h('div','svc');d.append(h('b','',n));const r=h('div','srv');up[i].forEach((_,k)=>{const b=h('button','box','Server '+(k+1));b.setAttribute('aria-pressed','true');b.onclick=()=>{up[i][k]=!up[i][k];b.setAttribute('aria-pressed',up[i][k]);cap.textContent=`${n}, server ${k+1} is ${up[i][k]?'back. Eureka lists it again.':'off. Eureka stops sending work there.'}`};r.append(b);(els[i]=els[i]||[]).push(b)});d.append(r);g.append(d)});box.append(g);
  const row=h('div','wrow'),o=h('button','btn','Place an order');row.append(o);box.append(row);const cap=say(box,'Every service has two servers.');
  o.onclick=async()=>{o.disabled=true;for(let i=0;i<4;i++){const k=up[i].indexOf(true);if(k<0){cap.textContent=`Stopped at ${S[i]}: both servers are off. The others are fine and waiting.`;o.disabled=false;return}els[i][k].classList.add('hit');cap.textContent=`${S[i]}: server ${k+1} answered.`;await new Promise(r=>setTimeout(r,RM?80:480));els[i][k].classList.remove('hit')}cap.textContent='Order placed.';o.disabled=false};
},
social(box){
  const nm=['Parv','Asha','Kabir','Meera','Zoya','Dev','Ira','Rohan','Tara','Neel','Uma','Arjun'],r=rand(21),P=nm.map((n,i)=>i?{n,x:.5+Math.cos(i*2.4)*(.17+.27*(i/12)),y:.47+Math.sin(i*2.4)*(.19+.2*(i/12))}:{n,x:.5,y:.5}),E=new Set(['1-4','2-5','3-6','4-7','5-8','6-9','7-10','8-11','1-9']),me=new Set();
  const nb=i=>nm.map((_,j)=>j).filter(j=>j!==i&&(E.has(i+'-'+j)||E.has(j+'-'+i)||(i===0&&me.has(j))||(j===0&&me.has(i))));let wave=-1;
  const reach=()=>{const D={0:0};let q=[0];while(q.length){const a=q.shift();if(D[a]<2)nb(a).forEach(b=>{if(!(b in D)){D[b]=D[a]+1;q.push(b)}})}return D};
  const c=stage(box,'16/10',(x,w,H,t,C)=>{const D=reach(),pos=P.map((p,i)=>[p.x*w+Math.sin(t*.7+i)*4,p.y*H+Math.cos(t*.8+i)*4]);const ln=(a,b,k)=>{x.strokeStyle=k?C.a:C.ink;x.globalAlpha=k?1:.22;x.lineWidth=k?3:1.5;x.beginPath();x.moveTo(...pos[a]);x.lineTo(...pos[b]);x.stroke();x.globalAlpha=1};E.forEach(e=>{const[a,b]=e.split('-').map(Number);ln(a,b,a in D&&b in D&&D[a]!==D[b])});me.forEach(b=>ln(0,b,1));if(wave>=0){wave+=.03;if(wave>3)wave=-1;x.strokeStyle=C.b;x.globalAlpha=clamp(1-wave/3);x.lineWidth=4;x.beginPath();x.arc(...pos[0],wave*w*.2,0,TAU);x.stroke();x.globalAlpha=1}
    P.forEach((p,i)=>{const R=Math.max(16,w*.034)*(i?1:1.3);x.fillStyle=i===0?C.a:i in D?C.b:C.paper;x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.arc(...pos[i],R,0,TAU);x.fill();x.stroke();x.fillStyle=C.ink;x.textAlign='center';x.font='600 13px sans-serif';x.fillText(p.n,pos[i][0],pos[i][1]+R+15)})},'A small network of people');
  c.style.cursor='pointer';c.onclick=e=>{const[a,b]=pt(c,e);let k=-1,d=1e9;P.forEach((p,i)=>{const q=Math.hypot(p.x*c.clientWidth-a,p.y*c.clientHeight-b);if(q<d){d=q;k=i}});if(k>0&&d<50){me.has(k)?me.delete(k):me.add(k);wave=0;tell();c.kick()}};
  const row=h('div','wrow'),b=h('button','btn','Add a random friend');b.onclick=()=>{const f=[...Array(11).keys()].map(i=>i+1).filter(i=>!me.has(i));if(f.length){me.add(f[Math.floor(Math.random()*f.length)]);wave=0;tell();c.kick()}};row.append(b);box.append(row);
  const cap=say(box),tell=()=>cap.textContent=me.size?`${me.size} friend${me.size>1?'s':''}. A post reaches ${Object.keys(reach()).length-1} of 11 people.`:'No friends yet. Your post reaches no one.';tell();
},
kabaad(box){
  const I=[['Old phone',.18],['Laptop',2.1],['Charger tangle',.4],['CRT TV',14],['Keyboard',.8],['Radio',1.2],['Earphones',.03],['Router',.35]],on=new Set(),g=h('div','drawer');box.append(g);
  const D=['M22 6h16v48H22zM26 12h8M30 48h0','M12 14h36v24H12zM6 42h48l-4 6H10z','M14 18c30-14 30 22 6 12s8 26 26 8M46 38l6 6','M6 12h48v34H6zM12 18h28v22H12zM47 22h0M47 30h0M18 46v6M42 46v6','M4 22h52v18H4zM10 28h4M20 28h4M30 28h4M40 28h4M16 35h28','M6 20h48v28H6zM14 34a7 7 0 1 0 14 0a7 7 0 1 0-14 0M36 28h12M36 34h12M44 20L52 6','M14 34c0-24 32-24 32 0M10 34h8v12h-8zM42 34h8v12h-8z','M8 32h44v14H8zM16 32V10M44 32V10M16 39h0M24 39h0'];
  I.forEach(([n,k],i)=>{const b=h('button','jnk');b.innerHTML=`<svg viewBox="0 0 60 60" aria-hidden="true"><path d="${D[i]}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;b.append(h('span','',n));b.setAttribute('aria-pressed','false');b.onclick=()=>{on.has(i)?on.delete(i):on.add(i);b.setAttribute('aria-pressed',on.has(i));up()};g.append(b)});const cap=say(box),up=()=>{const k=[...on].reduce((a,i)=>a+I[i][1],0);cap.textContent=on.size?`${on.size} thing${on.size>1?'s':''}, about ${k<1?Math.round(k*1000)+' g':k.toFixed(1)+' kg'} that won’t reach a landfill.`:'The pickup is empty.'};up();
},
/* ---------- Landscapes: draw your own ---------- */
land(box){
  let hour=17.5,rough=.5,seed=11;
  const nz=s=>{const r=rand(s),v=Array.from({length:256},()=>r()*2-1);return x=>{const i=Math.floor(x),f=x-i,u=(1-Math.cos(f*Math.PI))/2,q=k=>v[((k%256)+256)%256];return q(i)*(1-u)+q(i+1)*u}};
  const K=[[0,'#0b1033','#2b2f63','#3c4478'],[5.5,'#2a2a66','#e58a8a','#5d5a92'],[7,'#6fa3dc','#ffd9a8','#6d86b5'],[12,'#3f8fdc','#d7eefb','#5f86a8'],[16.5,'#5f97d2','#ffe1ad','#6c7fae'],[18.3,'#4a2f73','#ff8a4f','#6b4a86'],[20,'#161641','#6d3f78','#3b356b'],[24,'#0b1033','#2b2f63','#3c4478']];
  const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mc=(a,b,t)=>{a=hx(a);b=hx(b);return'#'+a.map((v,i)=>Math.round(mix(v,b[i],t)).toString(16).padStart(2,'0')).join('')};
  const c=stage(box,'16/9',(x,w,H,t)=>{let i=0;while(i<K.length-2&&hour>K[i+1][0])i++;const f=clamp((hour-K[i][0])/(K[i+1][0]-K[i][0])),[A,B,D]=[1,2,3].map(k=>mc(K[i][k],K[i+1][k],f));const g=x.createLinearGradient(0,0,0,H*.75);g.addColorStop(0,A);g.addColorStop(1,B);x.fillStyle=g;x.fillRect(0,0,w,H);
    const night=clamp(Math.max(6-hour,hour-18.8)/1.4),r=rand(5);x.fillStyle='#fff';for(let k=0;k<90;k++){x.globalAlpha=night*(.3+.6*r());x.fillRect(r()*w,r()*H*.6,1.7,1.7)}x.globalAlpha=1;
    const sun=(hour-6)/12.6,sx=w*(.08+.84*sun),sy=H*(.66-.5*Math.sin(clamp(sun)*Math.PI));if(sun>-.05&&sun<1.05){const q=x.createRadialGradient(sx,sy,4,sx,sy,w*.16);q.addColorStop(0,'rgba(255,240,200,.9)');q.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=q;x.fillRect(0,0,w,H);x.fillStyle='#fff6dc';x.beginPath();x.arc(sx,sy,w*.026,0,TAU);x.fill()}else{x.fillStyle='#f3f0ff';x.beginPath();x.arc(w*.76,H*.2,w*.02,0,TAU);x.fill()}
    for(let l=0;l<6;l++){const n=nz(seed*13+l*7),d=l/5,base=H*(.46+d*.4),amp=H*(.3-.2*d)*(.45+rough*.8),pts=[];for(let px=0;px<=w+4;px+=4){const u=px/w*(2.2+l*.9)+t*.004*l+l*9;let y=0,a=1,fr=1,m=0;for(let o=0;o<6;o++){y+=(1-Math.abs(n(u*fr+o*17)))*a;m+=a;a*=.32+rough*.26;fr*=2.1}pts.push([px,base-(y/m-.45)*amp])}
      x.beginPath();x.moveTo(0,H);pts.forEach(p=>x.lineTo(...p));x.lineTo(w,H);x.fillStyle=mc(mc(B,D,.35+d*.6),'#0c1024',d*d*.72);x.fill();
      if(l===1){x.beginPath();pts.forEach((p,k)=>k?x.lineTo(...p):x.moveTo(...p));for(let k=pts.length-1;k>=0;k--){const[p,y]=pts[k];x.lineTo(p,Math.max(y,Math.min(y+H*.09,H*.47+n(k*.3)*H*.02)))}x.fillStyle=mc('#ffffff',B,.25);x.globalAlpha=.85;x.fill();x.globalAlpha=1}}
  },'A mountain range drawn from noise');
  const row=h('div','wrow');box.append(row);slider(row,'Hour',0,24,hour,.1,v=>{hour=v;c.kick()});slider(row,'Roughness',0,1,rough,.01,v=>{rough=v;c.kick()});const b=h('button','btn','New range');b.onclick=()=>{seed++;c.kick()};row.append(b);
},
/* ---------- Sound studio ---------- */
studio(box){
  const M=window.music,NOTE={0:'Sa',1:'re',2:'Re',3:'ga',4:'Ga',5:'ma',7:'Pa',8:'dha',9:'Dha',10:'ni',12:'Sa'};
  const g=[2,null,3,null,4,null,3,2,null,null,1,null,0,null,2,null];let beat=-1,data;
  const top=h('div','wrow'),play=h('button','btn big','Play');top.append(play);box.append(top);
  const sc=stage(top,'8/1',(x,w,H,t,C)=>{const an=M.analyser(),n=56,on=M.isOn();if(an&&on){data=data||new Uint8Array(an.frequencyBinCount);an.getByteFrequencyData(data)}for(let i=0;i<n;i++){const v=on&&data?data[Math.floor(Math.pow(i/n,1.7)*200)+1]/255:.1+.05*Math.sin(i*.5+t*2),q=Math.max(3,v*H);x.fillStyle=i%7===0?C.b:C.a;x.fillRect(i*w/n+1,(H-q)/2,w/n-2,q)}},'Sound levels');
  const wrap=h('div','scroll'),gr=h('div','grid');wrap.append(gr);box.append(wrap);
  function grid(){const S=[...M.raga.sc,12];gr.replaceChildren();for(let r=S.length-1;r>=0;r--){gr.append(h('b','',NOTE[S[r]]+(r===5?'’':'')));for(let i=0;i<16;i++){const b=h('button');b.dataset.i=i;b.setAttribute('aria-label',`${NOTE[S[r]]}, step ${i+1}`);b.setAttribute('aria-pressed',g[i]===r);b.onclick=()=>{g[i]=g[i]===r?null:r;M.setRiff(g);grid();mark()};gr.append(b)}}}
  const mark=()=>gr.querySelectorAll('button').forEach(b=>b.classList.toggle('now',M.isOn()&&Math.floor(b.dataset.i/4)===beat%4));
  M.setRiff(g);grid();
  const r2=h('div','wrow');box.append(r2);const mk=(t,f)=>{const b=h('button','btn ghost',t);b.onclick=f;r2.append(b);return b};
  mk('Surprise me',()=>{let k=2;for(let i=0;i<16;i++){k=clamp(k+[-2,-1,-1,1,1,2][Math.floor(Math.random()*6)],0,5);g[i]=Math.random()<.5||i===0?k:null}M.setRiff(g);grid()});mk('Clear',()=>{g.fill(null);M.setRiff(g);grid()});mk('Tihai',()=>M.isOn()?M.tihai():play.click());
  chips(box,Object.entries(M.RAGAS).map(([k,v])=>[k,`${v.name}, ${v.time}`]),'bhupali',v=>{const go=()=>{M.setRaga(v);grid();cap.textContent=`Raag ${M.raga.name}, sung at ${M.raga.time}.`};M.isOn()?M.tihai(go):go()},'Raga');
  chips(box,[['sitar','Sitar'],['sarod','Sarod'],['santoor','Santoor']],M.lead,v=>M.setLead(v),'Lead instrument');
  const lay=h('div','chips');lay.setAttribute('aria-label','Layers');Object.keys(M.layers).forEach(k=>{const b=h('button','chip',k[0].toUpperCase()+k.slice(1));b.setAttribute('aria-pressed',M.layers[k]);b.onclick=()=>{M.layers[k]=!M.layers[k];b.setAttribute('aria-pressed',M.layers[k])};lay.append(b)});box.append(lay);
  const r3=h('div','wrow');box.append(r3);slider(r3,'Tempo',100,130,120,1,v=>M.setBpm(v));slider(r3,'Clean to dusty',0,1,.35,.01,v=>M.setVibe(v));
  const cap=say(box,'Raag Bhupali, sung at evening.');
  play.onclick=()=>{if(!M.isOn())M.jump(12);M.toggle();play.textContent=M.isOn()?'Pause':'Play';sc.kick()};
  M.hooks.state=on=>{play.textContent=on?'Pause':'Play';if(!on){beat=-1;mark()}dispatchEvent(new CustomEvent('music',{detail:on}))};M.hooks.beat=b=>{beat=b;mark();dispatchEvent(new CustomEvent('beat',{detail:b}))};if(M.isOn())play.textContent='Pause';
}};

/* ---------- one project, in the same order everywhere: story, widget, images, links, plan, contribute ---------- */
const sec=(c,t)=>{const s=h('section',c);if(t)s.append(h('h3','',t));return s};
const planHelp=(A,p)=>{
  const pl=sec('plan','The plan'),ol=h('ol');p.plan.forEach(([a,b])=>{const li=h('li');li.append(h('b','',a),h('span','',b));ol.append(li)});pl.append(ol);
  const he=sec('help','How you can contribute'),ul=h('ul');p.help.forEach(x=>ul.append(h('li','',x)));const m=h('a','btn','Email me about '+p.name);m.href=`mailto:${SITE.mail}?subject=${encodeURIComponent('I’d like to help with '+p.name)}`;he.append(ul,m,h('p','addr',SITE.mail));
  A.append(pl,he);
};
/* hourglass badge for work in progress */
const badge=(t,big)=>{const b=h('span','bdg'+(big?' big':''));b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12M6 21h12M7.5 3v3.2c0 2.4 4.5 4 4.5 5.8 0-1.8 4.5-3.4 4.5-5.8V3M7.5 21v-3.2c0-2.4 4.5-4 4.5-5.8 0 1.8 4.5 3.4 4.5 5.8V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';b.append(h('b','',t));return b};
const stack=S=>{const s=sec('stack','Built with'),d=h('dl');S.forEach(([k,v])=>{const r=h('div',/^Next/.test(k)?'nx':'');r.append(h('dt','',k.replace(/^Next: (.)/,(_,c)=>c.toUpperCase())),h('dd','',v));d.append(r)});s.append(d);return s};
const askFor=a=>{const s=sec('ask',a.t);s.append(h('p','',a.p));const b=h('a','btn',a.b);b.href=`mailto:${SITE.mail}?subject=${encodeURIComponent(a.s)}`;b.target='_blank';b.rel='noreferrer';const c=h('button','btn','Copy my email');c.dataset.copy=SITE.mail;const r=h('p','btns');r.append(b,c);s.append(r);return s};
const arch=a=>{const s=sec('arch',a.title);s.append(h('p','how',a.how));
  if(a.kind==='layers'){const d=h('div','lay');a.rows.forEach(([t,B,big])=>{const r=h('div','row'+(big?' hi':''));r.append(h('h4','',t));const g=h('div','bx');B.forEach(([n,sub,nx])=>{const b=h('div','b'+(nx?' nx':''));b.append(h('b','',n));if(sub)b.append(h('span','',sub));else if(nx)b.append(h('span','','planned'));g.append(b)});r.append(g);d.append(r)});s.append(d)}
  else{const e=h('div','envs');a.envs.forEach(([n,L])=>{const c=h('div');c.append(h('h4','',n));const u=h('ul');L.forEach(x=>u.append(h('li','',x)));c.append(u);e.append(c)});const o=h('ol','rel');a.steps.forEach(([n,x,nx])=>{const l=h('li',nx?'nx':'');l.append(h('b','',n),h('span','',x));o.append(l)});s.append(o,e)}
  return s};
const linkRow=L=>{const r=h('p','btns');L.forEach(([t,u])=>{if(u){const a=h('a','btn',t);a.href=u;a.target='_blank';a.rel='noreferrer';r.append(a)}});return r};
const steps=(t,L)=>{const pl=sec('plan',t),ol=h('ol');L.forEach(([a,b])=>{const li=h('li');li.append(h('b','',a),h('span','',b));ol.append(li)});pl.append(ol);return pl};
const demo=(P,name,t,how)=>{const w=sec('wid',t);w.append(h('p','how',how));const bx=h('div','wbox');w.append(bx);P.append(w);requestAnimationFrame(()=>W[name](bx))};
window.renderProject=(p,base='',sel,tab)=>{
  const A=h('article','proj'),tech0=tab??/\/tech$/.test(location.hash);A.dataset.id=p.id;
  if(p.items){const hd=h('header');hd.append(h('h2','',p.name),h('p','line',p.line));const nav=h('div','chips sub'),slot=h('div','slot');A.append(hd,nav,slot);
    const show=(i,t)=>{if(p.onpick)p.onpick(p.items[i].id);[...nav.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));slot.replaceChildren(renderProject(p.items[i],base,null,!!t))};
    p.items.forEach((q,i)=>{const b=h('button','chip'+(q.soon?' next':''),q.soon&&/progress/.test(q.badge)?'':q.name);if(q.soon&&/progress/.test(q.badge)){b.classList.add('ghost');b.append(h('span','',q.name),badge(q.badge))}b.onclick=()=>show(i);nav.append(b)});show(Math.max(0,p.items.findIndex(q=>q.id===sel)),tech0);return A}
  if(p.soon){/* a page you can see through, with the state of things in the middle */
    A.classList.add('soon');const hd=h('header');hd.append(h('h2','',p.name));const f=h('div','fade');f.setAttribute('aria-hidden','true');f.append(h('p','line',p.line));const st=sec('story','The story');p.story.forEach(x=>st.append(h('p','',x)));const bar=h('div','bars');for(let i=0;i<4;i++)bar.append(h('i'));f.append(st,bar);const m=h('div','mid');m.append(badge(p.badge,1));const wr=h('div','veil');wr.append(f,m);A.append(hd,wr);return A}
  const hd=h('header');hd.append(h('h2','',p.name),h('p','line',p.line));A.append(hd);const two=!!p.stack,links=p.links.filter(l=>l[1]),code=links.filter(l=>/GitHub|^Code/.test(l[0])),site=two?links.filter(l=>!code.includes(l)):links;if(!two&&p.tech)hd.append(h('p','tech',p.tech));
  const idea=P=>{const st=sec('story','The story');p.story.forEach(x=>st.append(h('p','',x)));if(p.role){const r=h('p','role');r.append(h('b','','My part: '),p.role);st.append(r)}if(p.awards){const u=h('ul','aw');p.awards.forEach(([y,w,x])=>{const l=h('li');l.append(h('b','',w),h('span','',x+', '+y));u.append(l)});st.append(u)}P.append(st);demo(P,p.widget,p.wtitle,p.whow);
    const im=sec('pics'+(p.tall?' tall':''),p.interest?'Some I’ve drawn':'What it looks like');
    if(p.pics)p.pics.forEach(([f,c])=>{const g=h('figure'),b=h('button','ph'),i=h('img');i.src=`${base}img/${f}.jpg`;i.alt=c;i.loading='lazy';b.setAttribute('aria-label','Enlarge: '+c);b.append(i);b.onclick=()=>zoom(i.src,c);g.append(b,h('figcaption','',c));im.append(g)});
    
    if(p.pics)P.append(im);if(site.length){const l=sec('links',two?'See it':'Links');l.append(linkRow(site));P.append(l)}planHelp(P,p)};
  const tech=P=>{const s=sec('story','How it works');if(p.tstory)s.append(h('p','',p.tstory));if(p.status){const u=h('ul','status');p.status.forEach(([x,ok])=>u.append(h('li',ok?'ok':'next',x)));s.append(u)}P.append(s);
    if(p.arch)P.append(arch(p.arch));if(p.tech_widget)demo(P,p.tech_widget.w,p.tech_widget.t,p.tech_widget.how);P.append(stack(p.stack));if(p.techplan)P.append(steps('What’s changing',p.techplan));if(code.length){const l=sec('links','Code');l.append(linkRow(code));P.append(l)}if(p.ask)P.append(askFor(p.ask))};
  if(!two){idea(A);return A}
  const bar=h('div','tabs2'),B=[],Q=[];bar.setAttribute('role','tablist');bar.setAttribute('aria-label',p.name);A.append(bar);
  const pick=(k,user)=>{B.forEach((b,i)=>{b.setAttribute('aria-selected',i===k);b.tabIndex=i===k?0:-1;Q[i].hidden=i!==k});if(!Q[k].dataset.on){Q[k].dataset.on=1;[idea,tech][k](Q[k])}if(user){B[k].focus({preventScroll:true});history.replaceState(null,'','#'+p.id+(k?'/tech':''));const s=A.closest('.sheet');if(s){const y=bar.getBoundingClientRect().top-s.getBoundingClientRect().top;if(y<60)s.scrollTop+=y-70}}};
  ['The idea','The tech'].forEach((t,k)=>{const b=h('button','',t),q=h('div','tpan');b.setAttribute('role','tab');b.id=p.id+'-t'+k;q.id=p.id+'-p'+k;b.setAttribute('aria-controls',q.id);q.setAttribute('role','tabpanel');q.setAttribute('aria-labelledby',b.id);b.onclick=()=>pick(k,1);b.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();pick(1-k,1)}};B.push(b);Q.push(q);bar.append(b);A.append(q)});
  pick(tech0?1:0);return A};
/* the wall: about, experience, toolkit, hello */
window.renderWall=s=>{const A=h('article','proj wallp');A.dataset.id=s.id;const hd=h('header');hd.append(h('h2','',s.title));if(s.lead)hd.append(h('p','line',s.lead));A.append(hd);
  const jump=(t,id,c)=>{const b=h('button',c,t);b.onclick=()=>{location.hash=id};return b};
  if(s.facts){const f=h('dl','figs');s.facts.forEach(([a,b])=>{const d=h('div');d.append(h('dt','',a),h('dd','',b));f.append(d)});A.append(f)}
  if(s.text){const t=sec('story');s.text.forEach(x=>t.append(h('p','',x)));A.append(t)}
  if(s.now){const n=sec('nowl','What I’m on right now'),u=h('ul');s.now.forEach(([a,b,id])=>{const l=h('li'),k=jump('',id,'');k.append(h('b','',a),h('span','',b));l.append(k);u.append(l)});n.append(u);A.append(n)}
  if(s.jobs){const o=h('ol','path');s.jobs.forEach(j=>{const l=h('li'),c=h('div','jc'),t=h('div','jt');t.append(h('h3','',j.who),h('p','',j.role),h('time','',j.when));const b=h('p','jb');b.append(h('b','',j.big[0]),h('span','',j.big[1]));const u=h('ul');j.did.forEach(x=>u.append(h('li','',x)));const w=h('p','jw');j.with.forEach(x=>w.append(h('span','',x)));c.append(t,b,u,w);l.append(c);o.append(l)});A.append(o);[[s.awardsTitle||'Awards',s.awards,s.awardsNote],['Education',s.edu]].forEach(([t,L,note])=>{if(!L)return;const e=sec('edu',t);if(note)e.append(h('p','how',note));L.forEach(([y,n,x])=>{const d=h('div');d.append(h('b','',y),h('h4','',n),h('p','',x));e.append(d)});A.append(e)})}
  if(s.kit){A.append(h('p','how',s.how));const where=h('div','kw');where.setAttribute('aria-live','polite');const all=[];s.kit.forEach(([n,T])=>{const r=h('div','kr');r.append(h('h3','',n));const c=h('div','chips');T.forEach(([t,U])=>{const b=h('button','chip',t);b.onclick=()=>{all.forEach(k=>k.setAttribute('aria-pressed',k===b));where.replaceChildren(h('b','',t),...U.map(u=>{const[x,id]=u.split(':');return id?jump(x,id,'btn'):x==='Every project here'?h('span','',x):jump(x,'work','btn')}))};all.push(b);c.append(b)});r.append(c);A.append(r)});A.append(where);all[1].click();const c=sec('certs','Certificates');s.certs.forEach(([n,by])=>{const d=h('div');d.append(h('b','',n),h('span','',by));c.append(d)});A.append(c)}
  if(s.where){const m=h('a','bigmail',SITE.mail);m.href='mailto:'+SITE.mail;const c=h('button','btn','Copy email');c.dataset.copy=SITE.mail;const r=h('p','btns');r.append(c);const l=linkRow(SITE.links);A.append(m,r,h('p','how',s.where),l)}
  return A};
let D;window.zoom=(src,cap)=>{if(!D){D=h('dialog','zoom');D.append(h('img'),h('p'),h('button','btn','Close'));D.onclick=e=>{if(e.target.tagName!=='IMG')D.close()};document.body.append(D)}D.children[0].src=src;D.children[0].alt=cap;D.children[1].textContent=cap;D.showModal()};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;b.dataset.t=b.dataset.t||b.textContent;try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied'}catch(_){b.textContent='Copy blocked here'}setTimeout(()=>b.textContent=b.dataset.t,1600)});
}
