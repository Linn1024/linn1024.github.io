// Browser equivalents of the Gold video, keyboard, audio and session services.
// When an explosion freezes the scrolling mine at the loop boundary,
// the phase keeps requesting the next background without advancing it.
import {dialogue} from './dubbing.js'
export function pictureIndex(file,k,count){
 return file==='baggrund_m.sand4' && k===count ? 0 : k
}
// Some releases do not poll Space during dialogue. Only advance while
// the same non-interactive sequence is being drawn. Exclude maps and puzzles.
const sequences={
 witch:['dooropen','bombdie','timeout'],
 river:['mund','rockf','outro'],
 swamp:['introspeak','bat1 bat2'],
 forest:['hugo_hello','hugo-rock hgrock msyncrck','branch-groggy branch-speak','hgsaks trap-hurts traptalk','hgkatfly catapult-speak hgkathng hanging_mouth'],
 mountain:['start','hugofall china hugotree treemout','bcrash rocktalk','timeout2 timeout1','endtalk','hugotalk'],
 train:['scrllay','brase','htalest'],
 plane:['intrback introlaunch','flydyna plane_hitground hugo_crashed hugohitbombtalk','flylyn crash_cloud hugocrashedcloud cldsync','gascrash1 gascrash2 gascrash3 gascrash4 gascrash5','cataend faldend kranslot hugoout'],
 scuba:['badbrotale2 jump&splash','blaeksekv blaeksekvtale','krabbid bobbleblow','wfall1 wfall2 wfall3 vandmund','emptybaby2','slutsekvens slutsekvenstale2','dykstortale'],
 lumberjack:['mole startmth hghoptilstamme','hugofalderi_final','hugoroterer+v','svup&elgudtilvv svup&elgudtilhv','scyllaspellfin','hghugovenderrundt slutmundframes','bighugobackv'],
 icecavern:['startspk_02tw vendhf3','hoppeforkertvenstre hoppeforkerthojre ramtafboksevenstre ramtafboksehojre ramtafsten','sluttale','hugobig'],
 labyrinth:['intropic','hblownr2','hugoturnswagon hugowagonspeak','faldegennemhul faldened2 riverhead','hugobig'],
 cliffhanger:['introback introspeak','gargdie gargspeak','diespeak','stonedie stonespeak','dynadie dynspeak','flamedie flamespeak','goatdiev goatdieh','timesup timespeak','outro outhugo'],
 minetrack:['intro','intobar intoloft gabemund','end_bad','end_good slutmund'],
 stones:['scyllab scylla eye hugoturn','stenrammersekvensa stenrammersekvensb','netsekvens netsekvenssnak','stenskreda2 stenskredb2 stenskredc2','fangetsync_05'],
 applejack:['intro1','@speak1','intro2 speak2 intro3','outro']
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
 const parts=new Map()
 for(const group of sequences[t.game]||[])for(const name of group.split(' '))parts.set(name,group)
 let section,observed=false,skipPending=0,deferred=null
 function observe(name){
  if(!observed){section=null;observed=true}
  section??=parts.get(name)
 }
 let film=null,finalResult
 const forest=t.game==='forest'
 let rockFrame=false
 let held=false,sampled=false
 let speech=null
 let clock=0,mode=Number(t.hard)
 const settings={PlayMode:mode,OneScore:t.score||0,Players:1,OneLifes:3,EndScene:0}
 let harvesting=false
 let witchScorePalette
 const tilePalettes=new Map()
 function tilePalette(fade){
  if(!tilePalettes.has(fade)){
   const base=graphics.backpic.palette,lit=graphics.pladepal.palette
   const from=fade>0?base:lit,to=fade>0?lit:base,step=Math.abs(fade)
   const palette=base.slice()
   // PLADEPAL changes only the six stone shades in FLISER.
   for(let i=32;i<=37;i++){
    let color=0xff000000
    for(const shift of [0,8,16]){
     const a=from[i]>>>shift&255,b=to[i]>>>shift&255
     color|=(a+Math.max(-step,Math.min(step,b-a)))<<shift
    }
    palette[i]=color
   }
   tilePalettes.set(fade,palette)
  }
  return tilePalettes.get(fade)
 }
 function paint(file,k,x=0,y=0,tileFade){
  if(t.game==='applejack'&&t.orchard&&(file==='mainback'||file==='outro')){
   const active=file==='mainback'
   if(harvesting!==active){harvesting=active;t.orchard(active)}
  }
  // Hold each new boulder frame for two ticks, including in gallery exports.
  // HUD-only draws and the following dialogue keep the normal Forest rate.
  if(forest&&(file==='hugo-rock'||file==='hgrock'))rockFrame=true
  // The bonus rounds retain the previous life count even on failure.
  if(t.game==='ropeoutro'&&(file==='caselive'||file==='casedie'))finalResult=file==='caselive'
  if(t.game==='key'&&(file==='kugleend'||file==='gitter'))finalResult=file==='kugleend'
  if(t.game==='witch'&&file==='timeout')finalResult=false
  if(draws===now)t.pad?.reset()
  observe(file)
  draws++
  // 108B sequences 445200 / 4452C8 play the chosen animal two
  // frames after the lock clicks, even if the guess was wrong.
  if(t.classic&&t.game==='logbridge'&&file==='outro-code-lock'&&(k===24||k===7)){
   audio(k===24?'frog':'owl',-1,'lock-animal')
  }
  if(t.classic?.flight?.paint(ctx,file,k))return
  if(!ctx)return
  const film=movies[file]
  // Both digit sheets use the current scene's palette. In particular,
  // SCORE2 indices 11 and 30 are grey and black only in ENDSCENE.
  if(t.game==='witch'){
   if(film)witchScorePalette=film.palette
   else if(file==='backpic')witchScorePalette=undefined
  }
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
  const digits=file==='score'||file==='score2'
  img(ctx,x,y,tileFade?tilePalette(tileFade):digits?witchScorePalette:undefined)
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
  // 108B triggers the canopy sounds from the movement frames instead.
  if(t.classic?.flight&&(file==='35-knirk'||file==='37-ritzz'))return
  if(!t.audio?.[file])return
  if(deferred&&!t.loops.has(file)){
   deferred.push([file,volume,channel,offset])
   return
  }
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
  // The original routines test the DirectInput space scan code.
  // Keep it separate from held directions.
  skip(step){
   // Some games draw their first scene several ticks after launch.
   if(parts.size&&!draws)for(let i=0;i<12&&!draws&&!ended;i++)step()
   if(!section){
    // Allow for input polling at a lower frequency than the main timer.
    skipPending=8
    return
   }
   const current=section
   for(const v of voices)if(!t.loops.has(v.file))discard(v)
   deferred=[]
   try{
    for(let i=0;i<1200&&!ended&&current===section;i++){
     deferred.length=0
     step()
    }
   }finally{
    const last=deferred
    deferred=null
    if(!ended&&current!==section)for(const args of last)audio(...args)
   }
  },
  before(state){
   state.fill(0,0,t.game==='stones'?512:400)
   // Dolmen polls both the scan table (43EB50) and named actions (43EC67).
   // Its default scan branch 43EBE6 calls the lift, even for Digit2/8.
   // Use the named bindings alone to avoid a second command for each tap.
   if(key>=0&&t.game!=='dolmen'&&!(t.classic?.flight&&key===0)){state[code]=1;state[key===0?0x52:code&255]=1;state[key===0?11:key+1]=1}
   if(skipPending){state[0x39]=1;skipPending--}
   observed=false
   now=draws
   speech?.advance(ms)
   clock+=rockFrame?2*ms:ms
   rockFrame=false
  },
  after(){
   if(draws!==now)skipPending=0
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
