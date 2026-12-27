import {dialogue} from './dubbing.js'
import {host} from './gold_host.js'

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
  const {length:recorded,pictures,events,times=[[0,20]]}=scenes[id]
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
     for(const [at,commands] of pictures){
      if(at>k)break
      paint(commands)
     }
     return
    }
   }
   paint(frames[k],poses[k])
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
  const earlyEvents=animal?[...events,[6,'audio',animal,-1,'lock-animal']].sort((a,b)=>a[0]-b[0]):events
  function soundtrack(k,seek){
   if(seek)io.stopAll()
   for(const [at,op,...args] of (t.galleryVersion?.()?earlyEvents:events)){
    if(at>k)break
    if(!seek&&at!==k)continue
    if(op==='audio'){
     const [name,volume,channel,offset=0]=args
     const duration=t.durationMs[name],age=elapsed[k]-elapsed[at]+offset
     if(age>=duration&&!t.loops.has(name))continue
     if(seek&&events.some(([end,cmd,value])=>end>at&&end<=k&&
       (cmd==='stopAll'||cmd==='stopFile'&&value===name||cmd==='stop'&&value===channel)))continue
     io.audio(name,volume,channel,(age%duration)/1000)
    }else io[op](...args)
   }
  }

  cards.push([title,[{alternate,length,ms:elapsed[1],interval:k=>elapsed[k+1]-elapsed[k],draw,soundtrack}]])
 }
 return {...instructions[t.game],cards}
}
