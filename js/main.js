/* ================= EDIT YOUR DETAILS HERE ================= */
const WEDDING = {
  date: "Date to be announced",
  venue: "Venue to be announced",
  groomFamily: "Parents' names to be added",
  brideFamily: "Parents' names to be added",
  wicks: ["Two families", "One muhurtham", "Seven steps", "A lifetime", "Your blessings"],
  events: [
    {name:"Nischitartham", meaning:"The families exchange the promise and the rings.", wear:"Silk in soft gold", c:["#e9c57c","#f6e7c1","#8a5a1c"]},
    {name:"Pasupu", meaning:"Turmeric, laughter and the hands of the elders.", wear:"Yellows and marigold", c:["#f4c542","#f08a1c","#fff3dc"]},
    {name:"Sangeet", meaning:"Music, dancing and both families on one floor.", wear:"Peacock blue and teal", c:["#0e5f5c","#1f4fa0","#e9c57c"]},
    {name:"Pelli Muhurtham", meaning:"Jeelakarra bellam, the mangalsutra and talambralu at the chosen moment.", wear:"Kanchi silk in red and gold", c:["#c8322b","#e9c57c","#7a0f1c"]},
    {name:"Reception", meaning:"Dinner, photographs and time with everyone we love.", wear:"Evening wear in ivory or wine", c:["#fff3dc","#6a1424","#c9a45a"]}
  ]
};
const PHOTOS = [
 {
  "src": "images/01-together.jpg",
  "a": 0.7497
 },
 {
  "src": "images/02-evening.jpg",
  "a": 0.6437
 },
 {
  "src": "images/03-sunset.jpg",
  "a": 0.8046
 },
 {
  "src": "images/04-temple.jpg",
  "a": 0.7507
 },
 {
  "src": "images/05-blessings.jpg",
  "a": 0.8235
 }
];
const SHRINE = 3; /* which photo hangs in the shrine at the end */
/* ========================================================== */

const $ = (s,r=document)=>r.querySelector(s), $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,u)=>a+(b-a)*u;
const sstep=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- page content ---------- */
const fill={date:WEDDING.date,venue:WEDDING.venue,groomFamily:WEDDING.groomFamily,brideFamily:WEDDING.brideFamily,
  dateLine:(/announced/i.test(WEDDING.date)?"Date and venue to be announced":WEDDING.date+" · "+WEDDING.venue)};
$$('[data-fill]').forEach(e=>e.textContent=fill[e.dataset.fill]);
$('#wicks').innerHTML=WEDDING.wicks.map(w=>`<span class="wick">${w}</span>`).join('');
$('#cards').innerHTML=WEDDING.events.map((e,i)=>`<button class="card" id="card${i}" aria-pressed="false"><span class="in">
  <span class="face"><span class="band" style="--c:${e.c[0]}"></span><h3>${e.name}</h3><p>${e.meaning}</p><span class="tag">Turn for details</span></span>
  <span class="face back"><span class="band" style="--c:${e.c[1]}"></span><dl><div><dt>When</dt><dd>To be announced</dd></div><div><dt>Where</dt><dd>To be announced</dd></div><div><dt>Wear</dt><dd>${e.wear}</dd></div></dl>
  <span class="sw">${e.c.map(c=>`<i style="background:${c}"></i>`).join('')}</span></span></span></button>`).join('');
$$('.card').forEach(c=>c.addEventListener('click',()=>{c.classList.toggle('flip');c.setAttribute('aria-pressed',c.classList.contains('flip'))}));

/* ---------- scroll to chapter position ---------- */
const sections=$$('#journey section'); let bounds=[];
function measure(){ let y=0; bounds=sections.map((s,i)=>{const h=s.offsetHeight,b={top:y,h};y+=h;return b}); }
let forceT=NaN;
function chapterT(){
  if(!isNaN(forceT)) return forceT;
  const y=scrollY, n=bounds.length;
  for(let i=n-1;i>=0;i--){ if(y>=bounds[i].top||i===0){ const span=(i===n-1)?bounds[i].h-innerHeight:bounds[i].h; return i+clamp((y-bounds[i].top)/Math.max(1,span),0,1);} }
  return 0;
}
function goT(t){ const i=clamp(Math.floor(t),0,bounds.length-1), span=(i===bounds.length-1)?bounds[i].h-innerHeight:bounds[i].h;
  scrollTo({top:bounds[i].top+(t-i)*span,behavior:reduced?'auto':'smooth'}); }
const rail=$('#rail');
rail.innerHTML=sections.map((s,i)=>`<li><button data-i="${i}" aria-label="${s.dataset.name}"><b>${s.dataset.name}</b><i></i></button></li>`).join('');
rail.addEventListener('click',e=>{const b=e.target.closest('button'); if(b) goT(+b.dataset.i+(+b.dataset.i?0.14:0));});
$('#enter').onclick=()=>goT(1.0); $('#home').onclick=$('#again').onclick=()=>goT(0);

const cues=$$('.cue').map(el=>({el,a:+el.dataset.a,b:+el.dataset.b}));
const moments=$$('.moment'), wickEls=$$('.wick'); let wickTaps=0, litShown=-1, momentShown=-1, railShown=-1;
function updateDom(t){
  cues.forEach(c=>c.el.classList.toggle('on',t>=c.a&&t<=c.b));
  const m=clamp(Math.floor((t-4.05)/0.18),0,4); if(m!==momentShown){momentShown=m;moments.forEach((e,i)=>e.classList.toggle('on',i===m));}
  const ri=clamp(Math.floor(t),0,sections.length-1); if(ri!==railShown){railShown=ri;$$('#rail li').forEach((li,i)=>{li.className=i===ri?'cur':i<ri?'past':''});}
  const lit=litCount(t); if(lit!==litShown){litShown=lit;wickEls.forEach((e,i)=>e.classList.toggle('lit',i<lit));$('#when').classList.toggle('on',lit>=5);}
}
const litCount=t=>clamp(Math.max(wickTaps,Math.floor((t-5.2)/0.11)),0,5);

/* ---------- gallery ---------- */
const gal=$('#gallery'); let gi=0;
const showG=i=>{gi=(i+PHOTOS.length)%PHOTOS.length;$('#gimg').src=PHOTOS[gi].src;};
function openG(i){showG(i); if(gal.showModal) gal.showModal(); else gal.setAttribute('open','');}
$('#viewPhotos').onclick=()=>openG(Math.max(0,momentShown)); $('#gprev').onclick=()=>showG(gi-1); $('#gnext').onclick=()=>showG(gi+1); $('#gclose').onclick=()=>gal.close();
gal.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')showG(gi-1); if(e.key==='ArrowRight')showG(gi+1);});

/* ---------- petals (2D overlay) ---------- */
const pc=$('#petals'), px=pc.getContext('2d'); let parts=[];
function burst(x,y){ const cols=['#f08a1c','#f4c542','#fff3dc','#e2496b','#fff3dc','#f6d98a'];
  for(let i=0;i<46;i++){const a=Math.random()*6.283,s=2+Math.random()*7;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-5,r:Math.random()*6.28,vr:(Math.random()-.5)*.3,
    w:i%3?3+Math.random()*3:8+Math.random()*6,h:i%3?7:5+Math.random()*4,c:cols[i%cols.length],life:1});}
  if(parts.length>700) parts.splice(0,parts.length-700); }
function drawPetals(){ px.clearRect(0,0,pc.width,pc.height); if(!parts.length) return; const d=pc.width/innerWidth;
  parts=parts.filter(p=>p.life>0&&p.y<innerHeight+30);
  for(const p of parts){p.vy+=.22;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.life-=.006;px.save();px.translate(p.x*d,p.y*d);px.rotate(p.r);px.globalAlpha=clamp(p.life*2,0,1);
    px.fillStyle=p.c;px.beginPath();px.ellipse(0,0,p.w*d/2,p.h*d/2,0,0,6.283);px.fill();px.restore();} }

/* ================= 3D WORLD ================= */
const canvas=$('#world'); let R=null;
try{ R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}); }catch(e){ R=null; }
if(!R){ document.body.style.background='linear-gradient(180deg,#27489c,#4a0f1c 60%,#1c070c)'; }
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(50,1,.3,1600);
if(R){ R.setPixelRatio(Math.min(devicePixelRatio||1,1.75)); R.outputEncoding=THREE.sRGBEncoding; }
scene.fog=new THREE.FogExp2(0x9fbde6,.02);

const ctex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);} t.anisotropy=4; return t;};
const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
const L=(color,opt)=>new THREE.MeshLambertMaterial(Object.assign({color},opt||{}));
const box=(w,h,d,mat,x,y,z,parent)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);(parent||scene).add(m);return m;};

/* textures */
const noise=(g,w,h,base,amt,n)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=Math.floor(rnd()*amt);g.fillStyle=rnd()>.5?`rgba(255,255,255,${v/600})`:`rgba(0,0,0,${v/400})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3);}};
const granite=ctex(256,256,(g,w,h)=>noise(g,w,h,'#8d877c',60,5000),[2,2]);
const tiles=ctex(256,256,(g,w,h)=>{noise(g,w,h,'#b3a591',50,3500);g.strokeStyle='rgba(60,45,35,.55)';g.lineWidth=3;g.strokeRect(0,0,w,h);g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();},[110,110]);
const stripes=ctex(128,64,(g,w,h)=>{g.fillStyle='#f3ead8';g.fillRect(0,0,w,h);g.fillStyle='#a8281f';g.fillRect(0,0,w/2,h);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,h-8,w,8);},[1,1]);
const paint=bg=>ctex(512,256,(g,w,h)=>{const pal=['#e9638a','#3bb4a6','#f4c542','#4f7fd1','#f7f1df','#d9452b','#7cc36a','#f08a1c'];
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  [[0,26,'#d9452b'],[26,10,'#f4c542'],[h-30,30,'#2c8f86'],[h-40,10,'#f7f1df']].forEach(b=>{g.fillStyle=b[2];g.fillRect(0,b[0],w,b[1]);});
  for(let i=0;i<32;i++){g.fillStyle=pal[i%pal.length];g.beginPath();g.arc(i*16+8,13,6,0,6.3);g.fill();}
  for(let i=0;i<8;i++){const x=i*64+32;g.fillStyle='#1d3f5e';g.beginPath();g.moveTo(x-22,h-40);g.lineTo(x-22,95);g.arc(x,95,22,Math.PI,0);g.lineTo(x+22,h-40);g.fill();
    g.fillStyle=pal[Math.floor(rnd()*pal.length)];g.beginPath();g.ellipse(x,160,12,34,0,0,6.3);g.fill();g.fillStyle='#f3d2a8';g.beginPath();g.arc(x,112,10,0,6.3);g.fill();
    g.fillStyle='#f4c542';g.beginPath();g.moveTo(x-8,104);g.lineTo(x,86);g.lineTo(x+8,104);g.fill();
    g.fillStyle=pal[Math.floor(rnd()*pal.length)];g.fillRect(x-31,50,5,h-90);g.fillStyle=pal[(i+3)%pal.length];g.fillRect(x-29,44,58,7);}
  },[1,1]);
const glow=ctex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,214,130,.85)');r.addColorStop(.6,'rgba(255,140,40,.25)');r.addColorStop(1,'rgba(255,120,20,0)');g.fillStyle=r;g.fillRect(0,0,w,h);});
const flameTex=ctex(64,96,(g,w,h)=>{const r=g.createRadialGradient(32,64,2,32,56,40);r.addColorStop(0,'#fff');r.addColorStop(.3,'rgba(255,220,120,.95)');r.addColorStop(.7,'rgba(255,120,20,.35)');r.addColorStop(1,'rgba(255,90,0,0)');
  g.fillStyle=r;g.beginPath();g.moveTo(32,2);g.bezierCurveTo(60,50,56,92,32,94);g.bezierCurveTo(8,92,4,50,32,2);g.fill();});

/* sky */
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,24,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top;uniform vec3 hor;varying vec3 d;void main(){float h=pow(clamp(d.y*1.15+.04,0.,1.),.62);gl_FragColor=vec4(mix(hor,top,h),1.);}'}));
scene.add(sky);
const starG=new THREE.BufferGeometry(); {const p=[];for(let i=0;i<900;i++){const a=rnd()*6.283,e=Math.acos(rnd()*.95);p.push(Math.sin(e)*Math.cos(a)*800,Math.cos(e)*800+10,Math.sin(e)*Math.sin(a)*800);}starG.setAttribute('position',new THREE.Float32BufferAttribute(p,3));}
const stars=new THREE.Points(starG,new THREE.PointsMaterial({color:0xfff2d0,size:1.8,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false})); scene.add(stars);
const cloudTex=ctex(256,128,(g,w,h)=>{for(let i=0;i<22;i++){const x=40+rnd()*176,y=50+rnd()*40,r=18+rnd()*30,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h);}});
const cloudMat=new THREE.SpriteMaterial({map:cloudTex,transparent:true,fog:false,depthWrite:false,opacity:.95}); const clouds=new THREE.Group(); scene.add(clouds);
for(let i=0;i<26;i++){const s=new THREE.Sprite(cloudMat),near=i<10;const sc=near?50+rnd()*50:120+rnd()*160;s.scale.set(sc,sc*.5,1);
  if(near)s.position.set((rnd()-.5)*200,22+rnd()*30,(rnd()-.5)*90-10);else{const a=rnd()*6.283;s.position.set(Math.cos(a)*520,60+rnd()*150,Math.sin(a)*520-80);}clouds.add(s);}

/* lights */
const hemi=new THREE.HemisphereLight(0xdfe9ff,0x8a7460,.8); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1); sun.position.set(40,70,60); scene.add(sun);

/* ground */
const ground=new THREE.Mesh(new THREE.PlaneGeometry(900,900),L(0xffffff,{map:tiles})); ground.rotation.x=-Math.PI/2; ground.position.z=-120; scene.add(ground);

/* gopuram */
function buildGopuram(){ const G=new THREE.Group(), stone=L(0xffffff,{map:granite});
  box(9.5,7,12,stone,-7.25,3.5,0,G); box(9.5,7,12,stone,7.25,3.5,0,G); box(24,2.5,12,stone,0,8.25,0,G);
  box(25,.5,13,L(0xe8d9b0),0,9.75,0,G);
  const tex=[paint('#8fd0c8'),paint('#f2b8c6'),paint('#a9c8ee')], cream=L(0xf4e7c4); let y=10, w=23, d=11;
  for(let i=0;i<7;i++){const h=4.7-i*.28; const m=L(0xffffff,{map:tex[i%3]}); box(w,h,d,m,0,y+h/2,0,G); y+=h; box(w+.9,.45,d+.9,cream,0,y+.22,0,G); y+=.45; w-=2.25; d-=1.05;}
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(2.7,2.7,w+3,18),L(0xffffff,{map:tex[0]})); barrel.rotation.z=Math.PI/2; barrel.position.y=y+.4; G.add(barrel);
  const gold=new THREE.MeshPhongMaterial({color:0xe2b24a,emissive:0x5a3a08,shininess:80});
  for(let i=-2;i<=2;i++){const k=new THREE.Mesh(new THREE.ConeGeometry(.42,1.9,8),gold);k.position.set(i*1.5,y+3.9,0);G.add(k);const b=new THREE.Mesh(new THREE.SphereGeometry(.5,8,6),gold);b.position.set(i*1.5,y+3,0);G.add(b);}
  return G; }
const gop=buildGopuram(); scene.add(gop);
const gop2=buildGopuram(); gop2.position.set(0,0,-262); gop2.scale.setScalar(.9); scene.add(gop2);
/* walls */
const wallMat=n=>L(0xffffff,{map:(()=>{const t=stripes.clone();t.needsUpdate=true;t.repeat.set(n,1);return t})()});
box(60,7,2,wallMat(20),-42,3.5,0); box(60,7,2,wallMat(20),42,3.5,0);
box(2,7,270,wallMat(90),-31,3.5,-135); box(2,7,270,wallMat(90),31,3.5,-135);
box(64,.6,3,L(0xe8d9b0),-42,7.3,0); box(64,.6,3,L(0xe8d9b0),42,7.3,0);
/* doors */
const wood=L(0xffffff,{map:ctex(128,256,(g,w,h)=>{noise(g,w,h,'#5a2a16',70,2500);g.fillStyle='#d9a744';for(let y=24;y<h;y+=42)for(let x=22;x<w;x+=42){g.beginPath();g.arc(x,y,6,0,6.3);g.fill();}g.strokeStyle='#2c1208';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);})});
const doors=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*2.5,0,5.6);const m=box(2.5,7,.3,wood,-s*1.25,3.5,0,p);scene.add(p);return{p,s};});
/* kolam */
const kc=document.createElement('canvas'); kc.width=kc.height=512; const kg=kc.getContext('2d'); const kTex=new THREE.CanvasTexture(kc);
const kolam=new THREE.Mesh(new THREE.PlaneGeometry(10,10),new THREE.MeshBasicMaterial({map:kTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
kolam.rotation.x=-Math.PI/2; kolam.position.set(0,.04,12.5); scene.add(kolam);
const kPath=[]; { const C=256; const ring=(n,f)=>{for(let i=0;i<=n;i++){const a=i/n*6.2832,[x,y]=f(a);kPath.push([C+x,C+y,i===0]);}};
  ring(360,a=>{const r=178+42*Math.cos(8*a);return[r*Math.cos(a),r*Math.sin(a)]});
  ring(260,a=>{const r=112+48*Math.cos(4*a+Math.PI);return[r*Math.cos(a),r*Math.sin(a)]});
  ring(200,a=>{const r=54+24*Math.cos(8*a);return[r*Math.cos(a),r*Math.sin(a)]});
  ring(80,a=>[16*Math.cos(a),16*Math.sin(a)]); }
let kDrawn=-1, kTap=0;
function drawKolam(f){ f=clamp(f,0,1); if(Math.abs(f-kDrawn)<.004) return; kDrawn=f; kg.clearRect(0,0,512,512);
  kg.fillStyle='rgba(255,255,255,.9)'; for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(Math.abs(i)+Math.abs(j)>3)continue;kg.beginPath();kg.arc(256+i*64,256+j*64,4,0,6.3);kg.fill();}
  kg.strokeStyle='#fffdf6';kg.lineWidth=5;kg.lineCap=kg.lineJoin='round';kg.shadowColor='rgba(255,255,255,.6)';kg.shadowBlur=4;kg.beginPath();
  const n=Math.floor(kPath.length*f); for(let i=0;i<n;i++){const p=kPath[i]; if(p[2])kg.moveTo(p[0],p[1]);else kg.lineTo(p[0],p[1]);} kg.stroke(); kg.shadowBlur=0; kTex.needsUpdate=true; }

/* palms */
{ const trunkG=new THREE.CylinderGeometry(.3,.5,1,6), frondG=new THREE.ConeGeometry(.9,7,4), tm=L(0x7a5a3c), fm=L(0x2f6b2c);
  [[-17,14,15],[18,12,17],[-27,6,19],[28,7,14],[-38,-8,20],[39,-9,22],[-50,10,16],[52,4,18],[-22,-12,21],[23,-14,19],[-36,-70,18],[37,-90,20],[-37,-150,19],[36,-180,17],[-39,-215,21],[40,-230,18]].forEach(([x,z,h],i)=>{
    const P=new THREE.Group();P.position.set(x,0,z);const t=new THREE.Mesh(trunkG,tm);t.scale.y=h;t.position.y=h/2;P.add(t);
    for(let k=0;k<9;k++){const piv=new THREE.Group();piv.position.y=h;piv.rotation.y=k*.7+i;const f=new THREE.Mesh(frondG,fm);f.scale.z=.12;f.position.set(3.2,-.6-(k%3)*.5,0);f.rotation.z=-Math.PI/2-.35-(k%3)*.18;piv.add(f);P.add(piv);}
    P.rotation.z=(rnd()-.5)*.12;scene.add(P);}); }

/* hall */
const hallStone=L(0x9a9084,{map:granite}), dark=L(0x6b6259,{map:granite});
box(1,10,66,dark,-9.5,5,-39); box(1,10,66,dark,9.5,5,-39); box(20,1,66,dark,0,10.2,-39);
box(7,3,1,dark,-6,8.2,-72.4); box(7,3,1,dark,6,8.2,-72.4); box(20,2.2,1,dark,0,8.9,-72.4); box(6.5,7.2,1,dark,-6.25,3.6,-72.4); box(6.5,7.2,1,dark,6.25,3.6,-72.4);
const hallFloor=new THREE.Mesh(new THREE.PlaneGeometry(18,66),L(0x8a7f72,{map:(()=>{const t=tiles.clone();t.needsUpdate=true;t.repeat.set(3,11);return t})()})); hallFloor.rotation.x=-Math.PI/2; hallFloor.position.set(0,.03,-39); scene.add(hallFloor);
const pil=[]; for(let z=-11;z>=-69;z-=5.8){pil.push([-4.2,z,7.6],[4.2,z,7.6]);}
for(let z=-80;z>=-206;z-=6){pil.push([-25,z,5.4],[25,z,5.4]);}
[[-3,-196],[3,-196],[-3,-201],[3,-201]].forEach(p=>pil.push([p[0],p[1],6.2]));
{ const N=pil.length, M=new THREE.Matrix4(), q=new THREE.Quaternion(), s=new THREE.Vector3(), v=new THREE.Vector3();
  const base=new THREE.InstancedMesh(new THREE.BoxGeometry(1.5,1.2,1.5),hallStone,N), shaft=new THREE.InstancedMesh(new THREE.CylinderGeometry(.52,.6,1,8),hallStone,N), cap=new THREE.InstancedMesh(new THREE.BoxGeometry(2.3,.9,1.6),hallStone,N);
  pil.forEach(([x,z,h],i)=>{ M.compose(v.set(x,.6,z),q,s.set(1,1,1)); base.setMatrixAt(i,M); M.compose(v.set(x,1.2+(h-2.1)/2,z),q,s.set(1,h-2.1,1)); shaft.setMatrixAt(i,M); M.compose(v.set(x,h-.45,z),q,s.set(1,1,1)); cap.setMatrixAt(i,M); });
  scene.add(base,shaft,cap); }
for(let z=-11;z>=-69;z-=5.8) box(11,.7,1,dark,0,7.95,z);
box(52,.6,2,L(0xe8d9b0),0,5.7,-206.5); box(8,.5,7,dark,0,6.45,-198.5);
/* hall lamps and light shafts */
const hallLamps=[]; for(let z=-11;z>=-69;z-=5.8){hallLamps.push([-3.1,1.55,z],[3.1,1.55,z]);}
const hlG=new THREE.BufferGeometry(); hlG.setAttribute('position',new THREE.Float32BufferAttribute(hallLamps.flat(),3)); hlG.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(hallLamps.length*3),3));
const pointMat=sz=>new THREE.PointsMaterial({size:sz,map:glow,vertexColors:true,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false});
scene.add(new THREE.Points(hlG,pointMat(1.7)));
{ const bm=L(0x8a5a1c), bg=new THREE.CylinderGeometry(.07,.17,1.4,8); hallLamps.forEach(p=>{const m=new THREE.Mesh(bg,bm);m.position.set(p[0],.7,p[2]);scene.add(m);}); }
const hallLights=[-14,-30,-46,-62].map(z=>{const l=new THREE.PointLight(0xff9a3c,0,30,1.6);l.position.set(0,3.2,z);scene.add(l);return l;});
const shaftTex=ctex(8,128,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,230,170,.55)');q.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=q;g.fillRect(0,0,w,h);});
const shaftMat=new THREE.MeshBasicMaterial({map:shaftTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false,opacity:.5});
[-20,-34,-48,-58].forEach((z,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,11),shaftMat);m.position.set(i%2?2.2:-2.2,5,z);m.rotation.z=(i%2?-1:1)*.45;scene.add(m);});
/* palm leaf invitation */
box(3.4,1.5,1.5,L(0x2a140c),0,.75,-64); box(.5,.9,.5,L(0x2a140c),0,1.9,-64);
const leaf=box(4.4,.1,1.2,L(0xffffff,{map:ctex(512,128,(g,w,h)=>{noise(g,w,h,'#d8b16a',60,1800);g.strokeStyle='rgba(90,55,20,.35)';for(let y=10;y<h;y+=9){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+2);g.stroke();}
  g.fillStyle='#3a1c0c';g.beginPath();g.arc(40,64,7,0,6.3);g.arc(472,64,7,0,6.3);g.fill();g.font='italic 34px Georgia,serif';g.textAlign='center';g.fillText('With the blessings',256,56);g.fillText('of our elders',256,98);}),emissive:0x3a2408}),0,2.6,-64);
leaf.rotation.x=.75; const leafLight=new THREE.PointLight(0xffb866,0,14,1.5); leafLight.position.set(0,4.2,-61.5); scene.add(leafLight);

/* garland and photo frames */
const frames=[]; { const gz=-100, sag=x=>8.4-1.0*(1-(x*x)/(26*26));
  const pts=[];for(let x=-26;x<=26;x+=2)pts.push(new THREE.Vector3(x,sag(x),gz));
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.11,6),L(0xfaf6ea,{emissive:0x555048})));
  const mg=new THREE.InstancedMesh(new THREE.SphereGeometry(.2,7,5),L(0xf08a1c,{emissive:0x5a2a00}),35),M=new THREE.Matrix4();
  for(let i=0;i<35;i++){const x=-25.5+i*1.5;M.setPosition(x,sag(x)-.02,gz);mg.setMatrixAt(i,M);} scene.add(mg);
  const gold=new THREE.MeshPhongMaterial({color:0xd9a441,emissive:0x4a2c06,shininess:70}), str=L(0xe9d9b0);
  const loader=new THREE.TextureLoader();
  [-12,-6,0,6,12].forEach((x,i)=>{ const w=2.9; const h=w/PHOTOS[i].a, piv=new THREE.Group(); piv.position.set(x,sag(x),gz); const drop=.9;
    const tex=loader.load(PHOTOS[i].src); tex.encoding=THREE.sRGBEncoding; tex.anisotropy=8;
    box(w+.36,h+.36,.14,gold,0,-drop-h/2,0,piv); const ph=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,fog:false})); ph.position.set(0,-drop-h/2,.08); piv.add(ph);
    [-1,1].forEach(s=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,drop,4),str);c.position.set(s*w*.35,-drop/2,0);piv.add(c);});
    scene.add(piv); frames.push({piv,ph,kick:0}); });
  /* shrine photo */
  const tex=loader.load(PHOTOS[SHRINE].src); tex.encoding=THREE.sRGBEncoding; const w=3,h=w/PHOTOS[SHRINE].a;
  box(w+.5,h+.5,.2,gold,0,1.2+h/2+.6,-199); const sp=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,fog:false})); sp.position.set(0,1.2+h/2+.6,-198.88); scene.add(sp);
  box(9,1.2,8,dark,0,.6,-198.5); }
const shrineLight=new THREE.PointLight(0xffb060,0,26,1.4); shrineLight.position.set(0,5,-194); scene.add(shrineLight);

/* kuthuvilakku */
const lampG=new THREE.Group(); lampG.position.set(0,0,-125); scene.add(lampG);
{ const pr=[[0,0],[1.15,0],[1.2,.18],[.5,.4],[.24,.7],[.3,1.0],[.2,1.3],[.38,1.6],[.2,1.9],[.24,2.5],[.34,2.75],[1.05,3.05],[1.12,3.2],[.3,3.2],[.2,3.5],[.3,3.75],[.12,4.0],[0,4.4]].map(p=>new THREE.Vector2(p[0],p[1]));
  lampG.add(new THREE.Mesh(new THREE.LatheGeometry(pr,28),new THREE.MeshPhongMaterial({color:0xcf9a3a,emissive:0x3a2406,specular:0xffe7ae,shininess:70}))); }
const flameMat=new THREE.SpriteMaterial({map:flameTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false});
const wickFl=[0,1,2,3,4].map(i=>{const a=i/5*6.283+.3,s=new THREE.Sprite(flameMat);s.position.set(Math.cos(a)*1.02,3.5,Math.sin(a)*1.02);s.scale.set(.5,.8,1);s.visible=false;lampG.add(s);return s;});
const lampLight=new THREE.PointLight(0xffa244,0,34,1.5); lampLight.position.set(0,4.2,-125); scene.add(lampLight);

/* tank and the lamps */
const water=new THREE.Mesh(new THREE.PlaneGeometry(30,40),new THREE.MeshPhongMaterial({color:0x06101e,specular:0x8fa6d8,shininess:90})); water.rotation.x=-Math.PI/2; water.position.set(0,.06,-172); scene.add(water);
[[0,-151.5,32,1],[0,-192.5,32,1],[-15.5,-172,1,40],[15.5,-172,1,40]].forEach(r=>box(r[2],.5,r[3],dark,r[0],.25,r[1]));
const dl=[]; for(let z=-130;z>=-149;z-=1.6)for(let x=-14.4;x<=14.4;x+=1.6){if(Math.abs(x)<1.7)continue;dl.push([x,.12,z]);}
for(let x=-15.5;x<=15.5;x+=1)dl.push([x,.6,-151.5],[x,.6,-192.5]); for(let z=-191;z>=-153;z-=1)dl.push([-15.5,.6,z],[15.5,.6,z]);
for(let i=0;i<220;i++)dl.push([(rnd()-.5)*27,.14,-172+(rnd()-.5)*37]);
for(let i=0;i<9;i++)dl.push([-4+i,1.3,-195]);
const dlDist=dl.map(p=>Math.hypot(p[0],p[2]+130));
{ const m=new THREE.InstancedMesh(new THREE.ConeGeometry(.17,.12,6),L(0x8a4a22),dl.length),M=new THREE.Matrix4(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI,0,0)),v=new THREE.Vector3(),s=new THREE.Vector3(1,1,1);
  dl.forEach((p,i)=>{M.compose(v.set(p[0],p[1]-.06,p[2]),q,s);m.setMatrixAt(i,M);}); scene.add(m); }
const dlG=new THREE.BufferGeometry(); dlG.setAttribute('position',new THREE.Float32BufferAttribute(dl.map(p=>[p[0],p[1]+.16,p[2]]).flat(),3)); const dlCol=new Float32Array(dl.length*3); dlG.setAttribute('color',new THREE.Float32BufferAttribute(dlCol,3));
scene.add(new THREE.Points(dlG,pointMat(2.3)));
const tankLights=[[0,3,-140],[0,3,-172]].map(p=>{const l=new THREE.PointLight(0xff9a3c,0,60,1.3);l.position.set(...p);scene.add(l);return l;});

/* sky lanterns */
const NL=120, lan=[]; for(let i=0;i<NL;i++)lan.push({x:(rnd()-.5)*170,y:5+rnd()*130,z:120-rnd()*170,s:.7+rnd()*1.3,v:.5+rnd()*1.1,ph:rnd()*6.28});
const lanTex=ctex(32,64,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#c97a2c');q.addColorStop(.45,'#ffc56a');q.addColorStop(1,'#fff6d6');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='rgba(140,70,20,.25)';for(let x=0;x<w;x+=8)g.fillRect(x,0,1,h);});
const lanMesh=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,.62,1.7,10,1,false),new THREE.MeshBasicMaterial({map:lanTex,fog:false}),NL); scene.add(lanMesh);
const lanGlowG=new THREE.BufferGeometry(); const lanPos=new Float32Array(NL*3); lanGlowG.setAttribute('position',new THREE.BufferAttribute(lanPos,3));
scene.add(new THREE.Points(lanGlowG,new THREE.PointsMaterial({size:9,map:glow,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55,fog:false,color:0xffc070})));
lanGlowG.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,60,30),400); lanMesh.frustumCulled=false;

/* ---------- camera path ---------- */
const KF=[[0,[0,64,96],[0,80,0]],[1,[0,11,64],[0,22,0]],[1.5,[0,30,40],[0,31,0]],[2,[0,3.4,27],[0,5,0]],[2.55,[0,6.5,20],[0,0,11.5]],[3,[0,3.2,4],[0,3.4,-30]],
 [3.45,[0,3.4,-34],[0,3.4,-64]],[3.9,[0,3.4,-56.5],[0,2.5,-64]],[4.03,[0,5,-73],[-6,5.4,-100]],[4.14,[-8.5,4.3,-88],[-12,3.9,-100]],[4.32,[-4.2,4.3,-88],[-6,3.9,-100]],[4.5,[0,4.3,-88],[0,3.9,-100]],[4.68,[4.2,4.3,-88],[6,3.9,-100]],[4.86,[8.5,4.3,-88],[12,3.9,-100]],
 [5.05,[3,2.5,-103],[0,2.9,-125]],[5.6,[0,3.1,-116],[0,2.7,-125]],[6.1,[5.5,4.4,-118.5],[0,2.7,-127]],[6.9,[-5,5.4,-120],[0,2,-140]],[7.2,[0,7,-127],[0,.5,-160]],[7.6,[0,5.2,-150],[0,3.6,-198]],[8,[0,4.9,-180],[0,4.6,-198]]];
function spline(t,k,out){ t=clamp(t,KF[0][0],KF[KF.length-1][0]); let i=0; while(i<KF.length-2&&KF[i+1][0]<=t)i++;
  const p0=KF[Math.max(0,i-1)],p1=KF[i],p2=KF[i+1],p3=KF[Math.min(KF.length-1,i+2)],dt=p2[0]-p1[0],u=(t-p1[0])/dt,u2=u*u,u3=u2*u;
  const h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2;
  for(let a=0;a<3;a++){const m1=(p2[k][a]-p0[k][a])/Math.max(1e-4,p2[0]-p0[0])*dt,m2=(p3[k][a]-p1[k][a])/Math.max(1e-4,p3[0]-p1[0])*dt;out[a]=h00*p1[k][a]+h10*m1+h01*p2[k][a]+h11*m2;}
  return out; }
/* time of day */
const TOD=[{t:0,top:'#2b4fa6',hor:'#a8c3ea',sun:'#fff1dc',si:1.0,hi:.8,st:0,cl:.95},{t:1.6,top:'#2f6cc2',hor:'#cfe2f5',sun:'#ffffff',si:1.05,hi:.85,st:0,cl:.95},{t:4.75,top:'#2f6cc2',hor:'#d3e3f3',sun:'#fff6ea',si:1.05,hi:.85,st:0,cl:.95},
 {t:5.2,top:'#241c4c',hor:'#e0764a',sun:'#ff9a5a',si:.5,hi:.42,st:.35,cl:.5},{t:5.85,top:'#15143a',hor:'#8a4a52',sun:'#c98a7a',si:.3,hi:.3,st:.7,cl:.3},{t:6.3,top:'#04071a',hor:'#161c42',sun:'#6f86c9',si:.2,hi:.22,st:1,cl:.12},{t:9,top:'#04071a',hor:'#161c42',sun:'#6f86c9',si:.2,hi:.22,st:1,cl:.12}]
 .map(o=>Object.assign(o,{top:new THREE.Color(o.top),hor:new THREE.Color(o.hor),sun:new THREE.Color(o.sun)}));
const cA=new THREE.Color(), indoorFog=new THREE.Color('#1c0e08').convertSRGBToLinear();
function applyTime(t,zc){ let i=0; while(i<TOD.length-2&&TOD[i+1].t<=t)i++; const a=TOD[i],b=TOD[i+1],u=clamp((t-a.t)/(b.t-a.t),0,1);
  skyU.top.value.copy(a.top).lerp(b.top,u); skyU.hor.value.copy(a.hor).lerp(b.hor,u);
  const ind=sstep(3,-9,zc)*sstep(-77,-67,zc);
  sun.color.copy(a.sun).lerp(b.sun,u); sun.intensity=lerp(a.si,b.si,u)*(1-.9*ind); hemi.intensity=lerp(a.hi,b.hi,u)*(1-.72*ind);
  cA.copy(skyU.hor.value).convertSRGBToLinear().lerp(indoorFog,ind); scene.fog.color.copy(cA);
  scene.fog.density=lerp(lerp(.028,.0042,sstep(0,.9,t)),.016,ind)+ .004*sstep(6,6.6,t);
  stars.material.opacity=lerp(a.st,b.st,u); cloudMat.opacity=lerp(a.cl,b.cl,u); return ind; }

/* ---------- interaction ---------- */
let T=0; const ray=new THREE.Raycaster(), ndc=new THREE.Vector2();
addEventListener('click',e=>{ if(e.target.closest('button,a,dialog,.cards')) return;
  if(T>=2&&T<3) kTap=Math.min(1,Math.max(kTap,kDrawn)+.14);
  else if(T>=4&&T<5&&R){ ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1); ray.setFromCamera(ndc,cam); const hit=ray.intersectObjects(frames.map(f=>f.ph))[0]; if(hit){const i=frames.findIndex(f=>f.ph===hit.object);frames[i].kick=1;openG(i);} }
  else if(T>=5&&T<6) wickTaps=Math.min(5,litCount(T)+1);
  else if(T>=7) burst(e.clientX,e.clientY); });

/* ---------- frame loop ---------- */
const pos=[0,0,0], look=[0,0,0], cp=new THREE.Vector3(0,64,96), cl=new THREE.Vector3(0,80,0), tv=new THREE.Vector3(), M4=new THREE.Matrix4(), Q=new THREE.Quaternion(), S3=new THREE.Vector3();
let last=performance.now(), first=true, clock=0;
function resize(){ measure(); const w=innerWidth,h=innerHeight; if(R)R.setSize(w,h,false); cam.aspect=w/h; cam.fov=cam.aspect<.8?64:50; cam.updateProjectionMatrix();
  const d=Math.min(devicePixelRatio||1,2); pc.width=w*d; pc.height=h*d; }
addEventListener('resize',resize); resize();
forceT=parseFloat(new URLSearchParams(location.search).get('t')); /* preview aid: ?t=4.5 pins the journey at that chapter position */

function frame(now){ requestAnimationFrame(frame); const dt=Math.min(.05,(now-last)/1000); last=now; clock+=dt;
  T=chapterT(); updateDom(T); drawPetals(); if(!R) return;
  spline(T,1,pos); spline(T,2,look); pos[1]=Math.max(1.7,pos[1]);
  if(cam.aspect<.8){ const far=1+.22*sstep(.4,1,T)*(1-sstep(1.5,2,T)); pos[2]=pos[2]*far; }
  const k=(first||reduced)?1:1-Math.exp(-dt*4.2); first=false;
  cp.lerp(tv.set(pos[0],pos[1],pos[2]),k); cl.lerp(tv.set(look[0],look[1],look[2]),k);
  cam.position.copy(cp); cam.lookAt(cl); sky.position.copy(cp);
  const ind=applyTime(T,cp.z);
  /* lanterns */
  if(cp.z>-30){ for(let i=0;i<NL;i++){const l=lan[i]; if(!reduced){l.y+=l.v*dt; if(l.y>140)l.y=2;} const x=l.x+Math.sin(clock*.3+l.ph)*1.6;
      M4.compose(tv.set(x,l.y,l.z),Q,S3.set(l.s,l.s,l.s)); lanMesh.setMatrixAt(i,M4); lanPos[i*3]=x;lanPos[i*3+1]=l.y;lanPos[i*3+2]=l.z;} lanMesh.instanceMatrix.needsUpdate=true; lanGlowG.attributes.position.needsUpdate=true; }
  /* threshold */
  if(T>1.6&&T<3.4){ drawKolam(Math.max(sstep(2.02,2.75,T),kTap)); const a=sstep(2.5,2.95,T)*1.95; doors.forEach(d=>d.p.rotation.y=d.s*a); }
  /* hall lamps wake as the guest passes */
  if(cp.z<8&&cp.z>-82){ const c=hlG.attributes.color; for(let i=0;i<hallLamps.length;i++){const on=sstep(26,16,cp.z-hallLamps[i][2])* (0.85+.15*Math.sin(clock*9+i)); c.setXYZ(i,on,on*.72,on*.36);} c.needsUpdate=true;
    hallLights.forEach(l=>l.intensity=1.5*sstep(30,14,cp.z-l.position.z)); leafLight.intensity=2*sstep(-40,-52,cp.z); shaftMat.opacity=.5*ind; }
  else { hallLights.forEach(l=>l.intensity=0); leafLight.intensity=0; }
  /* frames */
  const cur=clamp(Math.floor((T-4.05)/.18),0,4); frames.forEach((f,i)=>{ f.kick*=.96; f.piv.rotation.z=reduced?0:Math.sin(clock*.9+i*2)*.025+Math.sin(clock*6)*.12*f.kick; const s=lerp(f.piv.scale.x,(T>4&&T<5&&i===cur)?1.07:1,.08); f.piv.scale.setScalar(s); });
  /* brass lamp */
  const lit=litCount(T); wickFl.forEach((s,i)=>{ s.visible=i<lit; const fl=1+.12*Math.sin(clock*11+i*1.7); s.scale.set(.5*fl,.85*fl,1); });
  lampLight.intensity=lit*.42*(1+.05*Math.sin(clock*13));
  /* the lamp wave */
  const rad=(T-6.95)/.6*82, c=dlG.attributes.color; let any=0;
  if(T>6.4){ for(let i=0;i<dl.length;i++){ const on=sstep(dlDist[i],dlDist[i]+5,rad)*(.8+.2*Math.sin(clock*8+i*1.3)); any=Math.max(any,on); dlCol[i*3]=on;dlCol[i*3+1]=on*.7;dlCol[i*3+2]=on*.32; } c.needsUpdate=true; }
  const wv=sstep(6.95,7.5,T); tankLights[0].intensity=1.4*wv; tankLights[1].intensity=1.6*sstep(7.3,7.8,T); shrineLight.intensity=2.2*sstep(7.35,7.8,T);
  R.render(scene,cam); }
requestAnimationFrame(frame);
