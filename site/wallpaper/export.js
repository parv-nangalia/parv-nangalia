/* Turns a scene into files: looping MP4, looping GIF, PNG, and a day-changing HEIC. */
import {render,W} from './engine.js';
import {Muxer,ArrayBufferTarget} from './lib/mp4-muxer.js';
import {GIFEncoder,quantize,applyPalette} from './lib/gifenc.js';
export class Stopped extends Error{}
const breathe=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0)});
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{alpha:false})]};
const check=s=>{if(s?.aborted)throw new Stopped('stopped')};

export const canVideo=()=>typeof VideoEncoder!=='undefined';
async function pickCodec(w,h,fps,bitrate){
  const L=[['avc','avc1.640033'],['avc','avc1.640034'],['avc','avc1.64003c'],['avc','avc1.64003d'],['hevc','hvc1.1.6.L153.B0'],['hevc','hvc1.1.6.L156.B0'],['hevc','hvc1.1.6.L180.B0']];
  for(const[k,codec]of L){const c={codec,width:w,height:h,bitrate,framerate:fps,latencyMode:'quality',...(k==='avc'?{avc:{format:'avc'}}:{hevc:{format:'hevc'}})};try{const s=await VideoEncoder.isConfigSupported(c);if(s.supported)return[k,c]}catch(_){}}
  return null}
export async function mp4(scene,st,{w,h,fps,seconds,signal,on}){
  if(!canVideo())throw Error('This browser can’t write video. Use Safari 16.4 or later, Chrome or Edge.');
  const n=Math.round(seconds*fps),bitrate=Math.round(clampRate(w*h*fps*.055)),pick=await pickCodec(w,h,fps,bitrate);if(!pick)throw Error('This browser can’t write video at that size. Pick a smaller size.');
  const[kind,cfg]=pick,target=new ArrayBufferTarget(),mux=new Muxer({target,video:{codec:kind,width:w,height:h,frameRate:fps},fastStart:'in-memory',firstTimestampBehavior:'offset'});let fail=null;
  const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>fail=e});enc.configure(cfg);const[c,x]=canvas(w,h),us=1e6/fps;
  try{for(let i=0;i<n;i++){check(signal);if(fail)throw fail;render(x,w,h,scene,{...st,D:seconds},i/n);const f=new VideoFrame(c,{timestamp:Math.round(i*us),duration:Math.round(us)});enc.encode(f,{keyFrame:i%(fps*2)===0});f.close();while(enc.encodeQueueSize>3){await new Promise(r=>setTimeout(r,2));check(signal);if(fail)throw fail}on?.((i+1)/n);if(i%2)await breathe()}
    await enc.flush();if(fail)throw fail;mux.finalize();return{blob:new Blob([target.buffer],{type:'video/mp4'}),codec:kind==='avc'?'H.264':'HEVC'}}finally{if(enc.state!=='closed')enc.close()}}
const clampRate=r=>Math.max(4e6,Math.min(6e7,r));

/* 4 x 4 ordered dither: hides the steps in a sky that only 255 colours can hold */
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v/16-.47)*13);
const dither=(d,w)=>{for(let i=0,p=0;i<d.length;i+=4,p++){const b=BAYER[(p%w&3)|((p/w|0)&3)<<2];d[i]=d[i]+b;d[i+1]=d[i+1]+b;d[i+2]=d[i+2]+b}return d};
export async function gif(scene,st,{w,h,fps,seconds,signal,on}){
  const s={...st,D:seconds,grain:false},n=Math.round(seconds*fps),delay=Math.round(100/fps)*10,[,x]=canvas(w,h),[,sx]=canvas(240,Math.round(240*h/w)),sh=Math.round(240*h/w),bag=new Uint8ClampedArray(240*sh*4*8);
  for(let i=0;i<8;i++){render(sx,240,sh,scene,s,i/8);bag.set(sx.getImageData(0,0,240,sh).data,i*240*sh*4)}
  const pal=quantize(bag,255,{format:'rgb565'});while(pal.length<255)pal.push([0,0,0]);pal.push([255,0,255]);const T=255,g=GIFEncoder({initialCapacity:1<<22});let last=null;const real=pal.slice(0,255);
  for(let i=0;i<n;i++){check(signal);render(x,w,h,scene,s,i/n);const d=dither(x.getImageData(0,0,w,h).data,w),ix=applyPalette(d,real,'rgb565'),full=ix.slice();if(last)for(let k=0;k<ix.length;k++)if(ix[k]===last[k])ix[k]=T;g.writeFrame(ix,w,h,{palette:i?undefined:pal,delay,repeat:0,dispose:1,transparent:!!last,transparentIndex:T});last=full;on?.((i+1)/n);await breathe()}
  g.finish();return{blob:new Blob([g.bytes()],{type:'image/gif'})}}

export const png=(scene,st,{w,h,p=0})=>new Promise((ok,no)=>{const[c,x]=canvas(w,h);render(x,w,h,scene,st,p);c.toBlob(b=>b?ok({blob:b}):no(Error('That size is too big for this browser.')),'image/png')});

/* ---------- HEIC with Apple's hidden timetable ---------- */
const enc=new TextEncoder(),cat=(...a)=>{const L=a.map(v=>typeof v==='string'?enc.encode(v):v instanceof Uint8Array?v:new Uint8Array(v)),o=new Uint8Array(L.reduce((s,v)=>s+v.length,0));let p=0;L.forEach(v=>{o.set(v,p);p+=v.length});return o};
const u16=v=>[v>>8&255,v&255],u32=v=>[v>>>24&255,v>>>16&255,v>>>8&255,v&255],box=(t,...a)=>{const b=cat(...a);return cat(u32(b.length+8),t,b)},fbox=(t,v,f,...a)=>box(t,[v,f>>16&255,f>>8&255,f&255],...a);
export function bplist(root){const O=[],add=v=>{const i=O.length;O.push(null);if(Array.isArray(v))O[i]=[0,v.map(add),'a'];else if(v&&typeof v==='object'&&!('real'in v)){const k=Object.keys(v);O[i]=[0,[...k.map(add),...k.map(q=>add(v[q]))],'d',k.length]}else O[i]=[0,v,typeof v==='string'?'s':typeof v==='object'?'r':'i'];return i};add(root);
  const len=(m,n)=>n<15?[m|n]:[m|15,0x10,n],by=O.map(([,v,t,n])=>{if(t==='a')return[...len(0xA0,v.length),...v];if(t==='d')return[...len(0xD0,n),...v];if(t==='s')return[...len(0x50,v.length),...enc.encode(v)];if(t==='i')return[0x10,v];const f=new DataView(new ArrayBuffer(8));f.setFloat64(0,v.real);return[0x23,...new Uint8Array(f.buffer)]});
  const off=[];let p=8;by.forEach(b=>{off.push(p);p+=b.length});return cat('bplist00',...by,off.flatMap(u16),[0,0,0,0,0,0,2,1],[0,0,0,0],u32(O.length),[0,0,0,0],u32(0),[0,0,0,0],u32(p))}
export function timetable(hours){/* times are fractions of a day; ap names the pictures for light and dark mode */
  const near=h=>hours.reduce((b,v,i)=>Math.abs(v-h)<Math.abs(hours[b]-h)?i:b,0),b=bplist({ap:{d:near(0),l:near(13)},ti:hours.map((h,i)=>({i,t:{real:h/24}}))});let s='';b.forEach(v=>s+=String.fromCharCode(v));
  return`<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:apple_desktop="http://ns.apple.com/namespace/1.0/" apple_desktop:h24="${btoa(s)}"/></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`}
export function heif(frames,hvcC,w,h,xmp){const n=frames.length,X=n+1,meta0=enc.encode(xmp),items=[...frames,meta0];
  const make=base=>{let p=base;const loc=items.flatMap((d,i)=>{const r=[...u16(i+1),0,0,0,1,...u32(p),...u32(d.length)];p+=d.length;return r});
    return fbox('meta',0,0,fbox('hdlr',0,0,u32(0),'pict',new Uint8Array(12),[0]),fbox('pitm',0,0,u16(1)),fbox('iloc',0,0,[0x44,0],u16(X),loc),fbox('iinf',0,0,u16(X),...frames.map((_,i)=>fbox('infe',2,0,u16(i+1),[0,0],'hvc1',[0])),fbox('infe',2,0,u16(X),[0,0],'mime',[0],'application/rdf+xml',[0])),
      fbox('iref',0,0,box('cdsc',u16(X),u16(1),u16(1))),box('iprp',box('ipco',box('hvcC',hvcC),fbox('ispe',0,0,u32(w),u32(h)),fbox('pixi',0,0,[3,8,8,8])),fbox('ipma',0,0,u32(n),...frames.map((_,i)=>[...u16(i+1),3,0x81,2,3]))))};
  const ftyp=box('ftyp','heic',u32(0),'mif1','heic'),size=make(0).length,head=ftyp.length+size+8;return cat(ftyp,make(head),u32(8+items.reduce((s,d)=>s+d.length,0)),'mdat',...items)}
export const HOURS=[0,5,6.4,8,10.5,13,16.4,18.1,19.4,21.3];
export async function dynamic(scene,st,{w,h,signal,on}){
  let cfg=null;if(canVideo())for(const codec of['hvc1.1.6.L153.B0','hvc1.1.6.L156.B0','hvc1.1.6.L180.B0']){const c={codec,width:w,height:h,bitrate:9e7,framerate:10,latencyMode:'quality',hevc:{format:'hevc'}};try{if((await VideoEncoder.isConfigSupported(c)).supported){cfg=c;break}}catch(_){}}
  const N=HOURS.length,files=[],[c,x]=canvas(w,h);
  if(!cfg){for(let i=0;i<N;i++){check(signal);const{blob}=await png(scene,{...st,hour:HOURS[i]},{w,h});files.push([`${String(Math.floor(HOURS[i])).padStart(2,'0')}-${String(Math.round(HOURS[i]%1*60)).padStart(2,'0')}.png`,new Uint8Array(await blob.arrayBuffer())]);on?.((i+1)/N);await breathe()}return{files,heic:false}}
  const out=[];let desc=null,fail=null;const e=new VideoEncoder({output:(k,m)=>{const b=new Uint8Array(k.byteLength);k.copyTo(b);out.push(b);const q=m?.decoderConfig?.description;if(q&&!desc)desc=new Uint8Array(ArrayBuffer.isView(q)?q.buffer.slice(q.byteOffset,q.byteOffset+q.byteLength):q.slice(0))},error:q=>fail=q});e.configure(cfg);
  try{for(let i=0;i<N;i++){check(signal);render(x,w,h,scene,{...st,hour:HOURS[i]},0);const f=new VideoFrame(c,{timestamp:i*1e5,duration:1e5});e.encode(f,{keyFrame:true});f.close();await e.flush();if(fail)throw fail;on?.((i+1)/N);await breathe()}}finally{if(e.state!=='closed')e.close()}
  if(!desc||out.length!==N)throw Error('This browser’s HEVC writer gave an incomplete file. Try Safari or Chrome on your Mac.');return{files:[['wallpaper.heic',heif(out,desc,w,h,timetable(HOURS))]],heic:true}}

/* a plain, uncompressed zip */
const CRC=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;t[i]=c}return t})();
export function zip(files){const le=(v,n)=>Array.from({length:n},(_,i)=>v>>>8*i&255),A=[],C=[];let p=0;files.forEach(([name,d])=>{let c=-1;for(let i=0;i<d.length;i++)c=CRC[(c^d[i])&255]^c>>>8;c=(c^-1)>>>0;const nm=enc.encode(name),h=[...le(20,2),...le(2048,2),0,0,0,0,...le(23585,2),...le(c,4),...le(d.length,4),...le(d.length,4),...le(nm.length,2),0,0];A.push(new Uint8Array([80,75,3,4,...h]),nm,d);C.push(cat([80,75,1,2,20,0],h,[0,0,0,0,0,0],[0,0,0,0],le(p,4),nm));p+=30+nm.length+d.length});const cs=C.reduce((s,v)=>s+v.length,0);return new Blob([...A,...C,new Uint8Array([80,75,5,6,0,0,0,0,...le(files.length,2),...le(files.length,2),...le(cs,4),...le(p,4),0,0])],{type:'application/zip'})}
