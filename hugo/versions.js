import {profiles} from './classic.js'
import {earlyAudio} from './classic-audio.js'

const games=[
 ['skate','Скейт',[['Трюк','toside'],['Ветер на мосту','wind']]],
 ['icecavern','Ледяная пещера'],
 ['lumberjack','Брёвна',[['Смех Сциллы','st-scylla'],['Шум реки','st-vand3-lp']]],
 ['scuba','Ныряльщик',[['Под водой','undervand2'],['Клад','bag_hmmm-st']]],
 ['key','Ключи'],
 ['dolmen','Пещера',[['Прыжок','hugo-jump-0'],['Треск черепа','glascrsh'],['Рёв дракона','tiger1'],['Гул лифта','elevator-modified']]],
 ['snowboard','Сноуборд',[['Ветер','wind-st-lp'],['Камень','bulder'],['Лавина','lavine-lp']]],
 ['nimbus','Мотоцикл',[['Мотор','mc_motor'],['Ветер','ambience_wind'],['Тормоза','mc_brakes']]],
 ['balloon','Полёт на шаре'],
 ['logbridge','Мост'],
 ['sledge','Санки',[['Пригибание','33_duk']]],
 ['parachute','Парашют',[['Пролёт рядом','close-flyby']]],
 ['cliffhanger','Скалолаз']
]
const $=id=>document.getElementById(id)
const selected=new URLSearchParams(location.search).get('game')
if(selected&&Object.hasOwn(profiles,selected))$('backGame').href='./?game='+selected
const ids=Object.keys(profiles)
function show(){
 const values=new Set(ids.map(g=>localStorage.getItem('hugo.version.'+g)??'late'))
 for(const id of ['classic','late'])$(id).setAttribute('aria-pressed',values.size===1&&values.has(id))
 $('status').textContent=values.size>1?'У игр разные настройки.':values.has('classic')?'Для всех выбрана старая версия.':'Для всех выбрана новая версия.'
}
for(const id of ['classic','late'])$(id).onclick=()=>{
 for(const g of ids)localStorage.setItem('hugo.version.'+g,id)
 show()
}
show()
for(const [id,title,examples=[]] of games){
 const block=document.createElement('section')
 block.id=id
 block.innerHTML=`<a href="./?game=${id}" aria-label="${title}"><img src="previews/gold/${id}.png" alt=""></a>
 <div><h2><a href="./?game=${id}">${title}</a></h2>
 <p>${profiles[id]}</p>
 <a href="./?game=${id}&version=classic">Старая</a> · <a href="./?game=${id}&version=late">Новая</a></div>`
 for(const [name,key] of examples){
  const folder=id==='skate'?'':['lumberjack','scuba','icecavern'].includes(id)?id+'data/sndfx/':'platin/'+id+'/'
  const sounds=document.createElement('details')
  sounds.innerHTML=`<summary>${name} · сравнить звук</summary><div class="listen">
    <label>Старая<audio controls preload="none" src="media/${earlyAudio[id][key][0]}.wav"></audio></label>
    <label>Новая<audio controls preload="none" src="media/${folder}${key}.wav"></audio></label></div>`
  block.lastElementChild.append(sounds)
 }
 $('list').append(block)
}
document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause()}),true)
