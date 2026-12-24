const {createCanvas,GlobalFonts,Path2D,Image}=require('@napi-rs/canvas');const path=require('path'),fs=require('fs');
const F=path.join(__dirname,'../fonts');
console.error('fonts',!!GlobalFonts.registerFromPath(F+'/lilita-one.woff2','Lilita One'),!!GlobalFonts.registerFromPath(F+'/nunito-800.woff2','Nunito'));
exports.createCanvas=createCanvas;exports.Path2D=Path2D;
exports.document={createElement:()=>{const c=createCanvas(1,1);return c}};
exports.save=(c,f)=>fs.writeFileSync(f,c.toBuffer('image/png'));
