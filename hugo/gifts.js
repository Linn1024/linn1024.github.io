import {steps} from './gift_steps.js'
import {bytes,tiles} from './media.js'
import {sceneButton,renderGroups} from './scene_groups.js'

const sprites={0x44:'bg',0x48c:'pile',0x488:'candle',0xb4:'hugo_jl',0xb8:'hugo_jr',0xbc:'hugo_hl',0xc0:'hugo_hr',0xc4:'hugo_ct',0xb0:'hugo_st',0xc8:'hugokurv',0x80:'tipvogn',0x84:'overlay',0x15c:'pakkesat',0x160:'maskine',0x164:'pakkepuf',0x168:'pegefing',0x88:'gaveting',0x8c:'gavep',0x90:'fladep',0xcc:'bg_ol'}
const sounds={0xf4:'atmos',0xf8:'samlebnd',0xe0:'hugotram',0xfc:'gaveisne',0xec:'gave',0xf0:'basfx86',0xe8:'alarm',0x11c:'vogn',0x120:'susen',0x124:'baevpak',0xe4:'haeldeud',0x100:'trykluft',0x104:'klonk',0x108:'sugeind',0x10c:'sproing1',0x110:'maskine3',0x114:'dup',0x118:'gavevogn'}
const assets=Object.keys({...sprites,...sounds}).map(Number),sound=k=>k in sounds

const interval=40
export async function loadGame(api){
 const {ctx,pad,$,play,silence}=api
 const atlas=new Image()
 atlas.src='./media/gifts/atlas.png'
 const [meta,outro]=await Promise.all([
  fetch('./media/gifts/atlas.json').then(r=>r.json()),
  bytes('gifts/outro.til').then(tiles),atlas.decode(),
  ...Object.values(sounds).map(name=>api.preload('gifts/'+name))
 ])
 function draw(target,name,i,x=0,y=0){
  const [sx,sy,w,h,dx,dy]=meta[name][i]
  target.drawImage(atlas,sx,sy,w,h,x+dx,y+dy,w,h)
 }
 let seed,step,queued,held,initial,commands=[],last={},gallery=false,t=-1,count=0
 const random=()=>((seed=Math.imul(seed,214013)+2531011)>>>16)&32767
 function audio(k,flag){
  last[k]?.stop()
  if(flag!==-1)last[k]=play('gifts/'+sounds[k],flag===1,1,k===0xf4?'environment':'effects')
 }
 function paint(k,i,x,y){
  commands.push([sprites[k],k===0xcc?0:i,x,y])
 }
 function fade(alpha){
  ctx.save()
  ctx.fillStyle='black'
  ctx.globalAlpha=alpha
  ctx.fillRect(0,0,320,240)
  ctx.restore()
 }
 function render(){
  pad.reset()
  for(const [name,i,x,y] of commands){
   if(name==='pile'){
    if(!$('arrows').checked)continue
    const [,,w,h,dx,dy]=meta[name][i]
    pad.register(i%2?'key_right':'key_left',0,{w,h,x:dx,y:dy},x,y)
   }
   draw(ctx,name,i,x,y)
  }
 }
 function init(s,quiet){
  seed=s;commands=[];held=queued=count=0;t=-1;gallery=false;last={}
  step=steps({assets,sound,random,paint,audio:quiet?()=>{}:audio})
 }
 function preview(){
  $('versionNote').textContent=rule
  init(1,true)
  for(let i=0;i<237;i++){commands=[];step(0)}
  render()
 }
 function start(mode,s,points){
  init(s,false);initial=points
  audio(0xf4,1);audio(0xf8,0)
  update()
 }
 function key(code,paused,repeat){
  const d=/^(ArrowLeft|KeyA|Digit4|Numpad4)$/.test(code)?-1:/^(ArrowRight|KeyD|Digit6|Numpad6)$/.test(code)?1:0
  if(!paused&&!repeat&&!gallery&&t>=0&&(d||code==='Enter')){
   t=duration-1
   return true
  }
  if(!d)return false
  if(!paused&&!gallery&&!repeat&&t<0)held=queued=d
  return true
 }
 function release(code){
  if(!code||held<0&&/Left|KeyA|4$/.test(code)||held>0&&/Right|KeyD|6$/.test(code))held=0
 }
 // Each possible delivery total has five frames in OUTROBCK.
 function result(target,n,tick){
  outro.draw(target,5*n+Math.min(4,Math.max(0,Math.floor((tick-20)/2))))
  const cycle=tick%32
  draw(target,'eyes',cycle>0&&cycle<4?cycle:0)
 }
 const duration=32+502+32
 function show(){
  const tick=t-32
  result(ctx,count,Math.max(0,tick))
  fade(Math.max(0,-tick,tick-501)/32)
  if(gallery){
   $('seek').value=t
   $('time').textContent=(t*interval/1000).toFixed(1)+' / '+(duration*interval/1000).toFixed(1)+' с'
  }
 }
 function endFrame(){
  if(t===0)audio(0x120,0)
  if(t===54)audio(0x124,0)
  show()
 }
 function update(){
  if(t>=0){
   if(t===duration-1){
    if(gallery)api.stopGallery()
    else api.finish(true,initial+count)
    return
   }
   t++;endFrame();return
  }
  commands=[]
  const end=step(queued||held)
  queued=0
  render()
  if(end){
   count=step.read(0xa0)
   $('versionNote').textContent='В мешке '+count+' из 20 подарков. Нажми Enter, чтобы перейти к итоговому счёту.'
   silence();pad.reset();t=0;endFrame()
  }
 }
 const rule='Чёрные коробки занимают место в корзине, но очков за них не дают.'
 const total=document.createElement('select')
 total.id='take'
 total.setAttribute('aria-label','Сколько подарков в мешке')
 for(let n=20;n>=0;n--)total.add(new Option(n+' из 20',n))
 $('back').before(total)
 total.onchange=()=>{count=Number(total.value);show()}
 function replay(){
  api.gallery();pad.reset();gallery=true;t=0;count=Number(total.value)
  $('seek').max=duration-1
  endFrame()
 }
 document.querySelector('aside p').textContent='Лови подарки в корзину стрелками ← и →. Когда вагонетка остановится, подойди к краю и ещё раз нажми стрелку в её сторону. В корзину помещаются три подарка.'
 document.querySelector('.keys').innerHTML='<kbd>←</kbd> <kbd>→</kbd> <kbd>Пробел</kbd> Пауза'
 document.querySelector('#gallery h2 span').textContent='01'
 renderGroups($('cards'),[{title:'Финал',cards:['Мешок подарков']}],name=>{
  const [button,canvas]=sceneButton(name,duration*interval,0)
  result(canvas.getContext('2d'),20,32)
  button.onclick=replay
  return button
 })
 return {preview,start,update,key,release,rule,interval:()=>interval,setVersion(){},
  redraw(){if(t<0)render();else show()},
  atEnd:()=>gallery&&t===duration-1,replay,
  seek(i){
   silence();t=i;show()
   if(api.paused())return
   if(t<189)play('gifts/susen',false,1,'effects',t*interval/1000)
   if(t>=54&&t<77)play('gifts/baevpak',false,1,'effects',(t-54)*interval/1000)
  }}
}
