import * as T from 'three';
export const Q=new URLSearchParams(location.search),TEST=Q.has('test');
export const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rnd=rng(7);
export const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const L2=new Float32Array(4096).map(()=>rnd()*2-1);
export const n2=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(i,j)=>L2[((j&63)<<6)+(i&63)];return(g(a,b)*(1-u)+g(a+1,b)*u)*(1-v)+(g(a,b+1)*(1-u)+g(a+1,b+1)*u)*v};
export const fb=(x,y)=>n2(x,y)+.5*n2(x*2.1+7,y*2.1)+.25*n2(x*4.3,y*4.3+9);
export function noise3(){const n=64,out=new Uint8Array(n*n*n*4);for(let c=0;c<4;c++){const f=new Float32Array(n*n*n);let amp=1;
 for(const L of[4,8,16,32]){const g=new Float32Array(L*L*L).map(()=>rnd()*2-1),st=n/L,w=[...Array(n)].map((_,i)=>{const u=i/st,a=Math.floor(u),t=u-a;return[a%L,(a+1)%L,t*t*(3-2*t)]});let k=0;
  for(let z=0;z<n;z++){const[z0,z1,tz]=w[z];for(let y=0;y<n;y++){const[y0,y1,ty]=w[y],a=(z0*L+y0)*L,b=(z0*L+y1)*L,d=(z1*L+y0)*L,e=(z1*L+y1)*L;for(let x=0;x<n;x++){const[x0,x1,tx]=w[x];
   const p=g[a+x0]+(g[a+x1]-g[a+x0])*tx,q=g[b+x0]+(g[b+x1]-g[b+x0])*tx,r=g[d+x0]+(g[d+x1]-g[d+x0])*tx,s=g[e+x0]+(g[e+x1]-g[e+x0])*tx,u=p+(q-p)*ty,v=r+(s-r)*ty;f[k++]+=amp*(u+(v-u)*tz)}}}amp*=.5}
 let m=0,s=0;for(const v of f)m+=v;m/=f.length;for(const v of f)s+=(v-m)**2;s=Math.sqrt(s/f.length);for(let i=0;i<f.length;i++)out[i*4+c]=cl(127.5+(f[i]-m)/s*46,0,255)}
 const t=new T.Data3DTexture(out,n,n,n);t.format=T.RGBAFormat;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t}
export function paperTex(){const n=512,out=new Uint8Array(n*n*4);for(let c=0;c<4;c++){const f=new Float32Array(n*n);
 const add=(L,a)=>{const g=new Float32Array(L*L).map(()=>rnd()*2-1),st=n/L;for(let y=0;y<n;y++){const v=y/st,y0=Math.floor(v)%L,y1=(y0+1)%L;let ty=v%1;ty=ty*ty*(3-2*ty);for(let x=0;x<n;x++){const u=x/st,x0=Math.floor(u)%L,x1=(x0+1)%L;let tx=u%1;tx=tx*tx*(3-2*tx);const p=g[y0*L+x0]*(1-tx)+g[y0*L+x1]*tx,q=g[y1*L+x0]*(1-tx)+g[y1*L+x1]*tx;f[y*n+x]+=a*(p+(q-p)*ty)}}};
 add(256,.75);add(128,.9);add(64,.45);add(32,.2);let s=0;for(const v of f)s+=v*v;s=Math.sqrt(s/f.length);for(let i=0;i<f.length;i++)out[i*4+c]=cl(127.5+f[i]/s*44,0,255)}
 const t=new T.DataTexture(out,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
