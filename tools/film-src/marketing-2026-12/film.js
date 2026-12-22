import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const W=1920,H=1080,V3=THREE.Vector3;
let sd=20261222;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
const rr=(a,b)=>a+(b-a)*R(), pick=a=>a[Math.floor(R()*a.length)];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const eo=x=>1-Math.pow(1-cl(x),4);
const back=x=>{x=cl(x);const c=1.5;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const mix=(a,b,k)=>a+(b-a)*k;
const col=h=>new THREE.Color(h);
const rn=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:false,preserveDrawingBuffer:true});
rn.setPixelRatio(1);rn.setSize(W,H,false);rn.toneMapping=THREE.NoToneMapping;rn.outputColorSpace=THREE.LinearSRGBColorSpace;
rn.shadowMap.enabled=true;rn.shadowMap.type=THREE.PCFSoftShadowMap;
const sc=new THREE.Scene();sc.fog=new THREE.Fog(0,30,75);
const cam=new THREE.PerspectiveCamera(32,W/H,.5,200);
const hemi=new THREE.HemisphereLight(0xffffff,0x888888,1);sc.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:1,far:110});sun.shadow.bias=-.0006;sun.shadow.normalBias=.07;sun.shadow.radius=5;
sc.add(sun,sun.target);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const lam=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
const mesh=(g,m,x=0,y=0,z=0,p=sc,cs=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cs;o.receiveShadow=true;p.add(o);return o};
const rbox=(w,h,d,r=.06)=>new RoundedBoxGeometry(w,h,d,3,r);
const P=5,RAD=25;
// ---- town layout
const plaza=new Set(['0,0','0,1','-2,2','2,2','-3,0','3,0','1,1']);
const lawn=new Set(['-2,3','2,3','-3,1','3,1','1,2','-1,3','0,2','-1,2']);
const B=[];
for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
  if(plaza.has(i+','+j))continue;
  const cx=i*P,cz=j*P;
  if(Math.hypot(cx,cz)>RAD-2.4)continue;
  const near=Math.hypot(i,j)<1.6, back_=j<0;
  const lw=lawn.has(i+','+j),park=lw||R()<.08&&!near;
  if(park){B.push({park:1,lw,x:cx,z:cz});continue}
  for(const a of[-1,1])for(const b of[-1,1]){
    if(R()<.06){B.push({tree:1,x:cx+a*.9,z:cz+b*.9});continue}
    let h=back_?rr(1.2,2.6)+(-j)*rr(.1,.75):rr(.7,1.5);
    if(back_&&R()<.13&&j<-1)h+=rr(1,2.6);
    B.push({x:cx+a*.92+rr(-.04,.04),z:cz+b*.92+rr(-.04,.04),w:rr(1.35,1.66),d:rr(1.35,1.66),h,gable:h<1.9&&R()<.62,c:pick(['#efe3cd','#e6d3b5','#d9bd98','#c9a27c','#f3eadb','#b9826a','#a9b4c4','#8fa0b8','#d8cfc0','#e9dcc6']),rc:pick(['#8a4b38','#6d3f30','#4d5d78','#7a5a44','#3f4c63','#a2674a'])});
  }
}
// ground
const gT=cv(4096,4096,(g,w,h)=>{const S=w/(RAD*2),X=x=>(x+RAD)*S;
  g.fillStyle='#8d8a86';g.fillRect(0,0,w,h);
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){const x=X(i*P-1.92),y=X(j*P-1.92),s=3.84*S;
    g.fillStyle='#d8ccb7';g.beginPath();g.roundRect(x,y,s,s,.28*S);g.fill();
    g.fillStyle='#cbbda5';g.beginPath();g.roundRect(x+.1*S,y+.1*S,s-.2*S,s-.2*S,.2*S);g.fill();
    if((i==0&&j==1)){g.fillStyle='#8fa27a';g.beginPath();g.roundRect(x+.25*S,y+.25*S,s-.5*S,s-.5*S,.5*S);g.fill();
      g.strokeStyle='#e0d4bd';g.lineWidth=.42*S;g.beginPath();g.moveTo(X(-1.9),X(5));g.lineTo(X(1.9),X(5));g.moveTo(X(0),X(3.1));g.lineTo(X(0),X(6.9));g.stroke();g.fillStyle='#e0d4bd';g.beginPath();g.arc(X(0),X(5),.7*S,0,7);g.fill()}}
  g.strokeStyle='rgba(245,240,228,.75)';g.lineWidth=.045*S;g.setLineDash([.38*S,.34*S]);
  for(let i=-6;i<=5;i++){const q=X(i*P+2.5);g.beginPath();g.moveTo(q,0);g.lineTo(q,h);g.moveTo(0,q);g.lineTo(w,q);g.stroke()}
  g.setLineDash([]);
  // clear junctions + crosswalks
  for(let i=-6;i<=5;i++)for(let j=-6;j<=5;j++){const x=X(i*P+2.5),y=X(j*P+2.5);g.fillStyle='#8d8a86';g.fillRect(x-.62*S,y-.62*S,1.24*S,1.24*S);
    g.fillStyle='rgba(245,240,228,.8)';for(let k=-2;k<=2;k++){g.fillRect(x+k*.2*S-.05*S,y-.95*S,.1*S,.28*S);g.fillRect(x+k*.2*S-.05*S,y+.67*S,.1*S,.28*S);g.fillRect(x-.95*S,y+k*.2*S-.05*S,.28*S,.1*S);g.fillRect(x+.67*S,y+k*.2*S-.05*S,.28*S,.1*S)}}
  for(const b of B)if(b.park){g.fillStyle='#8fa27a';g.beginPath();g.roundRect(X(b.x-1.6),X(b.z-1.6),3.2*S,3.2*S,.5*S);g.fill()}
  // contact shade
  g.filter=`blur(${.16*S}px)`;g.fillStyle='rgba(40,28,20,.55)';
  for(const b of B)if(b.w)g.fillRect(X(b.x-b.w/2-.06),X(b.z-b.d/2-.06),(b.w+.12)*S,(b.d+.12)*S);
  g.fillRect(X(-1.35),X(-1.15),2.7*S,2.2*S);g.filter='none';
});
const gd=mesh(new THREE.CircleGeometry(RAD,128).rotateX(-Math.PI/2),lam('#fff',{map:gT}),0,0,0,sc,false);
{const uv=gd.geometry.attributes.uv,ps=gd.geometry.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(ps.getX(i)+RAD)/(2*RAD),1-(ps.getZ(i)+RAD)/(2*RAD))}
mesh(new THREE.CylinderGeometry(RAD+.25,RAD-.2,1.3,128,1),lam('#b48c63'),0,-.67,0,sc,false);
mesh(new THREE.CylinderGeometry(RAD+.3,RAD+.3,.14,128,1),lam('#d3b187'),0,-.09,0,sc,false);
const table=mesh(new THREE.CircleGeometry(160,64).rotateX(-Math.PI/2),lam('#fff'),0,-1.33,0,sc,false);
// buildings merged; window atlas in cells
const N=32,litA=[];for(let i=0;i<N*N;i++)litA.push(R());
const winT=(em)=>{const t=cv(2048,2048,(g,w)=>{const c=w/N;g.fillStyle=em?'#000':'#fff';g.fillRect(0,0,w,w);
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const l=litA[i*N+j],x=i*c+c*.27,y=j*c+c*.22,ww=c*.46,hh=c*.52;
   if(em){if(l<.42){g.fillStyle=l<.1?'#fff0cf':l<.3?'#ffca7d':'#e9984c';g.fillRect(x,y,ww,hh);g.fillStyle='rgba(60,25,5,.5)';g.fillRect(x+ww*.47,y,ww*.06,hh);if(l>.25)g.fillRect(x,y,ww,hh*.35)}}
   else{g.fillStyle='rgba(70,52,40,.35)';g.fillRect(x-3,y-3,ww+6,hh+6);g.fillStyle='#5d6b80';g.fillRect(x,y,ww,hh);g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(x,y);g.lineTo(x+ww*.6,y);g.lineTo(x,y+hh*.6);g.fill();g.fillStyle='rgba(255,250,240,.9)';g.fillRect(x+ww*.47,y,ww*.06,hh);g.fillRect(x-4,y+hh,ww+8,4)}}});
  t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const winMat=lam('#fff',{map:winT(0),emissive:'#fff',emissiveMap:winT(1),vertexColors:true});
const roofMat=lam('#fff',{vertexColors:true});
const wg=[],rg=[];
const paint=(g,c,lo=1)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),k=col(c);g.computeBoundingBox();const y0=g.boundingBox.min.y,y1=g.boundingBox.max.y;
  for(let i=0;i<n;i++){const f=mix(lo,1,cl((g.attributes.position.getY(i)-y0)/(y1-y0+1e-6)));a[i*3]=k.r*f;a[i*3+1]=k.g*f;a[i*3+2]=k.b*f}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
for(const b of B){if(!b.w)continue;
  const g=new THREE.BoxGeometry(b.w,b.h,b.d,1,3,1).toNonIndexed();const uv=g.attributes.uv,nm=g.attributes.normal;
  const cu=.42,nx=Math.max(2,Math.round(b.w/cu)),nz=Math.max(2,Math.round(b.d/cu)),ny=Math.max(1,Math.round(b.h/.5)),ox=Math.floor(rr(0,N)),oy=Math.floor(rr(0,N));
  for(let i=0;i<uv.count;i++){if(Math.abs(nm.getY(i))>.5)uv.setXY(i,.002,.002);else{const n=Math.abs(nm.getX(i))>.5?nz:nx,o=(nm.getX(i)>.5?7:nm.getX(i)<-.5?13:nm.getZ(i)>.5?0:21);uv.setXY(i,(uv.getX(i)*n+ox+o)/N,(uv.getY(i)*ny+oy)/N)}}
  g.translate(b.x,b.h/2,b.z);wg.push(paint(g,b.c,.72));
  const add=(q)=>{q=q.index?q.toNonIndexed():q;rg.push(q)};
  if(b.gable){const rh=rr(.42,.66),o=.1,sh=new THREE.Shape([new THREE.Vector2(-b.w/2-o,0),new THREE.Vector2(b.w/2+o,0),new THREE.Vector2(0,rh)]);
    const q=new THREE.ExtrudeGeometry(sh,{depth:b.d+2*o,bevelEnabled:false});q.translate(0,0,-b.d/2-o);if(b.turn=R()<.5){q.rotateY(Math.PI/2);q.scale(b.w/b.d,1,b.d/b.w)}q.translate(b.x,b.h,b.z);add(paint(q,b.rc,.85));
    const ch=new THREE.BoxGeometry(.16,.4,.16);ch.translate(b.x+.3,b.h+rh*.75,b.z+.25);add(paint(ch,'#a88a72'))}
  else{const e=.07;for(const[x,z,w,d]of[[0,b.d/2-e/2,b.w,e],[0,-b.d/2+e/2,b.w,e],[b.w/2-e/2,0,e,b.d],[-b.w/2+e/2,0,e,b.d]]){const q=new THREE.BoxGeometry(w,.14,d);q.translate(b.x+x,b.h+.07,b.z+z);add(paint(q,b.c))}
    const q=new THREE.BoxGeometry(rr(.3,.6),rr(.18,.34),rr(.3,.5));q.translate(b.x+rr(-.3,.3),b.h+.14,b.z+rr(-.3,.3));add(paint(q,'#b9b2a6'));
    if(R()<.4){const t=new THREE.CylinderGeometry(.17,.17,.3,16);t.translate(b.x+.35,b.h+.2,b.z-.35);add(paint(t,'#cfd3d8'))}}
}
for(const g of[...wg,...rg])for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);
mesh(mergeGeometries(wg),winMat);mesh(mergeGeometries(rg),roofMat);
// trees
const tr=[];const tree=(x,z,s)=>{tr.push([x,z,s])};
for(const b of B){if(b.tree)tree(b.x,b.z,1);if(b.lw&&(b.x==0||b.x==-5&&b.z==10)){}else if(b.lw)for(const[a,c]of[[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]])tree(b.x+a,b.z+c,.6);else if(b.park)for(let k=0;k<7;k++)tree(b.x+rr(-1.3,1.3),b.z+rr(-1.3,1.3),rr(.7,1.15))}
for(const[x,z]of[[-1.4,3.6],[1.4,3.6],[-1.4,6.4],[1.4,6.4]])tree(x,z,.62);
{const g=[];for(const[x,z,s]of tr){const t=new THREE.CylinderGeometry(.05*s,.07*s,.5*s,8).toNonIndexed();t.translate(x,.25*s,z);g.push(paint(t,'#7a5a40'));
  for(const[dx,dy,dz,r]of[[0,.78,0,.36],[.17,.66,.1,.25],[-.17,.68,-.08,.26],[.03,1.02,-.02,.24]]){const q=new THREE.IcosahedronGeometry(r*s,3);q.translate(x+dx*s,dy*s,z+dz*s);g.push(paint(q,pick(['#7f9a69','#8ea873','#6f8c62']),.7))}}
 for(const q of g)for(const k of Object.keys(q.attributes))if(!['position','normal','color'].includes(k))q.deleteAttribute(k);
 mesh(mergeGeometries(g),roofMat)}
// street lamps
const lampG=[],lampP=[];for(let i=-5;i<=4;i++)for(let j=-5;j<=4;j++){const x=i*P+2.5+.72,z=j*P+2.5+.72;if(Math.hypot(x,z)>RAD-1)continue;const q=new THREE.CylinderGeometry(.018,.026,.75,6).toNonIndexed();q.translate(x,.375,z);lampG.push(paint(q,'#4a4038'));lampP.push([x,z])}
mesh(mergeGeometries(lampG),roofMat);
const lampM=new THREE.MeshBasicMaterial({color:'#fff'});const lampI=new THREE.InstancedMesh(new THREE.SphereGeometry(.055,10,8),lampM,lampP.length);lampP.forEach(([x,z],i)=>lampI.setMatrixAt(i,new THREE.Matrix4().setPosition(x,.79,z)));sc.add(lampI);
const glowT=cv(256,256,(g,w)=>{const r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.42)');r.addColorStop(.6,'rgba(255,255,255,.09)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});
const poolM=new THREE.MeshBasicMaterial({map:glowT,color:'#ffb45e',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
const poolI=new THREE.InstancedMesh(new THREE.PlaneGeometry(2.5,2.5).rotateX(-Math.PI/2),poolM,lampP.length);lampP.forEach(([x,z],i)=>poolI.setMatrixAt(i,new THREE.Matrix4().setPosition(x,.03,z)));sc.add(poolI);
// ---- hero shop
const shop=new THREE.Group();sc.add(shop);
mesh(rbox(2.7,.12,2.5),lam('#d9cbb3'),0,.06,.1,shop);
const wallM=lam('#f4e9d6');
mesh(rbox(2.4,1.25,1.7,.05),lam('#f4e9d6'),0,1.75,-.12,shop);           // upper floor
mesh(rbox(2.4,1.1,1.45,.03),lam('#ead9bd'),0,.6,-.25,shop);             // ground body
for(const x of[-1.14,-.02,1.14])mesh(rbox(.12,1.1,.26,.02),lam('#8a5a3a'),x,.62,.58,shop);
mesh(rbox(2.4,.16,.3,.02),lam('#8a5a3a'),0,1.1,.58,shop);
const roof=new THREE.Shape([new THREE.Vector2(-1.42,0),new THREE.Vector2(1.42,0),new THREE.Vector2(0,.82)]);
const rfg=new THREE.ExtrudeGeometry(roof,{depth:2.0,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});rfg.translate(0,0,-1.15);mesh(rfg,lam('#234ea2'),0,2.38,0,shop);
mesh(rbox(.24,.6,.24,.02),lam('#c08a66'),.75,2.95,-.5,shop);
const glassM=new THREE.MeshBasicMaterial({map:cv(512,512,(g,w)=>{const r=g.createLinearGradient(0,0,0,w);r.addColorStop(0,'#fff1cf');r.addColorStop(.6,'#ffcf86');r.addColorStop(1,'#d98f45');g.fillStyle=r;g.fillRect(0,0,w,w);
  g.fillStyle='rgba(120,66,26,.75)';g.fillRect(0,330,w,12);g.fillRect(0,180,w,10);
  for(let i=0;i<9;i++){g.fillStyle=['#a85a36','#8a5a3a','#5a7a9a','#c98a4a','#7a8f62'][i%5];g.globalAlpha=.75;g.beginPath();g.roundRect(24+i*54,180-34-(i*37%22),30,34+(i*37%22),6);g.fill();g.beginPath();g.roundRect(30+i*54,330-46-(i*53%30),34,46+(i*53%30),8);g.fill()}g.globalAlpha=1;
  g.fillStyle='rgba(80,40,14,.6)';g.beginPath();g.roundRect(60,400,390,112,8);g.fill()})});
const doorM=glassM.clone();
mesh(new THREE.PlaneGeometry(1.0,.9),glassM,-.58,.58,.5,shop,false);
mesh(new THREE.PlaneGeometry(.62,.92),doorM,.56,.58,.5,shop,false);
mesh(rbox(1.04,.07,.1,.01),lam('#8a5a3a'),-.58,.15,.55,shop);
for(const x of[.22,.9])mesh(rbox(.06,.95,.08,.01),lam('#8a5a3a'),x,.6,.54,shop);
mesh(new THREE.SphereGeometry(.03,12,8),lam('#e7c27a'),.78,.55,.58,shop);
// awning (striped)
{const n=10,wA=2.5;for(let i=0;i<n;i++){const q=new THREE.CylinderGeometry(.62,.62,wA/n,20,1,false,0,Math.PI/2);q.rotateZ(Math.PI/2);const m=mesh(q,lam(i%2?'#fdf8f0':'#234ea2',{side:THREE.DoubleSide}),-wA/2+wA/n*(i+.5),.92,.62,shop);m.scale.y=.62;m.rotation.x=0}}
// upper windows
const uw=glassM.clone();for(const x of[-.65,.65]){mesh(rbox(.66,.72,.06,.02),lam('#8a5a3a'),x,1.82,.74,shop);mesh(new THREE.PlaneGeometry(.54,.6),uw,x,1.82,.775,shop,false);mesh(rbox(.03,.6,.02,.005),lam('#8a5a3a'),x,1.82,.785,shop);
  mesh(rbox(.72,.14,.2,.03),lam('#a86a48'),x,1.4,.82,shop);for(let k=0;k<5;k++)mesh(new THREE.IcosahedronGeometry(.075,2),lam(pick(['#7f9a69','#c86a58','#e6b566'])),x-.27+k*.135,1.5,.84,shop)}
for(const x of[-1.1,1.18]){mesh(new THREE.CylinderGeometry(.13,.1,.22,20),lam('#a86a48'),x,.23,1.0,shop);mesh(new THREE.IcosahedronGeometry(.2,3),lam('#7f9a69'),x,.48,1.0,shop)}
// A-board
{const a=new THREE.Group();a.position.set(1.55,.12,1.45);a.rotation.y=-.35;shop.add(a);const t=cv(256,340,(g,w,h)=>{g.fillStyle='#33261c';g.fillRect(0,0,w,h);g.fillStyle='#fdf8f0';g.font='600 64px "Playfair Display"';g.textAlign='center';g.fillText('OPEN',w/2,130);g.fillStyle='#c9a06a';g.fillRect(50,165,156,5);g.fillRect(60,205,136,8);g.fillRect(74,240,108,8)});
 for(const s of[1,-1]){const q=mesh(new THREE.BoxGeometry(.42,.56,.03),[0,1,2,3,4,5].map(i=>i==4?lam('#fff',{map:t}):lam('#8a5a3a')),0,.27,s*.09,a);q.rotation.x=-s*.3;if(s<0)q.rotation.y=Math.PI}}
const shopL=new THREE.PointLight('#ffb765',0,9,1.6);shopL.position.set(0,.9,1.5);sc.add(shopL);
const shopPool=mesh(new THREE.PlaneGeometry(6.5,5).rotateX(-Math.PI/2),poolM.clone(),0,.135,2.0,sc,false);shopPool.receiveShadow=false;
const spr=(c,s,x,y,z)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.scale.setScalar(s);m.position.set(x,y,z);sc.add(m);return m};
const halo=spr('#ffb765',7,0,1.3,.9);
// ---- gates
const gates=[];const gate=(x,z)=>{const g=new THREE.Group();g.position.set(x,0,z);sc.add(g);
  mesh(new THREE.CylinderGeometry(1.45,1.55,.14,64),lam('#fdf8f0'),0,.07,0,g);mesh(new THREE.TorusGeometry(1.47,.035,10,80).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#5f8df0'}),0,.15,0,g,false);
  const b=new THREE.Group();g.add(b);gates.push({g,b,x,z});return b};
const BLUE='#2b5cc0';
{ // 1 map pin over folded map
 const b=gate(-15,0);const t=cv(1024,768,(g,w,h)=>{g.fillStyle='#eef0e4';g.fillRect(0,0,w,h);g.fillStyle='#cfe0c0';g.fillRect(60,70,230,190);g.fillRect(700,480,260,200);g.fillStyle='#a9c9e6';g.beginPath();g.moveTo(0,560);g.bezierCurveTo(260,470,380,740,640,650);g.lineTo(700,768);g.lineTo(0,768);g.fill();g.strokeStyle='#fff';g.lineWidth=34;for(const[a,c,d,e]of[[0,330,1024,290],[350,0,390,768],[660,0,640,768],[0,120,1024,60],[390,520,1024,430]]){g.beginPath();g.moveTo(a,c);g.lineTo(d,e);g.stroke()}g.strokeStyle='#f4cf7d';g.lineWidth=26;g.beginPath();g.moveTo(0,330);g.lineTo(1024,290);g.stroke();
   g.fillStyle='#ddd3c1';for(let i=0;i<14;i++){g.fillRect(420+(i%3)*72,90+Math.floor(i/3)*36,48,24)}});
 {const q=new THREE.PlaneGeometry(3,2,4,1).toNonIndexed();q.rotateX(-Math.PI/2);const p=q.attributes.position;for(let k=0;k<p.count;k++){const c=Math.round((p.getX(k)+1.5)/.75);p.setY(k,c%2?.3:.06)}q.computeVertexNormals();const m=mesh(q,lam('#fff',{map:t,side:THREE.DoubleSide}),0,.03,0,b);m.rotation.y=.12}
 const pin=new THREE.Group();b.add(pin);b.userData.pin=pin;const pts=[];for(let k=0;k<=40;k++){const a=k/40;const y=a*2.0;let r;const R0=.68,cy=1.32+0;const yy=y;if(yy<.92)r=Math.pow(yy/.92,.92)*.55;else r=Math.sqrt(Math.max(0,R0*R0-(yy-1.32)*(yy-1.32)));pts.push(new THREE.Vector2(Math.max(r,.001),yy))}
 mesh(new THREE.LatheGeometry(pts,64),lam('#d9503f',{emissive:'#d9503f',emissiveIntensity:.18}),0,0,0,pin);
 for(const s of[1,-1]){const d=mesh(new THREE.CylinderGeometry(.3,.3,.06,40).rotateX(Math.PI/2),lam('#fff',{emissive:'#fff',emissiveIntensity:.3}),0,1.32,s*.66,pin)}
}
{ // 2 search bar
 const b=gate(-10,10);const c=document.createElement('canvas');c.width=1536;c.height=320;const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;b.userData={c,tx};
 const bar=new THREE.Group();b.add(bar);b.userData.bar=bar;bar.position.y=2.0;
 mesh(new RoundedBoxGeometry(3.9,.86,.34,6,.17),lam('#fffdf8',{emissive:'#fffdf8',emissiveIntensity:.12}),0,0,0,bar);
 mesh(new THREE.PlaneGeometry(3.66,.7625),new THREE.MeshBasicMaterial({map:tx,transparent:true}),0,0,.176,bar,false);
 const mg=new THREE.Group();bar.add(mg);mg.position.set(1.62,-.62,.45);mg.rotation.z=.0;b.userData.mg=mg;mesh(new THREE.TorusGeometry(.4,.085,18,60),lam(BLUE,{emissive:BLUE,emissiveIntensity:.3}),0,0,0,mg);mesh(new THREE.CircleGeometry(.38,40),new THREE.MeshBasicMaterial({color:'#bcd4ff',transparent:true,opacity:.28}),0,0,0,mg,false);const hd=mesh(new THREE.CapsuleGeometry(.09,.5,8,16),lam(BLUE,{emissive:BLUE,emissiveIntensity:.3}),.5,-.5,0,mg);hd.rotation.z=Math.PI/4;
 b.userData.cards=[];for(let i=0;i<3;i++){const t=cv(768,190,(g,w,h)=>{g.fillStyle='#fffdf8';g.fillRect(0,0,w,h);g.fillStyle=i?'#cfc7ba':BLUE;g.beginPath();g.roundRect(40,38,i?400:470,32,16);g.fill();g.fillStyle='#e3dccf';g.beginPath();g.roundRect(40,96,660,20,10);g.fill();g.beginPath();g.roundRect(40,134,520,20,10);g.fill()});const m=mesh(rbox(2.7,.62,.1,.05),lam('#fffdf8'),-.3,1.42-i*.0,0,b);mesh(new THREE.PlaneGeometry(2.6,.55),lam('#fff',{map:t}),0,0,.052,m,false);b.userData.cards.push(m)}
}
const bubble=(w,h,right,c,draw,cw,chh)=>{const s=new THREE.Shape(),r=.26;const x0=-w/2,y0=-h/2,x1=w/2,y1=h/2;s.moveTo(x0+r,y0);if(!right){s.lineTo(x0+.35,y0);s.lineTo(x0+.12,y0-.3);s.lineTo(x0+.75,y0)}else{s.lineTo(x1-.75,y0);s.lineTo(x1-.12,y0-.3);s.lineTo(x1-.35,y0)}s.lineTo(x1-r,y0);s.quadraticCurveTo(x1,y0,x1,y0+r);s.lineTo(x1,y1-r);s.quadraticCurveTo(x1,y1,x1-r,y1);s.lineTo(x0+r,y1);s.quadraticCurveTo(x0,y1,x0,y1-r);s.lineTo(x0,y0+r);s.quadraticCurveTo(x0,y0,x0+r,y0);
 const g=new THREE.Group();const m=mesh(new THREE.ExtrudeGeometry(s,{depth:.22,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:4,curveSegments:12}),lam(c,{emissive:c,emissiveIntensity:.14}),0,0,-.11,g);mesh(new THREE.PlaneGeometry(w*.94,h*.9),new THREE.MeshBasicMaterial({map:cv(cw,chh,draw),transparent:true}),0,0,.156,g,false);return g};
{ // 3 AI chat
 const b=gate(10,10);const f=(lines,c)=>(g,w,h)=>{g.fillStyle=c;g.font='700 88px "Zen Kaku Gothic New"';g.textBaseline='middle';lines.forEach((l,i)=>g.fillText(l,46,h/2+(i-(lines.length-1)/2)*120))};
 const q=bubble(3.1,1.05,true,BLUE,f(['近くで、おすすめの','お店はある？'],'#fff'),1000,324);q.position.set(.3,2.72,0);
 const a=bubble(3.1,1.05,false,'#fffdf8',f(['こちらのお店は','いかがでしょう。'],'#2d1a08'),1000,324);a.position.set(-.3,1.18,.2);b.add(q,a);b.userData={q,a};
}
{ // 4 phone
 const b=gate(15,0);const ph=new THREE.Group();b.add(ph);ph.position.y=2.05;
 mesh(new RoundedBoxGeometry(1.75,3.4,.2,6,.1),lam('#2a2430'),0,0,0,ph);
 const c=document.createElement('canvas');c.width=540;c.height=1080;const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;mesh(new THREE.PlaneGeometry(1.58,3.16),new THREE.MeshBasicMaterial({map:tx}),0,0,.104,ph,false);
 const hs=new THREE.Shape();hs.moveTo(0,-.32);hs.bezierCurveTo(-.55,.05,-.34,.42,0,.16);hs.bezierCurveTo(.34,.42,.55,.05,0,-.32);const hg=new THREE.ExtrudeGeometry(hs,{depth:.12,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3});const hearts=[];for(let i=0;i<9;i++){const m=mesh(hg,lam(i%3==1?'#f0b24e':'#e0564a',{emissive:'#e0564a',emissiveIntensity:.25}),0,0,0,b);hearts.push(m)}
 b.userData={ph,c,tx,hearts};
}
// ---- paths
const S0=[-.12,1.35];
const lines=[[[-15,1.4],[-15,2.75],[-.55,2.75],[-.55,1.25]],
 [[-10,8.6],[-10,7.5],[-2.5,7.5],[-2.5,2.45],[-.3,2.45],[-.3,1.25]],
 [[10,8.6],[10,7.5],[2.5,7.5],[2.5,2.45],[.3,2.45],[.3,1.25]],
 [[15,1.4],[15,2.75],[.55,2.75],[.55,1.25]]];
const mkCurve=pts=>{const cp=new THREE.CurvePath(),v=pts.map(p=>new V3(p[0],0,p[1])),r=.55;let cur=v[0];for(let i=1;i<v.length;i++){if(i<v.length-1){const a=v[i].clone().sub(v[i-1]).normalize(),c=v[i+1].clone().sub(v[i]).normalize(),rq=Math.min(r,v[i].distanceTo(v[i+1])/2.2,v[i].distanceTo(cur)/1.1);const p1=v[i].clone().addScaledVector(a,-rq),p2=v[i].clone().addScaledVector(c,rq);cp.add(new THREE.LineCurve3(cur,p1));cp.add(new THREE.QuadraticBezierCurve3(p1,v[i],p2));cur=p2}else cp.add(new THREE.LineCurve3(cur,v[i]))}return cp};
const paths=lines.map(l=>{const c=mkCurve(l),L=c.getLength(),n=400,pos=[],uv=[],ix=[];const pt=c.getSpacedPoints(n);for(let i=0;i<=n;i++){const a=pt[Math.max(0,i-1)],b=pt[Math.min(n,i+1)],d=b.clone().sub(a).normalize(),nx=-d.z,nz=d.x,w=.3;pos.push(pt[i].x+nx*w,.045+(pt[i].z<1.95&&Math.abs(pt[i].x)<1?.1:0),pt[i].z+nz*w,pt[i].x-nx*w,.045+(pt[i].z<1.95&&Math.abs(pt[i].x)<1?.1:0),pt[i].z-nz*w);uv.push(0,i/n*L,1,i/n*L);if(i<n)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{p:{value:0},t:{value:0},L:{value:L},c1:{value:col('#3f7bff')},k:{value:1},a:{value:1},o:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform float p,t,L,k,a,o;uniform vec3 c1;void main(){vec3 c1=mix(c1,vec3(.95,.44,.05),smoothstep(L-o*(L+2.),L-o*(L+2.)+1.2,u.y)*step(.001,o));float h=p*L;if(u.y>h)discard;float x=abs(u.x-.5)*2.;float core=smoothstep(.62,.5,x);float gl=pow(1.-x,2.);float f=fract((u.y-t*1.6)/.9);float ch=smoothstep(.0,.05,f-abs(u.x-.5)*.55)*smoothstep(.42,.36,f-abs(u.x-.5)*.55);float head=smoothstep(2.2,0.,h-u.y)*step(p,.999);vec3 c=c1*(core*.85+gl*.35)*k+vec3(1.,.96,.88)*ch*core*.7*mix(.7,1.,k)+vec3(1.)*head*core*1.6*k;gl_FragColor=vec4(c,a*clamp(core*.95+gl*.4,0.,1.));}`});
 const o=new THREE.Mesh(g,m);o.renderOrder=2;sc.add(o);return{c,L,m,o}});
// ---- people
const body=new THREE.LatheGeometry([[.001,0],[.105,0],[.115,.03],[.075,.17],[.05,.27],[.001,.29]].map(a=>new THREE.Vector2(...a)),18),head=new THREE.SphereGeometry(.068,16,12);
const NP=420,pc=['#e9dcc6','#d9503f','#e6a94e','#5f86c9','#7f9a69','#b9826a','#f4ead8','#8a6fae'];
const bI=new THREE.InstancedMesh(body,lam('#fff'),NP),hI=new THREE.InstancedMesh(head,lam('#f2d3b2'),NP);for(const m of[bI,hI]){m.castShadow=true;m.frustumCulled=false;sc.add(m)}
const pcc=pc.map(col);for(let i=0;i<NP;i++)bI.setColorAt(i,pcc[0]);
const wand=[];for(let i=0;i<170;i++){const v=R()<.5,k=Math.floor(rr(-5,5)),q=k*P+2.5+pick([-1,1])*rr(.62,.8),s=rr(-20,20),sp=rr(.35,.6)*pick([-1,1]);if(Math.abs(q)<20)wand.push({v,q,s,sp})}
const front=[];for(let i=0;i<9;i++)front.push({s:-9+i*2.1+rr(-.4,.4),sp:(i%2?1:-1)*rr(.55,.75),z:i%2?2.15:2.95});
const phoneG=new THREE.InstancedMesh(new THREE.BoxGeometry(.045,.07,.012),new THREE.MeshBasicMaterial({color:'#bfe0ff'}),NP);phoneG.frustumCulled=false;sc.add(phoneG);
// ---- number bars
const bars=new THREE.Group();sc.add(bars);bars.position.set(3.9,0,5.2);
const barM=[lam('#c9b79b'),lam('#2b5cc0',{emissive:'#2b5cc0',emissiveIntensity:.12})];const bar=[0,1].map(i=>{const g=new THREE.Group();bars.add(g);g.position.set(i*1.6,.0,0);const m=mesh(new RoundedBoxGeometry(.86,1,.86,3,.03),barM[i],0,.5,0,g);const lb=mesh(new THREE.PlaneGeometry(1.5,.86),new THREE.MeshBasicMaterial({map:cv(600,344,(c,w,h)=>{c.fillStyle='#2d1a08';c.beginPath();c.roundRect(4,4,w-8,h-8,54);c.fill();c.textAlign='center';c.fillStyle='#fdf8f0';c.font='700 150px "Zen Kaku Gothic New"';c.fillText(['186人','741人'][i],w/2,168);c.font='700 104px "Zen Kaku Gothic New"';c.fillStyle='#f4c77d';c.fillText(['2月','9月'][i],w/2,292)}),transparent:true}),0,0,.2,g,false);lb.receiveShadow=false;return{g,m,lb}});
mesh(rbox(3.2,.12,1.5,.04),lam('#fdf8f0'),.8,.06,0,bars);
// shopkeeper + handbook + light orbs
const kp=new THREE.Group();sc.add(kp);kp.position.set(-2.05,.0,1.75);
mesh(body,lam('#234ea2'),0,0,0,kp);mesh(head,lam('#f2d3b2'),0,.325,0,kp);mesh(new THREE.CylinderGeometry(.052,.062,.07,20),lam('#fdf8f0'),0,.395,0,kp);mesh(new THREE.SphereGeometry(.058,18,12),lam('#fdf8f0'),0,.43,0,kp);{const ap=mesh(new THREE.CylinderGeometry(.079,.112,.17,20,1,true,-.8,1.6),lam('#fdf8f0',{side:THREE.DoubleSide}),0,.12,.006,kp)}
kp.scale.setScalar(2.7);
const bk_=new THREE.Group();sc.add(bk_);bk_.position.set(-2.95,.95,2.0);mesh(rbox(.62,.8,.14,.03),lam('#234ea2'),0,0,0,bk_);mesh(rbox(.56,.74,.1,.01),lam('#fffaf0'),.05,0,0,bk_);mesh(rbox(.05,.8,.15,.01),lam('#e0a94a'),-.24,0,0,bk_);{const m=mesh(new THREE.CircleGeometry(.13,32),new THREE.MeshBasicMaterial({color:'#f0b85a'}),.03,.08,.075,bk_,false)}
const orbs=[0,1,2,3].map(i=>{const g=new THREE.Group();sc.add(g);const c=['#ff6a55','#4d86ff','#4d86ff','#ffab3d'][i];mesh(new THREE.SphereGeometry(.13,20,14),new THREE.MeshBasicMaterial({color:c}),0,0,0,g,false);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:c,transparent:true,depthWrite:false,opacity:.75}));h.scale.setScalar(.9);g.add(h);return g});
// clouds for dawn
const cloudM=lam('#fffaf0',{transparent:true,opacity:0,emissive:'#fff3e0',emissiveIntensity:.4});const clouds=[];for(let i=0;i<9;i++){const g=[];for(let k=0;k<6;k++){const q=new THREE.IcosahedronGeometry(rr(.6,1.2),3);q.scale(1.3,.7,1);q.translate((k-2.5)*.85,rr(-.1,.35),rr(-.4,.4));g.push(q)}const m=mesh(mergeGeometries(g),cloudM,rr(-24,24),rr(9.5,13),rr(-26,-8),sc,false);clouds.push(m)}
// ---- post
const mkRT=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,...o});
const rt=mkRT(W,H,{samples:4});rt.depthTexture=new THREE.DepthTexture(W,H);
const h1=mkRT(W/2,H/2),h2=mkRT(W/2,H/2),q1=mkRT(W/4,H/4),q2=mkRT(W/4,H/4),q3=mkRT(W/8,H/8),q4=mkRT(W/8,H/8);
const fs=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fsS=new THREE.Scene(),fsC=new THREE.Camera();fsS.add(fs);fs.frustumCulled=false;
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const blurM=new THREE.ShaderMaterial({uniforms:{s:{value:null},d:{value:new THREE.Vector2()},th:{value:0}},vertexShader:VS,fragmentShader:`varying vec2 u;uniform sampler2D s;uniform vec2 d;uniform float th;vec3 S(vec2 p){vec3 c=min(texture2D(s,p).rgb,vec3(6.));return th>0.?c*smoothstep(th,th+.6,max(c.r,max(c.g,c.b))):c;}void main(){vec3 c=S(u)*.1964;c+=(S(u+d*1.411)+S(u-d*1.411))*.2969;c+=(S(u+d*3.294)+S(u-d*3.294))*.0945;c+=(S(u+d*5.176)+S(u-d*5.176))*.0104;gl_FragColor=vec4(c,1.);}`});
const compM=new THREE.ShaderMaterial({uniforms:{s:{value:rt.texture},dp:{value:rt.depthTexture},b1:{value:h1.texture},b2:{value:q1.texture},g1:{value:q3.texture},n:{value:.5},f:{value:200},fd:{value:10},ap:{value:1},bl:{value:.6},ex:{value:1},cr:{value:0},ti:{value:0},iv:{value:new THREE.Matrix4()},pv:{value:new THREE.Matrix4()},wh:{value:col('#efe8d8').convertLinearToSRGB()}},vertexShader:VS,
fragmentShader:`varying vec2 u;uniform sampler2D s,dp,b1,b2,g1;uniform float n,f,fd,ap,bl,ex,cr,ti;uniform vec3 wh;uniform mat4 iv,pv;
float z(vec2 p){float d=texture2D(dp,p).x;return 2.*n*f/(f+n-(d*2.-1.)*(f-n));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){float d=z(u);float c=abs(d-fd)/d*ap;float c0=c;for(float i=0.;i<16.;i++){float an=i*2.4,rd=(6.+i*2.3);vec2 q0=u+vec2(cos(an),sin(an)*1.778)*rd/1920.;float z0=z(q0);if(z0<fd&&z0<d-.3){float cn=min((fd-z0)/z0*ap,1.);float reach=cn*46.;c=max(c,cn*smoothstep(reach,reach*.25,rd));}}c=max(c-.05,0.);vec4 wp=iv*vec4(vec3(u,texture2D(dp,u).x)*2.-1.,1.);wp/=wp.w;vec4 pp=pv*wp;vec2 vel=(u-(pp.xy/pp.w*.5+.5));float vl=length(vel);vel*=min(1.,.05/max(vl,1e-5));vec3 a=vec3(0.),h=a,q=a;float nn=vl*1920.>1.5?9.:1.;
#define B2(p) (.25*(texture2D(b2,p+vec2(.0016,.0028)).rgb+texture2D(b2,p+vec2(-.0016,.0028)).rgb+texture2D(b2,p+vec2(.0016,-.0028)).rgb+texture2D(b2,p-vec2(.0016,.0028)).rgb))
float jt=nn>1.?fract(sin(dot(gl_FragCoord.xy,vec2(41.3,289.1)))*9371.7)-.5:0.;for(float i=0.;i<9.;i++){if(i>=nn)break;vec2 p=nn>1.?u+vel*((i+jt)/8.-.5):u;a+=texture2D(s,p).rgb;h+=texture2D(b1,p).rgb;q+=B2(p);}a/=nn;h/=nn;q/=nn;
vec3 x=mix(a,h,smoothstep(0.,.35,c));x=mix(x,q,smoothstep(.3,1.1,c));x+=texture2D(g1,u).rgb*bl;x*=ex;x=aces(x);x=pow(x,vec3(1./2.2));
vec2 v=u-.5;x*=1.-dot(v,v)*.55*(1.-cr);x=mix(x,wh,cr);x=clamp(x,0.,1.);float g=fract(sin(dot(gl_FragCoord.xy+ti*17.3,vec2(12.9898,78.233)))*43758.5453);x+=(g-.5)*.014;gl_FragColor=vec4(x,1.);}`});
const pass=(m,t)=>{fs.material=m;rn.setRenderTarget(t);rn.render(fsS,fsC)};
const blur=(src,a,b,w,h,r,th=0)=>{blurM.uniforms.th.value=th;blurM.uniforms.s.value=src.texture;blurM.uniforms.d.value.set(r/w,0);pass(blurM,a);blurM.uniforms.th.value=0;blurM.uniforms.s.value=a.texture;blurM.uniforms.d.value.set(0,r/h);pass(blurM,b)};
// ---- camera keys: t,pos,target
const K=[[0,[-1.5,1.35,10.6],[-3.1,1.5,.6]],[5.2,[-2.1,1.6,9.7],[-2.8,1.55,.6]],[8.4,[0,17,31],[0,.6,.6]],[11.5,[-2.5,17.4,30.4],[-.6,.6,.6]],
[13.3,[-15.6,4.3,11.9],[-17.4,1.75,0]],[15.8,[-14.8,4.5,11.4],[-17.15,1.72,0]],
[17.3,[-10.8,3.9,21.0],[-12.5,1.6,10]],[19.75,[-10.0,4.1,20.5],[-12.25,1.58,10]],
[21.9,[8.4,3.9,20.9],[7.35,1.65,10]],[24.2,[9.2,4.1,20.4],[7.6,1.62,10]],
[25.8,[14.0,4.2,11.9],[12.6,2.0,0]],[28.2,[14.8,4.4,11.4],[12.85,2.0,0]],
[31.2,[5,27,35],[0,0,7.2]],[35.2,[-3,28,33.5],[0,0,7.2]],
[37.8,[3.2,3.7,17.2],[1.75,2.35,5.2]],[42.8,[4.5,3.9,16.6],[2.05,2.35,5.2]],
[45.4,[-3.6,2.7,11.4],[-3.25,1.5,.6]],[50.2,[-2.8,3.0,11.0],[-3.0,1.55,.6]],[52.8,[-1,7.5,20],[-1,9,0]],[60,[-1,8,21],[-1,12,0]]];
const camAt=(t,k,i)=>{let a=0;while(a<K.length-2&&K[a+1][0]<=t)a++;const p=j=>K[Math.max(0,Math.min(K.length-1,j))];const T=j=>{const x=p(j-1),y=p(j),z=p(j+1);if(j<=0||j>=K.length-1)return 0;const d0=(y[k][i]-x[k][i])/(y[0]-x[0]),d1=(z[k][i]-y[k][i])/(z[0]-y[0]);if(d0*d1<=0)return 0;return 2*d0*d1/(d0+d1)};
 const t0=p(a)[0],t1=p(a+1)[0],h=t1-t0,s=cl((t-t0)/h),s2=s*s,s3=s2*s;return(2*s3-3*s2+1)*p(a)[k][i]+(s3-2*s2+s)*h*T(a)+(-2*s3+3*s2)*p(a+1)[k][i]+(s3-s2)*h*T(a+1)};
// ---- text
const ov=document.getElementById('ov'),scrim=document.getElementById('scrim'),TX=[];
const text=(s,x,y,size,a,b,o={})=>{const e=document.createElement('div');e.className='t '+(o.cls||'');e.style.cssText=`left:${x}px;top:${y}px;font-size:${size}px;letter-spacing:${o.ls??.04}em;color:${o.c||'#fdf8f0'};${o.center?'transform:translateX(-50%);':''}`;const chs=[];for(const seg of (Array.isArray(s)?s:[[s]])){for(const ch of seg[0]){const p=document.createElement('span');p.className='ch';p.textContent=ch;if(seg[1])p.style.color=seg[1];if(seg[2])p.style.fontSize=seg[2]+'px';if(ch==' ')p.style.width='.3em';e.append(p);chs.push(p)}}ov.append(e);TX.push({e,chs,a,b,o})};
const GOLD='#f4c77d',INK='#2d1a08';
text('いい仕事を、',150,360,100,.4,2.7);text('している。',150,506,100,.65,2.7);
text('でも、',150,360,100,2.95,5.4);text('見つけてもらえない。',150,506,96,3.15,5.4);
text([['お客さまは、'],['いろんな場所',GOLD],['で探している。']],960,830,84,6.1,8.3,{center:1});
text([['Atreyu',GOLD],['は、お店や会社が']],960,726,84,8.75,11.45,{center:1});text([['「見つかる仕組み」',GOLD],['をつくります。']],960,852,84,9.0,11.45,{center:1});
const G=[['01','Googleマップ',['近くで探す人に、','選ばれるお店へ。']],['02','検索',['調べている人に、','見つかるページへ。']],['03','AI検索',['AIにも、','選ばれるお店へ。']],['04','SNS',['まだ知らない人へ、','動画で届ける。']]];
export const GT=[12.9,16.85,21.35,25.3];const GE=[15.5,19.4,23.9,27.95];
G.forEach((g,i)=>{const a=GT[i]+.15,b=GE[i];text(g[0],150,262,66,a,b,{cls:'en',c:GOLD,ls:.06});text(g[1],146,338,i?148:122,a+.08,b,{});text(g[2][0],152,560,70,a+.25,b,{cls:'sans',ls:.03});text(g[2][1],152,662,70,a+.4,b,{cls:'sans',ls:.03})});
text([['集客の入口を、'],['まとめて設計。',GOLD]],960,780,100,29.9,35.1,{center:1});
text('戦略も、動画づくりも、同じチームで。',960,930,60,30.6,35.1,{center:1,cls:'sans',ls:.05});
text('美容サロン様の支援事例',150,150,52,36.7,42.7,{cls:'sans',ls:.05});
text('予約ページへ進んだ人',146,232,84,36.9,42.7);
text([['約'],['4',GOLD,330],['倍',null,120]],140,322,120,37.6,42.7,{ls:.0});
text('SNS広告・動画・クチコミ集めなどを支援',150,744,46,38.2,42.7,{cls:'sans',ls:.02});
text('2026年2月 → 9月',150,816,46,38.3,42.7,{cls:'sans',ls:.03});
text('※結果をお約束するものではありません。',150,906,50,38.4,42.7,{cls:'sans',ls:0});
text('最後は、',150,310,92,44.6,50.3);
text([['ご自身で回せる',GOLD],['ように。']],150,440,92,44.9,50.3);
text('やり方も仕組みも、',152,626,62,45.9,50.3,{cls:'sans',ls:.03});text('社内に残します。',152,718,62,46.1,50.3,{cls:'sans',ls:.03});
const lg=document.createElement('img');lg.src='logo.png';lg.style.cssText='position:absolute;left:760px;top:110px;width:380px;opacity:0';ov.append(lg);
text('Atreyu',960,296,96,51.5,99,{center:1,cls:'en',c:INK,ls:.14,f:.02});
text('売れる仕組みづくりを、いっしょに。',960,472,88,51.6,99,{center:1,c:INK,f:.018});
text('何から始めるか、決まっていなくて大丈夫です。',960,648,54,51.9,99,{center:1,cls:'sans',c:'#6a4828',ls:.02,f:.012});
const btn=document.createElement('div');btn.style.cssText='position:absolute;left:960px;top:764px;transform:translateX(-50%);background:#234ea2;color:#fff;border-radius:70px;padding:26px 74px;font-size:58px;white-space:nowrap;opacity:0;font-family:"Zen Kaku Gothic New";font-weight:700;letter-spacing:.05em';btn.textContent='30分の無料相談を申し込む';ov.append(btn);
text('atreyu.jp',960,926,60,52.3,99,{center:1,cls:'en',c:'#7a4f2e',ls:.08});
// day curve
const day=t=>.0+.32*ss(12,27.5,t)+.68*ss(28.8,38.5,t);
const lerpC=(o,a,b,k)=>o.copy(col(a)).lerp(col(b),k),q3c=(o,a,b,c,k)=>k<.4?lerpC(o,a,b,k/.4):lerpC(o,b,c,(k-.4)/.6);
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),UP=new V3(0,1,0),bg=new THREE.Color();
const type='くせ毛 広がる 対策';
const TP=[13.9,17.9,22.4,26.3];// path starts
export function draw(t){
 const d=day(t);
 q3c(bg,'#0b1430','#4c4a72','#f0dfc4',d);sc.background=bg;sc.fog.color.copy(bg);sc.fog.near=mix(26,38,d);sc.fog.far=mix(72,110,d);
 q3c(table.material.color,'#1a2450','#6b5f82','#ecdcc0',d);
 q3c(hemi.color,'#4c66b4','#a08ab0','#fff4e2',d);q3c(hemi.groundColor,'#1c1c3a','#5a4860','#c9a983',d);hemi.intensity=mix(1.0,1.55,d);
 q3c(sun.color,'#8fa8ff','#ffb489','#ffe6bd',d);sun.intensity=mix(.75,3.0,ss(.1,1,d));sun.position.set(mix(-24,26,ss(.05,.9,d)),mix(38,30,d),mix(18,22,d));
 winMat.emissiveIntensity=mix(1.15,.0,ss(.35,.95,d));lampM.color.set('#ffd9a0').multiplyScalar(mix(1.7,.8,ss(.4,.9,d)));poolM.color.set('#ffa650').multiplyScalar(mix(.34,0,ss(.3,.8,d)));
 // shop power: dim -> alive
 const alive=.16+.12*ss(15,16,t)+.14*ss(19.2,20.4,t)+.16*ss(24,25,t)+.42*ss(27.5,29.5,t);const fl=t<6?1+.12*Math.sin(t*9)*Math.sin(t*3.7):1;
 for(const m of[glassM,doorM,uw])m.color.setScalar(mix(.32,1.7,alive)*fl*mix(1,.72,ss(.5,1,d)));shopL.intensity=mix(2,26,alive)*fl*mix(1,.35,d);shopPool.material.color.set('#ffa650').multiplyScalar(mix(.12,.7,alive)*mix(1,.0,ss(.5,.95,d)));halo.material.color.set('#ffb765').multiplyScalar(mix(.05,.34,alive)*mix(1,.12,ss(.4,1,d)));
 // gates
 gates.forEach((g,i)=>{const s=back((t-(GT[i]-.9))/.9);const gone=ss(44.0,45.2,t);g.g.visible=t>GT[i]-.9;const y=1;g.g.scale.setScalar(Math.max(.001,s*(1-gone)));g.b.position.y=.16+Math.sin(t*1.3+i)*.05});
 {const u=gates[0].b.userData,x=(t-GT[0]-.1);const f=cl(x/.45);u.pin.position.y=mix(6,.22,f*f)+(f>=1?Math.abs(Math.sin((x-.45)*7))*Math.exp(-(x-.45)*4.5)*.8:0);u.pin.rotation.y=.05+Math.sin(t*1.1)*.35;u.pin.visible=x>0}
 {const u=gates[1].b.userData,x=t-GT[1]-.2,n=Math.floor(cl(x/.75)*type.length),g=u.c.getContext('2d');g.clearRect(0,0,1536,320);g.fillStyle=INK;g.font='700 118px "Zen Kaku Gothic New"';g.textBaseline='middle';g.fillText(type.slice(0,n),70,166);const wd=g.measureText(type.slice(0,n)).width;if(x<.9||Math.sin(t*9)>0){g.fillStyle=BLUE;g.fillRect(82+wd,100,9,124)}u.tx.needsUpdate=true;u.cards.forEach((c,k)=>{const e=eo((t-GT[1]-1.05-k*.14)/.6);c.visible=e>0;c.position.set(-.3,mix(2.1,1.42-k*.0-(k*.0),e)-k*.0,.0);c.position.y=mix(1.95,1.2-k*.64,e);c.scale.setScalar(mix(.6,1,e)*(k==2?1:1));if(k==2)c.visible=false});u.mg.position.y=-.55+Math.sin(t*1.7)*.05;u.mg.rotation.z=Math.sin(t*1.2)*.08}
 {const u=gates[2].b.userData;const a=back((t-GT[2]+.1)/.5),b=back((t-GT[2]-.45)/.5);u.q.scale.setScalar(Math.max(a,.001));u.a.scale.setScalar(Math.max(b,.001));u.q.rotation.y=.08+Math.sin(t)*.04;u.a.rotation.y=.04+Math.sin(t+1)*.04}
 {const u=gates[3].b.userData;u.ph.rotation.y=-.18+Math.sin(t*.9)*.09;const g=u.c.getContext('2d'),w=540,h=1080;const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,'#ffcf86');r.addColorStop(.6,'#e98a55');r.addColorStop(1,'#7a3a34');g.fillStyle=r;g.fillRect(0,0,w,h);
  // little shop clip
  const z=1+Math.sin(t*1.1)*.05;g.save();g.translate(w/2,h*.56);g.scale(z,z);g.fillStyle='#f4e9d6';g.fillRect(-150,-150,300,250);g.fillStyle='#234ea2';g.beginPath();g.moveTo(-185,-150);g.lineTo(185,-150);g.lineTo(0,-270);g.fill();for(let k=0;k<8;k++){g.fillStyle=k%2?'#fdf8f0':'#234ea2';g.beginPath();g.roundRect(-165+k*41.25,-55,41.25,52,[0,0,20,20]);g.fill()}g.fillStyle='#8a5a3a';g.fillRect(30,0,80,100);g.fillStyle='#ffe3a6';g.fillRect(-120,8,120,70);g.fillRect(-95,-125,70,50);g.fillRect(25,-125,70,50);g.restore();
  g.fillStyle='rgba(255,255,255,.95)';const pl=1-ss(GT[3]+.7,GT[3]+1.1,t);if(pl>0){g.globalAlpha=pl;g.beginPath();g.arc(w/2,h/2,80,0,7);g.fill();g.fillStyle='#234ea2';g.beginPath();g.moveTo(w/2-24,h/2-40);g.lineTo(w/2+44,h/2);g.lineTo(w/2-24,h/2+40);g.fill();g.globalAlpha=1}
  g.fillStyle='rgba(255,255,255,.35)';g.fillRect(40,h-70,w-80,10);g.fillStyle='#fff';g.fillRect(40,h-70,(w-80)*cl((t-GT[3]-.8)/6),10);g.beginPath();g.roundRect(40,h-190,250,26,13);g.fill();g.globalAlpha=.7;g.beginPath();g.roundRect(40,h-145,330,20,10);g.fill();g.globalAlpha=1;u.tx.needsUpdate=true;
  u.hearts.forEach((m,k)=>{const x=((t-GT[3]-1.1)*.55-k*.16);const f=x-Math.floor(Math.max(x,0));m.visible=x>0&&t<44;m.position.set(1.0+Math.sin(k*2.1+t*1.5)*.22+k%3*.16,1.2+f*3.1,.3);m.scale.setScalar(Math.max(.001,back(f*5)*(1-ss(.7,1,f))*(.7+k%3*.2)));m.rotation.y=Math.sin(t*2+k)*.5})}
 // paths
 const own=ss(47.1,49.6,t);
 paths.forEach((p,i)=>{const x=(t-TP[i])/2.4;p.o.visible=x>0;p.m.uniforms.p.value=x>=1?1:cl(x)*cl(x)*(3-2*cl(x));p.m.uniforms.t.value=t;p.m.uniforms.k.value=mix(2.0,.62,ss(.3,.95,d));p.m.uniforms.c1.value.set('#3a74ff');p.m.uniforms.o.value=own});
 // people
 let n=0;const put=(x,y,z,a,s,ph,phn,id)=>{if(n>=NP)return;bI.setColorAt(n,pcc[((id%8)+8)%8]);const b=Math.abs(Math.sin(ph))*.035;QT.setFromAxisAngle(UP,a);const S=new V3(s,s*(1+b*1.2),s);M4.compose(new V3(x,y+b*s,z),QT,S);bI.setMatrixAt(n,M4);M4.compose(new V3(x,y+(b+.325)*s,z),QT,S);hI.setMatrixAt(n,M4);if(phn){M4.compose(new V3(x+Math.sin(a)*.1*s,y+(b+.2)*s,z+Math.cos(a)*.1*s),QT,S)}else M4.makeScale(0,0,0);phoneG.setMatrixAt(n,M4);n++};
 for(const w of front){let s=w.s+w.sp*t*(t<14?1:1);s=((s+11)%22+22)%22-11;if(t<26)put(s,.0,w.z,w.sp>0?Math.PI/2:-Math.PI/2,1.75,t*8*Math.abs(w.sp)+w.s,true,Math.round(w.s*3+30))}
 wand.forEach((w,i)=>{let s=w.s+w.sp*t;s=((s+21)%42+42)%42-21;if(Math.hypot(s,w.q)>RAD-1||(Math.abs(s)<3.4&&Math.abs(w.q)<4&&t<12))return;const x=w.v?w.q:s,z=w.v?s:w.q;put(x,0,z,w.v?(w.sp>0?0:Math.PI):(w.sp>0?Math.PI/2:-Math.PI/2),1.45,t*7*Math.abs(w.sp)+i,i%2==0,i*5+2)});
 paths.forEach((p,i)=>{const v=2.1,gap=1.35,T0=TP[i]+.9;for(let k=0;k<60;k++){const s=(t-T0)*v-k*gap;if(s<0)break;if(s>p.L)continue;const u=s/p.L,a=p.c.getPointAt(u),b=p.c.getPointAt(Math.min(1,u+.004)),dx=b.x-a.x,dz=b.z-a.z;const sd=((k*7+i*3)%5-2)*.05;const sc_=1.6*Math.min(1,s/.5)*(1-ss(p.L-.5,p.L,s)*.9);const up=a.z<1.95&&Math.abs(a.x)<1?.11:0;put(a.x+sd,up,a.z+sd*.6,u>.995?Math.PI:Math.atan2(dx,dz),sc_,t*11+k,false,k*3+i*5)}});
 for(let i=n;i<NP;i++){M4.makeScale(0,0,0);bI.setMatrixAt(i,M4);hI.setMatrixAt(i,M4);phoneG.setMatrixAt(i,M4)}bI.instanceColor.needsUpdate=true;bI.instanceMatrix.needsUpdate=hI.instanceMatrix.needsUpdate=phoneG.instanceMatrix.needsUpdate=true;
 phoneG.material.color.set('#bfe0ff').multiplyScalar(mix(2.6,.8,d));
 // bars : 186 / 741
 {const vis=ss(35.4,36.2,t)*(1-ss(43.2,44.2,t));bars.visible=vis>0;bars.scale.setScalar(Math.max(vis,.001));const hs=[3.7*186/741,3.7];[eo((t-37.1)/.8),eo((t-37.6)/1.5)].forEach((e,i)=>{const h=Math.max(.02,hs[i]*e);bar[i].m.scale.y=h;bar[i].m.position.y=.12+h/2;bar[i].lb.position.y=.12+h+.47;bar[i].lb.material.opacity=cl(e*1.5)})}
 kp.visible=t>40;{const j=ss(47.0,47.25,t)*(1-ss(47.25,47.6,t))+ss(47.7,47.9,t)*(1-ss(47.9,48.2,t))*.7;kp.position.y=j*.28;kp.rotation.y=.12+Math.sin(t*1.6)*.12;const e=back((t-44.7)/.6);bk_.visible=t>44.7;bk_.scale.setScalar(Math.max(.001,e*(1+.16*[0,1,2,3].reduce((q,i)=>q+Math.max(0,1-Math.abs(t-(46.0+i*.28))/.12),0))));bk_.position.y=.95+Math.sin(t*2)*.03;bk_.rotation.y=.25+Math.sin(t*1.2)*.12;
  const f=eo((t-46.95)/.6);bk_.position.x=mix(-2.95,-2.55,f);bk_.position.z=mix(2.0,2.05,f);
  orbs.forEach((o,i)=>{const x=cl((t-45.0-i*.28)/1.0);o.visible=x>0&&x<1;const q=x*x*(3-2*x);const A=[-7,-4.4,-.2,1.6][i],Ay=[2.8,4.2,4.3,3.2][i];o.position.set(mix(A,-2.9,q),mix(Ay,.95,q)+Math.sin(q*Math.PI)*.7,2.2);o.scale.setScalar(ss(0,.2,x)*(1-.5*ss(.8,1,x)))})}
 cloudM.opacity=ss(.75,1,d);clouds.forEach((c,i)=>{c.visible=d>.7;c.position.x+=0;c.position.x=c.userData.x??(c.userData.x=c.position.x);c.position.x=c.userData.x+t*.12});
 // camera
 {const T=t-1/60;cam.position.set(camAt(T,1,0),camAt(T,1,1),camAt(T,1,2));cam.lookAt(camAt(T,2,0),camAt(T,2,1),camAt(T,2,2));cam.updateMatrixWorld();compM.uniforms.pv.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)}
 cam.position.set(camAt(t,1,0),camAt(t,1,1),camAt(t,1,2));const tg=new V3(camAt(t,2,0),camAt(t,2,1),camAt(t,2,2));cam.lookAt(tg);cam.updateMatrixWorld();
 compM.uniforms.iv.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();const fw=cam.getWorldDirection(new V3());let fp=tg.clone();const fd=fp.sub(cam.position).dot(fw);
 const U=compM.uniforms;U.fd.value=fd;U.ap.value=mix(1.5,1.05,ss(6,9,t))*mix(1,.75,ss(28.4,30,t)*(1-ss(35,37,t)));U.bl.value=mix(.85,.16,ss(.3,.95,d));U.ex.value=mix(1.12,.86,d);U.cr.value=ss(50.5,51.6,t);U.ti.value=Math.floor(t*30)%97;
 rn.setRenderTarget(rt);rn.render(sc,cam);
 blur(rt,h2,h1,W/2,H/2,.9);blur(h1,h2,h1,W/2,H/2,.9);blur(h1,q2,q1,W/4,H/4,1.0);blur(q1,q2,q1,W/4,H/4,1.0);blur(q1,q2,q1,W/4,H/4,1.0);blur(q1,q2,q1,W/4,H/4,1.0);
 blur(rt,q4,q3,W/8,H/8,1.6,1.0);blur(q3,q4,q3,W/8,H/8,2.6);
 pass(compM,null);
 // text
 for(const{e,chs,a,b,o}of TX){if(t<a-.05||t>b+.32){e.style.opacity=0;continue}e.style.opacity=1;const out=ss(b,b+.28,t);chs.forEach((c,i)=>{const k=eo((t-a-i*(o.f??.028))/.6);c.style.opacity=k*(1-out);c.style.transform=`translateY(${(1-k)*34-out*14}px)`;c.style.filter=k<.98?`blur(${(1-k)*7}px)`:'none'});e.style.textShadow=o.c?((o.c==GOLD)?'0 2px 26px rgba(20,12,24,.6)':'none'):`0 2px 26px rgba(20,12,24,${mix(.55,.8,d)}),0 0 4px rgba(10,12,34,.45)`}
 const W_=(a,b)=>ss(a,a+.6,t)*(1-ss(b,b+.5,t));const wl=Math.max(1-ss(5.3,5.9,t),W_(12.8,28),W_(36.4,42.8)*1.16,W_(44.2,50.3)),wb=Math.max(W_(5.7,11.4),W_(29.5,35.1));
 scrim.style.opacity=1;const dk=mix(.64,.76,d);const sc_=d>.6?mix(0,1,ss(.6,.95,d)):0,cc=[mix(14,52,sc_),mix(16,30,sc_),mix(40,14,sc_)].map(Math.round).join();scrim.style.background=`linear-gradient(90deg,rgba(${cc},${dk*wl}) 0%,rgba(${cc},${dk*.82*wl}) 34%,rgba(${cc},0) 64%),linear-gradient(0deg,rgba(${cc},${.78*wb}) 0%,rgba(${cc},${.6*wb}) 24%,rgba(${cc},0) 48%)`;
 const l=eo((t-51.3)/.8);lg.style.opacity=l;lg.style.transform=`translateX(${(1-l)*-60}px)`;const bk=back((t-52.2)/.5);btn.style.opacity=cl((t-52.2)/.25);btn.style.transform=`translateX(-50%) scale(${t<52.2?.8:mix(.8,1,bk)})`;
}
await document.fonts.load('700 88px "Zen Kaku Gothic New"','大阪美容室おすすめ近くでお店はあるこちらのいかがでしょう。、？');await Promise.all([...document.fonts].map(f=>0));
document.querySelectorAll('.t').forEach(e=>e.style.opacity=.01);await document.fonts.ready;await lg.decode();
window.draw=draw;window.ready=true;
