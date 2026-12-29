export async function bytes(file){
  const response=await fetch('./media/'+file.replace('/_baggrund5.til','/bridge-baggrund5.til'))
  if(!response.ok) throw Error(file)
  return new Uint8Array(await response.arrayBuffer())
}

// Skateboard's volume table, in world frames and mixer units (0..127).
// A negative row stops the music until the next synchronized start.
const levels=[
  [0,0,127,0],[500,0,127,0],[517,127,0,0],[980,127,0,0],
  [1003,0,0,0],[1061,-1,-1,-1],[1062,0,0,127],[1575,0,0,127],
  [1591,127,0,0],[2066,127,0,0],[2080,0,0,0],[2136,-1,-1,-1],
  [2137,0,127,0],[2200,0,127,0],[2320,0,0,0]
]
const music=['beat','first','full']
const ambient=['board_a','board_b','board_c','board_d','wind','tunnel','birds']
export function soundGroup(name){
  if(music.includes(name))return 'music'
  if(name.startsWith('011-'))return 'voice'
  if(['wind','tunnel','birds','crow'].includes(name))return 'environment'
  return 'effects'
}
export class SkateMix {
  buffers={}
  aliases={}
  buffer(name){return this.buffers[this.aliases[name]?.[0]??name]}
  channels=new Map()
  buses={}
  init(){
    this.audio=new AudioContext()
    this.master=this.audio.createGain()
    this.master.connect(this.audio.destination)
    for(const group of ['music','effects','environment','voice']){
      const bus=this.audio.createGain()
      bus.connect(this.master)
      this.buses[group]=bus
    }
  }
  async preload(name){
    const wav=await bytes(name+'.wav')
    this.buffers[name]=await this.audio.decodeAudioData(wav.buffer)
  }
  async load(extra=[]){
    this.init()
    await Promise.all([...new Set([...music,...ambient,...extra])].map(name=>this.preload(name)))
  }
  // Short cues share the ride clock. All buffers are decoded before Start.
  cue(name,loop,volume,offset,onend,group=soundGroup(name)){
    const source=this.audio.createBufferSource(),gain=this.audio.createGain()
    source.buffer=this.buffer(name)
    source.loop=loop
    gain.gain.value=volume
    source.connect(gain).connect(this.buses[group])
    const cue={source,group,loop,src:'./media/'+name+'.wav',ended:false,
      setGain(value){gain.gain.value=value},
      stop(){source.stop();cue.ended=true;onend(cue)}}
    source.onended=()=>{cue.ended=true;onend(cue)}
    source.start(0,loop?offset%source.buffer.duration:offset)
    return cue
  }
  stop(names=[...this.channels.keys()]){
    for(const name of names){
      this.channels.get(name)?.source.stop()
      this.channels.delete(name)
    }
  }
  mix(names,values){
    const now=this.audio.currentTime
    for(const [i,name] of names.entries()){
      if(!this.channels.has(name)){
        const source=this.audio.createBufferSource(),gain=this.audio.createGain()
        source.buffer=this.buffer(name)
        source.loop=true
        gain.gain.value=0
        source.connect(gain).connect(this.buses[soundGroup(name)])
        source.start(now)
        this.channels.set(name,{source,gain})
      }
      this.channels.get(name).gain.gain.setTargetAtTime(values[i]/127,now,.008)
    }
  }
  draw(frame,classic=false){
    const i=levels.findIndex(row=>row[0]>=frame)
    if(classic)this.mix(music,frame>=1000&&frame<2180?[0,0,127]:frame>=517&&frame<1000?[127,0,0]:[0,127,0])
    else if(i<0||levels[i][1]<0)this.stop(music)
    else {
      const from=levels[Math.max(0,i-1)],to=levels[i]
      const t=i?(frame-from[0])/(to[0]-from[0]):1
      this.mix(music,music.map((_,k)=>Math.round(from[k+1]*(1-t)+to[k+1]*t)))
    }
    const bridge=(frame>=517&&frame<1000)||(frame>=1590&&frame<2072)
    const tunnel=(frame>=1000&&frame<1063)||(frame>=2072&&frame<2137)
    this.mix(ambient,bridge?[0,0,0,60,127,0,0]:tunnel?[0,0,0,0,0,127,0]:[50,50,50,0,0,0,70])
  }
}

// LZSS, 4096-byte window. Each frame is independently compressed.
export async function film(name,data){
  const a=data||await bytes(name+'.lzp'), v=new DataView(a.buffer)
  const count=v.getUint32(0,true), width=v.getUint32(4,true)||320, height=v.getUint32(8,true)||240
  const table=a.length-count*4, pixels=new Uint8Array(width*height)
  // Some early streams (Hugolyn) have length-prefixed frames only.
  const offsets=new Uint32Array(count)
  let next=800
  for(let k=0;k<count;k++){
    offsets[k]=next
    next+=4+v.getUint32(next,true)
    if(next>a.length)throw Error('Invalid LZP '+name+' #'+k)
  }
  if(next!==a.length&&next!==table)throw Error('Invalid LZP index '+name)
  const image=new ImageData(width,height), rgba=new Uint32Array(image.data.buffer)
  const palette=Uint32Array.from({length:256},(_,i)=>0xff000000|v.getUint32(32+i*3,true))
  function draw(ctx,k){
    let i=offsets[k]+4, n=0
    while(n<pixels.length){
      let flags=a[i++]
      for(let bit=1;bit<=128 && n<pixels.length;bit*=2){
        if(flags&bit) pixels[n++]=a[i++]
        else {
          const pos=a[i++]|((a[i]&240)<<4), len=(a[i++]&15)+3
          let source=n-1-((n-19-pos)&4095)
          // CoreW32DLL starts each frame with a window filled with 0x20.
          // Only references before the frame use it. Index 0 is a valid pixel.
          for(let j=0;j<len;j++,source++) pixels[n++]=source<0?0x20:pixels[source]
        }
      }
    }
    for(let j=0;j<n;j++) rgba[j]=palette[pixels[j]]
    ctx.putImageData(image,0,0)
  }
  return {count,draw,palette,ms:1000/(v.getUint32(12,true)||25)}
}

// CGFF uses cropped frames and runs of transparent, literal or repeated pixels.
export async function sprites(name,data,shared){
  const a=data||await bytes(name+'.cgf'), view=new DataView(a.buffer)
  const word=i=>view.getInt32(i,true), base=28+word(12), pal=base+word(16)
  const colors=(shared&&(!word(20)||word(pal+4)===0x10101))?shared:Uint32Array.from({length:256},(_,k)=>{
    const p=pal+4*k
    return 0xff000000|(a[p]<<16)|(a[p+1]<<8)|a[p+2]
  })
  const frames=Array.from({length:word(8)},(_,k)=>{
    const h=28+24*k,x=word(h),y=word(h+4),w=word(h+8),height=word(h+12)
    if(w<=0||height<=0)return ()=>{}
    let canvas,decodedPalette
    function decode(colors){
    decodedPalette=colors
    canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=height
    const img=new ImageData(w,height), out=new Uint32Array(img.data.buffer)
    let i=base+word(h+20)
    for(let row=0;row<height;row++){
      const end=i+word(i)
      i+=4
      let dest=row*w
      while(i<end-2){
        const op=a[i++],len=a[i++]
        if(op===0)dest+=len
        else if(op===1)for(let r=0;r<len;r++){
          const color=colors[a[i++]]
          out[dest++]=(color&0xffffff)|(a[i++]<<24)
        }
        else if(op===3)for(let r=0;r<len;r++)out[dest++]=colors[a[i++]]
        else if(op===4){out.fill(colors[a[i++]],dest,dest+len);dest+=len}
        else throw Error(name+' #'+k)
      }
      i=end
    }
    canvas.getContext('2d').putImageData(img,0,0)
    }
    const draw=(ctx,dx=0,dy=-16,palette=colors)=>{
      if(decodedPalette!==palette)decode(palette)
      ctx.drawImage(canvas,x+dx,y+dy)
    }
    return Object.assign(draw,{x,y,w,h:height}, {bitmap(){if(decodedPalette!==colors)decode(colors);return canvas}})
  })
  frames.palette=colors
  return frames
}

export function tiles(a){
  const view=new DataView(a.buffer),declared=view.getUint16(6,true)
  const base=800+600*(declared+2)
  // Both trailer entries usually repeat the first or last frame. Wild River
  // also stores distinct pictures there, including the third route map.
  const table=new Uint16Array(a.buffer,800,(declared+2)*300)
  const tail=table.subarray(declared*300,declared*300+300)
  const same=i=>tail.every((tile,j)=>tile===table[i*300+j])
  const count=declared+Number(!same(0)&&!same(declared-1)&&same(declared+1))
  const palette=Uint32Array.from({length:256},(_,i)=>0xff000000|view.getUint32(32+i*3,true))
  const image=new ImageData(320,240),rgba=new Uint32Array(image.data.buffer)
  function draw(ctx,k){
    for(let j=0;j<300;j++){
      let src=base+256*table[k*300+j],dst=Math.floor(j/20)*5120+j%20*16
      for(let y=0;y<16;y++,dst+=320)
        for(let x=0;x<16;x++)rgba[dst+x]=palette[a[src++]]
    }
    ctx.putImageData(image,0,0)
  }
  return {count,draw,palette}
}


