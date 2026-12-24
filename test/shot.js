// node shot.js light seed "events:delay,..." out lang
const [,,k,seed,ev,out,lang,hold]=process.argv;const F=require('./film').make({seed:+seed,lang:lang||'en',best:120});const {Bot}=require('./bots');const {G}=F;
const b=new Bot(hold==='idle'?{react:.3,want:9}:{react:.55,want:6});G.update(.5,{});G.update(1/60,{ok:true});G.sim.n=+k-1;G.sim.van.v=13;G.sim.nextLight();G.sim.ride();G.day=+k;
let want=ev.split(',').map(e=>{const[a,d]=e.split(':');return{a,d:+d||0,at:null}}),t=0,n=0;const on=G.on.bind(G);G.on=e=>{for(const w of want)if(w.at===null&&(w.a===e.k||w.a===e.k+(e.rank??''))){w.at=t+w.d}on(e)};
while(t<70&&want.some(w=>!w.done)){let a=b.act(G.sim);if(hold==='idle'&&G.sim.phase==='green')a={x:G.sim.gt>1.6?-1:0,z:0};G.update(1/60,a);t+=1/60;if(want.some(w=>w.a==='over')&&G.mode==='over'&&want.find(w=>w.a==='over').at===null){want.find(w=>w.a==='over').at=t+want.find(w=>w.a==='over').d}
 for(const w of want)if(!w.done&&w.at!==null&&t>=w.at){w.done=1;F.shot(`/tmp/${out}${n++}.png`);console.log(out,w.a,t.toFixed(1),G.sim.phase,G.sim.n)}}
