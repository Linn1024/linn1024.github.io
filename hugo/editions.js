import {mine} from './mine.js'
import {river} from './river.js'
import {bridge} from './bridge.js'
// Gallery cards and menu previews. Live play uses the translated level modules.
const plans={
 snowboard:['Меняй полосу стрелками ← и →. Собирай мешки, объезжай снежки и перед развилкой открывай карту кнопкой 0. Целься в снеговика стрелками ← и →, бросай снежок кнопкой 5.', '456','startbaggrund','021-01','hugostop','021-05','sne-sus2-st-lp','tal','ball bag ball ramp ball turn snowfight','diebeav wrongw'],
 balloon:['Управляй высотой шара стрелками ↑ и ↓, смещайся в стороны стрелками ← и →. Поднимайся над скалами и опускайся под шипами.', '82','intro','018-01','outro','018-16','susen','scoretal','low high low low high','overlaegger underlaegger'],
 dolmen:['Выбирай проход стрелками ← и →. У лифта следи за подсказками на экране. Для кабины используй 9 и 3, для движения вверх и вниз — ↑ и ↓. Кнопка 0 открывает карту.', '462','intro','019-01','outro','019-09','ddrypx','numbers','skull skull dragon skull dragon','death-by-skull death-by-dragon death-by-water'],
 nimbus:['Меняй полосу стрелками ← и →, объезжай камни и собирай канистры с бензином. Перед козой нажми 5, чтобы посигналить.', '4685','csintrotale','022-01','bgslut',null,'mc_motor','objscorenumber','rock bag goat fuel rock goat fuel','csstendoed csgeddoed cshugovaelter'],
 cliffhanger:['Выбери безопасное место для подъёма стрелками ← и →. Когда появится стрелка ↑, нажми её до конца отсчёта. Следи за ловушками и горгульей.', '468','introback','027-01','outro',null,'wind_lp','nums','hole sack flame snake sack dynamite goat','stonedie flamedie gargdie dynadie goatdiev timesup'],
 parachute:['Лети влево и вправо стрелками ← и →. Собирай мешки, облетай тучи и красные шары с бомбами. При встрече с птицей или самолётом подожми ноги, нажав ↑ или 5.', '465','katapult','025-01','land','025-05','46!suuus','numbers','cloud bag bird bag bomb bag plane','hugolyn waterdeath burn240'],
 logbridge:['Прыгай на соседнюю дорожку стрелками ↑ и ↓ или прямо стрелкой →. Запомни четырёх животных по порядку. На замке нажимай 1 для лягушки и 2 для совы.', '682','intro-speak','028-01','outro-part-1',null,'birds','score-font','trap sack beaver dynamite sack silo','death-by-trap-bridge death-by-beaver-bridge death-by-dynamite-bridge death-by-silo'],
 sledge:['Нажми ↑, чтобы перепрыгнуть снеговика или динамит, и ↓, чтобы пригнуться под птицей. На поляне бросай снежки в бобров кнопками 4, 5 и 6.', '82456','intro','026-01','outro','026-04','40!bagg2','scoretal','snowman sack bird bomb bird beavers beavers beavers','snowman addabirddie dynamite'],
 minetrack:['', '462','intro','007-01','end_good','007-09','vogn','score','','intoloft intobar end_bad'],
 swamp:['Нажми ↑ перед ямой или ↓ перед птицей и летучей мышью. Запомни два голоса. У ворот выбери животных по порядку кнопками 1–6. Дождись конца первой анимации, прежде чем нажать вторую кнопку.', '82','introspeak','020-01','endgate','020-13','bg_birds','scoretal','mud bird sack bat water','mudhul bird_crash bat1 mlhul_wave'],
 river:['', '465','talk','030-01','outro','outro','ambience','items','','rockf whirlanim1 deadend1'],
 stones:['Прыгай между дорожками стрелками ← и →. Избегай камней и сетей. Запомни два знака из книги совы. У ворот поворачивай колесо стрелками и подтверждай каждый знак наверху кнопкой 0 или Enter.', '46','hugoind_04','029-01','hugoud_01',null,'rulle2-lp','hugoscore','lava sack net lava sign','stenrammersekvensa netsekvens stenskreda2'],
 applejack:['Перемещайся под яблоней стрелками ← и →. Успей поймать как можно больше падающих яблок, пока идёт сбор.', '46','intro1','015-01','outro','015-05','mainmusic',null,'apple','preoutro'],
 magich:['Следи за напёрстком, под которым спрятан шарик. Когда напёрстки остановятся, выбери нужный кнопкой 1, 2 или 3.', '456','hugoface','016-01','hugoface','016-04','fugle-lp','numbers','cup','hugoface']
}
const arrows={4:'←',6:'→',8:'↑',2:'↓',5:'5'}
// Include controls for later phases, even if the menu preview never shows them.
const panelKeys={
 dolmen:['←','→','↑','9','↓','3','0'],
 balloon:['←','↑','↓','→','0'],
 magich:['1','2','3'],
 stones:['←','→','0','Enter'],
 swamp:['↑','↓','1–6'],
 snowboard:['←','5','→','0'],
 parachute:['←','→','5','0']
}
export const editions=Object.fromEntries(Object.keys(plans).map(game=>[game,create]))
function create(t){
 const {game:g,ctx,at,sprite,movie,part,cut,count,rand,add,sound,text,clamp}=t
 const [description,buttons,start,voice,end,last,ambient,digits,order,films]=plans[g]
 const scene=(name,v)=>t.movies[name]?cut(name,v,t.movies[name].ms||80):part(count(name),k=>{ctx.clearRect(0,0,320,240);sprite(name,k)},v)
 function speech(face,v,background){
  const poses=t.sync[v]
  if(!poses?.length)return scene(face,v)
  return part(poses.length,k=>{
   background?.()
   const frame=Math.max(0,poses[k]-1)
   if(t.movies[face])movie(face,frame)
   else sprite(face,frame)
  },v,clamp(t.durationMs[v]/poses.length,80,125))
 }
 const intro=[['logbridge','swamp','magich','nimbus'].includes(g)?speech(start,voice):scene(start,voice)]
 const outro=[scene(end,last)]

 if(g==='applejack')intro.push(scene('intro2'),scene('intro3'))
 if(g==='dolmen'){
  intro.splice(0,1,scene(start),speech('intro+speak',voice))
  outro.splice(0,1,scene(end),speech('outro+speak',last))
 }
 if(g==='swamp')outro.splice(0,1,speech('hugotalk_outro','020-09'),scene(end))
 const willow=['cat','frog','pig','crow2','cow','chicken']
 const willowLabels=['Кошка','Лягушка','Свинья','Ворона','Корова','Курица']
 const gateIntro=g==='swamp'?[speech('hugotalk_outro',last)]:[]
 const gateMiss=g==='swamp'?[speech('hugotalk_outro','020-10')]:[]
 const selected=new Set()
 function panel(frame=0,button=0){
  movie('pushbuttons',frame)
  if(!t.showArrows)return
  if(button)sprite('tryktal',button+5)
  else for(let i=1;i<=6;i++)if(!selected.has(i))sprite('tryktal',i-1)
 }
 // SwampPlugin 4223dd–42284b. Six successive poses, each held on contact.
 function pressAnimal(n){
  const base=(n-1)*11
  return part(31,k=>panel(base+(k<4?k:Math.max(4,k-20)),n),
   null,40,[[4,'click'],[7,willow[n-1]],[25,'click2']])
 }
 const voices={
  snowboard:['021-08','021-04'],balloon:['018-06','018-07'],
  dolmen:[null,'019-04'],parachute:['025-04','025-03','025-02'],
  logbridge:['028-07','028-06','028-12'],sledge:[null,'026-03','026-02'],
  minetrack:['007-02','007-04','007-06'],swamp:['020-03','020-15','020-02','020-05'],
  stones:['029-11','029-05','029-08'],magich:['016-05']
 }[g]||[]
 const deaths=films.split(' ').map((name,i)=>[scene(name,voices[i])])
 if(g==='cliffhanger'){
  // These patches have local coordinates. Match them to the closing frame.
  function line(back,face,id,x,y){
   const poses=t.sync[id]
   return part(poses.length,k=>{
    back()
    sprite(face,Math.max(0,poses[k]-1),x,y)
   },id,clamp(t.durationMs[id]/poses.length,80,125))
  }
  const lastFrame=name=>()=>movie(name,count(name)-1)
  intro[0]=line(()=>sprite('introback'),'introspeak',voice,148,137)
  const finish=lastFrame('outro')
  outro.splice(0,1,cut('outro','birds_lp',t.movies.outro.ms),line(finish,'outhugo','027-07',0,-8))
  for(const [i,name,face,id,x,y,effect] of [
   [0,'stonedie','stonespeak','027-03',199,154,'stonefall'],
   [1,'flamedie','flamespeak','027-04',108,151,'earflame'],
   [3,'dynadie','dynspeak','027-05',131,136,'bang'],
   [5,'timesup','timespeak','027-08',129,126,'fallstone']
  ])deaths[i]=[cut(name,effect,t.movies[name].ms),line(lastFrame(name),face,id,x,y)]
  // Frames 100–127 reserve a red rectangle for the talking head.
  deaths[2]=[part(100,k=>movie('gargdie',k),'gargfall',40,[[65,'ground']]),
    line(lastFrame('gargdie'),'gargspeak','027-09',0,-8)]
  deaths[4]=[cut('goatdiev','goathit',40,[[12,'goathmpf']])]
 }
 if(g==='parachute'){
  const talkOver=(name,face,id)=>speech(face,id,()=>movie(name,count(name)-1))
  intro.splice(0,1,cut('katapult','025-01',80,[[22,'afskud']]),
   part(count('geronimo'),k=>sprite('geronimo',k,0,-16),'46!suuus',60),
   part(count('hugoenter'),k=>{sprite('skyh',k,0,-16);sprite('hugoenter',k,0,-16)},'39-udfol',55))
  deaths[0]=[cut('hugolyn','48-baang',70),talkOver('hugolyn','lighttalk','025-04')]
  deaths[1]=[cut('waterdeath','29-adaah',40),part(t.sync['025-03'].length,k=>{
   sprite('skyh',k%100,0,-16)
   sprite('birdhugoleft',k%16,0,-16)
   sprite('birdhugoleftbody',Math.max(0,t.sync['025-03'][k]-1),0,-16)
  },'025-03',105)]
  deaths[2]=[cut('burn240','45-xplos',40),talkOver('burn240','burntalk','025-02')]
  outro.splice(0,1,cut('land','46!suuus',40),speech('outro2','025-05',()=>movie('land',99)))
 }
 if(g==='dolmen'){
  deaths[0].push(speech('death-by-skull+speak','019-05'))
  deaths[2].push(speech('death-by-water+speak','019-06'))
 }
 if(g==='swamp'){
  deaths[0].push(scene('mudhul2','020-04'))
  deaths[2].push(scene('bat2'))
 }
 const cards=[['Начало',intro],['Финал',outro],...deaths.map((a,i)=>['Неудача '+(i+1),a])]
 if(g==='swamp'){
  cards.push(['У ворот',gateIntro],['Неверный ответ',gateMiss])
  willowLabels.forEach((label,i)=>cards.push([label,[pressAnimal(i+1)]]))
 }
 if(g==='parachute'){
  const labels=['Молния','Встреча с птицей','Взрыв']
  labels.forEach((name,i)=>{cards[2+i][0]=name})
 }
 if(g==='cliffhanger'){
  const labels=['Камнепад','Огонь','Горгулья','Динамит','Удар слева','Время вышло']
  labels.forEach((name,i)=>{cards[2+i][0]=name})
  cards.push(['Удар справа',[cut('goatdieh','goathit',40,[[12,'goathmpf']])]],['Карта',[cut('map','map',120)]])
 }
 const loss={
  cliffhanger:['diespeak','027-10','027-11','027-12'],
  snowboard:['bighead','021-03','021-10','021-07'],
  logbridge:['post-death-chat','028-02','028-03','028-04'],
  dolmen:['post-death+speak','019-11','019-12','019-10'],
  balloon:['stortale_final','018-13','018-14','018-15'],
  sledge:['storhugony_fix','026-05','026-06','026-07'],
  minetrack:['gabemund','007-03','007-05','007-08'],
  swamp:['telllives','020-11','020-12','020-14']
 }[g]
 let course
 const reactions=loss?.slice(1).map((v,i)=>{
  const reaction=speech(loss[0],v,()=>course?course.draw():draw())
  cards.push([['Потеря жизни','Последний шанс','Игра окончена'][i],[reaction]])
  return reaction
 })
 // Raw movies are listed separately in the resource picker.
 const cycle=(k,f)=>Math.floor(f)%count(k)
 const bg=(k,f)=>movie(k,cycle(k,f))
 const pose=(k,f,x=0,y=0)=>sprite(k,cycle(k,f),x,y)
 const hit=k=>{if(k)sound(k)}
 const track=order.split(' ')
 const side=i=>['v','m','h'][i]
 const laneX=i=>60+i*100
 const span=t.hard?48:68
 const total=g==='applejack'?24:g==='magich'?1:track.length*(t.hard?3:2)
 let thrown=-1,aim=160,shot=0,climbing=false
 let index=0,f=0,lane=1,obstacle,kind,pressed=0,until=0,dir=0,gas=36,alt=0,answer=[],gate=false
 if(g==='minetrack'){
  course=mine(t,{intro,outro,deaths,reactions,cards,status})
  return course
 }
 if(g==='river')return river(t,{intro,outro,cards,scene,status})
 if(g==='logbridge'){
  course=bridge(t,{speech,scene,intro,cards,reactions,status})
  return course
 }
 const pick=()=>t.hard?rand(3):[0,2,1,0,1,2][index%6]
 function prepare(){
  thrown=-1;aim=160;shot=0;climbing=false
  f=pressed=until=dir=0
  kind=track[index%track.length]
  obstacle=pick()
  if(['turn','fork','skull','net','ramp','sign'].includes(kind)&&obstacle===1)obstacle=rand(2)*2
  if(g==='sledge')obstacle=kind==='beavers'?rand(3):1
 }
 prepare()
 const symbols=[]
 // StonesPlugin checks book IDs 0,1,2,3 at wheel frames 22,0,45,68.
 const stops=[22,0,45,68]
 let wheel=0,turn=0
 if(g==='stones'){
  symbols.push(rand(4),rand(4))
  outro.splice(0,1,part(50,k=>{
   movie('tremmer_op_07',k)
   sprite('drejehjul_13',wheel,0,-16)
   sprite('hugo_pos_11',2,0,-16)
  },'gitter-op',80,[[18,'winner']]))
  const book=symbol=>part(36,k=>movie('bog_03',8*symbol+Math.min(8,k<12?Math.floor(k/2):k<24?6:6+Math.floor((k-24)/4))),
   'ugle-symbol-in',60,[[10,'ugle-symbol-view'],[25,'ugle-symbol-out']])
  const owl=[scene('hugoind_04','ugle-start'),speech('uglesync_18','029-14'),...symbols.map(book),scene('hugoud_01','ugle-step3')]
  intro.splice(0,1,...owl)
  cards.push(['Книга совы',owl,2])
 }
 function drawWheel(){
  movie('tremmer_op_07',0)
  sprite('drejehjul_13',wheel,0,-16)
  sprite('hugo_pos_11',2-turn*2,0,-16)
  if(t.showArrows)text('←   Enter   →',160,28,15)
 }
 if(g==='swamp'){
  const first=rand(6)+1,other=rand(5)+1
  symbols.push(first,other>=first?other+1:other)
 }
 const swaps=Array.from({length:t.hard?9:6},()=>rand(2))
 const cupStart=rand(3)
 function cups(){
  const time=t.hard?10:16, elapsed=Math.max(0,f-40)/time
  const pos=[0,1,2]
  for(const i of swaps.slice(0,Math.floor(elapsed))) [pos[i],pos[i+1]]=[pos[i+1],pos[i]]
  return {pos,swap:swaps[Math.floor(elapsed)],fraction:elapsed%1}
 }
 function key(n){
  if(gate&&g==='swamp'){
   if(n<1||n>6||selected.has(n))return
   t.sequence([pressAnimal(n)],()=>{
    const correct=n===symbols[answer.length]
    answer.push(n)
    if(correct){selected.add(n);add(100)}
    const feedback=correct?'point1':'select_wrong'
    if(answer.length===2){
     t.sequence([part(15,()=>panel(),feedback,40)],()=>{
      if(selected.size===2)t.win(outro)
      else t.sequence(gateMiss,()=>t.finish(false))
     })
    }else {t.resume();sound(feedback)}
   })
   return
  }
  if(gate){
   if(turn)return
   if(n===4||n===6){
    turn=n===4?1:-1
    sound(n===4?'handle-out':'handle-in')
    sound(n===4?'wheel-turn1':'wheel-turn2')
   }else if(n===5){
    const ok=wheel===stops[symbols[answer.length]]
    answer.push(wheel)
    const check=part(12,drawWheel,ok?'symbol-correct-st':'symbol-fail-st',40)
    if(!ok){
     const bars=part(25,k=>{
      movie('tremmer_op_07',0)
      sprite('drejehjul_13',wheel,0,-16)
      sprite('hugo_kig_op_07',k,0,-16)
     },'gitter-ned',80,[[21,'gitter-slam']])
     t.sequence([check,bars,speech('fangetsync_05','029-15')],()=>t.finish(false))
    }else if(answer.length===2)t.win([check,...outro])
    else t.sequence([check])
   }
   return
  }
  if(!buttons.includes(String(n)))return
  if(g==='magich'){
   if(cups().swap!==undefined)return
   const won=cups().pos[n-4]===cupStart
   if(won)add(Math.max(100,t.score))
   t.sequence([speech('hugoface',won?'016-04':'016-05')],()=>t.finish(won))
   return
  }
  if(g==='parachute'){
   if(n===5){
    if(!avoid){avoid=count('avoid');hit('35-knirk')}
    return
   }
   if(glide||avoid)return
   const dst=clamp(lane+(n===4?-1:1),0,2)
   if(dst!==lane){dir=dst-lane;lane=dst;glide=14}
   return
  }
  if(g==='sledge'&&kind!=='beavers'&&n!==8&&n!==2)return
  if(g==='snowboard'&&kind!=='snowfight'&&n===5)return
  pressed=n;until=f+22
  if(kind==='beavers'){
   if(n>=4&&n<=6&&f-shot>10){shot=f;thrown=n-4;hit('snekast')}
   return
  }
  if(kind==='snowfight'){
   if(n===4||n===6)aim=clamp(aim+(n===4?-32:32),32,288)
   if(n===5&&f-shot>12){
    shot=f;hit('kaste2')
    if(Math.abs(aim-snowX())<45)thrown=1
   }
   return
  }
  if(g==='sledge'&&n===8)hit('44_hop')
  if(g==='sledge'&&n===2)hit('33_duk')
  if(g==='balloon'){alt=n===8?-1:1;hit('pust');return}
  if(n===4||n===6){
   dir=n===4?-1:1
   lane=g==='dolmen'?1+dir:clamp(lane+dir,0,2)
   if(g==='stones')hit('hop1')
  }
  if(n===8&&g==='cliffhanger'){climbing=true;hit('climblr')}
  if(n===5&&g==='nimbus')hit('mc_horn')
  if(n===8&&g==='swamp')hit('020-08')
 }
 const snowX=()=>160+95*Math.sin(f*.12)
 const active=()=>f<until?pressed:0
 function failure(){
  const a=active(),same=lane===obstacle
  switch(g){
   case 'snowboard':return kind==='turn'?!same?1:-1:kind==='ramp'?!same?1:-1:kind==='ball'&&same?0:-1
   case 'balloon':return kind==='low'?alt>=0?1:-1:alt<=0?0:-1
   case 'dolmen':return kind==='dragon'?a===2?-1:1:lane===1?2:same?0:-1
   case 'nimbus':return gas<=0?2:kind==='rock'&&same&&a!==8?0:kind==='goat'&&same&&a!==5?1:-1
   case 'cliffhanger':return !climbing?5:same?['hole','flame','snake','dynamite','goat'].indexOf(kind):-1
   case 'sledge':return kind==='sack'||a===(kind==='bird'?2:8)?-1:['snowman','bird','bomb'].indexOf(kind)
   case 'swamp':return kind==='sack'||a===(['mud','water'].includes(kind)?8:2)?-1:['mud','bird','bat','water'].indexOf(kind)
   case 'stones':return same&&kind==='lava'?0:same&&kind==='net'?1:-1
   default:return -1
  }
 }
 let skiing
 function skiSound(){
  skiing?.stop()
  skiing=sound(kind==='beavers'?'baevsne':'40!bagg2',true,.45)
 }
 const length=g==='applejack'?Math.round(span*.65):g==='parachute'?span+18:span
 let glide=0,avoid=0,picked=false
 const glideX=()=>laneX(lane)-dir*100*glide/14
 function flyX(){
  const p=clamp((f-(length-50))/46,0,1)
  return index%2?400-480*p:-80+480*p
 }
 function bgSky(){sprite('skyh',(index*length+f)%count('skyh'),0,-16)}
 const airborne=()=>kind==='bird'||kind==='plane'
 function step(){
  if(gate){
   if(turn){
    wheel=(wheel+turn+91)%91
    if(stops.includes(wheel))turn=0
   }
   return
  }
  f++
  if(g==='swamp'&&f===8&&(index===1||index===6))hit(willow[symbols[index===1?0:1]-1])
  if(g==='magich'){
   const period=t.hard?10:16
   if(f>=40&&(f-40)%period===0){
    if(cups().swap!==undefined)hit('move'+(1+Math.floor(f/period)%3))
    else if(f===40+period*swaps.length)hit('016-03')
   }
   return
  }
  if(g==='parachute'){
   if(glide)glide--
   if(avoid)avoid--
   if(f===1&&kind==='plane')hit('close-flyby')
   if(f===1&&kind==='bird')hit('29-adaah')
   const x=glideX()
   if(airborne()){
    const dx=Math.abs(x-flyX())
    if(dx<(kind==='bird'?34:52)&&!(avoid>=4&&avoid<=18))
      return t.lose(deaths[kind==='bird'?1:2])
   }else if(f===length-22&&Math.abs(x-laneX(obstacle))<45){
    if(kind==='bag'){picked=true;add(100);hit('25-gosak')}
    else return t.lose(deaths[kind==='cloud'?0:2])
   }
   if(f===length){
    if(++index===total)return t.win(outro)
    picked=false
    const oldDir=dir
    prepare();dir=oldDir
   }
   return
  }
  if(f<length)return
  if(kind==='beavers'||kind==='snowfight'){
   const success=thrown===(kind==='beavers'?obstacle:1)
   if(success){add(100);hit(kind==='beavers'?'sneramt1':'xplo1')}
   else hit(kind==='beavers'?'beavgrin':'danger2!')
   index++
   if(index===total){t.win(outro);return}
   const fight=kind==='snowfight'
   prepare()
   if(g==='sledge'&&kind!=='beavers')skiSound()
   if(fight)t.sequence([scene(success?'ramthoejre':'snemandgaarselv')])
   return
  }
  if(g==='nimbus'&&!(kind==='fuel'&&lane===obstacle))gas-=4
  const fail=failure()
  if(fail>=0){t.lose(deaths[fail]);return}
  const collected=['bag','sack','fuel','gold','apple'].includes(kind)&&(lane===obstacle||['sledge','swamp'].includes(g))
  if(collected){
   add(100)
   hit(({snowboard:'moent-rul',cliffhanger:'getsack',nimbus:'gas_pickup',sledge:'25_bonus',swamp:'point1',applejack:'catch'})[g])
   if(kind==='fuel')gas=36
  }
  if(g==='dolmen'&&kind==='skull'){add(50);hit('boink')}
  if(g!=='applejack'&&g!=='dolmen')add(10)
  if(++index===total){
   if(g==='swamp'){gate=true;t.sequence(gateIntro);return}
   if(g==='stones'){gate=true;return}
   t.win(outro);return
  }
  prepare()
  if(kind==='beavers')skiSound()
  if(kind==='snowfight')t.sequence([scene('hugomoedersnemandvenstre','danger2!')])
 }

 function status(pressedKey=active()){
  const head=({cliffhanger:'lifes',parachute:'hugoliv',dolmen:'lives',logbridge:'lives',stones:'hugohoveder',swamp:'hugo_lives',nimbus:'objhugolife'})[g]
  if(!['magich','applejack'].includes(g)){
   if(g==='minetrack')sprite('score',10,0,-16)
   if(head&&count(head)>1){
    if(t.lives>1)at(head,t.lives-(count(head)===4?1:2),49,39,.8)
   }else for(let i=0;i<t.lives-1;i++){
    if(g==='minetrack')at('score',11,48+40*i,240)
    else at(head||digits,head?0:10,22+i*35,43,.85)
   }
  }
  if(digits)Array.from(String(t.score)).reverse().forEach((d,i)=>at(digits,+d,g==='minetrack'?271-i*24:303-i*15,g==='minetrack'?229:30,.9))
  else text(String(t.score),284,28,16)
  if(!t.showArrows||gate)return
  const configs={
   snowboard:['pile',[4,5,6],4],balloon:['pile',[4,8,6,2],5],
   sledge:['pile',[8,2,4,5,6],5],river:['items',[4,5,6],3,11],
   minetrack:['arrows',[4,6,2],1,0,2],logbridge:['buttons',[8,6,2],1,0,2],
   swamp:['arrows',[8,2],1,0,2],parachute:['pile',[4,6,5],3],
   stones:['hugopile',[4,6],3],dolmen:['buttons',[0,1,2,3,4,5,6,7,8,9],0]
  }
  let keys=buttons.split('').map(Number)
  if(g==='parachute')pressedKey=avoid?5:glide?dir<0?4:6:0
  if(g==='snowboard'&&kind!=='snowfight')keys=[4,6]
  if(g==='sledge')keys=kind==='beavers'?[4,5,6]:[8,2]
  if(g==='magich')return
  keys.forEach((n,i)=>{
   const x=160+(i-(keys.length-1)/2)*28
   const down=g==='balloon'?alt===(n===8?-1:1):g==='cliffhanger'&&n===8?climbing:pressedKey===n
   if(configs[g]){
    const [file,order,hi,offset=0,stride=1]=configs[g]
    at(g==='dolmen'&&down?'buttons-hi':file,offset+order.indexOf(n)*stride+(down?hi:0),x,32,.78)
   }else if(g==='cliffhanger')at(({4:'leftarrow',6:'rightarrow',8:'uparrow'})[n],down?2:1,x,86,.72)
   else if(g==='nimbus'&&n!==8)at('objbuttons',({4:0,5:2,6:4})[n]+Number(down),x,32,.8)
   else text(arrows[n],x,28,18,down?'#ffcb42':'#fff')
  })
 }
 function draw(){
  if(gate){if(g==='swamp')panel();else drawWheel();return}
  const p=f/length,a=active(),k=index*length+f,x=laneX(lane),ox=laneX(obstacle)
  const approach=(name,y=200)=>at(name,Math.floor((count(name)-1)*p),160+(ox-160)*p,94+(y-94)*p)
  ctx.fillStyle='#112036';ctx.fillRect(0,0,320,240)
  switch(g){
   case 'snowboard':
    if(kind==='snowfight'){
     movie('snemand+back+hugo',Math.floor(p*91))
     at('sigtekorn',0,aim,112)
     if(shot&&f-shot<14){
      pose(aim<160?'hugoksne':'hugoksnh',f-shot,0,-16)
      at('snebold',f-shot,aim,168-(f-shot)*5)
     }
     break
    }
    bg('ligeud1.'+(1+index%4),k)
    if(kind==='turn')text(obstacle?'↱':'↰',160,109,43)
    else{
     const item=(kind==='ball'?'ballh':kind==='ramp'?'rampe':'sack')+side(obstacle)
     // Keep the target readable as it moves away from the vanishing point.
     const u=Math.min(1,p*1.4)
     at(item,Math.floor(50+19*p),160+(ox-160)*u,134+p*82)
    }
    pose('hugo'+side(lane),k,0,-16)
    pose('snevejr',k,0,-16)
    break
   case 'balloon':
    bg(index%2?'background':'background2',k)
    if(p>.25){
     const frame=Math.floor((p-.25)*10)
     if(kind==='low'){
      sprite('zoommodhula',frame,0,-10)
      sprite('zoommodhulb',frame,0,-10)
     }else sprite('zoommodovera',frame,0,-10)

    }
    pose('3dgynge_bruges2',k,0,alt*47-12)
    pose(a===8?'hugo_hive':'3dstand',k,0,alt*47-12)
    pose('3dgynge_kurv',k,0,alt*47-12)
    if(t.showArrows&&p>.25)text(kind==='low'?'↑':'↓',251,90,24)
    break
   case 'dolmen':{
    if(kind==='dragon')bg('dragon-left',f)
    else bg('ordinary+tunnel',f)
    const tunnel=ctx.getImageData(76,35,168,144)
    const pixels=tunnel.data
    for(let j=0;j<pixels.length;j+=4)if(pixels[j]===128&&pixels[j+1]===0&&pixels[j+2]===128){
     pixels[j]=24;pixels[j+1]=16;pixels[j+2]=25
    }
    ctx.putImageData(tunnel,76,35)
    if(kind==='skull'){
     // Each source frame contains both views of the same object.
     for(const [id,cx] of [['skull',ox],['sack',320-ox]]){
      const frame=t.get(id,Math.floor(46+12*p))
      const half=Math.floor(frame.w/2),w=38+30*p,h=w*frame.h/half
      ctx.drawImage(frame.bitmap(),cx<160?0:frame.w-half,0,half,frame.h,cx-w/2,131+p*52-h,w,h)
     }
    }
    const name=a===2?'dragon-left-duck':a?'walk':'stand'
    const frame=t.get(name,cycle(name,f)),img=frame.bitmap()
    ctx.drawImage(img,0,0,img.width/2,img.height,x-34,109,68,125)
    break
   }
   case 'nimbus':{
    bg('bgnormal',k)
    const item={rock:'objstenskredm',goat:'objged',bag:'objsaek01',fuel:'objbenzindunk'}[kind]
    approach(item)
    const name=a===8?'hugohop':a===5?'hugobrugerhornet':'hugonormal'
    const img=t.get(name,cycle(name,a?22-(until-f):k)).bitmap()
    const w=86
    const sx=[55,176,297][lane]-t.get(name,cycle(name,a?22-(until-f):k)).x-w/2
    ctx.drawImage(img,sx,0,w,img.height,x-47,94-(a===8?50:0),94,146)
    at('objpetrolgauge',gas-1,269,85,.6)
    break
   }
   case 'cliffhanger':
    pose('mainback',index,0,-16)
    at({hole:'hole',sack:'sack',flame:'flame',snake:'snake',dynamite:'dynamite',goat:'goatv'}[kind],f,ox,68+p*110)
    at('mainhugo',climbing?1+f%12:0,x,222-(climbing?33:0),.8)
    at('timer',Math.floor(371*p),155,61,.6)
    break
   case 'parachute':{
    bgSky()
    if(airborne()){
     const plane=kind==='plane'
     const name=plane?'bigplane':index%2?'addal':'addar'
     at(name,cycle(name,f),flyX(),plane?176:160,plane?.85:.82,plane&&index%2===0)
    }else{
     const name=kind==='cloud'?'cloud':kind==='bomb'?'redballoon':['blueballoon','greenballoon','dblueballoon'][index%3]
     const y=152+4*(length-22-f)
     if(kind!=='bag'||f<length-22||!picked)
      at(name,Math.floor(f/2)%(kind==='bomb'?20:count(name)),ox,y)
    }
    const poseName=avoid?'avoid':glide?dir<0?'glidev':'glideh':'glide'
    const poseIndex=avoid?count('avoid')-avoid:glide?14-glide:k%16
    sprite(poseName,poseIndex,glideX()-160,0)
    break
   }
   case 'sledge':
    if(kind==='beavers'){
     ctx.drawImage(t.field,0,-16)
     sprite('baever'+side(obstacle)+'_fix',Math.floor(54*p),0,-16)
     sprite('kaste'+side(thrown<0?1:thrown),thrown<0?0:Math.min(10,f-shot),0,-16)
     if(thrown>=0&&f-shot<10)at('snebold_fix',(f-shot)%7,105+(laneX(thrown)-105)*(f-shot)/10,158-5*(f-shot),.55)
     break
    }
    bg('background',k)
    if(kind==='bird')at('adda_fix',4+f%12,364-p*243,134,.78)
    else at(({snowman:'snowman_fix',bomb:'dyna_fix',sack:'sack_fix'})[kind],Math.floor(6+p*11),365-p*245,215,.82)
    at(a===8?'hugoflyve_fix':a===2?'hugoaddaavoid_fix':'drivecycle_fix',f%9,82,218-(a===8?105:0))
    break
   case 'swamp':{
    ctx.fillStyle='#99ceec';ctx.fillRect(0,0,320,240)
    sprite('bgtrees',0,-(k%2700),0)
    const layer='main_layer'+[0,1,2,3,5,7,9,10][index%8]
    sprite(layer,0,-Math.floor((t.get(layer,0).w-320)*p),-16)
    if((index===1||index===6)&&f>=8&&f<36){
     at('treemouth',Math.floor((f-8)/3),65,142)
     text(willowLabels[symbols[index===1?0:1]-1],75,60,13)
    }
    const name={mud:'mudhole',water:'vandhul1',bird:'bird',bat:'batattack',sack:'sack'}[kind]
    const cx=-35+p*290
    if(kind==='mud'||kind==='water'){
     const frame=t.get(name,cycle(name,f))
     ctx.save()
     ctx.beginPath();ctx.ellipse(cx,188,53,12,0,0,Math.PI*2);ctx.clip()
     ctx.drawImage(frame.bitmap(),cx-54,175,108,26)
     ctx.restore()
    }else if(kind==='bat')at(name,Math.floor(7+p*10),cx,141,.64)
    else at(name,cycle(name,f),cx,kind==='bird'?138:195)
    at(a===8?'hugo_jump':a===2?'hugo_crawl':'hugo_walk',f%8,255,a===8?115:190)
    break
   }
   case 'stones':
    bg('bg'+String.fromCharCode(97+index%6),k)
    pose('stoneloop_05',k,0,-8)
    if(kind==='sign')at('kort'+side(obstacle),f,ox,145)
    else approach(kind==='net'?'net'+side(obstacle)+'_02':(kind==='lava'?'lava':'guld')+side(obstacle)+'_02',180)
    pose('hugonorm'+side(lane),k,0,0)
    break
   case 'applejack':
    sprite('mainback',0,-40)
    at('apple',0,ox,45+148*p)
    at('mainhugo',f%12,x,235,.85)
    at('bowl',0,x,178)
    at('timer',Math.floor(index*30/total),20,56,.8)
    break
   case 'magich':{
    sprite('back')
    const {swap,fraction}=cups()
    const hands=t.get('hands',swap===undefined?0:Math.floor((swap*50+fraction*49)))
    const img=hands.bitmap()
    ctx.drawImage(img,0,0,128,98,64,16,179,137)
    if(f<40){ctx.fillStyle='#ffca48';ctx.beginPath();ctx.arc(96+58*cupStart,179,9,0,7);ctx.fill()}
    for(let j=0;j<3;j++){
     const moving=j===swap||j===swap+1,delta=moving?(j===swap?1:-1):0
     const cx=96+58*(j+delta*fraction)
     const y=149-(f<40?19:0)+delta*22*Math.sin(fraction*Math.PI)
     ctx.drawImage(t.get('hands',0).bitmap(),j*42,102,42,32,cx-29,y,59,45)
     if(swap===undefined)text(String(4+j),cx,218,17)
    }
    break
   }
  }
  status()
 }
 return {description,reactions,keys:panelKeys[g]??buttons.split('').map(n=>arrows[n]),intro,cards,key,draw,step,
  reset(){if(!gate){lane=1;alt=0;gas=36;climbing=false;glide=avoid=0;picked=false;f=pressed=until=dir=0}},
  ambience(){
   if(gate)return
   if(g==='sledge'){sound('39!susen',true,.38);skiSound()}
   else if(ambient)sound(ambient,true,.45)
  }}
}
