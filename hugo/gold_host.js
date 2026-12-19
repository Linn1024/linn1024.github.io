// Browser equivalents of the Gold video, keyboard, audio and session services.
// When an explosion freezes the scrolling mine at the loop boundary,
// the phase keeps requesting the next background without advancing it.
import {dialogue} from './dubbing.js'
export function pictureIndex(file,k,count){
 return file==='baggrund_m.sand4' && k===count ? 0 : k
}
export function host(t){
 const {ctx,graphics,movies}=t
 const clips=new Map(),streams=new Map(),voices=new Set(),levels=new Map()
 const arrows=new Set(['pile','arrows','hugopile','slutpile'])
 const mapping={4:0x14b,6:0x14d,8:0x148,2:0x150,5:0x4c,0:0xb}
 const buttons={Right:6,Left:4,Up:8,Down:2,Fire:5,Map:0,Action1:5,Action3:0}
 // Dolmen has distinct controls for calling the lift and riding it.
 if(t.game==='dolmen')Object.assign(buttons,{Action1:9,Action2:3})
 let ms=40,code=0,key=-1,ttl=0,ended=false,draws=0,now=0
 let film=null,finalResult
 const forest=t.game==='forest'
 let rockFrame=false
 let held=false,sampled=false
 let speech=null
 let clock=0,mode=Number(t.hard)
 const settings={PlayMode:mode,OneScore:t.score||0,Players:1,OneLifes:3,EndScene:0}
 function paint(file,k,x=0,y=0){
  // Hold each new boulder frame for two ticks, including in gallery exports.
  // HUD-only draws and the following dialogue keep the normal Forest rate.
  if(forest&&(file==='hugo-rock'||file==='hgrock'))rockFrame=true
  // The bonus rounds retain the previous life count even on failure.
  if(t.game==='ropeoutro'&&(file==='caselive'||file==='casedie'))finalResult=file==='caselive'
  if(t.game==='key'&&(file==='kugleend'||file==='gitter'))finalResult=file==='kugleend'
  if(t.game==='witch'&&file==='timeout')finalResult=false
  if(draws===now)t.pad?.reset()
  draws++
  // 108B sequences 445200 / 4452C8 play the chosen animal two
  // frames after the lock clicks, even if the guess was wrong.
  if(t.classic&&t.game==='logbridge'&&file==='outro-code-lock'&&(k===24||k===7)){
   audio(k===24?'frog':'owl',-1,'lock-animal')
  }
  if(t.classic?.flight?.paint(ctx,file))return
  if(!ctx)return
  const film=movies[file]
  if(film){
   k=pictureIndex(file,k,film.count)
   if(k>=0&&k<film.count){film.draw(ctx,k)}
   return
  }
  if(speech){
   const pose=speech.pose()
   if(pose?.[0]===file)k=pose[1]
  }
  const img=graphics[file.startsWith('@')?file.slice(1):file]?.[k]
  if(!img||!img.w||!t.showArrows&&arrows.has(file))return
  const clip=clips.get(file)
  if(clip){
   ctx.save()
   ctx.beginPath()
   // Gold clip bounds exclude the right and bottom sprite-sheet separators.
   ctx.rect(clip[0],clip[1],clip[2]-clip[0],clip[3]-clip[1])
   ctx.clip()
  }
  t.pad?.register(file,k,img,x,y,clip)
  img(ctx,x,y)
  if(clip)ctx.restore()
 }
 function fill(i){
  if(!ctx)return
  const v=(graphics.plane||graphics.hillsday||graphics.trackcb)?.palette?.[i]||0
  ctx.fillStyle='rgb('+(v&255)+','+(v>>8&255)+','+(v>>16&255)+')'
  ctx.fillRect(0,0,320,240)
  draws++
 }
 // Core groups multiple simultaneous voices under the same channel number.
 function audio(file,volume,channel,offset=0){
  if((t.classic||t.galleryVersion?.())&&t.game==='dolmen'&&file==='skull-open')return
  if(!t.audio?.[file])return
  if(!t.gallery&&/^\d{3}-/.test(file))speech=dialogue(file,t.sync)
  const loop=t.loops.has(file)
  if(loop&&playing(file,channel))return
  const gain=volume<0?1:Math.min(1,volume/127)
  const player=t.sound(file,loop,gain*(levels.get(channel)??1),offset)
  const duration=t.durationMs?.[file]
  const until=loop||!duration?Infinity:clock+duration-offset*1000
  const voice={file,player,channel,gain,until}
  voices.add(voice)
  ;(player.source||player).addEventListener('ended',()=>voices.delete(voice),{once:true})
 }
 function volume(channel,value){
  const level=Math.max(0,Math.min(1,value/127))
  levels.set(channel,level)
  for(const v of voices)if(v.channel===channel)v.player.setGain(v.gain*level)
 }
 function discard(v){v.player.stop();voices.delete(v)}
 function stop(channel){
  for(const v of voices)if(v.channel===channel)discard(v)
 }
 function stopFile(file){
  if(speech?.file===file)speech=null
  for(const v of voices)if(v.file===file)discard(v)
 }
 function stopAll(){
  speech=null
  for(const v of voices)discard(v)
  levels.clear()
 }
 function playing(file,channel){
  for(const v of voices)if(v.file===file&&(channel===undefined||channel===v.channel)&&!v.player.ended&&clock<v.until)return true
  return false
 }
 function label(name,value,x,y){
  if(!ctx)return
  const digits=graphics[name]
  if(digits?.length===10&&/^\d+$/.test(value)){
   for(const c of [...value].reverse()){
    const glyph=digits[Number(c)]
    x-=glyph.w
    if(glyph.w)ctx.drawImage(glyph.bitmap(),x,y)
   }
   return
  }
  ctx.save()
  ctx.fillStyle='white'
  ctx.font='bold 12px monospace'
  ctx.textAlign=x===160?'center':'right'
  ctx.fillText(value,x,y+12)
  ctx.restore()
 }
 return {settings,label,paint,clips,fill,streams,volume,stopAll,stop,stopFile,audio,playing,
  foreground(...args){const loop=streams.get('bird_loop');if(loop)loop.pose=args;else this.paint(...args)},
  startFilm(name){film={name,start:clock,frame:-1}},
  // Forest uses SetupPoll(2,20). The scheduler compares integer milliseconds
  // and skips the callback while timeGetTime() <= previous + period.
  time(v){if(v>0&&v<=500)ms=forest?v+1:v},
  get ms(){return rockFrame?2*ms:(speech?.interval(ms)??ms)},get clock(){return clock},get ended(){return ended},
  get code(){return code},check(name){return key!==-1&&(buttons[name]===key||name===String(key))},
  key(n,physical=false){
   key=n;code=mapping[n]??n+1
   held=physical&&(t.continuousKeys||forest&&(n===8||n===2))
   sampled=false
   // Forest samples the directions every other tick, even when it draws
   // on both ticks. Keep a tap for one polling period, never a whole scene.
   ttl=forest?2:t.game==='plane'?Infinity:1
  },
  sampled(n){if(forest&&key===n)sampled=true},
  release(n){
   if(n!==undefined&&key!==n)return
   held=false
   if(forest){
    if(sampled||n===undefined){ttl=0;key=-1;code=0}
   }else ttl=1
  },
  before(state){
   state.fill(0,0,t.game==='stones'?512:400)
   if(key>=0&&!(t.classic?.flight&&key===0)){state[code]=1;state[key===0?0x52:code&255]=1;state[key===0?11:key+1]=1}
   now=draws
   speech?.advance(ms)
   clock+=rockFrame?2*ms:ms
   rockFrame=false
  },
  after(){
   // Wild River runs the looping film independently of the mouth poses.
   const roll=streams.get('bird_loop')
   if(roll){
    const k=Math.floor((clock-roll.start)/(movies.bird_loop.ms||40))%movies.bird_loop.count
    this.paint('bird_loop',k)
    if(roll.pose)this.paint(...roll.pose)
   }
   if(film){
    const k=Math.floor((clock-film.start)/(movies[film.name].ms||40))
    if(k>=t.count(film.name))film=null
    else if(k!==film.frame){film.frame=k;this.paint(film.name,k)}
   }
   if(forest){
    if(ttl)ttl--
    if(!held&&(sampled||!ttl)){key=-1;code=0}
   }else if(!held&&ttl&&draws!==now&&!--ttl){key=-1;code=0}

   if(t.classic?.flight?.landed&&!ended){
    ended=true
    t.complete?.(true,t.classic.flight.points)
   }
   if(settings.StartName&&!ended){
    ended=true
    t.complete?.(finalResult??(settings.OneLifes>0),settings.OneScore)
   }
  },
  get draws(){return draws}
 }
}
