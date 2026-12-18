// Gold still images. Both formats store palette entries as RGB triples.
export function picture(a){
 const v=new DataView(a.buffer,a.byteOffset,a.length)
 const tag=i=>String.fromCharCode(...a.subarray(i,i+4))
 let w,h,rgb,pixels
 if(tag(0)==='mhwa'){
  w=v.getUint16(8);h=v.getUint16(10)
  rgb=32
  pixels=a.subarray(rgb+3*v.getUint16(12))
 }else if(tag(8)==='ILBM'){
  let planes,compressed,start
  for(let i=12;i+8<=a.length;){
   const n=v.getUint32(i+4),p=i+8
   switch(tag(i)){
    case 'BMHD': w=v.getUint16(p);h=v.getUint16(p+2);planes=a[p+8];compressed=a[p+10];break
    case 'CMAP': rgb=p;break
    case 'BODY': start=p;break
   }
   i=p+n+(n&1)
  }
  const stride=Math.ceil(w/16)*2
  const row=new Uint8Array(stride)
  pixels=new Uint8Array(w*h)
  for(let y=0;y<h;y++)for(let bit=0;bit<planes;bit++){
   for(let j=0;j<stride;){
    const n=compressed?v.getInt8(start++):stride-1
    if(n===-128)continue
    const run=n<0?1-n:n+1
    if(j+run>stride)throw Error('Invalid ILBM row')
    if(n<0)row.fill(a[start++],j,j+run)
    else{row.set(a.subarray(start,start+run),j);start+=run}
    j+=run
   }
   for(let x=0;x<w;x++)if(row[x>>3]&(128>>(x&7)))pixels[y*w+x]|=1<<bit
  }
 }else throw Error('Unknown Gold picture')
 if(pixels.length!==w*h||!rgb)throw Error('Bad Gold picture size')
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h)
 for(let i=0;i<pixels.length;i++){
  const p=rgb+3*pixels[i]
  img.data.set([a[p],a[p+1],a[p+2],255],4*i)
 }
 ctx.putImageData(img,0,0)
 return [Object.assign((target,x=0,y=0)=>target.drawImage(canvas,x,y),{x:0,y:0,w,h,bitmap:()=>canvas})]
}
