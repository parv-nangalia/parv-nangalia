/* A working Ames room.
   Seen from the peephole E, moving every point of the room along its line of sight changes nothing you can see:
     true = E + (seen - E) / m,   m = 1 + lean * (seen.x - E.x)
   so the walls look still while anything standing inside is drawn m times its size. "See the trick" steps out from E. */
import * as T from 'three';
import {kit,FADE} from './props.js';
import {THEMES,soft,softFix} from './themes.js';
const $=i=>document.getElementById(i),el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n},RM=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(x,a,b)=>Math.min(b,Math.max(a,x));
const E=new T.Vector3(0,1.95,0),ZB=-9,X=4.5,HT=4.5,KM=.79/X;
const tall=()=>innerWidth/innerHeight<.9;
export function start(){
  const cv=$('gl'),R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});const LITE=matchMedia('(pointer:coarse)').matches,DPR=Math.min(devicePixelRatio,LITE?1.6:2);R.setPixelRatio(DPR);R.autoClear=false;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.3,400);cam.layers.enable(1);
  /* ---- colour: slots that every material shares ---- */
  const SL=['back','side','side2','ceil','f1','f2','ink','hot','sun','cool','cool2','hot2','white','metal','name','nameside','orbit'],col={};SL.forEach(k=>col[k]={value:new T.Color()});
  const FIX={};Object.entries({skin:'#b9764a',skin2:'#9a5a35',hair:'#1d1420',coffee:'#4a2415',green:'#4f8f3a',roti:'#e2b271',grass:'#8dc63f',leaf:'#4f9d3a',leaf2:'#357a35',rock:'#b07a4c',rock2:'#8a5a37',bark:'#6b4024',stone:'#f0dab0',stone2:'#dcbd86',saffron:'#ff8a14',kum:'#c4301c',gold:'#f5b82e',palm:'#f1dba4',letter:'#ffb01f',letter2:'#fff6df'}).forEach(([k,v])=>{FIX[k]=v;col[k]={value:new T.Color(v)}});
  /* ---- light: one soft shadow map, a fine print grain, and a floor polished enough to reflect ---- */
  const px={value:Math.max(1,DPR*.75)},LD=new T.Vector3(.44,-1,-.4).normalize(),sun=new T.OrthographicCamera(-6.4,6.4,5,-5,1,26),SZ=LITE?1024:innerWidth<800?1536:2048;
  sun.position.set(0,1.4,-7.2).addScaledVector(LD,-13);sun.lookAt(0,1.4,-7.2);sun.layers.set(1);sun.updateMatrixWorld();
  const smap=new T.WebGLRenderTarget(SZ,SZ,{depthTexture:new T.DepthTexture(SZ,SZ,T.UnsignedIntType)}),mirror=new T.WebGLRenderTarget(4,4,{samples:0}),uL={value:new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(sun.projectionMatrix).multiply(sun.matrixWorldInverse)},uS={value:smap.depthTexture},uR={value:0},uM={value:1},uMt={value:mirror.texture},uRes={value:new T.Vector2()};
  const GR=`float hs(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}float ig(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
   uniform highp sampler2D S;uniform mat4 L;vec2 vg(float i,float n,float a){float r=sqrt((i+.5)/n),t=i*2.39996+a;return r*vec2(cos(t),sin(t));}
   float lit(vec3 q,float b){vec3 p=(L*vec4(q,1.)).xyz;if(p.x<.0||p.x>1.||p.y<0.||p.y>1.)return 1.;p.z-=b;float a=ig(gl_FragCoord.xy)*6.2832,z=0.,n=0.;for(int i=0;i<${LITE?5:8};i++){float d=texture2D(S,p.xy+vg(float(i),${LITE?5:8}.,a)*.022).r;if(d<p.z){z+=d;n+=1.;}}if(n<.5)return 1.;float w=clamp((p.z-z/n)*25.*.0052,.0009,.026),o=0.;for(int i=0;i<${LITE?8:14};i++)o+=step(p.z,texture2D(S,p.xy+vg(float(i),${LITE?8:14}.,a)*w).r);return o/${LITE?8:14}.;}`;
  const sh={S:uS,L:uL,px},SHINE={ink:.5,hot:.32,sun:.32,cool:.3,white:.2,coffee:.8,gold:.7,rock:.05,rock2:.05,grass:.05,leaf:.1,leaf2:.1,bark:.05,stone:.1,stone2:.1,hair:.35,skin:.22,name:.0,nameside:.0};
  const cache={},mat=k=>cache[k]||(cache[k]=new T.ShaderMaterial({uniforms:{...sh,c:col[k],ink:col.ink,wall:col.back,R:uR,M:uM,gl:{value:SHINE[k]??.2}},vertexShader:'varying vec3 n,w;void main(){n=mat3(modelMatrix)*normal;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`varying vec3 n,w;uniform vec3 c,ink,wall;uniform float px,R,M,gl;${GR}void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-w);if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);vec3 q=w;q.y*=M;N.y*=M;V.y*=M;vec3 D=normalize(vec3(-.5,1.,.62));float nl=dot(N,D);
     float s=smoothstep(-.12,.72,nl);if(R<.5)s*=lit(q+N*.045,.002);else s*=.95;float up=.5+.5*N.y;vec3 k=mix(c*(.44+.2*up),ink,.06)+wall*.045*(1.-up*.5);vec3 o=mix(k,c*1.03,s);
     float f=pow(1.-max(dot(N,V),0.),3.);o+=(vec3(1.,.97,.92)*.12+wall*.1)*f*(.35+.65*up);o+=vec3(1.,.97,.92)*pow(max(dot(N,normalize(D+V)),0.),46.)*gl*.5*(.25+.75*s);
     float g=hs(floor(gl_FragCoord.xy/px)*.0137)-.5;o*=1.+g*(.09+.09*(1.-s));gl_FragColor=vec4(o,1.);\n#include <colorspace_fragment>\n}`,side:T.DoubleSide}));
  const uC={value:0},e3='vec3(0.,1.95,0.)',depth=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false});
  /* ---- the shell: painted by formula, from where each point seems to be ---- */
  const arr=()=>[0,1,2,3,4,5,6].map(()=>new T.Color()),PA={value:arr()},PB={value:arr()},wipe={value:1},from={value:new T.Vector3()},off={value:0};
  const shell=f=>new T.ShaderMaterial({uniforms:{...sh,Mt:uMt,Rs:uRes,R:uR,uC,A:PA,B:PB,w:wipe,o:from,off,ink:col.ink},defines:{F:f},vertexShader:`uniform float uC;varying vec3 t;void main(){vec3 d=position-${e3};t=${e3}+d/(1.+uC*d.x);gl_Position=projectionMatrix*viewMatrix*vec4(t,1.);}`,
    fragmentShader:`varying vec3 t;uniform float uC,w,px,off,R;uniform sampler2D Mt;uniform vec2 Rs;uniform vec3 A[7],B[7],o,ink;${GR}
    float sw(float x){float f=fwidth(x)*.75+1e-4;return smoothstep(-f,f,x);}float bx(vec2 p,vec2 b){return max(abs(p.x)-b.x,abs(p.y)-b.y);}
    void main(){vec3 d=t-${e3};vec3 q=${e3}+d/(1.-uC*d.x);float g=hs(floor(gl_FragCoord.xy/px)*.0137);
      float r=distance(q,o)/13.;bool nw=r+(g-.5)*.02<w*1.2-.05;vec3 P[7];for(int i=0;i<7;i++)P[i]=nw?B[i]:A[i];vec3 c;float ao,st=1.;vec3 N=vec3(0.,1.,0.);
      const float X=${X.toFixed(2)},H=${HT.toFixed(2)},Z=${ZB.toFixed(2)};float dz=q.z-Z,dx=X-abs(q.x),dt=H-q.y;
      if(F==0){vec2 u=q.xz;vec2 s=sin(u*3.14159265);float k=s.x*s.y;float f=fwidth(k)*.8+1e-4;c=mix(P[4],P[5],smoothstep(-f,f,k));c*=.965+.07*hs(floor(u)*.137+3.1);vec2 j=abs(fract(u)-.5);float e=.5-max(j.x,j.y);c=mix(mix(c,ink,.35),c,sw(e-.006));ao=min(dz,dx);
        if(R<.5){vec2 v=gl_FragCoord.xy/Rs;float a=ig(gl_FragCoord.xy)*6.2832;vec4 m=vec4(0.);for(int i=0;i<6;i++)m+=texture2D(Mt,v+vg(float(i),6.,a)*vec2(.0022,.0055));m/=6.;float nv=1.-normalize(${e3}-q).y;c=mix(c,m.rgb,m.a*(.1+.24*nv*nv));}
        c*=1.04-.12*smoothstep(3.,-1.4,dz-4.);}
      else if(F==1){N=vec3(0.,0.,1.);c=P[0];float lo=sw(1.4-q.y);c=mix(c,mix(P[0],P[1],.1)*.95,lo);
        {float pw=abs(fract(q.x/.9+.5)-.5)*.9;float ln=min(pw,1.)-.011;c=mix(mix(c,ink,.13),c,mix(1.,sw(ln),lo));}
        c*=.93+.12*smoothstep(5.2,.6,length(q.xy-vec2(-.6,2.7)));
        vec2 W=vec2(abs(q.x)-3.02,q.y-2.62);vec2 Wx=vec2(q.x<0.?-W.x:W.x,W.y);float b=bx(W,vec2(.88,1.1));c*=mix(1.,.9,smoothstep(.12,.0,b)*step(0.,b));c=mix(P[5],c,sw(b));float gl=bx(W,vec2(.77,.99));
        if(gl<.03){vec3 sky=mix(mix(P[6],vec3(1.),.42),P[6],smoothstep(-.9,.75,W.y));float sr=length(vec2(abs(q.x)-3.3,q.y-2.78))-.27;sky=mix(vec3(1.,.985,.93),sky,sw(sr));float h1=W.y+.42-.16*sin(q.x*2.3+1.)-.05*sin(q.x*5.),h2=W.y+.66-.12*sin(q.x*2.9+3.2);sky=mix(mix(P[6],P[0],.45),sky,sw(h1));sky=mix(mix(P[6],P[0],.85)*.92,sky,sw(h2));sky*=mix(.8,1.,smoothstep(0.,.13,min(.99-W.y,.77+Wx.x)));c=mix(sky,c,sw(gl));float mu=min(abs(W.x),abs(W.y-.2))-.03;c=mix(P[5],c,mix(1.,sw(mu),1.-sw(gl)));if(gl<0.)st=.35;}
        float sl=bx(vec2(W.x-.14,q.y-1.41),vec2(1.22,.045));c*=mix(1.,.8,smoothstep(.17,0.,1.365-q.y)*step(q.y,1.365)*step(abs(W.x-.14),1.2));c=mix(P[4],c,sw(min(sl,abs(q.y-1.4)-.014)));if(sl<0.&&q.y>1.435)c=mix(c,vec3(1.),.22);c=mix(P[4],c,sw(q.y-.2));if(abs(q.y-.19)<.008)c=mix(c,vec3(1.),.2);c=mix(P[5],c,sw(dt-.1));ao=min(min(q.y+.3,dt),dx);if(gl<0.)ao=9.;}
      else if(F==2){N=vec3(-sign(q.x),0.,0.);float k=sin(q.z*3.14159265);float f=fwidth(k)*.8+1e-4;c=mix(P[1],P[2],smoothstep(-f,f,k));c=mix(P[4],c,sw(q.y-.2));c=mix(P[5],c,sw(dt-.1));ao=min(min(q.y+.3,dt),dz);c*=q.x>0.?.93:1.;}
      else{if(g<off)discard;N=vec3(0.,-1.,0.);c=P[3];vec2 u=abs(fract(vec2(q.x/1.5,q.z/1.5)+.5)-.5);float k=min(u.x,u.y)-.017;c=mix(P[1],c,sw(k));ao=min(dz,dx);}
      float s=smoothstep(1.5,-.12,ao);c=mix(c,mix(c*.5,ink,.16),s*s*.6);if(F<3)c=mix(mix(c*.5,ink,.24),c,mix(1.,lit(q+N*.015,.0008),st));c*=1.+(g-.5)*.085;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`});
  const quad=(a,b,c,d,f)=>{const g=new T.BufferGeometry(),N=f===0||f===3?[2,40]:[f===1?2:40,2],v=[],ix=[];for(let i=0;i<=N[0];i++)for(let j=0;j<=N[1];j++){const s=i/N[0],t=j/N[1];for(let k=0;k<3;k++)v.push((a[k]*(1-s)+b[k]*s)*(1-t)+(d[k]*(1-s)+c[k]*s)*t)}for(let i=0;i<N[0];i++)for(let j=0;j<N[1];j++){const p=i*(N[1]+1)+j,q=p+N[1]+1;ix.push(p,q,p+1,q,q+1,p+1)}g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);const m=new T.Mesh(g,shell(f));m.frustumCulled=false;scene.add(m);return m};
  const ZF=-1.4;quad([-X,0,ZF],[X,0,ZF],[X,0,ZB],[-X,0,ZB],0);quad([-X,0,ZB],[X,0,ZB],[X,HT,ZB],[-X,HT,ZB],1);quad([-X,0,ZF],[-X,0,ZB],[-X,HT,ZB],[-X,HT,ZF],2);quad([X,0,ZB],[X,0,ZF],[X,HT,ZF],[X,HT,ZB],2);quad([-X,HT,ZB],[X,HT,ZB],[X,HT,ZF],[-X,HT,ZF],3);
  /* ---- who and what is in it ---- */
  const W=new T.Group();scene.add(W);const K=kit(mat),things=[],put=(o,x,y,z,s,id,extra={})=>{const t={...o,p:new T.Vector3(x,y,z),s,id,grow:1,hot:0,ph:things.length*1.7,...extra};o.g.traverse(m=>{m.userData.t=t;m.frustumCulled=false});W.add(o.g);things.push(t);return t};
  const men={dev:put(K.man('dev'),-2.58,0,-7.6,1.02,'dev',{man:1,h:2.6}),creative:put(K.man('creative'),2.58,0,-7.6,1.02,'creative',{man:1,h:2.6})};men.dev.g.rotation.y=.12;men.creative.g.rotation.y=-.12;
  const at={gyaandweep:[-3.86,2.2,-7.4,.72,0],geofence:[-2.86,0,-6.85,.53,.4],fridge:[-1.5,0,-7.35,.66,.3],bench:[-.16,0,-7.25,1.06,0],ai:[-.46,.46,-7.25,.7,.2],poc:[.24,.46,-7.2,.55,.1],vastra:[1.24,0,-6.8,.82,-.25],antihealth:[4.06,1.45,-8.62,.56,-.1],studio:[3.22,0,-6.75,.62,-.45],landscapes:[.86,0,-8.4,.74,-.15]};
  /* live projects stand on plinths; experiments share the bench */const LIVE=new Set(['fridge','geofence']),PHONE={dev:[-2.12,-7.7,.96],fridge:[-3.3,-7.25,.56],geofence:[-2.02,-4.9,.43],bench:[-.74,-7.1,.84],ai:.55,poc:.44},AIR={y:1.86,s:.98,home:[-3.98,2.42,.62]};
  const PR={};for(const k in at){const [x,y,z,s,r]=at[k],o=K.P[k](),w=new T.Group();w.add(o.g);if(LIVE.has(k)){const c=(a,b,h,y,s)=>{const q=new T.Mesh(new T.CylinderGeometry(a,b,h,64),mat(s));q.position.y=y;q.layers.set(1);w.add(q)};c(.64,.64,.04,.02,'ink');c(.62,.62,.05,.06,'sun');c(.64,.64,.02,.09,'white');o.g.position.y=.1;o.h+=.1}PR[k]=put({...o,g:w,in:o.g},x,y,z,s,k,{ry:r})}
  const LT=K.letters().map((l,i)=>put(l,0,0,ZB+.05,1,null,{let:1,ph:i}));
  const peep=K.peep();peep.traverse(o=>o.layers.set(1));peep.visible=false;scene.add(peep);peep.position.set(E.x,E.y,E.z);
  const sight=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(24),3)),new T.LineDashedMaterial({color:'#000',dashSize:.35,gapSize:.25}));sight.visible=false;sight.frustumCulled=false;sight.layers.set(1);scene.add(sight);
  /* ---- state ---- */
  const all={dev:SITE.dev,wall:SITE.wall,creative:SITE.creative},order=['dev','wall','creative'],LEAN={dev:-1,wall:0,creative:1};
  const find=id=>{for(const v of order)for(const p of all[v]){if(p.id===id)return[v,p,null];if(p.items&&p.items.some(q=>q.id===id))return[v,p,id]}};
  let themeOf='wall',tint=(()=>{try{return localStorage.getItem('soft')==='1'}catch(_){return false}})();
  let view='wall',open=null,foc=null,lean=0,goal=0,drag=null,mx=0,my=0,trick=0,tk=0,hot=null,beat=0,theme=null,intro=RM?0:1;
  const m=x=>1+KM*lean*x;
  function setTheme(n,o,force){if(!THEMES[n])return;themeOf=n;const q=tint?soft(THEMES[n]):THEMES[n];n=tint?'soft-'+n:n;if(theme===n&&!force)return;const b=['back','side','side2','ceil','f1','f2','win'];if(theme===null)b.forEach((k,i)=>PA.value[i].set(q[k]));else PB.value.forEach((c,i)=>PA.value[i].copy(c));b.forEach((k,i)=>PB.value[i].set(q[k]));wipe.value=theme===null||RM?1:0;from.value.copy(o||new T.Vector3(0,1,ZB));theme=n;
    const S=document.documentElement.style;for(const k of ['a','ona','h','b','paper','wide','ink'])S.setProperty('--'+(k==='ona'?'on-a':k),q.css[k]);S.setProperty('--ui',q.ui||q.f1);S.setProperty('--uit',q.uit||q.f2);S.setProperty('--bg',q.bg||q.f1);S.setProperty('--fill',q.css.fill||q.css.a);document.body.classList.toggle('soft',tint);
    for(const k in FIX){const c=new T.Color(tint&&!/skin|hair/.test(k)?softFix(FIX[k]):FIX[k]);tgt[k]=c;if(wipe.value===1)col[k].value.copy(c)}
    SL.forEach(k=>{const c=new T.Color(q[k]||({cool2:q.cool,hot2:q.hot,metal:tint?'#e6e9ee':'#dfe3ea',white:'#fffaf0',orbit:'#ffffff',name:q.css.name||q.ink,nameside:q.hot})[k]);if(k==='cool2'||k==='hot2')c.multiplyScalar(.7);tgt[k]=c;if(wipe.value===1)col[k].value.copy(c)})}
  const tgt={};
  /* ---- words over the room ---- */
  const tabs=$('tabs'),mk=(name,small,fn)=>{const b=el('button','lab');const s=el('span','');s.innerHTML=name;b.append(s);if(small)b.append(el('small','',small));b.onclick=fn;tabs.append(b);return b};
  const labs=[];for(const v of ['dev','creative']){const b=mk(v==='dev'?'Dev<i> corner</i>':'Creative<i> corner</i>','',()=>go(v));b.classList.add('big');labs.push({b,t:men[v],v,big:1})}
  const lab=(v,id,name,small)=>{const b=mk(name,small,()=>show(id));b.onpointerenter=b.onfocus=()=>hot=id;b.onpointerleave=b.onblur=()=>hot=null;if(v==='dev'){const li=SITE.dev[0].items.some(p=>p.id===id);b.classList.add(li?'live':'lab2');if(id==='gyaandweep')b.classList.add('sign');if(id==='geofence')b.classList.add('low');if(id==='poc')b.setAttribute('aria-label','Proofs of concept, '+small);if(small==='soon')b.classList.add('next')}labs.push({b,t:PR[id],v})};
  const n=id=>SITE.dev.find(a=>a.id===id).items.length+' projects';
  lab('dev','gyaandweep','GyaanDweep','live');lab('dev','fridge','Fridge','soon');lab('dev','geofence','GeoFence','live');lab('dev','ai','AI &amp; ML',n('ai'));lab('dev','poc','POC',n('poc'));SITE.creative.forEach(p=>lab('creative',p.id,p.name,''));
  const wt=$('walltabs');all.wall.forEach((p,i)=>{const b=el('button','lab st');b.style.setProperty('--i',i);b.append(el('span','',p.name));b.onclick=()=>show(p.id);wt.append(b)});
  const say=$('say'),you=$('you');
  function go(v,keep){if(trick&&!keep){/* stay outside, just lean */}view=v;intro=0;goal=LEAN[v]*(trick?.66:1);document.body.dataset.view=v;if(!open)setTheme(v,men[v]?men[v].p:null);document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v));labs.forEach(l=>{const on=l.big?!!trick||v!==l.v:!trick&&v===l.v;l.b.dataset.on=on;l.b.tabIndex=on?0:-1});wt.dataset.on=v==='wall'&&!trick;words()}
  function words(){if(!trick)return;const L=m(men.dev.p.x),Q=m(men.creative.p.x),k=Math.max(L,Q)/Math.min(L,Q);say.replaceChildren(el('b','',k<1.12?'An ordinary room, for now.':'Same room. Same height.'),el('span','',k<1.12?'Drag sideways, or pick a corner, and watch the walls swing.':`${L>Q?'Creative':'Dev'} Parv only looks tiny because he’s standing ${k.toFixed(1)} times further away. From the eye, the crooked walls line up and hide it.`))}
  function show(id,push=1){const f=find(id);if(!f)return;const[v,p,sel]=f;if(trick)setTrick(0);open=p.id;const paint=i=>{foc=PR[i]?i:p.id;setTheme(THEMES[foc]?foc:v,PR[foc]?PR[foc].p:null)};if(v!==view)go(v);hot=null;goal=LEAN[v];document.body.classList.add('open');paint(sel||(p.items?p.items[0].id:p.id));
    const s=$('sheet');s.className='sheet '+v;const b=el('div','x'),n=el('nav');n.setAttribute('aria-label','More here');all[v].forEach(q=>{const k=el('button','',q.short&&q.id!==p.id?q.short:q.name);if(q.short)k.setAttribute('aria-label',q.name);k.setAttribute('aria-current',q.id===p.id);k.onclick=()=>show(q.id);n.append(k)});const c=el('button','cl');c.setAttribute('aria-label','Minimise and go back to the room');c.title='Minimise';c.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4l-6.5 6.5M13.5 5v5.5H19M4 20l6.5-6.5M5 13.5h5.5V19" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';c.onclick=shut;const tg=el('button','tog');tg.innerHTML=cb.innerHTML;tg.onclick=flip;b.append(n,tg,c);
    if(p.items)p.onpick=i=>{paint(i);if(open&&!location.hash.startsWith('#'+i+'/'))history.replaceState(null,'','#'+i);s.scrollTop=0;requestAnimationFrame(()=>swell(s))};
    const body=v==='wall'?renderWall(p):renderProject(p,'',sel);if(p.items){body.classList.add('area');if(p.items.length===1)body.classList.add('one')}
    s.replaceChildren(b,body);tone();swell(s);s.scrollTop=0;void s.offsetWidth;s.classList.add('on');s.focus({preventScroll:true});const cur=n.querySelector('[aria-current=true]');n.scrollLeft=cur.offsetLeft-40;if(push&&!p.items)history.replaceState(null,'','#'+id)}
  /* headings obey the room too: letters shrink as they walk away */
  function swell(s){s.querySelectorAll('.slot h2,.proj:not(.area)>header h2').forEach(h=>{if(h.dataset.sw)return;h.dataset.sw=1;const t=h.textContent,n=t.length;h.setAttribute('aria-label',t);let i=0;const back=view==='creative';h.replaceChildren(...t.split(' ').flatMap((w,k)=>{const o=el('span','w');o.setAttribute('aria-hidden','true');[...w].forEach(c=>{const f=back?1-i/n:i/n,q=el('span','',c);q.style.fontSize=(1.34-f*.78).toFixed(3)+'em';q.style.fontStretch=(150-f*62).toFixed(0)+'%';o.append(q);i++});i++;return k?[document.createTextNode(' '),o]:[o]}))})}
  function shut(){open=null;document.body.classList.remove('open');$('sheet').classList.remove('on');go(view);history.replaceState(null,'','#'+view);setTimeout(()=>{if(!open)$('sheet').replaceChildren()},650)}
  function setTrick(o){trick=o;const b=$('trick');b.setAttribute('aria-pressed',!!o);b.textContent=o?'Back to the peephole':'See the trick';document.body.classList.toggle('trick',!!o);if(o){if(view==='wall')go('creative',1);else go(view,1)}else go(view)}
  $('trick').onclick=()=>setTrick(trick?0:1);
  $('nav').onclick=e=>{const b=e.target.closest('[data-v]');if(b)go(b.dataset.v)};
  /* ---- one switch: bright colours or soft ones ---- */
  const cb=$('calm');
  function flip(){tint=!tint;try{localStorage.setItem('soft',tint?'1':'')}catch(_){}const f=open?PR[foc]:men[view];setTheme(themeOf,f?f.p:null,1);tone()}
  function tone(){document.querySelectorAll('.tog').forEach(b=>{b.setAttribute('aria-pressed',tint);b.setAttribute('aria-label','Easy on the eyes');b.title=tint?'Back to bright colours':'Easy on the eyes'});dispatchEvent(new CustomEvent('tint'))}
  cb.onclick=flip;
  const step=d=>{const o=order[order.indexOf(view)+d];if(o)go(o)};
  addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(e.key==='Escape'&&!document.querySelector('dialog[open]')){if(open)shut();else if(trick)setTrick(0)}if(!open){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}});
  /* ---- pointer: drag leans the room ---- */
  const ray=new T.Raycaster(),v2=new T.Vector2();ray.layers.set(1);
  const pick=e=>{if(trick)return null;v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(v2,cam);const o=ray.intersectObjects(things.filter(t=>t.id&&t.id!=='bench'&&t.g.visible).map(t=>t.g),true)[0];return o?o.object.userData.t:null};
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}});
  let lp=0,rel=-1e9,noclick=0;const live=()=>drag&&drag.mv>8||performance.now()-rel<450;
  const inRoom=e=>e.target===cv||e.target.closest&&e.target.closest('#tabs,#walltabs,#nav');
  addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button>0||!inRoom(e))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,l:cl(lean,-1,1),mv:0,on:e.target===cv,px:e.clientX,pt:e.timeStamp,v:0,dir:tall()?-1:1};intro=0;if(drag.on)try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){const d=e.clientX-drag.x,q=e.timeStamp-drag.pt;if(q>0){drag.v=drag.v*.6+(e.clientX-drag.px)/q*.4;drag.px=e.clientX;drag.pt=e.timeStamp}drag.mv=Math.max(drag.mv,Math.abs(d));
      if(drag.mv>8&&!open){let g=drag.l+drag.dir*(d-Math.sign(d)*8)/innerWidth*(tall()?1.15:2.2);goal=g>1?1+(g-1)*.18:g<-1?-1+(g+1)*.18:g}}
    else if(e.target===cv&&e.pointerType==='mouse'&&!open&&e.timeStamp-lp>50){lp=e.timeStamp;const t=pick(e);hot=t?t.id:null;cv.style.cursor=t?'pointer':'ew-resize'}});
  const lift=(e,cancel)=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(d.mv<=8){if(cancel||!d.on)return;if(open)return shut();const t=pick(e);if(t){if(t.man)go(view===t.id?'wall':t.id);else if(view===find(t.id)[0])show(t.id);else go(find(t.id)[0])}return}
    if(open)return;rel=performance.now();noclick=rel+350;const x=(e.clientX-d.x)*d.dir,v=(e.timeStamp-d.pt>90?0:d.v)*d.dir,i=order.indexOf(view),near=goal<-.5?0:goal>.5?2:1;let n=near;if(!cancel){if(Math.abs(v)>.3&&Math.sign(v)===Math.sign(x))n=cl(i+Math.sign(v),0,2);else if(n===i&&Math.abs(x)>innerWidth*.2)n=cl(i+Math.sign(x),0,2)}go(order[n])};
  addEventListener('pointerup',e=>lift(e));addEventListener('pointercancel',e=>lift(e,1));addEventListener('click',e=>{if(performance.now()<noclick&&inRoom(e)){e.preventDefault();e.stopPropagation()}},true);cv.onpointerleave=()=>{if(!drag)hot=null};
  let wl=0;cv.addEventListener('wheel',e=>{e.preventDefault();if(open||performance.now()-wl<650)return;const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(d)>14){wl=performance.now();step(d>0?1:-1)}},{passive:false});
  /* ---- music ---- */
  const snd=$('snd'),ms=o=>{snd.setAttribute('aria-pressed',o);snd.lastChild.textContent=o?'Pause music':'Play music'};snd.onclick=()=>music.toggle();music.hooks.state=ms;addEventListener('music',e=>ms(e.detail));music.hooks.beat=b=>dispatchEvent(new CustomEvent('beat',{detail:b}));addEventListener('beat',()=>beat=1);
  /* ---- frame ---- */
  const pos=E.clone(),look=new T.Vector3(0,E.y,ZB),gp=new T.Vector3(),gl=new T.Vector3(),q=new T.Vector3(),tr=p=>{const k=m(p.x);return new T.Vector3((p.x-E.x)/k+E.x,(p.y-E.y)/k+E.y,(p.z-E.z)/k+E.z)};let fov=40,gf=40,sx=0,gsx=0,sy=0,gsy=0,t=0,first=1,tl=0;
  function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;R.getDrawingBufferSize(uRes.value);mirror.setSize(Math.ceil(uRes.value.x/2),Math.ceil(uRes.value.y/2))}
  /* 0 on a phone, 1 in a side panel that is almost square */
  const squat=()=>cl((innerWidth/innerHeight-.56)/.3,0,1);
  const VF=(w,h)=>2*Math.atan(Math.max(h/2,w/2/cam.aspect)/9)*180/Math.PI;
  function aim(){const ph=tall();
    if(trick){const c=[[-X,0,ZF],[X,0,ZF],[X,0,ZB],[-X,0,ZB],[-X,HT,ZB],[X,HT,ZB]].map(a=>tr(new T.Vector3(...a)));c.push(E.clone());const b=new T.Box3().setFromPoints(c),o=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3());const dir=new T.Vector3(lean>0?-.35:.35,1.15,.95).normalize();let r=Math.max(s.x,s.z);gl.copy(o);const C=aim.c||(aim.c=new T.PerspectiveCamera());C.fov=38;C.aspect=cam.aspect;C.updateProjectionMatrix();for(let i=0;i<4;i++){C.position.copy(o).addScaledVector(dir,r);C.lookAt(o);C.updateMatrixWorld();let x0=9,x1=-9,y0=9,y1=-9;c.forEach(a=>{q.copy(a).project(C);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y)});r*=Math.max((x1-x0)/2/(ph?.9:.74),(y1-y0)/2/(ph?.52:.74));gsx=(x0+x1)/4-(ph?0:.09);gsy=-(y0+y1)/4-(ph?.05:.0)}gp.copy(o).addScaledVector(dir,r);gf=38;return}
    gp.copy(E);let yaw=0;gsy=ph?.05:.055;gsx=0;
    if(open&&PR[foc]){const p=PR[foc],k=p.s*m(p.p.x)*p.grow;gl.set(p.p.x,E.y,p.p.z);q.set(p.p.x,p.p.y+(p.h||1)*k*.5,p.p.z);const D=Math.hypot(q.x,q.z);gf=foc==='geofence'?(ph?54:36):ph?42:33;/* leave room for the truck's loop */const hh=2*Math.tan(gf/2*Math.PI/180)*D;gsy=(E.y-q.y)/hh+(ph?(foc==='geofence'?.34:.32):.03);gsx=ph?0:(view==='creative'?-1:1)*.3;return}
    if(open){gl.set(0,E.y,ZB);gf=ph?50:36;gsx=ph?0:.27;gsy=ph?.3:-.03;return}
    const side=cl(Math.abs(lean),0,1),devw=cl(-lean,0,1);gf=ph?VF(7.3+((lean<0?5.5:5)-7.3)*side,7.2):VF(9.7,6.25);if(ph&&devw>0){const k=squat();gsy=.05+.045*k*devw;const need=(1.95/-PHONE.geofence[1]+.075)/2/(.5+gsy-(118/innerHeight));gf+=Math.max(0,2*Math.atan(need)*180/Math.PI-gf)*devw}gl.set(ph?2.45*lean:lean*.35,E.y,ZB)}
  function lay(){/* the name: every letter is the same size, so they queue up closer or wider */
    for(const row of ['n','w']){const L=LT.filter(l=>l.row===row);let x=0,xs=[];const run=s=>{x=s;xs=[];for(const l of L){const k=m(x+l.adv*.5);xs.push(x+l.adv*k/2);x+=l.adv*k}return x};let W=run(-1.8)+1.8;for(let i=0;i<3;i++)W=run(-W/2)+W/2;L.forEach((l,i)=>{l.p.x=xs[i]-(run(-W/2)-W/2)/2;l.p.y=row==='n'?2.08:2.08+.09+LT.find(q=>q.row==='n').h*m(xs[i]);})}}
  let slow=.016,fn=0,pr=DPR;
  let odd=0,shutAt=0,scrollAt=-1e9;addEventListener('scroll',()=>scrollAt=performance.now(),{capture:true,passive:true});
  function frame(){requestAnimationFrame(frame);if(document.hidden)return;odd^=1;if(open&&tall()&&!first){const n=performance.now();shutAt=shutAt||n;if(n-shutAt>1500&&(n-scrollAt<180||odd))return}else shutAt=0;/* a page is open: let its scrolling have the phone to itself */const raw=first?0:ck.getDelta(),dt=Math.min(.05,raw);if(raw>0&&raw<.5&&!open&&!live()){slow=slow*.95+raw*.05;if(++fn>70&&slow>.03&&pr>.8){pr=Math.max(.8,pr*.8);R.setPixelRatio(pr);px.value=Math.max(1,pr*.75);size();fn=0;slow=.016}}t+=RM?0:dt;const lv=live(),k=RM||first?1:1-Math.exp(-(drag&&drag.mv>8?32:7.5)*dt),kc=RM||first?1:1-Math.exp(-(trick||tl?3.9:lv&&!open?34:tall()?7:4.8)*dt);
    if(intro&&!open&&!trick){const s=t-.5;goal=s<0?-.55:s<3.6?-.55*Math.cos(s*1.75)*(s<1.8?1.5:1)*Math.exp(-Math.max(0,s-1.8)*1.1):0;if(s>4.4)intro=0}
    const breathe=view==='wall'&&!open&&!drag&&!intro&&!trick&&!RM?mx*.3:0;lean+=((cl(goal+breathe,-1.12,1.12))-lean)*k;tk+=((trick?1:0)-tk)*kc;
    if(wipe.value<1)wipe.value=Math.min(1,wipe.value+dt/.9);Object.keys(col).forEach(s=>tgt[s]&&col[s].value.lerp(tgt[s],RM||first?1:1-Math.pow(.01,dt)));FADE.value+=((tint?1:0)-FADE.value)*(RM||first?1:1-Math.pow(.01,dt));beat*=Math.pow(.004,dt);
    {const ease=v=>{v=cl(v,0,1);return v*v*(3-2*v)},wD=trick?0:ease((-lean-.2)/.65),wC=trick?0:ease((lean-.2)/.65),mixx=(a,b,w)=>a+(b-a)*w;const o=PR.gyaandweep,d=1,ph=tall(),x0=d?(ph?-.56:.72):AIR.home[0],y0=d?(open&&foc==='gyaandweep'?1.5:ph?2.86-.5*squat():AIR.y):AIR.home[1],s0=d?(ph?.62:AIR.s):AIR.home[2];/* the island drifts over to fill the wall */const x=mixx(AIR.home[0],x0,wD),y=mixx(AIR.home[1],y0,wD),s=mixx(AIR.home[2],s0,wD);const e=RM||first?1:1-Math.exp(-(live()?26:9)*dt);o.p.x+=(x-o.p.x)*e;o.p.y+=(y-o.p.y)*e;o.s+=(s-o.s)*e;
      {const l=PR.landscapes,g=ph?[.47,1.02]:[.5,1.22];/* in the creative corner the painting steps up to fill the wall */l.p.x+=(mixx(.86,g[0],wC)-l.p.x)*e;l.s+=(mixx(.74,g[1],wC)-l.s)*e}
      {const h=PR.antihealth,h1=wC;h.at0=h.at0||[h.p.x,h.p.y,h.p.z,h.s];const g=(ph?[3.37,2.46,-6.7,.28]:[3.65,1.98,-6.9,.42]).map((v,i)=>mixx(h.at0[i],v,h1));h.p.x+=(g[0]-h.p.x)*e;h.p.y+=(g[1]+(RM?0:Math.sin(t*.8)*.03*h1)-h.p.y)*e;h.p.z+=(g[2]-h.p.z)*e;h.s+=(g[3]-h.s)*e}
      /* on a phone the dev corner packs in: fridge at the side, truck parked in front of it, bench on the right */
      const pk=ph&&!open?wD:0;PHONE.geofence[1]=-4.9-.75*squat();PHONE.geofence[0]=PHONE.geofence[1]*.285;for(const[o2,k]of[[men.dev,'dev'],[PR.fridge,'fridge'],[PR.geofence,'geofence'],[PR.bench,'bench']]){const h=o2.home||(o2.home=[o2.p.x,o2.p.z,o2.s]),g=PHONE[k].map((v,i)=>mixx(h[i],v,pk));o2.p.x+=(g[0]-o2.p.x)*e;o2.p.z+=(g[1]-o2.p.z)*e;o2.s+=(g[2]-o2.s)*e}
      for(const i of['ai','poc'])PR[i].s+=(mixx(i==='ai'?.7:.55,PHONE[i],pk)-PR[i].s)*e;PR.ai.p.z=PR.bench.p.z;PR.poc.p.z=PR.bench.p.z+.05;
      const b=PR.bench,z=m(b.p.x)*b.grow;for(const[i,ox]of[['ai',-.37],['poc',.36]]){PR[i].p.x=b.p.x+ox*z*b.s;PR[i].p.y=.39*z*b.s}}
    lay();aim();pos.lerp(gp,kc);look.lerp(gl,kc);fov+=(gf-fov)*kc;sx+=(gsx-sx)*kc;sy+=(gsy-sy)*kc;if(!trick&&pos.distanceTo(E)<.02)pos.copy(E);tl=pos.distanceTo(E)>.02?1:0;
    const real=trick||tl;uC.value=real?KM*lean:0;off.value=real?cl(pos.distanceTo(E)/6,0,1.01):0;
    cam.position.copy(pos);cam.fov=fov;q.copy(look);if(!real){q.x+=mx*.12;}cam.lookAt(q);cam.setViewOffset(innerWidth,innerHeight,sx*innerWidth,sy*innerHeight,innerWidth,innerHeight);cam.updateMatrixWorld();
    things.forEach(o=>{o.hot+=((o.id&&o.id===hot&&!open?1:0)-o.hot)*Math.min(1,dt*12);const G=o.let?((open?view==='wall':view==='wall'||trick)?1:0):open?(o.id===foc?(o.id==='gyaandweep'?1.32:o.id==='antihealth'?(tall()?2:1.4):1.75):o.man||(o.id==='bench'&&(foc==='ai'||foc==='poc'))?1:.8):1;o.grow+=(G-o.grow)*k;o.live&&o.live(t,beat);if(o.in){o.in.rotation.y=o.ry+Math.sin(t*.8+o.ph)*.05+(o.id===foc?Math.sin(t*.6)*.25:0)}
      if(o.look){o.look.rotation.set(cl(my,-1,1)*.4,cl(mx,-1,1)*.6,0)}
      if(o.man){const b=Math.sin(t*1.7+o.ph)*.012;o.body.scale.y=1+b;const other=men[o.id==='dev'?'creative':'dev'],d=m(o.p.x);o.hd.rotation.x=cl((d-1)*.42,-.3,.24)+my*.12-(beat*.05);o.hd.rotation.y=cl(mx*.5-(o.id==='dev'?-.12:.12),-.6,.6)+(o.id==='dev'?1:-1)*Math.abs(lean)*.12;const bl=(t+o.ph*2)%3.7<.11?.12:1.25;o.eyes.forEach(e=>e.scale.y=bl);o.arm.rotation.z=o.id==='creative'?Math.sin(t*1.9)*.09-(d>1.2?.0:0):0;if(o.id==='dev')o.arm.position.y=Math.sin(t*9)*.006;o.dz=0;void other}
    });
    /* shadows are cast in the room you think you see */
    const place=r=>things.forEach(o=>{const d=m(o.p.x),s=o.s*o.grow*(1+o.hot*.09);if(r){o.g.position.copy(E).addScaledVector(q.copy(o.p).sub(E),1/d);o.g.scale.setScalar(s)}else{o.g.position.copy(o.p);o.g.scale.setScalar(s*d)}o.g.visible=o.grow>.02});
    peep.visible=sight.visible=false;place(false);if(!LITE||odd||first||real){R.setRenderTarget(smap);R.clear();scene.overrideMaterial=depth;R.render(scene,sun);scene.overrideMaterial=null}uR.value=real?1:0;
    if(!real&&(!LITE||!odd||first)){W.scale.y=-1;uM.value=-1;cam.layers.set(1);R.setRenderTarget(mirror);R.setClearColor(0,0);R.clear();R.render(scene,cam);W.scale.y=1;uM.value=1}
    R.setRenderTarget(null);R.setClearColor(col.f1.value,1);R.clear();cam.layers.set(0);cam.layers.enable(1);place(real);
    if(real&&pos.distanceTo(E)>3){peep.visible=sight.visible=true;const a=sight.geometry.attributes.position,c=[[-X,0],[X,0],[X,HT],[-X,HT]];c.forEach(([x,y],i)=>{const p=tr(q.set(x,y,ZB).clone());a.setXYZ(i*2,E.x,E.y,E.z);a.setXYZ(i*2+1,p.x,p.y,p.z)});a.needsUpdate=true;sight.computeLineDistances();sight.material.color.copy(col.f2.value)}
    const strip=open&&tall()&&shutAt&&performance.now()-shutAt>1200;if(strip){R.setScissorTest(true);R.setScissor(0,innerHeight*.7,innerWidth,innerHeight*.3)}R.render(scene,cam);if(strip)R.setScissorTest(false);if(real)place(false);
    if(real){q.copy(E);q.y+=.5;q.project(cam);you.style.transform=`translate(-50%,-100%) translate(${cl((q.x+1)/2*innerWidth,100,innerWidth-100).toFixed(1)}px,${((1-q.y)/2*innerHeight).toFixed(1)}px)`}
    /* labels */
    if(!open)labs.forEach(l=>{if(l.b.dataset.on!=='true')return;const o=l.t,d=m(o.p.x);q.copy(o.p);if(l.big&&!real&&!tall())q.x+=Math.sign(o.p.x)*.42*d;if(real){q.sub(E).multiplyScalar(1/d).add(E);q.y+=o.h*o.s+.35}else if(o.id==='gyaandweep')q.y+=(tall()?-.02:.36)*o.s*d;else if(o.id==='geofence'&&tall())q.y-=.42;else q.y+=((o.h||1)*o.s*d)+(l.big?.2:.14+({fridge:.06,ai:tall()?.52:.36,landscapes:.42,poc:.02}[o.id]||0));q.project(cam);const ph=tall();const w=(l.w||(l.w=l.b.offsetWidth))/2*1.1+6;let x=(q.x+1)/2*innerWidth,y=(1-q.y)/2*innerHeight;const vis=x>-w*.2&&x<innerWidth+w*.2;x=cl(x,w,innerWidth-w);y=Math.max(y,ph?96:78);l.b.style.transform=`translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(trick?.72:l.big?.62+.38*d:.8+.2*d).toFixed(3)})`;l.b.style.visibility=vis?'visible':'hidden'});
    document.documentElement.style.setProperty('--ld',(1-lean*.27).toFixed(3));document.documentElement.style.setProperty('--lc',(1+lean*.27).toFixed(3));$('knob').style.left=(50+lean*50)+'%';
    if(trick&&(frame.n=(frame.n||0)+1)%20===0)words();if(first){first=0;ck.start();document.body.classList.add('ready')}}
  const ck=new T.Clock(false),route=()=>{const x=location.hash.slice(1).split('/')[0].replace(/^thali$/,'fridge').replace(/^fatmug$/,'vendor');if(all[x]){intro=0;if(open)shut();if(x!==view)go(x)}else if(x==='trick')setTrick(1);else if(find(x)){intro=0;if(!open||find(x)[1].id!==open||find(x)[2])show(x,0)}};
  size();addEventListener('resize',()=>{size();labs.forEach(l=>l.w=0)});setTheme('wall');go('wall');tone();if(!RM&&!location.hash)intro=1;route();addEventListener('hashchange',route);frame();document.fonts&&document.fonts.ready.then(()=>labs.forEach(l=>l.w=0));
  return{scene,cam,go,show,setTrick,men,PR};
}
