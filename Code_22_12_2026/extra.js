(()=>{
const css=`
#scene{position:fixed;left:0;right:0;bottom:0;width:100%;height:34vh;pointer-events:none;z-index:1;opacity:.85}
#intro{position:fixed;inset:0;z-index:20;display:grid;place-content:center;justify-items:center;gap:14px;text-align:center;padding:24px;background:radial-gradient(circle at 50% 36%,#4a6b3c,#0b1a12 62%,#050b09);transition:opacity .8s,visibility .8s}
#intro.off{opacity:0;visibility:hidden}
#intro b{width:130px;aspect-ratio:1;background:linear-gradient(#ffe27a,#e89b16);clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);animation:bob 2.4s ease-in-out infinite}
#intro p{max-width:30ch;opacity:.92}
#intro small{opacity:.62;font-size:.82rem;margin-top:-6px}
#introFlag{width:min(340px,84vw);height:min(250px,34vh);position:relative;display:grid;place-items:center}
.f3d{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab}
.stage{position:relative;height:clamp(300px,54vh,540px);padding:0;overflow:hidden;backdrop-filter:none;background:radial-gradient(ellipse at 50% 100%,#8c201a66,transparent 62%),linear-gradient(160deg,#2f4a35,#0d1a12)}
.stage.hero{height:clamp(220px,36vh,380px);background:none;border:0;box-shadow:none;overflow:visible;margin:0 0 6px}
.stage.hero.tall{height:clamp(320px,52vh,560px)}
.hint3d{display:block;opacity:.68;font-size:.84rem;margin:-4px 0 8px}
.tl{list-style:none;text-align:left;margin:16px 0;border-left:2px solid #f6c453;padding-left:20px}
.tl li{position:relative;margin:0 0 14px;padding:12px 16px;background:#0f2016e6;border-radius:12px}
.tl li::before{content:"★";position:absolute;left:-30px;color:#f6c453}
.tl strong{display:block;color:#f6c453;font:800 1.4rem 'Alegreya',serif}
#pole{position:relative;height:38vh;width:200px;margin:12px auto;border-left:6px solid #d9d2bd;border-radius:4px}
#flag{position:absolute;left:0;bottom:0;width:150px;height:100px;background:#da251d;display:grid;place-items:center;color:#ffde00;font-size:60px;transform-origin:left;animation:wave 1.4s ease-in-out infinite}
@keyframes wave{50%{transform:skewY(5deg) scaleX(.95)}}
.meter{height:9px;border-radius:9px;background:#ffffff1f;overflow:hidden;margin:6px auto 10px;width:min(420px,100%)}
.meter i{display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,#d8342c,#ffcf4a);box-shadow:0 0 12px #ffcf4a;transition:width .2s}
#raise{touch-action:none;user-select:none;-webkit-user-select:none;min-width:220px}
#medal{width:100%;border-radius:10px;box-shadow:0 20px 50px #000a;margin:12px 0}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
const sec=(id,h,after)=>$('#'+after).insertAdjacentHTML('afterend',`<section id="${id}"><div class="box">${h}</div></section>`);
const watch=(id,fn)=>{const s=document.getElementById(id);let was=s.classList.contains('on');if(was)fn(true);new MutationObserver(()=>{const now=s.classList.contains('on');if(now!==was){was=now;fn(now)}}).observe(s,{attributes:true,attributeFilter:['class']})};
const F3=window.Flag3D||{ok:false};

/* Hành trình lịch sử: mỗi mốc một trang tự chạy */
document.head.insertAdjacentHTML('beforeend',`<style>
#history.on{overflow:hidden;overscroll-behavior:none;touch-action:none}
#history .box{margin:auto!important;height:100%;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:8px;padding:0;background:none;border:0;box-shadow:none}
#history.on{padding-left:6px;padding-right:6px}#history h2{display:none}
#hstage{flex:0 1 auto;min-height:0;width:100%;aspect-ratio:1.35;position:relative;border-radius:14px;overflow:hidden}
#hstage img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:zoom 10s ease-out both}@keyframes zoom{from{transform:scale(1.1);opacity:0}12%{opacity:1}}
#hfx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}
#htext{height:8.8em;flex:none;font-size:clamp(1.02rem,2.5vh,1.25rem);line-height:1.45;overflow:hidden}
#htext h3{color:#f6c453;font:800 1.25em 'Alegreya',serif;margin:0 0 4px}#htext p{margin:0;font-size:.95em}
#hbar{height:10px;flex:none;border-radius:10px;background:#ffffff26;overflow:hidden}#hbar b{display:block;height:100%;width:0;background:linear-gradient(90deg,#d8342c,#ffcf4a)}
#history button{margin:0 2px;padding:8px 10px;font-size:.85rem}#hpct{line-height:1}
</style>`);
const H=[
['22/12/1944','Đội quân đầu tiên ra đời','Tại rừng Trần Hưng Đạo (Nguyên Bình, Cao Bằng), 34 chiến sĩ lập Đội Việt Nam Tuyên truyền Giải phóng quân, do đồng chí Võ Nguyên Giáp chỉ huy theo chỉ thị của Chủ tịch Hồ Chí Minh.','leaf'],
['7/5/1954','Chiến thắng Điện Biên Phủ','Sau 56 ngày đêm, quân ta làm chủ tập đoàn cứ điểm. Lá cờ “Quyết chiến Quyết thắng” tung bay trên nóc hầm tướng De Castries.','ember'],
['30/4/1975','Đất nước thống nhất','Chiến dịch Hồ Chí Minh toàn thắng. Xe tăng quân giải phóng tiến vào Dinh Độc Lập, miền Nam hoàn toàn giải phóng.','confetti'],
['22/12/1989','Ngày hội Quốc phòng toàn dân','Từ năm 1989, ngày 22/12 đồng thời là Ngày hội Quốc phòng toàn dân, để cả nước cùng chăm lo xây dựng nền quốc phòng.','star'],
['22/12/2026','Tròn 82 năm','Quân đội nhân dân Việt Nam tròn 82 năm xây dựng, chiến đấu và trưởng thành. Chúc những người lính luôn mạnh khỏe và bình an.','fire']];
sec('history',`<h2>Đường hành quân</h2><div id="hstage"><img id="himg" alt=""></div><canvas id="hfx"></canvas><div id="htext"><h3></h3><p></p></div><div id="hbar"><b></b></div><div id="hpct">0%</div><div><button id="hprev">Trước</button><button id="hpause">Tạm dừng</button><button id="hnext">Tiếp</button><button data-x="movie">Xem phim</button></div>`,'note');
const DUR=9,hc=$('#hfx'),hg=hc.getContext('2d');
let hi=0,ht=0,stop=false,ps=[],last=performance.now();
const show=k=>{hi=Math.max(0,Math.min(H.length-1,k));ht=0;ps=[];const [d,n]=H[hi];
  const im=$('#himg');im.style.animation='none';im.src=d.replace(/\//g,'-')+'.jpg';im.alt=n;im.onload=()=>{const r=im.naturalWidth/im.naturalHeight;$('#hstage').style.aspectRatio=hi===4?r:Math.min(r,1.35)};void im.offsetWidth;im.style.animation='';
  $('#htext h3').textContent=d+': '+n};
function fx(kind,w,h,dt){
  const R=Math.random;
  if(kind==='fire'&&R()<dt*1.4){const x=R()*w,y=R()*h*.5,c=R()*60;for(let i=0;i<30;i++){const a=i/30*6.283,v=30+R()*60;ps.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1.3,c:`hsl(${c},100%,65%)`})}}
  if(ps.filter(p=>p.k!=='spark').length<28&&R()<dt*8)ps.push({k:kind,x:R()*w,y:-14,vx:R()*30-15,vy:45+R()*60,l:20,r:R()*6,s:.8+R()*.8,c:{leaf:['#8fae4c','#c2a54a'][R()*2|0],ember:['#fff','#ffd9e8'][R()*2|0],confetti:['#ff3b30','#ffd60a','#4aa3ff','#fff'][R()*4|0],star:'#ffd54a',fire:'#ffde00'}[kind]});
  hg.clearRect(0,0,w,h);
  ps=ps.filter(p=>{p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*3;if(p.k==='spark')p.vy+=30*dt;else p.x+=Math.sin(p.r)*18*dt;
    hg.save();hg.translate(p.x,p.y);hg.fillStyle=p.c;hg.globalAlpha=Math.min(.85,p.l);
    hg.scale(p.s||1,p.s||1);
    if(p.k==='leaf'){hg.rotate(p.r);hg.beginPath();hg.ellipse(0,0,8,3.5,0,0,7);hg.fill()}
    else if(p.k==='ember'){hg.rotate(p.r);for(let i=0;i<5;i++){hg.rotate(1.2566);hg.beginPath();hg.ellipse(0,-5,2.6,5,0,0,7);hg.fill()}}
    else if(p.k==='confetti'){hg.rotate(p.r);hg.fillRect(-5,-3,10,6*Math.abs(Math.sin(p.r))+1)}
    else if(p.k==='star'){hg.rotate(p.r*.4);star(hg,0,0,7);hg.fill()}
    else if(p.k==='fire'){hg.rotate(Math.sin(p.r)*.4);hg.fillStyle='#da251d';hg.fillRect(-9,-6,18,12);hg.fillStyle='#ffde00';star(hg,0,0,4);hg.fill()}
    else{hg.beginPath();hg.arc(0,0,2.2,0,7);hg.fill()}
    hg.restore();return p.l>0&&p.y>-20&&p.y<h+20});
}
function loop(now){
  requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!$('#history').classList.contains('on'))return;
  const w=hc.clientWidth,h=hc.clientHeight;if(hc.width!==w||hc.height!==h){hc.width=w;hc.height=h}
  if(!stop){ht+=dt;if(ht>=DUR&&hi<H.length-1)show(hi+1);fx(H[hi][3],w,h,dt)}
  const k=Math.min(1,ht/DUR),txt=H[hi][2],pc=(hi+k)/H.length*100;
  $('#htext p').textContent=txt.slice(0,Math.ceil(txt.length*Math.min(1,ht/(DUR*.6))));
  $('#hbar b').style.width=pc+'%';$('#hpct').textContent=Math.round(pc)+'%';
}
$('#hprev').onclick=()=>show(hi-1);$('#hnext').onclick=()=>show(hi+1);
$('#hpause').onclick=e=>{stop=!stop;e.target.textContent=stop?'Chạy tiếp':'Tạm dừng'};
watch('history',on=>{if(on){stop=false;$('#hpause').textContent='Tạm dừng';show(0)}});
show(0);requestAnimationFrame(loop);
$('#note [data-go]').onclick=()=>go('history');

/* Lễ kéo cờ — cờ 3D */
sec('flag2',`<h2>Lễ kéo cờ</h2><p id="fl-t">Nhấn giữ nút để đưa cờ lên đỉnh cột</p><div id="stage3d" class="glass stage"><div id="pole"><div id="flag">★</div></div></div>${F3.ok?'<small class="hint3d">Kéo ngang để xoay lá cờ · chạm để gió thổi</small>':''}<div class="meter"><i id="fmeter"></i></div><button id="raise">Giữ để kéo cờ</button>`,'quiz');
let ctl=null,h=0,hold=false,done=false;
const btn=$('#raise'),fl=$('#fl-t');
const setH=v=>{
  h=v;$('#fmeter').style.width=h*100+'%';
  if(ctl)ctl.setProgress(h);else $('#flag').style.bottom=`calc(${h*100}% - ${h*100}px)`;
  if(!done)fl.textContent=h>0?'Đang kéo cờ… '+Math.round(h*100)+'%':'Nhấn giữ nút để đưa cờ lên đỉnh cột';
};
watch('flag2',on=>{
  if(!on||ctl||!F3.ok)return;
  const host=$('#stage3d'),old=host.firstElementChild;host.innerHTML='';
  try{ctl=F3.mount(host,{poleH:5.2,progress:h})}catch(e){ctl=null;host.append(old)}
});
btn.onpointerdown=e=>{hold=true;try{btn.setPointerCapture(e.pointerId)}catch(_){}};
btn.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){hold=true;e.preventDefault()}};
['pointerup','pointercancel','lostpointercapture','keyup','blur'].forEach(e=>btn.addEventListener(e,()=>hold=false));
btn.oncontextmenu=e=>e.preventDefault();
let lt=performance.now(),sn=0;
setInterval(()=>{
  const n=performance.now(),dt=Math.min(.2,(n-lt)/1000);lt=n;
  if(cur!=='flag2'||done||!hold)return;
  setH(Math.min(1,h+dt/4.2));
  if((sn+=dt)>.14){sn=0;sfx(260+h*420,.16,.05);navigator.vibrate&&navigator.vibrate(8)}
  if(h>=1){
    done=true;btn.textContent='Cờ đã lên đỉnh ✦';btn.disabled=true;fl.textContent='Cờ đỏ sao vàng tung bay!';
    ctl&&ctl.burst();boom(6);[523,659,784,1047].forEach((f,j)=>sfx(f,.5,.12,j*.14));
    setTimeout(()=>go('game'),2800);
  }
},30);

/* Giấy khen */
sec('cert',`<h2>Giấy khen của bạn</h2><input id="who" placeholder="Nhập tên người nhận" maxlength="30"><canvas id="medal" width="2000" height="1400"></canvas><button id="save">Tải giấy khen</button><button data-x="end">Quay lại</button>`,'end');
function cert(){
  const c=$('#medal'),g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,1000,700);
  const T=(s,y,f,col='#24341f',x=500,al='center')=>{g.font=f;g.fillStyle=col;g.textAlign=al;g.fillText(s,x,y,860)};
  g.fillStyle='#f7efd9';g.fillRect(0,0,1000,700);
  const v=g.createRadialGradient(500,350,200,500,350,700);v.addColorStop(0,'rgba(255,255,255,.35)');v.addColorStop(1,'rgba(150,110,40,.18)');g.fillStyle=v;g.fillRect(0,0,1000,700);
  g.globalAlpha=.06;g.fillStyle='#b92b27';star(g,500,370,290);g.fill();g.globalAlpha=1;
  g.strokeStyle='#b92b27';g.lineWidth=18;g.strokeRect(24,24,952,652);
  g.strokeStyle='#c99a2e';g.lineWidth=4;g.strokeRect(48,48,904,604);g.lineWidth=1.5;g.strokeRect(58,58,884,584);
  g.fillStyle='#c99a2e';[[78,78],[922,78],[78,622],[922,622]].forEach(([x,y])=>{star(g,x,y,15);g.fill()});
  const sn=F3.snap&&F3.snap(840,510);
  if(sn)g.drawImage(sn,500-175,34,350,212);
  else{g.fillStyle='#da251d';g.fillRect(380,70,240,160);g.fillStyle='#ffde00';star(g,500,150,50);g.fill()}
  T('GIẤY KHEN',322,'800 70px Alegreya,serif','#b92b27');T('Trao tặng',364,'500 28px Alegreya,serif');
  const nm=$('#who').value.trim()||'Người lính thân yêu';
  T(nm,446,'700 70px "Dancing Script",cursive','#b92b27');
  g.strokeStyle='#c99a2e';g.lineWidth=2;g.beginPath();g.moveTo(260,466);g.lineTo(740,466);g.stroke();
  T('Đã hoàn thành xuất sắc nhiệm vụ ngày 22/12',518,'500 33px Alegreya,serif');
  T('Chúc bạn luôn mạnh khỏe, vững vàng và bình an',566,'italic 500 29px Alegreya,serif');
  T('22/12/2026',632,'500 24px Alegreya,serif','#24341f',150);
  T('Quốc Vượng',622,'700 40px "Dancing Script",cursive','#b92b27',830);
  T('Người trao',644,'italic 500 18px Alegreya,serif','#24341f',830);
}
$('#who').oninput=cert;
$('#save').onclick=()=>{const a=document.createElement('a');a.download='giay-khen-22-12.png';a.href=$('#medal').toDataURL();a.click()};
$('#end .box').insertAdjacentHTML('beforeend','<button data-x="cert">Nhận giấy khen</button>');
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{go(b.dataset.x);if(b.dataset.x==='cert')Promise.all([document.fonts.load('700 40px "Dancing Script"'),document.fonts.load('800 70px Alegreya'),document.fonts.load('500 28px Alegreya')]).catch(()=>{}).then(cert)});
ORDER.splice(0,ORDER.length,'lock','note','history','movie','quiz','flag2','game','gift','card','msg','end');

/* Màn kết thúc — cờ 3D lớn */
$('#end .box').insertAdjacentHTML('afterbegin','<div id="endFlag" class="stage hero tall"></div>');
let endCtl=null;
if(!F3.ok)$('#endFlag').remove();
else watch('end',on=>{if(on&&!endCtl){{const host=$('#endFlag');try{endCtl=F3.mount(host,{soldier:true,poleH:4,flagScale:.74})}catch(e){host.innerHTML='';host.classList.remove('tall');try{endCtl=F3.mount(host,{poleH:3.4})}catch(e2){host.remove()}}}}});

Q.push(['Tên gọi đầu tiên của đội quân là gì?',['Vệ quốc đoàn','Đội Việt Nam Tuyên truyền Giải phóng quân','Quân giải phóng miền Nam','Đội du kích Bắc Sơn'],1],
['Đội được thành lập tại tỉnh nào?',['Cao Bằng','Thái Nguyên','Tuyên Quang','Lạng Sơn'],0],
['Chiến thắng Điện Biên Phủ diễn ra năm nào?',['1945','1950','1954','1975'],2],
['Ngày 22/12 còn là ngày gì?',['Ngày Quốc khánh','Ngày hội Quốc phòng toàn dân','Ngày Thương binh, Liệt sĩ','Ngày Công an nhân dân'],1]);

/* Màn mở đầu — cờ 3D chào */
document.body.insertAdjacentHTML('beforeend','<div id="intro"><div id="introFlag"></div><h1>Nhật ký người lính</h1><p>Một món quà ngày 22/12. Bật loa để nghe nhạc nhé.</p>'+(F3.ok?'<small>Chạm vào lá cờ để gió thổi</small>':'')+'<button>Mở nhật ký</button></div>');
let introCtl=null;
if(F3.ok){try{introCtl=F3.mount($('#introFlag'),{poleH:2.7})}catch(e){}}
if(!introCtl)$('#introFlag').innerHTML='<b></b>';
$('#intro button').onclick=()=>{music();$('#intro').classList.add('off');boom(4);setTimeout(()=>{introCtl&&introCtl.destroy();introCtl=null},1000)};

/* Cảnh núi, bộ đội hành quân, chim bồ câu */
const cv=document.createElement('canvas');cv.id='scene';document.body.append(cv);const g=cv.getContext('2d');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function draw(t){const d=Math.min(devicePixelRatio||1,1.5),w=cv.clientWidth,H=cv.clientHeight,s=still?0:t/1000;cv.width=w*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
[['#1d3a29',.45,90],['#132a1d',.62,60],['#08160e',.8,35]].forEach(([c,base,a],k)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=w+20;x+=20)g.lineTo(x,H*base+Math.sin(x/(110-k*22)+k*2)*a*.4+Math.sin(x/47+k)*a*.15);g.lineTo(w,H);g.fill()});
g.strokeStyle=g.fillStyle='#000';g.lineCap='round';
for(let i=0;i<6;i++){const x=(s*28+i*46)%(w+300)-150,y=H-22,p=Math.sin(s*6+i)*9;g.lineWidth=6;g.beginPath();g.moveTo(x-p,y+16);g.lineTo(x,y);g.lineTo(x+p,y+16);g.moveTo(x,y);g.lineTo(x+2,y-20);g.stroke();g.beginPath();g.arc(x+3,y-28,6,0,7);g.fill();g.beginPath();g.arc(x+3,y-31,10,3.14,0);g.fill();g.fillRect(x-11,y-21,9,15);g.lineWidth=2.5;g.beginPath();g.moveTo(x-8,y-4);g.lineTo(x+12,y-42);g.stroke()}
g.strokeStyle='#f7efd9';g.lineWidth=2;for(let i=0;i<4;i++){const x=(s*40+i*90)%(w+200)-60,y=18+i%2*24+Math.sin(s+i)*8,f=Math.sin(s*7+i)*7;g.beginPath();g.moveTo(x-12,y-f);g.quadraticCurveTo(x-5,y-5,x,y);g.quadraticCurveTo(x+5,y-5,x+12,y-f);g.stroke()}
if(!still)requestAnimationFrame(draw)}
requestAnimationFrame(draw);
})();
