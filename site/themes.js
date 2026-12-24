/* One palette per section and per interest. The room, the people and the page all repaint from these. */
const t=(back,side,side2,ceil,f1,f2,win,ink,hot,sun,cool,a,h,paper,wide,name)=>({back,side,side2,ceil,f1,f2,win,ink,hot,sun,cool,css:{name,a,ona:'#fff',h,b:sun,paper,wide,ink}});
export const THEMES={
 wall:t('#ffd02e','#ff5533','#ffe9b0','#ffe27a','#17121f','#fff8e6','#4cc3ff','#17121f','#ff5533','#fff0a8','#3a4bff','#c93312','#c93312','#fffaea','#ffe9a3'),
 dev:t('#7fe3bd','#127a63','#b9f5dc','#a5efd2','#0c2f33','#f0fff6','#ffd94a','#0c2230','#ff6a3d','#ffd94a','#5a49e0','#0f6b57','#0f6b57','#f4fff9','#cdf5e3'),
 creative:t('#2f63ee','#142f8c','#8fb4ff','#6f98ff','#0c1640','#f4f7ff','#ffd23f','#0b1236','#ff7a1f','#ffd84a','#16bfa6','#1f41bd','#1f41bd','#f8faff','#dbe6ff','#fff6e4'),
 ai:t('#b3a0ff','#4d32c9','#d9ceff','#c9bbff','#1d0f4a','#f5f1ff','#ffe14d','#1a0d42','#ff6f3c','#ffe14d','#17b6a7','#4d32c9','#4d32c9','#faf8ff','#e2daff'),
 geofence:t('#5fd0f5','#0a6c9e','#b5ecff','#94e0f9','#06283d','#f0fbff','#ffc21a','#062338','#ff5a3c','#ffc21a','#0b57d0','#0a5f8c','#0a5f8c','#f5fcff','#ccf0fb'),
 gyaandweep:t('#ff9140','#c23110','#ffc795','#ffae70','#3d1006','#fff4e6','#6fd6ff','#360e05','#2f55ff','#ffe36b','#e8341c','#b52f10','#b52f10','#fffaf4','#ffdfc2'),
 fridge:t('#3fb872','#0d5a3a','#a9ecc4','#79d79d','#08301f','#f2fff7','#ffd94a','#06281a','#ff4f38','#ffd94a','#1d9bd1','#13693f','#13693f','#f6fff9','#cff3dc'),
 poc:t('#cbd8ee','#1c2d70','#eaf0fc','#e0e8f6','#101a45','#f6f9ff','#ffd84a','#0f1840','#ff6a3d','#ffd84a','#2f63ee','#24398f','#24398f','#f9fbff','#dde6f7'),
 vastra:t('#b9dd45','#4a7a12','#e3f5a0','#cfee78','#1d3109','#fbffe8','#5cc6ff','#182807','#ff5a2a','#fff0a0','#2f55d8','#3f6b0c','#3f6b0c','#fcfff2','#e6f7b0'),
 antihealth:t('#a9bdb0','#46604f','#d3e0d7','#c0d0c6','#17231d','#f1f6f2','#ffd98a','#131d18','#ff4a36','#ffd9a0','#2f8f9d','#3d5747','#c42d1b','#f8fbf9','#dbe6df'),
 studio:t('#5a2fd6','#29107a','#a690ff','#8467ee','#150640','#f1ecff','#ff9a3d','#120436','#ffb52e','#ffe58a','#16bfa6','#4d23bd','#4d23bd','#fbf9ff','#e2daff','#fff3de'),
 landscapes:t('#ffb37a','#b5441f','#ffdcb8','#ffc89c','#33190f','#fff4e8','#7fd3ff','#2c150c','#e5502b','#ffe07a','#2f6fe0','#a03a18','#a03a18','#fffaf4','#ffe4cc')
};

/* Soft colours: the same palettes with the shine taken out. Every slot keeps its hue and becomes light and muted. */
const toH=x=>{const[r,g,b]=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;let h=0;if(d)h=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return[h*60,d?d/(1-Math.abs(2*l-1)):0,l]};
const hsl=(h,s,l)=>{const f=n=>{const k=(n+h/30)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)};
export const softFix=x=>{const[h,s,l]=toH(x);return hsl(h,s*.58,.26+.68*l)};
export const soft=q=>{const c=(x,s,l)=>{const[h,o]=toH(x);return hsl(h,Math.min(o,1)*s,l)},A=q.css.a;return{back:c(q.back,.5,.87),side:c(q.side,.42,.78),side2:c(q.side2,.5,.93),ceil:c(q.ceil,.5,.93),f1:c(A,.3,.8),f2:c(q.f2,.6,.97),win:c(q.win,.6,.88),ink:c(A,.22,.36),hot:c(q.hot,.62,.74),sun:c(q.sun,.72,.83),cool:c(q.cool,.5,.73),ui:c(A,.45,.965),uit:c(A,.38,.25),bg:c(q.back,.4,.92),css:{name:c(q.css.name||A,.34,.46),a:c(A,.5,.33),ona:'#ffffff',h:c(q.css.h,.5,.36),b:c(q.sun,.75,.8),paper:c(A,.5,.985),wide:c(q.css.wide,.6,.95),ink:c(A,.3,.2),fill:c(A,.55,.88)}}};
