import {installBalloon} from './balloon.js'
import {maps,roads} from './classic-data.js'

// Early rules are applied to a fresh engine instance. The gallery keeps its own timing.
export const profiles={
 skate:'В старой версии трасса короче, а на мостах не появляются птица и Сцилла. За мешок дают 1500 очков вместо 100.',
 logbridge:'В старой версии при вводе кода слышно лягушку и сову, даже если ошибёшься. Третий звук в подсказке всегда отличается от первого. За мешок дают 100 очков. В новой версии при нажатии только щёлкает замок.',
 key:'В старой версии на ключах могут выпасть любые три разных знака из девяти. В новой по первому знаку можно угадать два остальных.',
 icecavern:'В старой версии мешок стоит 1500 очков, в новой — 25.',
 lumberjack:'В старой версии за мешок дают 100 очков, в новой — 50. Смех Сциллы тоже звучит по-разному.',
 cliffhanger:'В старой версии каждый десятый мешок либо пустой, либо даёт 250 очков. Для каждой ловушки у Кузи одна реплика. В новой версии все мешки стоят по 50 очков, а реплики меняются.',
 scuba:'В старой версии обитатели моря появляются в случайном порядке. За клад дают 1500 очков, а в «Аркаде» иногда 750. В новой версии клад стоит 50 очков.',
 snowboard:'В старой версии в каждом мешке 50 очков. В новой можно найти пустой мешок или получить вдвое больше. Шум лавины тоже отличается.',
 balloon:'В старой версии каждый мешок стоит 50 очков. На спуске шар покачивается, а в узких местах поворачивает слабее. За каждый отрезок пути дают 50 очков. В новой версии мешки стоят 50 или 100 очков, а на спуске за время в полёте начисляют по 10.',
 dolmen:'В старой версии проходы, лифты и предметы расположены иначе. Череп открывает пасть беззвучно, а треск короче, чем в новой версии. По-другому звучат дракон и лифт.',
 nimbus:'В старой версии на прямых участках дороги препятствия встречаются в другом порядке. Мотор и тормоза тоже звучат иначе.',
 sledge:'В старой версии трасса готова до старта. В «Аркаде» препятствия стоят плотнее, чем в «ТВ», и знак о птице появляется позже. Птица кричит у знака и при подлёте. В новой версии игра выбирает следующее препятствие по ходу спуска, а награду — когда Кузя подбирает мешок. В старой версии в мешках по 100 или 500 очков, в новой — по 50 или 100. В обеих попадаются пустые мешки. За попадание в бобра дают 100 очков, в старой «Аркаде» — 200.',
 parachute:'В старой версии Кузя приземляется в лесу. Карты нет, мешки по 100 очков висят на синих шарах, а бомбы — на красных. В новой версии нужно найти остров по карте.'
}

function cave({esi,W4},mode,items){
 const map=maps[mode]
 const cell=(x,y)=>map[(31-y)*40+x]
 const path=c=>!!c&&'+IOgGsSD'.includes(c)
 for(let x=0;x<40;x++)for(let y=0;y<30;y++){
  const c=cell(x,y),i=x*30+y
  if(items){
   if(c==='D')W4(esi+4*i,3)
   if(/[gGsS]/.test(c))W4(esi+4800+8*i+(c===c.toUpperCase()?4:0),c.toLowerCase()==='g'?2:1)
  }else{
   const horizontal=path(cell(x-1,y))||path(cell(x+1,y))
   const lift=c==='E'||c==='*'||(c==='+'&&[cell(x,y-1),cell(x,y+1)].some(q=>q==='E'||q==='*'))
   W4(esi+4*i,lift?(horizontal?16:11):path(c)?(horizontal?1:4):0)
  }
 }
}

export function classicRules(game,mode,seed,descent){
 let count=0,first,keys,reward=100
 const next=()=>((seed=(Math.imul(214013,seed)+2531011)>>>0)>>>16)&32767
 const dos=n=>{
  seed=(Math.imul(1103515245,seed)+12345)>>>0
  return Math.floor(((seed>>>16)&32767)*n/32768)
 }
 const course=[]
 if(game==='sledge'){
  // 108B FA70 and F9B1 reserve 44 steps between throws, including
  // the opening stretch. Reroll the object, keeping its position.
  let lastBeaver=80,skier
  for(let at=30;(at+=(mode?18:32)+next()%(mode?14:26))<1475;){
   let v
   do{v=next()%1000}while(v>=825&&at-lastBeaver<44)
   const item={at,type:v<485?4:v<640?1:v<710?0:v<825?2:3,value:v<410?100:v<455?500:0}
   if(item.type===3){
    item.previous=skier
    skier=item
    lastBeaver=at
   }
   course.push(item)
  }
  for(const item of course){
   if(!item.previous)continue
   // E72C chooses whether the same skier stays for another throw.
   // Never start a second 81-frame film while the first is visible.
   const gap=item.at-item.previous.at
   if(gap>=Math.max(81,66+next()%50))item.previous=null
   else item.previous.stays=true
  }
 }
 return {
  flight:game==='parachute'?flight(mode,next,descent):null,
  random(pc){
   if(this.flight)return this.flight.random(pc)
   if(game==='logbridge'&&pc===0x49160){
    const bit=next()&1,i=count++%4
    if(!i)first=bit
    return i===2?1-first:bit
   }
   if(game==='key'){
    if(pc===0x206ba){
     keys=new Set()
     while(keys.size<3)keys.add(dos(9))
     keys=[...keys]
     return keys[0]
    }
    if(pc===0x206ca)return dos(3)
   }
   if(game==='snowboard'&&pc===0xc789)return 2
   if(game==='balloon'&&pc===0x1d60f)return 1
   if(game==='sledge'){
    if(pc===0x218b1)return 0
    if(pc===0x218c3)return reward?0:1
    if(pc===0x216df)return 0
   }
  },
  install(cpu){
   const {blocks,R4,W4}=cpu
   function hook(addr,fn){
    const pc=addr+0x400000,run=blocks[pc]
    if(!run)throw Error('Unknown '+game+' block '+addr.toString(16))
    blocks[pc]=()=>fn(run)
   }
   function bonus(addr,offset,points){
    hook(addr,run=>{
     const p=cpu.esi+(typeof offset==='function'?offset(cpu.esi):offset)
     W4(p,R4(p)+points())
     return run()
    })
   }
   switch(game){
    case 'balloon':installBalloon(cpu,hook);break
    case 'logbridge':
     hook(0x4b4b0,run=>{W4(cpu.ecx+0x2c,100);return run()})
     break
    case 'key':
     hook(0x206cf,run=>{
      const pc=run()
      cpu.ecx=keys[1];cpu.edx=keys[2]
      W4(cpu.esi+0x58,keys[1]);W4(cpu.esi+0x5c,keys[2])
      return pc
     })
     break
    case 'icecavern':
     // 103I-1 74A5 vs Gold 45168 (Sound/penge).
     bonus(0x45146,p=>0x1bc+60*R4(p+0x274),()=>1500-25)
     break
    case 'lumberjack':
     for(const a of [0x363ad,0x3667b])bonus(a,p=>0x20+60*R4(p+0xb30),()=>50)
     break
    case 'cliffhanger':
     bonus(0x36083,0x1c0,()=>++count%10?0:next()>16384?-50:200)
     break
    case 'scuba':
     dive(cpu,hook,dos)
     for(const a of [0x2fd29,0x2fdd0])bonus(a,0x184,()=>mode&&dos(32768)<=10000?700:1450)
     break
    case 'dolmen':
     // Feed the original map through Platin's junction and lift linking passes.
     hook(0x408d3,run=>{cave(cpu,mode,false);return run()})
     hook(0x40be1,()=>{cave(cpu,mode,true);return 0x4411c1})
     break
    case 'nimbus':{
     const list=roads[mode].flatMap(row=>row.slice(0,7).filter(v=>v===4||v===5||v===1))
     // Project the straight segments onto the 17 free slots of Platin.
     hook(0x524a8,run=>{
      const tile=list[Math.floor((count++%17)*list.length/17)]
      cpu.eax=tile===1?0:tile
      return run()
     })
     break
    }
    case 'sledge':{
     // 108B (ED14–F65A) visits every visible entry. Platin has one
     // collision slot. Align each film by its contact frame, keeping
     // independent approach and departure frames on either side.
     // Bird, dynamite, snowman, skier, sack. Platin tests input at
     // contact and starts the crash a few frames later if it was missed.
     const contact=[10,15,17,57,14],miss=[13,19,22,63,14]
     const films=['adda_fix','dyna_fix','snowman_fix','beavkast_fix','sack_fix']
     const lengths=[23,20,51,81,14],lead=mode?12:25
     // Let the final sprite leave the screen before the ramp.
     const finish=course.reduce((end,{at,type})=>{
      const start=at+contact[4]-contact[type]+1
      return Math.max(end,start+lengths[type]-1,type===0?start-lead+37:0)
     },1500)
     const {io}=cpu
     // Use the sack as the time reference. Film lengths never change
     // the distance between two entries on the 108B course.
     const age=item=>distance-item.at-contact[4]
     let distance=0,index=0,beaver=false
     // The Platin fallback turns a beaver without an ambient skier into
     // a sack. Here the skier comes from the course itself.
     hook(0x213fc,()=>0x42142c)
     hook(0x2168d,()=>0x4216c4)
     hook(0x215d8,()=>{
      if(R4(cpu.esi+0x84)===3)this.warnBird()
      return 0x4216c4
     })
     // A successful dodge may still be playing at the next prompt.
     hook(0x20e3e,run=>R4(cpu.esi+0x18)<7?0x420e43:run())
     hook(0x2180c,run=>{
      if(course[index])course[index++].failed=true
      return run()
     })
     hook(0x2145b,()=>{
      const p=cpu.esi
      if(distance>=finish&&index===course.length)return 0x4214c1
      W4(p+0x94,81)
      W4(p+0x88,38)
      W4(p+0x1c,6)
      W4(p+0x84,0)
      if(R4(p+0x18)>=7)return 0x4214c1
      distance++
      // Retire the collision only after the last possible hit check.
      const last=course[index]
      if(last&&age(last)>miss[last.type]-contact[last.type])index++
      let skiing=false
      for(let i=course.length-1;i>=0;i--){
       const item=course[i],type=item.type
       const k=age(item)+contact[type]-1
       if(item.failed)continue
       if(type===3){
        // One skier: after frame 66 coast on 17..22, then throw
        // again from frame 23 (108B 6451). No second entrance.
        if(item.stays&&k>66)continue
        if(item.previous&&!item.previous.failed&&k<23){
         const since=age(item.previous)+contact[3]-1-67
         if(since>=0){
          io.paint(films[type],17+since%6)
          skiing=true
         }
         continue
        }
        if(k>=0&&k<54)skiing=true
       }
       if(type===0){
        // The sign starts at the left edge and keeps moving after
        // the bird enters. Its frame is independent of the input timer.
        const sign=k+lead
        if(sign===0)this.warnBird()
        if(sign>=0&&sign<38)io.paint('signadda_fix',sign)
        if(i===index&&k<0&&k+1===contact[0]-R4(p+0x9c)){
         W4(p+0x8c,1);W4(p+0x6c,2);W4(p+0x70,5)
        }
       }
       if(k<0||k>=lengths[type])continue
       if(i!==index){
        io.paint(films[type],k)
        continue
       }
       reward=item.value
       W4(p+0x1c,type)
       W4(p+0x84,k)
       // Finish the previous successful pose so it cannot suppress
       // this obstacle's failure check.
       if(k+1===contact[type]&&R4(p+0x18)!==0){
        W4(p+0x18,0);W4(p+0x7c,0)
       }
      }
      if(skiing&&!beaver)io.audio('baevsne',-1,'skier')
      if(!skiing&&beaver)io.stopFile('baevsne')
      beaver=skiing
      return 0x4214c1
     })
     hook(0x21b58,run=>distance<finish||index<course.length?0x421ba5:run())
     for(const a of [0x21715,0x21923])hook(a,()=>{
      W4(cpu.esi+0x1c,6);W4(cpu.esi+0x84,0)
      return a===0x21715?0x421a41:0x42199b
     })
     if(mode)bonus(0x21294,p=>0x2c+16*R4(p+0x5c),()=>100)
     bonus(0x218e0,p=>0x2c+16*R4(p+0x5c),()=>reward-100)
     break
    }
    case 'parachute':
     hook(0x26390,run=>{
      const pc=run()
      for(const offset of [0x1c3c,0x1c40])W4(cpu.esi+offset,100)
      return pc
     })
     this.flight.install(cpu,hook)
     break
   }
  }
 }
}

// Reuse the three swimming creature pools and the two chest directions.
function dive(cpu,hook,dos){
 const slots=Array.from({length:12},(_,j)=>0x24c+8*j)
 const {R1,W1,W4}=cpu
 let pending
 for(const addr of [0x2e380,0x2e5f0,0x2e860,0x2eaa0,0x2ed50,0x2f000,0x2f290,0x2f560,0x2f6b0]){
  hook(addr,run=>{
   const p=cpu.ecx
   pending={p,free:slots.filter(o=>!R1(p+o))}
   return run()
  })
 }
 hook(0x2d506,run=>{
  if(pending){
   const {p,free}=pending
   pending=null
   for(const slot of free.filter(o=>R1(p+o))){
    W1(p+slot,0)
    if(dos(32768)<=10000)continue
    let type=dos(32768)%4
    if(type===2&&dos(32768)>0x6710)type=3
    if(type===3){
     W1(p+(dos(32768)%2?0x1df:0x1e0),0)
     continue
    }
    const base=0x24c+32*type
    const available=free.find(o=>o>=base&&o<base+32&&!R1(p+o))
    if(available){W4(p+available-4,0);W1(p+available,1)}
   }
  }
  return run()
 })
}

function flight(mode,next,descent){
 let elapsed=0
 const lastFrame=(descent?.sky.count??1537)-2
 const delay=(min,extra)=>40*(min+Math.floor(next()*extra/32767))
 const birdTime=()=>delay(mode?100:200,200)
 let bird=birdTime(),lastMove
 return {
  paint(ctx,file,k){
   // 108B 23105/23171/231CA. Each pose is drawn for several ticks.
   if(file==='avoid'||file==='glideh'||file==='glidev'){
    const move=file+':'+k
    if(move!==lastMove){
     if(file==='avoid'&&k===5)descent?.sound('43-skarm')
     if(file!=='avoid'&&k===4)descent?.sound('44-skam2')
    }
    lastMove=move
   }
   if(file==='skyback'&&ctx)descent.sky.draw(ctx,Math.min(lastFrame,Math.floor(elapsed/40)))
   return ['skyback','skies','map0','maphugo'].includes(file)
  },
  random(pc){
   if(pc===0x298e1){
    if(bird>elapsed||elapsed>=52000)return 0
    bird=elapsed+birdTime()
    return 1
   }
   if(pc===0x2ac7a)return delay(30,65)
   if(pc===0x2ad2b)return delay(mode?20:50,90)
   if(pc===0x2ad66)return delay(mode?20:50,80)
  },
  install(cpu,hook){
   const {W4,R4}=cpu
   // The two 108B TIL sequences already played before this session.
   // Use Platin's normal exit from the jump, including its game-mode choice.
   if(descent?.intro)hook(0x274f0,()=>0x42757a)
   // 108B keeps all three lives (21332), drawing only reserves (21E26).
   // Platin subtracts one at startup, then ends at zero (2D12D).
   hook(0x2d329,run=>{
    const lives=cpu.edi+0x1c70
    W4(lives,R4(lives)+1)
    return run()
   })
   hook(0x2c6f0,run=>{
    const lives=cpu.ecx+0x1c70,total=R4(lives)
    W4(lives,Math.max(0,total-1))
    try{return run()}finally{W4(lives,total)}
   })
   hook(0x2ac60,run=>{
    const p=cpu.ecx
    if(!elapsed){
     W4(p+0x1db8,delay(30,65))
     W4(p+0x1dc8,delay(mode?20:50,90))
     W4(p+0x1dc4,delay(mode?20:50,80))
     for(const offset of [0x1c10,0x1c28,0x1c30]){
      W4(p+offset,65536);W4(p+offset+4,0)
     }
    }
    elapsed+=R4(p+0x1cf8)
    W4(p+0x1dbc,60000);W4(p+0x1dc0,60000)
    if(elapsed>=52000)for(const offset of [0x1db8,0x1dc8,0x1dc4])W4(p+offset,60000)
    if(elapsed>=lastFrame*40){this.landed=true;this.points=R4(p+0x1c74)}
    return run()
   })
   hook(0x26e4a,run=>{W4(cpu.esi+0x1d40,60000);W4(cpu.esi+0x1de4,0x7fffffff);return run()})
   for(const [addr,offset] of [[0x2ade2,12],[0x2af1e,8]])hook(addr,run=>{
    const p=cpu.esp+offset
    if([3,4].includes(R4(p)))W4(p,1)
    return run()
   })
  }
 }
}
