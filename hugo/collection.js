import {groupScenes,goldGroups,sceneButton,renderGroups} from './scene_groups.js'
import {picture} from './gold_picture.js'
import {editions} from './editions.js'
﻿import {bytes,sprites,film,tiles} from './media.js'
import {earlyAudio} from './classic-audio.js'
import {classicRules} from './classic.js'
import {challenges} from './challenges.js'

// Each collection has its own namespace. Names such as score and pile are reused.
export async function loadResources(game,preload){
  const catalog=await (await fetch(Object.hasOwn(editions,game)?'./editions.json':'./catalog.json')).json()
  const parts=game==='rope'?['ropeintro','ropeoutro']:[game]
  const extra=Object.hasOwn(editions,game)?(await (await fetch('./extra_files.json')).json())[game]:null
  const entries=parts.flatMap(g=>Object.values(catalog[g])).concat(Object.values(extra||{}))
  const paths=[...new Set(entries.map(r=>r[0]))]
  if(game==='labyrinth')paths.push('011-07.oos')
  const durationMs=Object.fromEntries(entries.filter(([p])=>p.endsWith('.wav')).map(([p,ms])=>[p.split('/').pop().slice(0,-4),ms]))
  const audio={},graphics={},movies={},sync={},raw={}
  const queue=paths.slice()
  async function worker(){
    while(queue.length){
      const path=queue.shift(),file=path.split('/').pop()
      const name=file.slice(0,-4),ext=file.slice(-3)
      if(ext==='bmp'){
        const img=new Image()
        img.src='./media/'+path
        await img.decode()
        graphics[name]=[Object.assign((ctx,x,y)=>ctx.drawImage(img,x,y),{x:0,y:0,w:img.width,h:img.height,bitmap:()=>img})]
        continue
      }
      if(ext==='wav'){
        audio[name]=path.slice(0,-4)
        if(/^\d{3}-/.test(name))await preload?.(audio[name])
        continue
      }
      if((ext==='raw'||ext==='iff')&&['forest','icecavern','labyrinth'].includes(game)){graphics[name]=picture(await bytes(path));continue}
      if(!['lzp','til','cgf','oos'].includes(ext)||name==='font')continue
      const data=await bytes(path)
      if(ext==='cgf')raw[name]=data
      if(ext==='til'&&!paths.includes(path.slice(0,-3)+'lzp'))movies[name]=tiles(data)
      if(ext==='lzp')movies[name]=await film(name,data)
      if(ext==='oos'){
        const v=new DataView(data.buffer)
        const start=v.getUint32(24,true)
        sync[name]=data.slice(start,start+v.getUint32(start-4,true))
      }
    }
  }
  await Promise.all(Array.from({length:6},worker))
  // Rope's TELE buttons and SCORE digits belong to the castle, not the stairs.
  const base={dolmen:'ordinary+tunnel',logbridge:'stream',snowboard:'snevejr',balloon:'2dgyngeny_final3',nimbus:'bgnormal',train:'trackcb',key:'baggrund',witch:'backpic',rope:'caselive',icecavern:'lysvenstre'}[game]
  let palette=movies[base]?.palette
  if(raw[base])palette=(await sprites(base,raw[base])).palette
  if(['dolmen','logbridge'].includes(game)){
    const data=await bytes('platin/'+game+'/palette.pal')
    palette=Uint32Array.from({length:256},(_,i)=>0xff000000|data[12+3*i]|data[13+3*i]<<8|data[14+3*i]<<16)
  }
  for(const [name,data] of Object.entries(raw))graphics[name]=await sprites(name,data,palette)
  // 108B SAKB.PBR and BALBOMB.PBR use SKYEROP.TIL's RGB palette.
  // Keep separate frame caches because sprites() decodes each bitmap only once.
  let balloons
  if(game==='parachute'){
    const rgb={9:0xff1100,17:0x4364a3,25:0x001877,26:0x887788,27:0xddccdd,
      33:0xd11100,35:0x551111,41:0x004466,45:0xa81100,49:0xdd7755,52:0x000011,
      53:0xffccaa,54:0xaa4422,61:0xcccccc,79:0xff4600,83:0xffffff,104:0x6a94d3,105:0xffaa88}
    balloons={late:{},classic:{}}
    for(const name of ['blueballoon','redballoon']){
      balloons.late[name]=graphics[name]
      const frames=balloons.classic[name]=await sprites(name,raw[name])
      for(const [i,c] of Object.entries(rgb)){
        frames.palette[i]=0xff000000|((c&255)<<16)|(c&0xff00)|(c>>>16)
      }
    }
  }
  // The floor overlay has a placeholder green entry. The room uses the TIL palette.
  if(game==='key')graphics.kistehid.palette[32]=palette[32]
  // The streams mark the empty part of the tunnel with purple at index 0.
  if(game==='dolmen')for(const clip of Object.values(movies)){
    if(clip.palette[0]===0xff800080)clip.palette[0]=palette[0]
  }
  // CliffHanger streams contain only the first part of the scene palette.
  if(game==='cliffhanger')for(const [name,clip] of Object.entries(movies)){
    if(name!=='map')clip.palette.set(graphics.mainback.palette)
  }
  if(game==='balloon'){
    for(const name of ['background','background2'])movies[name].palette.set(graphics['3dstand'].palette)
  }
  if(game==='applejack'){
    for(const name of ['intro1','intro2','intro3','outro','speak1'])movies[name].palette.set(graphics.apple.palette)
  }
  const files=Object.fromEntries(Object.entries(extra||catalog[game]||{}).map(([k,v])=>[k.toLowerCase(),v]))
  const loops=new Set(entries.filter(r=>r[2]).map(([p])=>p.split('/').pop().slice(0,-4)))
  if(game==='dolmen'){
    loops.add('sfx71')
    loops.add('water-dos')
  }
  for(const [name,[path]] of Object.entries(earlyAudio[game]||{})){
    if(name.endsWith('-dos'))Object.defineProperty(audio,name,{value:path})
  }
  if(game==='balloon')loops.add('sfx96-dos')
  return {audio,graphics,balloons,movies,sync,durationMs,files,loops,partsCatalog:catalog}
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const keys={ArrowLeft:4,ArrowRight:6,ArrowUp:8,ArrowDown:2,KeyA:4,KeyD:6,KeyW:8,KeyS:2}
export async function loadGame(api){
  const {game,ctx,$,play,silence,overlay}=api
  const keyNumber=code=>game==='parachute'&&(code==='ArrowUp'||code==='KeyW')?5:
    keys[code]??Number(code.replace(/^(Digit|Numpad)/,''))
  const translated=['mountain','train','plane','forest','scuba','lumberjack','icecavern','labyrinth'].includes(game)
  const engine=await import(translated?'./gold.js':game==='rope'||game==='key'||game==='witch'?'./final_engine.js':
    ['river','minetrack','stones','swamp'].includes(game)?'./wild_engine.js':'./platin_engine.js')
  const {audio,graphics,balloons,movies,sync,durationMs,files,loops,partsCatalog}=await loadResources(game,api.preload)
  const orchardMusic=game==='applejack'?new Audio('./media/pumpkin/theme.mp3?v=harvest'):null
  function orchard(start){
    if(!orchardMusic)return
    if(!start){orchardMusic.stop?.();return}
    orchardMusic.currentTime=0
    orchardMusic.loop=true
    api.trackMedia(orchardMusic,'music',.52)
    orchardMusic.play().catch(()=>{})
  }
  let descent,early=false,loaded=false
  const effects=earlyAudio[game]||{}
  const normalDurations={...durationMs}
  const fixedTakes=['cliffhanger','logbridge','parachute'].includes(game)
  // 108B has one take per collision. Keep its matching mouth animation.
  const originalFiles=fixedTakes?Object.fromEntries(Object.entries(files).map(([key,entry])=>{
    const path=entry[0].replace(/(0\d\d-\d\d)[ab](\.(?:wav|oos))$/,'$1$2')
    return [key,path===entry[0]?entry:Object.values(files).find(row=>row[0]===path)??entry]
  })):files
  const galleryVersion=()=>early
  const galleryData=translated?(await import('./gold_gallery.js')).goldGallery(
    {game,ctx,graphics,movies,sync,audio,sound,loops,durationMs,galleryVersion,showArrows:true},
    await (await fetch('./'+game+'_scenes.json?v=classic-tv-2')).json()
  ):null
  const recorded=[]
  if(!translated){
    const {goldGallery}=await import('./gold_gallery.js')
    for(const name of game==='rope'?['ropeintro','ropeoutro']:[game]){
      const table=await (await fetch('./'+name+'_scenes.json?v=classic-tv-2')).json()
      recorded.push(...goldGallery({game:name,ctx,graphics,movies,sync,audio,sound,loops,durationMs,galleryVersion,showArrows:true},table).cards)
    }
  }
  // Each alternative is a complete take with its own animation clock and audio.
  const variants=new Map()
  if(['applejack','balloon','cliffhanger','icecavern','labyrinth','logbridge','magich','parachute','river','stones','witch'].includes(game)){
    const {goldGallery}=await import('./gold_gallery.js')
    const table=await (await fetch('./'+game+'_takes.json?v=classic-tv-2')).json()
    const cards=galleryData?.cards??recorded
    const resources={game,ctx,graphics,movies,sync,audio,sound,loops,durationMs,galleryVersion,showArrows:true}
    for(const [title,scenes] of Object.entries(table)){
      const options=scenes.map(scene=>goldGallery(resources,{[title]:scene}).cards[0][1])
      const base=cards.find(c=>c[0]===title)
      if(base)options.unshift(base[1])
      else cards.push([title,options[0]])
      if(options.length>1)variants.set(title,options)
    }
  }
  const preview=new Image()
  const drawPreview=()=>ctx.drawImage(early&&descent?descent.preview:preview,0,0)
  if(preview){
    preview.src='./previews/gold/'+game+'.png?v=digits-1'
    await preview.decode()
  }
  let session=null
  let field
  if(game==='sledge'){
    field=new Image()
    field.src='./media/platin/sledge/field.bmp'
    await field.decode()
  }
  const target=ctx
  let seed,mode,score,lives,tick,action,script,position,next,gallery=false,current
  const count=name=>graphics[name]?.length||movies[name]?.count||0
  const get=(name,i)=>graphics[name]?.[clamp(Math.floor(i),0,count(name)-1)]
  function sprite(name,i=0,dx=0,dy=0){
    const draw=get(name,i)
    if(!draw)throw Error(game+' / '+name+' '+i)
    draw(target,Math.round(dx),Math.round(dy))
  }
  function at(name,i,x,y,scale=1,mirror=false){
    const draw=get(name,i)
    if(!draw)throw Error(game+' / '+name+' '+i)
    if(!draw.w)return
    target.save()
    target.translate(Math.round(x),Math.round(y))
    target.scale(mirror?-scale:scale,scale)
    target.drawImage(draw.bitmap(),-Math.round(draw.w/2),-draw.h)
    target.restore()
  }
  function movie(name,i=0){movies[name].draw(target,clamp(Math.floor(i),0,movies[name].count-1))}
  function sound(name,loop=false,volume=1,offset=0){
    if(!name)return
    const group=name==='32!skov1'?'environment':(/^\d{3}-/.test(name)||early&&game==='lumberjack'&&name==='wood')?'voice':/ambien|birds|wind|susen|suuus|bagg2|baevsne|sne-sus|vand-lp|st-sub|afgrund|vogels|fugle|brusen|atmos|vand1|vind|water|hulelyd|undervand|kvidr|cikader/.test(name)?'environment':/mus|midi/.test(name)?'music':'effects'
    if(!audio[name])throw Error('Audio: '+name)
    return play((early&&effects[name]?.[0])||audio[name],loop,volume,group,offset)
  }
  function rand(n){
    seed=(Math.imul(214013,seed)+2531011)>>>0
    return Math.floor(((seed>>>16)&32767)*n/32768)
  }
  function text(str,x,y,size=13,color='#ffdf63'){
    target.save()
    target.font='bold '+size+'px Arial'
    target.lineWidth=3
    target.textAlign='center'
    target.strokeStyle='#17141b'
    target.strokeText(str,x,y)
    target.fillStyle=color
    target.fillText(str,x,y)
    target.restore()
  }
  function hud(){
    if(game==='labyrinth'){
      sprite('hugolivcropped2',Math.max(0,lives-1))
      Array.from(String(score)).reverse().forEach((d,i)=>sprite('numberscropped',+d,-23*i,0))
      return
    }
    const digits=({mountain:'numbers',lumberjack:'numbers',scuba:'tal',labyrinth:'numberscropped'})[game]||'score'
    const head=({train:'hugolive',plane:'hugohead',forest:'hugostat',lumberjack:'bighugoremap'})[game]
    if(head)for(let i=0;i<lives-1;i++)at(head,0,23+i*35,43,game==='lumberjack'?.17:.8)
    else if(graphics.lifes||graphics.liv){
      if(lives>1)at(graphics.lifes?'lifes':'liv',lives-2,42,43,.8)
    }else if(game==='icecavern')for(let i=0;i<lives-1;i++)at('score',10,20+i*30,38,.78)
    let x=game==='train'?250:313
    for(const d of String(score).split('').reverse()){
      if(game==='forest'||game==='train'){
        const forest=game==='forest',image=get(forest?'scores':'points',0).bitmap()
        const w=image.width/(forest?5:10),h=image.height/(forest?2:1)
        x-=16
        target.drawImage(image,(d%(forest?5:10))*w,forest&&d>=5?h:0,w,h,x,7,16,22)
      }else if(graphics[digits]){
        const a=get(digits,+d)
        x-=Math.round(a.w*.82)+1
        at(digits,+d,x+Math.floor(a.w*.41),30,.82)
      }
    }
  }
  function arrows(list,active){
    if(!$('arrows').checked)return
    for(let i=0;i<list.length;i++){
      const n=list[i],x=(game==='train'?128:160)+(i-(list.length-1)/2)*32
      const frames=graphics.pile||graphics.arrows
      if(game==='train'){
        const bitmap=get('hugopile',0).bitmap()
        target.drawImage(bitmap,35*(Number(n===6)+(active===n?2:0)),0,34,35,x-14,42,28,28)
      }else if(frames){
        const order=({plane:[4,6,2],scuba:[8,6,2,4],icecavern:[8,2,6,4],lumberjack:[6,4],labyrinth:[4,6,8],witch:[4,8,6,2],mountain:[4,8,6],forest:[8,2]})[game]||list
        const id=order.indexOf(n)
        const index=game==='forest'||game==='mountain'?id*2+Number(active===n):id+(active===n?order.length:0)
        if(game==='mountain'&&n===6)text('6',x,60,16)
        else at(graphics.pile?'pile':'arrows',index,x,65,.72)
      }else text(String(n),x,60,16,active===n?'#ffba31':'white')
    }
  }
  function lose(seq){
    lives--
    const message=action.reactions?.[2-lives]
    sequence(message?[...seq,message]:seq,()=>{if(lives<=0)finish(false);else {action.reset?.();resume()}})
  }
  function finish(won=true){silence();api.finish(won,score)}
  function resume(){silence();script=null;tick=0;action.ambience?.();action.draw()}
  function sequence(parts,done=resume){
    silence()
    script=parts
    next=done
    position=0
    paintScene(true)
  }
  function paintScene(fresh=false){
    let k=position
    for(const part of script){
      if(k>=part.length){k-=part.length;continue}
      if(part.soundtrack)part.draw(k,fresh)
      else part.draw(k)
      if(part.soundtrack){
        if(fresh)silence()
        part.soundtrack(k,fresh||k===0)
      }else if(fresh||k===0){
        silence()
        for(const [when,name] of [[0,part.audio],...part.cues||[]]){
          const offset=(k-when)*part.ms
          if(!name||offset<0||offset>=durationMs[name])continue
          sound(name,false,1,offset/1000)
        }
      }
      else for(const [when,name] of part.cues||[])if(k===when)sound(name)
      break
    }
    if(gallery){
      $('seek').value=position
      $('time').textContent=(position+1)+' / '+duration()
    }
  }
  const duration=()=>script.reduce((n,p)=>n+p.length,0)
  function interval(){
    if(session)return session.ms
    if(!script)return action.ms||40
    let k=position
    for(const part of script){if(k<part.length)return part.interval?.(k)??part.ms;k-=part.length}
    return 40
  }
  function cut(name,audioName,ms=80,cues=[]){
    if(!movies[name])throw Error('Film: '+name)
    return part(movies[name].count,k=>movie(name,k),audioName,ms,cues)
  }
  function talk(name,voice,background=null,dx=0,dy=0){
    const timeline=sync[voice]
    const length=timeline?.length||32
    const ms=({lumberjack:90,scuba:80,icecavern:100,labyrinth:100})[game]||120
    return part(length,k=>{
      const pose=(timeline?.[k]||1)-1
      if(background)background(k)
      if(movies[name])movie(name,pose)
      else sprite(name,pose,dx,dy)
    },voice,ms)
  }
  function part(length,draw,audio,ms=80,cues=[]){
    // The Russian recording may outlast the pictures. Preserve it without
    // slowing down the action, including on seeks into the final hold.
    let end=length
    for(const [at,name] of [[0,audio],...cues]){
      if(name&&/^\d{3}-/.test(name))end=Math.max(end,at+Math.ceil(durationMs[name]/ms))
    }
    return {length:end,draw:k=>draw(Math.min(k,length-1)),audio,ms,cues}
  }
  function win(parts){if(parts?.length)sequence(parts,()=>finish(true));else finish(true)}
  const tools={field,audio,graphics,movies,sync,durationMs,game,ctx,sprite,at,movie,sound,rand,text,hud,arrows,cut,talk,part,sequence,lose,finish,resume,win,get,count,clamp,
    add(n){score=Math.max(0,score+n)},get showArrows(){return $('arrows').checked},get clock(){return tick},get hard(){return mode===1},get lives(){return lives},get score(){return score}}
  function setup(m=0,s=0,points=0,playing=false){
    session=null
    seed=s;mode=m;score=points;lives=3;tick=0;script=null;gallery=false
    if(playing&&engine)return
    if(galleryData){action=galleryData;action.groups??=goldGroups(action.cards);return}
    action=(challenges[game]||editions[game])(tools)
    action.groups=groupScenes(game,action.cards,recorded)
    action.cards=action.groups.flatMap(g=>g.cards)
  }
  const selector=document.createElement('select')
  selector.id='take'
  selector.setAttribute('aria-label','Вариант реплики')
  selector.hidden=true
  $('back').before(selector)
  selector.onchange=()=>open(current,selector.selectedIndex)
  let selected=0
  function earlyParts(title){
    if(!early)return
    if(descent?.scenes.has(title))return descent.scenes.get(title)
    if(fixedTakes)return variants.get(title)?.find(parts=>!parts.some(p=>p.alternate))
  }
  function open(card,index=0){
    api.pad?.reset()
    session=null
    api.gallery()
    gallery=true
    current=card
    selected=index
    const takes=variants.get(card[0])
    const options=early&&fixedTakes?null:takes
    const original=earlyParts(card[0])
    selector.hidden=!options
    if(options){
      selector.replaceChildren(...options.map((_,i)=>new Option('Реплика '+(i+1)+' из '+options.length,String(i))))
      selector.selectedIndex=index
    }
    const parts=original??options?.[index]??card[1]
    $('seek').max=parts.reduce((n,p)=>n+p.length,0)-1
    sequence(parts,api.stopGallery)
    $('screen').scrollIntoView({block:'center'})
  }
  setup()
  document.querySelector('aside p').textContent=action.description
  $('directions').innerHTML=action.keys.map(k=>'<kbd>'+k+'</kbd>').join('')
  // Keep the individual layers available without making hundreds of thumbnails.
  const layers=document.createElement('details')
  const label=document.createElement('summary')
  label.textContent='Исходные спрайты, ролики и звуки'
  layers.append(label)
  layers.className='layers'
  let soundList
  function picker(title,source,build){
    const list=document.createElement('select')
    if(source===audio)soundList=list
    list.setAttribute('aria-label',title)
    list.add(new Option(title,''))
    for(const name of Object.keys(source).sort()){
      if(source===graphics&&(/^still_(pause|background|backgr)$/.test(name)||game==='logbridge'&&name==='background'))continue
      list.add(new Option(name,name))
    }
    list.onchange=()=>{
      if(!list.value)return
      const name=list.value
      list.selectedIndex=0
      list.blur()
      open([name,[build(name)]])
    }
    if(list.length>1)layers.append(list)
  }
  picker('Спрайты',graphics,name=>{
    const frames=graphics[name],solid=frames.filter(z=>z.w)
    const x=Math.min(...solid.map(z=>z.x)),y=Math.min(...solid.map(z=>z.y))
    const w=Math.max(...solid.map(z=>z.x+z.w))-x,h=Math.max(...solid.map(z=>z.y+z.h))-y
    const scale=Math.min(320/w,240/h,2)
    return part(frames.length,k=>{
      ctx.fillStyle='#303142';ctx.fillRect(0,0,320,240)
      const draw=frames[k]
      if(draw.w)ctx.drawImage(draw.bitmap(),160+(draw.x-x-w/2)*scale,120+(draw.y-y-h/2)*scale,draw.w*scale,draw.h*scale)
    },null,80)
  })
  picker('Ролики',movies,name=>cut(name,null,movies[name].ms||80))
  picker('Звуки',audio,name=>part(Math.max(1,Math.ceil(durationMs[name]/40)),k=>{
    ctx.fillStyle='#171827';ctx.fillRect(0,0,320,240)
    text(name,160,115,13)
    text((k*.04).toFixed(1)+' / '+(durationMs[name]/1000).toFixed(1)+' с',160,144,11,'#eee')
  },name,40))
  $('cards').after(layers)

  document.querySelector('#gallery h2 span').textContent=String(action.cards.length).padStart(2,'0')
  function makeCard(card){
    let ms=0
    const parts=earlyParts(card[0])??card[1]
    for(const part of parts){
      if(part.interval)for(let i=0;i<part.length;i++)ms+=part.interval(i)
      else ms+=part.length*part.ms
    }
    const [button,canvas]=sceneButton(card[0],ms,action.cards.indexOf(card))
    const sample=parts[card[2]||0]
    ctx.clearRect(0,0,320,240)
    // Avoid the white flash in the orchard and the iris transition in Stones.
    const fraction=game==='witch'&&card[0]==='Молнии' ? .25:card[0]==='У яблони' ? .12:card[0]==='Сцилла' ? .75:.48
    const frame=Math.floor(sample.length*fraction)
    if(sample.soundtrack)sample.draw(frame,true)
    else sample.draw(frame)
    canvas.getContext('2d').drawImage(ctx.canvas,0,0)
    const options=early&&fixedTakes?null:variants.get(card[0])
    if(options){
      const count=options.length+' реплики'
      button.dataset.variants=options.length
      button.setAttribute('aria-description',count+'. Выбор в плеере')
      const badge=document.createElement('span')
      badge.className='takes-badge'
      badge.dataset.label=count
      canvas.after(badge)
    }
    button.onclick=()=>open(card)
    if(card[3])button.dataset.recorded='true'
    return button
  }
  renderGroups($('cards'),action.groups,makeCard)
  function setVersion(value){
    early=value
    if(balloons)Object.assign(graphics,early?balloons.classic:balloons.late)
    for(const [id,[,duration]] of Object.entries(effects))durationMs[id]=early?duration:normalDurations[id]
    if(fixedTakes||game==='scuba'){
      for(const card of action.cards){
        if(card[0]!=='Водопад'&&!variants.has(card[0])&&!descent?.scenes.has(card[0]))continue
        const button=$('cards').querySelector('[data-scene-index="'+action.cards.indexOf(card)+'"]')
        button?.replaceWith(makeCard(card))
      }
      if(preview)drawPreview()
    }
    for(const option of soundList?.options??[]){
      option.hidden=early&&((fixedTakes&&/^0\d\d-\d\d[ab]$/.test(option.value))||
        (game==='dolmen'&&option.value==='skull-open'))
    }
  }
  return {
    preview(){setup();if(preview)drawPreview();else if(action.preview)action.preview();else action.draw()},
    redraw(){if(!script&&!session){if(preview)drawPreview();else action.draw()}},
    setVersion,
    async prepareClassic(){
      if(loaded)return
      if(game==='parachute'&&!descent){
        const still=new Image()
        still.src='./media/classic/parachute/preview.png'
        const [sky,end,first,second]=await Promise.all([
          film('classic-layer'),bytes('classic-land.til'),
          bytes('classic/parachute/intro1.til'),bytes('classic/parachute/intro2.til'),still.decode()
        ])
        const cat=tiles(first),jump=tiles(second),landing=tiles(end)
        // 108B runs at 50 Hz. Speech uses six ticks per pose, action three.
        // 22E46 plays ParaIntroSync before continuing at INTRO1 frame 12.
        const speech=sync['025-01'],poses=sync['025-05']
        for(const [name,ms] of Object.entries({'32!skov1':7975,'36-klik':451,'43-skarm':829,'44-skam2':612})){
          audio[name]='classic/parachute/'+name
          durationMs[name]=ms
        }
        // Udfold plays in the jump. The entry into gameplay uses Udfold2.
        originalFiles['sound/sfx_udfold']=[audio['43-skarm']+'.wav',829,false]
        const hold=20,launch=hold+speech.length*2
        const catapult=part(launch+cat.count-12,k=>{
          const pose=k<hold?12:k<launch?speech[(k-hold)>>1]-1:12+k-launch
          cat.draw(ctx,pose)
        },'32!skov1',60,[[hold,'025-01'],[launch+4,'36-klik'],[launch+6,'33-fjedr'],[launch+7,'afskud']])
        // 22EC9 primes frame 0 before the 0..18 loop. 22D45 opens the chute at 14.
        const takeoff=part(jump.count+1,k=>jump.draw(ctx,Math.max(0,k-1)),null,60,[[15,'39-udfol']])
        // Stop the forest at the scene boundary but let the launch sound
        // carry into the jump, up to the opening of the parachute.
        let forest,shot
        catapult.soundtrack=(k,fresh)=>{
          for(const [at,name] of [[0,catapult.audio],...catapult.cues]){
            const offset=(k-at)*60
            if(offset<0||offset>=durationMs[name]||(!fresh&&offset!==0))continue
            const cue=sound(name,false,1,offset/1000)
            if(!at)forest=cue
            if(name==='afskud')shot=cue
          }
        }
        takeoff.soundtrack=(k,fresh)=>{
          if(!k&&!gallery)forest?.stop()
          if(k===15&&!gallery)shot?.stop()
          const [at,name]=takeoff.cues[0]
          if(k===at||fresh&&k>at)sound(name,false,1,(k-at)*.06)
        }
        const outro=part(poses.length,k=>landing.draw(ctx,poses[k]-1),'025-05',120)
        descent={sky,outro,sound,preview:still,intro:[catapult,takeoff],scenes:new Map([
          ['Катапульта',[catapult]],['Прыжок',[takeoff]],['Финал',[outro]]
        ])}
      }
      const paths=[...new Set(Object.values(effects).map(([path])=>path))]
      if(descent)paths.push(audio['32!skov1'],audio['36-klik'],audio['43-skarm'],audio['44-skam2'])
      if(game==='balloon')paths.push(audio.fanfare,audio.sfx57)
      if(game==='logbridge')paths.push(audio.frog,audio.owl)
      if(game==='sledge')paths.push(audio['30_adah'])
      for(let i=0;i<paths.length;i+=6)await Promise.all(paths.slice(i,i+6).map(path=>api.preload(path)))
      loaded=true
    },
    start(...args){
      api.pad?.reset()
      if(early!==!!args[3])setVersion(!!args[3])
      setup(args[0],args[1],args[2],true)
      if(engine){
        silence()
        ctx.clearRect(0,0,320,240)
        const launch=(module,initial)=>{
        const classic=args[3]?classicRules(module,mode,args[1],descent):null
        if(classic&&module==='sledge')classic.warnBird=()=>sound('30_adah')
        session=engine.gold({classic,orchard,pad:api.pad,continuousKeys:!translated,game:module,files:module===game?(classic?originalFiles:files):partsCatalog[module],loops,audio,durationMs,ctx,graphics,movies,sync,score:initial,hard:!!mode,rand,count,sound,stopAll:silence,
          get showArrows(){return tools.showArrows},
          complete(won,value){
            if(module==='ropeintro'){silence();launch('ropeoutro',value);return}
            if(won&&classic?.flight){
              session=null
              score=value
              api.pad?.reset()
              sequence([descent.outro],()=>finish(true))
              return
            }
            score=value;finish(won)
          }})
        session.step()
        }
        if(early&&descent){
          sequence(descent.intro,()=>{
            script=null
            launch(game,score)
          })
        }else launch(game==='rope'?'ropeintro':game,score)
      }else if(action.intro?.length)sequence(action.intro)
      else resume()
    },
    release(code){
      if(session)session.io.release(code===undefined?undefined:keyNumber(code))
    },
    skip(){
      if(session)session.io.skip(session.step)
      else if(script){silence();next()}
    },
    key(code,paused,repeat){
      const n=keyNumber(code)
      if(!Number.isInteger(n)||n>9||n<0||(!n&&!engine&&!['river','minetrack','plane'].includes(game)))return false
      if(!paused&&!script&&!repeat){
        if(session)session.key(n,true)
        else action.key(n)
      }
      return true
    },
    interval,
    update(){
      if(session){session.step();return}
      if(script){
        if(position+1>=duration()){silence();next()}
        else {position++;paintScene()}
      }else{tick++;action.step();if(!script)action.draw()}
    },
    seek(n){position=n;paintScene(true)},
    atEnd:()=>gallery&&position+1>=duration(),replay:()=>open(current,selected)
  }
}
