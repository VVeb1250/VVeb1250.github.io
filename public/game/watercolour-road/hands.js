// What the traveller holds while drawing: a board with a sheet on it, and a hand with something to draw with.
// Both live in the picture like everything else, so they are painted by the same brush.
import * as T from 'three';import{Solids}from'./build3d.js';import{cl,ss,lerp}from'./lib.js';import*as S from'./glsl.js';
const box=new T.BoxGeometry(1,1,1),sph=new T.SphereGeometry(1,18,12),cyl=new T.CylinderGeometry(1,1,1,16),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const SK=[.96,.79,.66],SK2=[.93,.72,.60],SL=[.90,.42,.35],CU=[.97,.93,.85],WD=[.80,.60,.42],DK=[.50,.36,.30];
const M=(p,s,r=[0,0,0])=>new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),V(...s));
const along=(a,b,r0,r1)=>{const d=V(...b).sub(V(...a)),l=d.length();return[new T.CylinderGeometry(r1,r0,l,14),new T.Matrix4().compose(V(...a).addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()),V(1,1,1))]};
const limb=(q,P,r0,r1,c,id)=>{for(let i=0;i<P.length-1;i++){const k=P.length-1,a=lerp(r0,r1,i/k),b=lerp(r0,r1,(i+1)/k),[g,m]=along(P[i],P[i+1],a,b);q.geo(g,m,c,id,1.2);q.geo(sph,M(P[i+1],[b,b,b]),c,id,1.2)}q.geo(sph,M(P[0],[r0,r0,r0]),c,id,1.2)};
const arm=(q,w,e)=>{const d=V(...e).sub(V(...w)).normalize(),p=k=>[w[0]+d.x*k,w[1]+d.y*k,w[2]+d.z*k];limb(q,[w,p(.45)],.30,.30,SK,7.02);let[g,m]=along(p(.42),p(.86),.45,.46);q.geo(g,m,CU,7.62,1.2);[g,m]=along(p(.80),p(9),.44,.95);q.geo(g,m,SL,7.5,.6)};
export function makeHands(mats,mat,uni){const kit=new T.Group(),pad=new T.Group(),hand=new T.Group();kit.add(pad,hand);kit.visible=false;
 // the board: 3.1 wide, sheet 2.72 x 2.04, taped at the corners, a clip on top
 const b=new Solids();b.geo(box,M([0,0,-.05],[3.12,2.46,.08]),WD,7.2,1);for(const s of[-1,1])b.geo(box,M([s*1.52,0,-.045],[.10,2.5,.11]),DK,7.3,1);b.geo(box,M([0,1.17,.02],[.86,.20,.10]),[.62,.66,.70],7.75,1);b.geo(cyl,M([0,1.27,.05],[.05,.70,.05],[0,0,1.5708]),[.50,.54,.60],7.8,1);b.geo(box,M([0,-.03,.0],[2.80,2.12,.03]),[.95,.93,.87],7.55,1);
 pad.add(b.mesh(mats.solid));
 const cv=document.createElement('canvas');cv.width=768;cv.height=576;const x=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=false;tex.minFilter=tex.magFilter=T.LinearFilter;
 const pg=new T.Mesh(new T.PlaneGeometry(2.72,2.04),mat(S.padV,S.padF,{tPg:{value:tex},uNt:{value:uni}}));pg.position.set(0,-.03,.022);pg.frustumCulled=false;pad.add(pg);
 const t=new Solids();for(const[X,Y,r]of[[-1.33,.96,.75],[1.33,.96,-.75],[-1.33,-1.02,-.75],[1.33,-1.02,.75]])t.geo(box,M([X,Y,.032],[.40,.13,.008],[0,0,r]),[.98,.88,.62],7.65,1);pad.add(t.mesh(mats.solid));
 // left hand: fingers behind the board, the thumb in front
 {const q=new Solids(),u=.46;q.geo(sph,M([-1.80,-1.02+u,-.22],[.40,.54,.26],[0,0,-.30]),SK,7.02,1.2);limb(q,[[-1.80,-.96+u,.0],[-1.58,-.74+u,.17],[-1.27,-.62+u,.14]],.175,.128,SK,7.02);q.geo(sph,M([-1.235,-.60+u,.195],[.085,.062,.05],[0,0,.4]),[.99,.89,.81],7.04,1.2);for(let k=0;k<4;k++)limb(q,[[-1.80,-.60-k*.24+u,-.26],[-1.45,-.55-k*.22+u,-.32],[-1.05,-.54-k*.2+u,-.24]],.13,.11,SK2,7.04);arm(q,[-2.0,-1.46+u,-.24],[-3.3,-4.6,.7]);pad.add(q.mesh(mats.solid))}
 // right hand: whatever it holds has its point at the origin
 {const q=new Solids(),d=V(.46,.70,.55).normalize(),P=k=>[d.x*k,d.y*k,d.z*k],g=P(1.02);
  q.geo(sph,M([1.12,.20,.72],[.48,.42,.36],[.2,.3,-.35]),SK,7.02,1.2);q.geo(sph,M([1.36,.0,.82],[.42,.36,.34],[.2,.3,-.6]),SK,7.02,1.2);
  limb(q,[[1.02,.58,.70],[.72,.94,.82],[.40,.72,.50]],.150,.118,SK,7.02); // index
  limb(q,[[.86,.02,1.02],[.60,.28,.92],[.44,.56,.60]],.165,.125,SK,7.02); // thumb
  limb(q,[[1.10,.44,.50],[.78,.62,.40],[.46,.50,.30]],.150,.118,SK2,7.04); // middle
  limb(q,[[1.12,.22,.44],[.82,.32,.24],[.60,.18,.24]],.145,.115,SK2,7.04);limb(q,[[1.12,.0,.46],[.88,.06,.26],[.70,-.04,.28]],.13,.105,SK2,7.04);
  q.geo(sph,M([.385,.735,.565],[.07,.055,.05],[.4,.2,.6]),[.99,.89,.81],7.04,1.2);
  arm(q,[1.42,-.10,.86],[3.6,-3.4,2.0]);hand.add(q.mesh(mats.solid));
  const br=new Solids(),pc=new Solids(),st=(q,a,b,r0,r1,c,id)=>{const[g,m]=along(P(a),P(b),r0,r1);q.geo(g,m,c,id,1.2)};
  st(br,.0,.17,.012,.085,[.30,.56,.84],7.5);st(br,.16,.34,.085,.072,[.60,.42,.33],7.45);st(br,.32,.62,.072,.060,[.80,.80,.76],7.78);st(br,.60,2.7,.060,.030,[.88,.42,.34],7.6);
  st(pc,.0,.08,.008,.022,[.32,.34,.42],7.8);st(pc,.07,.26,.022,.062,[.95,.80,.60],7.45);st(pc,.25,2.1,.062,.062,[.96,.76,.30],7.6);st(pc,2.08,2.2,.066,.066,[.80,.80,.78],7.75);st(pc,2.18,2.32,.062,.058,[.93,.56,.54],7.5);
  hand.br=br.mesh(mats.solid);hand.pc=pc.mesh(mats.solid);hand.add(hand.br,hand.pc);hand.pc.visible=false}
 kit.traverse(o=>{o.frustumCulled=false});return{kit,pad,hand,cv,x,tex}}

// the sheet itself: scribbled first, then washed over, stroke by stroke
export function makeSheet(H){const{cv,x,tex}=H,W=cv.width,h=cv.height,PAPER='rgb(253,249,240)';let stamps=[],n=0,L=[];
 const seed=()=>{let s=Math.random()*1e4;return()=>{s=Math.sin(s*12.9898+4.1)*43758.5453;s-=Math.floor(s);return s}};
 const R=seed();for(let k=0;k<6;k++){const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d');g.fillStyle='#000';const m=26,P=[...Array(m)].map((_,i)=>{const a=i/m*6.283,q=62*(.80+.42*R());return[96+Math.cos(a)*q,96+Math.sin(a)*q]});for(let j=0;j<6;j++){const z=1.10-j*.03;g.globalAlpha=.16+j*.10;g.save();g.translate(96,96);g.scale(z,z);g.translate(-96,-96);g.beginPath();P.forEach((p,i)=>{const q=P[(i+1)%m],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;i?g.quadraticCurveTo(p[0],p[1],mx,my):g.moveTo(mx,my)});g.closePath();g.fill();g.restore()}stamps.push(c)}
 const tmp=document.createElement('canvas'),tx=tmp.getContext('2d');
 const clear=()=>{x.globalAlpha=1;x.fillStyle=PAPER;x.fillRect(0,0,W,h);tex.needsUpdate=true;n=0};clear();
 // lay part of a picture down in the shape of one dab
 const dab=(im,X,Y,r,al=1)=>{const d=Math.ceil(r*3.1);if(tmp.width!=d){tmp.width=tmp.height=d}else tx.clearRect(0,0,d,d);tx.globalCompositeOperation='source-over';tx.drawImage(stamps[n++%stamps.length],0,0,d,d);tx.globalCompositeOperation='source-in';tx.drawImage(im,X-d/2,Y-d/2,d,d,0,0,d,d);x.globalAlpha=al;x.drawImage(tmp,X-d/2,Y-d/2);x.globalAlpha=1;tex.needsUpdate=true};
 const full=im=>{x.globalAlpha=1;x.drawImage(im,0,0,W,h);rim();tex.needsUpdate=true};
 // the wash never quite reaches the tape
 const rim=()=>{const r=seed();x.fillStyle=PAPER;const e=(a,b,c,d)=>{x.beginPath();x.moveTo(a,b);const m=46;for(let i=0;i<=m;i++){const t=i/m,q=4+7*r()*r()+(r()<.08?6:0);x.lineTo(a+(c-a)*t+(b==d?0:(a?-q:q)),b+(d-b)*t+(a==c?0:(b?-q:q)))}x.lineTo(c,d);x.closePath();x.fill()};e(0,0,W,0);e(0,h,W,h);e(0,0,0,h);e(W,0,W,h)};
 return{W,h,clear,dab,full,rim}}
