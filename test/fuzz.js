// Random keys for many minutes of play: nothing may break, freeze or turn into NaN.
const F=require('./film').make({seed:+process.argv[2]*1000});const {G,g,PF}=F;const r=new PF.Rng(+process.argv[2]+99);let inp={},hold=0,overs=0,lights=0,maxStill=0,still=0,pk='';const t0=Date.now();let f=0,renders=0;
G.update(.5,{});G.update(1/60,{ok:true});
while(Date.now()-t0<25000){if(hold--<=0){hold=r.i(3,60);inp={x:r.pick([-1,-1,0,1,1]),z:r.pick([-1,0,0,1])}}
 const a={...inp,jump:r.n()<.03,ok:G.mode!=='play'&&r.n()<.05};const dt=r.n()<.01?.09:1/60;G.update(dt,a);f++;const s=G.sim,p=s.p;
 for(const v of [p.x,p.z,p.y,p.vx,p.vz,s.van.x,s.van.v,G.cam,G.zoom,s.money])if(!isFinite(v))throw Error('NaN '+f);
 if(p.z<0||p.z>10.6||p.y<-.01)throw Error('out '+p.z);const k=G.mode+s.phase+s.n;if(k===pk)still+=dt;else still=0;pk=k;if(still>maxStill){maxStill=still;var where=k}if(G.mode==='over'&&G.overT<dt*1.5){overs++;lights+=G.over.lights}
 if(f%900===0){G.render(g,r.pick([1000,1280,1640]));renders++}}
console.log('seed',process.argv[2],'min',(f/3600).toFixed(0),'games',overs,'lights',lights,'longest one state',maxStill.toFixed(1),where,'renders',renders);
