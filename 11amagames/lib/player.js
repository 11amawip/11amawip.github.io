// 1本のゲームを全画面で動かす。先に読み込んだ game.js が add3() で登録したものを使う
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const cur=GAMES[0],KEY='11amagames_best_'+cur.n,cv=$('cv'),ov=$('ov');
const load=()=>{try{return +localStorage.getItem(KEY)||0}catch{return 0}},save=v=>{try{localStorage.setItem(KEY,v)}catch{}};
let G,o,run=false,last=0,sc=1,au=false,wasAu=false;
function fit(){const r=$('st').getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1);sc=Math.min(r.width/W,r.height/H);EX=clamp((r.height/sc-H)/2,0,150);const h=H+EX*2;cv.style.width=W*sc+'px';cv.style.height=h*sc+'px';cv.width=W*sc*d;cv.height=h*sc*d;cv._k=sc*d}
const aub=()=>o.auto?'<div class="r"><button class="q" data-a="au">自動プレイで見る</button></div>':'';
function boot(){G=mkG(true);o=cur.mk(G);run=false}
function card(h){ov.innerHTML=h;ov.classList.add('on')}
function intro(){boot();const b=load();card(`<h1>${esc(cur.t)}</h1>${$('how')?$('how').innerHTML:`<p>${esc(document.body.dataset.how)}</p>`}${b?`<p class="best">じこベスト ${b}${document.body.dataset.unit}</p>`:''}<div class="r"><button class="m" data-a="go">はじめる</button></div>${aub()}`)}
function start(a){au=wasAu=!!a;try{AC=AC||new(self.AudioContext||webkitAudioContext)();AC.resume();loadSmp()}catch{}ov.classList.remove('on');run=true;G.t=0}
function result(){const r=G.res,n=parseInt(String(r.v).replace(/,/g,'').match(/\d+/)||0);run=false;let nb='';if(!wasAu){const b=load();if(n>b){save(n);nb='<p class="best">じこベスト更新！</p>'}else nb=`<p class="best">じこベスト ${b}${document.body.dataset.unit}</p>`}
 const url=document.querySelector('link[rel=canonical]').href,tx=`【${cur.t}】\n${r.v}\n判定：${r.r}\n#11amagames`;
 card(`<div class="v">${wasAu?'自動プレイ：':''}${esc(r.v)}</div><h2>${esc(r.r)}</h2><p>${esc(r.m)}</p>${nb}<div class="r"><button class="m" data-a="re">もう一回</button>${wasAu?'':`<a href="https://x.com/intent/post?text=${encodeURIComponent(tx)}&url=${encodeURIComponent(url)}" target="_blank" rel="noopener">Xでシェア</a>`}</div><div class="r">${o.auto?'<button class="q" data-a="au">自動プレイで見る</button>':''}<a class="q" href="../../">トップへ</a></div>`)}
function loop(ts){requestAnimationFrame(loop);const dt=last?Math.min(.034,(ts-last)/1000):0;last=ts;c=cv.getContext('2d');const k=cv._k;c.setTransform(k,0,0,k,0,EX*k);if(run){G.t+=dt;if(au&&o.auto&&!G.over)o.auto(dt);o.u(dt)}G.sh*=.85;c.save();if(G.sh>.3)c.translate(rnd(-G.sh,G.sh)*.6,rnd(-G.sh,G.sh)*.6);o.d();drawFx(G,dt);if(run&&au&&!G.over&&o.auto){R(82,74,196,24,12,'rgba(29,22,51,.72)',null);T('自動プレイ中・さわると交代',180,86.5,13,'#fff')}c.restore();if(run&&G.res&&G.t>=G.res.at)result();if(AC)bgm(run&&!G.over&&snd,o.rate?o.rate():1)}
const xy=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/sc,(e.clientY-r.top)/sc-EX]},st=$('st');
// 画面の余白をさわっても動かせるよう、キャンバスの外側も受ける
st.addEventListener('pointerdown',e=>{if(!run||e.target.closest('#ov'))return;if(!G.over)au=false;try{st.setPointerCapture(e.pointerId)}catch{}o.dn&&o.dn(...xy(e))});
st.addEventListener('pointermove',e=>{if(run&&o.mv&&(e.buttons||e.pointerType==='touch'))o.mv(...xy(e))});
for(const t of['pointerup','pointercancel'])st.addEventListener(t,e=>run&&o.up&&o.up(...xy(e)));
st.addEventListener('contextmenu',e=>e.preventDefault());
ov.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='go')start();if(a==='re'){boot();start()}if(a==='au'){boot();start(1)}});
$('sn').onclick=()=>{snd=!snd;$('sn').style.opacity=snd?1:.4;$('sn').setAttribute('aria-pressed',snd)};
addEventListener('keydown',e=>{if(run&&o.key){au=false;o.key(e.key);if(e.key.startsWith('Arrow')||e.key===' ')e.preventDefault()}});
addEventListener('resize',fit);document.addEventListener('visibilitychange',()=>{last=0;if(AC)document.hidden?AC.suspend():AC.resume()});
if(document.fonts)for(const f of['900 20px "Zen Maru Gothic"','400 20px "Dela Gothic One"'])document.fonts.load(f,cur.t+cur.mk).catch(()=>{});
fit();intro();requestAnimationFrame(loop);
}
