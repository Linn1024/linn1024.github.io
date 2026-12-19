import {dialogue} from './dubbing.js'
import {host} from './gold_host.js'

const instructions={
 train:{description:'Меняй путь только на стрелочном переводе. Нажми ← или →, когда появится стрелка. Следи за картой справа, собирай мешки на крайних путях и избегай поездов и тупиков.',keys:['←','→']},
 mountain:{description:'Перепрыгивай провалы и уклоняйся от валунов. На подъёмнике нажми ↑, а у диагональной стрелки — 9 или → для короткого пути.',keys:['←','↑','9']},
 lumberjack:{description:'Прыгай на подплывшие брёвна по стрелкам и собирай мешки с золотом. Не стой на месте слишком долго — бревно уйдёт под воду.',keys:['←','→']},
 scuba:{description:'Меняй ряд клавишами ← и →. Чтобы вернуться в середину, нажми в обратную сторону и дождись конца движения. Из центра всплывай за воздухом на ↑. Нажми ↓, чтобы нырнуть.',keys:['←','↑','↓','→']},
 forest:{description:'Перепрыгивай камни и ловушки, пригибайся под брёвнами и собирай золото. Остерегайся катапульты.',keys:['↑','↓']},
 icecavern:{description:'Прыгай по указателям и не задерживайся на льду. Запомни три вазы и введи их номера у ворот клавишами 1–3.',keys:['←','↑','↓','→','1–3']},
 labyrinth:{description:'Найди выход из шахты. Карта открывается клавишей 0 и стоит 100 очков в ТВ или 500 в Аркаде. На мосту прыгай ↑, затем выбери дверь.',keys:['←','↑','→','0','1–3']},
 plane:{keys:['←','→','0'],
  description:'Управляй самолётом, собирай синие шары и облетай красные шары и грозовые тучи. Удерживай ← или → для манёвра. Для карты нажми 0.'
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
   for(const [file,index,x,y,clip] of commands){
    if(file==='!text')io.label(index,x,y,clip)
    else if(file==='fill')io.fill(index)
    else{
     if(clip)io.clips.set(file,clip)
     else io.clips.delete(file)
     io.paint(file,pose?.[0]===file?pose[1]:index,x,y)
    }
   }
  }
  function soundtrack(k,seek){
   if(seek)io.stopAll()
   for(const [at,op,...args] of events){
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

  cards.push([title,[{length,ms:elapsed[1],interval:k=>elapsed[k+1]-elapsed[k],draw,soundtrack}]])
 }
 return {...instructions[t.game],cards}
}
