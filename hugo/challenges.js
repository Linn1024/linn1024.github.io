const choice=k=>[1,2,3].includes(k)?k-1:[4,5,6].indexOf(k)
function rope(t){
  const {movie,part,cut,talk,text,rand,sound,sequence,win,finish}=t
  const prize=rand(3)
  const intro=[cut('intro1','002-01',80,[[76,'ba-25'],[142,'002-02']]),talk('intro2','002-03'),cut('intro3','002-04',140)]
  const stairs=[cut('stairs','002-06',80,[[36,'002-07']])]
  const happy=[cut('caselive','002-08',80,[[106,'ba-17'],[183,'002-11'],[246,'skrig']]),cut('happy','002-12')]
  const fail=[cut('casedie','002-08',80,[[94,'hexhaha'],[145,'002-09'],[231,'002-10']])]
  function draw(){
    movie('caselive',0)
    text('Выбери верёвку',160,225)
  }
  return {description:'Выбери одну из трёх верёвок кнопкой 1, 2 или 3. От твоего выбора зависит, удастся ли Кузе освободить семью.',keys:['1','2','3'],intro:[...intro,...stairs],draw,
    cards:[['В замке',intro],['Лестница',stairs],['Спасение',happy],['Катапульта',fail],['Снова вместе',[happy[1]]]],
    ambience(){sound('ba-13',true,.3)},
    key(k){
      const n=[3,6,9].indexOf(k)
      if(n<0)return
      if(n===prize){t.add(t.score);win(happy)}
      else sequence(fail,()=>finish(false))
    },step(){}}
}

function key(t){
  const {movie,sprite,at,cut,part,sound,rand,sequence,text,win,finish}=t
  const shapes=[]
  while(shapes.length<3){
    const shape=rand(9)+2
    if(!shapes.includes(shape))shapes.push(shape)
  }
  const prize=rand(3),limit=t.hard?105:160,show=t.hard?76:106
  let f=0
  function back(k){movie('baggrund',Math.floor(k/4)%4);sprite('ild',Math.floor(k/3)%4);sprite('forgrund')}
  const intro=[part(35,k=>{back(k);at('hop',k/2,80,218,.82)},'05-50',70)]
  const fail=[cut('gitter','lukhegn',80,[[14,'05-56']])]
  const happy=[cut('stikkein','midi96',140),cut('kugleend','midi97')]
  function draw(){
    back(f)
    sprite('kistestill',0,0,158)
    at('kiste',1,160,231)
    at('keyholes',shapes[prize]-1,160,214)
    for(let i=0;i<3;i++){
      const x=56+i*104
      at('pladebag',0,x,137,1)
      if(f<show)at('key'+shapes[i],Math.min(27,Math.floor(f/2)),x,112,.8)
      at('knapper',i,x,162)
      text(i+1,x,155,13)
    }
    at('timeglas',Math.floor(f/3)%48,284,232,.8)
    text(f<show?'Запомни ключи':'Выбери ключ · '+Math.ceil((limit+show-f)/25),160,25)
  }
  return {description:'Запомни форму каждого из трёх ключей. Посмотри на замочную скважину сундука и выбери подходящий ключ кнопкой 1, 2 или 3, пока не истекло время.',keys:['1','2','3'],intro,draw,
    cards:[['В сокровищнице',intro],['Решётка',fail],['Открытие сундука',happy,1]],
    ambience(){sound('05-47',true,.25);sound('keysnd2',true,.4)},
    key(k){
      const n=choice(k)
      if(n<0)return
      if(n===prize){t.add(t.score);win(happy)}
      else sequence(fail,()=>finish(false))
    },
    step(){if(++f>=limit+show)sequence(fail,()=>finish(false))}
  }
}

function witch(t){
  const {sprite,at,movie,part,cut,sound,rand,sequence,arrows,win,finish,get,text}=t
  const field=new Set(),keyPos=rand(4)*6+1+rand(4),exit=2
  // Keep one path to the key and the far doorway clear.
  const safe=new Set([32,26,20,14,8,2])
  const row=keyPos-keyPos%6
  for(let x=Math.min(keyPos%6,2);x<=Math.max(keyPos%6,2);x++)safe.add(row+x)
  while(field.size<(t.hard?12:8)){
    const square=rand(36)
    if(!safe.has(square))field.add(square)
  }
  let pos=32,prev=pos,have=false,hop=0,f=0,dir='h',last=0
  const limit=t.hard?650:1000,flash=field.size*11
  const intro=[cut('dooropen','024-01',100)]
  const death=[cut('bombdie','explo',80,[[9,'024-03']])]
  const timeout=[cut('timeout','024-04',95)]
  const end=[cut('outro','knirk'),cut('endscene','024-06')]
  function center(n){
    const a=get('fliser',n)
    return [a.x+a.w/2-40,a.y+a.h/2-11]
  }
  function draw(){
    sprite('backpic',0,-40,-12)
    sprite('flammer',Math.floor(f/3)%4,-40,-12)
    sprite('afskylia',Math.floor(f/3)%15,-40,-12)
    const [dx,dy]=center(exit)
    at('gitter',0,dx,dy,.72)
    if(!have){const [x,y]=center(keyPos);at('key1',Math.floor(f/3)%8,x,y,.78)}
    else at('key2',f%8,29,36)
    if(f<flash){
      const n=[...field][Math.floor(f/11)]
      const [x,y]=center(n)
      at('lyn',f%11,x,y)
      sprite('fliser',n,-40,-12)
      text('Запомни удары молний',160,24)
    }else text(Math.ceil((limit+flash-f)/25),290,25)
    const [x,y]=center(pos),[px,py]=center(prev)
    const level=Math.floor(pos/6),stage='fedcba'[level]
    at(hop?'hop'+stage+dir:'vend'+stage+dir,hop?14-hop:0,
      x+(px-x)*hop/14,y+(py-y)*hop/14-26*Math.sin(Math.PI*hop/14))
    arrows([4,8,6,2],hop?last:0)
  }
  return {description:'Запомни, куда ударила молния Сциллы. Прыгай стрелками по безопасным клеткам, подбери ключ и доберись до двери в дальнем ряду.',keys:['←','↑','↓','→'],intro,draw,
    cards:[['За дверью',intro],['Взрыв',death],['Время вышло',timeout],['В коридоре',[end[0]]],['Последняя молния',[end[1]]]],
    ambience(){sound('hulelyd',true,.5)},
    key(k){
      if(hop||f<flash)return
      const d={4:-1,6:1,8:-6,2:6}[k]
      if(!d||(k===4&&pos%6===0)||(k===6&&pos%6===5)||pos+d<0||pos+d>35)return
      prev=pos;pos+=d;hop=14;dir=d<0?'v':'h';last=k;sound('hop'+(rand(4)+1))
    },
    step(){
      if(f<flash&&f%11===0)sound('torden1',false,.5)
      if(++f>=flash+limit)return sequence(timeout,()=>finish(false))
      if(hop&&!--hop){
        if(field.has(pos))return sequence(death,()=>finish(false))
        if(pos===keyPos&&!have){have=true;sound('saek')}
        if(pos===exit&&have){t.add(t.score);win(end)}
      }
    }}
}

function icecavern(t){
  const {sprite,at,part,talk,cut,text,hud,arrows,win,lose,sound,rand}=t
  const route=[6,8,6,8,6,2,6,2,6,8,6,8,6,2,6,2,6]
  if(t.hard)for(let i=1;i<route.length;i+=4){route[i]=rand(2)?2:8;route[i+2]=route[i]}
  const code=[rand(3)+1,rand(3)+1,rand(3)+1]
  let f=0,index=0,jump=0,last=0,entered=0,delay=0
  const spots=[[69,187],[125,163],[182,187],[235,155]]
  const intro=[talk('hugobig','009-01',()=>sprite('lysvenstre'),0,-16)]
  const fall=[cut('hoppeforkertvenstre','009-04')]
  const fallR=[cut('hoppeforkerthojre','009-04')]
  const boxes=[cut('ramtafboksehojre','ba-22',100,[[6,'009-02']])]
  const boxesL=[cut('ramtafboksevenstre','ba-22',100,[[6,'009-02']])]
  const stone=[cut('ramtafsten','ga-39',100,[[5,'009-05']])]
  const end=[part(40,k=>{sprite('lyshojre');at('gate',Math.floor(k/2),160,218)},'009-09',100)]
  const vases=()=>[4,9,14].filter(v=>v<=index).length
  function draw(){
    sprite(index<9?'lysvenstre':'lyshojre',Math.floor(t.clock/3)%11)
    if(index===route.length){
      at('gate',0,160,218)
      text('Вспомни код',160,41)
      for(let i=0;i<3;i++){
        at('vase'+(i+1),0,74+i*86,164)
        text(i+1,74+i*86,184)
      }
      text('●'.repeat(entered)+'○'.repeat(3-entered),160,230)
      return
    }
    for(const [x,y] of spots)at('poles',0,x,y+82)
    const [x,y]=spots[index%4], [nx,ny]=spots[(index+1)%4]
    if([4,9,14].includes(index+1))at('vase'+code[vases()],Math.floor(t.clock/3)%10,nx,ny)
    const u=jump?1-jump/14:0
    at(jump?(nx<x?'hopv1':'hoph1'):'vendhf1',jump?14-jump:0,x+(nx-x)*u,y+(ny-y)*u-48*Math.sin(Math.PI*u))
    if(f>40)at('hojresten',Math.floor((f-40)/3),x,Math.min(y-32,60+(f-40)*3))
    hud();arrows([4,8,2,6],last)
    for(let i=0;i<vases();i++)at('vase'+code[i],0,123+i*37,230,.76)
    text(({6:'→',8:'↑',2:'↓'})[route[index]],nx,ny-44,23)
  }
  return {description:'Прыгай по стрелкам и не задерживайся на льду. Запомни, какие предметы появляются при подборе ламп. У ворот выбери их в том же порядке кнопками 1–3.',keys:['↑','↓','→','1–3'],intro,draw,
    cards:[['В пещере',intro],['Падение влево',fall],['Падение вправо',fallR],['Ловушка слева',boxesL],['Ловушка справа',boxes],['Камнепад',stone],['Ворота',end]],
    ambience(){sound('ia-56',true,.16)},
    reset(){f=jump=last=entered=0},
    key(k){
      if(jump)return
      if(index===route.length){
        if(k<1||k>3)return
        if(code[entered]!==k){entered=0;return lose([talk('hugobig','009-10',()=>sprite('lyshojre'),0,-16)])}
        sound('ba-24')
        if(++entered===3)win(end)
        return
      }
      if(![4,6,8,2].includes(k))return
      if(k!==route[index])return lose(k===4?fall:fallR)
      jump=14;last=k;sound('ia-62')
    },
    step(){
      if(index===route.length)return
      if(jump){
        if(!--jump){
          index++;f=last=0
          if([4,9,14].includes(index)){sound('ia-70');t.add(100)}
          if(index===route.length)sound('009-08')
        }
      }else if(++f>(t.hard?62:88))lose([stone,boxesL,boxes][index%3])
    }}
}

﻿function labyrinth(t){
  const {sprite,at,movie,talk,cut,part,sound,rand,arrows,hud,win,lose,text,sequence}=t
  // Junctions are in the coordinate system of the original parchment.
  const nodes=[[157,211],[157,186],[125,186],[125,176],[141,176],[141,161],[151,161],[151,136],[141,136],[141,106],[151,106],[151,86],[126,86],[126,76],[151,76],[151,61],[186,186],[186,161],[186,136],[176,136],[176,106],[101,176],[101,136],[101,106],[161,106],[161,86],[217,161],[217,121],[176,121],[217,176],[196,176],[196,186]]
  const edges=nodes.map(()=>({}))
  function link(i,j){
    const [x,y]=nodes[i],[a,b]=nodes[j]
    const k=x===a?y>b?8:2:x>a?4:6
    edges[i][k]=j;edges[j][10-k]=i
  }
  for(let i=0;i<15;i++)link(i,i+1)
  for(const path of [[1,16,17,18,19,28,20,24,10],[19,7],[17,6],[3,21,22,23,9],[22,8],[24,25,11],[17,26,27,28],[26,29,30,31,16]])
    for(let i=1;i<path.length;i++)link(path[i-1],path[i])
  const prize=rand(3),gold=new Set([1,4,6,7,9,11,13,16,18,21,25,27])
  const traps=new Set(t.hard?[5,17,23,25]:[17,23])
  let footsteps,chasm
  let f=0,pos=0,dst=0,walk=0,last=0,map=0,stage=0,jump=0,time=t.hard?65:95
  const bg=()=>{movie('baggrund_m.sand&skinner',f%12);sprite('scoreboard')}
  const intro=[talk('hugobig','001-01',bg,0,-16)]
  const blast=[cut('eksplosion','bang'),part(38,k=>{bg();sprite('hugoblowshojre3',k)},'001-02')]
  const cart=[part(30,k=>{bg();at('wagondrivesby',k%4,370-k*16,170)},'crash!-st'),talk('hugowagonspeak','001-06',bg)]
  const fall=[part(36,k=>{movie('kloefthul');sprite('faldened2',k)},'001-13'),talk('riverhead','001-14',k=>movie('river',k%3))]
  function doors(){movie('doorroombackground');sprite('scoreboard');hud()}
  const gems=[part(43,k=>{doors();sprite('guldmoentbjerg3',Math.floor(k/2))},'001-16',90)]
  const wrong=[part(27,k=>{doors();sprite('megalem',k/3)},'001-13')]
  const crossing=[talk('hugobig','001-09',bg,0,-16)]
  function draw(){
    if(stage===2){doors();text('Выбери дверь · 1   2   3',160,222);return}
    if(stage===1){
      movie('kloefthul');sprite('bro4',f%13,0,-16)
      const p=f%94
      if(p<88)sprite('megahul',p,0,-16)
      at(jump?'hopoverhul2':'trold_femigang',jump?18-jump:f%8,160,197-70*Math.sin(jump*Math.PI/18),.72)
      sprite('scoreboard');hud();text('↑',160,56,22);return
    }
    if(map){
      movie('arcademap',0)
      const [x,y]=nodes[pos]
      at(t.hard?'arcademaparrows':'maparrows',0,x,y+6)
      text(Math.ceil(time),250,42);return
    }
    bg()
    const next=edges[pos][8]
    if(gold.has(next))sprite('goldright',56,0,-16)
    if(traps.has(next))sprite('dynamite_eksplo2',44,0,-16)
    if(pos===4||pos===10)at('vogn2',Math.floor(f/3)%36,(f*3)%440-60,138)
    at(last===4?'hugowalksleft2':'hugowalksright2',walk?Math.floor(f/2)%8:0,160,190,.8)
    sprite('scoreboard')
    hud()
    const ways=Object.keys(edges[pos]).map(Number)
    if(t.showArrows)for(const k of ways)text(({4:'←',6:'→',8:'↑',2:'↓'})[k],160+(k===4?-65:k===6?65:0),k===8?68:k===2?181:126,23)
    text(Math.ceil(time),36,236,12)
  }
  return {description:'Ищи выход из шахты. Нажми 0, чтобы посмотреть карту за 100 очков в ТВ или 500 в Аркаде. На мосту нажми ↑ для прыжка, у дверей выбери 1, 2 или 3.',keys:['←','↑','→','0','1–3'],intro,draw,
    cards:[['В шахте',intro],['Взрыв',blast,1],['Вагонетка',cart],['Падение',fall],['Выход из шахты',crossing],['Сокровища',gems],['Люк',wrong]],
    ambience(){
      if(stage===1){
        chasm=sound('afgrund-st-lp',true,.5)
        footsteps=sound('run-lp',true,.42)
      }
    },
    reset(){time=t.hard?65:95;walk=jump=map=f=0},
    key(k){
      if(stage===2){
        if(k<1||k>3)return
        if(k===prize+1){t.add(1000);win(gems)}
        else sequence(wrong,()=>t.finish(false))
        return
      }
      if(stage===1){if(k===8&&!jump)jump=18;return}
      if(k===5){if(!map)t.add(t.hard?-500:-100);map=map?0:80;return}
      if(walk||!(k in edges[pos]))return
      map=0;last=k;dst=edges[pos][k];walk=16;footsteps=sound('run2-lp',true,.42)
    },
    step(){
      f++
      if(stage===2)return
      if(stage===1){
        if(jump)jump--
        if(f%94===65&&!jump)return lose(fall)
        if(f===282){footsteps.stop();chasm.stop();stage=2;sound('001-15')}
        return
      }
      if(map)map--
      if((time-=.04)<=0)return lose([talk('hugobig','001-11',bg,0,-16)])
      if(!walk||--walk)return
      footsteps.stop()
      pos=dst
      if(traps.delete(pos))return lose(blast)
      if((pos===4||pos===10)&&Math.abs(f*3%440-220)<34)return lose(cart)
      if(gold.delete(pos)){t.add(100);sound('guld-st')}
      if(pos===15){stage=1;f=0;sequence(crossing)}
    }}
}
export const challenges={rope,key,witch,icecavern,labyrinth}
