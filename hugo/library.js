const $=id=>document.getElementById(id)
const names={
  swamp:'Болото',lumberjack:'Брёвна',river:'Дикая река',stones:'Камни',scuba:'Кузя-ныряльщик',
  labyrinth:'Лабиринт',icecavern:'Ледяная пещера',forest:'Лес',logbridge:'Мост',nimbus:'Мотоцикл',
  parachute:'Парашют',dolmen:'Пещера',train:'Поезд',balloon:'Полёт на шаре',plane:'Самолёт',
  sledge:'Санки',mountain:'Серпантин',cliffhanger:'Скалолаз',skate:'Скейт',snowboard:'Сноуборд',minetrack:'Шахта',pumpkin:'Тыквы',
  rope:'Верёвки',key:'Ключи',witch:'Ведьма',applejack:'Яблочный урожай',gifts:'Подарки',magich:'Напёрстки'
}
const query=new URLSearchParams(location.search)
// Preserve links from when Gifts was an Applejack variant.
if(query.get('game')==='applejack'&&query.get('version')==='gifts'){
  query.set('game','gifts')
  query.delete('version')
  history.replaceState(null,'','?'+query+location.hash)
}
const requested=query.get('game')
const legacy=query.get('edition')
const game=Object.hasOwn(names,requested)?requested:legacy==='platin'?'snowboard':legacy==='wild'?'minetrack':legacy==='gold'||['play','mode','seed','version'].some(k=>query.has(k))?'skate':null
const finals=['rope','key','witch','applejack','gifts','magich']
const finale=finals.includes(game)
const gifts=game==='gifts'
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
  if(id==='pumpkin'){
    const badge=document.createElement('span')
    badge.className='reconstruction'
    badge.textContent='Реконструкция'
    link.append(badge)
  }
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
if(game)centerGame()
else{
  library.classList.add('expanded')
  $('allGames').hidden=document.querySelector('.paging').hidden=true
}
$('allGames').onclick=()=>{
  const expanded=library.classList.toggle('expanded')
  $('allGames').setAttribute('aria-expanded',String(expanded))
  $('allGames').textContent=expanded?'Свернуть':'Все игры'
  document.querySelector('.paging').hidden=expanded
  if(!expanded)centerGame()
}

export {game,names,query,finals,finale,gifts,preference}
if(game){
  // Fill the game panel before revealing it, even on a cold module load.
  document.title=names[game]+' · Позвоните Кузе'
  const heading=document.querySelector('h1')
  heading.textContent=names[game]
  heading.classList.toggle('long',names[game].length>10)
  document.querySelector('main small').hidden=!finale
  $('finalChoice').hidden=finale||game==='pumpkin'
  if(game==='skate'){
    document.querySelector('aside p').textContent='Собирай золото и объезжай камни стрелками ← и →. Увидишь бобра — держись левой полосы.'
    $('directions').innerHTML='<kbd>←</kbd><kbd>→</kbd>'
  }
  document.documentElement.classList.remove('home')
  import('./game.js')
}
