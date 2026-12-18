// LogBridgePlugin, Platin Rus. Map initialization 448C38–449188.
// Each column spans 20 stream frames. Rows run from the far bank to the front.
// - water, . log, = solid bridge, S sack, B beaver, T trap, D dynamite, Y spring.
const maps=[
 ['--SYT.-Y.TYY-Y...S=S=T===S==D=T=D=S-BY.Y.T-',
  '....SYS..-S..Y.Y..=B==DST=DSS=BS===.SB.....',
  '---B...YS..B...Y-.==DS==D=======TS=...S-TY-'],
 ['--SYSY-S...D-.S.TD==S==D==S=D==SSDS-...BSS-',
  '....BYS..-.B..B...=DBT==T=B=DT=B=T=..T.....',
  '---....BSY...TS.-YS==TBS==T==S=T==SBTYY-SS-']
]
const items={S:'sack',B:'beaver',T:'trap',D:'dynamite',Y:'silo'}
const solid=x=>x===0||x>=18&&x<=34
const symbols=['','frog','owl']
export function bridge(t,{speech,scene,intro,cards,reactions,status}){
 const {movie,sprite,count,part,sound,sequence,lose,win,rand}=t
 const map=maps[Number(t.hard)]
 const animals=[7,17,27,37].map(column=>({column,id:1+rand(2)}))
 const lockIntro=[scene('outro-part-1','outro-steps'),speech('outro-introduction-speak','028-08')]
 const opened=[speech('outro-concluding-speak','028-09'),scene('outro-part-2','outro-open')]
 const closed=[speech('outro-concluding-speak','028-10')]
 const lockKey=n=>part(17,k=>movie('outro-code-lock',(n===1?18:1)+k),null,40,[[4,'outro-press'],[11,'outro-release']])
 cards[1]=['Замок на выходе',lockIntro]
 cards.push(['Лягушка',[lockKey(1)]],['Сова',[lockKey(2)]],['Замок открыт',opened],['Неверный код',closed])
 let column=0,lane=1,from=1,frame=0,idle=0,moving=false,lock=false,entered=0,queued=0
 const soundsPlayed=new Set(),taken=new Set()
 function key(n){
  if(lock){
   if(n!==1&&n!==2)return
   sequence([lockKey(n)],()=>{
    if(animals[entered].id!==n){sequence(closed,()=>t.finish(false));return}
    if(++entered===animals.length)win(opened)
    else t.resume()
   })
   return
  }
  if(![8,6,2].includes(n))return
  if(moving){if(frame>=14)queued=n;return}
  const to=lane+(n===8?-1:n===2?1:0)
  if(to<0||to>2)return
  from=lane;lane=to;moving=true;frame=idle=0
  sound('jump-boing')
 }
 function reset(){
  lane=from;frame=idle=queued=0;moving=false
 }
 function accident(type,x){
  const surface=solid(x)?'bridge':'log'
  if(type==='-')return [scene('death-by-fall','fall-woosh'),scene('death-by-fall-speak-anim','028-05')]
  if(type==='B')return [scene('death-by-beaver-'+surface,'death-by-beaver-hit'),speech('death-by-beaver-'+surface+'-speak','028-06')]
  if(type==='T')return [scene('death-by-trap-'+surface,'death-by-trap-trigger'),scene('death-by-trap-scream','028-07')]
  if(type==='D')return [scene('death-by-dynamite-'+surface,'explode'),speech('death-by-dynamite-speak','028-12')]
  return [scene('death-by-silo','death-by-silo-spring')]
 }
 function step(){
  if(lock)return
  if(!moving){
   if(!solid(column)&&++idle>=count('log-'+lane)*5)lose(accident('-',column))
   return
  }
  frame++
  for(const a of animals){
   if(column*20+frame-a.column*20+120===82&&!soundsPlayed.has(a.column)){
    soundsPlayed.add(a.column);sound(symbols[a.id])
   }
  }
  if(frame<20)return
  const x=column+1,type=map[lane][x]
  if(!'.=S'.includes(type)){lose(accident(type,x));return}
  column=x;moving=false;from=lane;frame=0
  if(type==='S'){
   taken.add(column);t.add(50);sound('pickup-'+rand(2))
  }else sound(solid(x)?'jump-land-bridge':'jump-land-log-'+rand(4))
  if(column===42){lock=true;sequence(lockIntro);return}
  const next=queued;queued=0
  if(next)key(next)
 }
 function draw(){
  if(lock){movie('outro-code-lock',0);return}
  const camera=column*20+frame
  movie('stream',camera)
  for(const a of animals){
   const i=camera-a.column*20+120
   if(i>=0&&i<151)sprite(symbols[a.id],i,0,-16)
  }
  for(let row=0;row<3;row++){
   if(!moving&&row===lane&&!solid(column))sprite('log-'+row,Math.floor(idle/5),0,-16)
   for(let x=column+5;x>=Math.max(0,column-1);x--){
    const name=items[map[row][x]],i=85+camera-x*20
    if(name&&i>=0&&i<110&&!(x===column&&row===lane&&taken.has(x)))sprite(name+'-'+row,i,0,-16)
   }
   if(row===lane){
    const pose=moving?'jump-'+from+(from===lane?'':'-'+lane):'wait-'+lane
    sprite(pose,moving?Math.floor(count(pose)*frame/20):t.clock%count(pose),0,-16)
   }
  }
  status(moving?(from===lane?6:from>lane?8:2):0)
 }
 return {description:'Прыгайте на соседнее бревно или участок моста. ↑ и ↓ меняют ряд, → ведёт прямо. Запомните четырёх животных. На замке нажмите 1 для лягушки и 2 для совы в порядке их появления.',
  keys:['↑','→','↓','1','2'],intro,cards,reactions,key,step,draw,reset,
  ambience(){if(!lock)sound('birds',true,.45)}}
}
