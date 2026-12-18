// Wild River Rus. Each map entry holds the left and right destinations,
// then the marker's canvas coordinates. Zero is a dead end, -1 is the exit.
export const maps=[
  [[1, 2, 60, 227],[3, 0, 66, 216],[0, 4, 74, 227],[0, 5, 73, 198],[6, 0, 92, 222],[7, 8, 90, 184],[9, 10, 110, 208],[11, 0, 103, 171],[0, 12, 116, 178],[0, 12, 121, 186],[13, 0, 127, 195],[14, 15, 103, 150],[16, 17, 137, 174],[16, 17, 143, 184],[18, 0, 103, 130],[0, 19, 116, 138],[20, 0, 148, 162],[0, 21, 159, 169],[22, 0, 105, 111],[0, 23, 140, 132],[0, 23, 150, 140],[24, 0, 179, 161],[0, 25, 106, 91],[0, 26, 160, 118],[27, 0, 189, 146],[0, 28, 117, 74],[29, 30, 178, 102],[29, 30, 189, 115],[31, 32, 139, 64],[33, 34, 184, 83],[35, 0, 198, 91],[0, 36, 148, 50],[37, 0, 164, 56],[37, 0, 179, 62],[0, 38, 194, 68],[0, 38, 208, 75],[0, -1, 159, 36],[0, -1, 176, 42],[-1, 0, 217, 55]],
  [[1, 0, 106, 213],[2, 3, 113, 198],[4, 0, 109, 179],[0, 5, 123, 185],[0, 6, 103, 158],[7, 8, 147, 178],[9, 10, 109, 141],[11, 0, 153, 161],[0, 12, 168, 166],[0, 13, 116, 126],[14, 15, 131, 129],[14, 15, 145, 136],[16, 0, 187, 150],[17, 0, 125, 110],[17, 0, 137, 113],[0, 18, 152, 116],[19, 0, 191, 130],[20, 21, 131, 93],[22, 23, 169, 102],[22, 23, 182, 108],[0, 24, 124, 74],[25, 0, 138, 80],[0, 26, 175, 86],[27, 0, 188, 90],[0, 28, 130, 59],[0, 28, 143, 66],[29, 0, 183, 70],[29, 0, 194, 75],[0, -1, 150, 48],[-1, 0, 185, 54]],
  [[1, 2, 116, 196],[0, 3, 119, 180],[4, 5, 133, 186],[6, 0, 129, 166],[6, 0, 141, 172],[0, 7, 154, 177],[8, 0, 137, 151],[9, 0, 173, 167],[10, 11, 130, 134],[12, 0, 179, 153],[13, 0, 122, 116],[0, 14, 135, 121],[15, 16, 173, 135],[0, 17, 113, 97],[18, 0, 154, 113],[18, 0, 167, 116],[0, 19, 180, 119],[0, 20, 120, 82],[21, 22, 159, 96],[23, 0, 199, 108],[0, 24, 138, 69],[0, 24, 150, 74],[25, 26, 163, 80],[27, 0, 205, 94],[0, -1, 154, 57],[0, -1, 166, 63],[-1, 0, 181, 72],[-1, 0, 194, 77]]
]
// CGF name, bank, last collision frame. First rocks and unused CS1 omitted.
export const obstacles=[["as3", 1, 136],
  ["ak3", 1, 122],
  ["ah1", 0, 78],
  ["as2", 1, 72],
  ["as1", 0, 57],
  ["ak2", 1, 52],
  ["bs4", 0, 157],
  ["bh1", 0, 136],
  ["bs3", 1, 116],
  ["bk3", 1, 89],
  ["bs2", 1, 62],
  ["bk2", 0, 54],
  ["bs1", 0, 20],
  ["ch2", 0, 136],
  ["ck4", 1, 123],
  ["cs4", 0, 98],
  ["ch1", 0, 87],
  ["cs3", 1, 78],
  ["ck3", 0, 67],
  ["ck2", 1, 45],
  ["cs2", 0, 29],
  ["dk4", 1, 141],
  ["dk3", 0, 103],
  ["ds1", 1, 67],
  ["dk2", 1, 45]]

export function river(t,{intro,outro,cards,scene,status}){
 const {movie,sprite,part,rand,sound,sequence,lose,win}=t
 const mapIndex=rand(3),route=maps[mapIndex]
 let section=rand(4),node=0,lane=0,f=0,paddle=0,shift=0,lid=0,water
 const spent=new Set()
 // TV clears the four whirlpool entries as well as the unused K1 rocks.
 const streams='abcd'.split('').map(letter=>obstacles.filter(([name])=>
   name[0]===letter&&(t.hard||name[1]!=='h')))
 const rocks=['rockb','rockf','rocks'].map(n=>part(139,k=>movie(n,k),null,40,[[1,n]]))
 const whirl=[scene('whirlanim1','whirl'),scene('whirlanim2','match'),scene('whirlanim3','leak')]
 const openBarrel=[part(30,k=>movie('junctionunclosed',k),'unclosed1',40),
   part(19,k=>movie('junctionunclosed',45+k),'unclosed2',40)]
 const dead=[scene('deadend1','waterfall'),scene('deadend2'),scene('deadend3','tommes')]
 const forks=['junctionv','junctionh'].map(n=>scene(n,null))
 cards.splice(2,3,...rocks.map((clip,i)=>['Камень '+(i+1),[clip]]),
  ['Водоворот',whirl],['Открытая бочка',openBarrel],['Тупик',dead])
 function chart(){
  movie('map',mapIndex)
  const [,,x,y]=route[node]
  if(!(chartTime%16>=8))sprite('pos',0,x-7,y-7)
 }
 let chartTime=0
 function key(n){
  if(chartTime)return
  if(n===0){chartTime=64;return}
  if(shift||lid)return
  if(n===5&&f>=146&&f<=176){lid=1;return}
  if((n===4&&lane===1)||(n===6&&lane===0))shift=1
 }
 function reset(){
  shift=lid=chartTime=paddle=f=lane=0
 }
 function draw(){
  if(chartTime){chart();return}
  movie('backanim'+(section+1),f)
  function layer(front){
   for(const [name,,contact] of streams[section]){
    if(!spent.has(name)&&front===(f>=contact))sprite(name,f)
   }
  }
  layer(false)
  const side=lane?'h':'v'
  if(shift)sprite('skift'+(shift<=5?side:lane?'v':'h'),shift-1)
  else if(lid){
   if(lid<=4)sprite('lagpa'+side,lid-1)
   else sprite('tonde'+side,f%12)
  }else sprite('padle'+side,f%12)
  layer(true)
  status(lid?5:shift?(shift<=5?lane?4:6:lane?6:4):0)
  if(t.showArrows){
   sprite('items',17,198,3)
   if(f>=146&&!lid)t.text('5',160,61,20)
  }
 }
 function step(){
  if(chartTime){chartTime--;return}
  if(shift){
   if(++shift===6)lane=1-lane
   if(shift>10)shift=0
  }
  if(lid&&++lid===5)sound('closetonde')
  if(!lid&&!shift&&f%12===0)sound('padl'+(1+(paddle++%4)),false,72/127)
  if(f===90)water=sound('waterfall',true,.5)
  for(const [name,bank,contact] of streams[section]){
   if(spent.has(name)||lane!==bank||f<contact-4||f>contact)continue
   spent.add(name)
   if(name[1]==='s'){t.add(50);sound('bag')}
   else return lose(name[1]==='h'?whirl:[rocks[rand(3)]])
  }
  if(++f<180)return
  water?.stop()
  if(!lid)return lose(openBarrel)
  const exit=route[node][lane],fork=forks[lane]
  if(!exit)return lose([fork,...dead])
  if(exit===-1)return win([fork,...outro])
  sequence([fork],()=>{
   node=exit
   section=(section+1)%4
   spent.clear()
   f=shift=lid=paddle=0
   t.resume()
  })
 }
 return {description:'Гребите влево и вправо, собирайте мешки и обходите камни. Откройте карту кнопкой 0. Перед водопадом выберите рукав и закройте бочку кнопкой 5.',
  keys:['←','→','0','5'],cards,intro,draw,step,key,reset,ms:60,
  ambience(){sound('ambience',true,.45);sound('ambience2',true,.3)}}
}
