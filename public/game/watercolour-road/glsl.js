export const common=`
precision highp float;precision highp sampler3D;
uniform sampler3D tN;uniform vec3 uSun,uCam,uFoc;uniform float uT,uClip,uPx,uFogK;uniform vec3 uFogC;uniform vec4 uBare,uFill;const float uMode=0.;
vec3 Ab(vec3 c){return -log(c);}
vec4 N4(vec3 p){return (texture(tN,p)-.5)*2.;}
// noise that keeps its size on screen: octaves swap as the surface moves away
vec4 solid(vec3 p,float z){float s=log2(max(z,.6)/8.),i=floor(s),f=s-i;f=f*f*(3.-2.*f);
 vec4 a=N4(p*exp2(-i)),b=N4(p*exp2(-i-1.));return mix(a,b,f)/sqrt(f*f+(1.-f)*(1.-f));}
float block(vec3 p){vec3 a=uFoc-uCam;float t=dot(p-uCam,a)/dot(a,a);float d=length(p-uCam-a*clamp(t,0.,1.));return (1.-smoothstep(.7,1.7,d))*(1.-smoothstep(.72,.95,t))*step(uClip,.5);}
// one wash: x = covered, y = pigment gathered at the wet edge (constant width on screen)
vec2 wash(float f,float ew){float w=max(fwidth(f),1e-4),p=f/w;float m=smoothstep(-.8,.8,p);return vec2(m,m*exp(-max(p,0.)/(ew*uPx)));}
float fogOf(float z){return 1.-exp(-max(z-24.,0.)*uFogK/95.);}
uniform vec4 uG;uniform vec3 uHz,uWd;uniform float uDamp; // uG: clouds with depth, material grain, cloud shadows, scattering
vec3 air(vec3 p){if(uG.w<.01)return uFogC;vec2 v=normalize(p.xz-uCam.xz+1e-4);float s=dot(v,normalize(uSun.xz));vec3 c=mix(uFogC,uHz,uG.w*.55*smoothstep(-.1,1.,s));return mix(c,c*vec3(.90,.96,1.06),uG.w*.55*smoothstep(.2,-1.,s));}
float shade(vec3 p,float z){if(uG.z<.01||z<26.)return 0.;vec4 a=N4(vec3(p.xz*.0052+uWd.xy*uT*.0021,.5)),b=N4(vec3(p.xz*.021+uWd.xy*uT*.003,.2));return smoothstep(.22,.62,a.r+.30*b.g)*uG.z*smoothstep(26.,75.,z);}
#define FOG air(wp)
// a page nobody has painted yet: only pencil until the traveller walks in
float bareAt(vec3 p,float n){if(uBare.z<1.)return 0.;float z=1.-smoothstep(uBare.z-1.,uBare.z,distance(p.xz,uBare.xy)+n*2.5);return z*smoothstep(uFill.z-.6,uFill.z,distance(p.xz,uFill.xy)+n*2.);}
vec3 pencil(vec3 D,float e,float b){return mix(D,vec3(.05)+vec3(.55,.52,.46)*e,b);}
`;
export const outs=`layout(location=0) out vec4 oD;layout(location=1) out vec4 oC;`;
export const terrV=`in vec3 aL;in vec3 aG;in vec3 aD;in vec3 aS;out vec3 wp;out vec3 vn;out vec3 cL;out vec3 cG;out vec3 cD;out vec3 cS;void main(){wp=position;vn=normal;cL=aL;cG=aG;cD=aD;cS=aS;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export const terrF=common+outs+`in vec3 wp;in vec3 vn;in vec3 cL;in vec3 cG;in vec3 cD;in vec3 cS;uniform sampler2D tF,tMv;uniform vec4 uRect,uFire,uMvC;uniform float uStar;
void main(){if(uClip>.5&&wp.y<.0)discard;float z=distance(wp,uCam);vec3 n=normalize(vn);
 vec4 a=solid(wp*.055,z),b=solid(wp*.24+.37,z),c=solid(wp*.9+.11,z);
 vec4 fm=texture(tF,(wp.xz-uRect.xy)/uRect.zw);float fog=fogOf(z),nl=dot(n,uSun);
 vec3 LT=Ab(cL),GR=Ab(cG),DG=Ab(cD),SH=Ab(vec3(.30,.42,.60)),SAND=Ab(cS);float E=0.;
 vec3 D=mix(LT*.62,GR*.85,smoothstep(-.35,.35,a.r+.25*b.g))*(.62+.42*a.g+.16*b.r);
 D*=1.-.8*smoothstep(.22,.62,a.b+.35*b.b)*(1.-fog);
 vec2 w=wash(a.a+.3*b.a+.10*c.r-.12,3.);D+=GR*(w.x*.42+w.y*.30)*(1.-.6*fog)*(.8+.5*b.g);E+=w.y*.4;
 w=wash(.60-nl+.13*b.r+.05*c.g,3.);D+=DG*(w.x*.34+w.y*.22)*(.8+.5*a.r);
 w=wash(.70-n.y+.10*b.g+.04*c.b,3.);D=mix(D,SAND*(.75+.4*b.r+.3*a.b),w.x*.85)+SAND*w.y*.4;E+=w.y;
 w=wash(fm.g-.5+.09*b.g+.05*c.b,3.);D=mix(D,SAND*(.42+.3*b.r)+SAND*w.y*.5,w.x*.92);E+=w.y;
 float cob=fm.b*w.x;if(cob>.01){vec2 cp=wp.xz*vec2(1.45,1.9)+vec2(step(1.,mod(floor(wp.z*1.9),2.))*.5,0.)+.10*c.rg;vec2 ci=fract(cp)-.5;float cf=.43-max(abs(ci.x),abs(ci.y))+.03*c.b;float near=1.-smoothstep(9.,26.,z);D=mix(D,SH*(.20+.14*b.r+.10*a.g)+SAND*.30,cob);w=wash(-cf,2.);D+=SH*(w.x*.34)*cob*near;}
 else{w=wash(.055-abs(fm.g-.79)+.03*c.r+.02*b.b,3.);D+=(DG*.35+SAND*.35)*(w.x*.55+w.y*.2)*(1.-fog);} // cobbles, or the ruts of wheels
 w=wash(.42-wp.y+.22*b.b+.08*c.a,3.);D=mix(D,SAND*.7+DG*.12,w.x*.8)+SAND*w.y*.35;E+=w.y;
 w=wash(fm.r-.46+.13*b.r+.07*c.r,3.4);D+=(SH*(.58+.3*b.a)+DG*.22)*w.x*(1.-.55*fog)+SH*w.y*.45;E+=w.y*.6;
 if(uMvC.z>1.){vec2 g=(wp.xz+.035*vec2(b.g+.6*c.r,b.r+.6*c.g)-uMvC.xy)/uMvC.z+.5;vec2 ed=min(g,1.-g);if(min(ed.x,ed.y)>0.){vec2 t=vec2(.045/uMvC.z,0.);float s=(texture(tMv,g).r*2.+texture(tMv,g+t.xy).r+texture(tMv,g-t.xy).r+texture(tMv,g+t.yx).r+texture(tMv,g-t.yx).r)/6.;s=smoothstep(.22,.62,s+.10*b.b)*smoothstep(0.,.06,min(ed.x,ed.y));D+=(SH*(.50+.22*b.a)+DG*.20)*s*(1.-.62*w.x)*(1.-.35*uStar);}}
 D+=(SH*.30+DG*.10)*shade(wp,z)*(1.-.6*fog);
 if(uDamp>.03&&uG.y>.01){float pd=smoothstep(.55,.95,fm.g)*(.25+.75*max(fm.b,.35))*uDamp;w=wash(a.b*.55+b.a*.9+.25*c.g+pd*.55-.98,2.4);float gz=1.-max(dot(n,normalize(uCam-wp)),0.);D=mix(D,Ab(uFogC)*(.75+.4*b.r)+Ab(vec3(.70,.80,.92))*.35,w.x*(.35+.55*gz)*min(1.,pd*1.5)*uG.y);D+=SH*w.y*.42*pd;}
 D*=1.+.25*uDamp;D*=smoothstep(.0,.07+.05*c.g,wp.y);
 D=pencil(D,E,bareAt(wp,b.r));
 D=mix(D,Ab(FOG)*(.75+.5*a.g),fog*.80);
 oD=vec4(max(D,0.),1.);float gl=uFire.w*uStar*smoothstep(1.,0.,distance(wp.xz,uFire.xy)/uFire.z+.10*b.r+.05*c.g);gl*=gl*.85;D=mix(D,D*.8,gl);oC=vec4(gl>.03?-gl:1.,z,b.r,fog*.9);}`;
export const cardV=`in vec3 iP;in vec4 iS;in vec4 iK;in vec3 iD;out vec2 uvv;out vec4 vS;out vec4 vK;out vec3 vD;out float vz;out float vf;out vec3 wpp;
uniform vec3 uCam;uniform float uT;
// iS: size, seed, id, sun side | iK: colour rgb, kind
void main(){uvv=position.xy;vS=iS;vK=iK;vD=iD;vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 vec3 p=iP;float sw=iK.a>5.5?0.:iK.a<2.5?1.:.4;p.xz+=sw*.055*iS.x*vec2(sin(uT*1.1+iP.x*.35+iP.y*.5),cos(uT*.9+iP.z*.4));
 vz=distance(p,uCam);vec3 q=iK.a>5.5?p+vec3(uvv.x,0.,uvv.y)*iS.x*1.35:p+(R*uvv.x+U*uvv.y*(iK.a>3.5?1.05:.88))*iS.x*1.35;wpp=q;
 vf=dot(iD,normalize(uCam-p));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;
const cardShape=`
float shape(out vec4 a,out vec4 b){float s=vS.y;a=N4(vec3(uvv*.17+s*.71,s));b=N4(vec3(uvv*.62+s*1.7,s*.37));vec4 c=N4(vec3(uvv*1.7+s*2.3,s*.71));
 float r=length(uvv);
 if(vK.a>1.5&&vK.a<2.5){ // leaf dabs
  vec2 g=uvv*4.8+s*31.;vec2 i=floor(g);float best=-1.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c2=i+vec2(x,y);vec2 h=fract(sin(vec2(dot(c2,vec2(127.1,311.7)),dot(c2,vec2(269.5,183.3))))*4375.85);
   vec2 d=g-c2-.2-.6*h;float an=h.x*3.1;d=mat2(cos(an),-sin(an),sin(an),cos(an))*d;float keep=step(h.y,.62)*step(length((c2+.5-s*31.)/4.8),.82);
   best=max(best,keep>.5?.40-length(d*vec2(1.,1.9))*(1.+.3*h.y):-1.);}
  return best+.08*c.r;}
 if(vK.a>5.5){float an=atan(uvv.y,uvv.x)+s*6.28;return min(.66-r+.05*b.r,abs(an-3.14)*r*.9-.03);} // floating leaf
 if(vK.a>4.5){vec2 p=uvv+vec2(0.,-.12);p.y+=dot(p,p)*.38;float q=length(p),an=atan(p.y,p.x)*4.5+s*6.;return (.30*(1.-q*1.02)-abs(sin(an))*q*.52)+.05*b.r+.03*c.r-step(.95,q)*.3;} // palm crown
 if(vK.a>3.5){float x=abs(uvv.x+.06*a.r),y=uvv.y;float w=(.86-y)*.50;return min(w-x+.10*b.r,y+.52+.16*sin(uvv.x*17.+s*20.)*(.4+x)+.10*b.g)+.05*c.r;} // conifer tier
 if(vK.a>2.5)return .62-r+.10*b.r; // flower
 return .70-r+.24*a.r+.13*b.r+.075*c.r;}`;
export const cardF=common+outs+`in vec2 uvv;in vec4 vS;in vec4 vK;in vec3 vD;in float vz;in float vf;in vec3 wpp;`+cardShape+`
void main(){if(uClip>.5&&wpp.y<0.)discard;if(dot(uvv,uvv)>1.1&&vK.a<1.5)discard;float F3=step(2.5,vK.a)*step(vK.a,3.5);vec4 a,b;float f=shape(a,b)-block(wpp)*1.3;float fog=fogOf(vz);vec3 D;float m;float wet=fog;
 {vec2 w=wash(f,3.);m=w.x;float sun=dot(uvv,vec2(dot(uSun,vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])),dot(uSun,vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]))));
  D=Ab(vK.rgb)*(.80+.55*a.g+.18*b.g-.42*sun*(1.-F3)-.35*max(vS.w,0.));D=max(D,Ab(vK.rgb)*.12)+Ab(vK.rgb)*w.y*.42;
  float shd=shade(wpp,vz);D=pencil(D,w.y,bareAt(wpp,b.r));D+=D*.16*shd+Ab(vec3(.72,.80,.90))*.10*shd;D=mix(D,Ab(air(wpp)),fog*.80);}
 float nearFade=smoothstep(.6+.5*vS.x,1.6+2.0*vS.x,vz);m*=nearFade;if(m<.03)discard;
 oD=vec4(max(D,0.),m);oC=vec4(F3>.5||vK.a>5.5?1.:2.+vS.z,vz,a.b,wet);}`;
const gl=`uniform sampler2D tC;uniform vec2 uRes;layout(location=0) out vec4 oD;`;
export const glazeF=common+gl+`in vec2 uvv;in vec4 vS;in vec4 vK;in vec3 vD;in float vz;in float vf;in vec3 wpp;`+cardShape+`
void main(){float face=smoothstep(-.35,.35,vf);if(face<.01||(dot(uvv,uvv)>1.1&&vK.a<1.5))discard;vec4 a,b;float f=shape(a,b)-block(wpp)*1.3;vec2 w=wash(f,3.);if(w.x<.01)discard;
 vec4 c=texelFetch(tC,ivec2(gl_FragCoord.xy),0);bool own=abs(c.r-2.-vS.z)<.004;float vis=own?1.:(vK.a>1.5&&vK.a<2.5?0.:smoothstep(-.4,.4,c.g-vz)*.55);
 float fog=fogOf(vz);float d=(.75+.5*a.g+.2*b.g)*w.x+w.y*.45;
 oD=vec4(Ab(vK.rgb)*d*face*vis*(1.-.75*fog)*(1.-bareAt(wpp,b.r))*smoothstep(.6+.5*vS.x,1.6+2.0*vS.x,vz)*smoothstep(150.,112.,vz),0.);}`;
export const grassV=`in vec4 iP;in vec4 iK;out float vt;out float vs;out float vz;out vec3 vc;out float vfade;out vec3 gp;uniform vec3 uCam;uniform float uT,uPxW;
// position: x=side y=t z=blade
float h(float n){return fract(sin(n)*43758.5);}
void main(){float t=position.y,b=position.z,s=iP.w*91.7+b*7.3;vec3 p=iP.xyz;vec3 R=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]));
 vz=distance(p,uCam);float L=iK.a*(.55+.7*h(s)),be=(h(s+1.)-.5)*1.1+.22*sin(uT*1.4+p.x*.4+p.z*.3+h(s))*t;
 vec2 dir=vec2(cos(s*3.),sin(s*3.));p.xz+=dir*.16*h(s+2.)*(1.+iK.a);
 p.xz+=dir*.25*be*L*t*t+R.xz*be*L*t*t*.75;p.y+=L*t*(1.-.25*t*abs(be));
 float w=max((.020+.016*h(s+3.))*(1.+iK.a*.5),vz*uPxW*1.1)*(1.-t*t)*(.45+t*1.1);p+=R*position.x*w;
 vt=t;vs=position.x;vc=iK.rgb;gp=p;vfade=1.-smoothstep(30.,58.,vz);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const grassF=common+gl+`in float vt;in float vs;in float vz;in vec3 vc;in float vfade;in vec3 gp;
void main(){vec4 c=texelFetch(tC,ivec2(gl_FragCoord.xy),0);float vis=smoothstep(-.35,.05,c.g-vz);float e=1.-smoothstep(.55,1.,abs(vs));
 oD=vec4(mix(Ab(vc),vec3(.3),bareAt(gp,0.))*e*vis*vfade*smoothstep(0.,.45,vt)*(.55+.6*vt)*smoothstep(1.,2.5,vz),0.);}`;
export const solV=`in vec3 color;in vec2 aI;flat out vec2 vI;flat out float vgy;uniform float uGy,uPj;uniform vec3 uSun;uniform vec4 uMvC;out vec3 wp;out vec3 lp;out vec3 vn;out vec3 vc;void main(){lp=position;vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;vn=normalize(mat3(modelMatrix)*normal);vc=color;vI=aI;vgy=uGy;gl_Position=projectionMatrix*viewMatrix*q;if(uPj>.5){vec2 g=wp.xz-uSun.xz/uSun.y*max(wp.y-vgy,0.);gl_Position=vec4((g-uMvC.xy)/uMvC.z*2.,0.,1.);}}`;
export const solF=common+outs+`in vec3 wp;in vec3 lp;in vec3 vn;in vec3 vc;flat in vec2 vI;flat in float vgy;uniform sampler2D tSh;uniform vec4 uShC;uniform vec3 uGr;uniform float uStar;
uniform float uPj,uGy2;uniform sampler2D tLd,tMv;uniform mat4 uLM;uniform vec4 uMvC;uniform float uLdOn;void main(){if(uPj>.5){oD=vec4(1.);oC=vec4(1.);return;}if(uClip>.5&&wp.y<0.)discard;float z=distance(wp,uCam),fog=fogOf(z);vec3 n=normalize(vn);float nl=dot(n,uSun),uId=vI.x,uK=abs(vI.y),nz=1.;if(uK>5.){uK-=10.;nz=.16;}
 vec4 a=N4(lp*.13*uK+uId),b=N4(lp*.55*uK+uId*.3);if(uId<6.&&(z<1.3||(abs(uId-4.)<.03&&block(wp)>.35+.25*b.r)))discard;vec3 A=Ab(vc),SH=Ab(vec3(.50,.52,.72)),D;float id=uId,wet=fog;bool mv=uId>6.15;
 // nothing in a paint box is as dark as black wood, and no wash is one single colour
 A/=1.+.24*dot(A,vec3(.333));A*=1.+.20*vec3(b.g,a.b,b.r);
 // shade of trees and houses falls on whoever passes under them, sliding up as it would in the light
 float sh=0.;if(mv&&uShC.z>1.){vec2 q=(wp.xz-uSun.xz/uSun.y*clamp(wp.y-vgy,0.,6.)-uShC.xy)/uShC.z+.5;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){vec4 nw=N4(wp*.24+.37);sh=wash(texture(tSh,q).r-.46+.13*nw.r+.05*b.g,3.).x*(1.-.6*uStar);}}
 // houses, trunks, rocks and bridges: seen from the sun, is anything in the way?
 if(!mv&&uLdOn>.5){vec4 q=uLM*vec4(wp+n*.32,1.);vec3 l=q.xyz*.5+.5;if(l.x>.01&&l.y>.01&&l.x<.99&&l.y<.99){float s=0.;vec2 wob=vec2(a.r,b.g)*.0022;for(int i=0;i<4;i++){vec2 o2=vec2(float(i&1)-.5,float(i>>1)-.5)*.0032;s+=step(texture(tLd,l.xy+wob+o2).r,l.z-.0016);}sh=smoothstep(.30,.62,s*.25+.16*b.b)*smoothstep(-.05,.22,nl)*(1.-.6*uStar);}
  if(n.y>.6&&uMvC.z>1.&&abs(wp.y-uGy2)<1.6){vec2 g=(wp.xz-uMvC.xy)/uMvC.z+.5;if(g.x>0.&&g.y>0.&&g.x<1.&&g.y<1.)sh=max(sh,smoothstep(.2,.8,texture(tMv,g+vec2(b.r,b.g)*.0012).r));}}
 {D=A*(.66+.42*a.r+.22*b.r);D*=1.-.72*smoothstep(.35,.92,nl+.34*a.g+.14*b.r)*(1.-.85*sh);
  // the turn from light to shade: here a wet edge, there it simply melts away
  float tn=.20-nl+(.34*a.b+.20*b.g)*nz;vec2 w=wash(tn,3.);float lost=smoothstep(-.25,.35,a.r+.5*b.b),so=(uId>6.15&&uId<6.7)||(uId>6.95&&uId<7.13)?.62:1.,m=mix(smoothstep(-.55,.60,tn),w.x,lost);w.y*=lost;
  D+=(SH*.50+A*.36)*m*(.75+.5*a.g)*so*(1.-.75*sh)+A*w.y*.22*so;
  D+=(SH*.86+vec3(.09,.02,.0)+A*.32)*sh*(.85+.35*a.a);if(!mv)id+=w.x*.1;
  // earth and grass reflected from below
  if(mv){float lo=smoothstep(.55,.0,wp.y-vgy+.15*b.g);D=mix(D,D*.72+Ab(uGr)*.55,lo*.55);wet=max(fog,.34*smoothstep(-.1,.5,a.b+.5*b.a));}
  if(uG.y>.01&&z<60.&&(abs(vI.y)>5.||uId>7.)){float k=uG.y*smoothstep(60.,25.,z)*(mv?.6:1.);bool wd=(uId>5.45&&uId<5.75)||(uId>7.05&&uId<7.42&&abs(vI.y)>5.);
   if(wd){vec3 gp=uId>7.?(abs(n.z)>.55?lp*vec3(.6,8.,8.)+4.:lp*vec3(8.,8.,.6)):lp*vec3(6.,.7,6.);vec2 q=wash(N4(gp*.55).r*.8+N4(gp*1.4).g*.45-.30,2.);D+=A*(q.x*.22+q.y*.16)*k;}
   else if(uId>5.25&&uId<5.45){float r=fract(wp.y*2.6+.12*b.r),t=abs(fract((lp.x+lp.z)*1.5+step(1.,mod(floor(wp.y*2.6),2.))*.5)-.5);vec2 q=wash(.13-r+.05*b.g,2.);D+=(A*.34+SH*.10)*max(q.x,smoothstep(.06,.02,t)*.6)*k;D*=1.-.22*smoothstep(.5,.95,r)*k;}
   else if(uId>4.95&&uId<5.15&&uK<2.){vec2 q=wash(N4(lp*.21+3.).g+.4*b.a-.55,3.);D+=A*(q.x*.16+q.y*.22)*k;}
   vec3 h=normalize(uSun+normalize(uCam-wp));float gl=uId>5.65&&uId<5.75||uId>7.75?.75:uId>5.25&&uId<5.45?.25+.75*uDamp:wd?.30+.6*uDamp:uId>7.05&&uId<7.2?.30:.0;float sp=smoothstep(.93,.985,max(dot(n,h),0.)+.03*b.r);D*=1.-.62*sp*gl*k;}
  if(vI.y<0.){w=wash(sin(lp.y*1.1+2.2*a.r+.8*b.r)-.25,3.);D+=A*(w.x*.45+w.y*.3);}
  D=pencil(D,w.y+.25*smoothstep(.30,.0,abs(dot(n,normalize(uCam-wp)))),uId>6.15&&uId<7.99&&(uId<6.95||uId>6.95)?0.:bareAt(wp,b.r));
  if(abs(uId-4.7)<.02&&vc.r>.95){float on=uStar*(.62+.3*a.g);D=mix(D,vec3(.02,.20,.62),uStar);id=-on;}
  if(abs(uId-6.85)<.012){D=A*(.45+.5*b.r+.3*(1.-abs(dot(n,normalize(uCam-wp)))))*(1.+2.1*uStar)+vec3(.22,.06,0.)*uStar;id=-(.05+.62*uStar)*(1.-.5*fog);}
  if(abs(uId-6.75)<.012){D=A*(.9+.5*b.r);id=-(.30+.42*uStar);}
  D=mix(D,Ab(FOG)*.95,fog*(uId>6.15&&uId<6.95?.38:.92));}
 oD=vec4(max(D,0.),1.);oC=vec4(id,z,b.r,wet);}`;
export const mtV=`in vec2 mt;out vec3 wp;out vec2 vm;void main(){wp=position;vm=mt;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
export const mtF=common+outs+`in vec3 wp;in vec2 vm;uniform vec3 uCol;uniform float uId,uMix;
void main(){vec4 a=N4(wp*.0016+uId*.13),b=N4(wp*.007+uId*.3),c=N4(wp*.03);float t=vm.x;vec3 A=Ab(uCol),D;float wet=.75;
 {
 D=A*(.18+.75*smoothstep(.05,1.,t))*(.85+.6*a.r+.2*b.r);
 vec2 w=wash(b.g*.8+a.g*.7+c.r*.12+(t-.62)*.5,3.);D+=A*(w.x*.36+w.y*.2)*smoothstep(.1,.6,t);
 D*=1.-.55*smoothstep(.25,.6,a.b+.3*b.b);D=mix(D,Ab(FOG)*.8,clamp(1.-.62*t+.4*(uFogK-1.),0.,1.)*.8);}
 oD=vec4(max(D,0.),1.);oC=vec4(uId,260.+uId*20.,b.r,wet*(1.-.35*t));}`;
export const skyV=`out vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}`;
export const skyF=common+outs+`in vec3 d;uniform vec3 uS,uV,uH;uniform float uStar,uAur,uBow,uCl;uniform vec3 uMoon;
void main(){vec3 v=normalize(d);float y=v.y;vec3 q=v*vec3(1.,1.9,1.);float t=uT*.0012;
 vec4 a=N4(q*.21+vec3(t,0.,.3)),b=N4(q*.62+vec3(t*1.6,.2,0.)),c=N4(q*1.9+vec3(t*2.,.5,0.));
 vec3 S=Ab(uS),V=Ab(uV),D;float wet;float cl=a.r+b.r*.55+c.r*.16+.10+uCl-abs(y-.30)*.55; // cloud = bare paper
 float hard=smoothstep(-.1,.35,a.g+.4*b.g);vec2 k=wash(-cl,4.);float soft=smoothstep(.42,-.42,cl);float m=mix(soft,k.x,hard);
 D=mix(S,V,smoothstep(-.2,.5,a.b+.3*b.b))*(.28+.72*smoothstep(-.05,.75,y))*(.85+.6*b.g+.3*a.a)*m+S*k.y*hard*.30;
 if(uG.x>.01){float dn=smoothstep(-.02,.55,cl),oc=0.;if(dn>.01){for(int i=1;i<4;i++){vec3 p=q+normalize(vec3(uSun.x,uSun.y*1.6,uSun.z))*float(i)*.17;float e=N4(p*.21+vec3(t,0.,.3)).r+N4(p*.62+vec3(t*1.6,.2,0.)).r*.55+.10+uCl-abs(p.y/1.9-.30)*.55;oc+=smoothstep(-.05,.6,e);}oc/=3.;
  vec2 s=wash(oc-.40+.22*b.g+.10*c.g,4.),s2=wash(oc-.68+.2*b.b+.08*c.r,4.);D+=(V*.26+S*.12)*(s.x*.75+s.y*.30)*dn*uG.x+(V*.20+S*.18)*(s2.x*.7+s2.y*.25)*dn*uG.x;D*=1.-.45*dn*(1.-oc)*uG.x;}}
 D+=V*.34*smoothstep(.05,.7,cl)*smoothstep(-.1,.5,b.a+.5*a.a);
 D+=Ab(uH)*(.55*smoothstep(.34,.0,y)+.25*smoothstep(.1,.6,cl)*smoothstep(.6,.1,y));wet=mix(1.,.15,hard*m);
 if(uBow>.01){float r=acos(clamp(dot(v,normalize(vec3(-uSun.x,-.10,-1.))),-1.,1.));float x=(r-.62)/.085;vec3 rb=vec3(smoothstep(.1,.9,x),abs(x-.5)*1.6,smoothstep(.9,.1,x));D=mix(D,rb*.75+D*.5,uBow*smoothstep(0.,.15,x)*smoothstep(1.,.85,x)*(.6+.4*b.r)*smoothstep(-.02,.1,y));}
 float lift=0.;if(uStar>.01){vec3 g=v*46.;vec3 id=floor(g);vec3 h=fract(sin(vec3(dot(id,vec3(12.9,78.2,37.7)),dot(id,vec3(39.3,11.1,83.1)),dot(id,vec3(73.1,52.2,9.1))))*43758.5);float s=length(g-id-.25-.5*h);lift=smoothstep(.20*h.x+.03,.0,s)*step(.55,h.y)*smoothstep(.02,.25,y)*uStar;
  float mo=distance(v,uMoon);lift=max(lift,uStar*max(smoothstep(.075,.062,mo+.004*c.r),.55*smoothstep(.30,.06,mo)));wet*=1.-.8*lift;}
 vec3 au=vec3(0.);if(uAur>.01){float bnd=b.r*.5+a.r*.5+sin(v.x*5.+uT*.05+a.g*3.)*.25;float w=smoothstep(.30,.0,abs(y-.42-bnd*.22))*smoothstep(-.4,.4,c.g*.6+b.g);lift=max(lift,w*.62*uAur);D+=mix(vec3(1.1,.05,.45),vec3(.3,.9,.05),smoothstep(-.3,.5,b.b))*w*1.4*uAur;}
 oD=vec4(max(D,0.),1.);oC=vec4(-lift*.9,900.,b.r,wet);}`;
export const watV=`out vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`;
export const watF=common+outs+`in vec3 wp;uniform sampler2D tR;uniform vec2 uRes;uniform vec3 uW;uniform float uWet,uCalm;
void main(){float z=distance(wp,uCam),fog=fogOf(z);vec3 q=wp;q.xz+=vec2(uT*.06,uT*.03);vec4 a=solid(q*.05,z),b=solid(q*.22+vec3(0.,uT*.012,0.),z),c=solid(q*.7+vec3(0.,uT*.03,0.),z);
 vec2 s=gl_FragCoord.xy/uRes;s.y=1.-s.y;vec3 W=Ab(uW),I=Ab(uW*vec3(.62,.66,.84));float fr=1.-clamp((uCam.y)/z,0.,1.);
 vec2 off=vec2(.010*b.r+.004*c.g,.020*b.g+.008*c.r)*(1.-.8*uCalm);vec3 R=texture(tR,clamp(s+off,.002,.998)).rgb;vec3 D;float wet=.35+.4*fog;
 {R=mix(R,texture(tR,clamp(s+off*2.4+vec2(0.,.012),.002,.998)).rgb,.5);if(uG.y>.6)R=mix(R,.5*(texture(tR,clamp(s+off*1.6+vec2(.002,.026),.002,.998)).rgb+texture(tR,clamp(s-off*1.3+vec2(-.002,.042),.002,.998)).rgb),.35*(1.-uCalm));
  D=W*(.50+.35*a.r+.16*b.r)*(1.05-.55*fr)*(1.-.6*uCalm)+R*mix(.30+.62*fr,.94,uCalm);
  vec2 k=wash(b.b*.9+c.b*.45-.42-.5*uCalm,2.2);D+=I*(k.x*.34+k.y*.2);
  float sp=smoothstep(.40,.46,c.a*.8+b.a*.6-.12-.35*uCalm);D*=1.-.9*sp;if(uWet>.01){vec2 rc=wp.xz*1.3;vec2 ic=floor(rc);float h=fract(sin(dot(ic,vec2(12.9,78.2)))*43758.5);float ph=fract(uT*.8+h);float rr=length(rc-ic-.5);D*=1.-.7*uWet*smoothstep(.06,.0,abs(rr-ph*.42))*(1.-ph)*(1.-smoothstep(15.,40.,z));}D=mix(D,Ab(FOG)*.8,fog*.7);}
 oD=vec4(max(D,0.),1.);oC=vec4(6.,z,b.r,wet);}`;
export const fsV=`out vec2 uv0;void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export const downF=`precision highp float;in vec2 uv0;out vec4 o;uniform sampler2D tD,tG,tC;void main(){float w=texture(tC,uv0).a;vec4 gz=texture(tG,uv0);vec3 d=texture(tD,uv0).rgb+gz.rgb*step(gz.a,.02);o=vec4(d*w,w);}`;
export const blurF=`precision highp float;in vec2 uv0;out vec4 o;uniform sampler2D tI;uniform vec2 uD;void main(){vec4 s=texture(tI,uv0)*.1528;const vec3 k=vec3(1.4466,3.3775,5.313),w=vec3(.2572,.1291,.0373);for(int i=0;i<3;i++){vec2 d=uD*k[i];s+=(texture(tI,uv0+d)+texture(tI,uv0-d))*w[i];}o=s;}`;
export const finF=`precision highp float;in vec2 uv0;out vec4 o;uniform sampler2D tD,tG,tC,tB,tP;uniform vec2 uRes;uniform vec4 uPa[5];uniform float uPx,uOct[5],uRev;uniform vec3 uNite,uTint;uniform sampler2D tL,tS;uniform vec4 uFx;uniform mat4 uPV;uniform vec3 uCam,uR,uU,uF,uLc; // uFx: bleed, shafts, drag, grade
vec2 cm(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
vec4 sheet(vec2 p,float k,int l){vec2 u=(cm(uPa[l].xy,p)+uPa[l].zw)*k;float f=uOct[l];vec4 a=texture(tP,u/512.)-.5,b=texture(tP,u/1024.)-.5;f=f*f*(3.-2.*f);return mix(a,b,f)/sqrt(f*f+(1.-f)*(1.-f))*2.;}
// the paper moves with whatever is painted on it: near, middle, far, sky (turning only), traveller (always centred)
vec4 paper(vec2 p,float k,vec4 c){if(c.r>6.9&&c.r<7.99)return sheet(p,k,4);float s=clamp(log2(max(c.g,.1)/5.)/1.667,0.,3.);int i=int(min(floor(s),2.));float f=smoothstep(.25,.75,s-float(i));
 if(f<=0.)return sheet(p,k,i);if(f>=1.)return sheet(p,k,i+1);return mix(sheet(p,k,i),sheet(p,k,i+1),f)/sqrt(f*f+(1.-f)*(1.-f));}
vec3 dens(vec2 u){return texture(tD,u).rgb+texture(tG,u).rgb;}
void main(){vec2 fc=gl_FragCoord.xy;vec2 px=1./uRes;
 vec4 cz=texelFetch(tC,ivec2(fc),0);vec4 g=paper(fc/uPx,1.,cz),g2=paper(fc/uPx,.25,cz);
 float M0=step(6.15,cz.r)*step(cz.r,7.99);vec2 uv=uv0+(vec2(g2.r,g2.g)*(2.+1.3*M0)+vec2(g.g,g.r)*(.45+.35*M0))*uPx*px;
 vec4 c0=texture(tC,uv);vec3 D=dens(uv);
 // a brush dragged by the ride: only the land smears, never the cart
 if(uFx.z>.01&&!(c0.r>6.9&&c0.r<7.99)&&c0.g<800.){vec2 q=uv0*2.-1.;vec4 p=uPV*vec4(uCam+normalize(uF+uR*q.x+uU*q.y)*c0.g,1.);vec2 ve=(uv0-(p.xy/p.w*.5+.5))*uFx.z;float l=length(ve*uRes)/uPx;if(l>.7){ve*=min(1.,16./l);float n=1.;for(int i=1;i<6;i++){vec2 u=uv+ve*(float(i)/5.-.1+.25*g.a);vec4 e=texture(tC,u);float k=(e.r>6.9&&e.r<7.99)||abs(e.g-c0.g)>c0.g*.5+3.?0.:.75+.5*g2.b;D+=dens(u)*k;n+=k;}D/=n;}}
 // edges between things: near side gathers pigment, far side sometimes leaves bare paper
 float dark=0.,gap=0.,M=step(6.15,c0.r)*step(c0.r,7.99),pen=smoothstep(-.35,.55,g2.b+.4*g2.a);for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 e=vec2(cos(a),sin(a)),dr=e*px*uPx,dq=vec2(e.x-e.y,e.x+e.y)*.7071*px*uPx;
  vec4 q=texture(tC,uv+dr*2.),q2=texture(tC,uv+dq*4.6);float j=step(.04,abs(q.r-c0.r)),j2=step(.04,abs(q2.r-c0.r));
  float nr=step(c0.g,q.g),nr2=step(c0.g,q2.g);float mq=step(6.15,q.r)*step(q.r,7.99);j*=mix(1.,M*mq>.5?.10+.42*pen:.30+.6*pen,max(M,mq));j2*=mix(1.,.45*pen,M);dark+=j*nr+.45*j2*nr2;gap+=j*(1.-nr)*(1.-.8*mq);}
 dark/=4.;gap/=4.;float fade=1.-.65*smoothstep(30.,300.,c0.g);
 D*=1.+dark*.75*fade;D+=dark*.05*fade;
 float gp=smoothstep(.15,.6,g2.b)*smoothstep(.05,.5,gap)*(1.-smoothstep(25.,75.,c0.g)*step(c0.g,800.))*.9;D*=1.-.85*gp;
 // wet in wet: distance and sky run into each other
 vec4 B=texture(tB,uv);vec3 Bw=B.rgb/max(B.a,.02);float k=c0.a*smoothstep(-.30,.35,g2.a+c0.b*.6+.12);D=mix(D,Bw,k*step(.02,B.a));
 // pigment settles in the paper
 float dn=dot(D,vec3(.333));D*=1.+(.20*g.r+.07*g2.r)*(1.-.4*smoothstep(.8,2.,dn));
 vec3 P=vec3(.992,.978,.942)*(1.+.020*g.r+.012*g.b);
 // night is one more wash over the whole sheet; lamps, stars and snow are where it was lifted off
 if(uFx.y>.001){float s=texture(tS,uv+vec2(g2.r,g2.g)*3.*uPx*px).r*uFx.y;s=smoothstep(.10,.62,s)*.85;D=D*(1.-.66*clamp(s,0.,.9))+uLc*s;}
 float L=max(clamp(texture(tG,uv).a,0.,.95),clamp(-c0.r,0.,1.));vec4 gw=texture(tL,uv+vec2(g2.g,g2.b)*5.*uPx*px)*uFx.x;float gh=1.-exp(-gw.a*2.6*(1.+.35*g2.r));gh*=smoothstep(.02,.5,dot(uNite,vec3(.5)));D=(D+(uNite*(.86+.12*g2.r)+uTint)*(1.-.72*gh))*(1.-L)*(1.-.34*gh);D+=gw.rgb/max(gw.a,.02)*gh*.30;if(c0.r<-.02&&c0.g<800.)D+=vec3(.0,.13,.50)*L;
 // the page appears as if it were being painted
 float rv=uRev*1.7-.35-.5*length((uv0-vec2(.5,.45))*vec2(1.,.8));float wv=smoothstep(0.,.10,rv+g2.r*.10+g2.b*.06);float re=wv*(1.-smoothstep(.0,.16,rv+g2.r*.10+g2.b*.06-.05));D*=wv*(1.+1.1*re*step(uRev,.995));
 if(uFx.w>.01){float d1=dot(D,vec3(.333));D=mix(vec3(d1),D,1.+.16*uFx.w);D+=uFx.w*mix(vec3(-.012,.0,.030),vec3(.055,.018,-.030),smoothstep(.15,1.1,d1))*smoothstep(0.,.2,d1);}
 vec3 c=P*exp(-max(D,0.)*1.04);
 o=vec4(c,1.);}`;

export const sprV=`in vec4 iA;in vec4 iB;out vec2 u;out vec4 B;out float vz;uniform vec3 uCam;void main(){u=position.xy;B=iB;vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vz=distance(iA.xyz,uCam);gl_Position=projectionMatrix*viewMatrix*vec4(iA.xyz+(R*u.x+U*u.y)*iA.w,1.);}`;
// iB: kind, phase, strength, hue
export const sprF=common+gl+`in vec2 u;in vec4 B;in float vz;void main(){vec4 c=texelFetch(tC,ivec2(gl_FragCoord.xy),0);float vis=smoothstep(-.3,.3,c.g-vz);if(vis<.01)discard;
 if(B.x<.5){float f=sin(B.y),x=abs(u.x);float y=u.y+.10-x*(.55*f+.25)+x*x*.55*f+.1;float w=.085*(1.-x)+.02;float m=smoothstep(w,w*.45,abs(y))*step(x,.95);oD=vec4(vec3(1.1,1.,.8)*m*vis*B.z,0.);}
 else if(B.x>1.5){float r=length(u*vec2(1.,1.15)+.12*sin(u.yx*4.+B.y));float m=smoothstep(1.,.25,r);oD=vec4(vec3(.10,.09,.07)*m*B.z,m*B.z*.62)*vis;}
 else{float r=length(u);float core=smoothstep(.16,.09,r),halo=pow(max(1.-r,0.),2.4);float l=(core*.9+halo*.55)*B.z*vis;vec3 h=mix(vec3(.02,.22,.95),vec3(.25,.03,.9),B.w);oD=vec4(h*l*(1.4+5.*core),l);}}`;
export const wthV=`in vec4 iH;out vec2 u;out float vz;out float vh;uniform vec3 uCam,uWind;uniform float uT;uniform int uKind;void main(){u=position.xy;vh=iH.w;vec3 box=vec3(26.,14.,26.);vec3 p=iH.xyz*box+uWind*uT*(.75+.5*iH.w);if(uKind!=1)p.xz+=vec2(sin(uT*.9+iH.w*40.),cos(uT*.7+iH.x*40.))*.7;p=mod(p-uCam,box)-box*.5+uCam;vz=distance(p,uCam);
 vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);float a=uT*(1.+iH.x*2.)+iH.y*9.;vec2 q=uKind==1?vec2(u.x*.010+u.y*.03,u.y*.34):mat2(cos(a),-sin(a),sin(a),cos(a))*u*vec2(1.,uKind==0?1.:.35+.6*abs(sin(a*.7)))*(uKind==0?.040:.050);gl_Position=projectionMatrix*viewMatrix*vec4(p+R*q.x+U*q.y,1.);}`;
export const wthF=common+gl+`in vec2 u;in float vz;in float vh;uniform int uKind;uniform float uAmt;uniform vec3 uCol;void main(){if(vh>uAmt)discard;vec4 c=texelFetch(tC,ivec2(gl_FragCoord.xy),0);float vis=smoothstep(-.1,.2,c.g-vz)*smoothstep(2.6,4.5,vz)*smoothstep(14.,9.,vz);
 if(uKind==0){float m=smoothstep(1.,.5,length(u))*vis;oD=vec4(vec3(0.),m*.9);}else if(uKind==1){oD=vec4(vec3(.30,.22,.14)*vis*(1.-abs(u.y)),0.);}else{float m=smoothstep(1.,.8,length(u*vec2(1.,1.+.3*u.x)))*vis;oD=vec4(Ab(uCol)*(.8+.6*vh)*m*5.,m*.80);}}`;

export const foamV=`in vec4 aF;out vec4 vF;out vec3 wp;out float vz,vq;uniform vec3 uCam;uniform float uT;
void main(){vec3 p=position;vq=0.;if(aF.w<1.){float q=fract(uT*.075+aF.z+.03*sin(p.z*.11));vq=q;float w=mix(.7,2.6,q);p.x+=aF.x*(mix(17.,-1.1,1.-(1.-q)*(1.-q))+(aF.y-.5)*w);p.y+=.10+.16*sin(q*3.1416)+.12*q;}wp=p;vF=aF;vz=distance(p,uCam);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const foamF=common+gl+`in vec4 vF;in vec3 wp;in float vz,vq;uniform float uStar;void main(){vec4 c=texelFetch(tC,ivec2(gl_FragCoord.xy),0);float vis=smoothstep(-.35,.15,c.g-vz),fog=fogOf(vz),L;if(vis<.01)discard;
 if(vF.w<1.){vec4 a=N4(vec3(wp.xz*.13,uT*.012)),b=N4(vec3(wp.xz*.55,uT*.03));float e=1.-abs(vF.y*2.-1.);float f=e-.42+.42*a.r+.24*b.g-.30*(1.-vq);L=wash(f,2.).x*smoothstep(0.,.22,vq)*(1.-smoothstep(.86,1.,vq))*.92;}
 else{float s=vF.w-2.;vec4 a=N4(vec3(vF.x*.55,(vF.z-uT*3.4)*.10,.3)),b=N4(vec3(vF.x*2.1,(vF.z-uT*4.6)*.17,.7));float e=1.-abs(vF.x);L=smoothstep(.02,.34,e+.20*a.r)*(.62+.42*a.g+.30*b.r)*s;L=clamp(L,0.,.92);}
 L*=vis*(1.-.75*fog)*(1.-.45*uStar);oD=vec4(vec3(.14,.05,.02)*L*(1.-L)*1.5,L);}`;

// people and animals: every joint turns by an angle worked out beforehand
export const crowdV=`in vec3 color;in vec2 aI;in vec4 aB,aX;in vec4 iA,iR,iQ,iC,iD,iE;uniform float uHip,uPj;uniform vec3 uSun;uniform vec4 uMvC;flat out vec2 vI;flat out float vgy;out vec3 wp;out vec3 lp;out vec3 vn;out vec3 vc;
vec3 rot(vec3 p,float a,float x){float c=cos(a),s=sin(a);return x<.5?vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z):x<1.5?vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z):vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
void main(){float v=iE.w,k=aX.z,b=aB.w;bool on=k<.5||(k<9.5?abs(mod(v,10.)-k)<.5:k<95.?abs(mod(floor(v/10.),10.)*10.-k)<.5:abs(floor(v/100.)*100.-k)<.5);if(!on){gl_Position=vec4(2.,2.,2.,1.);return;}
 float a=b<.5?0.:b<1.5?iR.x:b<2.5?iR.y:b<3.5?iR.z:b<4.5?iR.w:b<5.5?iQ.x:iQ.y;vec3 p=position,n=normal;
 if(b>.5){p-=aB.xyz;p=rot(p,a,aX.y);n=rot(n,a,aX.y);if(b<1.5){p=rot(p,iC.w,1.);n=rot(n,iC.w,1.);}p+=aB.xyz;}
 if(aX.w>.5||(b>.5&&b<1.5)||(uHip>.49&&uHip<.51&&b>3.5&&b<5.5)){vec3 h=vec3(0.,uHip,0.);p=h+rot(p-h,iQ.z,0.);n=rot(n,iQ.z,0.);}
 lp=p+iD.w;vec3 q=rot(p*iQ.w,iA.w,1.)+iA.xyz;wp=q;vn=rot(n,iA.w,1.);vc=aX.x<.5?color:aX.x<1.5?iC.rgb:aX.x<2.5?iD.rgb:iE.rgb;vI=aI;vgy=iA.y;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);if(uPj>.5){vec2 g=wp.xz-uSun.xz/uSun.y*max(wp.y-vgy,0.);gl_Position=vec4((g-uMvC.xy)/uMvC.z*2.,0.,1.);}}`;
// a soft pool of shadow that walks along with its owner
export const shV=`in vec4 iA;in vec4 iB;out vec2 u;out float vz;uniform vec3 uCam;void main(){u=position.xy;float c=cos(iB.x),s=sin(iB.x);vec2 q=u*vec2(iA.w,iB.y);vec3 p=iA.xyz+vec3(c*q.x+s*q.y+.25*iB.y,.06,-s*q.x+c*q.y-.2*iB.y);vz=distance(p,uCam);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const shF=common+gl+`in vec2 u;in float vz;void main(){vec4 c=texelFetch(tC,ivec2(gl_FragCoord.xy),0);if(c.r>1.5&&(c.r<5.||c.r>5.95))discard;float d=c.g-vz,vis=smoothstep(-.7,-.2,d)*smoothstep(1.4,.5,d);float r=length(u);vec4 a=N4(vec3(u*.5,vz*.0+.3));vec2 w=wash(.78-r+.12*a.r,2.);oD=vec4(Ab(vec3(.36,.46,.60))*(.62*w.x+.25*w.y)*vis*(1.-.6*fogOf(vz)),0.);}`;

// ---- light: what glows bleeds into the wet paper; what shines through leaves streaks
export const glowF=`precision highp float;in vec2 uv0;out vec4 o;uniform sampler2D tD,tG,tC;uniform vec2 uRes;void main(){vec4 s=vec4(0.);for(int i=0;i<4;i++){vec2 u=uv0+(vec2(float(i&1),float(i>>1))-.5)*2./uRes;vec4 c=texture(tC,u),z=texture(tG,u);vec3 d=texture(tD,u).rgb;float a=c.g<800.?clamp(-c.r,0.,1.)*step(.02,-c.r):0.,b=clamp(z.a,0.,1.)*smoothstep(.04,.35,abs(z.b-z.r));vec3 p=d*a+z.rgb*b;float l=max(p.r,max(p.g,p.b))+1e-3;s+=vec4(p/l*max(a,b),max(a,b));}o=s*.25;}`;
export const raysF=`precision highp float;precision highp sampler3D;in vec2 uv0;out vec4 o;uniform sampler2D tC;uniform sampler3D tN;uniform vec3 uCam,uR,uU,uF,uL;uniform float uT,uN;
// curtains of light, hung at fixed places in the world, one glaze over another
void main(){vec2 q=uv0*2.-1.;vec3 v=normalize(uF+uR*q.x+uU*q.y),L=normalize(uL),a=normalize(cross(L,vec3(0.,1.,0.))),b=cross(L,a);float d=texture(tC,uv0).g,s=0.,va=dot(v,a),c=dot(uCam,a)/10.,sg=sign(va);if(abs(va)<.08){o=vec4(0.);return;}
 for(float i=0.;i<uN;i++){float k=sg>0.?ceil(c)+i:floor(c)-i,t=(k-c)*10./va;if(t>min(d,95.))break;vec3 p=uCam+v*t;float y=dot(p,b),l=dot(p,L),h=fract(sin(k*12.9898)*43758.5);
  vec4 n=(texture(tN,vec3(y*.045+h*7.,l*.0045+uT*.0011,h))-.5)*2.,m=(texture(tN,vec3(y*.11+h*3.,l*.011,h+.3))-.5)*2.;float f=n.r+.40*m.g-.34;s+=smoothstep(-.02,.07,f)*(.8+.5*smoothstep(.1,.5,f))*smoothstep(3.,8.,t)*exp(-t*.013)*exp(-max(p.y-3.,0.)*.035);}o=vec4(1.-exp(-s*1.05));}`;

// the sheet in the traveller's hand. What is painted on it already holds the light of the hour, so that is taken off again
export const padV=`out vec2 uvv;out vec3 wp;void main(){uvv=uv;vec4 q=modelMatrix*vec4(position,1.);wp=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`;
export const padF=common+outs+`in vec2 uvv;in vec3 wp;uniform sampler2D tPg;uniform vec3 uNt[2];void main(){vec3 t=texture(tPg,uvv).rgb;vec3 D=-log(clamp(t/vec3(.992,.978,.942),.004,1.))/1.04;float d=dot(D,vec3(.333));D=mix(vec3(d),D,.9);D=max(D-(uNt[0]*.86+uNt[1])*smoothstep(0.,.12,d),0.);oD=vec4(D,1.);oC=vec4(7.52,distance(wp,uCam),0.,0.);}`;

// where the ground lies in shade, seen from above
export const smV=`in vec3 iQ;out vec2 u;uniform vec4 uShC;void main(){u=position.xy;vec2 p=iQ.xy+u*vec2(2.275,1.75)*iQ.z;gl_Position=vec4((p-uShC.xy)/uShC.z*2.,0.,1.);}`;
export const smF=`precision highp float;in vec2 u;out vec4 o;void main(){o=vec4(1.-length(u));}`;
