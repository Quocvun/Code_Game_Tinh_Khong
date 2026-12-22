(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#toast{position:fixed;left:50%;transform:translateX(-50%);width:min(420px,90vw)}
#chat{position:fixed;inset:0;z-index:30;display:grid;place-items:center;padding:20px;background:radial-gradient(circle at 50% 30%,#4a6b3c,#0b1a12 65%,#050b09);transition:opacity .7s}
#chat.off{opacity:0;pointer-events:none}
#chat>div{width:min(420px,100%);text-align:center}#chat strong{color:#f6c453;font-size:1.5rem}
#chat p{min-height:9em;background:#f7efd9;color:#24341f;border-radius:16px;padding:18px;margin:16px 0;line-height:1.6;font-size:1.1rem;text-align:left}
#toast{bottom:18px;z-index:31;background:#f6c453;color:#24341f;border-radius:12px;padding:10px;font-weight:700;text-align:center;transition:.5s;translate:0 150%;opacity:0;pointer-events:none}
#toast.on{translate:0 0;opacity:1}#badges{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin:10px 0}
</style>`);
const type=(el,text)=>{let i=0;clearInterval(el.t);el.t=setInterval(()=>{el.textContent=text.slice(0,++i);if(i>=text.length)clearInterval(el.t)},30)};

/* Bấm "Mở nhật ký" xong mới tới trang báo cáo */
$('#intro button').addEventListener('click',()=>{
document.body.insertAdjacentHTML('beforeend','<div id="chat"><div><strong>★ Đơn vị</strong><p></p><button>Đã sẵn sàng!</button></div></div>');
type($('#chat p'),'Báo cáo đồng chí! Hôm nay là ngày 22/12, đơn vị có một món quà dành riêng cho đồng chí. Đồng chí đã sẵn sàng hành quân chưa?');
$('#chat button').onclick=()=>{sfx(660,.2);$('#chat').classList.add('off');setTimeout(()=>$('#chat').remove(),700)};
});

/* Lá thư quân bưu */
const card=$('#card'),lp=card.querySelector('.card p'),full=lp.textContent;
let open=false;
new MutationObserver(()=>{const on=card.classList.contains('on');if(on&&!open)type(lp,full);open=on}).observe(card,{attributes:true,attributeFilter:['class']});

/* Huy hiệu */
const B={history:'🎖️ Người giữ lịch sử',flag:'🚩 Chiến sĩ kéo cờ',quiz:'📘 Trí nhớ người lính'},got=new Set();
document.body.insertAdjacentHTML('beforeend','<div id="toast" role="status"></div>');
const give=k=>{if(got.has(k))return;got.add(k);const t=$('#toast');t.textContent='Nhận huy hiệu: '+B[k];t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2600);
  $('#badges').textContent=[...got].map(x=>B[x]).join('  •  ')};
$('#end .box').insertAdjacentHTML('beforeend','<div id="badges"></div>');
let was='';
setInterval(()=>{
  if($('#hpct')&&$('#hpct').textContent==='100%')give('history');
  if($('#raise').disabled)give('flag');
  if(was==='quiz'&&cur==='game')give('quiz');
  was=cur;
},400);

/* In huy hiệu lên giấy khen */
const stamp=()=>setTimeout(()=>{const g=$('#medal').getContext('2d');g.setTransform(2,0,0,2,0,0);g.textAlign='center';g.fillStyle='#24341f';g.font='600 18px Alegreya,serif';g.fillText([...got].map(x=>B[x]).join('   '),500,593,840)},700);
$('#who').addEventListener('input',stamp);
document.querySelectorAll('[data-x="cert"]').forEach(b=>b.addEventListener('click',stamp));
})();

/* Trang chờ giữa thước phim và câu hỏi */
(()=>{
$('#movie').insertAdjacentHTML('afterend','<section id="ready"><div class="box"><h2>Báo cáo đồng chí!</h2><div class="glass"><p>Đồng chí đã xem xong thước phim. Giờ là lúc kiểm tra trí nhớ người lính: trả lời đúng để tiếp tục hành quân.</p></div><button id="goquiz">Đã sẵn sàng</button></div></section>');
ORDER.splice(ORDER.indexOf('movie')+1,0,'ready');
$('#toquiz').onclick=()=>go('ready');
$('#goquiz').onclick=()=>go('quiz');
})();

/* Giao diện chung */
document.head.insertAdjacentHTML('beforeend',`<style>
section h1,section h2{background:linear-gradient(100deg,#f6c453 30%,#fff6cf 45%,#f6c453 60%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 3px 2px #000b);animation:shine 5s linear infinite}
@keyframes shine{from{background-position:100% 0}to{background-position:-150% 0}}
#game h2::after,#quiz h2::after,#ready h2::after{content:"";display:block;width:110px;height:3px;margin:12px auto;background:linear-gradient(90deg,transparent,#f6c453,transparent)}
.glass{background:linear-gradient(160deg,#35523ae6,#12241ae6);border:1px solid #f6c45366;border-radius:18px;box-shadow:inset 0 1px 0 #ffffff26,0 18px 40px #0008}
section button:not(#env):not(.key){position:relative;overflow:hidden}
section button:not(#env):not(.key)::after{content:"";position:absolute;top:0;bottom:0;width:30%;left:-45%;background:linear-gradient(100deg,transparent,#ffffff59,transparent);animation:sweep 3.5s ease-in-out infinite}
@keyframes sweep{55%,100%{left:130%}}
input,textarea{border-radius:12px;border:1px solid #f6c45366;background:#f7efd9;color:#24341f}
#play{border:1px solid #f6c45366;border-radius:20px;background:radial-gradient(ellipse at 50% 100%,#f6c45326,transparent 55%),linear-gradient(#0c1a2c,#17301f);box-shadow:0 18px 40px #0009}
section.on>.box{animation:rise .6s ease-out}@keyframes rise{from{opacity:0;translate:0 18px}}
@media(prefers-reduced-motion:reduce){section h1,section h2,section button::after{animation:none!important}}
</style>`);

/* Mũ cối 3D cho game hứng sao */
(()=>{
const T=window.THREE;if(!T)return;
let r;try{r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){return}
r.setSize(480,330,false);r.outputEncoding=T.sRGBEncoding;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(24,480/330,.1,50),hat=new T.Group();
cam.position.set(0,2.5,7.6);cam.lookAt(0,.36,0);sc.add(hat);
sc.add(new T.HemisphereLight(0xf4f8ff,0x1c2410,.6));
const L=(c,i,x,y,z)=>{const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);sc.add(l)};
L(0xfff1d6,1.15,-3,5,4);L(0xffa860,.55,4,1,-3);
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return new T.CanvasTexture(c)};
const weave=tex(256,256,g=>{for(let i=0;i<65536;i++){const x=i%256,y=i>>8,v=(110+((x+y)%4<2?40:0)+Math.random()*50)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,1,1)}});
weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(6,3);
const M=(c,ro=.8,me=0,o={})=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c).convertSRGBToLinear(),roughness:ro,metalness:me},o));
const cloth=M(0x66793a,.78,0,{bumpMap:weave,bumpScale:.012,side:T.DoubleSide}),dark=M(0x3b4a20,.85),leather=M(0x5a3418,.45),brass=M(0xd9ab3c,.3,.85);
const add=(geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);hat.add(o);return o};
const lathe=(pts,m)=>{const o=add(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),96),m);o.scale.z=1.1;return o};
const ring=(R,t,y,m)=>{const o=add(new T.TorusGeometry(R,t,14,120),m,0,y,0);o.rotation.x=Math.PI/2;o.scale.y=1.1;return o};
lathe([[1.01,.04],[1,.25],[.96,.48],[.86,.69],[.69,.86],[.46,.97],[.22,1.03],[0,1.045]],cloth);   /* chỏm */
lathe([[1.01,.05],[1.18,-.02],[1.36,-.1],[1.48,-.17]],cloth);                                      /* vành */
lathe([[1.47,-.19],[1,-.01]],dark);
ring(1.48,.028,-.175,dark);ring(1.36,.007,-.085,dark);ring(1.22,.007,-.02,dark);ring(1.02,.022,.04,dark);
ring(1.018,.058,.15,leather);
[-1,1].forEach(s=>{add(new T.BoxGeometry(.09,.19,.17),brass,s*1.07,.15,.12);
  for(let k=0;k<2;k++){const e=add(new T.TorusGeometry(.038,.012,8,20),brass,s*.93,.47,-.22+k*.44);e.rotation.y=Math.PI/2}});
add(new T.CylinderGeometry(.13,.17,.07,32),dark,0,1.055,0);add(new T.SphereGeometry(.09,24,12),cloth,0,1.09,0).scale.y=.65;
const badge=tex(256,256,g=>{const C=(rad,c)=>{g.fillStyle=c;g.beginPath();g.arc(128,128,rad,0,7);g.fill()};
  C(127,'#e9b52c');C(104,'#c8201a');g.fillStyle='#ffde00';star(g,128,128,88);g.fill()});
badge.encoding=T.sRGBEncoding;
const bd=new T.Group();bd.position.set(0,.55,1.04);bd.rotation.x=-.36;hat.add(bd);
const rim=new T.Mesh(new T.CylinderGeometry(.27,.27,.07,48),brass);rim.rotation.x=Math.PI/2;bd.add(rim);
const face=new T.Mesh(new T.CircleGeometry(.255,48),M(0xffffff,.4,.1,{map:badge,emissive:0x333333,emissiveMap:badge}));face.position.z=.037;bd.add(face);
window.Helmet=(t,tilt)=>{hat.rotation.set(0,Math.sin(t*1.3)*.22+tilt*1.6,0);r.render(sc,cam);return r.domElement};
})();

/* Tối ưu cho điện thoại */
$('#vid').setAttribute('playsinline','');
document.head.insertAdjacentHTML('beforeend',`<style>
input,textarea{font-size:16px!important}
button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
section{overflow-x:hidden;overscroll-behavior:contain}
@media(max-height:700px){
  #flag2 h2{margin:0;font-size:1.4rem}#flag2 p{margin:4px 0}#stage3d{height:42vh!important;min-height:0!important}
  #flag2 .hint3d{display:none}#raise{margin-top:0;padding:11px 22px}
  #end .stage.hero.tall{height:42vh!important;min-height:0!important}
}
</style>`);

/* Chữ to hơn ở Lễ kéo cờ */
document.head.insertAdjacentHTML('beforeend',`<style>
#flag2 h2{font-size:clamp(2rem,9vw,2.8rem)!important}
#flag2 #fl-t{font-size:clamp(1.2rem,5.2vw,1.5rem);font-weight:600;line-height:1.4}
#flag2 .hint3d{font-size:1.05rem;opacity:.85}
#flag2 #raise{font-size:1.3rem}
@media(max-height:700px){#stage3d{height:36vh!important}}
</style>`);
