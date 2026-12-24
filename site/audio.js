/* Raga House engine, carried over from your Raga House Player. Added: setRiff (paint your own phrase) and jump. */
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
window.music=(()=>{
  let ac,bus,lp,master,duck,rev,del,noise,crGain,timer=null,nextT=0,step=0,on=false,bpm=120,seed=7,key=0,vibe=.35,rising=false,mel=[],prevB=0,started=false;
  const layers={drums:true,bass:true,keys:true,lead:true,texture:true};let lead='sitar',tarafIn,tarafNodes=[],an,prevL=0,hooks={beat(){},bar(){}};
  const KEYS=[0,5,-3,2,7,-5,4,-2];
  const RAGAS={
    bhupali:{name:'Bhupali',time:'evening',sw:'Sa Re Ga Pa Dha',sc:[0,2,4,7,9],pr:[[0,[0,4,7,11,14]],[9,[9,12,16,19,23]],[2,[2,5,9,12,16]],[5,[5,9,12,16,19]]]},
    vibhas:{name:'Vibhas',time:'dawn',sw:'Sa re Ga Pa dha (komal re, dha)',sc:[0,1,4,7,8],pr:[[0,[0,4,7,12,16]],[1,[1,5,8,13]],[0,[0,4,7,12,16]],[8,[8,12,15,20]]]},
    sarang:{name:'Madhmad Sarang',time:'midday',sw:'Sa Re ma Pa ni (komal ni)',sc:[0,2,5,7,10],pr:[[0,[0,4,7,10,14]],[5,[5,9,12,14,17]],[10,[10,14,17,21]],[7,[7,10,14,17]]]},
    shivranjani:{name:'Shivranjani',time:'night',sw:'Sa Re ga Pa Dha (komal ga)',sc:[0,2,3,7,9],pr:[[0,[0,3,7,10,14]],[5,[5,9,12,15,19]],[3,[3,7,10,14,19]],[5,[5,9,12,15,19]]]},
    malkauns:{name:'Malkauns',time:'late night',sw:'Sa ga ma dha ni (komal ga, dha, ni)',sc:[0,3,5,8,10],pr:[[0,[0,3,10,14]],[8,[8,12,15,19]],[5,[5,8,12,15]],[10,[10,14,17,20]]]}};
  let R=RAGAS.bhupali,own=null;
  const THEKA=['dha','dhin','dhin','dha','dha','dhin','dhin','dha','dha','tin','tin','ta','ta','dhin','dhin','dha'];
  const m2f=m=>440*Math.pow(2,(m-69)/12), spb=()=>60/bpm/4, cut=()=>18000*Math.pow(1500/18000,vibe);
  function genRiff(){if(own){const S=[...R.sc,12],on=own.map((d,i)=>d==null?-1:i).filter(i=>i>=0);mel=new Array(128).fill(null);for(let b=0;b<8;b++)on.forEach((i,k)=>{mel[b*16+i]={m:S[Math.min(own[i],S.length-1)],len:Math.max(1,(k<on.length-1?on[k+1]:16)-i)}});return}const r=rng(seed*97+key*13+R.sc[1]*7),S=[];[0,12].forEach(o=>R.sc.forEach(p=>S.push(p+o)));S.push(24);
    const T=[[0,2,3,6,8,10,11,14],[0,3,6,8,11,14],[0,2,4,6,7,10,12,14,15],[0,3,4,7,8,11,14]][Math.floor(r()*4)];
    const walk=(lo,hi,start,end)=>{let i=start;return T.map((p,k)=>{if(k===T.length-1&&end!=null)i=end;else if(k)i=Math.max(lo,Math.min(hi,i+[-2,-1,-1,1,1,2][Math.floor(r()*6)]));return[p,S[i]]})};
    const A=walk(0,6,2+Math.floor(r()*3)),B=walk(4,10,7,5),B2=walk(4,10,8,10);
    mel=new Array(128).fill(null);[[A,0],[B,16],[A,32],[B2,48],[A,64],[B,80],[A,96],[B2,112]].forEach(([ph,o],n)=>ph.forEach(([p,m],k)=>{const nx=k<ph.length-1?ph[k+1][0]:16;mel[o+p]={m,len:(k===ph.length-1&&n%2)?Math.max(4,nx-p):Math.max(1,nx-p)}}));}
  genRiff();
  const ksCache={};
  function ks(m,type){const k=type+m;if(ksCache[k])return ksCache[k];const sr=ac.sampleRate,f=m2f(m),len=Math.floor(sr*(type==='sarod'?1.6:type==='sitar'?2.4:1.8)),buf=ac.createBuffer(1,len,sr),out=buf.getChannelData(0);
    const P={santoor:{c:[1,1.0035],dec:.9968,w:.6,lp:.3,buzz:0},sitar:{c:[1],dec:.9982,w:.52,lp:.05,buzz:.55},sarod:{c:[1],dec:.996,w:.56,lp:.5,buzz:.12}}[type];
    P.c.forEach(c=>{const N=Math.max(2,Math.round(sr/(f*c)-(1-P.w))),d=new Float32Array(N);let pv=0;for(let i=0;i<N;i++){const x=type==='sarod'?(i<N/2?1:-1)*(1-i/N)+(Math.random()-.5)*.3:Math.random()*2-1;pv=pv*P.lp+x*(1-P.lp);d[i]=pv}let p=0;for(let i=0;i<len;i++){const a=d[p],b=d[(p+1)%N];out[i]+=a/P.c.length;d[p]=(a*P.w+b*(1-P.w))*P.dec;p=(p+1)%N}});
    if(P.buzz){let last=0;for(let i=0;i<len;i++){const dlt=out[i]-last;last=out[i];out[i]+=P.buzz*Math.sign(dlt)*Math.sqrt(Math.abs(dlt))*.35}}
    let mx=0;for(let i=0;i<len;i++)mx=Math.max(mx,Math.abs(out[i]));for(let i=0;i<len;i++)out[i]/=mx||1;
    return ksCache[k]=buf}
  function buildTaraf(){if(!ac)return;tarafNodes.forEach(n=>n.disconnect());tarafNodes=[];const outG=ac.createGain();outG.gain.value=3.2;outG.connect(bus);send(outG,.6,rev);tarafNodes.push(outG);
    [72,84].forEach(o=>R.sc.forEach(s=>{const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=70;f.frequency.value=m2f(o+key+s);tarafIn.connect(f);f.connect(outG);tarafNodes.push(f)}))}
  function init(){
    ac=new (window.AudioContext||window.webkitAudioContext)();
    master=ac.createGain();master.gain.value=0;const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;master.connect(comp);an=ac.createAnalyser();an.fftSize=1024;comp.connect(an);an.connect(ac.destination);
    bus=ac.createGain();lp=ac.createBiquadFilter();lp.type='lowpass';lp.Q.value=.7;lp.frequency.value=cut();bus.connect(lp);lp.connect(master);
    duck=ac.createGain();duck.connect(bus);
    rev=ac.createConvolver();const L=ac.sampleRate*2.6,ir=ac.createBuffer(2,L,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3)}rev.buffer=ir;const ro=ac.createGain();ro.gain.value=.35;rev.connect(ro);ro.connect(bus);
    del=ac.createDelay(1);del.delayTime.value=spb()*3;const fb=ac.createGain();fb.gain.value=.3;const dout=ac.createGain();dout.gain.value=.2;del.connect(fb);fb.connect(del);del.connect(dout);dout.connect(bus);
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
    const cb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),cd=cb.getChannelData(0);for(let i=0;i<cd.length;i++)cd[i]=(Math.random()*2-1)*.02+(Math.random()<.0004?(Math.random()*2-1)*.8:0);
    const cs=ac.createBufferSource();cs.buffer=cb;cs.loop=true;const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=400;crGain=ac.createGain();crGain.gain.value=.03+.12*vibe;cs.connect(hp);hp.connect(crGain);crGain.connect(master);cs.start();tarafIn=ac.createGain();tarafIn.gain.value=.25;buildTaraf();
  }
  const env=(g,t,pk,a,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
  const send=(n,amt,dst)=>{const s=ac.createGain();s.gain.value=amt;n.connect(s);s.connect(dst)};
  function o(type,f,t,end){const x=ac.createOscillator();x.type=type;x.frequency.value=f;x.start(t);x.stop(end);return x}
  function tone(f,t,pk,dec,dst=bus,rv=0){const x=o('sine',f,t,t+dec+.05),g=ac.createGain();env(g,t,pk,.002,dec);x.connect(g);g.connect(dst);if(rv)send(g,rv,rev);return x}
  function nz(t,type,f,pk,dec,q=1,rv=0,dst=bus){const s=ac.createBufferSource();s.buffer=noise;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=ac.createGain();env(g,t,pk,.002,dec);s.connect(fl);fl.connect(g);g.connect(dst);if(rv)send(g,rv,rev);s.start(t);s.stop(t+dec+.05)}
  function kick(t){const x=o('sine',125,t,t+.4),g=ac.createGain();x.frequency.setValueAtTime(125,t);x.frequency.exponentialRampToValueAtTime(48,t+.1);env(g,t,.9,.003,.3);x.connect(g);g.connect(bus);nz(t,'highpass',3000,.04,.015);
    duck.gain.cancelScheduledValues(t);duck.gain.setValueAtTime(.25,t);duck.gain.setTargetAtTime(1,t+.03,.09)}
  function clap(t){[0,.011,.023].forEach(k=>nz(t+k,'bandpass',1300,.15,.03,1.2));nz(t+.03,'bandpass',1300,.12,.14,1,.3)}
  function rim(t){tone(1750,t,.045,.03);nz(t,'bandpass',3200,.05,.02,6)}
  /* tabla: dayan tuned to the raga's Sa */
  const sa=()=>m2f(72+key);
  function na(t,v=1){const x=tone(sa(),t,.07*v,.12,bus,.15);x.frequency.exponentialRampToValueAtTime(sa()*.985,t+.1);tone(sa()*2,t,.02*v,.05);nz(t,'bandpass',3000,.03*v,.015,3)}
  function tin(t,v=1){tone(sa(),t,.05*v,.35,bus,.25);tone(sa()*2,t,.025*v,.25);tone(sa()*3,t,.012*v,.18)}
  function ge(t,v=1){const x=o('sine',85,t,t+.55),g=ac.createGain();x.frequency.exponentialRampToValueAtTime(125,t+.25);env(g,t,.14*v,.004,.45);x.connect(g);g.connect(bus)}
  function bol(b,t,v=1){if(b==='dha'){na(t,v);ge(t,v)}else if(b==='dhin'){tin(t,v);ge(t,v)}else if(b==='tin')tin(t,v);else na(t,v)}
  function crash(t){nz(t,'highpass',5000,.07,1.8,.7,.5)}
  function boom(t){const x=o('sine',70,t,t+1),g=ac.createGain();x.frequency.exponentialRampToValueAtTime(32,t+.7);env(g,t,.5,.005,.9);x.connect(g);g.connect(master);crash(t)}
  function riser(t,len){const s=ac.createBufferSource();s.buffer=noise;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=2;f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(6000,t+len);const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.08,t+len);g.gain.linearRampToValueAtTime(.0001,t+len+.05);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+len+.1)}
  function ep(notes,t,dur,vel){notes.forEach((m,i)=>{const f=m2f(m),g=ac.createGain(),g2=ac.createGain(),a=o('sine',f,t,t+dur+.1),b=o('sine',f*2,t,t+dur+.1);env(g,t,vel*(i?.75:1),.006,dur);env(g2,t,.3,.004,dur*.25);a.connect(g);b.connect(g2);g2.connect(g);g.connect(duck);send(g,.3,rev)})}
  function pad(notes,t,dur){notes.forEach(m=>[-8,8].forEach(dt=>{const x=o('sawtooth',m2f(m),t,t+dur+.7);x.detune.value=dt;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=700;const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.009,t+.6);g.gain.setValueAtTime(.009,t+dur-.1);g.gain.linearRampToValueAtTime(.0001,t+dur+.6);x.connect(f);f.connect(g);g.connect(duck);send(g,.4,rev)}))}
  function bass(m,t,dur){const f=m2f(m),a=o('sine',f,t,t+dur+.1),b=o('triangle',f,t,t+dur+.1);a.frequency.setValueAtTime(prevB||f,t);a.frequency.exponentialRampToValueAtTime(f,t+.04);prevB=f;const bg=ac.createGain();bg.gain.value=.35;const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=450;const g=ac.createGain();env(g,t,.3,.01,dur);a.connect(fl);b.connect(bg);bg.connect(fl);fl.connect(g);g.connect(duck)}
  function strike(m,t,v,type=lead,bendFrom=0,bendT=.12,dur=0){const s=ac.createBufferSource();s.buffer=ks(m,type);if(bendFrom){s.playbackRate.setValueAtTime(bendFrom,t);s.playbackRate.linearRampToValueAtTime(1,t+bendT)}
    const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=type==='sarod'?120:220;const g=ac.createGain();const pk={santoor:.26,sitar:.22,sarod:.3}[type]*v;g.gain.setValueAtTime(pk,t);if(dur)g.gain.setTargetAtTime(.0001,t+dur,.08);
    s.connect(hp);hp.connect(g);g.connect(bus);send(g,.32,rev);send(g,.14,del);if(type==='sitar')g.connect(tarafIn);s.start(t);s.stop(t+(dur?dur+.6:2.4));return s}
  function leadNote(m,t,len,accent){const S=spb(),f=m2f(m),pf=prevL?m2f(prevL):f,iv=Math.abs(m-prevL);prevL=m;
    if(lead==='santoor'){if(len>=4){const n=Math.floor(len*2*.9);for(let k=0;k<n;k++)strike(m,t+k*S/2,.75*(1-k/n*.6))}else strike(m,t,accent?1:.8);return}
    const bendP=lead==='sitar'?.35:.6, bt=lead==='sitar'?.12:.2;
    const s=strike(m,t,accent?1:.85,lead,(iv>0&&iv<=5&&Math.random()<bendP)?pf/f:0,bt);
    if(len>=4){const up=Math.pow(2,(lead==='sitar'?2:1)/12),mid=t+S*len*.45;s.playbackRate.setValueAtTime(1,mid);s.playbackRate.linearRampToValueAtTime(up,mid+S*1.2);s.playbackRate.linearRampToValueAtTime(1,mid+S*2.6)}}
  function chikari(t){strike(84+key,t,.28,'sitar',0,0,.12)}
  function drone(t,len){const p=R.sc.includes(7)?7:5;[[48+key,0],[48+key+p,.25],[60+key,.5]].forEach(([m,off])=>{const s=t+off*len,x=o('sawtooth',m2f(m),s,s+len),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=1100;const g=ac.createGain();g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(.008,s+.8);g.gain.linearRampToValueAtTime(.0001,s+len);x.connect(f);f.connect(g);g.connect(bus)})}
  function play(s,t){
    const S=spb(),bar=s>>4,st=s%16,sec=bar<4?0:bar<12?1:bar<20?2:bar<24?3:4,khali=bar%4===2;
    if(st%2===1)t+=S*.16;
    const[ro,vo]=R.pr[(bar>>1)%4],root=48+key+ro,ch=vo.map(i=>60+key+i);
    if(st===0){
      if(!rising){if(bar===22){lp.frequency.setValueAtTime(900,t);lp.frequency.exponentialRampToValueAtTime(cut(),t+S*32);riser(t,S*32)}else if(bar!==23)lp.frequency.setTargetAtTime(sec===0?Math.max(500,cut()*[.08,.15,.3,.6][bar]):sec===3?900:cut(),t,.4)}
      if(bar===24)crash(t);
      if(layers.keys&&bar%2===0)pad(ch,t,S*32);
      if(layers.texture&&bar%8===0)drone(t,S*128);
      crGain.gain.setTargetAtTime(layers.texture?.03+.12*vibe:0,t,.1);
    }
    if(layers.drums&&!rising){
      if(sec!==3&&st%4===0)kick(t);
      if(sec>=1&&sec!==3&&(st===4||st===12))clap(t);
      if(sec!==3){if(st%4===2)nz(t,'highpass',7000,.045,.2);else if(st%2===1)nz(t,'highpass',8500,.02+Math.random()*.025,.035)}
      nz(t,'bandpass',6500,.01+Math.random()*.01,.05,.8);
      if(sec>=1&&(st===3||st===13))rim(t);
      if(sec>=1){if(st%4===0){const mt=(bar%4)*4+(st>>2);bol(THEKA[mt],t,mt===0?1.3:.9)}else if(bar%4===3&&st>=13&&Math.random()<.6)na(t,.35)}
    }
    if(layers.bass&&!rising&&sec!==0&&sec!==3){const off={2:0,6:0,7:7,10:0,14:12}[st];if(off!==undefined&&!(khali&&(st===6||st===7)))bass(root-12+off,t,S*(st===7?.9:1.6))}
    if(layers.keys){if(st===0)ep(ch,t,S*12,.032);if(st===6||st===11)ep(ch.slice(1),t,S*2.5,.026)}
    if(layers.lead&&(sec>=2||(sec===1&&bar>=8))){const n=mel[s%128];if(n)leadNote((lead==='sarod'?48:60)+key+n.m,t,n.len,st%4===0);if(lead==='sitar'&&sec!==3&&(st===2||st===10))chikari(t)}
    if(st%4===0){const mt=(bar%4)*4+(st>>2);setTimeout(()=>{hooks.beat(mt);if(st===0)hooks.bar(bar)},Math.max(0,(t-ac.currentTime)*1000))}
  }
  function sched(){while(nextT<ac.currentTime+.12){play(step,nextT);nextT+=spb();step=(step+1)%512}}
  function ui(){hooks.state&&hooks.state(on)}
  
  function start(){if(!ac)init();ac.resume();if(on)return;on=true;master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(.6,ac.currentTime,.3);nextT=ac.currentTime+.06;timer=setInterval(sched,25);ui()}
  function stop(){if(!on)return;on=false;master.gain.setTargetAtTime(0,ac.currentTime,.08);clearInterval(timer);ui()}
  function drop(){rising=false;if(!ac||!on)return;step=24*16;nextT=Math.max(nextT,ac.currentTime+.03);lp.frequency.cancelScheduledValues(ac.currentTime);lp.frequency.setTargetAtTime(cut(),nextT,.08);boom(nextT);bol('dha',nextT,1.4)}
  function whoosh(L=1.07){if(!ac||!on)return false;rising=true;const t0=ac.currentTime+.02,d=L/18;lp.frequency.cancelScheduledValues(t0);lp.frequency.setTargetAtTime(1800,t0,.2);riser(t0,L);
    for(let k=0;k<3;k++)for(let j=0;j<5;j++){const tt=t0+(k*6.5+j)*d;bol(j%2?'ta':'dha',tt,.6+k*.2);if(layers.lead)strike(72+key+R.sc[j],tt,.5+k*.15,lead)}return true}
  return{RAGAS,hooks,layers,
    toggle(){try{on?stop():start()}catch(e){}},isOn:()=>on,
    riff(){return mel.slice(0,16)},setRiff(g){own=g;genRiff()},jump(b){step=b*16},get raga(){return R},get lead(){return lead},get key(){return key},analyser:()=>an,
    setRaga(id){R=RAGAS[id];genRiff();buildTaraf()},
    setKey(k){key=k;genRiff();buildTaraf()},
    setLead(x){lead=x;prevL=0},
    tihai(apply){if(whoosh(1.07)){setTimeout(()=>{apply&&apply();drop()},1070)}else apply&&apply()},
    setBpm(v){bpm=v;if(del)del.delayTime.value=spb()*3},reseed(){seed++;genRiff()},
    setVibe(v){vibe=v;if(ac&&!rising){lp.frequency.setTargetAtTime(cut(),ac.currentTime,.1);crGain.gain.value=layers.texture?.03+.12*v:0}}
  };
})();

