import {game,draw} from './media/pumpkin/engine.js'
import {renderGroups,sceneButton} from './scene_groups.js'

const base='./media/pumpkin/'
const scenes=[
 ['intro','Заставка',15.52,17.4],['miss','Промах',5],['end','Пора домой',5.68,5.12],
 ['zero','Ни одного светлячка',10.8],['one','Один светлячок',10.8],
 ['two','Два светлячка',10.8],['three','Три светлячка',10.8],
 ['four','Четыре светлячка',10.8],['five','Пять светлячков',10.8],['six','Шесть светлячков',10.8]
]
const numbers={ArrowLeft:4,ArrowUp:5,ArrowRight:6,Digit4:4,Digit5:5,Digit6:6,Numpad4:4,Numpad5:5,Numpad6:6}

export async function loadGame(api){
 const {$,ctx,pad,trackMedia}=api
 const img={}
 const flights=await fetch(base+'flights.json').then(r=>r.json())
 const extra=flights.flatMap(paths=>paths.slice(1)).filter(path=>path.at(-1)[0]-path[0][0]>=120)
 await Promise.all('hill bush tree dirt scare fence bounce rival fly giveR give net poses secured held keys dial'.split(' ').map(async n=>{
  const picture=img[n]=new Image()
  picture.src=base+n+'.png'
  await picture.decode()
 }))
 ctx.canvas.height=256
 ctx.imageSmoothingEnabled=false
 $('screen').classList.add('pumpkin')
 const badge=document.querySelector('aside small')
 badge.hidden=false
 badge.textContent='Реконструкция'
 document.querySelector('aside p').textContent='За минуту собери до шести светлячков. Нажми ↑ или 5, когда светлячок окажется справа от Кузи. Слева сачок его не достанет. В сачке помещается только один светлячок. Удерживай ← или → до края поля и отдай его бобру. Тогда появится следующий.'
 $('directions').innerHTML='<kbd>←</kbd> <kbd>5</kbd> <kbd>→</kbd>'
 $('settings').classList.add('pumpkin')
 $('settings').insertAdjacentHTML('beforeend',`<div id="pumpkinOptions">
   <label class="row">Озвучка <select id="pumpkinAudio" aria-describedby="pumpkinNote">
    <option value="rtr">Русская (РТР)</option><option value="sv">Шведская</option>
   </select></label><div id="pumpkinNote"></div>
   <label class="arrows"><input type="checkbox" id="pumpkinMiss"> Показывать ролик при промахе</label>
  </div>`)
 const miss=$('pumpkinMiss')
 miss.checked=localStorage.getItem('hugo.pumpkin.miss')==='on'
 miss.onchange=()=>localStorage.setItem('hugo.pumpkin.miss',miss.checked?'on':'off')
 const dub=$('pumpkinAudio')
 const query=new URLSearchParams(location.search)
 const pref='hugo.pumpkin.audio'
 dub.value=(query.get('audio')||localStorage.getItem(pref))==='sv'?'sv':'rtr'
 const duration=i=>dub.value==='rtr'&&scenes[i][3]||scenes[i][2]
 function galleryCards(){
  $('pumpkinNote').textContent=dub.value==='rtr'?'Вступление и финальная реплика звучат по-русски. Промах и подсчёт — по-шведски.':'Все реплики звучат по-шведски.'
  $('cards').replaceChildren()
  renderGroups($('cards'),[{title:'Телеигра',cards:[0,1,2]},{title:'Светлячки у бобров',cards:[3,4,5,6,7,8,9]}],i=>{
   const [button,canvas]=sceneButton(scenes[i][1],duration(i)*1000,i)
   const still=new Image()
   still.onload=()=>canvas.getContext('2d').drawImage(still,0,0,320,240)
   still.src=base+scenes[i][0]+'-poster.png?v=harvest'
   button.onclick=()=>{gallery(i);$('screen').scrollIntoView({block:'center'})}
   return button
  })
 }
 dub.onchange=()=>{
  localStorage.setItem(pref,dub.value)
  if(query.has('audio')){
   query.delete('audio')
   history.replaceState(null,'','?'+query+location.hash)
  }
  galleryCards()
 }
 document.querySelector('#gallery h2 span').textContent=String(scenes.length)
 galleryCards()

 let model,held=0,video=null,after=null,viewing=false,current=0,ended=false
 const music=new Audio(base+'theme.mp3?v=harvest')
 music.loop=true
 function render(){
  draw(ctx,img,model.view(),$('arrows').checked)
  pad.reset()
  if($('arrows').checked){
   for(let i=0;i<3;i++)pad.register('keys',i,{x:216+i*33,y:204,w:33,h:36},0,0)
  }
 }
 function close(){
  if(video){
   video.onended=video.onerror=video.onseeked=video.onloadeddata=null
   video.stop()
   video.removeAttribute('src')
   video.load()
  }
  video=null;after=null;ended=false;held=0
 }
 function preview(){
  close()
  viewing=false
  model=game({flies:flights[0]})
  render()
 }
 function paint(){
  if(!video||video.readyState<2)return
  ctx.drawImage(video,0,0,320,256)
  if(viewing){
   const frame=Math.min(+$('seek').max,Math.floor(video.currentTime*25))
   $('seek').value=frame
   $('time').textContent=(frame+1)+' / '+(+$('seek').max+1)
  }
 }
 function advance(){
  if(!after)return
  const next=after
  close()
  next()
 }
 function clip(i,next){
  close();api.silence();pad.reset()
  current=i
  after=next
  const [id,,,russian]=scenes[i]
  const el=video=document.createElement('video')
  el.playsInline=true
  el.src=base+id+(russian&&dub.value==='rtr'?'-rtr':'')+'.mp4?v=harvest'
  trackMedia(el,'voice')
  el.onloadeddata=el.onseeked=paint
  el.onended=()=>{
   if(viewing){paint();ended=true;api.stopGallery()}
   else advance()
  }
  el.onerror=()=>{if(video===el)api.overlay('Не удалось загрузить ролик')}
  el.play().catch(e=>{if(video===el&&e.name!=='AbortError')api.overlay('Не удалось запустить ролик')})
 }
 function gallery(i){
  api.gallery()
  viewing=true
  $('seek').max=Math.round(duration(i)*25)-1
  $('seek').value=0
  clip(i,null)
 }
 function ride(){
  trackMedia(music,'music',.52)
  music.play().catch(()=>{})
  render()
 }
 function start(){
  close()
  viewing=false
  model=game({flies:flights[Math.floor(Math.random()*flights.length)],extra})
  music.currentTime=0
  clip(0,ride)
 }
 function beep(a,b){
  const audio=api.audio,t=audio.currentTime
  for(const hz of [a,b]){
   const o=audio.createOscillator(),gain=audio.createGain()
   o.frequency.value=hz;o.connect(gain).connect(api.buses.effects)
   gain.gain.setValueAtTime(.04,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.16)
   o.start(t);o.stop(t+.17)
  }
 }
 function update(){
  if(video){paint();return}
  const before=model.view()
  if(held&&!before.action&&!before.queued)model.key(held)
  model.step()
  const s=model.view()
  render()
  if(s.notice==='catch')beep(880,1320)
  if(s.notice==='give')beep(660,990)
  if(s.tick>=3000||s.delivered===6&&!s.action){
   const finish=()=>api.finish(s.delivered>0,s.delivered)
   clip(2,()=>clip(3+s.delivered,finish))
  }else if(s.notice==='miss'&&miss.checked)clip(1,ride)
 }
 function key(code,paused,repeat){
  const n=numbers[code]
  if(!n)return false
  if(!paused&&!repeat&&!video){
   model.key(n)
   if(n!==5)held=n
  }
  return true
 }
 return {preview,start,update,key,interval:()=>20,setVersion(){},
  release(code){if(!code||numbers[code]===held)held=0},
  redraw(){if(!video)render()},
  skip(){if(!viewing)advance()},
  atEnd:()=>ended,replay:()=>gallery(current),
  seek(n){if(viewing&&video){ended=false;video.currentTime=n/25}}
 }
}
