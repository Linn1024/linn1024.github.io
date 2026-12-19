import {profiles} from './classic.js'
import {earlyAudio} from './classic-audio.js'

const groups=[
 ['Hugo 3 · DOS 103I-1',[
  ['skate','Скейт','ТВ заканчивается на шаге 1579, Аркада на 1914. На мостах нет пролетающих птицы и Сциллы. В новой версии четыре варианта по 2337 шагов. Движения Кузи и музыкальные переходы адаптированы.'],
  ['icecavern','Ледяная пещера','Изменена награда за мешок. Опоры и лампы работают по правилам Gold.'],
  ['lumberjack','Брёвна','В новой версии мешок даёт 50 очков. В старой звучит ранняя запись смеха Сциллы.'],
  ['scuba','Ныряльщик','Розыгрыш появления и типа препятствия встроен в расписание волн Gold. Геометрия столкновений и движение остались прежними.'],
  ['key','Ключи','Игра выбирает три разных символа из девяти и разыгрывает положение нужного ключа. В новой версии два других символа зависят от первого.']
 ]],
 ['Hugo 4 · DOS 105B',[
  ['dolmen','Пещера','Шахты лифтов в ТВ находятся в колонках 19, 25 и 38, в Аркаде — 19, 23 и 34. Звук поедания совпадает, треск короче. Отдельного звука открытия пасти нет.',[['Треск черепа','glascrsh'],['Рёв дракона','tiger1'],['Гул лифта','elevator-modified']]],
  ['snowboard','Сноуборд','Карта доступна в обеих версиях. В новой мешок может быть пустым или двойным. Длина записи лавины отличается, в игре звук повторяется.',[['Лавина','lavine-lp']]],
  ['nimbus','Мотоцикл','Расположение на прямых участках пересчитано под 17 позиций Platin. Используются ранние записи мотора, тормозов и других эффектов.',[['Тормоза','mc_brakes']]],
  ['balloon','Полёт на шаре','Перенесена награда за золото. В новой версии бывает бонус 100 очков. Физика полёта и посадки осталась из Platin.']
 ]],
 ['Hugo 5 · Windows 108B',[
  ['logbridge','Мост','В старой версии нажатие, голос и отпускание звучат даже при ошибке. В новой при вводе слышен только замок. Сами записи лягушки и совы одинаковые.'],
  ['sledge','Санки','Бобр даёт 100 очков в ТВ и 200 в Аркаде. Крик птицы тот же, меняется момент запуска. Если анимация ещё идёт, следующее препятствие ждёт её окончания.',[['Пригибание','33_duk']]],
  ['parachute','Парашют','Три жизни, на экране показаны запасные. После столкновения Кузя говорит одну фразу для этой опасности. Отдельной реплики о конце игры нет. При посадке в лесу звучит финальная фраза. Фон и финал взяты из 108B. Частота появления мешков, бомб, птиц и грозовых туч адаптирована к движку Platin. Для пролётов самолёта используются ранние записи.',[['Пролёт рядом','close-flyby']]],
  ['cliffhanger','Скалолаз','В новой версии каждый мешок даёт 50 очков, а у горгульи, динамита, камнепада и огня есть варианты реплик. Различия геометрии стены не подтверждены.']
 ]]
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
for(const [edition,rows] of groups)for(const [id,title,details,examples=[]] of rows){
 const block=document.createElement('section')
 block.id=id
 block.innerHTML=`<a href="./?game=${id}" aria-label="${title}"><img src="previews/gold/${id}.png" alt=""></a>
 <div><small>${edition}</small><h2><a href="./?game=${id}&version=classic">${title}</a></h2>
 <p>${profiles[id]} ${details}</p>
 <a href="./?game=${id}&version=classic">Старая</a> · <a href="./?game=${id}&version=late">Новая</a></div>`
 for(const [name,key] of examples){
  const sounds=document.createElement('details')
  sounds.innerHTML=`<summary>${name} · сравнить звук</summary><div class="listen">
    <label>Старая<audio controls preload="none" src="media/${earlyAudio[id][key][0]}.wav"></audio></label>
    <label>Новая<audio controls preload="none" src="media/platin/${id}/${key}.wav"></audio></label></div>`
  block.lastElementChild.append(sounds)
 }
 $('list').append(block)
}
document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause()}),true)
