// Plays the whole game (rules + pictures) with a bot and saves pictures at chosen moments.
const cv=require('./cv');const L=require('./load');
exports.make=(o={})=>{const ctx=L(['base.js','sim.js','people.js','street.js','vehicles.js','avenue.js','game.js'],{document:cv.document,Path2D:cv.Path2D});const PF=ctx.PF;const c=cv.createCanvas(o.W||1280,720),g=c.getContext('2d');
 const G=new PF.Game({lang:o.lang||'en',seed:o.seed||5,best:o.best||0});return{PF,c,g,G,shot:f=>{G.render(g,o.W||1280);cv.save(c,f)}}};
