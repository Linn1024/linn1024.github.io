import {installBalloon,drawRavine} from './balloon.js'
import {maps,roads} from './classic-data.js'

// Early rules are applied to a fresh engine instance. The gallery keeps its own timing.
export const profiles={
 skate:'В старой версии Кузя едет медленнее и почти не задерживается на краю дороги после трюка. На мостах нет птицы и Сциллы. В тоннеле продолжает играть музыка. За мешок дают 1500 очков вместо 100.',
 logbridge:'В старой версии при вводе кода слышно лягушку и сову, даже если ошибёшься. Третий звук в подсказке всегда отличается от первого. За мешок дают 100 очков. В новой версии при нажатии только щёлкает замок.',
 key:'В старой версии на ключах могут выпасть любые три разных знака из девяти. В новой по первому знаку можно угадать два остальных.',
 icecavern:'В старой версии за мешок дают 1500 очков, за каждый верный ответ у ворот — ещё 2000. В новой версии мешок стоит 25 очков.',
 lumberjack:'В старой версии за мешок дают 100 очков, в новой — 50. В старой версии Кузя прыгает быстрее и говорит «Опля!» в начале прыжка. Бревно уходит под воду почти за 7 секунд, в новой — за 12. В режиме «ТВ» чаще встречаются брёвна и мешки. До самого финиша по берегам растёт лес. В новой версии лес сменяется поляной, слышно птиц, а в конце путь преграждает стена. Смех Сциллы в двух версиях разный.',
 cliffhanger:'В старой версии каждый десятый мешок либо пустой, либо даёт 250 очков. Для каждой ловушки у Кузи одна реплика. В новой версии все мешки стоят по 50 очков, а реплики меняются.',
 scuba:'В старой версии Кузя быстрее меняет ряд. В режиме «ТВ» по пути к берегу четыре развилки. Куда плыть на каждой из них, решает случай. За клад дают 1500 очков, а в «Аркаде» иногда 750. У водопада Кузя молчит. В новой версии клад стоит 50 очков.',
 snowboard:'В старой версии на зелёных участках Кузя отрывается от лавины, а на красных она его догоняет. В каждом мешке 50 очков. В новой можно найти пустой мешок или получить вдвое больше. Ветер, камни и лавина звучат по-разному.',
 balloon:'В старой версии в режиме «ТВ» на пути 11 мешков и 8 препятствий. За мешок дают 50 очков. В конце первого участка Кузя поворачивается к тебе. На спуске шар покачивается, а в узких местах поворачивает слабее. За каждый отрезок пути дают 50 очков. В новой версии мешки стоят 50 или 100 очков, а на спуске за время в полёте начисляют по 10.',
 dolmen:'В старой версии проходы, лифты и предметы расположены иначе. Череп открывает пасть беззвучно, а треск короче, чем в новой версии. В пещере слышен шум воды. По-другому звучат прыжок, дракон и лифт.',
 nimbus:'В старой версии на прямых участках дороги препятствия встречаются в другом порядке. Ветер, мотор и тормоза тоже звучат иначе.',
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
 // DOS 103I-1 B048: each bank rolls independently when the
 // 40-tick spacing expires. One Gold scroll step is one DOS tick:
 // 65 or 66 steps between slots, not 98 display frames at 40 ms.
 const banks=[{threshold:1200,wait:0},{threshold:900,wait:0}]
 function timber(bank,ticks){
  let arrived=false
  for(let i=0;i<ticks;i++){
   if(bank.wait&&--bank.wait)continue
   if(dos(32768)<bank.threshold){arrived=true;bank.wait=40}
  }
  return arrived?0:32767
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
  drawRavine:game==='balloon'?drawRavine:null,
  snow:game==='snowboard'?snowRoute():null,
  flight:game==='parachute'?flight(mode,next,descent):null,
  random(pc){
   if(this.flight)return this.flight.random(pc)
   if(game==='lumberjack'&&!mode){
    if([0x3509d,0x3512b,0x351b9].includes(pc))return timber(banks[0],pc===0x351b9?66:65)
    if([0x3525c,0x352ea,0x35378].includes(pc))return timber(banks[1],pc===0x35378?66:65)
    // DOS has no swaying branches. Gold chooses that animation
    // first, then draws either a bare branch or one carrying a bag.
    if(pc===0x34d7d||pc===0x34ebc)return 32767
    // B23A/B28E: rolls below 3000 produce a bare twig (5/6).
    // The independent 7000 threshold is for hazards, not sacks.
    if(pc===0x34e03||pc===0x34eeb)return dos(32768)<3000?32767:0
   }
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
    case 'snowboard':this.snow.install(cpu,hook);break
    case 'balloon':installBalloon(cpu,hook,mode);break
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
     this.iceDeath=()=>[5,6,7,9,10].includes(R4(cpu.root+0x35c))
     // 103I-1 74A5 vs Gold 45168 (Sound/penge).
     const iceScore=p=>0x1bc+60*R4(p+0x274)
     bonus(0x45146,iceScore,()=>1500-25)
     // DOS endsequence 58EB, 5A72, 5BEE pays immediately, even if
     // a later answer fails. Gold instead multiplies a completed set.
     for(const pc of [0x48b7c,0x48c23,0x48cc4])bonus(pc,iceScore,()=>2000)
     hook(0x48e4f,run=>{cpu.eax=R4(cpu.edi);return run()})
     break
    case 'lumberjack':{
     // 103I-1 E74B, E75C, E76F: spell at 750, last spawns at 1500,
     // finish at 1700 DOS ticks. Count only active 40 ms river updates.
     if(!mode){
      let riverTicks=0,spell=false,phase=0
      // B097: while Hugo is on either bank, the next centre log
      // arrives every 40 DOS ticks. Gold spaces its slots 49 poses
      // apart, so advance 49 poses in 60 updates of 40 ms.
      hook(0x35404,()=>{
       phase+=49
       if(phase<60)return 0x435710
       phase-=60
       return 0x435411
      })
      hook(0x3542a,()=>{
       // DOS rolls 0..99 against 1000. Keep Gold's slot placement.
       cpu.W1(cpu.esi+0xbbd,1)
       return 0x43557b
      })
      hook(0x35a75,()=>{
       const p=cpu.esi,state=R4(p+8)
       // Standing, jumping and collecting. The water and life-loss
       // sequences also call this block but must not advance the route.
       if((state<=6||state===11)&&!cpu.R1(p+0xbbb)){
        if(!riverTicks){
         // Fill the incoming slots already on screen at the start.
         // Slot zero in the middle belongs to Hugo.
         for(let i=1;i<4;i++)W4(p+0xab8+4*i,R4(p+0xc74))
         if(!timber(banks[0],65))W4(p+0xaa0,R4(p+0xc78))
         if(!timber(banks[1],65))W4(p+0xaac,R4(p+0xc7c))
        }
        riverTicks++
        if(!spell&&riverTicks>=1125&&state<=2){
         spell=true
         return 0x435ae5
        }
        if(riverTicks>=2250)cpu.W1(p+0xbbe,1)
        // Let Hugo land on the centre log before starting the Gold turn.
        if(riverTicks>=2550&&state===1){
         cpu.W1(p+0xbbb,1)
         W4(p+0x14,2)
         W4(p+0xaf8,-1)
        }
       }
       return 0x435c84
      })
      // Resume the river after the spell without Gold's landscape changes.
      hook(0x35af3,()=>0x435c84)
     }
     // Gold can visit the same slot again while the river holds a frame.
     // Preserve both the log and its sprite until this bank advances.
     if(!mode)for(const [pc,offset,next] of [[0x3507d,0xaec,0x43523c],[0x3523c,0xaf4,0x4353fb]]){
      let last=-1
      hook(pc,run=>{
       const pos=R4(cpu.esi+offset)
       if(pos===last)return next
       last=pos
       return run()
      })
     }
     // showhugo in 103I-1 advances each of the 14 jump poses every 60 ms.
     // Alternate two and one Gold ticks, leaving the river clock alone.
     // One sinking step every 16 DOS ticks (960 ms), seven steps total.
     hook(0x349df,run=>{
      const p=cpu.esi
      if(R4(p+0xae8)===23)W4(p+0xae8,41)
      return run()
     })
     // Hold once without polling the duration of Gold's extra 010-10.
     hook(0x3784b,()=>cpu.eax===58?0x437861:0x437890)
     let jumpTick=0
     hook(0x3861d,run=>{
      const p=cpu.esi
      if(R4(p+0xad4)!==14||!cpu.R1(p+0xbb0)){
       jumpTick=0
       return run()
      }
      if(!jumpTick){
       W4(p+0xae8,0)
       if(!cpu.R1(p+0xbb8))this.hopla=true
      }
      return ++jumpTick%3===1?0x438649:0x43862f
     })
     // Return to the standing pose immediately after banking a sack.
     hook(0x3675f,run=>cpu.R1(cpu.esi+0xbb2)?0x43679c:run())
     for(const a of [0x363ad,0x3667b])bonus(a,p=>0x20+60*R4(p+0xb30),()=>50)
     break
    }
    case 'cliffhanger':
     bonus(0x36083,0x1c0,()=>++count%10?0:next()>16384?-50:200)
     break
    case 'scuba':
     dive(cpu,hook,dos,this,mode)
     // 103I-1 checks a chest once, before drawing pose 65 (11DAC,
     // 11F46, 1259C). Gold instead allows a range starting at pose 59.
     for(const [draw,check,take,award,done,turn,left] of [
      [0x2fcdf,0x2fd03,0x2fd15,0x2fd29,0x2fd52,0x1dd,true],
      [0x2fd7f,0x2fda3,0x2fdbc,0x2fdd0,0x2fdf9,0x1de,false]
     ]){
      hook(draw,run=>{
       const x=R4(cpu.esi+0x18c)
       // testPos excludes the exact halfway pose in either direction.
       if(cpu.edi===65&&(left?x<70:x>151))return 0x400000+take
       return run()
      })
      hook(check,()=>0x400000+done)
      hook(award,run=>{
       const p=cpu.esi,ready=cpu.R1(p+0x1dc),next=run()
       cpu.W1(p+turn,0)
       cpu.W1(p+0x1dc,ready)
       return next
      })
      bonus(award,0x184,()=>mode&&dos(32768)<=10000?700:1450)
     }
     // The DOS waterfall ends on the final splash, before the speech.
     hook(0x30ee6,run=>run()===0x431039?0x431039:0x430fa4)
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
function dive(cpu,hook,dos,rules,mode){
 // 103I-1 DoKeyboard sets the lane counter to 8 at 108CD / 1090B.
 // Keep Gold's lane centres and collision checks, interpolating the unequal
 // distances over eight swim frames. Gold adds the last six pixels itself.
 for(const [pc,from,to] of [[0x313cf,187,115],[0x31467,115,187],[0x314ef,25,115],[0x3157f,115,25]]){
  const step=Math.sign(to-from)*6
  hook(pc,run=>{
   const tick=Math.round((cpu.eax-from)*8/(to-from))+1
   cpu.eax=Math.round(from+(to-from)*Math.min(8,tick)/8)-step
   return run()
  })
 }
 // DOS fish: pose 76 opens the mouth, pose 83 tests the lane again.
 // testPos excludes the halfway frame between lanes in either direction.
 function middle(p){
  const x=cpu.R4(p+0x18c)
  return x>70&&x<151
 }
 hook(0x3084e,()=>0x430858)
 hook(0x30860,()=>cpu.eax===77&&middle(cpu.esi)?0x430877:0x430883)
 let escaped=false
 hook(0x2d605,run=>{
  const p=cpu.esi
  if(!R1(p+0x1e2)&&cpu.R4(p+0x150)===7)escaped=!middle(p)
  return run()
 })
 hook(0x30926,run=>{
  const p=cpu.esi,state=cpu.R4(p+0x200),next=run()
  if(escaped)W4(p+0x200,state)
  escaped=false
  return next
 })
 const slots=Array.from({length:12},(_,j)=>0x24c+8*j)
 const {R1,W1,W4}=cpu
 const mirrored=new Set()
 if(!mode){
  // In DOS both side hazards check contact at pose 82 and expire at 90.
  // Match Gold's shorter strips to that tick, including the pass-by frames.
  const ages=new Map()
  for(const [draw,end,last,crab] of [[0x305d1,0x30651,73,false],[0x306b1,0x30721,70,true]]){
   hook(draw,run=>{
    const slot=crab?cpu.edi:cpu.esi
    const age=cpu.R4(slot)?ages.get(slot)??0:0
    ages.set(slot,age+1)
    if(crab)rules.leftCrab=mirrored.has(slot)
    const pose=age<=82?Math.round(age*59/82):59+Math.round((age-82)*(last-59)/7)
    if(age>=90){
     W4(slot,0)
     W1(slot+4,0)
     return crab?0x430763:0x43066d
    }
    W4(slot,pose)
    return run()
   })
   hook(end,()=>{
    const slot=crab?cpu.edi:cpu.esi,p=crab?cpu.esi:cpu.edi
    const x=cpu.R4(p+0x18c)
    const contact=crab&&!mirrored.has(slot)?x>151:x<70
    if(ages.get(slot)===83&&contact)return crab?0x430754:0x430662
    return crab?0x430763:0x43066d
   })
  }
  // Use the same side for the warning as for the drawing and the bite.
  hook(0x306dd,run=>{
   if(!mirrored.has(cpu.edi))return run()
   return cpu.R4(cpu.esi+0x18c)<70?0x4306e8:0x430712
  })
  // Gold otherwise clears the first crab when a second crab disappears.
  hook(0x30775,()=>0x430784)
 }
 // 103I-1 12C86–12CFB, 13186–131B0: eleven 24-tick loops,
 // then a random fork. TV ends after the fourth successful fork.
 const forkAt=[0,336,288,312]
 let pending,extraFork=false
 // Gold only checks the finish flag on a left turn. DOS can finish right.
 if(!mode)hook(0x30ac7,run=>{
  const p=cpu.esi,next=run()
  if(R1(p+0x1f2)){
   W1(p+0x1f2,0)
   W4(p+0x200,8)
  }
  return next
 })
 for(const addr of [0x2e380,0x2e5f0,0x2e860,0x2eaa0,0x2ed50,0x2f000,0x2f290,0x2f560,0x2f6b0]){
  hook(addr,run=>{
   const p=cpu.ecx,stage=cpu.R4(p+0x20c)
   let at=cpu.R4(p+0x188)
   if(!mode&&forkAt[stage]&&at===144){
    // Skip only full background loops between the final spawn and the fork.
    at+=forkAt[stage]-264
    W4(p+0x188,at)
   }
   pending={p,stage,free:slots.filter(o=>!R1(p+o)),at,
    left:R1(p+0x1e0),right:R1(p+0x1df)}
   return run()
  })
 }
 hook(0x2d506,run=>{
  if(pending){
   const {p,stage,free,at,left,right}=pending
   pending=null
   if(!mode){
    // Repeat the middle stretch once before Gold's terminal stretch.
    if(stage===2&&cpu.R4(p+0x20c)===3&&!extraFork){
     W4(p+0x20c,2)
     extraFork=true
    }
    if(at===forkAt[stage]){
     const forkSide=dos(32768)%2
     W1(p+0x1e5,forkSide)
     W1(p+0x1e6,1-forkSide)
    }
    // Discard Gold's scripted spawns, but keep its end markers.
    for(const slot of free)W1(p+slot,0)
    W1(p+0x1e0,left)
    W1(p+0x1df,right)
    // 12C0B: one opportunity per 24-frame background loop, first
    // six loops out of eleven. 12388 retries on each free DOS slot.
    if(at%24===0&&at<=120){
     const active=slots.length-free.length+(1-left)+(1-right)
     for(let j=active;j<10;j++){
      if(dos(32768)<=10000)continue
      let type=dos(32768)%4
      if(type===2&&dos(32768)>0x6710)type=3
      const side=dos(32768)%2
      if(type===3)W1(p+(side?0x1df:0x1e0),0)
      else{
       const base=[0x26c,0x24c,0x28c][type]
       const slot=free.find(o=>o>=base&&o<base+32)
       if(slot){
        W4(p+slot-4,0)
        W1(p+slot,1)
        if(type===0){
         if(side)mirrored.delete(p+slot-4)
         else mirrored.add(p+slot-4)
        }
       }
      }
      break
     }
    }
    return run()
   }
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

// DOS 105B, snow.cpp 2D6C selects map1 (DS:A050) for both difficulties.
// Each pair encodes the left/right exit. 0 finishes, 1 hits a dead end,
// 2..7 encode the next column and the speed bit (45D7..4888).
const snowRows=[
 [[2,-1,151,231]],[[2,5,151,200]],[[3,4,139,175],[5,6,172,173]],
 [[1,3,119,155],[2,1,151,146],[4,7,186,146]],
 [[2,5,133,127],[5,6,173,118],[7,1,202,117]],
 [[3,4,120,99],[4,7,150,99],[6,1,185,88]],
 [[1,0,105,68],[1,0,132,66],[0,1,166,66]]
]
function snowRoute(){
 const nodes=snowRows.flat(),links=[]
 let red=false,remainder=0
 for(const [i,row] of snowRows.entries())for(const [l,r,x,y] of row){
  const to=v=>v<2?v===0?30:0:nodes.indexOf(snowRows[i+1][(v>>1)-1])
  links.push([to(l),to(r),x,y])
 }
 return {
  install(cpu,hook){
   const {root:p,R4,W4}=cpu
   hook(0xa320,run=>{
    const table=R4(p+0x10cfc)
    links.flat().forEach((value,i)=>W4(table+i*4,value))
    return run()
   })
   // At the last fork the other exit can be the finish sentinel.
   // Keep a valid node while the wrong-turn sequence is running.
   hook(0xbf60,run=>{
    if(R4(p+0x1c4)===30){
     W4(p+0x1c4,cpu.edi)
     cpu.eax=R4(p+0x1b8)
     return 0x40bfa8
    }
    const target=R4(p+0x1c4)
    const source=nodes[cpu.edi]
    if(target!==cpu.edi){
     const side=links[cpu.edi].indexOf(target)
     red=side>=0&&!!(source[side]&1)
    }
    return run()
   })
   // 430A: every 24 ticks the lead changes by +1 or -0.8.
   // Platin advances the map every seven ticks and uses whole pixels.
   hook(0xdcad,run=>{
    if(red){
     remainder+=21
     if(remainder>=40){W4(p+0x194,R4(p+0x194)+1);remainder-=40}
    }
    return run()
   })
  },
  paint(ctx,graphics,file,k){
   if(!/^kort[1-4]$/.test(file))return false
   if(!this.paper){
    const page=document.createElement('canvas')
    page.width=320;page.height=240
    const c=page.getContext('2d')
    graphics.kort80[0](c,0,0)
    const sheet=document.createElement('canvas')
    sheet.width=320;sheet.height=240
    graphics.kort1[0](sheet.getContext('2d'),0,0)
    // Use blank parchment and the original dead-end icon.
    for(let x=109;x<203;x+=32)c.drawImage(page,72,106,32,134,x,106,32,134)
    for(const [i,[a,b,x,y]] of links.entries()){
     for(const [side,to] of [a,b].entries()){
      if(!to&&i===0)continue
      const [, ,tx,ty]=to===30?[0,0,x+(side?9:-9),y-22]:links[to]||[]
      const dx=to?tx:x+(side?12:-12),dy=to?ty:y-10
      const color=i===0||!to?'#ded5c8':nodes[i][side]&1?'#b43416':'#539613'
      for(const [w,tint] of [[6,'#513b36'],[4,color]]){
       c.strokeStyle=tint;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(dx,dy);c.stroke()
      }
      if(!to)c.drawImage(sheet,119,64,14,14,dx-7,dy-7,14,14)
     }
    }
    for(const [,,x,y] of links){
     c.fillStyle='#413648';c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill()
     c.fillStyle='#77738a';c.beginPath();c.arc(x,y-1,4,0,Math.PI*2);c.fill()
    }
    this.paper=page
   }
   ctx.drawImage(this.paper,0,0)
   return true
  }
 }
}
