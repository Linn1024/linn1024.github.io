// Browser implementations. Sprite sequences and times are in game ticks.
// Route generation outside the known Train TV pattern is provisional.
function train(t){
  const {movie,at,sprite,part,talk,cut,rand,lose,win,sound,arrows,hud,ctx,get}=t
  const tv='020 010 010 010 212 111 111 111 451 154 111 131 121 541 145 311 211 113 452 154 111 145 541 111 354 011 245 113 542 154 451 111 145 541 111 313 010 010'.split(' ')
  // Each crossover joins a pair of rails. Generated sections always
  // include the return switch, even when the centre is blocked.
  const route=tv.slice(),traffic=tv.map(()=>[])
  for(const [row,track] of [[10,0],[10,1],[20,0],[20,1],[23,1],[31,2],[33,1],[32,0],[32,2]])traffic[row].push(track)
  route[34]='451'
  if(t.hard){
    route.length=traffic.length=3
    const blocks=6+rand(7)
    for(let i=0;i<blocks;i++){
      const left=rand(2)===0
      route.push('111',left?'541':'154','111',left?'451':'145','313')
      traffic.push([],[],[1,left?2:0],[],[])
    }
    route.push('010');traffic.push([])
  }
  const switches=route.map(row=>Math.min(...[row.indexOf('4'),row.indexOf('5')]))
  const connected=(row,lane)=>switches[row]>=0&&(lane===switches[row]||lane===switches[row]+1)
  // Find a valid checkpoint on each rail for recovery after a crash.
  const viable=[],bags=new Set()
  let safe=[1]
  for(let i=route.length-1;i>=0;i--){
    const exits=safe.filter(k=>!traffic[i].includes(k)&&!'03'.includes(route[i][k]))
    viable[i]=exits
    safe=exits.slice()
    if(exits.some(k=>connected(i,k)))safe.push(switches[i],switches[i]+1)
  }
  const rail=['v','m','h'],xs=[44,128,212]
  let lane=1,from=1,turn=0,frame=0,checkpoint=0,switched=-1
  const step=t.hard?32:42
  function world(f){
    const r=route[Math.floor(f/step)]||'010'
    const mask=Number(r[0]!=='0')*4+Number(r[1]!=='0')*2+Number(r[2]!=='0')
    movie('trackcb',8*[0,0,1,3,2,5,4,6][mask]+f%8)
    for(const id of ['v','h'])sprite('stolpoe'+id,f%120,0,-16)
    ctx.fillStyle='#597749';ctx.fillRect(256,0,64,240)
  }
  function hero(){
    const x=Math.round(xs[lane]+(xs[from]-xs[lane])*turn/12)
    const k=Math.floor(frame/3)%4
    sprite('vogn'+rail[lane],k,x-[70,166,262][lane],40)
    sprite('hspump',(2-lane)*4+k,x-[20,128,235][lane],42)
  }
  const intro=[talk('htalest','003-01',()=>world(0),0,-16)]
  const crash=[cut('brase','003-02',80,[[0,'woodsticks']])]
  const hit=[part(34,k=>{world(frame);at('vognm',0,160,210);at('hsramme',4+k%4,160,185);at('togm',Math.min(k+18,38),160,240)},'tudehorn'),talk('htalest','003-04',()=>world(frame),0,-16)]
  const end=[part(36,k=>{world(frame);at('hugoend',k%17,150,194)},'003-08',120)]
  function draw(){
    world(frame)
    const row=Math.floor(frame/step),p=frame%step/step
    for(let j=3;j>=0;j--){
      const n=row+j,r=route[n]
      if(!r)continue
      const depth=1/(1+(j+1-p)*1.6)
      const pair=switches[n]
      if(pair>=0&&j<2){
        const out=r[pair]==='4'
        const name=pair===0?(out?'skiftlm':'skiftml'):(out?'skiftmr':'skiftrm')
        sprite(name,Math.floor(110+77*depth),0,-16)
      }
      for(let i=0;i<3;i++){
        const x=128+(xs[i]-128)*depth,y=90+depth*120
        if(r[i]==='3')sprite('stopklb'+rail[i],Math.floor(47+34*depth),0,-16)
        if(traffic[n].includes(i))at('tog'+rail[i],i===1?36:38,x,y,depth*depth*1.22)
        else if(i!==1&&r[i]==='1')at('sack4'+rail[i],118,x,y,depth*.82)
      }
    }
    hero()
    ctx.fillStyle='#597749';ctx.fillRect(256,0,64,240)
    for(let j=0;j<16;j++){
      const n=row+j,y=224-16*j+Math.floor(16*p)
      for(let i=0;i<3;i++){
        const suffix='lmr'[i],track=route[n]?.[i]||'0',x=268+i*20
        at(track==='0'?'tg'+suffix:'ts'+suffix,0,x,y)
        if(track==='4')at(i?'tcrf':'tclf',0,x,y)
        if(track==='3')at(i===1?'skfm':'skfs',0,x,y)
        if(traffic[n]?.includes(i))at('train'+suffix,0,x,y)
      }
    }
    at('harrow'+'lmr'[lane],0,268+lane*20,218)
    hud()
    if(connected(row,lane)&&row!==switched)arrows([lane===switches[row]?6:4],0)
    else if(turn)arrows([lane<from?4:6],lane<from?4:6)
  }
  return {description:'Меняй путь только на стрелочном переводе. Нажми ← или →, когда появится стрелка. Следи за картой справа, собирай мешки на крайних путях и избегай поездов и тупиков.',keys:['←','→'],intro,
    cards:[['Перед отправлением',intro],['Тупик',crash],['Встречный поезд',hit],['Конец пути',end]],
    ambience(){sound('tog-loop',true,.5)},draw,
    key(k){
      if(turn||![4,6].includes(k))return
      const next=lane+(k===4?-1:1)
      const row=Math.floor(frame/step)
      if(switched===row||!connected(row,lane)||!connected(row,next))return
      switched=row
      from=lane;lane=next;turn=12;sound('klik')
    },
    reset(){
      frame=checkpoint*step
      lane=from=viable[checkpoint][0];switched=-1;turn=0
    },
    step(){
      if(turn)turn--
      if(++frame%step!==0)return
      const n=frame/step-1
      if(n>=route.length-1)return win(end)
      if(viable[n].includes(lane))checkpoint=n+1
      if(traffic[n+1].length)sound('tude')
      if(traffic[n].includes(lane)||'03'.includes(route[n][lane])){
        const seq=traffic[n].includes(lane)?hit:crash
        lane=from=1;turn=0
        return lose(seq)
      }
      if(lane!==1&&route[n][lane]==='1'&&!bags.has(n)){bags.add(n);t.add(100);sound('saek')}
    }}
}

function mountain(t){
  const {sprite,at,movie,cut,talk,part,hud,arrows,sound,win,lose,rand,text}=t
  let f=0,jump=0,level=0,time=t.hard?65:90,side=0
  const intro=[talk('start','006-01')]
  const pit=[cut('fallhole','006-02'),part(35,()=>sprite('china'),'006-03')]
  const tree=[cut('hugofall','006-02b'),cut('hugotree','hittree'),talk('treemout','006-07',()=>movie('hugotree',18))]
  const shortcut=[1,2,3,4,5].map(i=>cut('shortcu'+i,i===1?'shortcut':null))
  const rock=[part(66,k=>{background();sprite('bcrash',k,0,-16)},'hitrock'),talk('rocktalk','006-14',()=>{background();sprite('bcrash',65,0,-16)})]
  const timeout=[part(30,k=>{background();sprite(k<15?'timeout1':'timeout2',k%15,0,-16)},'hcrash')]
  const end=[talk('endtalk','006-16')]
  const types=Array.from({length:24},(_,i)=>i%4===3?'lift':['hole','rock','gold'][rand(3)])
  const period=t.hard?63:78
  function background(){
    const scroll=Math.floor(f/3)%320
    sprite('back',0,-scroll,-16);sprite('clouds',0,-scroll,0);sprite('forest',0,-scroll,-16)
    const kind=types[Math.floor(f/period)]
    if(kind!=='hole'&&kind!=='lift')sprite('mount',f%10,0,-16)
  }
  function draw(){
    background()
    const age=f%period,kind=types[Math.floor(f/period)],p=age/period
    const contact=Math.floor(period*.73)
    if(kind==='hole')sprite('mounhole',Math.floor(50*p),0,-16)
    if(kind==='lift')sprite('mounplat',Math.floor(60*p),0,-16)
    if(kind==='rock')sprite('boulder',Math.floor(p*40),0,-16)
    if(kind==='gold'&&age<=contact){
      const u=age/contact
      at('gold',Math.floor(32*u),156+35*u,103+68*u)
    }
    const dy=jump?Math.sin(jump*Math.PI/24)*62:0
    const edge=kind==='lift'&&jump?Math.sin(jump*Math.PI/24)*40:0
    const pose=jump?Math.floor((24-jump)/5):Math.floor(f/2)%8
    at(jump?'hophul':'hugorun',pose,191+side-edge,177-dy,.77)
    hud();arrows([4,8,6],jump?8:side<0?4:side>0?6:0)
    at('time',f%16,22,94,.72);text(Math.ceil(time),23,111);text((level+1)+'/6',288,53)
    if(t.showArrows&&age>contact-24&&age<=contact&&!jump){
      if(kind==='lift'||kind==='hole')text('↑',122,105,24)
      if(kind==='rock')text('←',122,105,24)
    }
  }
  return {description:'Перепрыгивай провалы, уклоняйся от валунов. По сигналу нажми ↑ на подъёмнике и доберись до вершины до истечения времени.',keys:['←','↑','→'],intro,draw,
    cards:[['У подножия',intro],['Провал',pit],['На дереве',tree,1],['Валун',rock],['Короткий путь',shortcut,4],['Время вышло',timeout],['Вершина',end]],
    ambience(){sound('ambient1',true,.4)},
    key(k){if(k===8&&!jump){jump=24;sound('spjeew')}if(k===4||k===6)side=k===4?-38:38},
    reset(){jump=side=0;if(time<=0)time=45},
    step(){
      if(jump)jump--
      side-=Math.sign(side)*Math.min(1,Math.abs(side))
      if((time-=.04)<=0)return lose(timeout)
      f++
      const i=Math.floor(f/period),age=f%period,kind=types[i]
      if(f%10===0&&!jump)sound('step'+(1+f/10%4),false,.3)
      if(age===Math.floor(period*.73)-21&&kind==='lift')sound('ding')
      if(age!==Math.floor(period*.73))return
      if(kind==='lift'){
        if(!jump){f=(i-2)*period;return lose(tree)}
        level++;sound('pullup')
        if(level===6)return win(end)
        if(level===3)return t.sequence(shortcut)
      }else if(kind==='hole'&&!jump)return lose(pit)
      else if(kind==='rock'&&side>-10&&!jump)return lose(rock)
      else if(kind==='gold'&&!jump){t.add(100);sound('gold')}
    }}
}

﻿function lumberjack(t){
  const {at,sprite,movie,part,cut,talk,sound,hud,arrows,rand,lose,win}=t
  let f=0,lane=1,from=1,jump=0,age=0,pickup=0
  const xs=[83,160,237],gap=t.hard?76:97
  const events=Array.from({length:23},(_,i)=>({side:rand(2)*2,kind:i%3===0?'bag':rand(2)?'tree':'branch'}))
  function water(n){
    let bg=n<430||n>=1470?'eng':'skov',k=n%24
    if(n>=430&&n<487){bg='eng-skov_overg';k=n-430}
    if(n>=1420&&n<1470){bg='skov-eng_overg';k=n-1420}
    movie(bg,k);sprite('vand',n%24)
  }
  function pier(){movie('mole',0);sprite('startmth',12)}
  const intro=[talk('startmth','010-01',pier),part(16,k=>{movie('mole',k%4);at('hghoptilstamme',k,92+k*4,193-40*Math.sin(k/5))},'wood',60)]
  const sink=[part(23,k=>{water(f+k);sprite('stammer_m_dyk',Math.floor(k/3));at('faldev',k%4,160,171+4*k)},'010-04',80,[[11,'plask2']]),cut('hugofalderi_final','010-05')]
  const roll=[cut('hugoroterer+v','010-10')]
  const left=[cut('svup&elgudtilvv','010-07',80,[[45,'010-08']])]
  const right=[cut('svup&elgudtilhv','010-07',80,[[45,'010-08']])]
  const spell=[cut('scyllaspellfin','st-scylla')]
  const end=[cut('kulisse','010-11')]
  // The three ribbons of timber approach at different times. The
  // occupied log stays under Hugo until he jumps or it sinks.
  const drift=i=>(f+[34,0,110][i])%152
  const afloat=i=>i===1||i===lane||drift(i)<100
  function draw(){
    water(f)
    for(let i=0;i<3;i++){
      const id='lmr'[i],phase=drift(i)
      const occupied=i===lane||jump&&i===from
      if(!occupied&&i!==1&&phase>=100){
        const pos=88+Math.floor((phase-100)*1.3)
        sprite('stam_'+id,pos,i===2?160:0,100)
        continue
      }
      const sink=i===lane?Math.floor(8*age/limit):i===1||occupied?0:Math.max(0,Math.floor((phase-76)/3))
      t.ctx.save()
      t.ctx.beginPath();t.ctx.rect([0,108,198][i],145,[124,98,122][i],95);t.ctx.clip()
      sprite('stammer_'+id+'_dyk',sink)
      t.ctx.restore()
    }
    for(let i=Math.max(0,Math.floor((f-160)/gap));i<=Math.floor(f/gap);i++){
      const ev=events[i],p=f-i*gap
      if(!ev||p>=155||ev.got)continue
      const suffix=ev.side===0?'v':'h'
      const region=f>=430&&f<1420?'skov':'eng'
      if(ev.kind==='bag')sprite('saek2'+suffix+'2',p)
      else if(ev.kind==='branch')sprite(region+'svupgren'+suffix+'+',p)
      else {
        sprite('ondttrae_'+suffix+region+'-zoomclip',p)
        sprite('gren'+suffix+'2',p)
      }
    }
    const x=xs[lane]+(xs[from]-xs[lane])*jump/14
    if(jump)at('hugo_'+'vmh'[from]+'vmh'[lane],14-jump,x,173-36*Math.sin(jump*Math.PI/14))
    else if(pickup)at(lane?'hghugotagersaekh+':'hghugotagersaekv+',0,x,169)
    else at(['stand_v','dance_m','stand_h'][lane],Math.floor(f/3)%6,x,173+Math.floor(age*16/limit))
    hud()
    const options=[4,6].filter(n=>{
      const dst=lane+(n===4?-1:1)
      return dst>=0&&dst<=2&&afloat(dst)
    })
    if(!jump)arrows(options,0)
  }
  const limit=t.hard?89:122
  return {description:'Прыгай на подплывшие брёвна по стрелкам и собирай мешки с золотом. Не стой на месте слишком долго — бревно уйдёт под воду.',keys:['←','→'],intro,draw,
    cards:[['С причала',intro,1],['Под водой',sink,1],['На бревне',roll],['Ветка слева',left],['Ветка справа',right],['Заклинание',spell],['Финиш',end]],
    ambience(){sound('st-sub-lp',true,60/127);sound('st-fugle-lp',true,80/127)},
    reset(){age=jump=pickup=0;lane=from=1},
    key(k){const dst=lane+(k===4?-1:k===6?1:0)
      if(jump||dst===lane||dst<0||dst>2||!afloat(dst))return
      from=lane;lane=dst;jump=14;age=pickup=0;sound('wush')},
    step(){
      f++;age++
      if(jump&&!--jump)sound('wood')
      if(pickup)pickup--
      if(age===limit-24)sound('st-gurgle')
      if(age>=limit)return lose(sink)
      if(f===430)return t.sequence(spell)
      if(f>=events.length*gap+150)return win(end)
      const i=Math.floor((f-129)/gap),ev=events[i]
      if(!ev||f-i*gap!==129||jump||lane!==ev.side)return
      ev.got=true
      if(ev.kind==='bag'){t.add(100);sound('st-bag-norm');pickup=9}
      else lose(ev.kind==='tree'?roll:lane?right:left)
    }}
}

function scuba(t){
  const {movie,sprite,at,part,cut,talk,rand,sound,hud,arrows,lose,win}=t
  let f=0,x=0,swim=0,air=70,pump=0,sonar
  const gap=t.hard?62:83
  const intro=[talk('badbrotale2','008-01'),cut('jump&splash','plask')]
  const octopus=[cut('blaeksekv','bph!'),talk('blaeksekvtale','008-03')]
  const crab=[cut('krabbid','008-11')]
  const waterfall=[cut('wfall1','008-07'),cut('wfall2','brusen-st-lp'),cut('wfall3','pjask1')]
  // At age 78 the approaching fish reaches Hugo's head. The next eight
  // frames either swim past him or zoom into the mouth on a hit.
  const fishLength=t.count('fiskzoom'),biteLength=t.count('fiskmund')
  const contact=fishLength-biteLength
  let caught=-1
  const bite=part(biteLength,k=>{
    draw()
    sprite('fiskmund',k)
  },'smaske',100,[[2,'glup']])
  const belly=talk('fiskemavetale','008-05')
  belly.cues.push([Math.max(0,belly.length-9),'burp'])
  const fish=[belly]
  const empty=[cut('bobbleblow','blop'),talk('vandmund','008-10')]
  const end=[cut('slutsekvens','udskyl'),talk('slutsekvenstale2','008-09')]
  const events=Array.from({length:28},(_,i)=>i===9||i===21?'falls':i%2?['fiskzoom','krabbezoomnycut','blaksprutte'][rand(3)]:rand(2)?'kistev':'kisteh')
  function draw(){
    movie('baggrund9',f%24)
    sprite('boelge8',f%8)
    for(let i=Math.max(0,Math.ceil((f-fishLength+1)/gap));i<=Math.floor(f/gap);i++){
      const name=events[i],a=f-i*gap
      if(name==='falls'&&a<60){
        sprite(i===9?'splitvenstre':'splithojre',a*1.4)
        if(t.showArrows) t.text(i===9?'→':'←',160,90,24)
      }else if(i!==caught&&name&&name!=='falls'&&a<t.count(name))sprite(name,a)
    }
    at(pump?'pumpeluft':x<0?'hugosvomv':x>0?'hugosvomh':'hugosvomm',Math.floor(f/3)%8,160+x,233,.78)
    at('airmeter2',70-Math.ceil(air),294,212,.8)
    arrows([4,8,6],pump?8:x<0?4:x>0?6:0);hud()
  }
  return {description:'Меняй ряд клавишами ← и →. Чтобы вернуться в середину, нажми в обратную сторону и дождись конца движения. Из центра всплывай за воздухом на ↑. Нажми ↓, чтобы нырнуть.',keys:['←','↑','↓','→'],intro,draw,
    cards:[['Погружение',intro,1],['Осьминог',octopus],['Краб',crab],['Водопад',waterfall,1],['Укус рыбы',[bite,...fish]],['Без воздуха',empty],['На берегу',end]],
    ambience(){sound('undervand2',true,.65)},
    reset(){air=70;pump=x=swim=0},
    key(k){
      if(pump)return
      if(k===8){pump=24;swim=0;sound('blop');sonar=sound('sonar-st',true,.24)}
      if(k===4||k===6){swim=34;x=k===4?-78:78;sound('pjask2')}
    },
    step(){
      if(pump){if(!--pump)sonar.stop();air=Math.min(70,air+1.5)}else air-=t.hard?.24:.16
      if(air<=0)return lose(empty)
      if(swim)swim--
      else x-=Math.sign(x)*Math.min(8,Math.abs(x))
      if(++f>=gap*events.length+70)return win(end)
      // In Arcade the next object can spawn before the fish reaches Hugo.
      const fishIndex=(f-contact)/gap
      if(events[fishIndex]==='fiskzoom'&&Math.abs(x)<40){
        caught=fishIndex
        return t.sequence([bite],()=>lose(fish))
      }
      const i=(f-59)/gap,name=events[i]
      if(!name||name==='fiskzoom')return
      if(name==='falls'){
        if(i===9?x<40:x>-40)lose(waterfall)
      }else if(name.startsWith('kiste')){
        if((name==='kistev'&&x<0)||(name==='kisteh'&&x>0)){t.add(100);sound('bag_hmmm-st')}
      }else if(name==='blaksprutte'&&x<0)lose(octopus)
      else if(name==='krabbezoomnycut'&&x>0)lose(crab)
    }}
}

function forest(t){
  const {at,sprite,talk,cut,part,sound,hud,arrows,rand,lose,win}=t
  let f=0,jump=0,duck=0
  const distance=(t.hard?5000:3000)+rand(t.hard?4000:3000)
  const events=[]
  let last=-1
  for(let x=390;x<distance;x+=240+rand(135)){
    let type=rand(4)
    while(type===last)type=rand(4)
    events.push({x,type});last=type
    if(rand(2))events.push({x:x+136,type:4})
  }
  function scroll(name,offset,y){
    const x=-offset%960
    sprite(name,0,x,y);if(x<-640)sprite(name,0,x+960,y)
  }
  function bg(){
    const night=f>distance*.48&&f<distance*.8
    scroll(night?'hillsngt':'hillsday',Math.floor(f/6),0)
    scroll(night?'spooky':'paratrees',Math.floor(f/2),night?-16:0)
    for(let x=-f%96;x<320;x+=96)sprite('paraground',0,x,208)
  }
  const intro=[talk('hugo_hello','005-01',bg,0,40)]
  const rock=[cut('hgrock','crunch'),talk('hugo-rock','005-02')]
  const branch=[cut('branch-groggy','bell'),talk('branch-speak','005-11')]
  const trap=[part(16,k=>t.movie('trap-hurts',k%8),'crunch'),talk('traptalk','005-04')]
  const catapult=[cut('hgkatfly','005-06',60,[[35,'005-07'],[106,'005-09']]),talk('catapult-speak','005-08'),cut('hgkathng','005-10',180)]
  const end=[part(38,k=>{bg();at('hugoend',k%8,146,210)},'005-13',120)]
  function draw(){
    bg()
    for(const e of events){
      const x=e.x-f
      if(x<-60||x>390||e.got)continue
      if(e.type===1)at('lonetree',0,x,210)
      at(['stone','branch-swing','faelde','catapult','saek'][e.type],e.type===1?0:Math.floor(f/12)%4,x,e.type===1?167:e.type===4?166:211)
    }
    at(jump?'hugohop':duck?'kravle':'hugoside',jump?Math.floor((26-jump)/9):Math.floor(f/9)%8,67,211-90*Math.sin(jump*Math.PI/26))
    hud();arrows([8,2],jump?8:duck?2:0)
  }
  return {description:'Перепрыгивай камни и ловушки, пригибайся под брёвнами и собирай золото. Остерегайся катапульты.',keys:['↑','↓'],intro,draw,
    cards:[['Начало пути',intro],['Камень',rock],['Бревно',branch],['Капкан',trap],['Катапульта',catapult],['Выход из леса',end]],
    ambience(){sound('atmos-lp',true,.46);sound('water-lp',true,.24)},
    reset(){duck=jump=0},
    key(k){if(jump||duck)return
      if(k===8){jump=26;sound('wush')}
      if(k===2)duck=22},
    step(){
      if(jump)jump--
      if(duck)duck--
      f+=t.hard?5:4
      if(f>=distance)return win(end)
      const e=events.find(o=>!o.got&&o.x-f<=80&&o.x-f>70)
      if(!e)return
      e.got=true
      if(e.type===4){if(!duck){sound('sack-norm');t.add(100)}return}
      if(e.type===1?duck:jump>=4&&jump<=22)return
      lose([rock,branch,trap,catapult][e.type])
    }}
}
export const courses={train,mountain,lumberjack,scuba,forest}
