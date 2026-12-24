const vm=require('vm'),fs=require('fs'),path=require('path');
module.exports=(files,extra={})=>{const ctx=vm.createContext(Object.assign({console,Math,performance,setTimeout,clearTimeout},extra));ctx.window=ctx;ctx.self=ctx;
 for(const f of files)vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',f),'utf8'),ctx,{filename:f});vm.runInContext('globalThis.PF=PF',ctx);return ctx;};
