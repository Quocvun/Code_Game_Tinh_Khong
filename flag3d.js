/* Flag3D — Cờ đỏ sao vàng 3D + người lính phất cờ 3D (Three.js r128)
   Flag3D.mount(host,{poleH,progress,soldier,flagScale}) -> {setProgress,burst,destroy,canvas}
   Flag3D.snap(w,h) -> canvas 2D chứa ảnh lá cờ 3D (dùng cho giấy khen) */
(()=>{
'use strict';
const T=window.THREE,F3={ok:false};window.Flag3D=F3;
if(!T)return;
try{const t=document.createElement('canvas');if(!(t.getContext('webgl2')||t.getContext('webgl')))return}catch(e){return}
F3.ok=true;

const FW=3,FH=2,TAU=Math.PI*2;          /* cờ tỉ lệ 3 : 2, sao: đường tròn ngoại tiếp = 2/3 chiều cao */
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const weak=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||4)<=2;
const SX=weak?44:88,SY=weak?30:58;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let LAG=0;

/* ---------- Texture ---------- */
function clothMaps(){
  const W=1024,H=683,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
  const c=mk(),g=c.getContext('2d');
  g.fillStyle='#da251d';g.fillRect(0,0,W,H);
  g.globalAlpha=.05;
  for(let x=0;x<W;x+=3){g.fillStyle=x%6?'#000':'#fff';g.fillRect(x,0,1,H)}
  for(let y=0;y<H;y+=3){g.fillStyle=y%6?'#000':'#fff';g.fillRect(0,y,W,1)}
  g.globalAlpha=1;
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(255,130,100,.08)');gr.addColorStop(1,'rgba(50,0,0,.16)');
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.fillStyle='#ffff00';g.beginPath();
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=(i%2?.381966:1)*W/5;g.lineTo(W/2+Math.cos(a)*d,H/2+Math.sin(a)*d)}
  g.fill();
  g.fillStyle='rgba(70,0,0,.3)';g.fillRect(0,0,24,H);
  const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;map.anisotropy=4;
  const b=mk(),h=b.getContext('2d');h.fillStyle='#808080';h.fillRect(0,0,W,H);
  for(let x=0;x<W;x+=4){h.fillStyle='rgba(255,255,255,.28)';h.fillRect(x,0,2,H)}
  for(let y=0;y<H;y+=4){h.fillStyle='rgba(0,0,0,.28)';h.fillRect(0,y,W,2)}
  h.fillStyle='#303030';h.fillRect(0,0,36,H);
  const bump=new T.CanvasTexture(b);bump.anisotropy=4;
  return{map,bump};
}
function glowTexture(){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,224,130,.9)');r.addColorStop(1,'rgba(255,200,80,0)');
  g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c);
}
function envTexture(renderer){
  const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'#2c5a3a');gr.addColorStop(.42,'#fff1c9');gr.addColorStop(.52,'#ffe2a0');gr.addColorStop(.6,'#5a2a1a');gr.addColorStop(1,'#120a08');
  g.fillStyle=gr;g.fillRect(0,0,512,256);
  g.fillStyle='rgba(255,255,255,.95)';g.fillRect(80,40,90,50);g.fillRect(330,30,110,40);
  g.fillStyle='rgba(255,170,110,.8)';g.fillRect(230,120,60,30);
  const tex=new T.CanvasTexture(c);tex.mapping=T.EquirectangularReflectionMapping;tex.encoding=T.sRGBEncoding;
  const pm=new T.PMREMGenerator(renderer),rt=pm.fromEquirectangular(tex);tex.dispose();pm.dispose();return rt;
}

/* ---------- Sao vàng: khối đùn mỏng, chia nhỏ để uốn theo sóng vải ---------- */
function subdivide(geo,max){
  const a=geo.attributes.position.array,st=[],out=[];
  for(let i=0;i<a.length;i+=9)st.push([a[i],a[i+1],a[i+2],a[i+3],a[i+4],a[i+5],a[i+6],a[i+7],a[i+8]]);
  const L=(t,i,j)=>Math.hypot(t[i*3]-t[j*3],t[i*3+1]-t[j*3+1],t[i*3+2]-t[j*3+2]);
  while(st.length){
    const t=st.pop(),e=[L(t,0,1),L(t,1,2),L(t,2,0)];
    const k=e[0]>=e[1]&&e[0]>=e[2]?0:e[1]>=e[2]?1:2;
    if(e[k]<=max){for(let i=0;i<9;i++)out.push(t[i]);continue}
    const A=k,B=(k+1)%3,C=(k+2)%3,m=[0,1,2].map(d=>(t[A*3+d]+t[B*3+d])/2),P=i=>[t[i*3],t[i*3+1],t[i*3+2]];
    st.push([...P(A),...m,...P(C)],[...m,...P(B),...P(C)]);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(out),3));return g;
}
function starShape(R){
  const r=R*.381966,pts=[];
  for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,d=i%2?r:R;pts.push(new T.Vector2(Math.cos(a)*d,Math.sin(a)*d))}
  return new T.Shape(pts);
}
function starGeometry(max){
  const g=new T.ExtrudeGeometry(starShape(FH/3),{depth:.022,bevelEnabled:true,bevelThickness:.01,bevelSize:.008,bevelSegments:2,steps:1,curveSegments:1});
  g.translate(0,0,-.011);return subdivide(g,max);
}
function faceNormals(p){
  const n=new Float32Array(p.length);
  for(let i=0;i<p.length;i+=9){
    const ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2];
    let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
    for(let k=0;k<3;k++){n[i+k*3]=x;n[i+k*3+1]=y;n[i+k*3+2]=z}
  }
  return n;
}

/* ---------- Mặt vải trong gió ---------- */
const S=new Float64Array(3);
function surf(x,y,t,w){
  const u=x/FW,e=Math.pow(u,.9)*w,p=x*2.6+y*1.7-t*4.2,q=x*4.9-y*2.1-t*6.1;
  let z=(Math.sin(p)*.24+Math.sin(q)*.08+Math.sin(y*3.4+x*1.3-t*2.4)*.05)*e*(1+.2*Math.sin(t*.8+x*.6));
  z+=Math.sin(y*8+t*10+x*4)*.016*u*u*u*w;
  S[0]=x-.07*e*(1+Math.cos(2*p));
  S[1]=y+Math.sin(p-1.1)*.07*e-.16*u*u*Math.max(0,1.2-w)-LAG*u*u;
  S[2]=z;
}

/* ---------- Nhịp vung và độ trễ của vải ---------- */
const CYC=3.4,phase=t=>{const a=TAU*t/CYC;return a-.22*Math.sin(2*a)};
const tilt=t=>-Math.cos(phase(t))*(.48+.05*Math.sin(t*.37));
const side=t=>Math.PI*(.5-.5*Math.tanh(2.4*-Math.cos(phase(t)-.3)));
const M=64,PX=new Float32Array(M+1),PZ=new Float32Array(M+1),PA=new Float32Array(M+1),PY=new Float32Array(M+1);
function trace(t){                       /* đi từ cán ra đuôi, mỗi đoạn vải trễ thêm một chút */
  const ds=FW/M,now=tilt(t);
  for(let i=0;i<=M;i++){
    const past=t-.75*Math.pow(i/M,.9),yaw=side(past);
    PA[i]=yaw;PY[i]=i*ds*(now-tilt(past))*.55*Math.cos(yaw);
    PX[i]=i?PX[i-1]+Math.cos(yaw)*ds:0;PZ[i]=i?PZ[i-1]-Math.sin(yaw)*ds:0;
  }
}
function bend(x){
  const k=clamp(x/FW*M,0,M-.001),i=k|0,m=k-i,L=A=>A[i]+(A[i+1]-A[i])*m,yaw=L(PA),z=S[2],dx=S[0]-x;
  S[0]=L(PX)+dx*Math.cos(yaw)+z*Math.sin(yaw);
  S[2]=L(PZ)-dx*Math.sin(yaw)+z*Math.cos(yaw);
  S[1]+=L(PY);
}

/* ---------- Người lính 3D ---------- */
function makeSoldier(poleG){
  const g=new T.Group(),UP=new T.Vector3(0,1,0);
  const mat=(c,r=.8,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMapIntensity:.35});
  const uni=mat(0x35461c,.95),uni2=mat(0x26331a,.95),skin=mat(0xe2aa7c,.62),boot=mat(0x17130f,.45,.1),belt=mat(0x4a2d18,.6),
        gold=mat(0xf2c200,.3,.7),red=mat(0xc8201a,.6),helm=mat(0x6f7f38,.55),dark=mat(0x1a1410,.5);
  const add=(geo,m,par,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;par.add(o);return o};
  const bone=(rA,rB,m,par)=>{
    const pts=[];for(let i=0;i<=40;i++){const u=i/40;pts.push(new T.Vector2((rA+(rB-rA)*u)*(1+.13*Math.sin(Math.PI*u))+.0008*Math.sin(u*44)*(Math.pow(1-u,3)+Math.pow(u,3)),u-.5))}
    const o=new T.Mesh(new T.LatheGeometry(pts,28),m);o.castShadow=true;par.add(o);return o;
  };
  const nc=document.createElement('canvas');nc.width=nc.height=128;const ng=nc.getContext('2d');
  for(let i=0;i<16384;i++){const v=100+Math.random()*60|0;ng.fillStyle='rgb('+v+','+v+','+v+')';ng.fillRect(i%128,i/128|0,1,1)}
  const weave=new T.CanvasTexture(nc);weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(3,3);
  [uni,uni2].forEach(m=>{m.bumpMap=weave;m.bumpScale=.012});
  const setBone=(o,A,B)=>{const d=B.clone().sub(A),L=d.length();o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.normalize());o.scale.set(1,L,1)};

  /* chân + giày */
  const ik=(A,B,a1,a2,hint)=>{
    const d=B.clone().sub(A),len=Math.min(d.length(),a1+a2-.005),dir=d.normalize(),a=(a1*a1-a2*a2+len*len)/(2*len),h=Math.sqrt(Math.max(0,a1*a1-a*a));
    hint.addScaledVector(dir,-hint.dot(dir)).normalize();
    return[A.clone().addScaledVector(dir,a).addScaledVector(hint,h),A.clone().addScaledVector(dir,len)];
  };
  const sole=mat(0x0b0a08,.95),lace=mat(0x2a241c,.8),stitch=mat(0x4d5e2a,.9);
  const rbox=(w,h,d,r=.02)=>{const a=w/2-r,b=h/2-r,p=new T.Shape();p.moveTo(-a,-h/2);p.lineTo(a,-h/2);p.quadraticCurveTo(w/2,-h/2,w/2,-b);p.lineTo(w/2,b);p.quadraticCurveTo(w/2,h/2,a,h/2);p.lineTo(-a,h/2);p.quadraticCurveTo(-w/2,h/2,-w/2,b);p.lineTo(-w/2,-b);p.quadraticCurveTo(-w/2,-h/2,-a,-h/2);
    const e=new T.ExtrudeGeometry(p,{depth:Math.max(.002,d-2*r),bevelSize:r*.5,bevelThickness:r,bevelSegments:4,curveSegments:8});e.center();return e};
  /* dải vải dẹt uốn theo đường cong */
  const ribbon=(pts,w,th,m,par)=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),e=new T.BoxGeometry(w,th,1,1,1,48),v=e.attributes.position,X=new T.Vector3(1,0,0);
    for(let i=0;i<v.count;i++){const u=Math.min(1,Math.max(0,v.getZ(i)+.5)),p=c.getPoint(u),n=c.getTangent(u).cross(X).normalize();p.addScaledVector(X,v.getX(i)).addScaledVector(n,v.getY(i));v.setXYZ(i,p.x,p.y,p.z)}
    e.computeVertexNormals();return add(e,m,par)};
  const side=(p,w,r)=>{const e=new T.ExtrudeGeometry(p,{depth:w,bevelSize:r,bevelThickness:r,bevelSegments:5,curveSegments:16});e.translate(0,0,-w/2);e.rotateY(-Math.PI/2);return e};
  const up=new T.Shape();up.moveTo(-.095,.06);up.lineTo(.19,.06);up.quadraticCurveTo(.245,.065,.23,.11);up.quadraticCurveTo(.21,.145,.1,.17);up.quadraticCurveTo(.07,.22,.075,.36);up.lineTo(-.09,.36);up.quadraticCurveTo(-.085,.22,-.11,.15);up.quadraticCurveTo(-.125,.07,-.095,.06);
  const so=new T.Shape();so.moveTo(-.11,.012);so.lineTo(.2,.012);so.quadraticCurveTo(.255,.02,.235,.048);so.lineTo(-.11,.048);so.lineTo(-.11,.012);
  const legs=[-1,1].map(s=>{
    const foot=new T.Group();foot.position.set(.33*s,0,s>0?.2:-.14);foot.rotation.y=.22*s;g.add(foot);
    add(side(up,.15,.025),boot,foot);
    add(side(so,.175,.022),sole,foot);
    for(let i=0;i<6;i++)add(new T.BoxGeometry(.21,.018,.022),sole,foot,0,.006,-.09+i*.058);
    ribbon([[0,.074,.245],[0,.125,.243],[0,.158,.2]],.13,.005,boot,foot);
    for(let i=0;i<5;i++){const y=.185+i*.038,z=.128-(y-.17)*.12;
      [-1,1].forEach(k=>{add(new T.BoxGeometry(.105,.009,.008),lace,foot,0,y+.018,z).rotation.z=.36*k;add(new T.SphereGeometry(.009,8,6),gold,foot,.052*k,y,z)})}
    add(new T.TorusGeometry(.098,.013,10,32),boot,foot,0,.375,-.008).rotation.x=Math.PI/2;
    [[.108,.4],[.104,.438]].forEach(([r,y])=>add(new T.TorusGeometry(r,.027,12,32),uni,foot,0,y,-.01).rotation.x=Math.PI/2);
    const th=bone(.15,.11,uni,g),sh=bone(.112,.096,uni,g),kn=add(new T.SphereGeometry(.11,18,14),uni,g),pk=new T.Group();g.add(pk);
    add(rbox(.05,.19,.14),uni,pk);
    add(rbox(.062,.055,.15,.012),uni2,pk,0,.085,0);
    add(new T.SphereGeometry(.012,10,8),dark,pk,.036*s,.075,0);
    return{s,foot,th,sh,kn,pk};
  });
  const pelvis=add(new T.SphereGeometry(.26,28,18),uni,g,0,1.2,0);pelvis.scale.set(1.08,.72,.76);
  function stand(x,dip){
    pelvis.position.set(x,1.2-dip,0);
    legs.forEach(({s,foot,th,sh,kn,pk})=>{
      const hip=new T.Vector3(.15*s+x,1.19-dip,0),an=new T.Vector3(foot.position.x,.32,foot.position.z);
      const k=ik(hip,an,.5,.45,new T.Vector3(.35*s,0,1))[0];
      setBone(th,hip,k);setBone(sh,k,an);kn.position.copy(k);
      pk.position.copy(hip).lerp(k,.55);pk.position.x+=.1*s;pk.quaternion.copy(th.quaternion);
    });
  }

  /* thân trên */
  const tor=new T.Group();tor.position.y=1.22;g.add(tor);
  add(new T.LatheGeometry([[.27,0],[.25,.15],[.275,.34],[.3,.52],[.312,.66],[.29,.78],[.19,.86],[.08,.9]].map(p=>new T.Vector2(p[0],p[1])),36),uni,tor).scale.z=.66;
  add(new T.CylinderGeometry(.285,.285,.095,36),belt,tor,0,.04,0).scale.z=.7;
  add(rbox(.125,.095,.03,.01),gold,tor,0,.04,.205);
  add(new T.ExtrudeGeometry(starShape(.034),{depth:.008,bevelEnabled:false}),red,tor,0,.04,.22);
  [-1,1].forEach(k=>add(rbox(.1,.11,.065),belt,tor,.17*k,.03,.18).rotation.y=.5*k);
  ribbon([[0,.09,.188],[0,.34,.19],[0,.58,.207],[0,.74,.207],[0,.85,.14]],.05,.012,uni,tor);
  [.2,.34,.48,.62,.76].forEach(y=>add(new T.SphereGeometry(.015,12,8),gold,tor,0,y,y<.4?.2:.217).scale.z=.5);
  [-1,1].forEach(s=>{
    const pk=new T.Group();pk.position.set(.135*s,.53,.183);pk.rotation.y=.42*s;tor.add(pk);
    add(rbox(.135,.14,.028,.01),uni,pk);
    add(rbox(.145,.048,.022,.008),uni2,pk,0,.078,.012);
    add(new T.BoxGeometry(.006,.12,.006),stitch,pk,0,-.008,.016);
    add(new T.SphereGeometry(.012,10,8),gold,pk,0,.068,.027);
    const cs=new T.Shape();cs.moveTo(0,.05);cs.lineTo(.1,.025);cs.lineTo(.075,-.08);cs.lineTo(0,-.005);
    const co=add(new T.ExtrudeGeometry(cs,{depth:.008,bevelSize:.004,bevelThickness:.004}),uni,tor,.012*s,.815,.17);co.scale.x=s;co.rotation.x=-.25;
    const tab=add(rbox(.06,.036,.012,.004),red,tor,.062*s,.8,.187);tab.rotation.z=-.45*s;
    add(new T.ExtrudeGeometry(starShape(.012),{depth:.005,bevelEnabled:false}),gold,tor,.062*s,.8,.195);
    const ep=add(rbox(.19,.032,.085,.01),red,tor,.3*s,.855,0);ep.rotation.z=-.27*s;
    const vl=add(new T.BoxGeometry(.19,.036,.016),gold,tor,.3*s,.857,0);vl.rotation.z=-.27*s;
    add(new T.SphereGeometry(.105,20,14),uni,tor,.34*s,.7,0);
  });
  add(new T.CylinderGeometry(.075,.085,.2,16),skin,tor,0,.92,0);
  const col=add(new T.TorusGeometry(.1,.03,8,18),uni,tor,0,.86,0);col.rotation.x=Math.PI/2;

  /* đầu + mũ cối */
  const head=new T.Group();head.position.set(0,1.02,0);tor.add(head);
  head.scale.setScalar(1.04);
  const hg=new T.SphereGeometry(.2,72,56),hv=hg.attributes.position,tint=[];
  const near=(x,y,a,b,r)=>Math.exp(-((Math.abs(x)-a)**2+(y-b)**2)/(r*r));
  for(let i=0;i<hv.count;i++){
    let x=hv.getX(i),y=hv.getY(i),z=hv.getZ(i);const k=Math.max(0,-y/.2),f=z>0?1:0;
    x*=1-.28*k*k;
    z+=f*(-.017*near(x,y,.075,0,.038)+.008*near(x,y,.07,.045,.035)+.008*near(x,y,.11,-.04,.045)+.022*near(x,y,0,-.165,.045));
    hv.setXYZ(i,x,y,z);
    const b=f*near(x,y,.115,-.05,.045),j=f*k*k;tint.push(1-.04*j,1-.18*b-.1*j,1-.2*b-.1*j);
  }
  hg.setAttribute('color',new T.Float32BufferAttribute(tint,3));hg.computeVertexNormals();
  const face=skin.clone();face.vertexColors=true;
  add(hg,face,head).scale.set(.93,1.12,.98);
  [-1,1].forEach(s=>{
    add(new T.SphereGeometry(.03,18,14),mat(0xe8e2da,.3),head,.072*s,0,.145);
    add(new T.SphereGeometry(.016,14,10),mat(0x3a2314,.2),head,.072*s,-.002,.167);
    add(new T.SphereGeometry(.008,10,8),dark,head,.072*s,-.002,.179);
    add(new T.SphereGeometry(.0035,8,6),mat(0xffffff,.1),head,.072*s+.006,.005,.186);
    add(new T.SphereGeometry(.033,18,10,0,TAU,0,Math.PI*.36),skin,head,.072*s,0,.146).rotation.x=.5;
    const br=add(new T.TorusGeometry(.038,.0065,6,16,Math.PI*.6),dark,head,.075*s,.012,.178);br.rotation.z=Math.PI*.2;
    add(new T.SphereGeometry(.043,16,12),skin,head,.188*s,-.01,0).scale.set(.5,1.15,.8);
  });
  add(new T.CylinderGeometry(.009,.022,.075,12),skin,head,0,-.018,.19).rotation.x=-.28;
  add(new T.SphereGeometry(.022,14,10),skin,head,0,-.055,.199);
  [-1,1].forEach(s=>add(new T.SphereGeometry(.014,10,8),skin,head,.019*s,-.06,.188));
  const lip=mat(0xb8665a,.5);
  add(new T.SphereGeometry(.04,18,10),lip,head,0,-.096,.172).scale.set(1,.17,.4);
  add(new T.SphereGeometry(.035,18,10),lip,head,0,-.112,.168).scale.set(1,.24,.45);
  add(new T.BoxGeometry(.046,.009,.006),mat(0xf4efe4,.35),head,0,-.104,.186);
  [-1,1].forEach(s=>add(new T.TorusGeometry(.031,.0028,6,14,Math.PI*.8),dark,head,.072*s,0,.173).rotation.z=Math.PI*.1);
  add(new T.SphereGeometry(.022,10,8),skin,tor,0,.91,.07);
  const hp=[[0,.19],[.07,.185],[.13,.165],[.18,.12],[.215,.06],[.235,.015],[.32,-.02],[.37,-.05],[.375,-.065],[.36,-.07],[.22,-.01],[.19,.0],[.0,.0]].map(p=>new T.Vector2(p[0],p[1]));
  const hm=add(new T.LatheGeometry(hp,40),new T.MeshStandardMaterial({color:0x5a692e,roughness:.55,metalness:.05,side:T.DoubleSide,envMapIntensity:.35}),head,0,.105,0);
  for(let k=0;k<6;k++){const a=k*TAU/6+TAU/12;add(new T.TubeGeometry(new T.CatmullRomCurve3(hp.slice(0,6).map(p=>new T.Vector3(Math.sin(a)*(p.x+.001),p.y+.106,Math.cos(a)*(p.x+.001)))),24,.0035,6),uni,head)}
  add(new T.CylinderGeometry(.028,.036,.022,24),helm,head,0,.3,0);
  add(new T.TorusGeometry(.228,.014,10,64),uni,head,0,.14,0).rotation.x=Math.PI/2;
  add(new T.TorusGeometry(.373,.008,8,72),helm,head,0,.046,0).rotation.x=Math.PI/2;
  const bd=new T.Group();bd.position.set(0,.2,.205);bd.rotation.x=-.55;head.add(bd);
  add(new T.CylinderGeometry(.058,.058,.012,32),gold,bd).rotation.x=Math.PI/2;
  add(new T.CircleGeometry(.047,32),red,bd,0,0,.007);
  add(new T.ExtrudeGeometry(starShape(.035),{depth:.006,bevelEnabled:false}),gold,bd,0,0,.008);
  void hm;
  add(new T.SphereGeometry(.205,24,16,0,TAU,0,Math.PI*.62),mat(0x161110,.9),head,0,.02,-.025).rotation.x=-.45;
  /* ba lô, chăn cuộn, bi đông, huân chương */
  const bag=mat(0x4f5c2a,.95);bag.bumpMap=weave;bag.bumpScale=.02;
  add(rbox(.46,.52,.23,.07),bag,tor,0,.43,-.315);
  add(rbox(.44,.17,.25,.04),uni,tor,0,.64,-.325);
  add(rbox(.27,.24,.085,.03),bag,tor,0,.34,-.455);
  add(rbox(.285,.075,.095,.02),uni,tor,0,.47,-.462);
  [-1,1].forEach(k=>{
    add(rbox(.085,.25,.15,.03),bag,tor,.255*k,.34,-.32);
    add(rbox(.095,.065,.16,.02),uni,tor,.255*k,.47,-.32);
    ribbon([[.1*k,.73,-.33],[.1*k,.68,-.455],[.1*k,.55,-.462],[.1*k,.42,-.515],[.1*k,.25,-.5]],.035,.009,belt,tor);
    add(rbox(.05,.04,.014,.004),gold,tor,.1*k,.52,-.492);
    ribbon([[.18*k,.08,.19],[.19*k,.35,.197],[.2*k,.66,.21],[.205*k,.85,.13],[.205*k,.91,0],[.2*k,.84,-.14],[.19*k,.68,-.22]],.058,.016,bag,tor);
    add(rbox(.072,.05,.022,.006),gold,tor,.19*k,.36,.21);
    add(new T.TorusGeometry(.118,.012,8,32),belt,tor,.17*k,.8,-.31).rotation.y=Math.PI/2;
  });
  add(new T.CylinderGeometry(.11,.11,.58,28),mat(0x6b7a3a,.95),tor,0,.8,-.31).rotation.z=Math.PI/2;
  [-1,1].forEach(k=>[.035,.075].forEach(r=>add(new T.TorusGeometry(r,.007,8,28),uni2,tor,.292*k,.8,-.31).rotation.y=Math.PI/2));
  const cant=mat(0x55662c,.45,.35);
  add(new T.SphereGeometry(.11,24,16),cant,tor,.31,-.09,.06).scale.set(.8,1.1,.55);
  add(new T.CylinderGeometry(.03,.035,.05,16),dark,tor,.31,.045,.06);
  add(new T.TorusGeometry(.092,.012,8,32),belt,tor,.31,-.09,.06).scale.y=1.25;
  add(new T.BoxGeometry(.09,.035,.015),red,tor,-.13,.62,.205);
  add(new T.CylinderGeometry(.033,.033,.012,16),gold,tor,-.13,.57,.21).rotation.x=Math.PI/2;

  const lids=[-1,1].map(s=>{const l=add(new T.SphereGeometry(.034,14,12),skin,head,.072*s,0,.147);l.visible=false;return l});
  add(new T.TorusGeometry(.203,.009,8,40,Math.PI),belt,head,0,.01,.075).rotation.z=Math.PI;

  /* tay: IK 2 xương nắm vào cột cờ */
  const l1=.5,l2=.47,arm={};
  [-1,1].forEach(s=>{
    arm[s]={up:bone(.088,.074,uni,tor),fo:bone(.072,.062,uni,tor),el:add(new T.SphereGeometry(.074,14,10),uni,tor)};
  });
  const fists=[.5,-.25].map((y,h)=>{
    const f=new T.Group(),d=h?-1:1;f.position.y=y;f.rotation.y=.6*d;poleG.add(f);
    for(let i=0;i<4;i++){const q=add(new T.TorusGeometry(.072,.022,10,22,Math.PI*1.55),skin,f,0,-.063+i*.042,0);q.rotation.x=Math.PI/2}
    add(new T.SphereGeometry(.07,16,12),skin,f,.055*d,0,-.045).scale.set(.8,1.25,.9);
    add(new T.SphereGeometry(.028,10,8),skin,f,-.025*d,.085,.07).scale.set(1.7,1,1);
    return f;
  });
  const cuffs={};[-1,1].forEach(s=>cuffs[s]=add(new T.CylinderGeometry(.075,.075,.07,18),uni2,tor));
  const tmpW=new T.Vector3();
  function solve(s,fist){
    const Sh=new T.Vector3(.35*s,.7,0);fist.getWorldPosition(tmpW);const Tw=tor.worldToLocal(tmpW.clone());
    const d=Tw.sub(Sh);let len=d.length();const max=l1+l2-.01;if(len>max){d.multiplyScalar(max/len);len=max}
    const dir=d.clone().normalize(),a=(l1*l1-l2*l2+len*len)/(2*len),h=Math.sqrt(Math.max(0,l1*l1-a*a));
    const hint=new T.Vector3(s,-.7,-.3);hint.addScaledVector(dir,-hint.dot(dir)).normalize();
    const E=Sh.clone().addScaledVector(dir,a).addScaledVector(hint,h),Hd=Sh.clone().add(d);
    setBone(arm[s].up,Sh,E);setBone(arm[s].fo,E,Hd);arm[s].el.position.copy(E);
    cuffs[s].position.copy(E).lerp(Hd,.8);cuffs[s].quaternion.copy(arm[s].fo.quaternion);
  }
  return{group:g,update(t,rigRoot){
    const a=phase(t),s=-Math.cos(a),v=Math.abs(Math.sin(a));
    const lag=-Math.cos(a-.6),th=tilt(t),go=Math.sin(a)>0;
    poleG.rotation.set(.16+(go?.22:-.08)*v,0,-th);
    poleG.position.x=.1+th*.2;
    const sway=s*.11,dip=.03+.08*v+.008*Math.sin(t*2.4);
    stand(sway,dip);
    tor.position.set(sway*1.15,1.22-dip,.03*v);
    tor.rotation.set(.03+.07*v,lag*.38,-s*.13);
    head.rotation.set(-.26-.05*v,s*.3-lag*.18,s*.08);
    lids.forEach(l=>l.visible=t%3.4<.13);
    rigRoot.updateMatrixWorld(true);
    solve(1,fists[0]);solve(-1,fists[1]);
    return{yaw:Math.PI*(.5-.5*Math.tanh(3.5*-Math.cos(a-.35))),speed:v};   /* cờ sang đúng bên đang vung, trễ một nhịp */
  }};
}
/* ---------- Sân khấu 3D ---------- */
function makeStage(renderer,o){
  const SOL=!!o.soldier,fs=SOL?.8:(o.flagScale||1),poleH=o.soldier?3.25:(o.poleH||5),scene=new T.Scene(),envRT=envTexture(renderer);
  const shadows=SOL&&renderer.shadowMap.enabled;
  scene.environment=envRT.texture;
  scene.add(new T.HemisphereLight(0xfff0d2,0x1a2a20,.5));
  const key=new T.DirectionalLight(0xfff0d0,1.25);key.position.set(4,8,6);scene.add(key);
  if(shadows){
    key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0005;key.shadow.normalBias=.04;
    Object.assign(key.shadow.camera,{left:-6,right:6,top:7,bottom:-3,near:1,far:30});scene.add(key.target);
  }
  const rim=new T.DirectionalLight(0xff7a52,.9);rim.position.set(-5,3,-5);scene.add(rim);
  const glowL=new T.PointLight(0xffd36b,.7,9);scene.add(glowL);
  const root=new T.Group();scene.add(root);

  const metal=new T.MeshStandardMaterial({color:0xefe6cf,metalness:.9,roughness:.25,envMapIntensity:1.1});
  const gold=new T.MeshStandardMaterial({color:0xffcf48,metalness:1,roughness:.22,envMapIntensity:1.3});
  const goldStar=new T.MeshStandardMaterial({color:0xffe600,metalness:0,roughness:.7,emissive:0x5a4500,emissiveIntensity:.8,envMapIntensity:.15});
  const cm=clothMaps();
  const clothM=new T.MeshStandardMaterial({map:cm.map,roughness:.36,metalness:.08,side:T.DoubleSide,envMapIntensity:.7,emissive:0x303030,emissiveMap:cm.map});

  /* cột cờ (pm: gốc cột) */
  const holder=new T.Group();root.add(holder);
  const pm=new T.Group();pm.position.y=SOL?-.55:0;holder.add(pm);
  const pole=new T.Mesh(new T.CylinderGeometry(.05,.058,poleH,28),metal);pole.position.y=poleH/2;pole.castShadow=true;pm.add(pole);
  const ball=new T.Mesh(new T.SphereGeometry(.12,32,24),gold);ball.position.y=poleH+.08;pm.add(ball);
  const collar=new T.Mesh(new T.TorusGeometry(.07,.022,12,28),gold);collar.rotation.x=Math.PI/2;collar.position.y=poleH-.02;pm.add(collar);

  let sol=null;
  if(SOL){
    const stone=new T.MeshStandardMaterial({color:0x10261a,metalness:.1,roughness:.85,envMapIntensity:.1});
    const plat=new T.Mesh(new T.CylinderGeometry(1.9,2.15,.22,64),stone);plat.position.y=.11;plat.receiveShadow=true;root.add(plat);
    const ring=new T.Mesh(new T.TorusGeometry(1.9,.025,8,96),gold);ring.rotation.x=Math.PI/2;ring.position.y=.22;root.add(ring);
    const rig=new T.Group();rig.position.y=.22;rig.rotation.y=-.45;root.add(rig);
    rig.add(holder);holder.position.set(0,1.5,.42);
    sol=makeSoldier(holder);rig.add(sol.group);sol.rig=rig;
  }else if(o.base!==false){
    const stone=new T.MeshStandardMaterial({color:0x24402c,metalness:.3,roughness:.55,envMapIntensity:.6});
    const b1=new T.Mesh(new T.CylinderGeometry(.62,.7,.16,48),stone);b1.position.y=.08;root.add(b1);
    const e1=new T.Mesh(new T.TorusGeometry(.62,.016,8,64),gold);e1.rotation.x=Math.PI/2;e1.position.y=.16;root.add(e1);
    const b2=new T.Mesh(new T.CylinderGeometry(.4,.48,.14,40),gold);b2.position.y=.23;root.add(b2);
    const b3=new T.Mesh(new T.CylinderGeometry(.15,.2,.12,28),gold);b3.position.y=.36;root.add(b3);
  }
  if(o.base!==false&&!SOL){
    const gc=document.createElement('canvas');gc.width=gc.height=128;const gg=gc.getContext('2d'),gr=gg.createRadialGradient(64,64,0,64,64,64);
    gr.addColorStop(0,'rgba(255,200,90,'+(SOL?'.22':'.5')+')');gr.addColorStop(1,'rgba(255,200,90,0)');gg.fillStyle=gr;gg.fillRect(0,0,128,128);
    const disc=new T.Mesh(new T.CircleGeometry(SOL?2.6:1.25,48),new T.MeshBasicMaterial({map:new T.CanvasTexture(gc),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    disc.rotation.x=-Math.PI/2;disc.position.y=SOL?.02:.012;root.add(disc);
  }

  /* lá cờ */
  const fg=new T.Group();fg.position.x=.062;fg.scale.setScalar(fs);pm.add(fg);
  const cg=new T.PlaneGeometry(FW,FH,SX,SY),cp=cg.attributes.position,cn=cp.count,cb=new Float32Array(cp.array);
  for(let i=0;i<cn;i++)cb[i*3]+=FW/2;
  const cloth=new T.Mesh(cg,clothM);cloth.frustumCulled=false;cloth.castShadow=shadows;fg.add(cloth);
  for(const y of[FH/2-.2,-FH/2+.2]){
    const r=new T.Mesh(new T.TorusGeometry(.08,.016,10,24),gold);r.rotation.x=Math.PI/2;r.position.set(-.062,y,0);fg.add(r);
  }

  /* bụi vàng + pháo sáng */
  const glow=glowTexture();let dust=null,dustV=null;
  if(o.dust!==false){
    const N=90,pa=new Float32Array(N*3);dustV=new Float32Array(N);
    for(let i=0;i<N;i++){pa[i*3]=-3+Math.random()*7;pa[i*3+1]=Math.random()*(poleH+1.5);pa[i*3+2]=-2+Math.random()*4;dustV[i]=.05+Math.random()*.12}
    const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(pa,3));
    dust=new T.Points(dg,new T.PointsMaterial({size:.07,map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffd36b,opacity:.7}));
    dust.frustumCulled=false;scene.add(dust);
  }
  const BN=160,bpos=new Float32Array(BN*3),bvel=new Float32Array(BN*3),bg=new T.BufferGeometry();
  bg.setAttribute('position',new T.BufferAttribute(bpos,3));
  const bmat=new T.PointsMaterial({size:.17,map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffd36b,opacity:0});
  const bursts=new T.Points(bg,bmat);bursts.frustumCulled=false;scene.add(bursts);let bLife=0;
  const TN=60,tpos=new Float32Array(TN*3).fill(999),tg=new T.BufferGeometry();
  tg.setAttribute('position',new T.BufferAttribute(tpos,3));
  const trail=new T.Points(tg,new T.PointsMaterial({size:.11,map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffc94a,opacity:.75}));
  trail.frustumCulled=false;if(o.dust!==false)scene.add(trail);
  let nextFire=1.5;
  const wp=new T.Vector3();
  function burst(at){
    scene.updateMatrixWorld(true);fg.localToWorld(wp.set(FW/2,0,0));
    if(at)wp.copy(at);
    bmat.color.setHSL(at?Math.random()*.15:.12,1,.62);
    for(let i=0;i<BN;i++){
      const a=Math.random()*TAU,b=Math.acos(2*Math.random()-1),s=1.2+Math.random()*2.6;
      bpos[i*3]=wp.x;bpos[i*3+1]=wp.y;bpos[i*3+2]=wp.z+.2;
      bvel[i*3]=Math.sin(b)*Math.cos(a)*s;bvel[i*3+1]=Math.cos(b)*s;bvel[i*3+2]=Math.sin(b)*Math.sin(a)*s;
    }
    bg.attributes.position.needsUpdate=true;bLife=1.9;
  }

  /* camera */
  const cam=new T.PerspectiveCamera(32,1,.1,100),tgt=new T.Vector3();let dist=10;
  const baseYaw=SOL?-.45:-.55,basePitch=SOL?.08:.05;
  function fit(W,H){
    const asp=W/H,tv=Math.tan(16*Math.PI/180);cam.aspect=asp;cam.updateProjectionMatrix();
    let bw,bh;
    if(SOL){bw=7.6;bh=4.9;tgt.set(.1,2.25,0)}
    else{bw=FW+1.5;bh=poleH+.55;tgt.set(FW/2-.3,poleH/2+.1,0)}
    dist=(Math.max(bh/2/tv,bw/2/(tv*asp))*1.06+1.1)*(o.tight?.82:1);
  }
  function place(yaw,pitch){
    cam.position.set(tgt.x+Math.sin(yaw)*Math.cos(pitch)*dist,tgt.y+Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist);cam.lookAt(tgt);
  }

  function update(t,dt,w,p){
    let lo=.42+FH*fs/2;const hi=poleH-.3-FH*fs/2;lo=Math.min(lo,hi);
    fg.position.y=SOL?hi:lo+(hi-lo)*p;
    LAG=0;
    if(!SOL)fg.rotation.y=.16*Math.sin(t*.9)+.07*Math.sin(t*2.1);
    if(SOL){const r=sol.update(t,sol.rig);LAG=.18*(1-r.speed);w=.85+r.speed*.4;
      const y0=side(t);fg.rotation.y=0;fg.position.x=.062*Math.cos(y0);fg.position.z=-.062*Math.sin(y0);trace(t)}
    const a=cp.array;
    for(let i=0;i<cn;i++){surf(cb[i*3],cb[i*3+1],t,w);if(SOL)bend(cb[i*3]);a[i*3]=S[0];a[i*3+1]=S[1];a[i*3+2]=S[2]}
    cp.needsUpdate=true;cg.computeVertexNormals();
    fg.getWorldPosition(wp);glowL.position.set(wp.x+1.2,wp.y+.5,2.5);
    if(dust){const d=dust.geometry.attributes.position.array;for(let i=0;i<dustV.length;i++){d[i*3+1]+=dustV[i]*dt;d[i*3]+=Math.sin(t*.5+i)*.02*dt;if(d[i*3+1]>poleH+1.5)d[i*3+1]=0}dust.geometry.attributes.position.needsUpdate=true}
    surf(FW,(Math.random()-.5)*FH,t,w);if(SOL)bend(FW);fg.updateWorldMatrix(true,false);fg.localToWorld(wp.set(S[0],S[1],S[2]));
    tpos.copyWithin(3,0,(TN-1)*3);tpos[0]=wp.x;tpos[1]=wp.y;tpos[2]=wp.z;
    for(let i=1;i<TN;i++)tpos[i*3+1]-=.25*dt;
    tg.attributes.position.needsUpdate=true;
    if(SOL&&!reduce&&t>nextFire){nextFire=t+2.6;burst(new T.Vector3((Math.random()<.5?-1:1)*(1.8+Math.random()),3+Math.random()*1.4,-1.5))}
    if(bLife>0){
      bLife-=dt;const b=bg.attributes.position.array;
      for(let i=0;i<BN;i++){bvel[i*3+1]-=1.1*dt;for(let k=0;k<3;k++){bvel[i*3+k]*=.99;b[i*3+k]+=bvel[i*3+k]*dt}}
      bg.attributes.position.needsUpdate=true;bmat.opacity=clamp(bLife/1.2,0,1);
    }
  }
  function dispose(){
    scene.traverse(m=>{m.geometry&&m.geometry.dispose();if(m.material)[].concat(m.material).forEach(x=>{x.map&&x.map.dispose();x.bumpMap&&x.bumpMap.dispose();x.dispose()})});
    glow.dispose();envRT.dispose();
  }
  return{scene,cam,fit,place,update,burst,dispose,baseYaw,basePitch};
}

function makeRenderer(extra,shadows){
  const r=new T.WebGLRenderer(Object.assign({antialias:true,alpha:true,powerPreference:'high-performance'},extra||{}));
  r.outputEncoding=T.sRGBEncoding;r.setClearColor(0,0);
  if(shadows&&!weak){r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap}
  return r;
}

/* ---------- API: gắn vào trang ---------- */
F3.mount=(host,o={})=>{
  const renderer=makeRenderer(null,!!o.soldier);
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,weak?1.5:2));
  const cv=renderer.domElement;cv.className='f3d';cv.setAttribute('role','img');
  cv.setAttribute('aria-label',o.soldier?'Người lính phất cờ đỏ sao vàng 3D. Kéo ngang để xoay':'Lá cờ đỏ sao vàng 3D. Kéo ngang để xoay, chạm để gió thổi');
  host.appendChild(cv);
  cv.addEventListener('webglcontextlost',e=>e.preventDefault());
  const st=makeStage(renderer,{poleH:o.poleH||5,soldier:o.soldier,flagScale:o.flagScale});
  let W=0,H=0,prog=o.progress==null?1:o.progress,pv=prog,gust=0,yawU=0,drag=false,lx=0,raf=0,dead=false,t=0,last=performance.now();
  const fit=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;W=w;H=h;renderer.setSize(w,h,false);st.fit(w,h)};
  let ro=null;if(window.ResizeObserver){ro=new ResizeObserver(fit);ro.observe(host)}else addEventListener('resize',fit);
  const up=()=>{drag=false;cv.style.cursor='grab'};
  cv.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;gust=1;try{cv.setPointerCapture(e.pointerId)}catch(_){}cv.style.cursor='grabbing'});
  cv.addEventListener('pointermove',e=>{if(!drag)return;yawU=clamp(yawU+(e.clientX-lx)*.008,-1.4,1.4);lx=e.clientX});
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const tick=now=>{
    if(dead)return;raf=requestAnimationFrame(tick);
    const dt=Math.min(.05,(now-last)/1000);last=now;
    if(!host.clientWidth||document.hidden)return;
    if(W!==host.clientWidth||H!==host.clientHeight)fit();
    t+=dt;
    pv+=(prog-pv)*Math.min(1,dt*7);gust*=Math.pow(.35,dt);if(!drag)yawU*=Math.pow(.25,dt);
    st.update(t,dt,1.08+.14*Math.sin(t*.8)+gust*.45,pv);
    st.place(st.baseYaw+(reduce?0:Math.sin(t*.35)*(o.soldier?.06:.12))+yawU,st.basePitch);
    renderer.render(st.scene,st.cam);
  };
  fit();raf=requestAnimationFrame(tick);
  return{
    canvas:cv,
    setProgress(p){prog=clamp(p,0,1)},
    burst(){st.burst()},
    destroy(){
      if(dead)return;dead=true;cancelAnimationFrame(raf);ro&&ro.disconnect();
      st.dispose();renderer.dispose();try{renderer.forceContextLoss()}catch(_){}cv.remove();
    }
  };
};

/* ---------- API: ảnh chụp lá cờ 3D cho giấy khen ---------- */
const cache={};
F3.snap=(w,h)=>{
  const k=w+'x'+h;if(cache[k])return cache[k];
  let r;
  try{
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    r=makeRenderer({canvas:cv,preserveDrawingBuffer:true},false);r.setPixelRatio(1);r.setSize(w,h,false);
    const st=makeStage(r,{poleH:2.6,base:false,dust:false,tight:true});
    st.fit(w,h);st.update(1.35,.016,1,1);st.place(-.5,.07);r.render(st.scene,st.cam);
    const o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(cv,0,0);
    st.dispose();r.dispose();try{r.forceContextLoss()}catch(_){}
    return cache[k]=o;
  }catch(e){try{r&&r.dispose()}catch(_){}return null}
};
})();
