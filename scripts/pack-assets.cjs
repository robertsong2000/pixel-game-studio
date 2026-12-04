#!/usr/bin/env node
// Produce a new asset bundle. Inputs are kept untouched.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const [manifest,out,format='inline']=process.argv.slice(2);
if(!manifest || !out || !['inline','files'].includes(format))throw Error('Usage: node pack-assets.cjs manifest.json NEW_DIR inline|files');
const src=JSON.parse(fs.readFileSync(manifest,'utf8')),seen=new Set(),files=[];
assert(['procedural','ai','hybrid'].includes(src.mode),'Unknown mode');
assert(Array.isArray(src.assets)&&src.assets.length,'Provide an asset list');
const result={mode:src.mode,assets:src.assets.map(a=>{
 const {key,source,anchor=[.5,1]}=a;
 assert(typeof key==='string'&&/^[a-z][a-z0-9_.-]*$/.test(key)&&!seen.has(key),'Invalid or duplicate key '+key);
 seen.add(key);
 assert(['ai','provided','procedural'].includes(source),'Invalid source for '+key);
 assert(Array.isArray(anchor)&&anchor.length===2&&anchor.every(n=>Number.isFinite(n)&&n>=0&&n<=1),'Invalid anchor for '+key);
 const data={key,source,anchor};
 if(source==='procedural'){
   assert(typeof a.generator==='string'&&a.generator.length&&!a.file,'Specify generator only for '+key);
   return {...data,generator:a.generator};
 }
 const png=fs.readFileSync(path.resolve(path.dirname(manifest),a.file));
 assert(png.length>=33&&png.subarray(0,8).toString('hex')==='89504e470d0a1a0a'&&png.toString('ascii',12,16)==='IHDR','PNG required for '+key);
 const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
 const {frameWidth=width,frameHeight=height}=a;
 assert([width,height,frameWidth,frameHeight].every(n=>Number.isSafeInteger(n)&&n>0)&&width%frameWidth===0&&height%frameHeight===0,'Invalid frame grid for '+key);
 const count=(width/frameWidth)*(height/frameHeight);
 assert(a.count===undefined||a.count===count,'Frame count mismatch for '+key);
 const file=key+'.png';
 if(format==='files')files.push([file,png]);
 return {...data,width,height,frameWidth,frameHeight,count,url:format==='inline'?'data:image/png;base64,'+png.toString('base64'):file};
})};
const gen=result.assets.some(a=>a.source==='procedural'),img=result.assets.some(a=>a.source!=='procedural');
assert(src.mode==='hybrid'?gen&&img:src.mode==='procedural'?!img:!gen&&result.assets.some(a=>a.source==='ai'),'Asset sources do not match '+src.mode);
fs.mkdirSync(out);
for(const [name,bytes] of files)fs.writeFileSync(path.join(out,name),bytes,{flag:'wx'});
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(result,null,2),{flag:'wx'});
console.log(result.mode,format,result.assets.length,'assets');
