// 共通の描画・入力・音。各ゲームは add() で登録し、u(更新) d(描画) dn/mv/up(指) を返す
const W=360,H=480,INK='#1d1633',GAMES=[];
let c; // 描画先（一覧の絵とプレイ画面で切り替える）
const BF='"Zen Maru Gothic","Hiragino Maru Gothic ProN",sans-serif',DF='"Dela Gothic One","Hiragino Kaku Gothic StdN",sans-serif';
const add=(n,t,k,how,why,mk)=>GAMES.push({n,t,k,how,why,mk});
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[ri(0,a.length-1)];
const shuf=a=>{a=[...a];for(let i=a.length;i-->1;){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b,x,y)=>Math.hypot(a-x,b-y);
const rank=(v,t)=>{for(const [m,s] of t)if(v>=m)return s;return t[t.length-1][1]};
const inR=(x,y,r)=>x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3];

let EX=0; // 縦長の画面で、上下に広げて描く分（論理px）
function bg(f){c.fillStyle=f;c.fillRect(-20,-20-EX,W+40,H+40+EX*2)}
function fs(f,s,l){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.lineJoin='round';c.lineCap='round';c.stroke()}}
function R(x,y,w,h,r=0,f,s=INK,l=3){c.beginPath();c.roundRect(x,y,Math.max(0,w),Math.max(0,h),Math.min(r,Math.abs(w)/2,Math.abs(h)/2));fs(f,s,l)}
function E(x,y,a,b=a,f,s=INK,l=3,rot=0){c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),rot,0,7);fs(f,s,l)}
function L(p,s=INK,l=3,f,close){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(close||f)c.closePath();fs(f,s,l)}
function arc(x,y,r,a,b,s=INK,l=3){c.beginPath();c.arc(x,y,r,a,b);fs(null,s,l)}
function T(s,x,y,z=16,f=INK,a='center',ff){c.font=(ff?'400 ':'900 ')+z+'px '+(ff||BF);c.textAlign=a;c.textBaseline='middle';c.fillStyle=f;c.fillText(s,x,y)}
function TT(s,x,y,z=30,f='#fff',o=INK,a='center'){c.font='400 '+z+'px '+DF;c.textAlign=a;c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=o;c.lineWidth=z/4;c.strokeText(s,x,y);c.fillStyle=f;c.fillText(s,x,y)}
function wrap(s,x,y,w,z=18,f=INK,a='center'){c.font='900 '+z+'px '+BF;const o=[];let l='';for(const ch of s){if(ch==='\n'||(c.measureText(l+ch).width>w&&!'、。」）？！…ー'.includes(ch))){o.push(l);l=ch==='\n'?'':ch}else l+=ch}o.push(l);o.forEach((q,i)=>T(q,x,y+(i-(o.length-1)/2)*z*1.5,z,f,a));return o.length}
function btn(r,s,f='#e5371b',t='#fff',z=18){R(r[0],r[1]+4,r[2],r[3],16,INK,null);R(...r,16,f);T(s,r[0]+r[2]/2,r[1]+r[3]/2+1,z,t)}
function hud(a,b,f='#fff'){TT(a,14,26,19,f,INK,'left');if(b!=null)TT(b,W-14,26,19,f,INK,'right')}
function meter(x,y,w,v,f,h=14){R(x,y,w,h,h/2,'#fff');if(v>.02)R(x,y,w*clamp(v,0,1),h,h/2,f)}
// 顔 m: smile / o / sleep / angry / sad / flat
function face(x,y,s=1,m='smile',f=INK){c.save();c.translate(x,y);c.scale(s,s);
 for(const k of[-1,1]){if(m==='sleep')arc(k*8,-1,4,.2,2.9,f,2.5);else E(k*8,0,2.6,3.6,f,null);if(m==='angry')L([[k*13,-10],[k*4,-6]],f,2.5);if(m==='sad')L([[k*13,-6],[k*4,-10]],f,2.5)}
 if(m==='smile')arc(0,6,5,.2,2.9,f,2.5);else if(m==='o')E(0,11,3.5,4.5,f,null);else if(m==='sleep')E(0,10,2.5,2,f,null);else if(m==='flat')L([[-4,10],[4,10]],f,2.5);else arc(0,14,5,3.4,6,f,2.5);c.restore()}
// 人 o:{face,hair,walk,skin}
function man(x,y,s=1,col='#1f8fff',o={}){c.save();c.translate(x,y);c.scale(s*(o.flip?-1:1),s);const w=Math.sin(o.walk||0)*8;
 L([[-6,-16],[-6+w,0]],INK,7);L([[6,-16],[6-w,0]],INK,7);R(-15,-50,30,38,12,col);
 L([[-14,-40],[-20,-24+w/2]],INK,6);L([[14,-40],[20,-24-w/2]],INK,6);
 E(0,-64,17,17,o.skin||'#ffdcbd');c.beginPath();c.arc(0,-66,17,Math.PI,0);c.quadraticCurveTo(4,-72,-17,-66);fs(o.hair||INK,INK,3);if(o.face!==0)face(0,-62,.8,o.face||'flat');c.restore()}
// 音
let AC,snd=true;
function beep(f=440,d=.08,ty='square',v=.06,to){if(!snd||!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start();o.stop(t+d)}
const good=()=>{beep(660,.09,'triangle',.14);setTimeout(()=>beep(990,.14,'triangle',.14),70)},bad=()=>beep(200,.25,'sawtooth',.07,80),tick=()=>beep(520,.04,'triangle',.08);
// 録音した音。ゲームが SF に {名前:ファイル} を入れておくと、はじめる時に読み込む。無い音は合成音のまま
const SF={},SB={};
function loadSmp(){if(!AC)return;for(const k in SF)if(!(k in SB)){SB[k]=null;fetch(SF[k]).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((y,n)=>AC.decodeAudioData(b,y,n))).then(b=>SB[k]=b).catch(()=>{})}}
function smp(k,rate=1,v=.5){if(!snd||!AC||!SB[k])return false;const o=AC.createBufferSource(),g=AC.createGain();o.buffer=SB[k];o.playbackRate.value=rate;g.gain.value=v;o.connect(g).connect(AC.destination);o.start();return true}
// BGM。bgm.mp3 は60秒ちょうどの曲の後ろに頭を0.6秒つないだもの。0.2〜60.2秒を回すと、つなぎ目が出ない
let BG=null;
function bgm(on,rate=1){const b=SB.bgm;if(on&&b&&AC&&!BG){const o=AC.createBufferSource(),g=AC.createGain();o.buffer=b;o.loop=true;o.loopStart=.2;o.loopEnd=60.2;g.gain.setValueAtTime(.0001,AC.currentTime);g.gain.exponentialRampToValueAtTime(.2,AC.currentTime+.4);o.connect(g).connect(AC.destination);o.start();BG={o,g}}
 if(!on&&BG){const{o,g}=BG,t=AC.currentTime;BG=null;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(.0001,t,.15);o.stop(t+.9)}
 if(BG)BG.o.playbackRate.setTargetAtTime(rate,AC.currentTime,.6)}
// ゲームに渡す道具
function mkG(live){const G={t:0,over:false,fx:[],sh:0,live,end(v,r,m,d=.7){if(G.over)return;G.over=true;G.res={v,r,m,at:G.t+d}},
 pop(s,x,y,f='#fff',z=24){if(live)G.fx.push({s,x,y,f,z,t:0})},shake(n=8){if(live)G.sh=n},ok(){if(live)good()},ng(){if(live){bad();G.sh=8}},tk(){if(live)tick()},snd(...a){if(live)beep(...a)}};return G}
function drawFx(G,dt){G.fx=G.fx.filter(p=>(p.t+=dt)<.9);for(const p of G.fx){c.globalAlpha=1-Math.max(0,p.t-.5)/.4;TT(p.s,clamp(p.x,60,300),p.y-p.t*46,p.z,p.f)}c.globalAlpha=1}
