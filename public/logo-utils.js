(function(root){
'use strict';
function bounds(data,width,height){
 let left=width,top=height,right=-1,bottom=-1;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(data[(y*width+x)*4+3]>8){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y)}
 return right<0?{x:0,y:0,w:width,h:height}:{x:left,y:top,w:right-left+1,h:bottom-top+1};
}
root.BrandLogo={bounds};
if(typeof document==='undefined')return;
const cache=new Map();
function trim(src){
 if(cache.has(src))return cache.get(src);
 const work=new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{try{const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);const b=bounds(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);const out=document.createElement('canvas');out.width=b.w;out.height=b.h;out.getContext('2d').drawImage(canvas,b.x,b.y,b.w,b.h,0,0,b.w,b.h);resolve({src:out.toDataURL('image/png'),ratio:b.w/b.h})}catch(e){reject(e)}};image.onerror=reject;image.src=src});
 cache.set(src,work);if(cache.size>20)cache.delete(cache.keys().next().value);return work;
}
root.BrandLogo.trim=trim;
function refresh(){document.querySelectorAll('.pp-logo img,.sidebar-brand img').forEach(img=>{if(!img.src.startsWith('data:image/')||img.dataset.logoSource===img.src)return;const src=img.src;img.dataset.logoSource=src;trim(src).then(result=>{if(img.src!==src)return;img.dataset.logoSource=result.src;img.src=result.src;if(img.closest('.pp-logo'))img.style.height=result.ratio>3?'48px':'86px'}).catch(()=>{})})}
new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});refresh();
})(globalThis);
