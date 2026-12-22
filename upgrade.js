/* Nâng cấp giao diện & trải nghiệm — chạy sau index.html và extra.js */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const css=`
/* ===== ĐỢT 1 · KHÔNG GIAN CHUNG ===== */
#vig{position:fixed;inset:0;z-index:24;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,transparent 58%,#0008 100%)}
#grain{position:fixed;inset:0;z-index:25;pointer-events:none;opacity:.11;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.6'/></svg>")}
#chap{position:fixed;z-index:4;top:54px;left:30px;right:80px;font:600 .7rem/1 'Be Vietnam Pro',sans-serif;letter-spacing:.15em;text-transform:uppercase;color:#f6c453;opacity:.85;text-shadow:0 1px 6px #000a;pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button{position:relative;overflow:hidden}
button::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#fff6,transparent 60%);opacity:0;transform:scale(.3);transition:opacity .3s,transform .4s;pointer-events:none}
button:active::after{opacity:1;transform:scale(1.4);transition:0s}
#intro button{animation:pulse 2.2s ease-in-out infinite}
@keyframes pulse{50%{box-shadow:0 4px 0 #56100d,0 0 0 10px #f6c45320,0 10px 30px #d8342c88}}

/* ===== ĐỢT 2 · TỪNG MÀN ===== */
/* mật mã */
#dots{display:flex;justify-content:center;gap:16px;letter-spacing:0;font-size:2rem;margin:10px 0 18px;transition:color .2s}
#dots.no{color:#ff6a5e;text-shadow:0 0 16px #ff6a5e}
.keys button{transition:transform .12s,filter .15s,box-shadow .15s}
.keys button:active{box-shadow:0 1px 0 #0c1710,inset 0 0 16px #f6c45355;border-color:#fff}
#lock .hint{opacity:0;max-height:0;overflow:hidden;font-size:.9rem;color:#f6c453;transition:opacity .5s,max-height .5s,margin .5s}
#lock .hint.on{opacity:1;max-height:60px;margin:0 0 14px}
/* thư doanh trại */
.paperwrap{position:relative;margin:14px 0}.paperwrap #typed{margin:0;cursor:pointer}
#typed.typing::after{content:"▍";color:var(--red);animation:blink .8s steps(2) infinite}
@keyframes blink{50%{opacity:0}}
.stamp{position:absolute;bottom:-26px;right:-6px;width:88px;height:88px;border:3px double #b92b27;border-radius:50%;color:#b92b27;display:grid;place-content:center;font:800 .76rem/1.15 'Alegreya',serif;text-align:center;transform:rotate(14deg);background:#f7efd9ee;z-index:2;letter-spacing:.08em;box-shadow:0 4px 12px #0006}
.stamp b{font-size:1.55rem;letter-spacing:0}
#note button{transition:opacity .6s,transform .6s}
#note.typing .box>button{opacity:0;pointer-events:none;transform:translateY(10px)}
.tapskip{display:block;font-size:.8rem;opacity:.6;margin-top:-4px}
/* đường hành quân */
.tl{position:relative}
.tl li{border:1px solid #f6c45330;background:linear-gradient(160deg,#1d3324f0,#0d1a12f0);animation:up .7s backwards cubic-bezier(.2,1.3,.4,1)}
.tl li:nth-child(1){animation-delay:.3s}.tl li:nth-child(2){animation-delay:.5s}.tl li:nth-child(3){animation-delay:.7s}.tl li:nth-child(4){animation-delay:.9s}.tl li:nth-child(5){animation-delay:1.1s}
.tl li::before{text-shadow:0 0 12px #f6c453;animation:twinkle 2.4s ease-in-out infinite}
.tl li:last-child{border-color:#f6c453aa;box-shadow:0 0 24px #f6c45344}
@keyframes twinkle{50%{transform:scale(1.35) rotate(18deg)}}
/* câu đố */
#pips{display:flex;gap:7px;justify-content:center;margin:2px 0 6px;flex-wrap:wrap}
#pips i{width:24px;height:8px;border-radius:6px;background:#ffffff22;transition:.4s}
#pips i.cur{background:#f6c453aa;box-shadow:0 0 10px #f6c45366}
#pips i.ok{background:linear-gradient(90deg,#3fb768,#8be07a)}
#pips i.mid{background:linear-gradient(90deg,#d9a02a,#ffcf4a)}
.ans button{display:flex;gap:12px;align-items:center}
.ans .k{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:800 .95rem 'Alegreya',serif;background:#f6c4531f;border:1px solid #f6c45366;color:#f6c453}
.ans .yes .k{background:#fff;color:#2f7d45;border-color:#fff}
.ans button:hover:not(.x):not(.yes){border-color:#f6c453;background:#f7efd91f}
/* hứng sao */
#play{box-shadow:0 0 0 6px #0d1711,0 0 0 7px #f6c45355,0 24px 60px #000a}
/* phong thư 3D */
#gift #env{width:min(260px,76vw);height:170px;padding:0;border:0;border-radius:8px;background:none;box-shadow:none;position:relative;font-size:1rem;margin:96px auto 14px;display:block;perspective:900px;filter:drop-shadow(0 24px 28px #000a);overflow:visible}
#env::after{display:none}
#env i{position:absolute;display:block;font-style:normal}
#env .ev-back{inset:0;border-radius:8px;background:linear-gradient(#c8962c,#a8761a)}
#env .ev-letter{left:9%;right:9%;top:8%;bottom:8%;background:repeating-linear-gradient(#f7efd9 0 14px,#d9ccaa 14px 15px);border-radius:4px;transition:transform .9s cubic-bezier(.3,1.4,.4,1);box-shadow:0 2px 8px #0005}
#env .ev-front{inset:0;border-radius:8px;background:linear-gradient(160deg,#f0c866,#d7a02f);clip-path:polygon(0 0,50% 56%,100% 0,100% 100%,0 100%)}
#env .ev-flap{left:0;right:0;top:0;height:60%;background:linear-gradient(#f6d27a,#d9a335);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top;transition:transform .7s ease,z-index 0s .35s;z-index:4}
#env .ev-seal{left:50%;top:46%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff6a5e,#a3150f);color:#ffde00;display:grid;place-items:center;font-size:1.5rem;z-index:5;box-shadow:0 3px 8px #0008;transition:transform .4s,opacity .4s}
#env.open .ev-flap{transform:rotateX(180deg);z-index:0}
#env.open .ev-letter{transform:translateY(-96px)}
#env.open .ev-seal{transform:scale(0);opacity:0}
/* thiệp */
.card{position:relative;overflow:hidden}
.card::before{content:"★ ★ ★";display:block;color:#c99a2e;letter-spacing:.5em;margin-bottom:8px;font-size:.9rem}
.card::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,#fff9 50%,transparent 60%) -150%/250%;animation:foil 3.6s 1.8s ease-in-out infinite;pointer-events:none;mix-blend-mode:soft-light}
@keyframes foil{to{background-position:150%}}
/* lời nhắn */
#cnt{text-align:right;font-size:.78rem;opacity:.6;margin:-2px 4px 6px}
#status{min-height:1.6em;margin-top:6px;font-size:.92rem}
#status[data-s=ok]{color:#8be07a}#status[data-s=warn]{color:#ffb4a8}#status[data-s=busy]{opacity:.7}
/* ===== NÂNG CẤP THÊM · CHI TIẾT GIAO DIỆN ===== */
section{padding-bottom:calc(24px + env(safe-area-inset-bottom))}
section h2::after{content:"★";display:block;font-size:.85rem;letter-spacing:.3em;-webkit-text-fill-color:#f6c453;opacity:.85;margin-top:-6px}
.card h2::after{content:none}
#bar i{position:relative;overflow:visible}
#bar i::after{content:"★";position:absolute;right:-8px;top:-8px;font-size:14px;line-height:1;color:#ffde00;text-shadow:0 0 8px #ffcf4a}
.box>button::before{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,#fff5,transparent);transform:skewX(-20deg);animation:sweep 3.6s ease-in-out infinite;pointer-events:none}
@keyframes sweep{55%,100%{left:140%}}
.chips{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:2px 0 8px}
.chips button{margin:0;padding:6px 13px;font-size:.82rem;border-radius:20px;box-shadow:none;background:#f7efd91a;border:1px solid #f6c45366}
.chips button::before{display:none}
#petals{position:fixed;inset:0;pointer-events:none;z-index:3;overflow:hidden;opacity:0;transition:opacity 1s}
#petals.on{opacity:1}
.petal{position:absolute;top:-24px;width:10px;height:14px;background:linear-gradient(#ffde00,#e89b16);border-radius:50% 0 50% 0;opacity:.85;animation:fall linear infinite}
@keyframes fall{to{transform:translate(40px,110vh) rotate(540deg)}}
.ribbon{display:flex;align-items:center;gap:12px;justify-content:center;color:#f6c453;font:600 .62rem/1 'Be Vietnam Pro',sans-serif;letter-spacing:.14em;margin:6px 0 8px;white-space:nowrap}
.ribbon::before,.ribbon::after{content:"";height:1px;width:34px;background:linear-gradient(90deg,transparent,#f6c453)}
.ribbon::after{transform:scaleX(-1)}
#endscore{font-size:.9rem;opacity:.8;margin-top:-2px}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important}}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('beforeend','<div id="vig"></div><div id="grain"></div><div id="chap"></div>');

/* ===== ĐỢT 3 · HIỆU ỨNG & TRẢI NGHIỆM ===== */
/* chặng hiện tại */
const NAMES={lock:'Mật mã',note:'Thư doanh trại',history:'Đường hành quân',movie:'Thước phim',ready:'Sẵn sàng',quiz:'Câu đố',flag2:'Lễ kéo cờ',game:'Hứng sao vàng',gift:'Phong thư',card:'Tấm thiệp',msg:'Lời nhắn',end:'Kết thúc',cert:'Giấy khen'};
const updChap=()=>{const on=$('section.on');if(!on)return;const i=ORDER.indexOf(on.id);$('#chap').textContent=(i>=0?'Chặng '+(i+1)+' / '+ORDER.length+' · ':'')+(NAMES[on.id]||'')};
$$('section').forEach(s=>new MutationObserver(updChap).observe(s,{attributes:true,attributeFilter:['class']}));updChap();

/* chạm là có pháo sáng nhỏ */
addEventListener('pointerdown',e=>{if(DotFX.reduce)return;for(let i=0;i<12;i++){const a=i/12*TAU+Math.random()*.4,v=1.6+Math.random()*2.2;F.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:i%3?'#ffcf4a':'#fff',l:20+Math.random()*14})}});

/* mật mã: bàn phím + gợi ý */
$('#dots').insertAdjacentHTML('afterend','<p class="hint" id="hint">Gợi ý: là ngày – tháng thành lập, gồm 4 chữ số.</p>');
let fails=0;new MutationObserver(()=>{if($('#dots').classList.contains('no')&&++fails>=2)$('#hint').classList.add('on')}).observe($('#dots'),{attributes:true,attributeFilter:['class']});
addEventListener('keydown',e=>{
  const it=$('#intro');if(cur!=='lock'||(it&&!it.classList.contains('off')))return;
  const k=e.key==='Backspace'?'⌫':/^\d$/.test(e.key)?e.key:null;if(!k)return;
  const b=$$('#keys button').find(x=>x.textContent===k);b&&b.click();
});

/* thư: gõ chữ, chạm để xem hết, dấu bưu điện */
const LETTER='Hôm nay 22/12, ngày thành lập Quân đội nhân dân Việt Nam. Ở đâu đó nơi biên cương, hải đảo, vẫn có những người lính đang canh cho mình một đêm bình yên. Xin gửi đến bạn một lời chúc mang màu áo lính 💚';
{const t=$('#typed'),w=document.createElement('div');w.className='paperwrap';t.replaceWith(w);w.append(t);w.insertAdjacentHTML('beforeend','<div class="stamp"><b>★</b>THƯ<br>22·12</div>');w.insertAdjacentHTML('afterend','<small class="tapskip">Chạm vào lá thư để đọc nhanh</small>')}
window.type=function(){
  const el=$('#typed'),note=$('#note'),chars=Array.from(LETTER);let i=0;
  clearInterval(typer);note.classList.add('typing');el.classList.add('typing');el.textContent='';
  const fin=()=>{clearInterval(typer);el.textContent=LETTER;el.classList.remove('typing');note.classList.remove('typing')};
  el.onclick=fin;
  typer=setInterval(()=>{el.textContent=chars.slice(0,++i).join('');if(i>=chars.length)fin()},32);
};

/* thước phim: hiện % đã xem */
{const v=$('#vid'),b=$('#toquiz');v.addEventListener('timeupdate',()=>{if(b.disabled&&v.duration)b.textContent='Đã xem '+Math.floor(v.currentTime/v.duration*100)+'% · xem hết để mở câu đố'})}

/* câu đố: tiến độ, ký hiệu A–D, xáo thứ tự, tổng kết */
$('#num').insertAdjacentHTML('afterend','<div id="pips"></div>');
const res=[];
window.ask=function(){
  const[q,a,c]=Q[n];let done=false,miss=0;
  const paint=()=>{$$('#pips i').forEach((p,i)=>{p.className=i<n?(res[i]?'ok':'mid'):i===n?'cur':''})};
  $('#pips').innerHTML=Q.map(()=>'<i></i>').join('');paint();
  $('#num').textContent='Câu '+(n+1)+' / '+Q.length;$('#q').textContent=q;$('#ans').innerHTML='';
  const ord=a.map((_,i)=>i);for(let i=ord.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[ord[i],ord[j]]=[ord[j],ord[i]]}
  ord.forEach((i,j)=>{
    const b=document.createElement('button');b.innerHTML='<span class="k">'+'ABCD'[j]+'</span><span></span>';b.lastChild.textContent=a[i];$('#ans').append(b);
    b.onclick=()=>{
      if(done||b.classList.contains('x'))return;
      if(i!==c){miss++;b.className='x no';sfx(120,.3,.2);navigator.vibrate&&navigator.vibrate(60);return}
      done=true;b.className='yes';b.querySelector('.k').textContent='✓';res[n]=miss===0;
      [523,659,784].forEach((f,k)=>sfx(f,.25,.1,k*.08));boom(miss?1:2);
      setTimeout(()=>{
        if(++n<Q.length)ask();
        else{const s=res.filter(Boolean).length;$('#num').textContent='Hoàn thành!';$('#pips').innerHTML=Q.map((_,k)=>'<i class="'+(res[k]?'ok':'mid')+'"></i>').join('');
          $('#q').textContent='Đúng ngay lần đầu '+s+' / '+Q.length+' câu ⭐';$('#ans').innerHTML='';boom(5);setTimeout(()=>go('flag2'),2000)}
      },900);
    };
  });
};

/* hứng sao vàng: nét sắc, mũ cối, hạt sáng */
$('#score').insertAdjacentHTML('afterend','<div class="meter"><i id="gmeter"></i></div>');
window.startGame=function(){
  const dpr=Math.min(devicePixelRatio||1,2),W=pc.clientWidth,H=pc.clientHeight,GOAL=15;
  pc.width=W*dpr;pc.height=H*dpr;pg.setTransform(dpr,0,0,dpr,0,0);
  let S=[],P=[],got=0,spawn=0,last=performance.now(),px=Math.min(.93,Math.max(.07,hat))*W,tilt=0;
  const bar=$('#gmeter'),sc=$('#score'),hy=H-34;
  const bs=Array.from({length:40},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.4+.4,s:Math.random()*20+8}));
  const set=()=>{sc.textContent=got?got+' / '+GOAL+' ngôi sao':'Kéo chiếc mũ để hứng '+GOAL+' ngôi sao';bar.style.width=got/GOAL*100+'%'};set();
  const loop=now=>{
    if(cur!=='game')return;
    const dt=Math.min(.05,(now-last)/1000);last=now;pg.clearRect(0,0,W,H);
    pg.globalAlpha=.35;pg.fillStyle='#fff3c4';bs.forEach(s=>{s.y+=s.s*dt;if(s.y>H)s.y=0;pg.fillRect(s.x,s.y,s.r,s.r)});pg.globalAlpha=1;
    const gg=pg.createLinearGradient(0,H-70,0,H);gg.addColorStop(0,'rgba(246,196,83,0)');gg.addColorStop(1,'rgba(246,196,83,.22)');pg.fillStyle=gg;pg.fillRect(0,H-70,W,70);
    spawn-=dt;if(spawn<=0){spawn=.55+Math.random()*.25;S.push({x:28+Math.random()*(W-56),y:-24,v:150+Math.random()*130,r:15+Math.random()*5,rot:Math.random()*6,vr:(Math.random()-.5)*4})}
    const tx=Math.min(.93,Math.max(.07,hat))*W;tilt=Math.max(-.35,Math.min(.35,(tx-px)/W*3.5));px+=(tx-px)*Math.min(1,dt*18);
    for(const s of S){
      s.y+=s.v*dt;s.rot+=s.vr*dt;
      pg.save();pg.translate(s.x,s.y);pg.shadowColor='#ffcf4a';pg.shadowBlur=18;
      const rg=pg.createRadialGradient(0,-s.r*.3,1,0,0,s.r);rg.addColorStop(0,'#fff7b0');rg.addColorStop(1,'#ffb000');pg.fillStyle=rg;star(pg,0,0,s.r,s.rot);pg.fill();
      pg.shadowBlur=0;pg.strokeStyle='#fff8';pg.lineWidth=1;pg.stroke();pg.restore();
      if(Math.abs(s.x-px)<50&&s.y>hy-34&&s.y<hy+8){
        s.hit=1;got++;sfx(600+got*40,.15);set();navigator.vibrate&&navigator.vibrate(10);
        for(let i=0;i<10;i++){const a=Math.random()*6.283,v=40+Math.random()*90;P.push({x:s.x,y:s.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:.6})}
      }
    }
    S=S.filter(s=>!s.hit&&s.y<H+24);
    P.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=200*dt;p.l-=dt;pg.globalAlpha=Math.max(0,p.l/.6);pg.fillStyle='#ffe08a';pg.beginPath();pg.arc(p.x,p.y,2.4,0,6.283);pg.fill()});pg.globalAlpha=1;P=P.filter(p=>p.l>0);
    /* mũ cối */
    pg.save();pg.translate(px,hy);pg.rotate(tilt);
    if(window.Helmet){pg.drawImage(Helmet(now/1000,tilt),-75,-77,150,103)}else{pg.scale(1.18,1.18);
    const E=(x,y,rx,ry,c,a0=0,a1=6.283)=>{pg.fillStyle=c;pg.beginPath();pg.ellipse(x,y,rx,ry,0,a0,a1);pg.fill()};
    const G=(c1,c2,c3)=>{const g=pg.createLinearGradient(-46,-30,46,14);g.addColorStop(0,c1);g.addColorStop(.4,c2);g.addColorStop(1,c3);return g};
    E(0,6,50,12,'#26331a');                       /* mép dưới vành */
    E(0,3,50,11.5,G('#7d8f4c','#66793a','#3d4c22'));
    E(0,0,35,7,'#33411d');
    pg.fillStyle=G('#8da05a','#67793a','#354318');pg.beginPath();pg.moveTo(-34,0);
    pg.bezierCurveTo(-34,-26,-22,-39,0,-39);pg.bezierCurveTo(22,-39,34,-26,34,0);pg.quadraticCurveTo(0,10,-34,0);pg.fill();
    pg.strokeStyle='#ffffff38';pg.lineWidth=3;pg.lineCap='round';pg.beginPath();pg.moveTo(-26,-12);pg.quadraticCurveTo(-22,-30,-6,-34);pg.stroke();
    pg.strokeStyle='#2c3818';pg.lineWidth=1;pg.beginPath();pg.moveTo(0,-39);pg.quadraticCurveTo(-21,-25,-23,3);pg.moveTo(0,-39);pg.quadraticCurveTo(21,-25,23,3);pg.stroke();
    pg.strokeStyle='#5a3a20';pg.lineWidth=5;pg.beginPath();pg.moveTo(-34,-2);pg.quadraticCurveTo(0,9,34,-2);pg.stroke();   /* quai da */
    pg.fillStyle='#d9b45a';pg.fillRect(-33,-3,4,5);pg.fillRect(29,-3,4,5);
    E(0,-39,6,3.2,'#4d5e29');E(0,-41,3,2,'#8da05a');   /* núm thông hơi */
    E(0,-14,11.5,11.5,'#e8b82e');E(0,-14,9.5,9.5,'#c8201a');   /* quân hiệu */
    pg.fillStyle='#ffde00';star(pg,0,-14,7.5);pg.fill();
    }
    pg.restore();
    if(got>=GOAL){boom(5);go('gift');return}
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
};

/* phong thư 3D mở nắp */
{const env=$('#env');env.innerHTML='<i class="ev-back"></i><i class="ev-letter"></i><i class="ev-front"></i><i class="ev-flap"></i><i class="ev-seal">★</i>';
env.insertAdjacentHTML('afterend','<small class="hint3d">Chạm vào phong thư để mở</small>');
env.onclick=()=>{if(env.classList.contains('open'))return;env.classList.add('open');[659,784,988].forEach((f,j)=>sfx(f,.3,.1,j*.1));boom(3);setTimeout(()=>go('card'),1200)}}

/* lời nhắn: đếm chữ, trạng thái gửi */
{const f=$('#form'),sb=f.querySelector('button'),st=$('#status'),tx=$('#text');
tx.insertAdjacentHTML('afterend','<div id="cnt">0 / 1000</div>');
tx.addEventListener('input',()=>$('#cnt').textContent=tx.value.length+' / 1000');
f.addEventListener('submit',()=>{sb.disabled=true});
new MutationObserver(()=>{const t=st.textContent;st.dataset.s=/Đã gửi/.test(t)?'ok':/Đang/.test(t)?'busy':t?'warn':'';if(!/Đang/.test(t))sb.disabled=false;$('#cnt').textContent=tx.value.length+' / 1000'}).observe(st,{childList:true,characterData:true,subtree:true})}

/* ===== NÂNG CẤP THÊM · HÀNH VI ===== */
/* cánh hoa vàng rơi ở thiệp, lời nhắn, kết thúc */
{let h='';for(let i=0;i<22;i++)h+='<i class="petal" style="left:'+(Math.random()*100)+'%;animation-duration:'+(7+Math.random()*7)+'s;animation-delay:-'+(Math.random()*12)+'s;transform:scale('+(.6+Math.random()*.9)+')"></i>';
document.body.insertAdjacentHTML('beforeend','<div id="petals">'+h+'</div>');
const pet=()=>{const on=$('section.on');$('#petals').classList.toggle('on',!!on&&['card','msg','end'].includes(on.id)&&!DotFX.reduce)};
$$('section').forEach(x=>new MutationObserver(pet).observe(x,{attributes:true,attributeFilter:['class']}))}
/* lời nhắn gợi ý nhanh */
{const tx=$('#text');tx.insertAdjacentHTML('beforebegin','<div class="chips">'+['Chúc mừng ngày 22/12!','Cảm ơn người lính','Tự hào Quân đội ta','Chúc bạn bình an'].map(t=>'<button type="button">'+t+'</button>').join('')+'</div>');
$$('.chips button').forEach(b=>b.onclick=()=>{tx.value=(tx.value?tx.value+' ':'')+b.textContent;tx.dispatchEvent(new Event('input'));tx.focus()})}
/* màn kết thúc: khẩu hiệu, điểm, chia sẻ */
{const eb=$('#end .box');$('#end h1').insertAdjacentHTML('beforebegin','<p class="ribbon">TỰ HÀO QUÂN ĐỘI NHÂN DÂN VIỆT NAM</p>');
$('#end h1').nextElementSibling.insertAdjacentHTML('afterend','<p id="endscore"></p>');
const sh=document.createElement('button');sh.textContent='Chia sẻ món quà';eb.append(sh);
sh.onclick=async()=>{const d={title:'Nhật ký người lính',text:'Món quà mừng ngày 22/12',url:location.href};
try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(location.href);sh.textContent='Đã sao chép liên kết ✓'}}catch(e){}};
new MutationObserver(()=>{if($('#end').classList.contains('on')&&res.length)$('#endscore').textContent='Câu đố: đúng ngay lần đầu '+res.filter(Boolean).length+' / '+Q.length}).observe($('#end'),{attributes:true,attributeFilter:['class']})}

/* ===== GIAO DIỆN 3D ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.stage.hero.tall{height:clamp(380px,66vh,660px);position:relative;isolation:isolate;overflow:hidden;border-radius:24px}
.stage.hero.tall::before{content:"";position:absolute;left:50%;top:62%;width:220vmax;height:220vmax;translate:-50% -50%;z-index:-1;background:repeating-conic-gradient(#f6c45326 0 7deg,transparent 7deg 18deg);-webkit-mask:radial-gradient(closest-side,#000,transparent 55%);mask:radial-gradient(closest-side,#000,transparent 55%);animation:rays 40s linear infinite}
@keyframes rays{to{rotate:1turn}}
.glass,.card,#medal,#vid{transition:transform .25s ease-out,box-shadow .25s}
.box>button,.ans button{box-shadow:0 1px 0 #7a1b16,0 2px 0 #6a1713,0 3px 0 #5a1310,0 4px 0 #4a0f0d,0 5px 0 #3c0c0a,0 14px 22px #0009}
.box>button:active,.ans button:active{transform:translateY(4px);box-shadow:0 1px 0 #3c0c0a,0 4px 10px #0009}
h1,h2{filter:drop-shadow(0 2px 0 #7a4a08) drop-shadow(0 6px 12px #000a)}
</style>`);
if(!DotFX.reduce){
  let el=null;const flat=()=>{if(el)el.style.transform='';el=null};
  addEventListener('pointermove',e=>{
    const c=e.target.closest&&e.target.closest('.glass:not(form):not(.stage),.card,#medal');
    if(c!==el)flat();if(!c)return;el=c;const r=c.getBoundingClientRect();
    c.style.transform=`perspective(800px) rotateY(${((e.clientX-r.left)/r.width-.5)*11}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*9}deg)`;
  });
  ['pointerup','pointercancel'].forEach(n=>addEventListener(n,flat));
}

/* ===== NGƯỜI THẬT VẪY CỜ: đặt file vayco.mp4 cạnh index.html ===== */
{const end=$('#end'),v=document.createElement('video');
v.src='vayco.mp4';v.muted=v.loop=v.playsInline=true;v.preload='auto';v.setAttribute('playsinline','');
v.style.cssText='position:absolute;inset:0;width:100%;height:100%;max-height:none;object-fit:cover;z-index:2;border-radius:24px';
let ok=false;
const show=()=>{
  if(!ok||!end.classList.contains('on'))return v.pause();
  let h=$('#endFlag');
  if(!h){h=document.createElement('div');h.id='endFlag';h.className='stage hero tall';$('#end .box').prepend(h)}
  if(v.parentNode!==h)h.append(v);
  v.play().catch(()=>{});
};
v.onloadeddata=()=>{ok=true;show()};
new MutationObserver(show).observe(end,{attributes:true,attributeFilter:['class']});}
})();
