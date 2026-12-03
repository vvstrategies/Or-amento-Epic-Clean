import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {Jimp} from 'jimp';
import {trimLogo} from '../backend/brand-logo.js';
import {createApp} from '../backend/app.js';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'brand-logo-'));
const image=new Jimp({width:100,height:100,color:0});
for(let y=25;y<75;y++)for(let x=10;x<90;x++)image.setPixelColor(0x007744ff,x,y);
const logo=await image.getBase64('image/png');
const trimmed=await trimLogo(logo);
assert.equal(trimmed.width,80);assert.equal(trimmed.height,50);
const system=createApp({dataDir:dir,origin:'http://localhost'});
const server=system.app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const http=await import('node:http');
const get=(url="/brand-icon.png")=>new Promise((resolve,reject)=>{http.get({hostname:'127.0.0.1',port:server.address().port,path:url,headers:{Host:'localhost'}},r=>{const chunks=[];r.on('data',c=>chunks.push(c));r.on('end',()=>resolve({status:r.statusCode,headers:r.headers,body:Buffer.concat(chunks)}))}).on('error',reject)});
try{
 assert.equal((await get()).status,302);
 system.repo.setConfig('settings',{company:{logo}});
 system.repo.setConfig('settings',{company:{logo,name:'Epic Clean',primaryColor:'#00563f',accentColor:'#d8ad00',email:'private@example.com'}});
 const branding=await get('/api/brand');assert.equal(branding.status,200);
 assert.deepEqual(JSON.parse(branding.body),{name:'Epic Clean',primaryColor:'#00563f',accentColor:'#d8ad00',logoUrl:'/brand-icon.png'});
 const result=await get();assert.equal(result.status,200);assert.equal(result.headers['content-type'],'image/png');
 const favicon=await Jimp.read(result.body);assert.equal(favicon.width,192);assert.equal(favicon.height,192);assert.equal(favicon.bitmap.data[3],0);
 assert.equal((await get()).headers.etag,result.headers.etag);
 system.repo.setConfig('settings',{company:{logo:''}});assert.equal((await get()).status,302);
 console.log('PASS: logo transparent margins, proportional crop, public favicon, transparent padding and updated company logo.');
}finally{await new Promise(r=>server.close(r));system.repo.close();fs.rmSync(dir,{recursive:true,force:true})}
