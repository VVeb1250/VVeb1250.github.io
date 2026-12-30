// Slow generative music and the sound of the land. Nothing is recorded.
const SC=[[0,2,4,7,9],[0,2,5,7,9],[0,3,5,7,10],[0,2,4,7,11]];
export class Sound{constructor(){this.on=true;this.nx=0}
 start(ctx,to){if(this.c){this.c.resume?.();return}const c=this.c=ctx,m=this.m=c.createGain();m.gain.value=0;m.connect(to);
  const n=c.sampleRate*3.6,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}const v=this.v=c.createConvolver();v.buffer=b;const w=c.createGain();w.gain.value=.55;v.connect(w);w.connect(m);this.dry=c.createGain();this.dry.gain.value=.7;this.dry.connect(m);
  this.nx=c.currentTime+1;this.bar=0}
 set(v){this.on=v;if(this.c){this.m.gain.cancelScheduledValues(this.c.currentTime);this.m.gain.setTargetAtTime(v?.8:0,this.c.currentTime,.4)}}
 hz(n){return 196*Math.pow(2,n/12)}
 note(f,t,a,len,kind,to){const c=this.c,g=c.createGain(),p=c.createStereoPanner?.();g.gain.setValueAtTime(0,t);if(kind=='pad'){g.gain.linearRampToValueAtTime(a,t+len*.4);g.gain.linearRampToValueAtTime(0,t+len)}else{g.gain.linearRampToValueAtTime(a,t+.012);g.gain.exponentialRampToValueAtTime(.0004,t+len)}
  for(const[m,v,d]of kind=='pad'?[[1,.5,-4],[1,.5,5],[2,.12,0]]:[[1,.8,0],[2,.18,2],[3.01,.07,0]]){const o=c.createOscillator(),q=c.createGain();o.type=kind=='pad'&&m==1?'triangle':'sine';o.frequency.value=f*m;o.detune.value=d;q.gain.value=v;o.connect(q);q.connect(g);o.start(t);o.stop(t+len+.05)}
  let e=g;if(p){p.pan.value=Math.random()*1.2-.6;g.connect(p);e=p}e.connect(this.v);if(kind!='pad')e.connect(this.dry)}
 chirp(t,night){const c=this.c,n=night?5:2+Math.floor(Math.random()*4),b=night?4100:2100+Math.random()*1500;for(let i=0;i<n;i++){const o=c.createOscillator(),g=c.createGain(),s=t+i*(night?.055:.13+Math.random()*.05);o.frequency.setValueAtTime(b,s);if(!night)o.frequency.exponentialRampToValueAtTime(b*(.8+Math.random()*.6),s+.09);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(night?.006:.014,s+.015);g.gain.linearRampToValueAtTime(0,s+(night?.04:.1));o.connect(g);g.connect(this.v);o.start(s);o.stop(s+.15)}}
 chime(k=0){if(!this.c||!this.on)return;const t=this.c.currentTime+.05;[0,4,7,12].forEach((n,i)=>this.note(this.hz(n+12+k),t+i*.16,.10,3.2,'bell'))}
 stone(i){if(this.c&&this.on)this.note(this.hz([0,2,4,7,9,12,14,16][i%8]+12),this.c.currentTime+.02,.12,3.5,'bell')}
 // e: root, night 0..1, wind, water, rain, birds
 tick(e){const c=this.c,t=c.currentTime;
  if(t<this.nx-.6)return;const sc=SC[e.night>.5?2:Math.floor(this.bar/12)%2?1:e.root%2?3:0],B=7.2,T0=Math.max(this.nx,t+.05),R=e.root+(this.bar%4==2?5:this.bar%4==3?-3:0);const P=k=>sc[((k%5)+5)%5]+12*Math.floor(k/5);
  [0,2,4].forEach((k,i)=>this.note(this.hz(R-12+P(k+(this.bar%3))),T0+i*.25,.05,B*1.35,'pad'));this.note(this.hz(R-24),T0,.06,B*1.2,'pad');
  let k=Math.floor(Math.random()*5)+3;for(let u=0;u<8;u++)if(Math.random()<(e.night>.5?.34:.46)){k=Math.max(1,Math.min(11,k+Math.floor(Math.random()*5)-2));this.note(this.hz(R+P(k)),T0+u*B/8+Math.random()*.04,.05+Math.random()*.035,3.4,'bell')}
  if(e.birds>.05)for(let i=0;i<2;i++)if(Math.random()<e.birds)this.chirp(T0+Math.random()*B,false);if(e.night>.6&&e.birds>.05)for(let i=0;i<5;i++)this.chirp(T0+i*1.4+Math.random()*.3,true);this.bar++;this.nx=T0+B+(this.bar%4==0?26+Math.random()*24:0)}
}
