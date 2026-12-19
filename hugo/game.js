import {controls} from './controls.js'
import {goldGroups,renderGroups,sceneButton} from './scene_groups.js'
import {profiles} from './classic.js'
import {tracks as historic} from './classic-data.js'
import {tiles,film,sprites,bytes,SkateMix,soundGroup} from './media.js'

const $=id=>document.getElementById(id), ctx=$('game').getContext('2d')
const names={
  swamp:'Болото',lumberjack:'Брёвна',river:'Дикая река',stones:'Камни',scuba:'Кузя-ныряльщик',
  labyrinth:'Лабиринт',icecavern:'Ледяная пещера',forest:'Лес',logbridge:'Мост',nimbus:'Мотоцикл',
  parachute:'Парашют',dolmen:'Пещера',train:'Поезд',balloon:'Полёт на шаре',plane:'Самолёт',
  sledge:'Санки',mountain:'Серпантин',cliffhanger:'Скалолаз',skate:'Скейт',snowboard:'Сноуборд',minetrack:'Шахта',
  rope:'Верёвки',key:'Ключи',witch:'Ведьма',applejack:'Яблочный урожай',magich:'Напёрстки'
}
const query=new URLSearchParams(location.search)
const requested=query.get('game')
const legacy=query.get('edition')
const game=Object.hasOwn(names,requested)?requested:legacy==='platin'?'snowboard':legacy==='wild'?'minetrack':'skate'
const finals=['rope','key','witch','applejack','magich']
const finale=finals.includes(game)
const gifts=game==='applejack'&&query.get('version')==='gifts'
const preference='hugo.final'
const library=$('library')
function pageWidth(){
  const step=library.children[1].offsetLeft-library.firstElementChild.offsetLeft
  return step*Math.max(1,Math.round(library.clientWidth/step)-1)
}
function updateArrows(){
  $('prev').disabled=library.scrollLeft<=1
  $('next').disabled=library.scrollLeft+library.clientWidth>=library.scrollWidth-1
}
for(const [id,dir] of [['prev',-1],['next',1]]){
  $(id).onclick=()=>library.scrollBy({left:dir*pageWidth(),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
library.addEventListener('scroll',updateArrows)
new ResizeObserver(updateArrows).observe(library)
for(const [id,title] of Object.entries(names)){
  const link=document.createElement('a')
  link.href='?game='+id
  link.textContent=title
  const img=new Image()
  img.src='previews/gold/'+id+'.png?v=digits-1'
  img.alt=''
  link.prepend(img)
  if(finals.includes(id)){
    link.classList.add('bonus')
    link.setAttribute('aria-description','Финальный уровень')
  }
  if(id===game)link.setAttribute('aria-current','page')
  library.append(link)
}
$('gameCount').textContent=library.childElementCount
function centerGame(){
  const current=library.querySelector('[aria-current]')
  library.scrollLeft=current.offsetLeft-(library.clientWidth-current.offsetWidth)/2
  updateArrows()
}
centerGame()
$('allGames').onclick=()=>{
  const expanded=library.classList.toggle('expanded')
  $('allGames').setAttribute('aria-expanded',String(expanded))
  $('allGames').textContent=expanded?'Свернуть':'Все игры'
  document.querySelector('.paging').hidden=expanded
  if(!expanded)centerGame()
}
document.querySelector('main small').hidden=!finale
for(const id of finals)$('final').add(new Option(names[id],id))
$('final').add(new Option('Подарки','gifts'))
let other
$('finalChoice').hidden=finale
const savedFinal=localStorage.getItem(preference)??localStorage.getItem('hugo.final.platin')??localStorage.getItem('hugo.final.wild')
$('final').value=savedFinal===''||savedFinal==='gifts'||finals.includes(savedFinal)?savedFinal:'random'
$('final').onchange=()=>localStorage.setItem(preference,$('final').value)
document.title=names[game]+' · Позвоните Кузе'
document.querySelector('h1').textContent=names[game]
document.querySelector('h1').classList.toggle('long',names[game].length>10)
if(game!=='skate')document.querySelector('aside p').textContent='Загружаю ресурсы игры…'
const mix=new SkateMix()
$('arrows').checked=localStorage.getItem('skate.arrows')!=='off'
$('arrows').onchange=()=>{
  localStorage.setItem('skate.arrows',$('arrows').checked?'on':'off')
  if(phase==='ride')drawRide()
  if(phase==='menu'||phase==='other')other?.redraw()
}
const clips=[
  ['stonedie','Камень',46],
  ['beaverdie','Бобёр',48],
  ['flyingdie','Падение с моста',14],
  ['endscene','Финиш',51],
  [null,'Перед стартом',10,1],
  [null,'Потеря жизни',5,3],
  [null,'Последний шанс',5,4],
  [null,'Игра окончена',5,6]
]
const gfx={},films={}, voices={}, sounds=new Set()
let tracks,moves,mode=0,phase='menu',paused=false,muted=false,frame=0,score,lives,events
let state,tick,queued=0,scene,progress,after,previous=0,elapsed=0

const groups=[
  ['master','Общая громкость'],
  ['music','Музыка','full'],
  ['voice','Речь','011-01'],
  ['effects','Звуковые эффекты','gold'],
  ['environment','Окружение','birds']
]
const volumes={}
let preview=null
function applyVolume(a){
  a.muted=muted
  a.volume=a.baseVolume*volumes.master*volumes[a.group]
}
function updateMix(){
  if(mix.master){
    mix.master.gain.value=muted?0:volumes.master
    for(const [key,bus] of Object.entries(mix.buses))bus.gain.value=volumes[key]
  }
  for(const a of sounds)if(!a.source)applyVolume(a)
  if(preview)applyVolume(preview)
}
function makeAudio(name,volume,group){
  const a=new Audio('./media/'+name+'.wav')
  a.setGain=gain=>{a.baseVolume=gain;applyVolume(a)}
  a.baseVolume=volume
  a.group=group||soundGroup(name)
  applyVolume(a)
  return a
}
function stopSample(){
  if(!preview)return
  preview.pause()
  preview.button.classList.remove('active')
  preview.button.textContent='▶'
  preview=null
}
function sample(name,button){
  const playing=preview?.button===button
  stopSample()
  if(playing)return
  const a=preview=makeAudio(name,1)
  a.button=button
  button.classList.add('active')
  button.textContent='■'
  a.onended=()=>{if(preview===a)stopSample()}
  a.play().catch(a.onended)
}
for(const [key,title,file] of groups){
  const row=document.createElement('div')
  row.id='mix-'+key
  row.innerHTML=`<div class="mix-line"><label for="vol-${key}">${title}</label><output for="vol-${key}"></output></div>
    <input id="vol-${key}" type="range" min="0" max="100">`
  if(file){
    const button=document.createElement('button')
    button.textContent='▶'
    button.title='Прослушать · '+title
    button.setAttribute('aria-label',button.title)
    button.onclick=()=>sample(file,button)
    row.firstElementChild.prepend(button)
  }
  $('levels').append(row)
  const slider=$('vol-'+key)
  slider.value=localStorage.getItem('skate.volume.'+key)??100
  slider.oninput=()=>{
    volumes[key]=slider.valueAsNumber/100
    row.querySelector('output').value=slider.value+'%'
    localStorage.setItem('skate.volume.'+key,slider.value)
    updateMix()
  }
  slider.oninput()
}
$('resetMix').onclick=()=>{
  for(const [key] of groups){
    const slider=$('vol-'+key)
    slider.value=100
    slider.oninput()
  }
}
$('mixer').ontoggle=e=>{if(e.newState==='closed')stopSample()}
function play(name,loop=false,volume=1,group,offset=0){
  if(mix.buffers[name]){
    const cue=mix.cue(name,loop,volume,offset,a=>sounds.delete(a),group)
    sounds.add(cue)
    return cue
  }
  const a=makeAudio(name,volume,group)
  a.loop=loop
  if(offset)a.currentTime=offset
  sounds.add(a)
  a.stop=()=>{a.pause();sounds.delete(a)}
  a.onended=()=>sounds.delete(a)
  if(!paused)a.play().catch(e=>{if(e.name!=='AbortError')sounds.delete(a)})
  return a
}
function silence(){
  mix.stop()
  for(const a of sounds)a.stop()
  sounds.clear()
}
$('sound').onclick=()=>{
  muted=!muted
  updateMix()
  $('sound').classList.toggle('off',muted)
  $('sound').querySelector('span').textContent=muted?'Звук выключен':'Звук включён'
}
function overlay(title,action=''){
  $('overlay').hidden=!title
  $('message').textContent=title
  $('resume').hidden=!action
  $('resume').textContent=action
}
const versionKey='hugo.version.'+game
if(game==='applejack'){
  $('versions').hidden=false
  $('compare').hidden=true
  $('version').replaceChildren(new Option('Яблочный урожай','late'),new Option('Подарки','gifts'))
  $('version').value=gifts?'gifts':'late'
  $('version').onchange=()=>{
    query.delete('play')
    query.set('version',$('version').value)
    location.search=query
  }
  if(gifts){
    document.title='Подарки · Позвоните Кузе'
    document.querySelector('h1').textContent='Подарки'
    document.querySelector('.tabs').hidden=true
  }
}
const classic=()=>!!profiles[game]&&$('version').value==='classic'
const route=()=>historic[mode]
const world=(target,i)=>classic()&&films.old?films.old.draw(target,route().bg[Math.min(i,route().bg.length-1)]):films.world.draw(target,i)
async function prepareVersion(){
  if(!classic()){other?.setVersion(false);return}
  if(game==='skate'&&!films.old)films.old=tiles(await bytes('skate-old.til'))
  if(other){
    await other.prepareClassic()
    other.setVersion(true)
  }
}
if(profiles[game]){
  $('version').disabled=true
  $('versions').hidden=false
  $('compare').href='versions.html?game='+game
  $('version').value=(query.get('version')??localStorage.getItem(versionKey))==='classic'?'classic':'late'
  $('version').onchange=async()=>{
    $('start').disabled=$('version').disabled=true
    $('versionNote').textContent='Загружаю…'
    try{await prepareVersion()}
    catch(error){
      console.error(error)
      $('version').value='late'
      other?.setVersion(false)
      overlay('Не удалось загрузить старую версию')
    }
    $('start').disabled=$('version').disabled=false
    if(query.has('version')){
      query.set('version',$('version').value)
      history.replaceState(null,'','?'+query)
    }
    localStorage.setItem(versionKey,$('version').value)
    select(mode)
    if(game==='skate'&&films.old&&phase==='menu')menu()
  }
}
function variant(){
  const seed=Number($('seed').value)>>>0
  return ((Math.imul(214013,seed)+2531011)>>>16)&1
}
function select(n){
  mode=n
  $('tv').setAttribute('aria-pressed',n===0)
  $('arcade').setAttribute('aria-pressed',n===1)
  const fixed=game==='skate'&&classic()
  $('seed').readOnly=fixed
  $('another').disabled=fixed
  if(game==='parachute'){
    const mapButton=document.querySelector('.keys [data-code="Digit0"]')
    if(mapButton)mapButton.hidden=classic()
  }
  let note=classic()?profiles[game]:''
  if(game==='sledge'){
    note=classic()
      ? 'Трасса готова до старта. '+(mode
        ? 'Препятствия стоят плотнее, чем в «ТВ». Знак о птице появляется позже. За бобра — 200 очков.'
        : 'Препятствия встречаются реже, чем в «Аркаде». Знак о птице появляется раньше. За бобра — 100 очков.')
        +' В мешках по 100 или 500 очков.'
      : 'Следующее препятствие игра выбирает по ходу спуска. Награда выпадает при подборе мешка — 50 или 100 очков. За бобра — 100 очков.'
    note+=' Иногда мешок пуст.'
  }
  if(game==='applejack')note=gifts
    ?other?.rule??''
    :'В меню «Версия» можно выбрать зимнюю игру «Подарки».'
  $('versionNote').textContent=note
  $('variant').textContent=fixed?'Фиксированная трасса':game==='skate'?'Вариант '+(1+variant())+' из 2':''
}
$('tv').onclick=()=>select(0)
$('arcade').onclick=()=>select(1)
$('seed').oninput=()=>select(mode)
$('another').onclick=()=>{
  const before=variant()
  do $('seed').value=crypto.getRandomValues(new Uint32Array(1))[0]
  while(game==='skate'&&variant()===before)
  select(mode)
}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('screen').requestFullscreen()
function menu(){
  pad.reset()
  silence()
  phase='menu'
  paused=false
  $('settings').disabled=false
  $('start').textContent='Играть'
  $('player').hidden=true
  overlay('')
  if(other)return other.preview()
  world(ctx,12)
  gfx.vulcan[2](ctx)
  gfx.hugotalk[15](ctx)
}
function start(){
  if(phase!=='menu')return menu()
  if(!$('seed').reportValidity())return
  resetClock()
  if(other){
    mix.audio.resume()
    phase='other'
    $('settings').disabled=true
    $('start').textContent='Завершить игру'
    return other.start(mode,Number($('seed').value)>>>0,Number(query.get('points'))||0,classic())
  }
  events=classic()?route().events.slice():tracks[mode*2+variant()]
  score=frame=0
  lives=3
  $('settings').disabled=true
  $('start').textContent='Завершить заезд'
  mix.audio.resume()
  phase='intro'
  progress=0
  play('011-01')
  play('birds',true,70/127)
  paintIntro()
}
function paintIntro(){
  drawWorld()
  drawHud()
  const pose=phase==='intro'?(voices[1][progress]||12)-1:progress
  gfx.startup[pose](ctx)
}
function introStep(){
  if(phase==='intro'){
    if(++progress>voices[1].length){
      phase='board'
      progress=12
    }
  }else{
    if(++progress===22)return ride()
    if(progress===20)play('onboard')
  }
  paintIntro()
}
// Gold 0x43b456 / 0x43b5f4 consumes one OOS byte per 120 ms,
// followed by a neutral pose. With one life left Hugo knocks first.
const knockPoses=[11,11,11,14,15,14,15,14,11,11]
function talkPose(n,k){
  if(n===4){
    if(k<knockPoses.length)return knockPoses[k]
    k-=knockPoses.length
  }
  return (voices[n][k]||12)-1
}
function talk(n,next){
  silence()
  phase='talk'
  progress=0
  scene=n===6?7:n+2
  after=next
  clipSounds()
  paintTalk()
}
function paintTalk(){
  world(ctx,Math.min(frame,2338))
  gfx.hugotalk[talkPose(clips[scene][3],progress)](ctx)
  drawHud()
}
// Align the Gold mix with each bridge and tunnel in the shorter DOS tracks.
function soundtrackFrame(){
  if(!classic())return frame
  const bg=route().bg[frame]
  if(bg>=529)return 2180+3*(bg-529)
  if(bg>=463&&bg<527)return 1000+bg-463
  if(bg>=160&&bg<463)return 517+Math.floor((bg-160)*483/303)
  return 250
}
function ride(){
  silence()
  phase='ride'
  state=tick=queued=0
  mix.draw(soundtrackFrame())
  drawRide()
}
function clip(index,gallery=false){
  pad.reset()
  if(gallery){resetClock();mix.audio.resume()}
  paused=false
  overlay('')
  scene=index
  phase=gallery?'gallery':'cut'
  progress=0
  $('player').hidden=!gallery
  $('settings').disabled=true
  $('start').textContent=gallery?'Закрыть просмотр':'Завершить заезд'
  $('seek').max=clipLength()-1
  $('toggle').textContent='Пауза'
  syncClip()
  paintClip()
}
// World and finish use 40 ms, crash reels 80 ms, dialogue 120 ms.
function interval(){
  if(phase==='other')return other.interval()
  if(phase==='intro'||phase==='talk'||phase==='gallery'&&scene>=5)return 120
  if(phase==='gallery'&&scene>=4)return 40
  if((phase==='cut'||phase==='gallery')&&scene!==3)return 80
  return 40
}
// The first presentation of the last frame counts towards its hold time.
function clipLength(sceneIndex=scene){
  const scene=sceneIndex
  if(scene>=4){
    const n=clips[scene][3]
    return n===1?(voices[1].length+1)*3+10:voices[n].length+1+(n===4?knockPoses.length:0)
  }
  const count=films[clips[scene][0]].count
  if(scene===0)return count+19
  if(scene===2)return count+29
  return scene===3?Math.max(count,92):count
}
const cues=[
  [[0,'stonedie'],[0,'birds',70,true],[17,'dizzy']],
  [[0,'intowood'],[0,'birds',70,true],[2,'board_b',80,true],[2,'board_c',80,true],[15,'011-02',90]],
  [[0,'weeee'],[0,'011-05'],[0,'wind',127,true],[20,'plask'],[21,'flyby'],[29,'bonk'],[29,'011-08']],
  [[0,'011-07']],
  [[0,'011-01'],[0,'birds',70,true]],
  [[0,'011-03']],[[4,'knock'],[6,'knock'],[10,'011-04']],[[0,'011-06']]
]
function clipSounds(seek=false){
  const soundsAtFrame=scene===4?[...cues[4],[(voices[1].length+1)*3+8,'onboard']]:cues[scene]
  for(const [at,name,volume=127,loop=false] of soundsAtFrame){
    if(at>progress||(!seek&&at!==progress))continue
    const offset=(progress-at)*interval()/1000
    if(!loop&&offset>=mix.buffers[name].duration)continue
    play(name,loop,volume/127,undefined,offset)
  }
  if(scene>=5&&(seek||progress===0)){
    const f=soundtrackFrame()
    const wind=phase==='talk'&&((f>=517&&f<1063)||(f>=1590&&f<2137))
    play(wind?'wind':'birds',true,wind?1:70/127,undefined,progress*.12)
  }
}
function syncClip(){
  silence()
  clipSounds(true)
}
function drawClip(target,index,k){
  const [name,,,n]=clips[index]
  if(name){
    const f=films[name]
    f.draw(target,Math.min(k,f.count-1))
    return
  }
  world(target,0)
  if(n===1){
    gfx.vulcan[0](target)
    drawHud(target,3,0)
    const board=k-(voices[1].length+1)*3
    gfx.startup[board<0?(voices[1][Math.floor(k/3)]||12)-1:12+board](target)
  }else{
    gfx.hugotalk[talkPose(n,k)](target)
    drawHud(target,n===3?2:n===4?1:0,0)
  }
}
function paintClip(){
  drawClip(ctx,scene,progress)
  $('seek').value=progress
  $('time').textContent=(progress+1)+' / '+clipLength()
}
function finish(won){
  silence()
  phase='done'
  if(won&&!finale&&$('final').value){
    const choice=$('final').value
    const next=choice==='random'?finals[Math.floor(Math.random()*finals.length)]:choice
    const url=new URL(location.href)
    url.search=new URLSearchParams({game:next,points:score,seed:$('seed').value,mode,play:1})
    if(next==='gifts'){
      url.searchParams.set('game','applejack')
      url.searchParams.set('version','gifts')
    }
    location.assign(url)
    return
  }
  overlay(gifts?'Итоговый счёт — '+score:(won?'Финиш! ':'Игра окончена · ')+score+' очков','Сыграть ещё')
}
function endClip(){
  if(phase==='gallery'){pause();return}
  if(scene===3)return finish(true)
  if(classic())frame=Math.min(frame+12,route().bg.length-1)
  else if(scene===2)frame+=10
  else events=events.filter(([t,k])=>!([106,107].includes(k)&&frame-t>40))
  if(--lives===0)talk(6,()=>finish(false))
  else talk(5-lives,ride)
}
// Event IDs and spawn frames come from the four original 55-entry tables.
const objects={100:['grenleft','goldleft'],101:['grenright','goldright'],
  104:['rockleft'],105:['rockright'],106:['rockcent'],107:['obstbeaver']}
const bridges=[[629,1],[757,2],[886,0],[1702,1],[1830,2],[1959,0]]
function age(id){
  const row=events.find(([t,k])=>k===id && frame>=t && frame-t<75)
  return row?frame-row[0]:-1
}
function drawWorld(){
  world(ctx,frame)
  const f=soundtrackFrame()
  if((f<1000||f>1063)&&(f<2073||f>2136))
    gfx.vulcan[Math.floor(frame/3)%11](ctx)
  if(classic())return
  const bird=frame-550,witch=frame-1650
  if(bird>=0&&bird<88)gfx.bird[Math.floor(bird/2)%8](ctx,4*bird-60,45)
  if(witch>=0&&witch<225)gfx.afskylia[0](ctx,350-2*witch,0)
}
function drawHud(target=ctx,remaining=lives,points=score){
  for(let i=0;i<remaining-1;i++)gfx.score[10](target,5+40*i,5)
  Array.from(String(points)).reverse().forEach((digit,i)=>gfx.score[digit](target,290-17*i,10))
}
function drawRide(){
  pad.reset()
  drawWorld()
  const active=events.filter(([t])=>frame>=t&&frame-t<75).reverse()
  for(const [t,id] of active){
    for(const sprite of objects[id])gfx[sprite][frame-t]?.(ctx)
  }
  const dx=state>5?(state===6?-1:1)*tick*10:0
  gfx.hugoboard[state>5?0:moves[state][tick]](ctx,dx)
  drawHud()
  if($('arrows').checked){
    const left=state===1||state===3||state===6
    const right=state===2||state===4||state===7
    for(const [i,x] of [[left?2:0,110],[right?3:1,180]]){
      gfx.arrows[i](ctx,x,60)
      pad.register('arrows',i,gfx.arrows[i],x,60)
    }
  }
}
function advance(){
  if(++frame>=(classic()?route().bg.length:2337))return clip(3)
  mix.draw(soundtrackFrame())
  if(!classic()&&(frame===517||frame===594))play('crow')
  if(!classic()&&frame===1670)play('scylla')
  if(!state && queued){
    state=queued===1?6:7
    tick=0
    queued=0
    play('toside')
  }
  if(state>5){
    if(++tick>=4){
      const left=state===6, bag=age(left?100:101)
      state=(left?1:2)+(bag>40&&bag<70?2:0)
      tick=0
    }
  }else if(++tick>=moves[state].length)state=tick=0
  const left=state===1||state===3,right=state===2||state===4
  const hit=id=>classic()?age(id)===70:age(id)>64&&age(id)<71
  if((hit(104)&&left)||(hit(105)&&right)||(hit(106)&&!left&&!right))return clip(0)
  if(hit(107)&&!left)return clip(1)
  if(classic()){
    const code=route().bg[frame]+1
    if((code>=246&&code<=257&&!left)||(code>=342&&code<=353&&!right))return clip(2)
  }else for(const [begin,side] of bridges){
    if(frame>begin && frame<begin+10 && (side?state!==side:state===1||state===2))return clip(2)
  }
  const pose=moves[state]?.[tick]
  const collect=id=>age(id)===70||(classic()&&age(id)>=61&&age(id)<70)
  if((collect(100)&&pose>=41&&pose<=43)||(collect(101)&&pose>=26&&pose<=28)){
    if(classic())events=events.filter(([t,k])=>k!==(left?100:101)||frame-t<61||frame-t>70)
    score+=classic()?1500:100
    play('gold')
  }
  drawRide()
}
function pause(){
  if(['done','menu'].includes(phase))return
  if(phase==='other'&&paused&&other.atEnd())return other.replay()
  if(phase==='gallery'&&paused&&progress===Number($('seek').max))return clip(scene,true)
  // Preserve the fraction of the current frame while Web Audio is suspended.
  const now=performance.now()
  if(!paused)accumulate(now)
  previous=now
  paused=!paused
  paused?mix.audio.suspend():mix.audio.resume()
  for(const a of sounds)if(!a.source)paused?a.pause():a.play().catch(()=>{})
  if(!$('player').hidden)$('toggle').textContent=paused?'Играть':'Пауза'
  else overlay(paused?'Пауза':'','Продолжить')
}
$('resume').onclick=()=>{if(phase==='done'){menu();start()}else pause()}
$('start').onclick=()=>{
  if(phase==='menu'&&$('screen').getBoundingClientRect().top<0)$('screen').scrollIntoView({block:'center'})
  start()
}
$('back').onclick=menu
$('toggle').onclick=pause
$('seek').oninput=()=>{
  resetClock()
  if(phase==='other')return other.seek(Number($('seek').value))
  progress=Number($('seek').value)
  syncClip()
  paintClip()
}
window.addEventListener('keyup',e=>other?.release(e.code))
window.addEventListener('blur',()=>other?.release())
window.addEventListener('keydown',e=>{
  if(e.code==='KeyM'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    $('mixer').togglePopover()
    return
  }
  if($('mixer').matches(':popover-open')&&(e.code==='Escape'||$('mixer').contains(e.target)))return
  if(e.target===$('seed')||e.target.tagName==='SELECT'||phase==='menu')return
  if(e.target===$('seek')&&e.code!=='Space')return
  if(e.target.classList?.contains('control')&&['Space','Enter'].includes(e.code))return
  if(handleKey(e.code,e.repeat))e.preventDefault()
})
const pad=controls(game,$('game'),()=>!['menu','done'].includes(phase)&&$('player').hidden,
  handleKey,code=>other?.release(code))
function handleKey(code,repeat=false){
  if(phase==='other'&&other.key(code,paused,repeat))return true
  const handled=['ArrowLeft','ArrowRight','Space','Digit4','Digit6','Numpad4','Numpad6'].includes(code)
  if(repeat)return handled
  if(code==='Space')pause()
  if(code==='Escape'&&!document.fullscreenElement)menu()
  if(phase==='ride'&&!paused&&!state){
    if(['ArrowLeft','Digit4','Numpad4'].includes(code))queued=1
    if(['ArrowRight','Digit6','Numpad6'].includes(code))queued=2
  }
  return handled
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause()})
function update(){
  if(phase==='other')other.update()
  else if(phase==='intro'||phase==='board')introStep()
  else if(phase==='ride')advance()
  else if(phase==='talk'){
    if(++progress>=clipLength())after()
    else {clipSounds();paintTalk()}
  }else if(phase==='gallery'||phase==='cut'){
    if(progress+1>=clipLength())endClip()
    else {
      progress++
      clipSounds()
      paintClip()
    }
  }
}
function resetClock(){
  elapsed=0
  previous=performance.now()
}
function accumulate(now){
  if(now<=previous)return
  elapsed+=Math.min(120,now-previous)
  previous=now
}
function loop(now){
  if(!paused)accumulate(now)
  while(!paused&&elapsed>=interval()){
    elapsed-=interval()
    update()
  }
  requestAnimationFrame(loop)
}
async function init(){
  if(game!=='skate'){
    const {loadGame}=await import(gifts?'./gifts.js':'./collection.js')
    mix.init()
    updateMix()
    other=await loadGame({game,ctx,pad,$,preload:name=>mix.buffers[name]?undefined:mix.preload(name),play,silence,overlay,finish:(won,points)=>{score=points;finish(won)},
      gallery:()=>{
        resetClock()
        mix.audio.resume()
        silence();overlay('');paused=false;phase='other'
        $('settings').disabled=true
        $('player').hidden=false
        $('start').textContent='Закрыть просмотр'
        $('toggle').textContent='Пауза'
      },
      stopGallery:()=>{if(!paused)pause()},
      paused:()=>paused})
    await prepareVersion()
    pad.keypad()
    if(query.has('seed'))$('seed').value=Number(query.get('seed'))>>>0
    select(Number(query.get('mode'))===1?1:0)
    menu()
    $('version').disabled=false
    $('start').disabled=false
    if(query.has('play'))start()
    requestAnimationFrame(loop)
    return
  }
  pad.keypad()
  ;({tracks,moves}=await (await fetch('skate.json')).json())
  await Promise.all([
    prepareVersion(),
    mix.load([...cues.flat().map(cue=>cue[1]),'onboard','crow','scylla','gold','toside']),
    ...['world',...clips.map(c=>c[0]).filter(Boolean)].map(async k=>films[k]=await film(k)),
    ...['startup','arrows','score','bird','afskylia','vulcan','hugoboard','hugotalk',...Object.values(objects).flat()].map(async k=>gfx[k]=await sprites(k)),
    ...[1,3,4,6].map(async n=>{
      const data=await bytes('011-0'+n+'.oos')
      voices[n]=data.slice(new DataView(data.buffer).getUint32(24,true))
    })
  ])
  document.querySelector('#gallery h2 span').textContent=String(clips.length).padStart(2,'0')
  const cards=clips.map(([,label,k],index)=>[label,k,index])
  renderGroups($('cards'),goldGroups(cards),([label,k,index])=>{
    const [card,thumb]=sceneButton(label,clipLength(index)*(index<3?80:index>=5?120:40),index)
    drawClip(thumb.getContext('2d'),index,k)
    card.onclick=()=>{clip(index,true);$('screen').scrollIntoView({block:'center'})}
    return card
  })
  updateMix()
  if(query.has('seed'))$('seed').value=Number(query.get('seed'))>>>0
  select(Number(query.get('mode'))===1?1:0)
  menu()
  $('version').disabled=false
  $('start').disabled=false
  if(query.has('play'))start()
  requestAnimationFrame(loop)
}
init().catch(e=>{overlay('Ошибка загрузки');console.error(e)})
