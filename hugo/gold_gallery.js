import {dialogue} from './dubbing.js'
import {host,sinkTime,iceCues,waterFrameMs,diveSound} from './gold_host.js'

const instructions={
 train:{description:'На карте справа видны тупики и встречные поезда. Когда появится стрелка, смени путь клавишей ← или →.',keys:['←','→']},
 mountain:{description:'Перепрыгивай провалы и уворачивайся от валунов. На подъёмнике жми ↑. Стрелка ↗ показывает короткий путь — туда можно свернуть клавишей 9 или →.',keys:['←','↑','9']},
 lumberjack:{description:'Прыгай по брёвнам с берега на берег (← и →). Не задерживайся на одном месте — брёвна тонут.',keys:['←','→']},
 scuba:{description:'Собирай сокровища и уворачивайся от рыб стрелками ← и →. Если кончается воздух, вернись в средний ряд и всплыви (↑). Чтобы снова нырнуть, нажми ↓.',keys:['←','↑','↓','→']},
 forest:{description:'Перепрыгивай камни и ловушки (↑), а под брёвнами пригибайся (↓). По дороге собирай мешки с золотом.',keys:['↑','↓']},
 icecavern:{description:'Прыгай с льдины на льдину без остановки. Запомни, какие предметы покажут лампы. У ворот выбери их в том же порядке кнопками 1–3.',keys:['←','↑','↓','→','1–3']},
 labyrinth:{description:'Найди выход из шахты. На мосту прыгай (↑), у дверей выбирай проход кнопками 1–3. Карта (0) стоит 100 очков в режиме «ТВ» и 500 в «Аркаде».',keys:['←','↑','→','0','1–3']},
 plane:{keys:['←','→','0'],
  description:'Удерживай ← или →, чтобы повернуть. Облетай тучи и бомбы, подбирай топливо. Чтобы посмотреть карту, нажми 0.'
 }
}
const planeTitles={
  Intro:'Взлёт',HitCloud:'Молния',HitBomb:'Аварийная посадка',GasCrash:'Кончился бензин',
  Outro:'Финиш',life1:'Потеря жизни',life2:'Последний шанс',life3:'Игра окончена'
}

// Each scene replays the game's draw calls. Time is measured in simulation
// ticks, which may change duration mid-scene, including during dialogue.
export function goldGallery(t,scenes){
 const cards=[]
 const io=host({...t,gallery:true})
 const ids=t.game==='plane'?Object.keys(planeTitles):Object.keys(scenes)
 for(const id of ids){
  const title=t.game==='plane'?planeTitles[id]:id
  const {length:recorded,pictures,events:rawEvents,times=[[0,20]]}=scenes[id]
  // Some handlers request the same sound on every tick of a held pose.
  const events=rawEvents.filter(([at,op,name,,channel],i)=>{
   if(op!=='audio'||!(name==='hexehyl'||/^\d{3}-/.test(name)))return true
   for(let j=i-1;j>=0&&rawEvents[j][0]>=at-1;j--){
    const [,cmd,file,,ch]=rawEvents[j]
    if(cmd==='stopAll'||cmd==='stopFile'&&file===name||cmd==='stop'&&file===channel)break
    if(cmd==='audio'&&file===name&&channel===ch)return false
   }
   return true
  })
  if(t.game==='lumberjack'&&id==='Заклинание'&&!events.some(e=>e[2]==='st-scylla')){
   events.push([20,'audio','st-scylla',-1,'spell'])
   events.sort((a,b)=>a[0]-b[0])
  }
  const splashEnd=t.game==='scuba'&&id==='Водопад'?pictures.find(([at,p])=>p.some(c=>c[0]==='vandmund'))?.[0]:0
  let length=recorded
  const elapsed=[0]
  let j=0
  const frames=[],poses=[]
  const lines=new Map(events.filter(([,op,name])=>op==='audio'&&/^\d{3}-/.test(name)).map(([at,,name])=>[at,name]))
  let speech=null
  const delays=new Map(times)
  let delay=times[0][1]
  for(let k=0;k<length;k++){
   delay=delays.get(k)??delay
   if(lines.has(k))speech=dialogue(lines.get(k),t.sync)
   poses.push(speech?.pose())
   elapsed.push(elapsed[k]+(speech?.interval(delay)??delay))
   speech?.advance(delay)
   while(j+1<pictures.length&&pictures[j+1][0]<=k)j++
   frames.push(pictures[j][1])
  }
  // A stand-alone card can end while a Russian voice is still playing.
  // Keep the last image for its tail, unless the game explicitly cut it off.
  for(const [at,op,name,,channel,offset=0] of events){
   if(op!=='audio'||!/^\d{3}-/.test(name))continue
   if(events.some(([end,cmd,arg])=>end>at&&(cmd==='stopAll'||cmd==='stopFile'&&arg===name||cmd==='stop'&&arg===channel)))continue
   const until=elapsed[at]+t.durationMs[name]-offset
   if(until-elapsed[length]<120)continue
   while(elapsed[length]<until){
    elapsed.push(Math.min(until,elapsed[length]+delay))
    frames.push(frames[recorded-1])
    length++
   }
  }
  // These scenes update only part of the previous canvas on some ticks.
  const incremental=(t.game==='lumberjack'&&id==='Финиш')||(t.game==='icecavern'&&id==='Ворота')
  function draw(k,fresh=false){
   if(fresh){
    t.ctx.clearRect(0,0,320,240)
    if(incremental){
     let last=0
     for(const [at,commands] of pictures){
      if(at>k)break
      while(last<at){io.gateTick();last++}
      paint(commands)
     }
     while(last<k){io.gateTick();last++}
     return
    }
   }
   if(incremental&&t.game==='icecavern'){
    io.gateTick()
    if(k&&frames[k]===frames[k-1])return
   }
   paint(sinking&&t.galleryVersion?.()&&k===58?frames[57]:frames[k],poses[k])
  }
  function paint(commands,pose){
   for(const [file,index,x,y,clip,tileFade] of commands){
    if(file==='!text')io.label(index,x,y,clip)
    else if(file==='fill')io.fill(index)
    else{
     if(clip)io.clips.set(file,clip)
     else io.clips.delete(file)
     io.paint(file,pose?.[0]===file?pose[1]:index,x,y,tileFade)
    }
   }
  }
  const alternate=events.some(([,op,name])=>op==='audio'&&/^0\d\d-\d\d[ab]$/.test(name))
  const animal=t.game==='logbridge'?({'Лягушка':'frog','Сова':'owl'})[id]:null
  const ice=t.game==='icecavern'&&iceCues[pictures[0]?.[1][0]?.[0]]
  const spikes=t.game==='balloon'&&id==='Шипы'?events.find(([,op,f])=>op==='audio'&&f==='018-07')?.[0]:null
  const earlyEvents=ice?[[0,'stopAll'],...ice.map(([k,name])=>[k,'audio',name,-1,'ice-dos'])]:
   spikes!=null?events.map(e=>e[1]==='audio'&&e[2]==='lsd'?[spikes,...e.slice(1)]:e).sort((a,b)=>a[0]-b[0]):
   t.game==='icecavern'&&id==='Ворота'?events.filter(e=>e[2]!=='ia-62'):
   t.game==='dolmen'&&id==='У входа'?events.filter(e=>e[2]!=='lukke').map(e=>e[2]==='sfx86'?[e[0],e[1],'thunder',...e.slice(3)]:e):
   animal?[...events,[6,'audio',animal,-1,'lock-animal']].sort((a,b)=>a[0]-b[0]):events
  const sinking=t.game==='lumberjack'&&id==='На бревне'
  const water=t.game==='lumberjack'&&id==='Под водой'
  const waterTimes=[0]
  if(water){
   const delays=new Map()
   for(const [at,commands] of pictures){
    const pose=commands.find(([f])=>f==='hugofalderi_final')
    if(pose)delays.set(at,waterFrameMs(pose[1]))
   }
   for(let k=0;k<length;k++)waterTimes.push(waterTimes[k]+(delays.get(k)??(elapsed[k+1]-elapsed[k])))
  }
  const timeAt=k=>!t.galleryVersion?.()?elapsed[k]:sinking?sinkTime(k):water?waterTimes[k]:elapsed[k]
  function soundtrack(k,seek){
   if(seek)io.stopAll()
   const track=t.galleryVersion?.()?earlyEvents:events
   for(const [at,op,...args] of track){
    if(at>k)break
    if(!seek&&at!==k)continue
    if(op==='audio'){
     const [rawName,volume,channel,offset=0]=args
     const name=t.game==='scuba'&&t.galleryVersion?.()?diveSound(rawName,channel):rawName
     const duration=t.durationMs[name],age=timeAt(k)-timeAt(at)+offset
     if(age>=duration&&!t.loops.has(name))continue
     if(seek&&track.some(([end,cmd,value])=>end>at&&end<=k&&
       (cmd==='stopAll'||cmd==='stopFile'&&value===name||cmd==='stop'&&value===channel)))continue
     io.audio(name,volume,channel,(age%duration)/1000)
    }else io[op](...args)
   }
  }

  cards.push([title,[{alternate,get length(){return splashEnd&&t.galleryVersion?.()?splashEnd:length},ms:elapsed[1],interval:k=>timeAt(k+1)-timeAt(k),draw,soundtrack}]])
 }
 return {...instructions[t.game],cards}
}
