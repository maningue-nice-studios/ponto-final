// Plays the rules without pictures. skill: reaction time, steering, when it leaves the stall.
const {PF}=require('./load')(['base.js','sim.js']);
class Bot{constructor(o){Object.assign(this,{react:.25,want:3,onWarn:false,clumsy:0},o);this.leave=null;this.jb=0}
 act(s){const p=s.p,K=PF.K,v=s.van,inp={x:0,z:0,jump:false};
  if(s.phase==='red'&&p.inVan&&!p.count){if(s.rt>this.react)inp.z=1;this.go=false;this.leave=null;return inp}
  if(p.inVan)return inp;
  const cue=s.phase==='green'?s.gt:(this.onWarn&&s.warned?s.rt-(s.T-1.5):-1);
  if(!this.go&&p.count>0&&(p.count>=this.want||cue>this.react))this.go=true;
  if(!this.go&&s.phase==='green'&&s.gt>this.react&&p.count)this.go=true;
  let tx,tz;
  const side=v.z+v.wid/2;
  if(!this.go){tx=s.stall.x-1.7;tz=Math.abs(p.x-tx)>2?7.6:8.5;if(p.z<6.2&&s.L.lane===0){tz=8}}
  else{tx=v.x+K.DOOR-(v.v>1?1.0:0);const near=Math.abs(p.x-(v.x+K.DOOR))<4.5;tz=near?side+.45:(s.L.lane===0?7.4:7.3);}
  // dodge things ahead
  const dir=Math.sign(tx-p.x);
  for(const q of [...s.props.filter(q=>!q.done),...s.peds]){const d=(q.x-p.x)*dir;if(d>0&&d<2.6&&Math.abs(q.z-p.z)<.75&&Math.abs(tx-p.x)>2){tz=q.z+(q.z>8.6?-1.1:1.1);if(q.type&&d<1.25&&d>.7&&s.rng.n&&!this.clumsy)inp.jump=!p.air;break}}
  for(const m of s.motos){const d=m.x-p.x;if(Math.abs(d)<9&&Math.abs(m.z-p.z)<.7&&(d>0||m.v>0))tz=m.z+(m.z>5?1:-1)}
  // our chapa waits in the far lane: use the gap in front of its door
  if(s.L.lane===0){const gx=v.x+K.DOOR+.9,clear=x=>!s.cars.some(c=>c.lane===1&&x-c.x<c.len/2+.45&&c.x-x<c.len/2+.45+c.v*.5);
   if(!this.go&&p.z<6.2){tx=p.z>3?p.x:gx;tz=8}
   if(this.go){if(p.z>6.2){tx=gx-(v.v>1?1.2:0);if(!(Math.abs(p.x-gx)<1.8&&clear(p.x)))tz=6.75;else tz=side+.45}else tz=side+.45}}
  const dx=tx-p.x,dz=tz-p.z;inp.x=Math.abs(dx)>.15?PF.clamp(dx*2,-1,1):0;inp.z=Math.abs(dz)>.12?PF.clamp(dz*2.5,-1,1):0;
  const ddx=Math.abs(p.x-(v.x+K.DOOR));
  if(this.go&&s.phase==='green'&&v.v>.8&&!p.air&&ddx<2.0&&p.z-side<1.7){this.jb+=1/120;if(this.jb>.05){inp.jump=true;this.jb=0}}
  return inp}}
function play(seed,o,max=30){const s=new PF.Sim(seed),b=new Bot(o),log=[];let t=0,last=0,stuck=0,dt=1/120;
 while(t<900&&s.done!==max){s.step(dt,b.act(s));t+=dt;for(const e of s.ev)log.push([t,s.n,e.k,e]);s.ev.length=0;s.onward();if(s.phase==='miss'||s.phase==='over')break;}
 return{s,t,log,lights:s.done|0}}
module.exports={PF,play,Bot};
if(require.main===module){
 const all={child:{react:.6,want:2,clumsy:1},childGreedy:{react:.6,want:6,clumsy:1},ok:{react:.35,want:4},okWarn:{react:.35,want:6,onWarn:true},sharpGreen:{react:.2,want:6},safe:{react:.35,want:1}};
 const name=process.argv[2],o=all[name],N=+process.argv[3]||24,M=11,tries=[],miss=[];const ranks=[0,0,0,0];let secs=0,n=0,money=0,stuck=0;const L=[];
 for(let i=1;i<=N;i++){const g=play(i*77,o,M);L.push(g.lights);if(g.t>=899)stuck++;secs+=g.t;n+=g.lights+1;money+=g.s.money;for(const l of g.log)if(l[2]==='board')ranks[l[3].rank]++;for(let k=1;k<=g.lights+1&&k<=M;k++)tries[k]=(tries[k]|0)+1;if(g.lights<M)miss[g.lights+1]=(miss[g.lights+1]|0)+1}
 L.sort((a,b)=>a-b);console.log(name.padEnd(12),'median',L[N>>1],'s/light',(secs/n).toFixed(1),'money',(money/N)|0,'ranks',ranks.join('/'),'stuck',stuck,'miss% by light',tries.slice(1).map((t,i)=>Math.round(100*(miss[i+1]|0)/t)).join(' '))}
