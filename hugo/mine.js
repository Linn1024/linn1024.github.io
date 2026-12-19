// Wild River Rus. Tunnels contain length, junction type, obstacle pattern and two exits.
const routes=[[[524, 100, 0, 1, 2], [524, 100, 1, 3, 4], [524, 100, 2, 5, 6], [524, 100, 3, 7, 8], [524, 100, 3, 9, 10], [524, 100, 2, 9, 10], [524, 100, 1, 11, 12], [524, 106, 2, 0, 1], [524, 100, 3, 13, 14], [524, 100, 1, 13, 14], [524, 106, 2, 1, 2], [524, 106, 3, 1, 2], [524, 106, 1, 2, 3], [524, 106, 2, 0, 1], [524, 106, 3, 1, 2]], [[524, 100, 0, 1, 2], [524, 100, 1, 3, 4], [524, 100, 2, 5, 6], [524, 100, 3, 7, 8], [524, 100, 3, 9, 10], [524, 100, 2, 9, 10], [524, 100, 1, 11, 12], [524, 100, 2, 14, 15], [524, 100, 3, 16, 17], [524, 100, 1, 16, 17], [524, 100, 2, 18, 19], [524, 100, 3, 13, 20], [524, 100, 1, 21, 22], [524, 100, 2, 18, 19], [524, 106, 3, -1, 0], [524, 106, 3, 0, 1], [524, 106, 2, 0, 1], [524, 106, 1, 1, 2], [524, 106, 2, 1, 2], [524, 106, 3, 2, 3], [524, 106, 1, 2, 3], [524, 106, 2, 2, 3], [524, 106, 3, 3, -1]]]
const markers=[[[13, 88], [-4, 70], [22, 66], [-32, 45], [-5, 47], [16, 44], [38, 37], [-40, 12], [-26, 20], [-6, 24], [13, 16], [31, 7], [49, 9], [-22, 3], [6, 0]], [[10, 97], [-3, 76], [17, 75], [-27, 58], [-8, 55], [8, 50], [38, 55], [-44, 34], [-29, 30], [-12, 27], [4, 25], [47, 36], [66, 37], [23, 12], [-56, 5], [-39, 1], [-21, -3], [-5, -5], [10, -4], [27, -6], [37, 2], [59, 4], [77, 7]]]
const targets=[[[-50, -65], [-12, -75], [48, -75], [84, -55]], [[-43, -68], [-19, -72], [27, -72], [65, -68]]]
const patterns=[[[6, 103], [33, 101], [141, 102], [237, 102], [330, 103]], [[6, 103], [33, 101], [141, 102], [222, 103], [249, 101]], [[9, 102], [102, 103], [141, 101], [222, 103], [249, 101]], [[9, 102], [105, 102], [198, 103], [225, 101], [321, 101]]]
const poses=[0, 1, 1, 1, 2, 2, 2, 3, 5, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 10, 11, 12, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 12, 11, 10, 15, 16, 17, 17, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 19, 19, 19]

export function mine(t,{intro,outro,deaths,reactions,cards,status}){
 const {rand,sprite,movie,count,sound}=t
 const mode=Number(t.hard),map=routes[mode],goals=[rand(4)]
 if(!mode){
  let second
  do second=rand(4);while(second===goals[0])
  goals.push(second)
 }
 let node=0,f=0,pose=0,choice=0,chartTime=100
 let turning=null,music
 const events=()=>patterns[map[node][2]]
 const turns=[t.cut('turn_l',null,100),t.cut('turn_r',null,100)]
 function key(n){
  if(chartTime||turning)return
  if(n===0){chartTime=100;return}
  if(f>=424){
   if(n===4||n===6)choice=n
   return
  }
  if(pose>=8)return
  if(n===4&&!events().some(([a,k])=>k===101&&f-a>=75&&f-a<=82))pose=47
  if(n===2&&!events().some(([a,k])=>k===102&&f-a>=77&&f-a<=82))pose=8
 }
 function draw(){
  if(turning){turning.clip.draw(turning.frame);return}
  if(chartTime){
   const k=Math.floor((100-chartTime)/2)%5
   movie(mode?'map2':'map1',k)
   const [dx,dy]=[[0,0],[0,0],[0,-2],[1,-2],[1,-1]][k]
   for(const id of goals){
    const [x,y]=targets[mode][id]
    sprite('pil',k,x+dx,y+dy)
   }
   sprite('pil',5,...markers[mode][node])
   return
  }
  movie('backgr',f%12)
  if(f>=473)sprite('split',f-473,0,-16)
  function layer(type,name,front=false){
   for(const [start,id] of events()){
    const age=f-start
    if(type===id&&age>=0&&age<count(name)&&front===(id===102&&age<=84))
     sprite(name,age,0,-16)
   }
  }
  layer(103,'gold')
  layer(101,'bar')
  layer(102,'loft')
  sprite('vogn',poses[pose],0,-16)
  layer(102,'loft',true)
  if(f>=424)sprite('skilt',Math.floor((f-424)/5)%count('skilt'),240,15)
  status(choice||(pose>=47?4:pose>=8&&pose<30?2:0))
 }
 function step(){
  if(turning){
   const {clip,exit}=turning
   if(++turning.frame<clip.length)return
   turning=null
   if(map[node][1]===106){
    if(goals.includes(exit))t.win(outro)
    else t.sequence(deaths[2],()=>t.finish(false))
    return
   }
   node=exit
   f=pose=choice=0
   chartTime=100
   return
  }
  if(chartTime){chartTime--;return}
  if([8,30,47,70].includes(++pose))pose=0
  f++
  for(const [start,id] of events()){
   const age=f-start
   if(id===103&&age===61){
    t.add(100);sound('gold')
    if(pose<8)pose=30
   }
   if(age!==82)continue
   if(id===101&&(pose<52||pose>64))return t.lose(deaths[1])
   if(id===102&&(pose<13||pose>23))return t.lose(deaths[0])
  }
  if(f===424)sound('blink')
  if(f<map[node][0])return
  const side=choice?Number(choice===6):rand(2)
  const exit=map[node][3+side]
  turning={clip:turns[side],exit,frame:0}
 }
 return {description:'Перед стойкой нажми ←, чтобы наклониться, а под низкой балкой нажми ↓, чтобы пригнуться. Запомни путь к выходу на карте. После сигнала выбери поворот стрелкой ← или →.',
  keys:['←','↓','→','0'],cards,intro,reactions,draw,key,step,get ms(){return turning?100:40},
  reset(){pose=0;f++},
  ambience(){
   sound('vogn',true,.45)
   if(music?.ended)return
   const offset=music?.currentTime||0
   music=sound('musik',false,.35)
   if(offset)music.currentTime=offset
  }}
}
