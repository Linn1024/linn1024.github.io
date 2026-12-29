// Browser equivalents of the Gold video, keyboard, audio and session services.
// When an explosion freezes the scrolling mine at the loop boundary,
// the phase keeps requesting the next background without advancing it.
import {dialogue} from './dubbing.js'
// 103I-1 3FC3, 41DB, 35AC, 378E. Round 40 ms DOS ticks to Gold movie frames.
const fall=[[12,'009-04'],[17,'ia-67'],[17,'ia-68']]
const box=[[0,'009-05'],[4,'ba-22'],[8,'ga-39']]
export const iceCues={
 hoppeforkertvenstre:fall,hoppeforkerthojre:fall,
 ramtafboksevenstre:box,ramtafboksehojre:box,
 ramtafsten:[[0,'009-05'],[4,'da-95'],[11,'ga-39']]
}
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
// 103I-1 diesink: 41 poses at 80 ms, then hold the last image for 1 s.
// Distribute the same duration over Gold's 58 available movie frames.
export function sinkTime(frame){
 return frame>=58?3280+(frame-58)*1000:Math.round(frame*3280/58)
}
// DOS 103I-1 godiewater CAAD–CB04. Gold follows pose 54 with a blank
// 60 ms transition tick, counted inside the three-second final hold.
export const waterFrameMs=k=>k===54?2940:80
// DOS 103I-1 11A23: the fish effect starts with 008-05. The intro
// uses a different sound, though Gold requests zoo-st-lp for both.
export function diveSound(file,channel){
 return file==='zoo-st-lp'&&channel===3?'indfisk-dos':file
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
 let rockFrame=false,turnFrame=0
 const earlyBalloon=t.game==='balloon'&&t.classic&&t.hard&&!t.gallery
 // DOS 105B 1699C..175E8 leaves the last 59 updates for the turn.
 // Platin starts the same cue with 41 display ticks left (979..999).
 const turnMs=earlyBalloon?Math.ceil((t.durationMs?.fanfare||5800)/41):0
 let held=false,sampled=false
 let speech=null
 let clock=0,mode=Number(t.hard)
 const settings={PlayMode:mode,OneScore:t.score||0,Players:1,OneLifes:3,EndScene:0}
 let harvesting=false
 let witchScorePalette
 // Gate frames update just one arrow. Keep the clean panel to erase
 // the white outline, which is larger than the normal arrow.
 let gatePanel,gateFlash=0,atGate=false,gateOpened=false
 function gateTick(){
  if(gateFlash&&!--gateFlash&&gatePanel)ctx.putImageData(gatePanel,15,18)
 }
 function gateScore(score){
  if(!ctx||!graphics.score)return
  if(!gateScore.bg)gateScore.bg=ctx.getImageData(140,0,180,40)
  ctx.putImageData(gateScore.bg,140,0)
  let x=314
  for(const d of String(score).split('').reverse()){
   const digit=graphics.score[d]
   x-=digit.w
   digit(ctx,x-digit.x,4-digit.y)
  }
 }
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
 // Gold supplies four fields. The first is the entire thousands quotient,
 // so values >= 10000 cannot be used directly as sprite indices.
 let diveScore=0
 function diveDigit(k,x,y){
  diveScore=x===0?k:10*diveScore+k
  if(x!==72)return
  const old=t.classic||t.galleryVersion?.()
  // DOS 103I-1: 134CD calls the six-column %6d renderer at 2A828.
  const digits=String(diveScore).padStart(old?1:4,'0')
  const left=old?144-24*digits.length:0
  for(let i=0;i<digits.length;i++)graphics.tal[digits[i]](ctx,left+24*i,y)
 }
 let sinkMs=0,lastSink=-1
 let riverKey=-1,riverFinish=false,riverHud=[],readingHud=false
 function paint(file,k,x=0,y=0,tileFade){
  if(t.game==='lumberjack'&&(t.classic||t.galleryVersion?.())){
   if(file==='hugofalderi_final'&&!t.gallery)sinkMs=waterFrameMs(k)
   if(file==='hugoroterer+v'&&!t.gallery){
    // Replace the first loop pose with the final still.
    const hold=lastSink===57&&k===44
    sinkMs=hold?1000:sinkTime(k+1)-sinkTime(k)
    if(hold)k=57
    lastSink=k
   }
   // DOS keeps the wooded river through the last log and the victory speech.
   if(file==='numbers'){
    if(!readingHud)riverHud=[]
    riverHud.push([k,x,y])
   }
   readingHud=file==='numbers'
   if(file==='kulisse'){
    riverFinish=true
    if(ctx){
     movies.skov.draw(ctx,k%24)
     graphics.vand[k%24](ctx,0,0)
     for(const [digit,dx,dy] of riverHud)graphics.numbers[digit]?.(ctx,dx,dy)
    }
    return
   }else if(file==='pile'&&riverFinish)return
   else if(file==='eng'||file==='skov-eng_overg'||file==='eng-skov_overg'){
    file='skov'
    k%=24
   }else if(file==='skov'||file==='mole')riverFinish=false
   else if(file.startsWith('engsvup')||file.endsWith('eng-zoomclip'))file=file.replace('eng','skov')
  }
  if(t.game==='applejack'&&t.orchard&&(file==='mainback'||file==='outro')){
   const active=file==='mainback'
   if(harvesting!==active){harvesting=active;t.orchard(active)}
  }
  // Hold each new boulder frame for two ticks, including in gallery exports.
  // HUD-only draws and the following dialogue keep the normal Forest rate.
  if(earlyBalloon){
   if(file==='background'||file==='background2')turnFrame=k>=979?1+k-979:0
   else if(turnFrame&&file==='3dstand'){
    file='hugo_setilbage'
    k=Math.min(2,turnFrame-1)
   }else if(movies[file])turnFrame=0
  }
  if(forest&&(file==='hugo-rock'||file==='hgrock'))rockFrame=true
  // The bonus rounds retain the previous life count even on failure.
  if(t.game==='ropeoutro'&&(file==='caselive'||file==='casedie'))finalResult=file==='caselive'
  if(t.game==='key'&&(file==='kugleend'||file==='gitter'))finalResult=file==='kugleend'
  if(t.game==='witch'&&file==='timeout')finalResult=false
  if(t.classic&&t.game==='dolmen'&&file.includes('+tunnel')&&!playing('water-dos'))
   audio('water-dos',-1,'cave-water')
  if(!t.gallery&&file==='scyllaspellfin'&&k===20)audio('st-scylla',-1,'spell')
  if(file==='slutbane'){gatePanel=null;gateFlash=0;gateScore.bg=null}
  if(draws===now&&!(gatePanel&&t.game==='icecavern'))t.pad?.reset()
  observe(file)
  draws++
  // 108B sequences 445200 / 4452C8 play the chosen animal two
  // frames after the lock clicks, even if the guess was wrong.
  if(t.classic&&t.game==='logbridge'&&file==='outro-code-lock'&&(k===24||k===7)){
   audio(k===24?'frog':'owl',-1,'lock-animal')
  }
  if(t.classic?.flight?.paint(ctx,file,k))return
  if(file==='hoptilud')atGate=true
  // 103I-1 5D56 plays the mechanism only when the gate opens.
  if(t.game==='icecavern'&&t.classic&&file==='gate'&&k===0&&!gateOpened){
   gateOpened=true
   audio('ia-59l',-1,'gate')
  }
  if(!t.gallery&&t.classic&&t.game==='icecavern'&&Object.hasOwn(iceCues,file)){
   for(const [at,name] of iceCues[file])if(at===k)audio(name,-1,'ice-dos')
  }
  if(!ctx)return
  if(t.game==='scuba'&&file==='tal')return diveDigit(k,x,y)
  if(t.classic?.snow?.paint(ctx,graphics,file,k))return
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
  if(file==='slutpile'&&k>=3&&gatePanel){
   ctx.putImageData(gatePanel,15,18)
   gateFlash=3
  }else t.pad?.register(file,k,img,x,y,clip)
  const digits=file==='score'||file==='score2'
  if(t.classic?.leftCrab&&file==='krabbezoomnycut'){
   ctx.save()
   ctx.translate(320,0)
   ctx.scale(-1,1)
   img(ctx,x,y)
   ctx.restore()
  }else img(ctx,x,y,tileFade?tilePalette(tileFade):digits?witchScorePalette:undefined)
  if(file==='2dbackground')t.classic?.drawRavine?.(ctx,x+img.x,y+img.y)
  if(file==='slutpile'&&k===2)gatePanel=ctx.getImageData(15,18,93,32)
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
 let caveIntro=false
 function audio(file,volume,channel,offset=0){
  if((t.classic||t.galleryVersion?.())&&t.game==='dolmen'&&file==='skull-open')return
  // 108B triggers the canopy sounds from the movement frames instead.
  if(t.classic?.flight&&(file==='35-knirk'||file==='37-ritzz'))return
  if(t.classic||t.galleryVersion?.()){
   if(t.game==='lumberjack'){
    if(file==='st-tubular')return
    if(file==='dizzy')file='st-tubular'
   }
   if(t.game==='lumberjack'&&file==='wood'&&channel!=='hopla')return
   if(t.game==='lumberjack'&&['alarm!','st-fugle-lp','010-10'].includes(file))return
   if(!t.gallery&&t.game==='balloon'){
    // 105B ShowUL starts lsd2 and 018-07 together, not one tick apart.
    if(file==='lsd'&&channel!=='spikes')return
    if(file==='018-07')audio('lsd',-1,'spikes',offset)
   }
   if(t.game==='scuba'){
    if(/^(fugle|008-07|hexehyl|sirene|smaske|pjask[1-4])$/.test(file))return
    file=diveSound(file,channel)
   }
   if(t.game==='icecavern'){
    if(file==='fa-155'||file==='ia-59r'||(!t.gallery&&atGate&&file==='ia-62'))return
    if(!t.gallery&&channel!=='ice-dos'&&t.classic?.iceDeath?.())return
   }
   if(!t.gallery&&t.game==='dolmen'){
    if(file==='019-01'||file==='organ')caveIntro=true
    if(file==='rushing')caveIntro=false
    if(caveIntro&&file==='lukke')return
    if(caveIntro&&file==='sfx86')file='thunder'
   }
  }
  if(!t.audio?.[file])return
  if(deferred&&!t.loops.has(file)){
   deferred.push([file,volume,channel,offset])
   return
  }
  const loop=t.loops.has(file)
  if((loop||/^\d{3}-/.test(file)||file==='hexehyl')&&playing(file,channel))return
  if(!t.gallery&&/^\d{3}-/.test(file))speech=dialogue(file,t.sync)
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
  caveIntro=false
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
 return {gateTick,gateScore,settings,label,paint,clips,fill,streams,volume,stopAll,stop,stopFile,audio,playing,
  project(file,index,x,y,sx,sy,dx=0){
   if(!ctx){this.paint(file,index);return}
   ctx.save()
   ctx.translate(x+dx,y)
   ctx.scale(sx,sy)
   ctx.translate(-x,-y)
   this.paint(file,index)
   ctx.restore()
  },
  foreground(...args){const loop=streams.get('bird_loop');if(loop)loop.pose=args;else this.paint(...args)},
  startFilm(name){film={name,start:clock,frame:-1}},
  // Forest uses SetupPoll(2,20). The scheduler compares integer milliseconds
  // and skips the callback while timeGetTime() <= previous + period.
  time(v){if(v>0&&v<=500)ms=forest?v+1:v},
  get ms(){return sinkMs||(turnFrame?turnMs:rockFrame?2*ms:(speech?.interval(ms)??ms))},get clock(){return clock},get ended(){return ended},
  get code(){return code},check(name){return key!==-1&&(buttons[name]===key||name===String(key))},
  key(n,physical=false){
   // DOS reads lateral input after showhugo, for the next simulation step.
   if(t.classic&&t.game==='lumberjack'&&(n===4||n===6)){
    riverKey=n
    return
   }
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
   gateTick()
   state.fill(0,0,t.game==='stones'?512:400)
   // Dolmen polls both the scan table (43EB50) and named actions (43EC67).
   // Its default scan branch 43EBE6 calls the lift, even for Digit2/8.
   // Use the named bindings alone to avoid a second command for each tap.
   if(key>=0&&t.game!=='dolmen'&&!(t.classic?.flight&&key===0)){state[code]=1;state[key===0?0x52:code&255]=1;state[key===0?11:key+1]=1}
   if(skipPending){state[0x39]=1;skipPending--}
   observed=false
   now=draws
   speech?.advance(ms)
   clock+=sinkMs||(turnFrame?turnMs:rockFrame?2*ms:ms)
   sinkMs=0
   rockFrame=false
  },
  after(){
   if(t.classic?.hopla){
    t.classic.hopla=false
    this.audio('wood',-1,'hopla')
   }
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

   if(riverKey!==-1){
    key=riverKey
    code=mapping[key]??key+1
    riverKey=-1
    ttl=1
    held=false
   }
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
