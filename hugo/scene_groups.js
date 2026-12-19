// Names follow the order of the collision handlers in editions.js.
const collisions={
  snowboard:['Бобёр','Неверный поворот'],
  balloon:['Скала','Шипы'],
  dolmen:['Череп','Дракон','Падение в воду'],
  nimbus:['Камень','Коза','Падение с мотоцикла'],
  logbridge:['Капкан','Бобёр','Динамит','Силосная башня'],
  sledge:['Снеговик','Птица','Динамит'],
  minetrack:['Низкий потолок','Под балкой','Неверный путь'],
  swamp:['В грязи','Столкновение с птицей','Летучая мышь','В воде'],
  stones:['Удар камнем','Сеть','Обвал'],
  applejack:['Конец сбора'],magich:['Неверный выбор']
}
const sections=['Начало и карты','Препятствия и падения','Загадки и выбор','Жизни и реплики','Финал']
function section(title){
  if(['Начало','Карта','В замке','Лестница','В сокровищнице','За дверью','Книга совы'].includes(title))return 0
  if(['Потеря жизни','Последний шанс','Игра окончена'].includes(title))return 3
  if(['Финал','Замок открыт','Неверный код','В коридоре','Последняя молния','Конец сбора','Решётка','Открытие сундука','Катапульта','Снова вместе','Спасение'].includes(title))return 4
  if(['Кошка','Лягушка','Свинья','Ворона','Корова','Курица','Сова','У ворот','Неверный ответ','Замок на выходе','Неверный выбор'].includes(title))return 2
  return 1
}
function recordedSection(game,title){
  if(game==='parachute'&&title==='Катапульта')return 0
  if(['В воду','В луже','Марионетка','Опасная работа'].includes(title))return 1
  if(['Идём на посадку','Вперёд!','Подсказка'].includes(title))return 3
  if(game==='stones'&&title==='Неверный ответ')return 4
  if(section(title)!==1)return section(title)
  if(collisions[game]?.includes(title)||['Камнепад','Горгулья','Огонь','Динамит','Удар слева','Удар справа','Молния','Встреча с птицей','Взрыв','В тумане','Снежок','Лавина','Открытая бочка','Камень 1','Камень 2','Камень 3','Водоворот','Тупик'].includes(title))return 1
  if(game==='nimbus'&&['Падение с мотоцикла','Коза','Тупик','Камень','Бобёр'].includes(title))return 1
  if(['Финал','Спасение','Снова вместе','Верный ключ','Ошибка'].includes(title)||game==='rope'&&title==='Катапульта')return 4
  if(['Выбор верёвки','Молнии'].includes(title))return 2
  if(title==='Потеря жизни')return 3
  if(['Время вышло','Бобёр','Обвал','Падение со скалы','В яме','Снеговик','Птица','Череп','Падение с моста','Взрыв','Летучая мышь','Под балкой','Камень'].includes(title))return 1
  return 0
}
export function groupScenes(game,original,recorded){
  const groups=sections.map(title=>({title,cards:[]}))
  const used=new Set()
  for(const [title,parts] of recorded){
    groups[recordedSection(game,title)].cards.push([title,parts,0,true])
    used.add(title)
  }
  for(const [name,parts,poster] of original){
    const index=/^Неудача (\d+)$/.exec(name)
    const title=index?collisions[game][Number(index[1])-1]:name
    // Raw streams are still available through the resource picker.
    if(!parts.length||used.has(title)||name==='Начало'||name==='Карта'&&game==='cliffhanger')continue
    if(game==='key'&&['В сокровищнице','Открытие сундука','Решётка'].includes(name))continue
    if(game==='witch'&&name==='За дверью')continue
    groups[section(title)].cards.push([title,parts,poster])
    used.add(title)
  }
  return groups.filter(group=>group.cards.length)
}

// The Gold modules already provide complete cards in their original order.
export function goldGroups(cards){
  const groups=sections.map(title=>({title,cards:[]}))
  for(const card of cards){
    const title=card[0]
    const group=['Потеря жизни','Последний шанс','Игра окончена','Ожидание'].includes(title)?3:
      ['Перед стартом','Перед отправлением','У подножия','Погружение','Взлёт','Начало пути','В пещере','В шахте','С причала'].includes(title)?0:
      ['Конец пути','Финиш','Вершина','На берегу','Выход из леса','Сокровища','Люк'].includes(title)?4:
      ['Ворота','Выход из шахты','У финиша'].includes(title)?2:1
    groups[group].cards.push(card)
  }
  return groups.filter(group=>group.cards.length)
}

export function sceneButton(title,ms,index){
  const button=document.createElement('button')
  button.type='button'
  button.dataset.sceneIndex=index
  const canvas=document.createElement('canvas')
  canvas.width=320;canvas.height=240
  const thumbnail=document.createElement('span')
  thumbnail.className='scene-thumbnail'
  const seconds=(ms/1000).toLocaleString('ru-RU',{maximumFractionDigits:2})+' с'
  thumbnail.dataset.duration=seconds
  thumbnail.append(canvas)
  button.setAttribute('aria-label',title)
  button.setAttribute('aria-description',seconds)
  button.append(thumbnail,title)
  return [button,canvas]
}

export function renderGroups(container,groups,makeCard){
  container.classList.add('grouped')
  for(const {title,cards} of groups){
    const group=document.createElement('details')
    const heading=document.createElement('summary')
    const count=document.createElement('span')
    count.textContent=cards.length
    heading.append(title,count)
    const grid=document.createElement('div')
    grid.className='scene-grid'
    group.style.setProperty('--scenes',Math.min(4,cards.length))
    group.open=true
    group.append(heading,grid)
    for(const card of cards)grid.append(makeCard(card))
    container.append(group)
  }
}
